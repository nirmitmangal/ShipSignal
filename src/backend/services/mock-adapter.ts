import { compileHandoffBrief } from '../../shared/brief/brief-compiler';
import {
  AssignedWorkItem,
  AssignedWorkItemsResponse,
  AssignedWorkItemsResponseSchema,
  HandoffBrief,
  RecentWorkContext,
  RecentWorkContextResponse,
  RecentWorkContextResponseSchema,
  ShipSignalAdapter,
  WorkItemContext,
  WorkItemContextSchema,
} from '../../shared/schemas';

const MOCK_TS = '2026-12-12T18:40:00Z';

const MOCK_ASSIGNED_ITEMS: AssignedWorkItem[] = [
  {
    id: 'ari:cloud:jira:synthetic-0000:issue/10412',
    key: 'PAY-412',
    summary: 'Enforce idempotency-key guard on settlement webhook retries',
    status: 'In Progress',
    priority: 'Highest',
    assignee: { accountId: 'synthetic-user-01', displayName: 'Mina Patel (Synthetic)' },
    updatedAt: '2026-12-12T18:15:00Z',
    synthetic: true,
    source: {
      sourceType: 'synthetic_mock',
      sourceId: 'PAY-412',
      displayTitle: 'Teamwork Graph Mock · PAY-412',
      sourceUrl: 'https://example.atlassian.net/browse/PAY-412',
      capturedAt: '2026-12-12T18:15:00Z',
      synthetic: true,
    },
  },
  {
    id: 'ari:cloud:jira:synthetic-0000:issue/10429',
    key: 'PAY-429',
    summary: 'Expose settlement reconciliation cursor pagination in ledger query',
    status: 'In Review',
    priority: 'Medium',
    assignee: { accountId: 'synthetic-user-01', displayName: 'Mina Patel (Synthetic)' },
    updatedAt: '2026-12-12T15:20:00Z',
    synthetic: true,
    source: {
      sourceType: 'synthetic_mock',
      sourceId: 'PAY-429',
      displayTitle: 'Teamwork Graph Mock · PAY-429',
      sourceUrl: 'https://example.atlassian.net/browse/PAY-429',
      capturedAt: '2026-12-12T15:20:00Z',
      synthetic: true,
    },
  },
  {
    id: 'ari:cloud:jira:synthetic-0000:issue/10088',
    key: 'AUTH-88',
    summary: 'Audit Forge OAuth token expiry telemetry in tenant session inspector',
    status: 'To Do',
    priority: 'High',
    assignee: { accountId: 'synthetic-user-01', displayName: 'Mina Patel (Synthetic)' },
    updatedAt: '2026-12-12T12:10:00Z',
    synthetic: true,
    source: {
      sourceType: 'synthetic_mock',
      sourceId: 'AUTH-88',
      displayTitle: 'Teamwork Graph Mock · AUTH-88',
      sourceUrl: 'https://example.atlassian.net/browse/AUTH-88',
      capturedAt: '2026-12-12T12:10:00Z',
      synthetic: true,
    },
  },
];

