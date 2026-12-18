import assert from 'node:assert/strict';
import test from 'node:test';
import { JiraReadTransport, LiveAdapter, TwgTransport } from '../src/backend/services/live-adapter';
import { TEAMWORK_GRAPH_QUERIES } from '../src/shared/graph/queries';
import { evaluateWorkItemRisk } from '../src/shared/intelligence';
import { normalizeDevelopmentArtifacts, normalizeRecentWork } from '../src/shared/twg/normalizer';

const TEST_CONTEXT = {
  mode: 'live' as const,
  accountId: 'acct-1',
  cloudId: 'cloud-1',
  siteUrl: 'https://shipsignaldev.atlassian.net',
};

const KAN4_JIRA_TRANSPORT: JiraReadTransport = {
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
            summary: 'Live KAN-4 issue',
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
          summary: 'Live KAN-4 issue',
          status: { name: 'In Progress' },
          priority: { name: 'Medium' },
          updated: '2026-12-18T10:00:00Z',
        },
      },
    };
  },
};

test('ExternalDeployment fragment omits unsupported title and status and normalizes without fabrication', () => {
  const devQuery = TEAMWORK_GRAPH_QUERIES.jiraWorkItemDevelopmentArtifacts.graphql;
  const deploymentBlock = devQuery.match(/\.\.\.\s*on\s+ExternalDeployment\s*\{([^}]*)\}/);
  assert.ok(deploymentBlock, 'ExternalDeployment inline fragment must exist');
  assert.equal(
    /\btitle\b/.test(deploymentBlock[1]),
    false,
    'ExternalDeployment must not select unsupported title field',
  );
  assert.equal(
    /\bstatus\b/.test(deploymentBlock[1]),
    false,
    'ExternalDeployment must not select unsupported status field',
  );
  assert.match(deploymentBlock[1], /\bid\b/);
  assert.match(deploymentBlock[1], /\burl\b/);
  assert.match(deploymentBlock[1], /\bcontainerId\b/);

  const artifacts = normalizeDevelopmentArtifacts(
    [
      {
        __typename: 'ExternalDeployment',
        id: 'ari:cloud:graph::deployment/prod-42',
        url: 'https://deploy.example.com/42',
      },
    ],
    { sourceType: 'teamwork_graph' },
  );

  assert.equal(artifacts.length, 1);
  assert.equal(artifacts[0].type, 'deployment');
  assert.equal(artifacts[0].title, 'ari:cloud:graph::deployment/prod-42');
  assert.equal(artifacts[0].state, undefined);
  assert.equal(artifacts[0].source.sourceType, 'teamwork_graph');
});

test('normalizeRecentWork deduplicates repeated SAM1/KAN activity while preserving distinct records referencing the same issue', () => {
  const rawEdges = [
    {
      node: {
        __typename: 'JiraWorkItem',
        id: 'ari:cloud:jira:cloud-1:issue/20001',
        key: 'SAM1-1',
        summary: 'Sample task 1',
        createdAt: '2026-12-10T08:00:00Z',
      },
    },
    {
      node: {
        __typename: 'JiraWorkItem',
        id: 'ari:cloud:jira:cloud-1:issue/20001',
        key: 'SAM1-1',
        summary: 'Sample task 1',
        activityAt: '2026-12-18T09:30:00Z',
      },
    },
    {
      node: {
        __typename: 'JiraWorkItem',
        id: 'ari:cloud:jira:cloud-1:issue/10004',
        key: 'KAN-4',
        summary: 'Live KAN-4 issue',
        createdAt: '2026-12-18T08:00:00Z',
      },
    },
    {
      node: {
        __typename: 'JiraWorkItem',
        id: 'ari:cloud:jira:cloud-1:issue/10004',
        key: 'KAN-4',
        summary: 'Live KAN-4 issue',
        createdAt: '2026-12-18T08:00:00Z',
      },
    },
    {
      node: {
        __typename: 'ConfluencePage',
        id: 'ari:cloud:confluence:cloud-1:page/9004',
        title: 'KAN-4 Release Verification Notes',
        webUrl: 'https://shipsignaldev.atlassian.net/wiki/spaces/ENG/pages/9004',
        activityAt: '2026-12-18T10:00:00Z',
      },
    },
  ];

  const normalized = normalizeRecentWork(
    {
      generatedAt: '2026-12-18T11:00:00Z',
      assignedWorkGraphQL: {},
      assignedTraces: [],
      recentWorkGraphQL: {
        atlassianUserWorkQuery: { edges: rawEdges },
      },
      recentTraces: [
        {
          queryName: 'atlassianUserWorkQuery',
          mode: 'live',
          durationMs: 5,
          resultCount: rawEdges.length,
          outcome: 'success',
        },
      ],
      contextsByKey: {},
    },
    'live',
  );

  // 5 raw edges -> 3 unique records (SAM1-1, KAN-4 JiraWorkItem, and KAN-4 ConfluencePage preserved as distinct)
  assert.equal(rawEdges.length, 5);
  assert.equal(normalized.items.length, 3);
  assert.equal(
    normalized.items.find((i) => i.objectId.endsWith('20001'))?.activityAt,
    '2026-12-18T09:30:00Z',
  );
  assert.ok(
    normalized.items.some(
      (i) => i.objectType === 'ConfluencePage' && i.title === 'KAN-4 Release Verification Notes',
    ),
  );
  assert.ok(normalized.items.every((i) => i.evidence.sourceType === 'teamwork_graph'));
});

