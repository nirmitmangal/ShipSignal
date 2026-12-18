import { compileHandoffBrief } from '../brief/brief-compiler';
import {
  ApiError,
  AssignedWorkItem,
  AssignedWorkItemsResponse,
  AssignedWorkItemsResponseSchema,
  DataMode,
  DevelopmentArtifact,
  ErrorCode,
  GraphQueryOutcome,
  GraphQueryTrace,
  HandoffBrief,
  RecentWorkContext,
  RecentWorkContextResponse,
  RecentWorkContextResponseSchema,
  WorkItemContext,
  WorkItemContextSchema,
  WorkItemRelationship,
} from '../schemas';

export const DEFAULT_PAGE_SIZE = 25;
export const MAX_PAGINATION_PAGES = 10;

export interface PageInfo {
  hasNextPage?: boolean | null;
  endCursor?: string | null;
}

export interface TwgJiraWorkItemNode {
  __typename?: string;
  id?: string | null;
  key?: string | null;
  summary?: string | null;
  title?: string | null;
  status?: { name?: string | null; statusCategory?: { key?: string | null } | null } | null;
  priority?: string | { name?: string | null } | null;
  assignee?: {
    name?: string | null;
    displayName?: string | null;
    accountId?: string | null;
  } | null;
  assigneeName?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  dueDate?: string | null;
  projectKey?: string | null;
  projectName?: string | null;
  webUrl?: string | null;
}

export interface TwgArtifactNode {
  __typename?: string;
  id?: string | null;
  title?: string | null;
  name?: string | null;
  url?: string | null;
  status?: string | null;
  state?: string | null;
  containerId?: string | null;
  repositoryName?: string | null;
  repositoryUrl?: string | null;
  updatedAt?: string | null;
  capturedAt?: string | null;
}

export interface TwgRecentNode {
  __typename?: string;
  id?: string | null;
  key?: string | null;
  summary?: string | null;
  title?: string | null;
  webUrl?: string | null;
  createdAt?: string | null;
  activityAt?: string | null;
}

export interface PaginatedConnectionResult<TNode> {
  nodes: TNode[];
  outcome: GraphQueryOutcome;
  errorCode?: ErrorCode;
  errorMessage?: string;
  retryable: boolean;
  pagesFetched: number;
  truncated: boolean;
  durationMs: number;
}

/**
 * Validates and builds the Teamwork Graph identity ARI (`ari:cloud:identity::user/{accountId}`).
 * Never constructs an identity ARI from blank or malformed strings.
 */
export function resolveAtlassianUserAri(accountId?: string | null): string | null {
  if (!accountId) return null;
  const trimmed = accountId.trim();
  if (!trimmed || /\s/.test(trimmed)) return null;
  if (trimmed.startsWith('ari:cloud:identity::user/')) {
    const suffix = trimmed.slice('ari:cloud:identity::user/'.length);
    return suffix && !suffix.includes('/') ? trimmed : null;
  }
  if (trimmed.startsWith('ari:') || trimmed.includes('/')) return null;
  return `ari:cloud:identity::user/${trimmed}`;
}

/**
 * Resolves a Jira work item ARI without guessing an unverified numeric ID.
 */
export function resolveJiraWorkItemAri(
  workItemIdOrKey: string,
  cloudId?: string | null,
  jiraIssueId?: string | null,
): string | null {
  const trimmed = workItemIdOrKey.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('ari:cloud:jira:')) return trimmed;
  if (!jiraIssueId || !cloudId) return null;
  const cleanCloud = cloudId.trim();
  const cleanIssueId = jiraIssueId.trim();
  if (!cleanCloud || !cleanIssueId) return null;
  return `ari:cloud:jira:${cleanCloud}:issue/${cleanIssueId}`;
}

/**
 * Validates URLs from Graph/Jira responses strictly as http/https without fabricating missing URLs.
 */
export function safeExternalUrl(raw?: string | null): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export function extractPriorityText(priority?: TwgJiraWorkItemNode['priority']): string | null {
  if (!priority) return null;
  if (typeof priority === 'string') return priority.trim() || null;
  return priority.name?.trim() || null;
}

export function extractAssignee(node: TwgJiraWorkItemNode): AssignedWorkItem['assignee'] {
  if (node.assignee?.displayName || node.assignee?.name) {
    return {
      accountId: node.assignee.accountId ?? undefined,
      displayName: (node.assignee.displayName ?? node.assignee.name)!,
    };
  }
  if (node.assigneeName?.trim()) {
    return { displayName: node.assigneeName.trim() };
  }
  return null;
}