const MOCK_CONTEXTS: Record<string, WorkItemContext> = {
  'PAY-412': WorkItemContextSchema.parse({
    synthetic: true,
    workItem: MOCK_ASSIGNED_ITEMS[0],
    relatedItems: [
      {
        id: 'ari:cloud:jira:synthetic-0000:issue/10380',
        key: 'PAY-380',
        summary: 'Settlement Ledger Reliability Q4',
        status: 'In Progress',
        priority: 'High',
        assignee: { displayName: 'Devon Brooks (Synthetic)' },
        updatedAt: '2026-12-11T16:20:00Z',
        synthetic: true,
        source: {
          sourceType: 'synthetic_mock',
          sourceId: 'PAY-380',
          displayTitle: 'Parent Epic PAY-380',
          sourceUrl: 'https://example.atlassian.net/browse/PAY-380',
          relationshipType: 'PARENT',
          capturedAt: '2026-12-11T16:20:00Z',
          synthetic: true,
        },
      },
      {
        id: 'ari:cloud:jira:synthetic-0000:issue/10108',
        key: 'INF-108',
        summary: 'Provision Redis cluster keyspace TTL policy for webhook dedup store',
        status: 'In Review',
        priority: 'Highest',
        assignee: { displayName: 'Sora Takahashi (Synthetic)' },
        updatedAt: '2026-12-12T17:50:00Z',
        synthetic: true,
        source: {
          sourceType: 'synthetic_mock',
          sourceId: 'INF-108',
          displayTitle: 'Direct Blocker INF-108',
          sourceUrl: 'https://example.atlassian.net/browse/INF-108',
          relationshipType: 'BLOCKED_BY',
          capturedAt: '2026-12-12T17:50:00Z',
          synthetic: true,
        },
      },
      {
        id: 'ari:cloud:jira:synthetic-0000:issue/10219',
        key: 'SEC-219',
        summary: 'Rotate HMAC signing secret across staging & prod payment workers',
        status: 'Blocked',
        priority: 'High',
        assignee: { displayName: 'Elena Vance (Synthetic)' },
        updatedAt: '2026-12-12T14:05:00Z',
        synthetic: true,
        source: {
          sourceType: 'synthetic_mock',
          sourceId: 'SEC-219',
          displayTitle: 'Direct Blocker SEC-219',
          sourceUrl: 'https://example.atlassian.net/browse/SEC-219',
          relationshipType: 'BLOCKED_BY',
          capturedAt: '2026-12-12T14:05:00Z',
          synthetic: true,
        },
      },
      {
        id: 'ari:cloud:jira:synthetic-0000:issue/10112',
        key: 'INF-112',
        summary: 'Update Vault KMS IAM policy for worker secret rotation role',
        status: 'Blocked',
        priority: 'Highest',
        assignee: { displayName: 'Marcus Reid (Synthetic)' },
        updatedAt: '2026-12-12T11:30:00Z',
        synthetic: true,
        source: {
          sourceType: 'synthetic_mock',
          sourceId: 'INF-112',
          displayTitle: '2-Hop Upstream Blocker INF-112',
          sourceUrl: 'https://example.atlassian.net/browse/INF-112',
          relationshipType: 'BLOCKED_BY',
          capturedAt: '2026-12-12T11:30:00Z',
          synthetic: true,
        },
      },
    ],
    relationships: [
      {
        fromId: 'ari:cloud:jira:synthetic-0000:issue/10380',
        toId: 'ari:cloud:jira:synthetic-0000:issue/10412',
        kind: 'PARENT',
        evidence: {
          sourceType: 'synthetic_mock',
          sourceId: 'rel-parent-380-412',
          displayTitle: 'PARENT edge PAY-380 -> PAY-412',
          relationshipType: 'PARENT',
          capturedAt: '2026-12-11T16:20:00Z',
          synthetic: true,
        },
      },
      {
        fromId: 'ari:cloud:jira:synthetic-0000:issue/10412',
        toId: 'ari:cloud:jira:synthetic-0000:issue/10108',
        kind: 'BLOCKED_BY',
        evidence: {
          sourceType: 'synthetic_mock',
          sourceId: 'rel-blocked-412-108',
          displayTitle: 'BLOCKED_BY edge PAY-412 -> INF-108',
          relationshipType: 'BLOCKED_BY',
          capturedAt: '2026-12-12T17:50:00Z',
          synthetic: true,
        },
      },
      {
        fromId: 'ari:cloud:jira:synthetic-0000:issue/10412',
        toId: 'ari:cloud:jira:synthetic-0000:issue/10219',
        kind: 'BLOCKED_BY',
        evidence: {
          sourceType: 'synthetic_mock',
          sourceId: 'rel-blocked-412-219',
          displayTitle: 'BLOCKED_BY edge PAY-412 -> SEC-219',
          relationshipType: 'BLOCKED_BY',
          capturedAt: '2026-12-12T14:05:00Z',
          synthetic: true,
        },
      },
      {
        fromId: 'ari:cloud:jira:synthetic-0000:issue/10219',
        toId: 'ari:cloud:jira:synthetic-0000:issue/10112',
        kind: 'BLOCKED_BY',
        evidence: {
          sourceType: 'synthetic_mock',
          sourceId: 'rel-blocked-219-112',
          displayTitle: 'BLOCKED_BY edge SEC-219 -> INF-112',
          relationshipType: 'BLOCKED_BY',
          capturedAt: '2026-12-12T11:30:00Z',
          synthetic: true,
        },
      },
    ],
    artifacts: [
      {
        id: 'ari:cloud:graph:synthetic:pull-request/1842',
        type: 'pull_request',
        title: 'PR #1842 feat(webhooks): add idempotency-key middleware and 409 guard',
        url: 'https://github.com/example-org/ledger-service/pull/1842',
        repository: {
          name: 'example-org/ledger-service',
          url: 'https://github.com/example-org/ledger-service',
          provider: 'github',
        },
        state: 'Changes Requested',
        synthetic: true,
        source: {
          sourceType: 'synthetic_mock',
          sourceId: 'PR-1842',
          displayTitle: 'PR #1842 · example-org/ledger-service',
          sourceUrl: 'https://github.com/example-org/ledger-service/pull/1842',
          capturedAt: '2026-12-12T18:05:00Z',
          synthetic: true,
        },
      },
      {
        id: 'ari:cloud:graph:synthetic:pull-request/1819',
        type: 'pull_request',
        title: 'PR #1819 chore(redis): enable volatile-lru and 24h dedup TTL',
        url: 'https://github.com/example-org/infra-terraform/pull/1819',
        repository: {
          name: 'example-org/infra-terraform',
          url: 'https://github.com/example-org/infra-terraform',
          provider: 'github',
        },
        state: 'Approved · Ready to Merge',
        synthetic: true,
        source: {
          sourceType: 'synthetic_mock',
          sourceId: 'PR-1819',
          displayTitle: 'PR #1819 · example-org/infra-terraform (linked via INF-108)',
          sourceUrl: 'https://github.com/example-org/infra-terraform/pull/1819',
          capturedAt: '2026-12-12T17:40:00Z',
          synthetic: true,
        },
      },
      {
        id: 'ari:cloud:graph:synthetic:commit/a4f9c2e',
        type: 'commit',
        title: 'a4f9c2e test: add duplicate webhook replay integration suite',
        url: 'https://github.com/example-org/ledger-service/commit/a4f9c2e',
        repository: { name: 'example-org/ledger-service', provider: 'github' },
        state: 'Committed',
        synthetic: true,
        source: {
          sourceType: 'synthetic_mock',
          sourceId: 'commit-a4f9c2e',
          displayTitle: 'Commit a4f9c2e · example-org/ledger-service',
          sourceUrl: 'https://github.com/example-org/ledger-service/commit/a4f9c2e',
          capturedAt: '2026-12-12T16:55:00Z',
          synthetic: true,
        },
      },
      {
        id: 'ari:cloud:graph:synthetic:deployment/stg-892',
        type: 'deployment',
        title: 'ledger-service staging #892',
        url: 'https://github.com/example-org/ledger-service/deployments',
        repository: { name: 'example-org/ledger-service', provider: 'github' },
        state: 'Failed healthcheck (ERR_DEDUP_TTL_UNSET)',
        synthetic: true,
        source: {
          sourceType: 'synthetic_mock',
          sourceId: 'deploy-stg-892',
          displayTitle: 'Staging Deployment #892',
          sourceUrl: 'https://github.com/example-org/ledger-service/deployments',
          capturedAt: '2026-12-12T17:12:00Z',
          synthetic: true,
        },
      },
    ],
    traces: [
      {
        queryName: 'jiraWorkItem',
        mode: 'mock',
        durationMs: 3,
        resultCount: 1,
        outcome: 'success',
      },
      {
        queryName: 'jiraWorkItemBlockedBy',
        mode: 'mock',
        durationMs: 4,
        resultCount: 3,
        outcome: 'success',
      },
      {
        queryName: 'jiraWorkItemLinkedExternalPullRequests',
        mode: 'mock',
        durationMs: 4,
        resultCount: 2,
        outcome: 'success',
      },
    ],
    uncertaintyNotes: [],
  }),

  'PAY-429': WorkItemContextSchema.parse({
    synthetic: true,
    workItem: MOCK_ASSIGNED_ITEMS[1],
    relatedItems: [
      {
        id: 'ari:cloud:jira:synthetic-0000:issue/10380',
        key: 'PAY-380',
        summary: 'Settlement Ledger Reliability Q4',
        status: 'In Progress',
        priority: 'High',
        assignee: { displayName: 'Devon Brooks (Synthetic)' },
        synthetic: true,
        source: {
          sourceType: 'synthetic_mock',
          sourceId: 'PAY-380',
          displayTitle: 'Parent Epic PAY-380',
          sourceUrl: 'https://example.atlassian.net/browse/PAY-380',
          relationshipType: 'PARENT',
          synthetic: true,
        },
      },
    ],
    relationships: [
      {
        fromId: 'ari:cloud:jira:synthetic-0000:issue/10380',
        toId: 'ari:cloud:jira:synthetic-0000:issue/10429',
        kind: 'PARENT',
        evidence: {
          sourceType: 'synthetic_mock',
          sourceId: 'rel-parent-380-429',
          displayTitle: 'PARENT edge PAY-380 -> PAY-429',
          relationshipType: 'PARENT',
          synthetic: true,
        },
      },
    ],
    artifacts: [
      {
        id: 'ari:cloud:graph:synthetic:pull-request/1855',
        type: 'pull_request',
        title: 'PR #1855 feat(api): keyset cursor pagination on ledger entries',
        url: 'https://github.com/example-org/ledger-service/pull/1855',
        repository: { name: 'example-org/ledger-service', provider: 'github' },
        state: 'Approved · CI Green',
        synthetic: true,
        source: {
          sourceType: 'synthetic_mock',
          sourceId: 'PR-1855',
          displayTitle: 'PR #1855 · example-org/ledger-service',
          sourceUrl: 'https://github.com/example-org/ledger-service/pull/1855',
          capturedAt: '2026-12-12T15:10:00Z',
          synthetic: true,
        },
      },
    ],
    traces: [
      {
        queryName: 'jiraWorkItem',
        mode: 'mock',
        durationMs: 3,
        resultCount: 1,
        outcome: 'success',
      },
      {
        queryName: 'jiraWorkItemBlockedBy',
        mode: 'mock',
        durationMs: 2,
        resultCount: 0,
        outcome: 'empty',
      },
      {
        queryName: 'jiraWorkItemLinkedExternalPullRequests',
        mode: 'mock',
        durationMs: 3,
        resultCount: 1,
        outcome: 'success',
      },
    ],
    uncertaintyNotes: [],
  }),

  'AUTH-88': WorkItemContextSchema.parse({
    synthetic: true,
    workItem: MOCK_ASSIGNED_ITEMS[2],
    relatedItems: [
      {
        id: 'ari:cloud:jira:synthetic-0000:issue/10084',
        key: 'AUTH-84',
        summary: 'Standardize session audit event envelope across Forge resolvers',
        status: 'In Progress',
        priority: 'High',
        assignee: { displayName: 'Marcus Reid (Synthetic)' },
        synthetic: true,
        source: {
          sourceType: 'synthetic_mock',
          sourceId: 'AUTH-84',
          displayTitle: 'Direct Blocker AUTH-84',
          sourceUrl: 'https://example.atlassian.net/browse/AUTH-84',
          relationshipType: 'BLOCKED_BY',
          synthetic: true,
        },
      },
    ],
    relationships: [
      {
        fromId: 'ari:cloud:jira:synthetic-0000:issue/10088',
        toId: 'ari:cloud:jira:synthetic-0000:issue/10084',
        kind: 'BLOCKED_BY',
        evidence: {
          sourceType: 'synthetic_mock',
          sourceId: 'rel-blocked-88-84',
          displayTitle: 'BLOCKED_BY edge AUTH-88 -> AUTH-84',
          relationshipType: 'BLOCKED_BY',
          synthetic: true,
        },
      },
    ],
    artifacts: [],
    traces: [
      {
        queryName: 'jiraWorkItem',
        mode: 'mock',
        durationMs: 3,
        resultCount: 1,
        outcome: 'success',
      },
      {
        queryName: 'jiraWorkItemBlockedBy',
        mode: 'mock',
        durationMs: 3,
        resultCount: 1,
        outcome: 'success',
      },
      {
        queryName: 'jiraWorkItemLinkedExternalPullRequests',
        mode: 'mock',
        durationMs: 2,
        resultCount: 0,
        outcome: 'empty',
      },
    ],
    uncertaintyNotes: [
      'No linked external pull requests or repositories were returned for AUTH-88.',
    ],
  }),
};

