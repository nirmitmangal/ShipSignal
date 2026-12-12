import api, { route } from '@forge/api';
import {
  AssignedWorkListResponse,
  ScopeStatus,
  WorkItemMapSnapshot,
} from './shared/schemas';
import {
  normalizeAssignedWorkList,
  normalizeWorkItemMapSnapshot,
  TeamworkGraphBundle,
} from './shared/twg-normalizer';

interface ForgeInvocationUserContext {
  accountId?: string;
  cloudId?: string;
  siteUrl?: string;
}

interface TwgGraphQLResponse<T = Record<string, unknown>> {
  data?: T | null;
  errors?: Array<{ message?: string; path?: Array<string | number> }>;
}

const ASSIGNED_WORK_ITEMS_QUERY = `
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
            }
            createdAt
            webUrl
          }
        }
      }
    }
  }
`;

const WORK_ITEM_BY_ID_QUERY = `
  query ShipSignalWorkItem($id: ID!) {
    jiraWorkItem(id: $id) {
      id
      key
      summary
      status {
        name
      }
      webUrl
    }
  }
`;

const WORK_ITEM_BLOCKED_BY_QUERY = `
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
            }
            webUrl
          }
        }
      }
    }
  }
`;

const WORK_ITEM_PRS_QUERY = `
  query ShipSignalLinkedPRs($id: ID!, $first: Int!) {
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
`;

const WORK_ITEM_COMMITS_QUERY = `
  query ShipSignalLinkedCommits($id: ID!, $first: Int!) {
    jiraWorkItemLinkedExternalCommits(id: $id, first: $first) {
      edges {
        node {
          ... on ExternalCommit {
            id
            title
            url
          }
        }
      }
    }
  }
`;

const WORK_ITEM_DEPLOYMENTS_QUERY = `
  query ShipSignalLinkedDeployments($id: ID!, $first: Int!) {
    jiraWorkItemLinkedExternalDeployments(id: $id, first: $first) {
      edges {
        node {
          ... on ExternalDeployment {
            id
            title
            url
          }
        }
      }
    }
  }
`;

const WORK_ITEM_CONFLUENCE_QUERY = `
  query ShipSignalLinkedConfluence($id: ID!, $first: Int!) {
    jiraWorkItemLinkedConfluencePages(id: $id, first: $first) {
      edges {
        node {
          ... on ConfluencePage {
            id
            title
            url
          }
        }
      }
    }
  }
`;

async function runTwgQuery<T>(
  query: string,
  variables: Record<string, unknown>,
): Promise<{ ok: boolean; data: T | null; errorSummary: string | null }> {
  try {
    const response = await api.asUser().requestTeamworkGraph(query, variables);
    if (!response.ok) {
      return {
        ok: false,
        data: null,
        errorSummary: `HTTP ${response.status} from Teamwork Graph API`,
      };
    }
    const body = (await response.json()) as TwgGraphQLResponse<T>;
    if (body.errors && body.errors.length > 0) {
      return {
        ok: false,
        data: body.data ?? null,
        errorSummary: body.errors.map((e) => e.message ?? 'GraphQL field error').join('; '),
      };
    }
    return {
      ok: true,
      data: body.data ?? null,
      errorSummary: null,
    };
  } catch (err) {
    return {
      ok: false,
      data: null,
      errorSummary: err instanceof Error ? err.message : 'Teamwork Graph request failed',
    };
  }
}

interface JiraIssueRestShape {
  id: string;
  key: string;
  self?: string;
  fields: {
    summary: string;
    issuetype?: { name: string };
    status?: { name: string; statusCategory?: { key?: string } };
    priority?: { name: string };
    assignee?: { displayName?: string } | null;
    updated?: string;
    parent?: {
      id: string;
      key: string;
      fields?: {
        summary?: string;
        issuetype?: { name?: string };
        status?: { name?: string; statusCategory?: { key?: string } };
        priority?: { name?: string };
      };
    };
    issuelinks?: Array<{
      type?: { name?: string; inward?: string; outward?: string };
      inwardIssue?: {
        id: string;
        key: string;
        fields?: {
          summary?: string;
          issuetype?: { name?: string };
          status?: { name?: string; statusCategory?: { key?: string } };
          priority?: { name?: string };
        };
      };
      outwardIssue?: {
        id: string;
        key: string;
        fields?: {
          summary?: string;
          issuetype?: { name?: string };
          status?: { name?: string; statusCategory?: { key?: string } };
          priority?: { name?: string };
        };
      };
    }>;
  };
}

