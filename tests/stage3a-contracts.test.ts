import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import assignedWorkJson from '../fixtures/mock/assigned-work.json';
import emptyDependenciesJson from '../fixtures/mock/empty-dependencies.json';
import missingArtifactsJson from '../fixtures/mock/missing-artifacts.json';
import permissionDeniedJson from '../fixtures/mock/permission-denied.json';
import riskScenariosJson from '../fixtures/mock/risk-scenarios.json';
import temporaryGraphFailureJson from '../fixtures/mock/temporary-graph-failure.json';
import workContextFullJson from '../fixtures/mock/work-context-full.json';
import { JiraReadTransport, LiveAdapter, TwgTransport } from '../src/backend/services/live-adapter';
import { MockAdapter } from '../src/backend/services/mock-adapter';
import { ReplayAdapter } from '../src/backend/services/replay-adapter';
import { TEAMWORK_GRAPH_QUERIES } from '../src/shared/graph/queries';
import {
  AssignedWorkItemSchema,
  AssignedWorkItemsResponseSchema,
  DevelopmentArtifactSchema,
  RelationshipKindSchema,
  WorkItemContextSchema,
} from '../src/shared/schemas';
import {
  normalizeDevelopmentArtifacts,
  normalizeWorkItemContext,
  RawTwgBundle,
} from '../src/shared/twg/normalizer';

test('Stage 3A schemas preserve backward compatibility without fabricating missing values', () => {
  assert.deepEqual(RelationshipKindSchema.options, ['PARENT', 'BLOCKED_BY', 'BLOCKS', 'CHILD']);

  const legacyItem = AssignedWorkItemSchema.parse({
    id: 'ari:cloud:jira:site:issue/1',
    key: 'LEG-1',
    summary: 'Legacy item without Stage 3A fields',
    status: 'To Do',
    priority: 'Medium',
    assignee: null,
    source: {
      sourceType: 'synthetic_mock',
      sourceId: 'LEG-1',
      displayTitle: 'Legacy item',
      synthetic: true,
    },
  });

  assert.equal(legacyItem.dueDate, undefined);
  assert.equal(legacyItem.projectKey, undefined);
  assert.equal(legacyItem.projectName, undefined);

  const legacyArtifact = DevelopmentArtifactSchema.parse({
    id: 'PR-1',
    type: 'pull_request',
    title: 'Legacy PR',
    source: {
      sourceType: 'synthetic_mock',
      sourceId: 'PR-1',
      displayTitle: 'PR-1',
      synthetic: true,
    },
  });
  assert.equal(legacyArtifact.updatedAt, undefined);

  assert.doesNotThrow(() => AssignedWorkItemsResponseSchema.parse(assignedWorkJson));
  assert.doesNotThrow(() => AssignedWorkItemsResponseSchema.parse(permissionDeniedJson));
  assert.doesNotThrow(() => AssignedWorkItemsResponseSchema.parse(temporaryGraphFailureJson));
  assert.doesNotThrow(() => WorkItemContextSchema.parse(workContextFullJson));
  assert.doesNotThrow(() => WorkItemContextSchema.parse(emptyDependenciesJson));
  assert.doesNotThrow(() => WorkItemContextSchema.parse(missingArtifactsJson));
});

