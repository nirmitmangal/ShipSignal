import assert from 'node:assert/strict';
import test from 'node:test';
import { JiraReadTransport, LiveAdapter, TwgTransport } from '../src/backend/services/live-adapter';
import { TEAMWORK_GRAPH_QUERIES } from '../src/shared/graph/queries';
import { normalizeDevelopmentArtifacts } from '../src/shared/twg/normalizer';

const TEST_CONTEXT = {
  mode: 'live' as const,
  accountId: 'acct-1',
  cloudId: 'cloud-1',
  siteUrl: 'https://shipsignaldev.atlassian.net',
};

const BASE_JIRA_TRANSPORT: JiraReadTransport = {
  async getCurrentUserAccountId() {
    return { ok: true, status: 200, data: 'acct-1' };
  },
  async searchAssignedIssues() {
    return {
      ok: true,
      status: 200,
      data: [
        {
          id: '10004',
          key: 'KAN-4',
          fields: {
            summary: 'Live Jira issue via REST',
            status: { name: 'In Progress' },
            priority: { name: 'Medium' },
            updated: '2026-12-18T10:00:00Z',
          },
        },
      ],
    };
  },
  async getIssue(keyOrId) {
    return {
      ok: true,
      status: 200,
      data: {
        id: '10004',
        key: keyOrId === '10004' ? 'KAN-4' : keyOrId,
        fields: {
          summary: 'Live Jira issue via REST',
          status: { name: 'In Progress' },
          priority: { name: 'Medium' },
          updated: '2026-12-18T10:00:00Z',
        },
      },
    };
  },
};

test('1. Unsupported jiraWorkItem root field is removed and never executed by LiveAdapter', async () => {
  assert.equal('jiraWorkItem' in TEAMWORK_GRAPH_QUERIES, false);

  const executedQueries: string[] = [];
  const twgTransport: TwgTransport = {
    async execute(query) {
      executedQueries.push(query);
      return { ok: true, status: 200, data: {}, retryable: false, durationMs: 2 };
    },
  };

  const adapter = new LiveAdapter(TEST_CONTEXT, {
    twgTransport,
    jiraTransport: BASE_JIRA_TRANSPORT,
  });
  const ctx = await adapter.getWorkItemContext('KAN-4');

  assert.equal(ctx.workItem.key, 'KAN-4');
  assert.equal(ctx.workItem.source.sourceType, 'jira_read_api');
  assert.equal(
    executedQueries.some((q) => q.includes('jiraWorkItem(') || q.includes('shipsignal_work_item(')),
    false,
    'LiveAdapter must never execute unsupported Query.jiraWorkItem',
  );
  assert.ok(ctx.traces.some((t) => t.queryName === 'jiraGetIssue' && t.outcome === 'success'));
});

test('2. Unsupported ExternalCommit.title is removed and normalizer does not fabricate commit titles', () => {
  const devQuery = TEAMWORK_GRAPH_QUERIES.jiraWorkItemDevelopmentArtifacts.graphql;
  const commitBlockMatch = devQuery.match(/\.\.\.\s*on\s+ExternalCommit\s*\{([^}]*)\}/);
  assert.ok(commitBlockMatch, 'ExternalCommit inline fragment must exist');
  assert.equal(
    /\btitle\b/.test(commitBlockMatch[1]),
    false,
    'ExternalCommit must not select title',
  );
  assert.match(commitBlockMatch[1], /\bid\b/);
  assert.match(commitBlockMatch[1], /\burl\b/);
  assert.match(commitBlockMatch[1], /\bcontainerId\b/);

  const normalized = normalizeDevelopmentArtifacts(
    [
      {
        __typename: 'ExternalCommit',
        id: 'ari:cloud:graph::commit/abc1234',
        url: 'https://github.com/org/repo/commit/abc1234',
      },
    ],
    { sourceType: 'teamwork_graph' },
  );

  assert.equal(normalized.length, 1);
  assert.equal(normalized[0].type, 'commit');
  assert.equal(normalized[0].title, 'ari:cloud:graph::commit/abc1234');
  assert.equal(normalized[0].source.sourceType, 'teamwork_graph');
});

