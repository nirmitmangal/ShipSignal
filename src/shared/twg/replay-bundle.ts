import {
  AssignedWorkItemsResponse,
  HandoffBrief,
  RecentWorkContextResponse,
  ShipSignalAdapter,
  WorkItemContext,
  WorkItemContextSchema,
} from '../schemas';
import {
  buildBriefFromNormalizedContext,
  normalizeAssignedItems,
  normalizeRecentWork,
  normalizeWorkItemContext,
  RawTwgBundle,
} from './normalizer';

export const RECORDED_REPLAY_BUNDLE: RawTwgBundle = {
  generatedAt: '2026-12-12T19:05:00Z',
  synthetic: true,
  assignedWorkGraphQL: {
    atlassianUserAssignedJiraWorkItems: {
      pageInfo: { hasNextPage: false, endCursor: null },
      edges: [
        {
          node: {
            __typename: 'JiraWorkItem',
            id: 'ari:cloud:jira:00000000-0000-0000-0000-000000000001:issue/20901',
            key: 'CORE-901',
            summary:
              'Eliminate race condition in distributed lock renewal during worker graceful drain',
            status: { name: 'In Progress', statusCategory: { key: 'indeterminate' } },
            priority: 'Highest',
            assigneeName: 'Alex Rivera (Sanitized Replay)',
            updatedAt: '2026-12-12T18:52:00Z',
            dueDate: '2026-12-18',
            projectKey: 'CORE',
            projectName: 'Core Runtime',
            webUrl: 'https://example.atlassian.net/browse/CORE-901',
          },
        },
        {
          node: {
            __typename: 'JiraWorkItem',
            id: 'ari:cloud:jira:00000000-0000-0000-0000-000000000001:issue/10004',
            key: 'KAN-4',
            summary: 'ShipSignal Live Integration Test',
            status: { name: 'To Do', statusCategory: { key: 'new' } },
            priority: 'High',
            assigneeName: 'Engineer (Sanitized Replay)',
            updatedAt: '2026-12-18T11:30:00Z',
            projectKey: 'KAN',
            projectName: 'ShipSignal Verification',
            webUrl: 'https://example.atlassian.net/browse/KAN-4',
          },
        },
        {
          node: {
            __typename: 'JiraWorkItem',
            id: 'ari:cloud:jira:00000000-0000-0000-0000-000000000001:issue/10005',
            key: 'KAN-5',
            summary: 'Prepare deployment configuration',
            status: { name: 'To Do', statusCategory: { key: 'new' } },
            priority: 'High',
            assigneeName: null,
            updatedAt: '2026-12-16T09:00:00Z',
            dueDate: '2026-12-17',
            projectKey: 'KAN',
            projectName: 'ShipSignal Verification',
            webUrl: 'https://example.atlassian.net/browse/KAN-5',
          },
        },
        {
          node: {
            __typename: 'JiraWorkItem',
            id: 'ari:cloud:jira:00000000-0000-0000-0000-000000000001:issue/10006',
            key: 'KAN-6',
            summary: 'Release smoke testing',
            status: { name: 'To Do', statusCategory: { key: 'new' } },
            priority: 'Medium',
            assigneeName: null,
            updatedAt: '2026-12-17T14:00:00Z',
            projectKey: 'KAN',
            projectName: 'ShipSignal Verification',
            webUrl: 'https://example.atlassian.net/browse/KAN-6',
          },
        },
        {
          node: {
            __typename: 'JiraWorkItem',
            id: 'ari:cloud:jira:00000000-0000-0000-0000-000000000001:issue/20914',
            key: 'CORE-914',
            summary: 'Emit OpenTelemetry span attributes for queue retry backoff',
            status: { name: 'In Review', statusCategory: { key: 'indeterminate' } },
            priority: 'Medium',
            assigneeName: 'Alex Rivera (Sanitized Replay)',
            updatedAt: '2026-12-12T16:15:00Z',
            webUrl: 'https://example.atlassian.net/browse/CORE-914',
          },
        },
      ],
    },
  },
  assignedTraces: [
    {
      queryName: 'atlassianUserAssignedJiraWorkItems',
      mode: 'replay',
      durationMs: 2,
      resultCount: 5,
      outcome: 'success',
    },
  ],
  recentWorkGraphQL: {
    atlassianUserWorkQuery: {
      pageInfo: { hasNextPage: false, endCursor: null },
      edges: [
        {
          node: {
            __typename: 'JiraWorkItem',
            id: 'ari:cloud:jira:00000000-0000-0000-0000-000000000001:issue/20890',
            key: 'PLAT-890',
            summary: 'Review cluster etcd compaction cadence',
            webUrl: 'https://example.atlassian.net/browse/PLAT-890',
            createdAt: '2026-12-12T17:10:00Z',
          },
        },
        {
          node: {
            __typename: 'JiraWorkItem',
            id: 'ari:cloud:jira:00000000-0000-0000-0000-000000000001:issue/10005',
            key: 'KAN-5',
            summary: 'Prepare deployment configuration',
            webUrl: 'https://example.atlassian.net/browse/KAN-5',
            createdAt: '2026-12-16T09:00:00Z',
          },
        },
        {
          node: {
            __typename: 'JiraWorkItem',
            id: 'ari:cloud:jira:00000000-0000-0000-0000-000000000001:issue/10004',
            key: 'KAN-4',
            summary: 'ShipSignal Live Integration Test',
            webUrl: 'https://example.atlassian.net/browse/KAN-4',
            createdAt: '2026-12-18T11:30:00Z',
          },
        },
      ],
    },
  },
  recentTraces: [
    {
      queryName: 'atlassianUserWorkQuery',
      mode: 'replay',
      durationMs: 1,
      resultCount: 3,
      outcome: 'success',
    },
  ],
  contextsByKey: {
    'CORE-901': {
      workItem: {
        id: 'ari:cloud:jira:00000000-0000-0000-0000-000000000001:issue/20901',
        key: 'CORE-901',
        summary:
          'Eliminate race condition in distributed lock renewal during worker graceful drain',
        status: 'In Progress',
        priority: 'Highest',
        assigneeName: 'Alex Rivera (Sanitized Replay)',
        updatedAt: '2026-12-12T18:52:00Z',
        dueDate: '2026-12-18',
        projectKey: 'CORE',
        projectName: 'Core Runtime',
        webUrl: 'https://example.atlassian.net/browse/CORE-901',
      },
      parent: {
        id: 'ari:cloud:jira:00000000-0000-0000-0000-000000000001:issue/20850',
        key: 'CORE-850',
        summary: 'Zero-Downtime Worker Rollouts',
        status: 'In Progress',
        priority: 'High',
        webUrl: 'https://example.atlassian.net/browse/CORE-850',
        relationshipSource: 'teamwork_graph',
      },
      blockedBy: [
        {
          fromId: 'ari:cloud:jira:00000000-0000-0000-0000-000000000001:issue/20901',
          toItem: {
            id: 'ari:cloud:jira:00000000-0000-0000-0000-000000000001:issue/20888',
            key: 'PLAT-888',
            summary: 'Upgrade etcd lease client to v3.5.17 to fix keepalive cancellation',
            status: 'In Review',
            priority: 'Highest',
            assigneeName: 'Jordan Lee (Sanitized Replay)',
            webUrl: 'https://example.atlassian.net/browse/PLAT-888',
          },
          relationshipSource: 'teamwork_graph',
        },
      ],
      pullRequests: [
        {
          id: 'ari:cloud:graph:replay:pull-request/4102',
          title: 'PR #4102 fix(lock): cancel heartbeat timer before releasing lease',
          url: 'https://github.com/example-org/worker-runtime/pull/4102',
          repoName: 'example-org/worker-runtime',
          repoUrl: 'https://github.com/example-org/worker-runtime',
          state: 'Changes Requested',
          capturedAt: '2026-12-12T18:30:00Z',
        },
      ],
      commits: [
        {
          id: 'ari:cloud:graph:replay:commit/d82a10f',
          title: 'd82a10f test(lock): reproduce lease renewal race under SIGTERM',
          url: 'https://github.com/example-org/worker-runtime/commit/d82a10f',
          repoName: 'example-org/worker-runtime',
          capturedAt: '2026-12-12T17:45:00Z',
        },
      ],
      traces: [
        {
          queryName: 'jiraWorkItem',
          mode: 'replay',
          durationMs: 2,
          resultCount: 1,
          outcome: 'success',
        },
        {
          queryName: 'jiraWorkItemHierarchy',
          mode: 'replay',
          durationMs: 2,
          resultCount: 2,
          outcome: 'success',
        },
        {
          queryName: 'jiraWorkItemDevelopmentArtifacts',
          mode: 'replay',
          durationMs: 2,
          resultCount: 2,
          outcome: 'success',
        },
      ],
      uncertaintyNotes: [],
    },
    'CORE-914': {
      workItem: {
        id: 'ari:cloud:jira:00000000-0000-0000-0000-000000000001:issue/20914',
        key: 'CORE-914',
        summary: 'Emit OpenTelemetry span attributes for queue retry backoff',
        status: 'In Review',
        priority: 'Medium',
        assigneeName: 'Alex Rivera (Sanitized Replay)',
        updatedAt: '2026-12-12T16:15:00Z',
        webUrl: 'https://example.atlassian.net/browse/CORE-914',
      },
      parent: {
        id: 'ari:cloud:jira:00000000-0000-0000-0000-000000000001:issue/20850',
        key: 'CORE-850',
        summary: 'Zero-Downtime Worker Rollouts',
        status: 'In Progress',
        priority: 'High',
        webUrl: 'https://example.atlassian.net/browse/CORE-850',
        relationshipSource: 'teamwork_graph',
      },
      blockedBy: [],
      pullRequests: [
        {
          id: 'ari:cloud:graph:replay:pull-request/4118',
          title: 'PR #4118 feat(otel): add retry.attempt and backoff_ms span attrs',
          url: 'https://github.com/example-org/worker-runtime/pull/4118',
          repoName: 'example-org/worker-runtime',
          repoUrl: 'https://github.com/example-org/worker-runtime',
          state: 'Approved · Ready to Merge',
          capturedAt: '2026-12-12T16:00:00Z',
        },
      ],
      commits: [],
      traces: [
        {
          queryName: 'jiraWorkItem',
          mode: 'replay',
          durationMs: 1,
          resultCount: 1,
          outcome: 'success',
        },
        {
          queryName: 'jiraWorkItemHierarchy',
          mode: 'replay',
          durationMs: 1,
          resultCount: 1,
          outcome: 'success',
        },
        {
          queryName: 'jiraWorkItemDevelopmentArtifacts',
          mode: 'replay',
          durationMs: 1,
          resultCount: 1,
          outcome: 'success',
        },
      ],
      uncertaintyNotes: [],
    },
    'KAN-4': {
      workItem: {
        id: 'ari:cloud:jira:00000000-0000-0000-0000-000000000001:issue/10004',
        key: 'KAN-4',
        summary: 'ShipSignal Live Integration Test',
        status: 'To Do',
        priority: 'High',
        assigneeName: 'Engineer (Sanitized Replay)',
        updatedAt: '2026-12-18T11:30:00Z',
        projectKey: 'KAN',
        projectName: 'ShipSignal Verification',
        webUrl: 'https://example.atlassian.net/browse/KAN-4',
      },
      parent: null,
      blockedBy: [
        {
          fromId: 'ari:cloud:jira:00000000-0000-0000-0000-000000000001:issue/10004',
          toItem: {
            id: 'ari:cloud:jira:00000000-0000-0000-0000-000000000001:issue/10005',
            key: 'KAN-5',
            summary: 'Prepare deployment configuration',
            status: 'To Do',
            priority: 'High',
            assigneeName: null,
            dueDate: '2026-12-17',
            projectKey: 'KAN',
            projectName: 'ShipSignal Verification',
            webUrl: 'https://example.atlassian.net/browse/KAN-5',
          },
          relationshipSource: 'jira_read_api',
        },
      ],
      blocks: [
        {
          fromId: 'ari:cloud:jira:00000000-0000-0000-0000-000000000001:issue/10004',
          toItem: {
            id: 'ari:cloud:jira:00000000-0000-0000-0000-000000000001:issue/10006',
            key: 'KAN-6',
            summary: 'Release smoke testing',
            status: 'To Do',
            priority: 'Medium',
            assigneeName: null,
            projectKey: 'KAN',
            projectName: 'ShipSignal Verification',
            webUrl: 'https://example.atlassian.net/browse/KAN-6',
          },
          relationshipSource: 'jira_read_api',
        },
      ],
      pullRequests: [],
      commits: [],
      traces: [
        {
          queryName: 'jiraGetIssue',
          mode: 'replay',
          durationMs: 2,
          resultCount: 1,
          outcome: 'success',
        },
        {
          queryName: 'jiraWorkItemHierarchy',
          mode: 'replay',
          durationMs: 2,
          resultCount: 1,
          outcome: 'success',
        },
        {
          queryName: 'jiraWorkItemDownstreamHierarchy',
          mode: 'replay',
          durationMs: 2,
          resultCount: 1,
          outcome: 'success',
        },
        {
          queryName: 'jiraWorkItemDevelopmentArtifacts',
          mode: 'replay',
          durationMs: 1,
          resultCount: 0,
          outcome: 'empty',
        },
      ],
      uncertaintyNotes: [
        'Sanitized Replay bundle modeled from verified Jira KAN-5 -> KAN-4 -> KAN-6 chain; no linked development artifacts captured.',
      ],
    },
    'KAN-5': {
      workItem: {
        id: 'ari:cloud:jira:00000000-0000-0000-0000-000000000001:issue/10005',
        key: 'KAN-5',
        summary: 'Prepare deployment configuration',
        status: 'To Do',
        priority: 'High',
        assigneeName: null,
        updatedAt: '2026-12-16T09:00:00Z',
        dueDate: '2026-12-17',
        projectKey: 'KAN',
        projectName: 'ShipSignal Verification',
        webUrl: 'https://example.atlassian.net/browse/KAN-5',
      },
      parent: null,
      blockedBy: [],
      blocks: [
        {
          fromId: 'ari:cloud:jira:00000000-0000-0000-0000-000000000001:issue/10005',
          toItem: {
            id: 'ari:cloud:jira:00000000-0000-0000-0000-000000000001:issue/10004',
            key: 'KAN-4',
            summary: 'ShipSignal Live Integration Test',
            status: 'To Do',
            priority: 'High',
            assigneeName: 'Engineer (Sanitized Replay)',
            projectKey: 'KAN',
            projectName: 'ShipSignal Verification',
            webUrl: 'https://example.atlassian.net/browse/KAN-4',
          },
          relationshipSource: 'jira_read_api',
        },
      ],
      pullRequests: [],
      commits: [],
      traces: [
        {
          queryName: 'jiraGetIssue',
          mode: 'replay',
          durationMs: 2,
          resultCount: 1,
          outcome: 'success',
        },
        {
          queryName: 'jiraWorkItemHierarchy',
          mode: 'replay',
          durationMs: 1,
          resultCount: 0,
          outcome: 'empty',
        },
        {
          queryName: 'jiraWorkItemDownstreamHierarchy',
          mode: 'replay',
          durationMs: 2,
          resultCount: 1,
          outcome: 'success',
        },
        {
          queryName: 'jiraWorkItemDevelopmentArtifacts',
          mode: 'replay',
          durationMs: 1,
          resultCount: 0,
          outcome: 'empty',
        },
      ],
      uncertaintyNotes: [
        'Sanitized Replay bundle modeled from verified Jira KAN-5 -> KAN-4 -> KAN-6 chain; no linked development artifacts captured.',
      ],
    },
    'KAN-6': {
      workItem: {
        id: 'ari:cloud:jira:00000000-0000-0000-0000-000000000001:issue/10006',
        key: 'KAN-6',
        summary: 'Release smoke testing',
        status: 'To Do',
        priority: 'Medium',
        assigneeName: null,
        updatedAt: '2026-12-17T14:00:00Z',
        projectKey: 'KAN',
        projectName: 'ShipSignal Verification',
        webUrl: 'https://example.atlassian.net/browse/KAN-6',
      },
      parent: null,
      blockedBy: [
        {
          fromId: 'ari:cloud:jira:00000000-0000-0000-0000-000000000001:issue/10006',
          toItem: {
            id: 'ari:cloud:jira:00000000-0000-0000-0000-000000000001:issue/10004',
            key: 'KAN-4',
            summary: 'ShipSignal Live Integration Test',
            status: 'To Do',
            priority: 'High',
            assigneeName: 'Engineer (Sanitized Replay)',
            projectKey: 'KAN',
            projectName: 'ShipSignal Verification',
            webUrl: 'https://example.atlassian.net/browse/KAN-4',
          },
          relationshipSource: 'jira_read_api',
        },
      ],
      blocks: [],
      pullRequests: [],
      commits: [],
      traces: [
        {
          queryName: 'jiraGetIssue',
          mode: 'replay',
          durationMs: 2,
          resultCount: 1,
          outcome: 'success',
        },
        {
          queryName: 'jiraWorkItemHierarchy',
          mode: 'replay',
          durationMs: 2,
          resultCount: 1,
          outcome: 'success',
        },
        {
          queryName: 'jiraWorkItemDownstreamHierarchy',
          mode: 'replay',
          durationMs: 1,
          resultCount: 0,
          outcome: 'empty',
        },
        {
          queryName: 'jiraWorkItemDevelopmentArtifacts',
          mode: 'replay',
          durationMs: 1,
          resultCount: 0,
          outcome: 'empty',
        },
      ],
      uncertaintyNotes: [
        'Sanitized Replay bundle modeled from verified Jira KAN-5 -> KAN-4 -> KAN-6 chain; no linked development artifacts captured.',
      ],
    },
  },
};

