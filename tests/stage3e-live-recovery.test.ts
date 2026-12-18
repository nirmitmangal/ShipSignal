import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  classifyTwgResponseError,
  JiraReadTransport,
  LiveAdapter,
  TwgTransport,
} from '../src/backend/services/live-adapter';
import { buildWorkspaceRiskSnapshot } from '../src/shared/intelligence';

test('Stage 3E classifyTwgResponseError handles auth classifications, validation, rate limits, HTTP 401/403, and missing extensions', () => {
  assert.equal(
    classifyTwgResponseError(200, [
      { message: 'Denied', extensions: { classification: 'Unauthorized' } },
    ]).errorCode,
    'PERMISSION_DENIED',
  );
  assert.equal(
    classifyTwgResponseError(200, [
      { message: 'Denied', extensions: { classification: 'PermissionDenied' } },
    ]).errorCode,
    'PERMISSION_DENIED',
  );
  assert.equal(
    classifyTwgResponseError(200, [{ message: 'Denied', extensions: { code: 'AccessDenied' } }])
      .errorCode,
    'PERMISSION_DENIED',
  );
  assert.equal(
    classifyTwgResponseError(200, [
      { message: 'Cannot query field foo', extensions: { classification: 'ValidationError' } },
    ]).errorCode,
    'GRAPHQL_VALIDATION_ERROR',
  );
  assert.equal(
    classifyTwgResponseError(200, [
      { message: 'Upstream timeout', extensions: { classification: 'DataFetchingException' } },
    ]).errorCode,
    'TEMPORARY_GRAPH_FAILURE',
  );
  assert.equal(
    classifyTwgResponseError(200, [{ message: 'Unknown error' }]).errorCode,
    'TEMPORARY_GRAPH_FAILURE',
  );
  assert.equal(classifyTwgResponseError(401).errorCode, 'PERMISSION_DENIED');
  assert.equal(classifyTwgResponseError(403).errorCode, 'PERMISSION_DENIED');
  assert.equal(classifyTwgResponseError(429).errorCode, 'RATE_LIMITED');
});

test('Stage 3E LiveAdapter.getAssignedWorkItems falls back to Jira JQL on TWG TEMPORARY_GRAPH_FAILURE, GRAPHQL_VALIDATION_ERROR, and PERMISSION_DENIED', async () => {
  const jqlCalls: Array<{ jql: string; maxResults: number }> = [];
  const jiraTransport: JiraReadTransport = {
    async getCurrentUserAccountId() {
      return { ok: true, status: 200, data: 'acct-1' };
    },
    async searchAssignedIssues(jql, maxResults) {
      jqlCalls.push({ jql, maxResults });
      return {
        ok: true,
        status: 200,
        data: [
          {
            id: '101',
            key: 'DEV-101',
            fields: {
              summary: 'Investigate checkout retry queue',
              status: { name: 'In Progress' },
              priority: { name: 'High' },
              duedate: '2026-12-20',
              project: { key: 'DEV', name: 'Developer Platform' },
              updated: '2026-12-16T10:00:00Z',
            },
          },
        ],
      };
    },
    async getIssue() {
      return { ok: false, status: 404, data: null, errorCode: 'NOT_FOUND' };
    },
  };

  for (const twgErrCode of [
    'TEMPORARY_GRAPH_FAILURE',
    'GRAPHQL_VALIDATION_ERROR',
    'PERMISSION_DENIED',
  ] as const) {
    const twgTransport: TwgTransport = {
      async execute() {
        return {
          ok: false,
          status: twgErrCode === 'PERMISSION_DENIED' ? 403 : 200,
          data: null,
          errorCode: twgErrCode,
          errorMessage: `TWG ${twgErrCode}`,
          retryable: twgErrCode === 'TEMPORARY_GRAPH_FAILURE',
          durationMs: 4,
        };
      },
    };

    const adapter = new LiveAdapter(
      {
        mode: 'live',
        accountId: 'acct-1',
        cloudId: 'cloud-1',
        siteUrl: 'https://example.atlassian.net',
      },
      { twgTransport, jiraTransport, pageSize: 15 },
    );

    const res = await adapter.getAssignedWorkItems();
    assert.equal(res.mode, 'live');
    assert.equal(res.error, undefined);
    assert.equal(res.items.length, 1);
    assert.equal(res.items[0]?.key, 'DEV-101');
    assert.equal(res.items[0]?.source.sourceType, 'jira_read_api');
    assert.equal(res.items[0]?.synthetic, undefined);

    const twgTrace = res.traces.find((t) => t.queryName === 'atlassianUserAssignedJiraWorkItems');
    const jqlTrace = res.traces.find((t) => t.queryName === 'jiraSearchJql');
    assert.equal(twgTrace?.errorCode, twgErrCode);
    assert.equal(jqlTrace?.outcome, 'success');
    assert.equal(jqlTrace?.resultCount, 1);
    assert.ok(
      res.uncertaintyNotes?.some((n) => n.includes('Jira REST fallback')),
      `expected fallback uncertainty note for ${twgErrCode}`,
    );
  }

  assert.equal(jqlCalls.length, 3);
  assert.equal(jqlCalls[0]?.maxResults, 15);
});