export function normalizeJiraNodeToWorkItem(
  node: TwgJiraWorkItemNode,
  params: {
    sourceType: 'teamwork_graph' | 'jira_read_api' | 'recorded_replay';
    displayPrefix: string;
    relationshipType?: string;
    synthetic?: boolean;
  },
): AssignedWorkItem | null {
  const id = node.id?.trim() || null;
  const key = node.key?.trim() || null;
  const identifier = key ?? id;
  if (!identifier) return null;

  const summary = node.summary?.trim() || node.title?.trim() || identifier;
  const timestamp = node.updatedAt ?? node.createdAt ?? null;
  const url = safeExternalUrl(node.webUrl);

  return {
    id,
    key,
    summary,
    status: node.status?.name?.trim() || null,
    priority: extractPriorityText(node.priority),
    assignee: extractAssignee(node),
    updatedAt: timestamp,
    dueDate: node.dueDate ?? null,
    projectKey: node.projectKey ?? null,
    projectName: node.projectName ?? null,
    synthetic: params.synthetic,
    source: {
      sourceType: params.sourceType,
      sourceId: identifier,
      displayTitle: `${params.displayPrefix} · ${identifier}`,
      sourceUrl: url,
      relationshipType: params.relationshipType,
      capturedAt: timestamp ?? undefined,
      synthetic: params.synthetic,
    },
  };
}

/**
 * Traverses cursor-paginated Teamwork Graph connections without duplicating cursors
 * or discarding already-fetched pages when a later page encounters a partial error.
 */
export async function paginateTwgConnection<TNode>(params: {
  pageSize?: number;
  maxPages?: number;
  fetchPage: (
    cursor: string | null,
    first: number,
  ) => Promise<{
    ok: boolean;
    edges: Array<{ node?: TNode | null } | null>;
    pageInfo?: PageInfo | null;
    errorCode?: ErrorCode;
    errorMessage?: string;
    retryable?: boolean;
    durationMs: number;
  }>;
}): Promise<PaginatedConnectionResult<TNode>> {
  const first = params.pageSize ?? DEFAULT_PAGE_SIZE;
  const maxPages = params.maxPages ?? MAX_PAGINATION_PAGES;
  const seenCursors = new Set<string>();
  const nodes: TNode[] = [];
  let cursor: string | null = null;
  let pagesFetched = 0;
  let totalDurationMs = 0;

  while (pagesFetched < maxPages) {
    const page = await params.fetchPage(cursor, first);
    totalDurationMs += page.durationMs;

    if (!page.ok) {
      if (pagesFetched > 0 && nodes.length > 0) {
        return {
          nodes,
          outcome: 'partial',
          errorCode: page.errorCode ?? 'TEMPORARY_GRAPH_FAILURE',
          errorMessage: page.errorMessage,
          retryable: page.retryable ?? true,
          pagesFetched,
          truncated: true,
          durationMs: totalDurationMs,
        };
      }
      return {
        nodes: [],
        outcome: page.errorCode === 'PERMISSION_DENIED' ? 'permission_denied' : 'temporary_failure',
        errorCode: page.errorCode ?? 'TEMPORARY_GRAPH_FAILURE',
        errorMessage: page.errorMessage,
        retryable: page.retryable ?? page.errorCode !== 'PERMISSION_DENIED',
        pagesFetched,
        truncated: false,
        durationMs: totalDurationMs,
      };
    }

    pagesFetched += 1;
    for (const edge of page.edges) {
      if (edge?.node) {
        nodes.push(edge.node);
      }
    }

    const hasNext = Boolean(page.pageInfo?.hasNextPage);
    const nextCursor = page.pageInfo?.endCursor ?? null;
    if (!hasNext || !nextCursor) {
      return {
        nodes,
        outcome: nodes.length > 0 ? 'success' : 'empty',
        retryable: false,
        pagesFetched,
        truncated: false,
        durationMs: totalDurationMs,
      };
    }

    if (seenCursors.has(nextCursor)) {
      return {
        nodes,
        outcome: 'partial',
        errorCode: 'TEMPORARY_GRAPH_FAILURE',
        errorMessage: 'Teamwork Graph pagination returned a repeated cursor.',
        retryable: true,
        pagesFetched,
        truncated: true,
        durationMs: totalDurationMs,
      };
    }

    seenCursors.add(nextCursor);
    cursor = nextCursor;
  }

  return {
    nodes,
    outcome: 'partial',
    retryable: false,
    pagesFetched,
    truncated: true,
    durationMs: totalDurationMs,
  };
}