test('3. Optional enrichment failures do not break assigned-work or erase target workItem', async () => {
  const twgTransport: TwgTransport = {
    async execute(query) {
      if (query.includes('shipsignal_assigned_work')) {
        return {
          ok: true,
          status: 200,
          data: {
            atlassianUserAssignedJiraWorkItems: {
              edges: [
                {
                  node: {
                    id: 'ari:cloud:jira:cloud-1:issue/10004',
                    key: 'KAN-4',
                    summary: 'TWG assigned item',
                    status: { name: 'In Progress' },
                    priority: { name: 'High' },
                    updated: '2026-12-18T10:00:00Z',
                  },
                },
              ],
              pageInfo: { hasNextPage: false, endCursor: null },
            },
          },
          retryable: false,
          durationMs: 3,
        };
      }
      return {
        ok: false,
        status: 200,
        data: null,
        errorCode: 'GRAPHQL_VALIDATION_ERROR',
        errorMessage: 'Enrichment unavailable',
        retryable: false,
        durationMs: 2,
      };
    },
  };

  const adapter = new LiveAdapter(TEST_CONTEXT, {
    twgTransport,
    jiraTransport: BASE_JIRA_TRANSPORT,
  });

  const assigned = await adapter.getAssignedWorkItems();
  assert.equal(assigned.items.length, 1);
  assert.equal(assigned.items[0].key, 'KAN-4');
  assert.equal(assigned.items[0].source.sourceType, 'teamwork_graph');

  const ctx = await adapter.getWorkItemContext('KAN-4');
  assert.equal(ctx.workItem.key, 'KAN-4');
  assert.equal(ctx.workItem.summary, 'Live Jira issue via REST');
  assert.ok(ctx.uncertaintyNotes.length > 0);
});

test('4. Successful hierarchy retrieval preserves PARENT and BLOCKED_BY directionality and teamwork_graph provenance', async () => {
  const targetAri = 'ari:cloud:jira:cloud-1:issue/10004';
  const parentAri = 'ari:cloud:jira:cloud-1:issue/10001';
  const blockerAri = 'ari:cloud:jira:cloud-1:issue/10002';

  const twgTransport: TwgTransport = {
    async execute(query) {
      if (query.includes('shipsignal_work_item_hierarchy(')) {
        return {
          ok: true,
          status: 200,
          data: {
            parents: {
              pageInfo: { hasNextPage: false, endCursor: null },
              edges: [
                {
                  node: {
                    id: parentAri,
                    key: 'KAN-1',
                    summary: 'Parent epic',
                    status: { name: 'In Progress' },
                  },
                },
              ],
            },
            blockedBy: {
              pageInfo: { hasNextPage: false, endCursor: null },
              edges: [
                {
                  node: {
                    id: blockerAri,
                    key: 'KAN-2',
                    summary: 'Blocking issue',
                    status: { name: 'To Do' },
                  },
                },
              ],
            },
          },
          retryable: false,
          durationMs: 4,
        };
      }
      return { ok: true, status: 200, data: {}, retryable: false, durationMs: 1 };
    },
  };

  const adapter = new LiveAdapter(TEST_CONTEXT, {
    twgTransport,
    jiraTransport: BASE_JIRA_TRANSPORT,
  });
  const ctx = await adapter.getWorkItemContext('KAN-4');

  const parentRel = ctx.relationships.find((r) => r.kind === 'PARENT');
  assert.equal(parentRel?.fromId, parentAri);
  assert.equal(parentRel?.toId, targetAri);
  assert.equal(parentRel?.evidence.sourceType, 'teamwork_graph');

  const blockedRel = ctx.relationships.find((r) => r.kind === 'BLOCKED_BY');
  assert.equal(blockedRel?.fromId, targetAri);
  assert.equal(blockedRel?.toId, blockerAri);
  assert.equal(blockedRel?.evidence.sourceType, 'teamwork_graph');
});

