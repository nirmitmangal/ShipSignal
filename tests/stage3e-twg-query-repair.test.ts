import assert from 'node:assert/strict';
import test from 'node:test';
import {
  classifyTwgResponseError,
  JiraReadTransport,
  LiveAdapter,
  TwgTransport,
} from '../src/backend/services/live-adapter';
import { TEAMWORK_GRAPH_QUERIES } from '../src/shared/graph/queries';

const TEST_CONTEXT = {
  mode: 'live' as const,
  accountId: 'acct-1',
  cloudId: 'cloud-1',
  siteUrl: 'https://shipsignaldev.atlassian.net',
};

const EMPTY_JIRA_TRANSPORT: JiraReadTransport = {
  async getCurrentUserAccountId() {
    return { ok: true, status: 200, data: 'acct-1' };
  },
  async searchAssignedIssues() {
    return { ok: true, status: 200, data: [] };
  },
  async getIssue() {
    return { ok: false, status: 404, data: null, errorCode: 'NOT_FOUND' };
  },
};

test('Every Teamwork Graph operation name follows [company]_[operation] naming format (company >= 3, operation >= 4, <= 100 chars)', () => {
  const opNameRegex = /^query\s+([a-z0-9_]+)\s*\(/;
  const validFormatRegex = /^[a-z]{3,}_[a-z0-9_]{4,}$/;
  const entries = Object.entries(TEAMWORK_GRAPH_QUERIES);
  assert.equal(entries.length, 6);
  assert.equal('jiraWorkItem' in TEAMWORK_GRAPH_QUERIES, false);

  for (const [key, def] of entries) {
    const match = def.graphql.trim().match(opNameRegex);
    assert.ok(match, `Query ${key} must have a named lowercase GraphQL operation`);
    const opName = match[1];
    assert.ok(
      opName.length <= 100,
      `Operation name ${opName} (${key}) exceeds 100 chars: ${opName.length}`,
    );
    assert.match(
      opName,
      validFormatRegex,
      `Operation name ${opName} (${key}) must match [company]_[operation] with company >= 3 and operation >= 4`,
    );
  }
});

test('atlassianUserWorkQuery does not declare or pass unsupported window argument', async () => {
  const recentQuery = TEAMWORK_GRAPH_QUERIES.atlassianUserWorkQuery.graphql;
  assert.equal(/\$window/.test(recentQuery), false, 'GraphQL query must not declare $window');
  assert.equal(
    /window\s*:/.test(recentQuery),
    false,
    'atlassianUserWorkQuery must not pass window argument',
  );
  assert.match(
    recentQuery,
    /atlassianUserWorkQuery\(userId:\s*\$userId,\s*first:\s*\$first,\s*after:\s*\$after\)/,
  );

  const capturedVars: Array<Record<string, unknown>> = [];
  const twgTransport: TwgTransport = {
    async execute(_query, variables) {
      capturedVars.push(variables);
      return {
        ok: true,
        status: 200,
        data: {
          atlassianUserWorkQuery: {
            edges: [],
            pageInfo: { hasNextPage: false, endCursor: null },
          },
        },
        retryable: false,
        durationMs: 2,
      };
    },
  };

  const adapter = new LiveAdapter(TEST_CONTEXT, {
    twgTransport,
    jiraTransport: EMPTY_JIRA_TRANSPORT,
  });
  await adapter.getRecentWorkContext();

  assert.equal(capturedVars.length, 1);
  assert.equal('window' in capturedVars[0], false, 'Caller must not pass window variable');
  assert.equal(typeof capturedVars[0].userId, 'string');
  assert.equal(typeof capturedVars[0].first, 'number');
});

test('GraphQL validation errors classify as GRAPHQL_VALIDATION_ERROR', () => {
  const classified = classifyTwgResponseError(200, [
    {
      message:
        "Validation error (UnknownArgument@[atlassianUserWorkQuery]) : Unknown field argument 'window'",
      extensions: { classification: 'ValidationError' },
      path: ['atlassianUserWorkQuery'],
    },
  ]);
  assert.equal(classified.errorCode, 'GRAPHQL_VALIDATION_ERROR');
  assert.equal(classified.retryable, false);
});

test('TEMPORARY_GRAPH_FAILURE and PERMISSION_DENIED trigger Jira REST fallback with jira_read_api provenance and incomplete-graph warning', async () => {
  const jiraTransport: JiraReadTransport = {
    ...EMPTY_JIRA_TRANSPORT,
    async searchAssignedIssues() {
      return {
        ok: true,
        status: 200,
        data: [
          {
            id: '201',
            key: 'PAY-201',
            fields: {
              summary: 'Verify settlement webhook retry',
              status: { name: 'In Progress' },
              priority: { name: 'High' },
              project: { key: 'PAY', name: 'Payments' },
              updated: '2026-12-17T08:00:00Z',
            },
          },
        ],
      };
    },
  };

  for (const errorCode of ['TEMPORARY_GRAPH_FAILURE', 'PERMISSION_DENIED'] as const) {
    const twgTransport: TwgTransport = {
      async execute() {
        return {
          ok: false,
          status: errorCode === 'PERMISSION_DENIED' ? 403 : 200,
          data: null,
          errorCode,
          errorMessage: `Simulated ${errorCode}`,
          retryable: errorCode === 'TEMPORARY_GRAPH_FAILURE',
          durationMs: 3,
        };
      },
    };
    const adapter = new LiveAdapter(TEST_CONTEXT, { twgTransport, jiraTransport });

    const result = await adapter.getAssignedWorkItems();
    assert.equal(result.mode, 'live');
    assert.equal(result.items.length, 1);
    assert.equal(result.items[0].key, 'PAY-201');
    assert.equal(result.items[0].source.sourceType, 'jira_read_api');
    assert.ok(
      result.traces.some(
        (t) => t.queryName === 'atlassianUserAssignedJiraWorkItems' && t.errorCode === errorCode,
      ),
    );
    assert.ok(
      result.traces.some((t) => t.queryName === 'jiraSearchJql' && t.outcome === 'success'),
    );
    assert.ok(
      result.uncertaintyNotes?.some((u) => u.toLowerCase().includes('fallback')),
      `Expected incomplete-graph fallback note for ${errorCode}`,
    );
  }
});

test('RATE_LIMITED retains existing behavior without triggering Jira REST fallback', async () => {
  let jiraFallbackCalled = false;
  const twgTransport: TwgTransport = {
    async execute() {
      return {
        ok: false,
        status: 429,
        data: null,
        errorCode: 'RATE_LIMITED',
        errorMessage: 'Rate limited',
        retryable: true,
        durationMs: 2,
      };
    },
  };
  const jiraTransport: JiraReadTransport = {
    ...EMPTY_JIRA_TRANSPORT,
    async searchAssignedIssues() {
      jiraFallbackCalled = true;
      return { ok: true, status: 200, data: [] };
    },
  };

  const adapter = new LiveAdapter(TEST_CONTEXT, { twgTransport, jiraTransport });
  const result = await adapter.getAssignedWorkItems();
  assert.equal(jiraFallbackCalled, false);
  assert.equal(result.items.length, 0);
  assert.equal(result.error?.code, 'RATE_LIMITED');
});

test('Successful Teamwork Graph response retains teamwork_graph provenance', async () => {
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
                    id: 'ari:cloud:jira:cloud-1:issue/301',
                    key: 'CORE-301',
                    summary: 'TWG native issue',
                    status: { name: 'In Progress' },
                    priority: { name: 'Medium' },
                    updated: '2026-12-18T05:00:00Z',
                  },
                },
              ],
              pageInfo: { hasNextPage: false, endCursor: null },
            },
          },
          retryable: false,
          durationMs: 4,
        };
      }
      return { ok: true, status: 200, data: {}, retryable: false, durationMs: 1 };
    },
  };
  const jiraTransport: JiraReadTransport = {
    ...EMPTY_JIRA_TRANSPORT,
    async searchAssignedIssues() {
      throw new Error('Jira fallback should not run when TWG succeeds');
    },
  };

  const adapter = new LiveAdapter(TEST_CONTEXT, { twgTransport, jiraTransport });
  const result = await adapter.getAssignedWorkItems();
  assert.equal(result.mode, 'live');
  assert.equal(result.items.length, 1);
  assert.equal(result.items[0].key, 'CORE-301');
  assert.equal(result.items[0].source.sourceType, 'teamwork_graph');
  assert.equal(result.items[0].synthetic, undefined);
  assert.ok(result.traces.every((t) => t.outcome === 'success'));
});

test('Live mode never silently substitutes Mock or Replay data when both TWG and Jira fail', async () => {
  const twgTransport: TwgTransport = {
    async execute() {
      return {
        ok: false,
        status: 200,
        data: null,
        errorCode: 'TEMPORARY_GRAPH_FAILURE',
        errorMessage: 'TWG down',
        retryable: true,
        durationMs: 2,
      };
    },
  };
  const jiraTransport: JiraReadTransport = {
    ...EMPTY_JIRA_TRANSPORT,
    async searchAssignedIssues() {
      return { ok: false, status: 403, data: null, errorCode: 'PERMISSION_DENIED' };
    },
    async getIssue() {
      return { ok: false, status: 403, data: null, errorCode: 'PERMISSION_DENIED' };
    },
  };

  const adapter = new LiveAdapter(TEST_CONTEXT, { twgTransport, jiraTransport });
  const result = await adapter.getAssignedWorkItems();
  assert.equal(result.mode, 'live');
  assert.equal(result.items.length, 0);
  assert.ok(result.error, 'Must surface explicit error rather than falling back to Mock/Replay');
  assert.equal(
    result.items.some((i) => i.synthetic),
    false,
  );
});
