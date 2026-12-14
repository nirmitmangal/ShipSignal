import { DataMode } from '../schemas';

export interface TeamworkGraphQueryDescriptor {
  name: string;
  requiredScopes: string[];
  description: string;
  graphql: string;
}

/**
 * Verified Teamwork Graph curated queries (no raw cypherQuery).
 * Every collection query includes Relay cursor pagination (`first`, `after`, `pageInfo`).
 */
export const TEAMWORK_GRAPH_QUERIES = {
  atlassianUserAssignedJiraWorkItems: {
    name: 'atlassianUserAssignedJiraWorkItems',
    requiredScopes: ['read:graph:user:atlassian', 'read:graph:issue:jira'],
    description: 'Fetch Jira work items assigned to an Atlassian user ARI with cursor pagination.',
    graphql: `
      query ShipSignalAssignedWork($userId: ID!, $first: Int!, $after: String) {
        atlassianUserAssignedJiraWorkItems(userId: $userId, first: $first, after: $after) {
          pageInfo {
            hasNextPage
            endCursor
          }
          edges {
            node {
              __typename
              ... on JiraWorkItem {
                id
                key
                summary
                status {
                  name
                }
                assignee {
                  name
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
          }
          assignee {
            name
          }
          createdAt
          webUrl
        }
      }
    `,
  },
  jiraWorkItemHierarchy: {
    name: 'jiraWorkItemHierarchy',
    requiredScopes: ['read:graph:issue:jira'],
    description:
      'Traverse documented PARENT and BLOCKED_BY hierarchy relationships relative to a JiraWorkItem ARI.',
    graphql: `
      query ShipSignalWorkItemHierarchy($id: ID!, $first: Int!) {
        parents: jiraWorkItemHierarchy(id: $id, kinds: [PARENT], first: $first) {
          pageInfo {
            hasNextPage
            endCursor
          }
          edges {
            node {
              __typename
              ... on JiraWorkItem {
                id
                key
                summary
                status {
                  name
                }
                assignee {
                  name
                }
                createdAt
                webUrl
              }
            }
          }
        }
        blockedBy: jiraWorkItemHierarchy(id: $id, kinds: [BLOCKED_BY], first: $first) {
          pageInfo {
            hasNextPage
            endCursor
          }
          edges {
            node {
              __typename
              ... on JiraWorkItem {
                id
                key
                summary
                status {
                  name
                }
                assignee {
                  name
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
  jiraWorkItemDownstreamHierarchy: {
    name: 'jiraWorkItemDownstreamHierarchy',
    requiredScopes: ['read:graph:issue:jira'],
    description:
      'Traverse documented BLOCKS and CHILD hierarchy relationships relative to a JiraWorkItem ARI.',
    graphql: `
      query ShipSignalWorkItemDownstreamHierarchy($id: ID!, $first: Int!) {
        blocks: jiraWorkItemHierarchy(id: $id, kinds: [BLOCKS], first: $first) {
          pageInfo {
            hasNextPage
            endCursor
          }
          edges {
            node {
              __typename
              ... on JiraWorkItem {
                id
                key
                summary
                status {
                  name
                }
                assignee {
                  name
                }
                createdAt
                webUrl
              }
            }
          }
        }
        children: jiraWorkItemHierarchy(id: $id, kinds: [CHILD], first: $first) {
          pageInfo {
            hasNextPage
            endCursor
          }
          edges {
            node {
              __typename
              ... on JiraWorkItem {
                id
                key
                summary
                status {
                  name
                }
                assignee {
                  name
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
  jiraWorkItemHierarchyPage: {
    name: 'jiraWorkItemHierarchyPage',
    requiredScopes: ['read:graph:issue:jira'],
    description:
      'Fetch subsequent cursor pages for a single JiraWorkItemHierarchyKind (PARENT, BLOCKED_BY, BLOCKS, or CHILD).',
    graphql: `
      query ShipSignalWorkItemHierarchyPage(
        $id: ID!
        $kinds: [JiraWorkItemHierarchyKind!]!
        $first: Int!
        $after: String
      ) {
        jiraWorkItemHierarchy(id: $id, kinds: $kinds, first: $first, after: $after) {
          pageInfo {
            hasNextPage
            endCursor
          }
          edges {
            node {
              __typename
              ... on JiraWorkItem {
                id
                key
                summary
                status {
                  name
                }
                assignee {
                  name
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
  jiraWorkItemDevelopmentArtifacts: {
    name: 'jiraWorkItemDevelopmentArtifacts',
    requiredScopes: [
      'read:graph:issue:jira',
      'read:graph:pull-request:external',
      'read:graph:commit:external',
      'read:graph:branch:external',
      'read:graph:deployment:external',
      'read:graph:repository:external',
    ],
    description:
      'Fetch linked ExternalPullRequest, ExternalCommit, ExternalBranch, ExternalDeployment, and ExternalRepository nodes for a JiraWorkItem ARI.',
    graphql: `
      query ShipSignalDevelopmentArtifacts($id: ID!, $first: Int!, $after: String) {
        jiraWorkItemDevelopmentArtifacts(id: $id, first: $first, after: $after) {
          pageInfo {
            hasNextPage
            endCursor
          }
          edges {
            node {
              __typename
              ... on ExternalPullRequest {
                id
                title
                url
                status
                containerId
              }
              ... on ExternalCommit {
                id
                title
                url
                containerId
              }
              ... on ExternalBranch {
                id
                name
                url
                containerId
              }
              ... on ExternalDeployment {
                id
                title
                url
                status
                containerId
              }
              ... on ExternalRepository {
                id
                name
                url
              }
            }
          }
        }
      }
    `,
  },
  atlassianUserWorkQuery: {
    name: 'atlassianUserWorkQuery',
    requiredScopes: [
      'read:graph:user:atlassian',
      'read:graph:issue:jira',
      'read:graph:page:confluence',
    ],
    description:
      'Fetch supplementary recent user activity (non-relational context only unless proved by an explicit Graph edge).',
    graphql: `
      query ShipSignalRecentUserWork($userId: ID!, $window: String!, $first: Int!, $after: String) {
        atlassianUserWorkQuery(userId: $userId, window: $window, first: $first, after: $after) {
          pageInfo {
            hasNextPage
            endCursor
          }
          edges {
            node {
              __typename
              ... on JiraWorkItem {
                id
                key
                summary
                createdAt
                webUrl
              }
              ... on ConfluencePage {
                id
                title
                webUrl
              }
            }
          }
        }
      }
    `,
  },
} satisfies Record<string, TeamworkGraphQueryDescriptor>;

export type TeamworkGraphQueryName = keyof typeof TEAMWORK_GRAPH_QUERIES;

export function isLiveQueryMode(mode: DataMode): boolean {
  return mode === 'live';
}
