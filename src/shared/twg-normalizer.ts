import { buildEvidenceBackedBrief } from './brief-engine';
import {
  AssignedWorkListResponse,
  AssignedWorkListResponseSchema,
  DataMode,
  DependencyEdge,
  DevArtifactNode,
  EvidenceRef,
  ScopeStatus,
  WorkItemMapSnapshot,
  WorkItemMapSnapshotSchema,
  WorkItemNode,
} from './schemas';

/**
 * Shape of Teamwork Graph + Jira read payloads consumed identically by
 * both `live` (Atlassian Forge) and `replay` (sanitized captured GraphQL responses).
 */
export interface TeamworkGraphBundle {
  activeUserLabel: string;
  generatedAt: string;
  assignedItemsGraphQL: {
    atlassianUserAssignedJiraWorkItems?: {
      edges?: Array<{
        node?: {
          id: string;
          key?: string;
          summary?: string;
          title?: string;
          issueType?: { name?: string } | string;
          status?: { name?: string; statusCategory?: { key?: string } } | string;
          priority?: { name?: string } | string;
          assignee?: { displayName?: string };
          updatedAt?: string;
          createdAt?: string;
          webUrl?: string;
        };
      }>;
    };
  };
  workItemDetailsByKey: Record<
    string,
    {
      jiraWorkItem?: {
        id: string;
        key: string;
        summary: string;
        issueType?: string;
        status: { name: string; category?: 'todo' | 'in_progress' | 'blocked' | 'done' };
        priority: string;
        assignee: string;
        teamName?: string | null;
        updatedAt: string;
        webUrl: string | null;
        parent?: {
          id: string;
          key: string;
          summary: string;
          issueType: string;
          status: string;
          statusCategory: 'todo' | 'in_progress' | 'blocked' | 'done';
          priority: string;
          assignee: string;
          updatedAt: string;
          webUrl: string | null;
        } | null;
      };
      jiraWorkItemBlockedBy?: {
        edges?: Array<{
          relationSource: 'teamwork_graph' | 'jira_read_api';
          blockedTargetId: string;
          node: {
            id: string;
            key: string;
            summary: string;
            issueType: string;
            status: string;
            statusCategory: 'todo' | 'in_progress' | 'blocked' | 'done';
            priority: string;
            assignee: string;
            updatedAt: string;
            webUrl: string | null;
          };
        }>;
      };
      jiraWorkItemLinkedExternalPullRequests?: {
        edges?: Array<{
          node: {
            id: string;
            title: string;
            repository: string;
            branchOrRef: string;
            state: string;
            stateTone: 'ready' | 'caution' | 'blocked' | 'info';
            author: string;
            updatedAt: string;
            webUrl: string | null;
          };
        }>;
      };
      jiraWorkItemLinkedExternalCommits?: {
        edges?: Array<{
          node: {
            id: string;
            sha: string;
            message: string;
            repository: string;
            author: string;
            committedAt: string;
            webUrl: string | null;
          };
        }>;
      };
      jiraWorkItemLinkedExternalDeployments?: {
        edges?: Array<{
          node: {
            id: string;
            name: string;
            environment: string;
            state: string;
            stateTone: 'ready' | 'caution' | 'blocked' | 'info';
            author: string;
            deployedAt: string;
            webUrl: string | null;
          };
        }>;
      };
      jiraWorkItemLinkedConfluencePages?: {
        edges?: Array<{
          node: {
            id: string;
            title: string;
            spaceName: string;
            author: string;
            updatedAt: string;
            excerpt: string;
            webUrl: string | null;
          };
        }>;
      };
      scopeDiagnostics: ScopeStatus[];
      diagnosticsNotice?: string | null;
    }
  >;
}

function makeEvidenceId(counter: number): string {
  return `EV-${String(counter).padStart(2, '0')}`;
}