/**
 * Normalizes `jiraWorkItemDevelopmentArtifacts` union nodes and resolves `containerId`
 * to `ExternalRepository` nodes returned in the connection.
 */
export function normalizeDevelopmentArtifacts(
  nodes: TwgArtifactNode[],
  params: {
    sourceType: 'teamwork_graph' | 'recorded_replay';
    synthetic?: boolean;
  },
): DevelopmentArtifact[] {
  const repoMap = new Map<string, { name: string; url?: string }>();

  for (const node of nodes) {
    if (node.__typename === 'ExternalRepository' && node.id && (node.name || node.title)) {
      repoMap.set(node.id, {
        name: (node.name ?? node.title)!,
        url: safeExternalUrl(node.url),
      });
    }
  }

  const artifacts: DevelopmentArtifact[] = [];
  const referencedRepoIds = new Set<string>();

  for (const node of nodes) {
    const id = node.id?.trim();
    if (!id) continue;

    if (node.__typename === 'ExternalRepository') {
      continue;
    }

    const containerRepo = node.containerId ? repoMap.get(node.containerId) : undefined;
    if (node.containerId && containerRepo) {
      referencedRepoIds.add(node.containerId);
    }

    const repo =
      containerRepo ??
      (node.repositoryName
        ? { name: node.repositoryName, url: safeExternalUrl(node.repositoryUrl) }
        : undefined);

    const url = safeExternalUrl(node.url);
    const type: DevelopmentArtifact['type'] =
      node.__typename === 'ExternalPullRequest'
        ? 'pull_request'
        : node.__typename === 'ExternalCommit'
          ? 'commit'
          : node.__typename === 'ExternalBranch'
            ? 'branch'
            : node.__typename === 'ExternalDeployment'
              ? 'deployment'
              : 'pull_request';

    const title = node.title?.trim() || node.name?.trim() || id;
    const state = node.status?.trim() || node.state?.trim() || undefined;

    artifacts.push({
      id,
      type,
      title,
      url,
      repository: repo,
      state,
      updatedAt: node.updatedAt ?? node.capturedAt ?? null,
      synthetic: params.synthetic,
      source: {
        sourceType: params.sourceType,
        sourceId: id,
        displayTitle: title,
        sourceUrl: url,
        relationshipType: 'LINKED_DEVELOPMENT_ARTIFACT',
        capturedAt: node.capturedAt ?? undefined,
        synthetic: params.synthetic,
      },
    });
  }

  for (const node of nodes) {
    if (node.__typename !== 'ExternalRepository' || !node.id) continue;
    if (referencedRepoIds.has(node.id)) continue;
    const title = node.name?.trim() || node.title?.trim() || node.id;
    const url = safeExternalUrl(node.url);
    artifacts.push({
      id: node.id,
      type: 'repository',
      title,
      url,
      repository: { name: title, url },
      state: 'Linked',
      synthetic: params.synthetic,
      source: {
        sourceType: params.sourceType,
        sourceId: node.id,
        displayTitle: `Repository · ${title}`,
        sourceUrl: url,
        relationshipType: 'LINKED_DEVELOPMENT_ARTIFACT',
        synthetic: params.synthetic,
      },
    });
  }

  return artifacts;
}

/**
 * Sanitized Teamwork Graph response bundle consumed identically by
 * `ReplayAdapter` and test fixtures.
 */