const MOCK_RECENT_WORK: RecentWorkContext[] = [
  {
    objectId: 'ari:cloud:jira:synthetic-0000:issue/10401',
    title: 'PAY-401: Benchmark Postgres connection pool saturation under webhook burst',
    objectType: 'JiraWorkItem',
    activityAt: '2026-12-12T13:40:00Z',
    note: 'Recent view only — no causal PARENT or BLOCKED_BY Graph edge proven.',
    synthetic: true,
    evidence: {
      sourceType: 'synthetic_mock',
      sourceId: 'PAY-401',
      displayTitle: 'atlassianUserRecentlyViewed · PAY-401',
      sourceUrl: 'https://example.atlassian.net/browse/PAY-401',
      capturedAt: '2026-12-12T13:40:00Z',
      synthetic: true,
    },
  },
  {
    objectId: 'ari:cloud:jira:synthetic-0000:issue/10099',
    title: 'INF-99: Upgrade Redis Enterprise cluster node sizing in us-west-2',
    objectType: 'JiraWorkItem',
    activityAt: '2026-12-11T19:10:00Z',
    note: 'Recent view only — kept separate from issue-linked relationships.',
    synthetic: true,
    evidence: {
      sourceType: 'synthetic_mock',
      sourceId: 'INF-99',
      displayTitle: 'atlassianUserRecentlyViewed · INF-99',
      sourceUrl: 'https://example.atlassian.net/browse/INF-99',
      capturedAt: '2026-12-11T19:10:00Z',
      synthetic: true,
    },
  },
];

