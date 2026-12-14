import assert from 'node:assert/strict';
import test from 'node:test';
import { runRovoAction } from '../src/backend/actions/rovo-action';
import {
  classifyTwgResponseError,
  JiraReadTransport,
  LiveAdapter,
  TwgTransport,
} from '../src/backend/services/live-adapter';
import { MockAdapter } from '../src/backend/services/mock-adapter';
import { ReplayAdapter } from '../src/backend/services/replay-adapter';
import { compileHandoffBrief } from '../src/shared/brief/brief-compiler';
import { TEAMWORK_GRAPH_QUERIES } from '../src/shared/graph/queries';
import {
  AssignedWorkItemsResponseSchema,
  HandoffBriefSchema,
  WorkItemContextSchema,
} from '../src/shared/schemas';
import {
  normalizeDevelopmentArtifacts,
  paginateTwgConnection,
  resolveAtlassianUserAri,
  resolveJiraWorkItemAri,
  safeExternalUrl,
} from '../src/shared/twg/normalizer';

test('curated GraphQL query catalog uses verified curated fields and pagination without cypherQuery', () => {
  for (const descriptor of Object.values(TEAMWORK_GRAPH_QUERIES)) {
    assert.equal(
      /cypherQuery/i.test(descriptor.graphql),
      false,
      `${descriptor.name} uses cypherQuery`,
    );
  }

  assert.match(
    TEAMWORK_GRAPH_QUERIES.atlassianUserAssignedJiraWorkItems.graphql,
    /\$userId:\s*ID!,\s*\$first:\s*Int!,\s*\$after:\s*String/,
  );
  assert.match(
    TEAMWORK_GRAPH_QUERIES.atlassianUserAssignedJiraWorkItems.graphql,
    /pageInfo\s*\{\s*hasNextPage\s+endCursor\s*\}/,
  );
  assert.match(
    TEAMWORK_GRAPH_QUERIES.jiraWorkItemHierarchy.graphql,
    /parents:\s*jiraWorkItemHierarchy\(id:\s*\$id,\s*kinds:\s*\[PARENT\]/,
  );
  assert.match(
    TEAMWORK_GRAPH_QUERIES.jiraWorkItemHierarchy.graphql,
    /blockedBy:\s*jiraWorkItemHierarchy\(id:\s*\$id,\s*kinds:\s*\[BLOCKED_BY\]/,
  );
  assert.match(
    TEAMWORK_GRAPH_QUERIES.jiraWorkItemDevelopmentArtifacts.graphql,
    /\.\.\.\s*on\s+ExternalPullRequest[\s\S]*ExternalCommit[\s\S]*ExternalBranch[\s\S]*ExternalDeployment[\s\S]*ExternalRepository/,
  );
  assert.match(
    TEAMWORK_GRAPH_QUERIES.atlassianUserWorkQuery.graphql,
    /atlassianUserWorkQuery\(userId:\s*\$userId,\s*window:\s*\$window,\s*first:\s*\$first,\s*after:\s*\$after\)/,
  );
});

test('ARI resolution rejects blank/malformed values and formats valid identity & Jira ARIs', () => {
  assert.equal(resolveAtlassianUserAri(undefined), null);
  assert.equal(resolveAtlassianUserAri('   '), null);
  assert.equal(resolveAtlassianUserAri('bad/account'), null);
  assert.equal(resolveAtlassianUserAri('ari:cloud:jira:site:issue/1'), null);
  assert.equal(
    resolveAtlassianUserAri('712020:5fb4febcfacfd60076a1c699'),
    'ari:cloud:identity::user/712020:5fb4febcfacfd60076a1c699',
  );
  assert.equal(
    resolveAtlassianUserAri('ari:cloud:identity::user/abc-123'),
    'ari:cloud:identity::user/abc-123',
  );

  assert.equal(resolveJiraWorkItemAri('PAY-42'), null);
  assert.equal(
    resolveJiraWorkItemAri('PAY-42', 'cloud-123', '10042'),
    'ari:cloud:jira:cloud-123:issue/10042',
  );
  assert.equal(
    resolveJiraWorkItemAri('ari:cloud:jira:cloud-123:issue/10042'),
    'ari:cloud:jira:cloud-123:issue/10042',
  );
});

test('safeExternalUrl accepts http/https only and rejects unsafe or blank strings', () => {
  assert.equal(
    safeExternalUrl('https://example.atlassian.net/browse/PROJ-1'),
    'https://example.atlassian.net/browse/PROJ-1',
  );
  assert.equal(safeExternalUrl('javascript:alert(1)'), undefined);
  assert.equal(safeExternalUrl(''), undefined);
  assert.equal(safeExternalUrl(null), undefined);
});

test('paginateTwgConnection accumulates multiple pages, detects cycles, and surfaces partial page errors', async () => {
  const multiPage = await paginateTwgConnection<{ id: string }>({
    pageSize: 2,
    fetchPage: async (cursor) => {
      if (!cursor) {
        return {
          ok: true,
          edges: [{ node: { id: '1' } }, { node: { id: '2' } }],
          pageInfo: { hasNextPage: true, endCursor: 'c1' },
          durationMs: 5,
        };
      }
      return {
        ok: true,
        edges: [{ node: { id: '3' } }],
        pageInfo: { hasNextPage: false, endCursor: null },
        durationMs: 4,
      };
    },
  });
  assert.equal(multiPage.outcome, 'success');
  assert.equal(multiPage.pagesFetched, 2);
  assert.deepEqual(
    multiPage.nodes.map((n) => n.id),
    ['1', '2', '3'],
  );

  const partialPage = await paginateTwgConnection<{ id: string }>({
    pageSize: 1,
    fetchPage: async (cursor) => {
      if (!cursor) {
        return {
          ok: true,
          edges: [{ node: { id: '1' } }],
          pageInfo: { hasNextPage: true, endCursor: 'c1' },
          durationMs: 3,
        };
      }
      return {
        ok: false,
        edges: [],
        errorCode: 'RATE_LIMITED',
        errorMessage: 'HTTP 429',
        retryable: true,
        durationMs: 2,
      };
    },
  });
  assert.equal(partialPage.outcome, 'partial');
  assert.equal(partialPage.truncated, true);
  assert.equal(partialPage.errorCode, 'RATE_LIMITED');
  assert.equal(partialPage.nodes.length, 1);

  const cyclePage = await paginateTwgConnection<{ id: string }>({
    pageSize: 1,
    fetchPage: async () => ({
      ok: true,
      edges: [{ node: { id: 'loop' } }],
      pageInfo: { hasNextPage: true, endCursor: 'same-cursor' },
      durationMs: 1,
    }),
  });
  assert.equal(cyclePage.outcome, 'partial');
  assert.equal(cyclePage.truncated, true);
});

test('normalizeDevelopmentArtifacts maps all documented Graph types and joins containerId repositories', () => {
  const artifacts = normalizeDevelopmentArtifacts(
    [
      {
        __typename: 'ExternalRepository',
        id: 'repo-1',
        name: 'payments-service',
        url: 'https://github.com/example-org/payments-service',
      },
      {
        __typename: 'ExternalPullRequest',
        id: 'pr-1',
        title: 'PR #12 fix retry backoff',
        url: 'https://github.com/example-org/payments-service/pull/12',
        status: 'Open',
        containerId: 'repo-1',
      },
      {
        __typename: 'ExternalCommit',
        id: 'commit-1',
        title: 'a1b2c3d add test',
        url: 'https://github.com/example-org/payments-service/commit/a1b2c3d',
        containerId: 'repo-1',
      },
      {
        __typename: 'ExternalBranch',
        id: 'branch-1',
        name: 'feat/retry-backoff',
        url: 'https://github.com/example-org/payments-service/tree/feat/retry-backoff',
        containerId: 'repo-1',
      },
      {
        __typename: 'ExternalDeployment',
        id: 'deploy-1',
        title: 'staging deploy #88',
        url: 'https://deploy.example.com/88',
        status: 'Succeeded',
        containerId: 'repo-1',
      },
      {
        __typename: 'ExternalRepository',
        id: 'repo-standalone',
        name: 'payments-contracts',
        url: 'https://github.com/example-org/payments-contracts',
      },
    ],
    { sourceType: 'teamwork_graph' },
  );

  assert.equal(artifacts.length, 5);
  const pr = artifacts.find((a) => a.type === 'pull_request');
  assert.equal(pr?.repository?.name, 'payments-service');
  assert.equal(pr?.source.relationshipType, 'LINKED_DEVELOPMENT_ARTIFACT');
  assert.equal(pr?.source.sourceType, 'teamwork_graph');
  assert.ok(artifacts.some((a) => a.type === 'commit'));
  assert.ok(artifacts.some((a) => a.type === 'branch' && a.title === 'feat/retry-backoff'));
  assert.ok(artifacts.some((a) => a.type === 'deployment' && a.state === 'Succeeded'));
  assert.ok(artifacts.some((a) => a.type === 'repository' && a.title === 'payments-contracts'));
});

test('LiveAdapter normalizes Teamwork Graph hierarchy directionality, artifacts, and recent non-relational context', async () => {
  const targetAri = 'ari:cloud:jira:cloud-1:issue/10042';
  const parentAri = 'ari:cloud:jira:cloud-1:issue/10010';
  const blockerAri = 'ari:cloud:jira:cloud-1:issue/10031';

  const twgTransport: TwgTransport = {
    async execute(query, variables) {
      if (query.includes('ShipSignalAssignedWork')) {
        if (!variables.after) {
          return {
            ok: true,
            status: 200,
            retryable: false,
            durationMs: 8,
            data: {
              atlassianUserAssignedJiraWorkItems: {
                pageInfo: { hasNextPage: true, endCursor: 'page-2' },
                edges: [
                  {
                    node: {
                      __typename: 'JiraWorkItem',
                      id: targetAri,
                      key: 'SHOP-42',
                      summary: 'Checkout retry handler',
                      status: { name: 'In Progress' },
                      assignee: { name: 'Jordan Rivera' },
                      createdAt: '2026-12-12T10:00:00Z',
                      webUrl: 'https://example.atlassian.net/browse/SHOP-42',
                    },
                  },
                ],
              },
            },
          };
        }
        return {
          ok: true,
          status: 200,
          retryable: false,
          durationMs: 6,
          data: {
            atlassianUserAssignedJiraWorkItems: {
              pageInfo: { hasNextPage: false, endCursor: null },
              edges: [
                {
                  node: {
                    __typename: 'JiraWorkItem',
                    id: 'ari:cloud:jira:cloud-1:issue/10050',
                    key: 'SHOP-50',
                    summary: 'Audit metrics emission',
                    status: { name: 'To Do' },
                  },
                },
              ],
            },
          },
        };
      }

      if (query.includes('ShipSignalWorkItem(')) {
        return {
          ok: true,
          status: 200,
          retryable: false,
          durationMs: 5,
          data: {
            jiraWorkItem: {
              id: targetAri,
              key: 'SHOP-42',
              summary: 'Checkout retry handler',
              status: { name: 'In Progress' },
              webUrl: 'https://example.atlassian.net/browse/SHOP-42',
            },
          },
        };
      }

      if (query.includes('ShipSignalWorkItemHierarchy')) {
        return {
          ok: true,
          status: 200,
          retryable: false,
          durationMs: 9,
          data: {
            parents: {
              pageInfo: { hasNextPage: false, endCursor: null },
              edges: [
                {
                  node: {
                    id: parentAri,
                    key: 'SHOP-10',
                    summary: 'Checkout Resilience',
                    status: { name: 'In Progress' },
                    webUrl: 'https://example.atlassian.net/browse/SHOP-10',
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
                    key: 'SHOP-31',
                    summary: 'Error contract schema',
                    status: { name: 'In Review' },
                    webUrl: 'https://example.atlassian.net/browse/SHOP-31',
                  },
                },
              ],
            },
          },
        };
      }

      if (query.includes('ShipSignalDevelopmentArtifacts')) {
        return {
          ok: true,
          status: 200,
          retryable: false,
          durationMs: 7,
          data: {
            jiraWorkItemDevelopmentArtifacts: {
              pageInfo: { hasNextPage: false, endCursor: null },
              edges: [
                {
                  node: {
                    __typename: 'ExternalPullRequest',
                    id: 'ari:cloud:graph:ext:pr/99',
                    title: 'PR #99 Retry exponential jitter',
                    url: 'https://github.com/example-org/checkout/pull/99',
                    status: 'Open',
                  },
                },
              ],
            },
          },
        };
      }

      if (query.includes('ShipSignalRecentUserWork')) {
        return {
          ok: true,
          status: 200,
          retryable: false,
          durationMs: 5,
          data: {
            atlassianUserWorkQuery: {
              pageInfo: { hasNextPage: false, endCursor: null },
              edges: [
                {
                  node: {
                    __typename: 'ConfluencePage',
                    id: 'ari:cloud:confluence:cloud-1:page/777',
                    title: 'Retry Runbook Q4',
                    webUrl: 'https://example.atlassian.net/wiki/spaces/ENG/pages/777',
                  },
                },
              ],
            },
          },
        };
      }

      return {
        ok: false,
        status: 400,
        data: null,
        retryable: false,
        durationMs: 1,
        errorCode: 'INVALID_INPUT',
      };
    },
  };

  const jiraTransport: JiraReadTransport = {
    async getCurrentUserAccountId() {
      return { ok: true, status: 200, data: 'acct-999' };
    },
    async searchAssignedIssues() {
      return { ok: true, status: 200, data: [] };
    },
    async getIssue() {
      return {
        ok: true,
        status: 200,
        data: {
          id: '10042',
          key: 'SHOP-42',
          fields: {
            summary: 'Checkout retry handler',
            status: { name: 'In Progress' },
            priority: { name: 'High' },
          },
        },
      };
    },
  };

  const adapter = new LiveAdapter(
    {
      mode: 'live',
      cloudId: 'cloud-1',
      accountId: 'acct-999',
      siteUrl: 'https://example.atlassian.net',
    },
    { twgTransport, jiraTransport },
  );

  const assigned = await adapter.getAssignedWorkItems();
  AssignedWorkItemsResponseSchema.parse(assigned);
  assert.equal(assigned.items.length, 2);
  assert.equal(assigned.items[0].source.sourceType, 'teamwork_graph');
  assert.equal(assigned.traces[0].outcome, 'success');

  const context = await adapter.getWorkItemContext('SHOP-42');
  WorkItemContextSchema.parse(context);
  assert.equal(context.workItem.id, targetAri);

  const parentRel = context.relationships.find((r) => r.kind === 'PARENT');
  assert.equal(parentRel?.fromId, parentAri);
  assert.equal(parentRel?.toId, targetAri);

  const blockedRel = context.relationships.find((r) => r.kind === 'BLOCKED_BY');
  assert.equal(blockedRel?.fromId, targetAri);
  assert.equal(blockedRel?.toId, blockerAri);

  assert.equal(context.artifacts.length, 1);
  assert.equal(context.artifacts[0].source.sourceType, 'teamwork_graph');

  const recent = await adapter.getRecentWorkContext();
  assert.equal(recent.items.length, 1);
  assert.equal(recent.items[0].evidence.relationshipType, 'UNLINKED_RECENT_CONTEXT');

  const brief = await adapter.buildHandoffBrief('SHOP-42');
  HandoffBriefSchema.parse(brief);
  assert.equal(brief.mode, 'live');
  assert.equal(brief.statusClassification, 'blocked');
  assert.ok(brief.factualFindings.every((f) => f.evidence.length > 0));
  assert.ok(brief.recommendedNextAction.evidence.length > 0);
});

test('LiveAdapter surfaces permission denial, rate limits, GraphQL validation, partial artifacts, and missing identity ARI honestly', async () => {
  const deniedErr = classifyTwgResponseError(403);
  assert.equal(deniedErr.errorCode, 'PERMISSION_DENIED');
  assert.equal(deniedErr.retryable, false);

  const rateErr = classifyTwgResponseError(429);
  assert.equal(rateErr.errorCode, 'RATE_LIMITED');
  assert.equal(rateErr.retryable, true);

  const gqlValidationErr = classifyTwgResponseError(200, [
    { message: 'Validation error: Cannot query field foo on JiraWorkItem' },
  ]);
  assert.equal(gqlValidationErr.errorCode, 'GRAPHQL_VALIDATION_ERROR');
  assert.equal(gqlValidationErr.retryable, false);

  // Missing identity ARI never fabricates an ARI or falls back to mock
  const missingIdAdapter = new LiveAdapter(
    { mode: 'live', cloudId: 'cloud-1' },
    {
      twgTransport: {
        async execute() {
          throw new Error('Should not execute TWG without identity ARI');
        },
      },
      jiraTransport: {
        async getCurrentUserAccountId() {
          return { ok: false, status: 401, data: null, errorCode: 'PERMISSION_DENIED' };
        },
        async searchAssignedIssues() {
          return { ok: false, status: 401, data: null };
        },
        async getIssue() {
          return { ok: false, status: 401, data: null };
        },
      },
    },
  );
  const missingRes = await missingIdAdapter.getAssignedWorkItems();
  assert.equal(missingRes.items.length, 0);
  assert.equal(missingRes.error?.code, 'PERMISSION_DENIED');
  assert.equal(missingRes.traces[0].outcome, 'permission_denied');

  // Rate limit on assigned work returns structured error rather than faking empty success
  const rateLimitedAdapter = new LiveAdapter(
    { mode: 'live', cloudId: 'cloud-1', accountId: 'acct-1' },
    {
      twgTransport: {
        async execute() {
          return {
            ok: false,
            status: 429,
            data: null,
            errorCode: 'RATE_LIMITED',
            errorMessage: 'Rate limit exceeded',
            retryable: true,
            durationMs: 12,
          };
        },
      },
      jiraTransport: {
        async getCurrentUserAccountId() {
          return { ok: true, status: 200, data: 'acct-1' };
        },
        async searchAssignedIssues() {
          return { ok: true, status: 200, data: [] };
        },
        async getIssue() {
          return { ok: false, status: 503, data: null };
        },
      },
    },
  );
  const rateRes = await rateLimitedAdapter.getAssignedWorkItems();
  assert.equal(rateRes.items.length, 0);
  assert.equal(rateRes.error?.code, 'RATE_LIMITED');
  assert.equal(rateRes.error?.retryable, true);

  // Partial failure: artifacts permission denied while hierarchy succeeds
  const partialAdapter = new LiveAdapter(
    { mode: 'live', cloudId: 'cloud-1', accountId: 'acct-1' },
    {
      twgTransport: {
        async execute(query) {
          if (query.includes('ShipSignalDevelopmentArtifacts')) {
            return {
              ok: false,
              status: 403,
              data: null,
              errorCode: 'PERMISSION_DENIED',
              errorMessage: 'Artifact scope not granted',
              retryable: false,
              durationMs: 3,
            };
          }
          if (query.includes('ShipSignalWorkItemHierarchy')) {
            return {
              ok: true,
              status: 200,
              retryable: false,
              durationMs: 4,
              data: {
                parents: { pageInfo: { hasNextPage: false }, edges: [] },
                blockedBy: { pageInfo: { hasNextPage: false }, edges: [] },
              },
            };
          }
          return {
            ok: true,
            status: 200,
            retryable: false,
            durationMs: 4,
            data: {
              jiraWorkItem: {
                id: 'ari:cloud:jira:cloud-1:issue/55',
                key: 'SHOP-55',
                summary: 'Partial scope test',
              },
            },
          };
        },
      },
      jiraTransport: {
        async getCurrentUserAccountId() {
          return { ok: true, status: 200, data: 'acct-1' };
        },
        async searchAssignedIssues() {
          return { ok: true, status: 200, data: [] };
        },
        async getIssue() {
          return {
            ok: true,
            status: 200,
            data: {
              id: '55',
              key: 'SHOP-55',
              fields: { summary: 'Partial scope test', status: { name: 'To Do' } },
            },
          };
        },
      },
    },
  );
  const partialCtx = await partialAdapter.getWorkItemContext('SHOP-55');
  assert.equal(partialCtx.artifacts.length, 0);
  assert.ok(
    partialCtx.uncertaintyNotes.some((note) =>
      note.includes('Development artifact scopes returned unavailable'),
    ),
  );
  const artifactTrace = partialCtx.traces.find(
    (t) => t.queryName === 'jiraWorkItemDevelopmentArtifacts',
  );
  assert.equal(artifactTrace?.outcome, 'permission_denied');
});

test('Mock, Replay, and Rovo Action share deterministic schema-validated HandoffBrief behavior', async () => {
  const mockAdapter = new MockAdapter();
  const mockAssigned = await mockAdapter.getAssignedWorkItems();
  assert.ok(mockAssigned.items.length > 0);
  const mockBrief = await mockAdapter.buildHandoffBrief('PAY-42');
  HandoffBriefSchema.parse(mockBrief);
  assert.equal(mockBrief.mode, 'mock');
  assert.equal(mockBrief.statusClassification, 'blocked');

  const replayAdapter = new ReplayAdapter();
  const replayAssigned = await replayAdapter.getAssignedWorkItems();
  assert.equal(replayAssigned.mode, 'replay');
  const replayBrief = await replayAdapter.buildHandoffBrief('CORE-901');
  HandoffBriefSchema.parse(replayBrief);
  assert.equal(replayBrief.mode, 'replay');
  assert.equal(replayBrief.statusClassification, 'blocked');
  assert.ok(
    replayBrief.factualFindings.every((f) =>
      f.evidence.every((e) => e.sourceType === 'recorded_replay'),
    ),
  );

  const missingBrief = compileHandoffBrief({
    mode: 'live',
    generatedAt: '2026-12-14T12:00:00Z',
    context: {
      workItem: {
        id: 'ari:cloud:jira:cloud-1:issue/70',
        key: 'SHOP-70',
        summary: 'Missing links',
        status: 'To Do',
        source: {
          sourceType: 'teamwork_graph',
          sourceId: 'SHOP-70',
          displayTitle: 'Teamwork Graph · SHOP-70',
        },
      },
      relatedItems: [],
      relationships: [],
      artifacts: [],
      traces: [],
      uncertaintyNotes: [],
    },
  });
  assert.equal(
    missingBrief.recommendedNextAction.action,
    'Not enough linked context to recommend a specific dependency action.',
  );

  // Rovo action smoke check across replay & invalid-input error path
  const rovoReplay = await runRovoAction({
    actionKey: 'build-handoff-brief',
    payload: { workItemId: 'CORE-901', mode: 'replay' },
  });
  HandoffBriefSchema.parse(rovoReplay);

  const rovoInvalid = await runRovoAction({
    actionKey: 'get-work-item-context',
    payload: {},
  });
  assert.equal((rovoInvalid as { code: string }).code, 'INVALID_INPUT');
});