export interface RawTwgBundle {
  generatedAt: string;
  synthetic?: boolean;
  assignedWorkGraphQL: {
    atlassianUserAssignedJiraWorkItems?: {
      pageInfo?: PageInfo;
      edges?: Array<{ node?: TwgJiraWorkItemNode }>;
    };
  };
  assignedTraces: GraphQueryTrace[];
  recentWorkGraphQL: {
    atlassianUserWorkQuery?: {
      pageInfo?: PageInfo;
      edges?: Array<{ node?: TwgRecentNode }>;
    };
    atlassianUserRecentlyViewed?: {
      pageInfo?: PageInfo;
      edges?: Array<{ node?: TwgRecentNode }>;
    };
  };
  recentTraces: GraphQueryTrace[];
  contextsByKey: Record<
    string,
    {
      workItem: {
        id: string;
        key?: string;
        summary: string;
        status?: string;
        priority?: string;
        assigneeName?: string | null;
        updatedAt?: string;
        dueDate?: string | null;
        projectKey?: string | null;
        projectName?: string | null;
        webUrl?: string;
      };
      parent?: {
        id: string;
        key?: string;
        summary: string;
        status?: string;
        priority?: string;
        dueDate?: string | null;
        projectKey?: string | null;
        projectName?: string | null;
        webUrl?: string;
        relationshipSource: 'teamwork_graph' | 'jira_read_api';
      } | null;
      blockedBy: Array<{
        fromId: string;
        toItem: {
          id: string;
          key?: string;
          summary: string;
          status?: string;
          priority?: string;
          assigneeName?: string | null;
          dueDate?: string | null;
          projectKey?: string | null;
          projectName?: string | null;
          webUrl?: string;
        };
        relationshipSource: 'teamwork_graph' | 'jira_read_api';
      }>;
      blocks?: Array<{
        fromId: string;
        toItem: {
          id: string;
          key?: string;
          summary: string;
          status?: string;
          priority?: string;
          assigneeName?: string | null;
          dueDate?: string | null;
          projectKey?: string | null;
          projectName?: string | null;
          webUrl?: string;
        };
        relationshipSource: 'teamwork_graph' | 'jira_read_api';
      }>;
      children?: Array<{
        fromId: string;
        toItem: {
          id: string;
          key?: string;
          summary: string;
          status?: string;
          priority?: string;
          assigneeName?: string | null;
          dueDate?: string | null;
          projectKey?: string | null;
          projectName?: string | null;
          webUrl?: string;
        };
        relationshipSource: 'teamwork_graph' | 'jira_read_api';
      }>;
      pullRequests: Array<{
        id: string;
        title: string;
        url?: string;
        repoName?: string;
        repoUrl?: string;
        state?: string;
        updatedAt?: string | null;
        capturedAt?: string;
      }>;
      commits: Array<{
        id: string;
        title: string;
        url?: string;
        repoName?: string;
        capturedAt?: string;
      }>;
      branches?: Array<{
        id: string;
        name: string;
        url?: string;
        repoName?: string;
        repoUrl?: string;
        capturedAt?: string;
      }>;
      deployments?: Array<{
        id: string;
        title: string;
        url?: string;
        repoName?: string;
        state?: string;
        capturedAt?: string;
      }>;
      traces: GraphQueryTrace[];
      uncertaintyNotes: string[];
    }
  >;
}

export function normalizeAssignedItems(
  bundle: RawTwgBundle,
  mode: Extract<DataMode, 'live' | 'replay'>,
  error?: ApiError,
): AssignedWorkItemsResponse {
  const sourceType = mode === 'live' ? 'teamwork_graph' : 'recorded_replay';
  const prefix = mode === 'live' ? 'Teamwork Graph' : 'Replay Capture';
  const edges = bundle.assignedWorkGraphQL.atlassianUserAssignedJiraWorkItems?.edges ?? [];

  const items: AssignedWorkItem[] = [];
  for (const edge of edges) {
    if (!edge.node) continue;
    const item = normalizeJiraNodeToWorkItem(edge.node, {
      sourceType,
      displayPrefix: prefix,
      relationshipType: 'ASSIGNED_WORK',
      synthetic: bundle.synthetic,
    });
    if (item) items.push(item);
  }

  return AssignedWorkItemsResponseSchema.parse({
    mode,
    items,
    traces: bundle.assignedTraces,
    error,
  });
}