test('Stage 3E LiveAdapter.getAssignedWorkItems returns honest structured error when both TWG and Jira JQL fail', async () => {
  const adapter = new LiveAdapter(
    { mode: 'live', accountId: 'acct-1', cloudId: 'cloud-1' },
    {
      twgTransport: {
        async execute() {
          return {
            ok: false,
            status: 200,
            data: null,
            errorCode: 'TEMPORARY_GRAPH_FAILURE',
            errorMessage: 'Teamwork Graph returned an execution error.',
            retryable: true,
            durationMs: 4,
          };
        },
      },
      jiraTransport: {
        async getCurrentUserAccountId() {
          return { ok: true, status: 200, data: 'acct-1' };
        },
        async searchAssignedIssues() {
          return {
            ok: false,
            status: 403,
            data: null,
            errorCode: 'PERMISSION_DENIED',
            errorMessage: 'Jira search scope denied.',
          };
        },
        async getIssue() {
          return { ok: false, status: 404, data: null };
        },
      },
    },
  );

  const res = await adapter.getAssignedWorkItems();
  assert.equal(res.mode, 'live');
  assert.equal(res.items.length, 0);
  assert.equal(res.error?.code, 'PERMISSION_DENIED');
  assert.ok(res.traces.some((t) => t.queryName === 'atlassianUserAssignedJiraWorkItems'));
  assert.ok(
    res.traces.some((t) => t.queryName === 'jiraSearchJql' && t.outcome === 'permission_denied'),
  );
});

test('Stage 3E Retry guard prevents undefined workItemId refetches and Jira REST fallback provenance stays non-TWG', () => {
  const appSource = fs.readFileSync(
    path.join(process.cwd(), 'static/shipsignal/src/app/App.tsx'),
    'utf8',
  );
  assert.match(
    appSource,
    /if\s*\(activeKey\)\s*\{\s*void contextQuery\.refetch\(\);\s*void briefQuery\.refetch\(\);\s*\}/,
  );

  const snapshot = buildWorkspaceRiskSnapshot({
    assignedWorkItems: [
      {
        id: 'ari:cloud:jira:cloud-1:issue/101',
        key: 'DEV-101',
        summary: 'Jira REST fallback item',
        status: 'In Progress',
        priority: 'High',
        assignee: null,
        source: {
          sourceType: 'jira_read_api',
          sourceId: 'DEV-101',
          displayTitle: 'Jira Read API · DEV-101',
          relationshipType: 'ASSIGNED_WORK',
        },
      },
    ],
    contexts: [],
    traces: [
      {
        queryName: 'atlassianUserAssignedJiraWorkItems',
        mode: 'live',
        durationMs: 4,
        resultCount: 0,
        outcome: 'temporary_failure',
        errorCode: 'TEMPORARY_GRAPH_FAILURE',
      },
      {
        queryName: 'jiraSearchJql',
        mode: 'live',
        durationMs: 12,
        resultCount: 1,
        outcome: 'success',
      },
    ],
    config: { referenceNowIso: '2026-12-18T00:00:00Z' },
  });

  assert.deepEqual(snapshot.provenance.origins, ['jira_read_api']);
  assert.equal(snapshot.provenance.live, true);
  assert.equal(snapshot.provenance.synthetic, false);
  assert.ok(snapshot.incompleteReasons.length > 0);
});
