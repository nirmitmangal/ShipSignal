import { TeamworkGraphBundle } from '../../shared/twg-normalizer';

/**
 * Sanitized, redacted Teamwork Graph GraphQL replay capture.
 * Uses non-customer synthetic identifiers (`example.atlassian.net`, `00000000-...`)
 * while exercising the exact GraphQL -> Domain normalization pipeline used in `live` mode.
 */
export const REPLAY_TWG_BUNDLE: TeamworkGraphBundle = {
  activeUserLabel: 'Alex Rivera (Sanitized Replay Capture)',
  generatedAt: '2026-12-12T19:05:00Z',
  assignedItemsGraphQL: {
    atlassianUserAssignedJiraWorkItems: {
      edges: [
        {
          node: {
            id: 'ari:cloud:jira:00000000-0000-0000-0000-000000000001:issue/20901',
            key: 'CORE-901',
            summary: 'Eliminate race condition in distributed lock renewal during worker graceful drain',
            issueType: { name: 'Bug' },
            status: { name: 'In Progress', statusCategory: { key: 'indeterminate' } },
            priority: { name: 'Highest' },
            assignee: { displayName: 'Alex Rivera' },
            updatedAt: '2026-12-12T18:52:00Z',
            webUrl: 'https://example.atlassian.net/browse/CORE-901',
          },
        },
        {
          node: {
            id: 'ari:cloud:jira:00000000-0000-0000-0000-000000000001:issue/20914',
            key: 'CORE-914',
            summary: 'Emit OpenTelemetry span attributes for queue retry backoff',
            issueType: { name: 'Story' },
            status: { name: 'In Review', statusCategory: { key: 'indeterminate' } },
            priority: { name: 'Medium' },
            assignee: { displayName: 'Alex Rivera' },
            updatedAt: '2026-12-12T16:15:00Z',
            webUrl: 'https://example.atlassian.net/browse/CORE-914',
          },
        },
      ],
    },
  },
  workItemDetailsByKey: {
    'CORE-901': {
      jiraWorkItem: {
        id: 'ari:cloud:jira:00000000-0000-0000-0000-000000000001:issue/20901',
        key: 'CORE-901',
        summary: 'Eliminate race condition in distributed lock renewal during worker graceful drain',
        issueType: 'Bug',
        status: { name: 'In Progress', category: 'in_progress' },
        priority: 'Highest',
        assignee: 'Alex Rivera',
        teamName: 'Runtime Execution',
        updatedAt: '2026-12-12T18:52:00Z',
        webUrl: 'https://example.atlassian.net/browse/CORE-901',
        parent: {
          id: 'ari:cloud:jira:00000000-0000-0000-0000-000000000001:issue/20850',
          key: 'CORE-850',
          summary: 'Zero-Downtime Worker Rollouts',
          issueType: 'Epic',
          status: 'In Progress',
          statusCategory: 'in_progress',
          priority: 'High',
          assignee: 'Samira Chen',
          updatedAt: '2026-12-11T10:00:00Z',
          webUrl: 'https://example.atlassian.net/browse/CORE-850',
        },
      },
      jiraWorkItemBlockedBy: {
        edges: [
          {
            relationSource: 'teamwork_graph',
            blockedTargetId: 'ari:cloud:jira:00000000-0000-0000-0000-000000000001:issue/20901',
            node: {
              id: 'ari:cloud:jira:00000000-0000-0000-0000-000000000001:issue/20888',
              key: 'PLAT-888',
              summary: 'Upgrade etcd lease client to v3.5.17 to fix keepalive cancellation',
              issueType: 'Task',
              status: 'In Review',
              statusCategory: 'in_progress',
              priority: 'Highest',
              assignee: 'Jordan Lee',
              updatedAt: '2026-12-12T18:10:00Z',
              webUrl: 'https://example.atlassian.net/browse/PLAT-888',
            },
          },
        ],
      },
      jiraWorkItemLinkedExternalPullRequests: {
        edges: [
          {
            node: {
              id: 'ari:cloud:graph:replay:pull-request/4102',
              title: 'PR #4102 fix(lock): cancel heartbeat timer before releasing lease',
              repository: 'example/worker-runtime',
              branchOrRef: 'fix/core-901-lease-drain',
              state: 'Changes Requested',
              stateTone: 'caution',
              author: 'Alex Rivera',
              updatedAt: '2026-12-12T18:30:00Z',
              webUrl: 'https://github.com/example-org/worker-runtime/pull/4102',
            },
          },
        ],
      },
      jiraWorkItemLinkedExternalCommits: {
        edges: [
          {
            node: {
              id: 'ari:cloud:graph:replay:commit/d82a10f',
              sha: 'd82a10f',
              message: 'test(lock): reproduce lease renewal race under SIGTERM',
              repository: 'example/worker-runtime',
              author: 'Alex Rivera',
              committedAt: '2026-12-12T17:45:00Z',
              webUrl: 'https://github.com/example-org/worker-runtime/commit/d82a10f',
            },
          },
        ],
      },
      jiraWorkItemLinkedExternalDeployments: {
        edges: [],
      },
      jiraWorkItemLinkedConfluencePages: {
        edges: [
          {
            node: {
              id: 'ari:cloud:confluence:00000000-0000-0000-0000-000000000001:page/9042',
              title: 'Postmortem & Architecture Note: Worker Lease Drain Protocol',
              spaceName: 'Runtime Engineering (CORE)',
              author: 'Samira Chen',
              updatedAt: '2026-12-11T14:20:00Z',
              excerpt: 'Requires lease heartbeat cancellation prior to connection pool drain to prevent split-brain ownership.',
              webUrl: 'https://example.atlassian.net/wiki/spaces/CORE/pages/9042',
            },
          },
        ],
      },
      scopeDiagnostics: [
        {
          scope: 'read:graph:issue:jira',
          domain: 'teamwork_graph_issue',
          status: 'replayed',
          note: 'Replayed sanitized Teamwork Graph issue + BLOCKED_BY capture.',
        },
        {
          scope: 'read:graph:pull-request:external',
          domain: 'teamwork_graph_pr',
          status: 'replayed',
          note: 'Replayed sanitized ExternalPullRequest connection (1 PR).',
        },
        {
          scope: 'read:graph:commit:external',
          domain: 'teamwork_graph_commit',
          status: 'replayed',
          note: 'Replayed sanitized ExternalCommit connection (1 commit).',
        },
        {
          scope: 'read:graph:deployment:external',
          domain: 'teamwork_graph_deployment',
          status: 'empty_or_ungranted',
          note: 'Replay capture returned 0 deployments for CORE-901.',
        },
        {
          scope: 'read:graph:page:confluence',
          domain: 'confluence',
          status: 'replayed',
          note: 'Replayed sanitized ConfluencePage connection (1 page).',
        },
      ],
      diagnosticsNotice:
        'Replay capture mode: parsed via shared Teamwork Graph GraphQL normalizer using sanitized example.atlassian.net payloads.',
    },

    'CORE-914': {
      jiraWorkItem: {
        id: 'ari:cloud:jira:00000000-0000-0000-0000-000000000001:issue/20914',
        key: 'CORE-914',
        summary: 'Emit OpenTelemetry span attributes for queue retry backoff',
        issueType: 'Story',
        status: { name: 'In Review', category: 'in_progress' },
        priority: 'Medium',
        assignee: 'Alex Rivera',
        teamName: 'Runtime Execution',
        updatedAt: '2026-12-12T16:15:00Z',
        webUrl: 'https://example.atlassian.net/browse/CORE-914',
        parent: {
          id: 'ari:cloud:jira:00000000-0000-0000-0000-000000000001:issue/20850',
          key: 'CORE-850',
          summary: 'Zero-Downtime Worker Rollouts',
          issueType: 'Epic',
          status: 'In Progress',
          statusCategory: 'in_progress',
          priority: 'High',
          assignee: 'Samira Chen',
          updatedAt: '2026-12-11T10:00:00Z',
          webUrl: 'https://example.atlassian.net/browse/CORE-850',
        },
      },
      jiraWorkItemBlockedBy: { edges: [] },
      jiraWorkItemLinkedExternalPullRequests: {
        edges: [
          {
            node: {
              id: 'ari:cloud:graph:replay:pull-request/4118',
              title: 'PR #4118 feat(otel): add retry.attempt and backoff_ms span attrs',
              repository: 'example/worker-runtime',
              branchOrRef: 'feat/core-914-otel-attrs',
              state: 'Approved · Ready to Merge',
              stateTone: 'ready',
              author: 'Alex Rivera',
              updatedAt: '2026-12-12T16:00:00Z',
              webUrl: 'https://github.com/example-org/worker-runtime/pull/4118',
            },
          },
        ],
      },
      jiraWorkItemLinkedExternalCommits: { edges: [] },
      jiraWorkItemLinkedExternalDeployments: { edges: [] },
      jiraWorkItemLinkedConfluencePages: { edges: [] },
      scopeDiagnostics: [
        {
          scope: 'read:graph:issue:jira',
          domain: 'teamwork_graph_issue',
          status: 'replayed',
          note: 'Replayed sanitized Teamwork Graph issue capture (0 blockers).',
        },
        {
          scope: 'read:graph:pull-request:external',
          domain: 'teamwork_graph_pr',
          status: 'replayed',
          note: 'Replayed sanitized ExternalPullRequest connection (1 PR).',
        },
        {
          scope: 'read:graph:page:confluence',
          domain: 'confluence',
          status: 'empty_or_ungranted',
          note: 'No Confluence pages linked to CORE-914 in replay capture.',
        },
      ],
      diagnosticsNotice:
        'Replay capture mode: CORE-914 demonstrates clean unblocked merge readiness with missing Confluence links.',
    },
  },
};