function toStatusCategory(
  categoryKey?: string,
  statusName?: string,
): 'todo' | 'in_progress' | 'blocked' | 'done' {
  const s = (statusName ?? '').toLowerCase();
  if (s.includes('block')) return 'blocked';
  const k = (categoryKey ?? '').toLowerCase();
  if (k === 'done') return 'done';
  if (k === 'indeterminate') return 'in_progress';
  return 'todo';
}

function buildJiraIssueAri(cloudId: string | undefined, numericIssueId: string): string {
  const safeCloud = cloudId && cloudId.length > 0 ? cloudId : 'cloud-site';
  return `ari:cloud:jira:${safeCloud}:issue/${numericIssueId}`;
}

async function fetchJiraIssueReadOnly(
  issueKeyOrId: string,
): Promise<JiraIssueRestShape | null> {
  try {
    const res = await api
      .asUser()
      .requestJira(
        route`/rest/api/3/issue/${issueKeyOrId}?fields=summary,issuetype,status,priority,assignee,updated,parent,issuelinks`,
      );
    if (!res.ok) return null;
    return (await res.json()) as JiraIssueRestShape;
  } catch {
    return null;
  }
}

export async function fetchLiveAssignedWorkItems(
  userContext: ForgeInvocationUserContext,
): Promise<AssignedWorkListResponse> {
  const now = new Date().toISOString();
  const accountId = userContext.accountId ?? '';
  const userAri = accountId ? `ari:cloud:identity::user/${accountId}` : '';
  const scopes: ScopeStatus[] = [];
  const bundle: TeamworkGraphBundle = {
    activeUserLabel: 'Active Jira Engineer',
    generatedAt: now,
    assignedItemsGraphQL: { atlassianUserAssignedJiraWorkItems: { edges: [] } },
    workItemDetailsByKey: {},
  };

  if (userAri) {
    const twgAssigned = await runTwgQuery<{
      atlassianUserAssignedJiraWorkItems?: TeamworkGraphBundle['assignedItemsGraphQL']['atlassianUserAssignedJiraWorkItems'];
    }>(ASSIGNED_WORK_ITEMS_QUERY, { userId: userAri, first: 20 });

    const edges = twgAssigned.data?.atlassianUserAssignedJiraWorkItems?.edges ?? [];
    if (twgAssigned.ok && edges.length > 0) {
      bundle.assignedItemsGraphQL.atlassianUserAssignedJiraWorkItems = { edges };
      scopes.push({
        scope: 'read:graph:issue:jira',
        domain: 'teamwork_graph_issue',
        status: 'available',
        note: `Returned ${edges.length} assigned work item(s) via Teamwork Graph.`,
      });
      return normalizeAssignedWorkList(bundle, 'live');
    }

    scopes.push({
      scope: 'read:graph:issue:jira',
      domain: 'teamwork_graph_issue',
      status: twgAssigned.ok ? 'empty_or_ungranted' : 'preview_unavailable',
      note:
        twgAssigned.errorSummary ??
        'Teamwork Graph returned 0 assigned work items; falling back to read-only Jira JQL.',
    });
  }

  // Read-only Jira JQL fallback (zero mutations)
  try {
    const jqlRes = await api
      .asUser()
      .requestJira(
        route`/rest/api/3/search/jql?jql=${'assignee = currentUser() ORDER BY updated DESC'}&maxResults=20&fields=summary,issuetype,status,priority,assignee,updated,parent`,
      );
    if (jqlRes.ok) {
      const payload = (await jqlRes.json()) as { issues?: JiraIssueRestShape[] };
      const issues = payload.issues ?? [];
      bundle.assignedItemsGraphQL.atlassianUserAssignedJiraWorkItems = {
        edges: issues.map((issue) => {
          const ari = buildJiraIssueAri(userContext.cloudId, issue.id);
          bundle.workItemDetailsByKey[issue.key] = {
            jiraWorkItem: {
              id: ari,
              key: issue.key,
              summary: issue.fields.summary,
              issueType: issue.fields.issuetype?.name ?? 'Task',
              status: {
                name: issue.fields.status?.name ?? 'To Do',
                category: toStatusCategory(
                  issue.fields.status?.statusCategory?.key,
                  issue.fields.status?.name,
                ),
              },
              priority: issue.fields.priority?.name ?? 'Medium',
              assignee: issue.fields.assignee?.displayName ?? 'Assigned User',
              updatedAt: issue.fields.updated ?? now,
              webUrl: userContext.siteUrl ? `${userContext.siteUrl}/browse/${issue.key}` : null,
              parent: issue.fields.parent
                ? {
                    id: buildJiraIssueAri(userContext.cloudId, issue.fields.parent.id),
                    key: issue.fields.parent.key,
                    summary: issue.fields.parent.fields?.summary ?? issue.fields.parent.key,
                    issueType: issue.fields.parent.fields?.issuetype?.name ?? 'Epic',
                    status: issue.fields.parent.fields?.status?.name ?? 'In Progress',
                    statusCategory: toStatusCategory(
                      issue.fields.parent.fields?.status?.statusCategory?.key,
                      issue.fields.parent.fields?.status?.name,
                    ),
                    priority: issue.fields.parent.fields?.priority?.name ?? 'Medium',
                    assignee: 'Parent Owner',
                    updatedAt: now,
                    webUrl: userContext.siteUrl
                      ? `${userContext.siteUrl}/browse/${issue.fields.parent.key}`
                      : null,
                  }
                : null,
            },
            scopeDiagnostics: scopes,
          };
          return {
            node: {
              id: ari,
              key: issue.key,
              summary: issue.fields.summary,
              issueType: issue.fields.issuetype?.name ?? 'Task',
              status: {
                name: issue.fields.status?.name ?? 'To Do',
                statusCategory: { key: issue.fields.status?.statusCategory?.key },
              },
              priority: { name: issue.fields.priority?.name ?? 'Medium' },
              updatedAt: issue.fields.updated ?? now,
            },
          };
        }),
      };
    }
  } catch {
    // Keep empty list safely with honest diagnostics
  }

  return normalizeAssignedWorkList(bundle, 'live');
}