export function normalizeRecentWork(
  bundle: RawTwgBundle,
  mode: Extract<DataMode, 'live' | 'replay'>,
): RecentWorkContextResponse {
  const sourceType = mode === 'live' ? 'teamwork_graph' : 'recorded_replay';
  const connection =
    bundle.recentWorkGraphQL.atlassianUserWorkQuery ??
    bundle.recentWorkGraphQL.atlassianUserRecentlyViewed;
  const queryLabel = bundle.recentWorkGraphQL.atlassianUserWorkQuery
    ? 'atlassianUserWorkQuery'
    : 'atlassianUserRecentlyViewed';

  const edges = connection?.edges ?? [];
  const dedupedByKey = new Map<string, RecentWorkContext>();

  for (const edge of edges) {
    const node = edge.node;
    if (!node?.id) continue;

    const objectId = node.id;
    const objectType = node.__typename ?? 'WorkItem';
    const activityAt = node.activityAt ?? node.createdAt ?? undefined;
    const dedupeKey = `${objectId}::${objectType}::${sourceType}`;
    const existing = dedupedByKey.get(dedupeKey);

    if (existing) {
      if (
        activityAt &&
        (!existing.activityAt || Date.parse(activityAt) > Date.parse(existing.activityAt))
      ) {
        existing.activityAt = activityAt;
        existing.evidence.capturedAt = activityAt;
      }
      continue;
    }

    dedupedByKey.set(dedupeKey, {
      objectId,
      title: node.summary ?? node.title ?? node.key ?? objectId,
      objectType,
      activityAt,
      note: 'Recent user activity only — not an issue-linked causal relationship unless a Graph edge proves it.',
      synthetic: bundle.synthetic,
      evidence: {
        sourceType,
        sourceId: node.key ?? objectId,
        displayTitle: `${queryLabel} · ${node.key ?? objectId}`,
        sourceUrl: safeExternalUrl(node.webUrl),
        relationshipType: 'UNLINKED_RECENT_CONTEXT',
        capturedAt: activityAt,
        synthetic: bundle.synthetic,
      },
    });
  }

  const items = Array.from(dedupedByKey.values());

  return RecentWorkContextResponseSchema.parse({
    mode,
    items,
    traces: bundle.recentTraces,
  });
}