export class MockAdapter implements ShipSignalAdapter {
  async getAssignedWorkItems(): Promise<AssignedWorkItemsResponse> {
    return AssignedWorkItemsResponseSchema.parse({
      mode: 'mock',
      items: MOCK_ASSIGNED_ITEMS,
      traces: [
        {
          queryName: 'atlassianUserAssignedJiraWorkItems',
          mode: 'mock',
          durationMs: 4,
          resultCount: MOCK_ASSIGNED_ITEMS.length,
          outcome: 'success',
        },
      ],
    });
  }

  async getWorkItemContext(workItemId: string): Promise<WorkItemContext> {
    if (Object.hasOwn(MOCK_CONTEXTS, workItemId)) {
      return MOCK_CONTEXTS[workItemId];
    }
    const byAri = Object.values(MOCK_CONTEXTS).find((c) => c.workItem.id === workItemId);
    if (byAri) return byAri;

    return WorkItemContextSchema.parse({
      synthetic: true,
      workItem: {
        id: workItemId,
        key: workItemId,
        summary: `Work item "${workItemId}" not found in synthetic mock dataset`,
        status: null,
        priority: null,
        assignee: null,
        synthetic: true,
        source: {
          sourceType: 'synthetic_mock',
          sourceId: workItemId,
          displayTitle: `Missing Mock Target ${workItemId}`,
          synthetic: true,
        },
      },
      relatedItems: [],
      relationships: [],
      artifacts: [],
      traces: [
        {
          queryName: 'jiraWorkItem',
          mode: 'mock',
          durationMs: 2,
          resultCount: 0,
          outcome: 'empty',
        },
      ],
      uncertaintyNotes: [`No synthetic fixture matches "${workItemId}".`],
    });
  }

  async getRecentWorkContext(): Promise<RecentWorkContextResponse> {
    return RecentWorkContextResponseSchema.parse({
      mode: 'mock',
      items: MOCK_RECENT_WORK,
      traces: [
        {
          queryName: 'atlassianUserRecentlyViewed',
          mode: 'mock',
          durationMs: 3,
          resultCount: MOCK_RECENT_WORK.length,
          outcome: 'success',
        },
      ],
    });
  }

  async buildHandoffBrief(workItemId: string): Promise<HandoffBrief> {
    const context = await this.getWorkItemContext(workItemId);
    return compileHandoffBrief({
      mode: 'mock',
      context,
      generatedAt: MOCK_TS,
    });
  }
}