test('5. Jira REST fallback and Mixed Live provenance are preserved accurately', async () => {
  const twgTransport: TwgTransport = {
    async execute(query) {
      if (query.includes('shipsignal_assigned_work')) {
        return {
          ok: false,
          status: 200,
          data: null,
          errorCode: 'TEMPORARY_GRAPH_FAILURE',
          errorMessage: 'TWG unavailable',
          retryable: true,
          durationMs: 2,
        };
      }
      if (query.includes('shipsignal_work_item_hierarchy(')) {
        return {
          ok: true,
          status: 200,
          data: {
            parents: { pageInfo: { hasNextPage: false, endCursor: null }, edges: [] },
            blockedBy: {
              pageInfo: { hasNextPage: false, endCursor: null },
              edges: [
                {
                  node: {
                    id: 'ari:cloud:jira:cloud-1:issue/10002',
                    key: 'KAN-2',
                    summary: 'TWG Blocker',
                  },
                },
              ],
            },
          },
          retryable: false,
          durationMs: 3,
        };
      }
      return { ok: true, status: 200, data: {}, retryable: false, durationMs: 1 };
    },
  };

  const adapter = new LiveAdapter(TEST_CONTEXT, {
    twgTransport,
    jiraTransport: BASE_JIRA_TRANSPORT,
  });

  const assigned = await adapter.getAssignedWorkItems();
  assert.equal(assigned.items[0].source.sourceType, 'jira_read_api');

  const ctx = await adapter.getWorkItemContext('KAN-4');
  assert.equal(ctx.workItem.source.sourceType, 'jira_read_api');
  assert.equal(ctx.relatedItems[0].source.sourceType, 'teamwork_graph');
});

test('6. Empty development-artifact results return empty array without fabricated metadata', async () => {
  const twgTransport: TwgTransport = {
    async execute(query) {
      if (query.includes('shipsignal_dev_artifacts')) {
        return {
          ok: true,
          status: 200,
          data: {
            jiraWorkItemDevelopmentArtifacts: {
              pageInfo: { hasNextPage: false, endCursor: null },
              edges: [],
            },
          },
          retryable: false,
          durationMs: 2,
        };
      }
      return { ok: true, status: 200, data: {}, retryable: false, durationMs: 1 };
    },
  };

  const adapter = new LiveAdapter(TEST_CONTEXT, {
    twgTransport,
    jiraTransport: BASE_JIRA_TRANSPORT,
  });
  const ctx = await adapter.getWorkItemContext('KAN-4');

  assert.deepEqual(ctx.artifacts, []);
  const devTrace = ctx.traces.find((t) => t.queryName === 'jiraWorkItemDevelopmentArtifacts');
  assert.equal(devTrace?.outcome, 'empty');
  assert.equal(devTrace?.resultCount, 0);
});

test('7. No regression in recent-work retrieval', async () => {
  const twgTransport: TwgTransport = {
    async execute(query) {
      if (query.includes('shipsignal_recent_work')) {
        return {
          ok: true,
          status: 200,
          data: {
            atlassianUserWorkQuery: {
              pageInfo: { hasNextPage: false, endCursor: null },
              edges: [
                {
                  node: {
                    id: 'ari:cloud:confluence:cloud-1:page/9001',
                    title: 'Release Checklist',
                    webUrl: 'https://shipsignaldev.atlassian.net/wiki/spaces/ENG/pages/9001',
                    updatedAt: '2026-12-18T09:00:00Z',
                  },
                },
              ],
            },
          },
          retryable: false,
          durationMs: 3,
        };
      }
      return { ok: true, status: 200, data: {}, retryable: false, durationMs: 1 };
    },
  };

  const adapter = new LiveAdapter(TEST_CONTEXT, {
    twgTransport,
    jiraTransport: BASE_JIRA_TRANSPORT,
  });
  const recent = await adapter.getRecentWorkContext();

  assert.equal(recent.mode, 'live');
  assert.equal(recent.items.length, 1);
  assert.equal(recent.items[0].title, 'Release Checklist');
  assert.equal(recent.items[0].evidence.relationshipType, 'UNLINKED_RECENT_CONTEXT');
  assert.equal(recent.traces[0].outcome, 'success');
});