export class SharedReplayAdapter implements ShipSignalAdapter {
  async getAssignedWorkItems(): Promise<AssignedWorkItemsResponse> {
    return normalizeAssignedItems(RECORDED_REPLAY_BUNDLE, 'replay');
  }

  async getWorkItemContext(workItemId: string): Promise<WorkItemContext> {
    const normalized = normalizeWorkItemContext(RECORDED_REPLAY_BUNDLE, workItemId, 'replay');
    if (normalized) return normalized;

    return WorkItemContextSchema.parse({
      synthetic: true,
      workItem: {
        id: workItemId,
        key: workItemId,
        summary: `Work item "${workItemId}" not present in sanitized replay capture`,
        status: null,
        priority: null,
        assignee: null,
        synthetic: true,
        source: {
          sourceType: 'recorded_replay',
          sourceId: workItemId,
          displayTitle: `Missing Replay Target ${workItemId}`,
          synthetic: true,
        },
      },
      relatedItems: [],
      relationships: [],
      artifacts: [],
      traces: [
        {
          queryName: 'jiraWorkItem',
          mode: 'replay',
          durationMs: 1,
          resultCount: 0,
          outcome: 'empty',
        },
      ],
      uncertaintyNotes: [`No recorded Teamwork Graph capture matches "${workItemId}".`],
    });
  }

  async getRecentWorkContext(): Promise<RecentWorkContextResponse> {
    return normalizeRecentWork(RECORDED_REPLAY_BUNDLE, 'replay');
  }

  async buildHandoffBrief(workItemId: string): Promise<HandoffBrief> {
    const context = await this.getWorkItemContext(workItemId);
    return buildBriefFromNormalizedContext(context, 'replay', RECORDED_REPLAY_BUNDLE.generatedAt);
  }
}