test('LiveAdapter.getRecentWorkContext deduplicates overlapping pagination pages', async () => {
  let pageCall = 0;
  const twgTransport: TwgTransport = {
    async execute(query) {
      if (query.includes('shipsignal_recent_work')) {
        pageCall += 1;
        if (pageCall === 1) {
          return {
            ok: true,
            status: 200,
            data: {
              atlassianUserWorkQuery: {
                pageInfo: { hasNextPage: true, endCursor: 'cursor-1' },
                edges: [
                  {
                    node: {
                      __typename: 'JiraWorkItem',
                      id: 'ari:cloud:jira:cloud-1:issue/10004',
                      key: 'KAN-4',
                      summary: 'Live KAN-4 issue',
                    },
                  },
                ],
              },
            },
            retryable: false,
            durationMs: 2,
          };
        }
        return {
          ok: true,
          status: 200,
          data: {
            atlassianUserWorkQuery: {
              pageInfo: { hasNextPage: false, endCursor: null },
              edges: [
                {
                  node: {
                    __typename: 'JiraWorkItem',
                    id: 'ari:cloud:jira:cloud-1:issue/10004',
                    key: 'KAN-4',
                    summary: 'Live KAN-4 issue',
                  },
                },
                {
                  node: {
                    __typename: 'JiraWorkItem',
                    id: 'ari:cloud:jira:cloud-1:issue/10003',
                    key: 'KAN-3',
                    summary: 'Live KAN-3 issue',
                  },
                },
              ],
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
    jiraTransport: KAN4_JIRA_TRANSPORT,
  });
  const recent = await adapter.getRecentWorkContext();

  assert.equal(pageCall, 2);
  assert.equal(recent.items.length, 2);
  assert.deepEqual(
    recent.items.map((i) => i.evidence.sourceId),
    ['KAN-4', 'KAN-3'],
  );
});

test('KAN-4 intelligence evaluation preserves incomplete-coverage honesty without fabricated dependencies', async () => {
  const twgTransport: TwgTransport = {
    async execute(query) {
      if (query.includes('shipsignal_dev_artifacts')) {
        return {
          ok: false,
          status: 200,
          data: null,
          errorCode: 'GRAPHQL_VALIDATION_ERROR',
          errorMessage: 'Development artifacts unavailable',
          retryable: false,
          durationMs: 2,
        };
      }
      return {
        ok: true,
        status: 200,
        data: {
          parents: { pageInfo: { hasNextPage: false, endCursor: null }, edges: [] },
          blockedBy: { pageInfo: { hasNextPage: false, endCursor: null }, edges: [] },
          blocks: { pageInfo: { hasNextPage: false, endCursor: null }, edges: [] },
          children: { pageInfo: { hasNextPage: false, endCursor: null }, edges: [] },
        },
        retryable: false,
        durationMs: 2,
      };
    },
  };

  const adapter = new LiveAdapter(TEST_CONTEXT, {
    twgTransport,
    jiraTransport: KAN4_JIRA_TRANSPORT,
  });
  const ctx = await adapter.getWorkItemContext('KAN-4');
  const risk = evaluateWorkItemRisk({
    context: ctx,
    config: { referenceNowIso: '2026-12-18T12:00:00Z' },
  });

  assert.equal(ctx.workItem.key, 'KAN-4');
  assert.equal(ctx.relationships.length, 0);
  assert.equal(ctx.artifacts.length, 0);
  assert.ok(risk.signals.some((s) => s.ruleId === 'INCOMPLETE_GRAPH_COVERAGE'));
  assert.equal(risk.confidence.level, 'low');
});