test('TEAMWORK_GRAPH_QUERIES defines downstream BLOCKS/CHILD query separately from primary hierarchy', () => {
  assert.match(
    TEAMWORK_GRAPH_QUERIES.jiraWorkItemHierarchy.graphql,
    /parents:\s*jiraWorkItemHierarchy\(id:\s*\$id,\s*kinds:\s*\[PARENT\]/,
  );
  assert.match(
    TEAMWORK_GRAPH_QUERIES.jiraWorkItemHierarchy.graphql,
    /blockedBy:\s*jiraWorkItemHierarchy\(id:\s*\$id,\s*kinds:\s*\[BLOCKED_BY\]/,
  );
  assert.match(
    TEAMWORK_GRAPH_QUERIES.jiraWorkItemDownstreamHierarchy.graphql,
    /blocks:\s*jiraWorkItemHierarchy\(id:\s*\$id,\s*kinds:\s*\[BLOCKS\]/,
  );
  assert.match(
    TEAMWORK_GRAPH_QUERIES.jiraWorkItemDownstreamHierarchy.graphql,
    /children:\s*jiraWorkItemHierarchy\(id:\s*\$id,\s*kinds:\s*\[CHILD\]/,
  );
});

test('LiveAdapter preserves exact relationship directionality, extracts dueDate/project, and keeps provenance', async () => {
  const twgTransport: TwgTransport = {
    async execute(query, variables) {
      if (query.includes('ShipSignalWorkItem(')) {
        return {
          ok: true,
          status: 200,
          durationMs: 4,
          retryable: false,
          data: {
            jiraWorkItem: {
              id: variables.id,
              key: 'ENG-10',
              summary: 'Central API schema stabilization',
              status: { name: 'In Progress' },
              webUrl: 'https://example.atlassian.net/browse/ENG-10',
            },
          },
        };
      }
      if (query.includes('ShipSignalWorkItemHierarchy(')) {
        return {
          ok: true,
          status: 200,
          durationMs: 5,
          retryable: false,
          data: {
            parents: {
              pageInfo: { hasNextPage: false, endCursor: null },
              edges: [
                {
                  node: {
                    id: 'ari:cloud:jira:cloud-1:issue/1',
                    key: 'ENG-1',
                    summary: 'Parent Epic',
                    status: { name: 'In Progress' },
                    webUrl: 'https://example.atlassian.net/browse/ENG-1',
                  },
                },
              ],
            },
            blockedBy: {
              pageInfo: { hasNextPage: false, endCursor: null },
              edges: [
                {
                  node: {
                    id: 'ari:cloud:jira:cloud-1:issue/5',
                    key: 'ENG-5',
                    summary: 'Upstream blocker',
                    status: { name: 'To Do' },
                    webUrl: 'https://example.atlassian.net/browse/ENG-5',
                  },
                },
              ],
            },
          },
        };
      }
      if (query.includes('ShipSignalWorkItemDownstreamHierarchy(')) {
        return {
          ok: true,
          status: 200,
          durationMs: 6,
          retryable: false,
          data: {
            blocks: {
              pageInfo: { hasNextPage: false, endCursor: null },
              edges: [
                {
                  node: {
                    id: 'ari:cloud:jira:cloud-1:issue/20',
                    key: 'ENG-20',
                    summary: 'Downstream blocked task',
                    status: { name: 'Blocked' },
                    webUrl: 'https://example.atlassian.net/browse/ENG-20',
                  },
                },
              ],
            },
            children: {
              pageInfo: { hasNextPage: false, endCursor: null },
              edges: [
                {
                  node: {
                    id: 'ari:cloud:jira:cloud-1:issue/11',
                    key: 'ENG-11',
                    summary: 'Subtask implementation detail',
                    status: { name: 'In Progress' },
                    webUrl: 'https://example.atlassian.net/browse/ENG-11',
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
        durationMs: 3,
        retryable: false,
        data: {
          jiraWorkItemDevelopmentArtifacts: {
            pageInfo: { hasNextPage: false, endCursor: null },
            edges: [
              {
                node: {
                  __typename: 'ExternalPullRequest',
                  id: 'pr-101',
                  title: 'PR #101',
                  status: 'Open',
                  updatedAt: '2026-12-11T10:00:00Z',
                },
              },
            ],
          },
        },
      };
    },
  };

  const jiraTransport: JiraReadTransport = {
    async getCurrentUserAccountId() {
      return { ok: true, status: 200, data: 'acct-1' };
    },
    async searchAssignedIssues() {
      return {
        ok: true,
        status: 200,
        data: [
          {
            id: '10',
            key: 'ENG-10',
            fields: {
              summary: 'Central API schema stabilization',
              status: { name: 'In Progress' },
              priority: { name: 'High' },
              duedate: '2026-12-22',
              project: { key: 'ENG', name: 'Engineering Core' },
              updated: '2026-12-12T10:00:00Z',
            },
          },
          {
            id: '12',
            key: 'ENG-12',
            fields: {
              summary: 'Issue missing due date and project metadata',
              duedate: null,
            },
          },
        ],
      };
    },
    async getIssue() {
      return {
        ok: true,
        status: 200,
        data: {
          id: '10',
          key: 'ENG-10',
          fields: {
            summary: 'Central API schema stabilization',
            status: { name: 'In Progress' },
            priority: { name: 'High' },
            duedate: '2026-12-22',
            project: { key: 'ENG', name: 'Engineering Core' },
            updated: '2026-12-12T10:00:00Z',
          },
        },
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
    { twgTransport, jiraTransport },
  );

  // JQL fallback extraction
  const emptyTwgAssignedAdapter = new LiveAdapter(
    {
      mode: 'live',
      accountId: 'acct-1',
      cloudId: 'cloud-1',
      siteUrl: 'https://example.atlassian.net',
    },
    {
      twgTransport: {
        async execute() {
          return {
            ok: false,
            status: 403,
            data: null,
            errorCode: 'PERMISSION_DENIED',
            retryable: false,
            durationMs: 2,
          };
        },
      },
      jiraTransport,
    },
  );
  const assigned = await emptyTwgAssignedAdapter.getAssignedWorkItems();
  assert.equal(assigned.items[0].dueDate, '2026-12-22');
  assert.equal(assigned.items[0].projectKey, 'ENG');
  assert.equal(assigned.items[0].projectName, 'Engineering Core');
  assert.equal(assigned.items[1].dueDate, null);
  assert.equal(assigned.items[1].projectKey, null);

  const ctx = await adapter.getWorkItemContext('ENG-10');
  const selectedId = 'ari:cloud:jira:cloud-1:issue/10';
  assert.equal(ctx.workItem.dueDate, '2026-12-22');
  assert.equal(ctx.workItem.projectKey, 'ENG');
  assert.equal(ctx.workItem.projectName, 'Engineering Core');
  assert.equal(ctx.artifacts[0]?.updatedAt, '2026-12-11T10:00:00Z');

  // Verify exact directionality & distinct semantics for all 4 kinds
  const parentEdge = ctx.relationships.find((r) => r.kind === 'PARENT');
  const childEdge = ctx.relationships.find((r) => r.kind === 'CHILD');
  const blockedByEdge = ctx.relationships.find((r) => r.kind === 'BLOCKED_BY');
  const blocksEdge = ctx.relationships.find((r) => r.kind === 'BLOCKS');

  assert.equal(parentEdge?.fromId, 'ari:cloud:jira:cloud-1:issue/1');
  assert.equal(parentEdge?.toId, selectedId);
  assert.equal(parentEdge?.evidence.sourceType, 'teamwork_graph');

  assert.equal(childEdge?.fromId, selectedId);
  assert.equal(childEdge?.toId, 'ari:cloud:jira:cloud-1:issue/11');
  assert.equal(childEdge?.evidence.sourceType, 'teamwork_graph');

  assert.equal(blockedByEdge?.fromId, selectedId);
  assert.equal(blockedByEdge?.toId, 'ari:cloud:jira:cloud-1:issue/5');

  assert.equal(blocksEdge?.fromId, selectedId);
  assert.equal(blocksEdge?.toId, 'ari:cloud:jira:cloud-1:issue/20');
  assert.equal(blocksEdge?.evidence.sourceType, 'teamwork_graph');
});

test('LiveAdapter falls back to Jira outward blocks and subtasks when downstream TWG query is unavailable', async () => {
  const twgTransport: TwgTransport = {
    async execute(query) {
      if (query.includes('ShipSignalWorkItemDownstreamHierarchy')) {
        return {
          ok: false,
          status: 400,
          data: null,
          errorCode: 'GRAPHQL_VALIDATION_ERROR',
          errorMessage: 'Downstream hierarchy field unavailable in preview schema.',
          retryable: false,
          durationMs: 4,
        };
      }
      return {
        ok: true,
        status: 200,
        durationMs: 3,
        retryable: false,
        data: {},
      };
    },
  };

  const jiraTransport: JiraReadTransport = {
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
          id: '31',
          key: 'PAY-31',
          fields: {
            summary: 'Contract blocker',
            status: { name: 'In Review' },
            priority: { name: 'High' },
            duedate: '2026-12-16',
            project: { key: 'PAY', name: 'Payments Platform' },
            subtasks: [
              {
                id: '32',
                key: 'PAY-32',
                fields: { summary: 'Update JSON schema enum', status: { name: 'To Do' } },
              },
            ],
            issuelinks: [
              {
                type: { outward: 'blocks', inward: 'is blocked by' },
                outwardIssue: {
                  id: '42',
                  key: 'PAY-42',
                  fields: { summary: 'Implement checkout retry', status: { name: 'In Progress' } },
                },
              },
            ],
          },
        },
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
    { twgTransport, jiraTransport },
  );

  const ctx = await adapter.getWorkItemContext('PAY-31');
  const blocksEdge = ctx.relationships.find((r) => r.kind === 'BLOCKS');
  const childEdge = ctx.relationships.find((r) => r.kind === 'CHILD');
  const downstreamTrace = ctx.traces.find((t) => t.queryName === 'jiraWorkItemDownstreamHierarchy');

  assert.ok(blocksEdge, 'expected Jira outward BLOCKS fallback edge');
  assert.equal(blocksEdge?.fromId, 'ari:cloud:jira:cloud-1:issue/31');
  assert.equal(blocksEdge?.toId, 'ari:cloud:jira:cloud-1:issue/42');
  assert.equal(blocksEdge?.evidence.sourceType, 'jira_read_api');

  assert.ok(childEdge, 'expected Jira subtask CHILD fallback edge');
  assert.equal(childEdge?.fromId, 'ari:cloud:jira:cloud-1:issue/31');
  assert.equal(childEdge?.toId, 'ari:cloud:jira:cloud-1:issue/32');
  assert.equal(childEdge?.evidence.sourceType, 'jira_read_api');

  assert.equal(downstreamTrace?.outcome, 'temporary_failure');
  assert.equal(downstreamTrace?.errorCode, 'GRAPHQL_VALIDATION_ERROR');
  assert.ok(
    ctx.uncertaintyNotes.some((note) => note.includes('Downstream hierarchy field unavailable')),
  );
});

test('Stage 3A synthetic risk-scenarios.json passes schema, sanitization, and covers all 8 required scenarios', async () => {
  const rawText = fs.readFileSync(
    path.join(process.cwd(), 'fixtures/mock/risk-scenarios.json'),
    'utf8',
  );
  assert.equal(
    /[a-z0-9._%+-]+@(?!example\.com)[a-z0-9.-]+\.[a-z]{2,}/i.test(rawText),
    false,
    'must not contain non-synthetic emails',
  );
  assert.equal(
    /https:\/\/(?!example\.atlassian\.net)[a-z0-9-]+\.atlassian\.net/i.test(rawText),
    false,
    'must not contain real tenant URLs',
  );

  assert.equal(riskScenariosJson.synthetic, true);
  const scenarios = riskScenariosJson.contextsByKey;
  const keys = Object.keys(scenarios);
  assert.equal(keys.length, 8);

  const expectedScenarios = new Set([
    'central_blocker_fanout',
    'shared_downstream_blockers',
    'unassigned_blocker',
    'pr_waiting_for_review',
    'empty_dependency_context',
    'cyclic_relationship_graph',
    'incomplete_pagination',
    'permission_denied_query',
  ]);

  const seenScenarios = new Set<string>();
  const mockAdapter = new MockAdapter();

  for (const [key, entry] of Object.entries(scenarios)) {
    seenScenarios.add(entry.scenario);
    const parsed = WorkItemContextSchema.parse(entry);
    assert.equal(parsed.synthetic, true, `${key} must be synthetic`);
    assert.equal(parsed.workItem.synthetic, true, `${key}.workItem must be synthetic`);
    assert.equal(
      parsed.workItem.source.synthetic,
      true,
      `${key}.workItem.source must be synthetic`,
    );

    const resolved = await mockAdapter.getWorkItemContext(key);
    assert.equal(resolved.workItem.key, key);
  }

  assert.deepEqual(seenScenarios, expectedScenarios);

  // Verify specific semantics on key scenarios
  const fanout = WorkItemContextSchema.parse(scenarios['PAY-31']);
  assert.equal(fanout.relationships.filter((r) => r.kind === 'BLOCKS').length, 3);
  assert.equal(fanout.relationships.filter((r) => r.kind === 'PARENT').length, 1);

  const shared = WorkItemContextSchema.parse(scenarios['PAY-86']);
  assert.equal(shared.relationships.filter((r) => r.kind === 'BLOCKED_BY').length, 2);

  const unassigned = WorkItemContextSchema.parse(scenarios['PAY-88']);
  assert.equal(unassigned.relatedItems[0]?.assignee, null);

  const prWait = WorkItemContextSchema.parse(scenarios['PAY-89']);
  assert.equal(prWait.artifacts[0]?.state, 'Waiting for Review');
  assert.equal(prWait.artifacts[0]?.updatedAt, '2026-12-09T14:00:00Z');

  const cyclic = WorkItemContextSchema.parse(scenarios['PAY-90']);
  assert.ok(cyclic.relationships.some((r) => r.kind === 'BLOCKED_BY'));
  assert.ok(cyclic.relationships.some((r) => r.kind === 'BLOCKS'));

  const partial = WorkItemContextSchema.parse(scenarios['PAY-93']);
  assert.equal(partial.traces[0]?.outcome, 'partial');
  assert.equal(partial.traces[0]?.errorCode, 'RATE_LIMITED');

  const denied = WorkItemContextSchema.parse(scenarios['PAY-95']);
  assert.equal(denied.traces[0]?.outcome, 'permission_denied');
  assert.equal(denied.traces[0]?.errorCode, 'PERMISSION_DENIED');

  // Ensure original Stage 1 PAY-51 and PAY-71 fixtures remain untouched
  const p51 = await mockAdapter.getWorkItemContext('PAY-51');
  assert.equal(p51.workItem.summary, 'Add idempotency key validation');
  const p71 = await mockAdapter.getWorkItemContext('PAY-71');
  assert.equal(p71.workItem.status, null);
});

test('ReplayAdapter and TWG normalizer stay compatible with Stage 3A fields and BLOCKS/CHILD edges', async () => {
  const replay = new ReplayAdapter();
  const core901 = await replay.getWorkItemContext('CORE-901');
  assert.equal(core901.workItem.dueDate, '2026-12-18');
  assert.equal(core901.workItem.projectKey, 'CORE');
  assert.equal(core901.workItem.projectName, 'Core Runtime');
  assert.equal(core901.artifacts[0]?.updatedAt, '2026-12-12T18:30:00Z');

  const core914 = await replay.getWorkItemContext('CORE-914');
  assert.equal(core914.workItem.dueDate, null);

  const bundle: RawTwgBundle = {
    generatedAt: '2026-12-12T19:05:00Z',
    synthetic: true,
    assignedWorkGraphQL: {},
    assignedTraces: [],
    recentWorkGraphQL: {},
    recentTraces: [],
    contextsByKey: {
      'REP-1': {
        workItem: {
          id: 'ari:cloud:jira:r:issue/1',
          key: 'REP-1',
          summary: 'Replay parent-blocker test',
          dueDate: '2026-12-25',
          projectKey: 'REP',
        },
        blockedBy: [],
        blocks: [
          {
            fromId: 'ari:cloud:jira:r:issue/1',
            toItem: { id: 'ari:cloud:jira:r:issue/2', key: 'REP-2', summary: 'Blocked child' },
            relationshipSource: 'teamwork_graph',
          },
        ],
        children: [
          {
            fromId: 'ari:cloud:jira:r:issue/1',
            toItem: { id: 'ari:cloud:jira:r:issue/3', key: 'REP-3', summary: 'Subtask' },
            relationshipSource: 'jira_read_api',
          },
        ],
        pullRequests: [],
        commits: [],
        traces: [],
        uncertaintyNotes: [],
      },
    },
  };

  const normalized = normalizeWorkItemContext(bundle, 'REP-1', 'replay');
  assert.ok(normalized);
  assert.equal(
    normalized?.relationships.find((r) => r.kind === 'BLOCKS')?.evidence.sourceType,
    'recorded_replay',
  );
  assert.equal(
    normalized?.relationships.find((r) => r.kind === 'CHILD')?.toId,
    'ari:cloud:jira:r:issue/3',
  );

  const artifacts = normalizeDevelopmentArtifacts(
    [
      {
        __typename: 'ExternalPullRequest',
        id: 'pr-9',
        title: 'PR 9',
        updatedAt: '2026-12-10T01:02:03Z',
      },
    ],
    { sourceType: 'teamwork_graph' },
  );
  assert.equal(artifacts[0]?.updatedAt, '2026-12-10T01:02:03Z');
});