export async function fetchLiveWorkItemMap(
  issueKeyOrId: string,
  userContext: ForgeInvocationUserContext,
): Promise<WorkItemMapSnapshot | null> {
  const now = new Date().toISOString();
  const scopeDiagnostics: ScopeStatus[] = [];

  // Read-only Jira metadata ensures accurate key, numeric ID -> ARI, parent, and issuelinks
  const cleanKey = issueKeyOrId.startsWith('ari:cloud:jira:')
    ? issueKeyOrId.split('/').pop() ?? issueKeyOrId
    : issueKeyOrId;
  const jiraIssue = await fetchJiraIssueReadOnly(cleanKey);

  const workItemAri = issueKeyOrId.startsWith('ari:cloud:jira:')
    ? issueKeyOrId
    : jiraIssue
      ? buildJiraIssueAri(userContext.cloudId, jiraIssue.id)
      : '';

  if (!workItemAri && !jiraIssue) {
    return null;
  }

  const [twgItem, twgBlocked, twgPrs, twgCommits, twgDeployments, twgConfluence] = await Promise.all([
    workItemAri
      ? runTwgQuery<{
          jiraWorkItem?: { id: string; key?: string; summary?: string; status?: { name?: string }; webUrl?: string };
        }>(WORK_ITEM_BY_ID_QUERY, { id: workItemAri })
      : Promise.resolve({ ok: false, data: null, errorSummary: 'No ARI resolved' }),
    workItemAri
      ? runTwgQuery<{
          jiraWorkItemBlockedBy?: {
            edges?: Array<{ node?: { id: string; key?: string; summary?: string; status?: { name?: string }; webUrl?: string } }>;
          };
        }>(WORK_ITEM_BLOCKED_BY_QUERY, { id: workItemAri, first: 20 })
      : Promise.resolve({ ok: false, data: null, errorSummary: 'No ARI resolved' }),
    workItemAri
      ? runTwgQuery<{
          jiraWorkItemLinkedExternalPullRequests?: {
            edges?: Array<{ node?: { id: string; title?: string; url?: string } }>;
          };
        }>(WORK_ITEM_PRS_QUERY, { id: workItemAri, first: 20 })
      : Promise.resolve({ ok: false, data: null, errorSummary: 'No ARI resolved' }),
    workItemAri
      ? runTwgQuery<{
          jiraWorkItemLinkedExternalCommits?: {
            edges?: Array<{ node?: { id: string; title?: string; url?: string } }>;
          };
        }>(WORK_ITEM_COMMITS_QUERY, { id: workItemAri, first: 20 })
      : Promise.resolve({ ok: false, data: null, errorSummary: 'No ARI resolved' }),
    workItemAri
      ? runTwgQuery<{
          jiraWorkItemLinkedExternalDeployments?: {
            edges?: Array<{ node?: { id: string; title?: string; url?: string } }>;
          };
        }>(WORK_ITEM_DEPLOYMENTS_QUERY, { id: workItemAri, first: 20 })
      : Promise.resolve({ ok: false, data: null, errorSummary: 'No ARI resolved' }),
    workItemAri
      ? runTwgQuery<{
          jiraWorkItemLinkedConfluencePages?: {
            edges?: Array<{ node?: { id: string; title?: string; url?: string } }>;
          };
        }>(WORK_ITEM_CONFLUENCE_QUERY, { id: workItemAri, first: 20 })
      : Promise.resolve({ ok: false, data: null, errorSummary: 'No ARI resolved' }),
  ]);

  scopeDiagnostics.push({
    scope: 'read:graph:issue:jira',
    domain: 'teamwork_graph_issue',
    status: twgItem.ok ? 'available' : 'preview_unavailable',
    note: twgItem.ok
      ? 'Teamwork Graph jiraWorkItem query succeeded.'
      : twgItem.errorSummary ?? 'Teamwork Graph preview query unavailable; Jira Read API used.',
  });

  scopeDiagnostics.push({
    scope: 'read:graph:pull-request:external',
    domain: 'teamwork_graph_pr',
    status: twgPrs.ok
      ? (twgPrs.data?.jiraWorkItemLinkedExternalPullRequests?.edges?.length ?? 0) > 0
        ? 'available'
        : 'empty_or_ungranted'
      : 'preview_unavailable',
    note: twgPrs.ok
      ? `Returned ${twgPrs.data?.jiraWorkItemLinkedExternalPullRequests?.edges?.length ?? 0} linked PR(s).`
      : twgPrs.errorSummary ?? 'PR curated query unavailable.',
  });

  scopeDiagnostics.push({
    scope: 'read:graph:commit:external',
    domain: 'teamwork_graph_commit',
    status: twgCommits.ok
      ? (twgCommits.data?.jiraWorkItemLinkedExternalCommits?.edges?.length ?? 0) > 0
        ? 'available'
        : 'empty_or_ungranted'
      : 'preview_unavailable',
    note: twgCommits.ok
      ? `Returned ${twgCommits.data?.jiraWorkItemLinkedExternalCommits?.edges?.length ?? 0} linked commit(s).`
      : twgCommits.errorSummary ?? 'Commit curated query unavailable.',
  });

  scopeDiagnostics.push({
    scope: 'read:graph:deployment:external',
    domain: 'teamwork_graph_deployment',
    status: twgDeployments.ok
      ? (twgDeployments.data?.jiraWorkItemLinkedExternalDeployments?.edges?.length ?? 0) > 0
        ? 'available'
        : 'empty_or_ungranted'
      : 'preview_unavailable',
    note: twgDeployments.ok
      ? `Returned ${twgDeployments.data?.jiraWorkItemLinkedExternalDeployments?.edges?.length ?? 0} deployment(s).`
      : twgDeployments.errorSummary ?? 'Deployment curated query unavailable.',
  });

  scopeDiagnostics.push({
    scope: 'read:graph:page:confluence',
    domain: 'confluence',
    status: twgConfluence.ok
      ? (twgConfluence.data?.jiraWorkItemLinkedConfluencePages?.edges?.length ?? 0) > 0
        ? 'available'
        : 'empty_or_ungranted'
      : 'preview_unavailable',
    note: twgConfluence.ok
      ? `Returned ${twgConfluence.data?.jiraWorkItemLinkedConfluencePages?.edges?.length ?? 0} Confluence page(s).`
      : twgConfluence.errorSummary ?? 'Confluence curated query unavailable.',
  });

  const resolvedKey = jiraIssue?.key ?? twgItem.data?.jiraWorkItem?.key ?? cleanKey;
  const resolvedSummary =
    jiraIssue?.fields.summary ?? twgItem.data?.jiraWorkItem?.summary ?? resolvedKey;
  const resolvedStatusName =
    jiraIssue?.fields.status?.name ?? twgItem.data?.jiraWorkItem?.status?.name ?? 'Unknown';
  const resolvedStatusCat = toStatusCategory(
    jiraIssue?.fields.status?.statusCategory?.key,
    resolvedStatusName,
  );
  const resolvedWebUrl =
    twgItem.data?.jiraWorkItem?.webUrl ??
    (userContext.siteUrl ? `${userContext.siteUrl}/browse/${resolvedKey}` : null);

  // Merge Teamwork Graph BLOCKED_BY edges with read-only Jira `issuelinks` ("is blocked by")
  const blockedEdges: NonNullable<
    TeamworkGraphBundle['workItemDetailsByKey'][string]['jiraWorkItemBlockedBy']
  >['edges'] = [];

  for (const edge of twgBlocked.data?.jiraWorkItemBlockedBy?.edges ?? []) {
    if (!edge.node?.id) continue;
    blockedEdges.push({
      relationSource: 'teamwork_graph',
      blockedTargetId: workItemAri,
      node: {
        id: edge.node.id,
        key: edge.node.key ?? edge.node.id,
        summary: edge.node.summary ?? edge.node.key ?? 'Linked blocker',
        issueType: 'Issue',
        status: edge.node.status?.name ?? 'Open',
        statusCategory: toStatusCategory(undefined, edge.node.status?.name),
        priority: 'Medium',
        assignee: 'See Jira',
        updatedAt: now,
        webUrl: edge.node.webUrl ?? null,
      },
    });
  }

  for (const link of jiraIssue?.fields.issuelinks ?? []) {
    const inwardDesc = (link.type?.inward ?? '').toLowerCase();
    if (inwardDesc.includes('blocked by') && link.inwardIssue) {
      const blockerAri = buildJiraIssueAri(userContext.cloudId, link.inwardIssue.id);
      if (!blockedEdges.some((e) => e.node.key === link.inwardIssue?.key)) {
        const bStatus = link.inwardIssue.fields?.status?.name ?? 'Open';
        blockedEdges.push({
          relationSource: 'jira_read_api',
          blockedTargetId: workItemAri,
          node: {
            id: blockerAri,
            key: link.inwardIssue.key,
            summary: link.inwardIssue.fields?.summary ?? link.inwardIssue.key,
            issueType: link.inwardIssue.fields?.issuetype?.name ?? 'Issue',
            status: bStatus,
            statusCategory: toStatusCategory(
              link.inwardIssue.fields?.status?.statusCategory?.key,
              bStatus,
            ),
            priority: link.inwardIssue.fields?.priority?.name ?? 'Medium',
            assignee: 'See Jira',
            updatedAt: now,
            webUrl: userContext.siteUrl
              ? `${userContext.siteUrl}/browse/${link.inwardIssue.key}`
              : null,
          },
        });
      }
    }
  }

  const bundle: TeamworkGraphBundle = {
    activeUserLabel: jiraIssue?.fields.assignee?.displayName ?? 'Active Jira Engineer',
    generatedAt: now,
    assignedItemsGraphQL: { atlassianUserAssignedJiraWorkItems: { edges: [] } },
    workItemDetailsByKey: {
      [resolvedKey]: {
        jiraWorkItem: {
          id: workItemAri,
          key: resolvedKey,
          summary: resolvedSummary,
          issueType: jiraIssue?.fields.issuetype?.name ?? 'Story',
          status: { name: resolvedStatusName, category: resolvedStatusCat },
          priority: jiraIssue?.fields.priority?.name ?? 'Medium',
          assignee: jiraIssue?.fields.assignee?.displayName ?? 'Active Engineer',
          updatedAt: jiraIssue?.fields.updated ?? now,
          webUrl: resolvedWebUrl,
          parent: jiraIssue?.fields.parent
            ? {
                id: buildJiraIssueAri(userContext.cloudId, jiraIssue.fields.parent.id),
                key: jiraIssue.fields.parent.key,
                summary:
                  jiraIssue.fields.parent.fields?.summary ?? jiraIssue.fields.parent.key,
                issueType: jiraIssue.fields.parent.fields?.issuetype?.name ?? 'Epic',
                status: jiraIssue.fields.parent.fields?.status?.name ?? 'In Progress',
                statusCategory: toStatusCategory(
                  jiraIssue.fields.parent.fields?.status?.statusCategory?.key,
                  jiraIssue.fields.parent.fields?.status?.name,
                ),
                priority: jiraIssue.fields.parent.fields?.priority?.name ?? 'Medium',
                assignee: 'Parent Owner',
                updatedAt: now,
                webUrl: userContext.siteUrl
                  ? `${userContext.siteUrl}/browse/${jiraIssue.fields.parent.key}`
                  : null,
              }
            : null,
        },
        jiraWorkItemBlockedBy: { edges: blockedEdges },
        jiraWorkItemLinkedExternalPullRequests: {
          edges: (twgPrs.data?.jiraWorkItemLinkedExternalPullRequests?.edges ?? [])
            .filter((e) => e.node?.id)
            .map((e) => ({
              node: {
                id: e.node!.id,
                title: e.node!.title ?? 'Linked Pull Request',
                repository: 'Connected Repository',
                branchOrRef: 'linked',
                state: 'Linked',
                stateTone: 'info' as const,
                author: 'Contributor',
                updatedAt: now,
                webUrl: e.node!.url ?? null,
              },
            })),
        },
        jiraWorkItemLinkedExternalCommits: {
          edges: (twgCommits.data?.jiraWorkItemLinkedExternalCommits?.edges ?? [])
            .filter((e) => e.node?.id)
            .map((e) => ({
              node: {
                id: e.node!.id,
                sha: e.node!.id.split('/').pop() ?? e.node!.id,
                message: e.node!.title ?? 'Linked Commit',
                repository: 'Connected Repository',
                author: 'Contributor',
                committedAt: now,
                webUrl: e.node!.url ?? null,
              },
            })),
        },
        jiraWorkItemLinkedExternalDeployments: {
          edges: (twgDeployments.data?.jiraWorkItemLinkedExternalDeployments?.edges ?? [])
            .filter((e) => e.node?.id)
            .map((e) => ({
              node: {
                id: e.node!.id,
                name: e.node!.title ?? 'Linked Deployment',
                environment: 'Connected Environment',
                state: 'Recorded',
                stateTone: 'info' as const,
                author: 'CI/CD',
                deployedAt: now,
                webUrl: e.node!.url ?? null,
              },
            })),
        },
        jiraWorkItemLinkedConfluencePages: {
          edges: (twgConfluence.data?.jiraWorkItemLinkedConfluencePages?.edges ?? [])
            .filter((e) => e.node?.id)
            .map((e) => ({
              node: {
                id: e.node!.id,
                title: e.node!.title ?? 'Linked Confluence Page',
                spaceName: 'Confluence',
                author: 'Contributor',
                updatedAt: now,
                excerpt: e.node!.title ?? 'Linked Confluence specification.',
                webUrl: e.node!.url ?? null,
              },
            })),
        },
        scopeDiagnostics,
        diagnosticsNotice:
          'Live Teamwork Graph mode: results reflect your current Atlassian permissions and granted Preview scopes.',
      },
    },
  };

  return normalizeWorkItemMapSnapshot(bundle, resolvedKey, 'live');
}