export function normalizeWorkItemContext(
  bundle: RawTwgBundle,
  workItemId: string,
  mode: Extract<DataMode, 'live' | 'replay'>,
): WorkItemContext | null {
  const entry = Object.hasOwn(bundle.contextsByKey, workItemId)
    ? bundle.contextsByKey[workItemId]
    : Object.values(bundle.contextsByKey).find(
        (c) => c.workItem.id === workItemId || c.workItem.key === workItemId,
      );

  if (!entry) return null;

  const primarySourceType =
    mode === 'live' ? ('teamwork_graph' as const) : ('recorded_replay' as const);
  const jiraFallbackSourceType =
    mode === 'live' ? ('jira_read_api' as const) : ('recorded_replay' as const);

  const workItem = normalizeJiraNodeToWorkItem(
    {
      id: entry.workItem.id,
      key: entry.workItem.key,
      summary: entry.workItem.summary,
      status: entry.workItem.status ? { name: entry.workItem.status } : null,
      priority: entry.workItem.priority,
      assigneeName: entry.workItem.assigneeName,
      updatedAt: entry.workItem.updatedAt,
      dueDate: entry.workItem.dueDate ?? null,
      projectKey: entry.workItem.projectKey ?? null,
      projectName: entry.workItem.projectName ?? null,
      webUrl: entry.workItem.webUrl,
    },
    {
      sourceType: primarySourceType,
      displayPrefix: mode === 'live' ? 'Teamwork Graph' : 'Replay Capture',
      relationshipType: 'ASSIGNED_WORK',
      synthetic: bundle.synthetic,
    },
  )!;

  const relatedItems: AssignedWorkItem[] = [];
  const knownItemIds = new Set<string>([entry.workItem.id]);
  const relationships: WorkItemRelationship[] = [];

  if (entry.parent) {
    const p = entry.parent;
    const relSource =
      p.relationshipSource === 'teamwork_graph' ? primarySourceType : jiraFallbackSourceType;
    if (!knownItemIds.has(p.id)) {
      knownItemIds.add(p.id);
      relatedItems.push({
        id: p.id,
        key: p.key ?? null,
        summary: p.summary,
        status: p.status ?? null,
        priority: p.priority ?? null,
        assignee: null,
        synthetic: bundle.synthetic,
        source: {
          sourceType: relSource,
          sourceId: p.key ?? p.id,
          displayTitle: `Parent · ${p.key ?? p.id}`,
          sourceUrl: safeExternalUrl(p.webUrl),
          relationshipType: 'PARENT',
          synthetic: bundle.synthetic,
        },
      });
    }
    relationships.push({
      fromId: p.id,
      toId: entry.workItem.id,
      kind: 'PARENT',
      evidence: {
        sourceType: relSource,
        sourceId: `rel-parent-${p.key ?? p.id}`,
        displayTitle: `PARENT ${p.key ?? p.id} -> ${entry.workItem.key ?? entry.workItem.id}`,
        sourceUrl: safeExternalUrl(p.webUrl),
        relationshipType: 'PARENT',
        synthetic: bundle.synthetic,
      },
    });
  }

  for (const b of entry.blockedBy) {
    const relSource =
      b.relationshipSource === 'teamwork_graph' ? primarySourceType : jiraFallbackSourceType;
    if (!knownItemIds.has(b.toItem.id)) {
      knownItemIds.add(b.toItem.id);
      relatedItems.push({
        id: b.toItem.id,
        key: b.toItem.key ?? null,
        summary: b.toItem.summary,
        status: b.toItem.status ?? null,
        priority: b.toItem.priority ?? null,
        assignee: b.toItem.assigneeName ? { displayName: b.toItem.assigneeName } : null,
        synthetic: bundle.synthetic,
        source: {
          sourceType: relSource,
          sourceId: b.toItem.key ?? b.toItem.id,
          displayTitle: `Blocker · ${b.toItem.key ?? b.toItem.id}`,
          sourceUrl: safeExternalUrl(b.toItem.webUrl),
          relationshipType: 'BLOCKED_BY',
          synthetic: bundle.synthetic,
        },
      });
    }
    relationships.push({
      fromId: b.fromId,
      toId: b.toItem.id,
      kind: 'BLOCKED_BY',
      evidence: {
        sourceType: relSource,
        sourceId: `rel-blocked-${b.fromId}-${b.toItem.key ?? b.toItem.id}`,
        displayTitle: `BLOCKED_BY -> ${b.toItem.key ?? b.toItem.id}`,
        sourceUrl: safeExternalUrl(b.toItem.webUrl),
        relationshipType: 'BLOCKED_BY',
        synthetic: bundle.synthetic,
      },
    });
  }

  for (const blk of entry.blocks ?? []) {
    const relSource =
      blk.relationshipSource === 'teamwork_graph' ? primarySourceType : jiraFallbackSourceType;
    if (!knownItemIds.has(blk.toItem.id)) {
      knownItemIds.add(blk.toItem.id);
      relatedItems.push({
        id: blk.toItem.id,
        key: blk.toItem.key ?? null,
        summary: blk.toItem.summary,
        status: blk.toItem.status ?? null,
        priority: blk.toItem.priority ?? null,
        assignee: blk.toItem.assigneeName ? { displayName: blk.toItem.assigneeName } : null,
        dueDate: blk.toItem.dueDate ?? null,
        projectKey: blk.toItem.projectKey ?? null,
        projectName: blk.toItem.projectName ?? null,
        synthetic: bundle.synthetic,
        source: {
          sourceType: relSource,
          sourceId: blk.toItem.key ?? blk.toItem.id,
          displayTitle: `Downstream · ${blk.toItem.key ?? blk.toItem.id}`,
          sourceUrl: safeExternalUrl(blk.toItem.webUrl),
          relationshipType: 'BLOCKS',
          synthetic: bundle.synthetic,
        },
      });
    }
    relationships.push({
      fromId: blk.fromId,
      toId: blk.toItem.id,
      kind: 'BLOCKS',
      evidence: {
        sourceType: relSource,
        sourceId: `rel-blocks-${blk.fromId}-${blk.toItem.key ?? blk.toItem.id}`,
        displayTitle: `BLOCKS -> ${blk.toItem.key ?? blk.toItem.id}`,
        sourceUrl: safeExternalUrl(blk.toItem.webUrl),
        relationshipType: 'BLOCKS',
        synthetic: bundle.synthetic,
      },
    });
  }

  for (const child of entry.children ?? []) {
    const relSource =
      child.relationshipSource === 'teamwork_graph' ? primarySourceType : jiraFallbackSourceType;
    if (!knownItemIds.has(child.toItem.id)) {
      knownItemIds.add(child.toItem.id);
      relatedItems.push({
        id: child.toItem.id,
        key: child.toItem.key ?? null,
        summary: child.toItem.summary,
        status: child.toItem.status ?? null,
        priority: child.toItem.priority ?? null,
        assignee: child.toItem.assigneeName ? { displayName: child.toItem.assigneeName } : null,
        dueDate: child.toItem.dueDate ?? null,
        projectKey: child.toItem.projectKey ?? null,
        projectName: child.toItem.projectName ?? null,
        synthetic: bundle.synthetic,
        source: {
          sourceType: relSource,
          sourceId: child.toItem.key ?? child.toItem.id,
          displayTitle: `Child · ${child.toItem.key ?? child.toItem.id}`,
          sourceUrl: safeExternalUrl(child.toItem.webUrl),
          relationshipType: 'CHILD',
          synthetic: bundle.synthetic,
        },
      });
    }
    relationships.push({
      fromId: child.fromId,
      toId: child.toItem.id,
      kind: 'CHILD',
      evidence: {
        sourceType: relSource,
        sourceId: `rel-child-${child.fromId}-${child.toItem.key ?? child.toItem.id}`,
        displayTitle: `CHILD ${entry.workItem.key ?? entry.workItem.id} -> ${child.toItem.key ?? child.toItem.id}`,
        sourceUrl: safeExternalUrl(child.toItem.webUrl),
        relationshipType: 'CHILD',
        synthetic: bundle.synthetic,
      },
    });
  }

  const artifacts: DevelopmentArtifact[] = [
    ...entry.pullRequests.map((pr) => ({
      id: pr.id,
      type: 'pull_request' as const,
      title: pr.title,
      url: safeExternalUrl(pr.url),
      repository: pr.repoName ? { name: pr.repoName, url: safeExternalUrl(pr.repoUrl) } : undefined,
      state: pr.state,
      updatedAt: pr.updatedAt ?? pr.capturedAt ?? null,
      synthetic: bundle.synthetic,
      source: {
        sourceType: primarySourceType,
        sourceId: pr.id,
        displayTitle: pr.title,
        sourceUrl: safeExternalUrl(pr.url),
        relationshipType: 'LINKED_DEVELOPMENT_ARTIFACT',
        capturedAt: pr.capturedAt,
        synthetic: bundle.synthetic,
      },
    })),
    ...entry.commits.map((c) => ({
      id: c.id,
      type: 'commit' as const,
      title: c.title,
      url: safeExternalUrl(c.url),
      repository: c.repoName ? { name: c.repoName } : undefined,
      state: 'Committed',
      synthetic: bundle.synthetic,
      source: {
        sourceType: primarySourceType,
        sourceId: c.id,
        displayTitle: c.title,
        sourceUrl: safeExternalUrl(c.url),
        relationshipType: 'LINKED_DEVELOPMENT_ARTIFACT',
        capturedAt: c.capturedAt,
        synthetic: bundle.synthetic,
      },
    })),
    ...(entry.branches ?? []).map((br) => ({
      id: br.id,
      type: 'branch' as const,
      title: br.name,
      url: safeExternalUrl(br.url),
      repository: br.repoName ? { name: br.repoName, url: safeExternalUrl(br.repoUrl) } : undefined,
      state: 'Active',
      synthetic: bundle.synthetic,
      source: {
        sourceType: primarySourceType,
        sourceId: br.id,
        displayTitle: `Branch · ${br.name}`,
        sourceUrl: safeExternalUrl(br.url),
        relationshipType: 'LINKED_DEVELOPMENT_ARTIFACT',
        capturedAt: br.capturedAt,
        synthetic: bundle.synthetic,
      },
    })),
    ...(entry.deployments ?? []).map((dep) => ({
      id: dep.id,
      type: 'deployment' as const,
      title: dep.title,
      url: safeExternalUrl(dep.url),
      repository: dep.repoName ? { name: dep.repoName } : undefined,
      state: dep.state,
      synthetic: bundle.synthetic,
      source: {
        sourceType: primarySourceType,
        sourceId: dep.id,
        displayTitle: dep.title,
        sourceUrl: safeExternalUrl(dep.url),
        relationshipType: 'LINKED_DEVELOPMENT_ARTIFACT',
        capturedAt: dep.capturedAt,
        synthetic: bundle.synthetic,
      },
    })),
  ];

  return WorkItemContextSchema.parse({
    workItem,
    relatedItems,
    relationships,
    artifacts,
    traces: entry.traces,
    uncertaintyNotes: entry.uncertaintyNotes,
    synthetic: bundle.synthetic,
  });
}

export function buildBriefFromNormalizedContext(
  context: WorkItemContext,
  mode: Extract<DataMode, 'live' | 'replay'>,
  generatedAt: string,
): HandoffBrief {
  return compileHandoffBrief({ mode, context, generatedAt });
}
