import { DataMode } from '../schemas';

export interface TeamworkGraphQueryDescriptor {
  name: string;
  requiredScopes: string[];
  description: string;
  graphql: string;
}

/**
 * Stage 0 catalog of verified Teamwork Graph curated queries.
 * NOTE: Live execution is intentionally deferred until Stage 2.
 */
export const TEAMWORK_GRAPH_QUERIES: Record<string, TeamworkGraphQueryDescriptor> = {
  atlassianUserAssignedJiraWorkItems: {
    name: 'atlassianUserAssignedJiraWorkItems',
    requiredScopes: ['read:graph:issue:jira', 'read:graph:user:atlassian'],
    description: 'Fetch Jira work items assigned to a specific Atlassian user ARI.',
    graphql: `
      query ShipSignalAssignedWork($userId: ID!, $first: Int!) {
        atlassianUserAssignedJiraWorkItems(userId: $userId, first: $first) {
          edges {
            node {
              ... on JiraWorkItem {
                id
                key
                summary
                status {
                  name
                  statusCategory {
                    key
                  }
                }
                createdAt
                webUrl
              }
            }
          }
        }
      }
    `,
  },
  jiraWorkItem: {
    name: 'jiraWorkItem',
    requiredScopes: ['read:graph:issue:jira'],
    description: 'Direct JiraWorkItem object lookup by ARI.',
    graphql: `
      query ShipSignalWorkItem($id: ID!) {
        jiraWorkItem(id: $id) {
          id
          key
          summary
          status {
            name
            statusCategory {
              key
            }
          }
          webUrl
        }
      }
    `,
  },
  jiraWorkItemBlockedBy: {
    name: 'jiraWorkItemBlockedBy',
    requiredScopes: ['read:graph:issue:jira'],
    description: 'Traverse BLOCKED_BY edges for a JiraWorkItem ARI.',
    graphql: `
      query ShipSignalBlockedBy($id: ID!, $first: Int!) {
        jiraWorkItemBlockedBy(id: $id, first: $first) {
          edges {
            node {
              ... on JiraWorkItem {
                id
                key
                summary
                status {
                  name
                  statusCategory {
                    key
                  }
                }
                webUrl
              }
            }
          }
        }
      }
    `,
  },
  jiraWorkItemLinkedExternalPullRequests: {
    name: 'jiraWorkItemLinkedExternalPullRequests',
    requiredScopes: ['read:graph:issue:jira', 'read:graph:pull-request:external'],
    description: 'Fetch ExternalPullRequest nodes linked to a JiraWorkItem ARI.',
    graphql: `
      query ShipSignalLinkedPullRequests($id: ID!, $first: Int!) {
        jiraWorkItemLinkedExternalPullRequests(id: $id, first: $first) {
          edges {
            node {
              ... on ExternalPullRequest {
                id
                title
                url
              }
            }
          }
        }
      }
    `,
  },
  atlassianUserRecentlyViewed: {
    name: 'atlassianUserRecentlyViewed',
    requiredScopes: ['read:graph:user:atlassian', 'read:graph:issue:jira'],
    description: 'Fetch recent user activity (non-relational context only).',
    graphql: `
      query ShipSignalRecentWork($userId: ID!, $since: String!, $first: Int!) {
        atlassianUserRecentlyViewed(userId: $userId, since: $since, first: $first) {
          edges {
            node {
              __typename
              ... on JiraWorkItem {
                id
                key
                summary
                webUrl
              }
            }
          }
        }
      }
    `,
  },
};

export function isLiveQueryMode(mode: DataMode): boolean {
  return mode === 'live';
}