function mapStatusCategory(raw?: string): 'todo' | 'in_progress' | 'blocked' | 'done' {
  const normalized = (raw ?? '').toLowerCase();
  if (normalized.includes('block')) return 'blocked';
  if (normalized.includes('done') || normalized.includes('complete')) return 'done';
  if (normalized.includes('progress') || normalized.includes('review') || normalized.includes('indeterminate')) {
    return 'in_progress';
  }
  return 'todo';
}

/**
 * Normalizes a Teamwork Graph bundle into the strict AssignedWorkListResponse contract.
 */
export function normalizeAssignedWorkList(
  bundle: TeamworkGraphBundle,
  dataMode: Extract<DataMode, 'live' | 'replay'>,
): AssignedWorkListResponse {
  const sourceType = dataMode === 'live' ? 'teamwork_graph' : 'replay_capture';
  const sourceLabel = dataMode === 'live' ? 'Teamwork Graph (Live)' : 'Teamwork Graph (Replay)';
  const edges = bundle.assignedItemsGraphQL.atlassianUserAssignedJiraWorkItems?.edges ?? [];

  const items = edges
    .map((edge, idx) => {
      const node = edge.node;
      if (!node) return null;
      const key = node.key ?? node.id.split('/').pop() ?? `ITEM-${idx + 1}`;
      const detail = bundle.workItemDetailsByKey[key];
      const summary = node.summary ?? node.title ?? detail?.jiraWorkItem?.summary ?? key;
      const statusText =
        typeof node.status === 'string'
          ? node.status
          : node.status?.name ?? detail?.jiraWorkItem?.status.name ?? 'To Do';
      const statusCat =
        detail?.jiraWorkItem?.status.category ??
        mapStatusCategory(
          typeof node.status === 'string'
            ? node.status
            : node.status?.statusCategory?.key ?? statusText,
        );
      const priorityText =
        typeof node.priority === 'string'
          ? node.priority
          : node.priority?.name ?? detail?.jiraWorkItem?.priority ?? 'Medium';
      const issueTypeText =
        typeof node.issueType === 'string'
          ? node.issueType
          : node.issueType?.name ?? detail?.jiraWorkItem?.issueType ?? 'Story';

      return {
        id: node.id,
        key,
        summary,
        issueType: issueTypeText,
        status: statusText,
        statusCategory: statusCat,
        priority: priorityText,
        parentKey: detail?.jiraWorkItem?.parent?.key ?? null,
        parentSummary: detail?.jiraWorkItem?.parent?.summary ?? null,
        blockerCount: detail?.jiraWorkItemBlockedBy?.edges?.length ?? 0,
        prCount: detail?.jiraWorkItemLinkedExternalPullRequests?.edges?.length ?? 0,
        docCount: detail?.jiraWorkItemLinkedConfluencePages?.edges?.length ?? 0,
        updatedAt: node.updatedAt ?? node.createdAt ?? bundle.generatedAt,
        evidenceId: makeEvidenceId(idx + 1),
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const firstKey = items[0]?.key;
  const scopeDiagnostics: ScopeStatus[] =
    (firstKey && bundle.workItemDetailsByKey[firstKey]?.scopeDiagnostics) || [
      {
        scope: 'read:graph:issue:jira',
        domain: 'teamwork_graph_issue',
        status: dataMode === 'live' ? 'available' : 'replayed',
        note: `${sourceLabel} query atlassianUserAssignedJiraWorkItems returned ${items.length} item(s).`,
      },
    ];

  return AssignedWorkListResponseSchema.parse({
    dataMode,
    activeUserLabel: bundle.activeUserLabel,
    items,
    scopeDiagnostics,
    diagnosticsNotice:
      dataMode === 'replay'
        ? `Replay mode active (${sourceType}): executing Teamwork Graph GraphQL normalizer against sanitized captured responses.`
        : null,
  });
}

/**
 * Normalizes a Teamwork Graph bundle for a single target key or ARI into a complete
 * evidence-cited WorkItemMapSnapshot.
 */
export function normalizeWorkItemMapSnapshot(
  bundle: TeamworkGraphBundle,
  issueKeyOrId: string,
  dataMode: Extract<DataMode, 'live' | 'replay'>,
): WorkItemMapSnapshot | null {
  const detail =
    bundle.workItemDetailsByKey[issueKeyOrId] ??
    Object.values(bundle.workItemDetailsByKey).find(
      (entry) => entry.jiraWorkItem?.id === issueKeyOrId || entry.jiraWorkItem?.key === issueKeyOrId,
    );

  if (!detail?.jiraWorkItem) {
    return null;
  }

  const isLive = dataMode === 'live';
  const twgSourceType = isLive ? 'teamwork_graph' : 'replay_capture';
  const twgLabel = isLive ? 'Teamwork Graph' : 'Teamwork Graph (Replay)';
  const jiraReadType = isLive ? 'jira_read_api' : 'replay_capture';
  const jiraReadLabel = isLive ? 'Jira Read API' : 'Jira Read API (Replay)';

  const evidenceIndex: EvidenceRef[] = [];
  let evCounter = 1;
  const addEvidence = (ev: Omit<EvidenceRef, 'id'>): string => {
    const id = makeEvidenceId(evCounter++);
    evidenceIndex.push({ id, ...ev });
    return id;
  };

  const targetRaw = detail.jiraWorkItem;
  const targetEv = addEvidence({
    sourceType: twgSourceType,
    sourceLabel: twgLabel,
    queryOrEndpoint: 'query jiraWorkItem($id: ID!)',
    ariOrKey: targetRaw.key,
    title: `${targetRaw.key}: ${targetRaw.summary}`,
    excerpt: `Status "${targetRaw.status.name}" · Priority ${targetRaw.priority} · Assignee ${targetRaw.assignee} · ARI ${targetRaw.id}`,
    capturedAt: targetRaw.updatedAt,
    webUrl: targetRaw.webUrl,
    scopeRequired: 'read:graph:issue:jira',
    verified: true,
  });

  const workItems: WorkItemNode[] = [
    {
      id: targetRaw.id,
      key: targetRaw.key,
      summary: targetRaw.summary,
      issueType: targetRaw.issueType ?? 'Story',
      status: targetRaw.status.name,
      statusCategory: targetRaw.status.category ?? mapStatusCategory(targetRaw.status.name),
      priority: targetRaw.priority,
      assignee: targetRaw.assignee,
      teamName: targetRaw.teamName ?? null,
      updatedAt: targetRaw.updatedAt,
      webUrl: targetRaw.webUrl,
      parentId: targetRaw.parent?.id ?? null,
      parentKey: targetRaw.parent?.key ?? null,
      role: 'target',
      evidenceIds: [targetEv],
    },
  ];

  const edges: DependencyEdge[] = [];

  if (targetRaw.parent) {
    const parent = targetRaw.parent;
    const parentEv = addEvidence({
      sourceType: twgSourceType,
      sourceLabel: twgLabel,
      queryOrEndpoint: 'JiraWorkItemHasChildJiraWorkItem',
      ariOrKey: parent.key,
      title: `Parent ${parent.issueType}: ${parent.key}`,
      excerpt: `${parent.key} ("${parent.summary}") is parent of ${targetRaw.key} · Status "${parent.status}"`,
      capturedAt: parent.updatedAt,
      webUrl: parent.webUrl,
      scopeRequired: 'read:graph:issue:jira',
      verified: true,
    });

    workItems.push({
      id: parent.id,
      key: parent.key,
      summary: parent.summary,
      issueType: parent.issueType,
      status: parent.status,
      statusCategory: parent.statusCategory,
      priority: parent.priority,
      assignee: parent.assignee,
      teamName: null,
      updatedAt: parent.updatedAt,
      webUrl: parent.webUrl,
      parentId: null,
      parentKey: null,
      role: 'parent',
      evidenceIds: [parentEv],
    });

    edges.push({
      id: `edge-parent-${parent.key}-${targetRaw.key}`,
      sourceId: parent.id,
      targetId: targetRaw.id,
      relation: 'PARENT_OF',
      label: 'PARENT_OF',
      evidenceIds: [parentEv],
    });
  }

  const blockerNodeMap = new Map<string, WorkItemNode>();
  for (const edge of detail.jiraWorkItemBlockedBy?.edges ?? []) {
    const b = edge.node;
    const isTwg = edge.relationSource === 'teamwork_graph';
    const bEv = addEvidence({
      sourceType: isTwg ? twgSourceType : jiraReadType,
      sourceLabel: isTwg ? twgLabel : jiraReadLabel,
      queryOrEndpoint: isTwg
        ? 'query jiraWorkItemBlockedBy($id: ID!)'
        : 'GET /rest/api/3/issue/{issueKey}?fields=issuelinks',
      ariOrKey: b.key,
      title: `Blocker ${b.key}: ${b.summary}`,
      excerpt: `${edge.blockedTargetId === targetRaw.id ? targetRaw.key : 'Upstream issue'} BLOCKED_BY ${b.key} · Status "${b.status}" (${b.priority}) · Assignee ${b.assignee}`,
      capturedAt: b.updatedAt,
      webUrl: b.webUrl,
      scopeRequired: isTwg ? 'read:graph:issue:jira' : 'read:jira-work',
      verified: true,
    });

    if (!blockerNodeMap.has(b.id)) {
      const node: WorkItemNode = {
        id: b.id,
        key: b.key,
        summary: b.summary,
        issueType: b.issueType,
        status: b.status,
        statusCategory: b.statusCategory,
        priority: b.priority,
        assignee: b.assignee,
        teamName: null,
        updatedAt: b.updatedAt,
        webUrl: b.webUrl,
        parentId: null,
        parentKey: null,
        role: 'blocker',
        evidenceIds: [bEv],
      };
      blockerNodeMap.set(b.id, node);
      workItems.push(node);
    }

    edges.push({
      id: `edge-blocked-${edge.blockedTargetId}-${b.id}`,
      sourceId: edge.blockedTargetId,
      targetId: b.id,
      relation: 'BLOCKED_BY',
      label: 'BLOCKED_BY',
      evidenceIds: [bEv],
    });
  }

  const artifacts: DevArtifactNode[] = [];

  for (const prEdge of detail.jiraWorkItemLinkedExternalPullRequests?.edges ?? []) {
    const pr = prEdge.node;
    const prEv = addEvidence({
      sourceType: twgSourceType,
      sourceLabel: twgLabel,
      queryOrEndpoint: 'query jiraWorkItemLinkedExternalPullRequests($id: ID!)',
      ariOrKey: pr.id,
      title: pr.title,
      excerpt: `${pr.repository} (${pr.branchOrRef}) · State "${pr.state}" · Author ${pr.author}`,
      capturedAt: pr.updatedAt,
      webUrl: pr.webUrl,
      scopeRequired: 'read:graph:pull-request:external',
      verified: true,
    });
    artifacts.push({
      id: pr.id,
      kind: 'pull_request',
      title: pr.title,
      subtitle: `${pr.repository} · ${pr.branchOrRef}`,
      state: pr.state,
      stateTone: pr.stateTone,
      author: pr.author,
      updatedAt: pr.updatedAt,
      webUrl: pr.webUrl,
      evidenceIds: [prEv],
    });
    edges.push({
      id: `edge-pr-${pr.id}`,
      sourceId: targetRaw.id,
      targetId: pr.id,
      relation: 'IMPLEMENTS',
      label: 'IMPLEMENTS',
      evidenceIds: [prEv],
    });
  }

  for (const commitEdge of detail.jiraWorkItemLinkedExternalCommits?.edges ?? []) {
    const c = commitEdge.node;
    const cEv = addEvidence({
      sourceType: twgSourceType,
      sourceLabel: twgLabel,
      queryOrEndpoint: 'query jiraWorkItemLinkedExternalCommits($id: ID!)',
      ariOrKey: c.sha,
      title: c.message,
      excerpt: `Commit ${c.sha} in ${c.repository} by ${c.author}: "${c.message}"`,
      capturedAt: c.committedAt,
      webUrl: c.webUrl,
      scopeRequired: 'read:graph:commit:external',
      verified: true,
    });
    artifacts.push({
      id: c.id,
      kind: 'commit',
      title: c.message,
      subtitle: `${c.repository} · ${c.sha}`,
      state: 'Committed',
      stateTone: 'info',
      author: c.author,
      updatedAt: c.committedAt,
      webUrl: c.webUrl,
      evidenceIds: [cEv],
    });
    edges.push({
      id: `edge-commit-${c.id}`,
      sourceId: targetRaw.id,
      targetId: c.id,
      relation: 'COMMITTED_TO',
      label: 'COMMITTED_TO',
      evidenceIds: [cEv],
    });
  }

  for (const depEdge of detail.jiraWorkItemLinkedExternalDeployments?.edges ?? []) {
    const d = depEdge.node;
    const dEv = addEvidence({
      sourceType: twgSourceType,
      sourceLabel: twgLabel,
      queryOrEndpoint: 'query jiraWorkItemLinkedExternalDeployments($id: ID!)',
      ariOrKey: d.id,
      title: d.name,
      excerpt: `Deployment to ${d.environment}: "${d.state}" (triggered by ${d.author})`,
      capturedAt: d.deployedAt,
      webUrl: d.webUrl,
      scopeRequired: 'read:graph:deployment:external',
      verified: true,
    });
    artifacts.push({
      id: d.id,
      kind: 'deployment',
      title: d.name,
      subtitle: d.environment,
      state: d.state,
      stateTone: d.stateTone,
      author: d.author,
      updatedAt: d.deployedAt,
      webUrl: d.webUrl,
      evidenceIds: [dEv],
    });
    edges.push({
      id: `edge-deploy-${d.id}`,
      sourceId: targetRaw.id,
      targetId: d.id,
      relation: 'DEPLOYED_BY',
      label: 'DEPLOYED_BY',
      evidenceIds: [dEv],
    });
  }

  for (const docEdge of detail.jiraWorkItemLinkedConfluencePages?.edges ?? []) {
    const doc = docEdge.node;
    const docEv = addEvidence({
      sourceType: twgSourceType,
      sourceLabel: twgLabel,
      queryOrEndpoint: 'query jiraWorkItemLinkedConfluencePages($id: ID!)',
      ariOrKey: doc.id,
      title: doc.title,
      excerpt: `Confluence (${doc.spaceName}): ${doc.excerpt}`,
      capturedAt: doc.updatedAt,
      webUrl: doc.webUrl,
      scopeRequired: 'read:graph:page:confluence',
      verified: true,
    });
    artifacts.push({
      id: doc.id,
      kind: 'confluence_page',
      title: doc.title,
      subtitle: `Space: ${doc.spaceName}`,
      state: 'Linked Spec',
      stateTone: 'info',
      author: doc.author,
      updatedAt: doc.updatedAt,
      webUrl: doc.webUrl,
      evidenceIds: [docEv],
    });
    edges.push({
      id: `edge-doc-${doc.id}`,
      sourceId: targetRaw.id,
      targetId: doc.id,
      relation: 'DOCUMENTS',
      label: 'DOCUMENTS',
      evidenceIds: [docEv],
    });
  }

  const targetNode = workItems[0];
  const brief = buildEvidenceBackedBrief({
    dataMode,
    generatedAt: bundle.generatedAt,
    target: targetNode,
    workItems,
    artifacts,
    edges,
    evidenceIndex,
    scopeDiagnostics: detail.scopeDiagnostics,
  });

  return WorkItemMapSnapshotSchema.parse({
    dataMode,
    generatedAt: bundle.generatedAt,
    targetKey: targetNode.key,
    activeUserLabel: bundle.activeUserLabel,
    workItems,
    artifacts,
    edges,
    evidenceIndex,
    brief,
    scopeDiagnostics: detail.scopeDiagnostics,
    diagnosticsNotice: detail.diagnosticsNotice ?? null,
  });
}
