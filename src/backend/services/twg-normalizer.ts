import { compileHandoffBrief } from '../../shared/brief/brief-compiler';
import {
  AssignedWorkItem,
  AssignedWorkItemsResponse,
  AssignedWorkItemsResponseSchema,
  DataMode,
  DevelopmentArtifact,
  GraphQueryTrace,
  HandoffBrief,
  RecentWorkContext,
  RecentWorkContextResponse,
  RecentWorkContextResponseSchema,
  WorkItemContext,
  WorkItemContextSchema,
  WorkItemRelationship,
} from '../../shared/schemas';

/**
 * Sanitized Teamwork Graph response bundle consumed identically by
 * `LiveAdapter` (real Forge runtime) and `ReplayAdapter` (recorded sanitized captures).
 */
export interface RawTwgBundle {
  generatedAt: string;
  synthetic?: boolean;
  assignedWorkGraphQL: {
    atlassianUserAssignedJiraWorkItems?: {
      edges?: Array<{
        node?: {
          id: string;
          key?: string;
          summary?: string;
          status?: { name?: string; statusCategory?: { key?: string } };
          priority?: string;
          assigneeName?: string | null;
          updatedAt?: string;
          webUrl?: string;
        };
      }>;
    };
  };
  assignedTraces: GraphQueryTrace[];
  recentWorkGraphQL: {
    atlassianUserRecentlyViewed?: {
      edges?: Array<{
        node?: {
          __typename?: string;
          id?: string;
          key?: string;
          summary?: string;
          title?: string;
          webUrl?: string;
          activityAt?: string;
        };
      }>;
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
        webUrl?: string;
      };
      parent?: {
        id: string;
        key?: string;
        summary: string;
        status?: string;
        priority?: string;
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
        capturedAt?: string;
      }>;
      commits: Array<{
        id: string;
        title: string;
        url?: string;
        repoName?: string;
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
): AssignedWorkItemsResponse {
  const sourceType = mode === 'live' ? 'teamwork_graph' : 'recorded_replay';
  const edges = bundle.assignedWorkGraphQL.atlassianUserAssignedJiraWorkItems?.edges ?? [];

  const items: AssignedWorkItem[] = edges
    .map((edge) => edge.node)
    .filter((node): node is NonNullable<typeof node> => Boolean(node?.id))
    .map((node) => ({
      id: node.id,
      key: node.key ?? null,
      summary: node.summary ?? node.key ?? node.id,
      status: node.status?.name ?? null,
      priority: node.priority ?? null,
      assignee: node.assigneeName ? { displayName: node.assigneeName } : null,
      updatedAt: node.updatedAt ?? null,
      synthetic: bundle.synthetic,
      source: {
        sourceType,
        sourceId: node.key ?? node.id,
        displayTitle: `${mode === 'live' ? 'Teamwork Graph' : 'Replay Capture'} · ${node.key ?? node.id}`,
        sourceUrl: node.webUrl,
        capturedAt: node.updatedAt,
        synthetic: bundle.synthetic,
      },
    }));

  return AssignedWorkItemsResponseSchema.parse({
    mode,
    items,
    traces: bundle.assignedTraces,
  });
}

export function normalizeRecentWork(
  bundle: RawTwgBundle,
  mode: Extract<DataMode, 'live' | 'replay'>,
): RecentWorkContextResponse {
  const sourceType = mode === 'live' ? 'teamwork_graph' : 'recorded_replay';
  const edges = bundle.recentWorkGraphQL.atlassianUserRecentlyViewed?.edges ?? [];

  const items: RecentWorkContext[] = edges
    .map((e) => e.node)
    .filter((n): n is NonNullable<typeof n> => Boolean(n?.id))
    .map((node) => ({
      objectId: node.id!,
      title: node.summary ?? node.title ?? node.key ?? node.id!,
      objectType: node.__typename ?? 'WorkItem',
      activityAt: node.activityAt,
      note: 'Recent user activity only — not an issue-linked causal relationship unless a Graph edge proves it.',
      synthetic: bundle.synthetic,
      evidence: {
        sourceType,
        sourceId: node.key ?? node.id!,
        displayTitle: `atlassianUserRecentlyViewed · ${node.key ?? node.id!}`,
        sourceUrl: node.webUrl,
        capturedAt: node.activityAt,
        synthetic: bundle.synthetic,
      },
    }));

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

  const workItem: AssignedWorkItem = {
    id: entry.workItem.id,
    key: entry.workItem.key ?? null,
    summary: entry.workItem.summary,
    status: entry.workItem.status ?? null,
    priority: entry.workItem.priority ?? null,
    assignee: entry.workItem.assigneeName ? { displayName: entry.workItem.assigneeName } : null,
    updatedAt: entry.workItem.updatedAt ?? null,
    synthetic: bundle.synthetic,
    source: {
      sourceType: primarySourceType,
      sourceId: entry.workItem.key ?? entry.workItem.id,
      displayTitle: `${mode === 'live' ? 'Teamwork Graph' : 'Replay Capture'} · ${entry.workItem.key ?? entry.workItem.id}`,
      sourceUrl: entry.workItem.webUrl,
      capturedAt: entry.workItem.updatedAt,
      synthetic: bundle.synthetic,
    },
  };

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
          sourceUrl: p.webUrl,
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
        sourceUrl: p.webUrl,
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
          sourceUrl: b.toItem.webUrl,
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
        sourceUrl: b.toItem.webUrl,
        relationshipType: 'BLOCKED_BY',
        synthetic: bundle.synthetic,
      },
    });
  }

  const artifacts: DevelopmentArtifact[] = [
    ...entry.pullRequests.map((pr) => ({
      id: pr.id,
      type: 'pull_request' as const,
      title: pr.title,
      url: pr.url,
      repository: pr.repoName ? { name: pr.repoName, url: pr.repoUrl } : undefined,
      state: pr.state,
      synthetic: bundle.synthetic,
      source: {
        sourceType: primarySourceType,
        sourceId: pr.id,
        displayTitle: pr.title,
        sourceUrl: pr.url,
        capturedAt: pr.capturedAt,
        synthetic: bundle.synthetic,
      },
    })),
    ...entry.commits.map((c) => ({
      id: c.id,
      type: 'commit' as const,
      title: c.title,
      url: c.url,
      repository: c.repoName ? { name: c.repoName } : undefined,
      state: 'Committed',
      synthetic: bundle.synthetic,
      source: {
        sourceType: primarySourceType,
        sourceId: c.id,
        displayTitle: c.title,
        sourceUrl: c.url,
        capturedAt: c.capturedAt,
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
