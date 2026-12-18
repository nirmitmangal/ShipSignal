import api, { route } from '@forge/api';
import { TEAMWORK_GRAPH_QUERIES } from '../../shared/graph/queries';
import {
  AdapterContext,
  AssignedWorkItem,
  AssignedWorkItemsResponse,
  AssignedWorkItemsResponseSchema,
  ErrorCode,
  GraphQueryOutcome,
  GraphQueryTrace,
  HandoffBrief,
  RecentWorkContextResponse,
  RecentWorkContextResponseSchema,
  RelationshipKind,
  ShipSignalAdapter,
  WorkItemContext,
  WorkItemContextSchema,
  WorkItemRelationship,
} from '../../shared/schemas';
import {
  buildBriefFromNormalizedContext,
  DEFAULT_PAGE_SIZE,
  normalizeAssignedItems,
  normalizeDevelopmentArtifacts,
  normalizeJiraNodeToWorkItem,
  normalizeRecentWork,
  PageInfo,
  paginateTwgConnection,
  resolveAtlassianUserAri,
  resolveJiraWorkItemAri,
  safeExternalUrl,
  TwgArtifactNode,
  TwgJiraWorkItemNode,
  TwgRecentNode,
} from '../../shared/twg/normalizer';

export interface TwgExecutionResult {
  ok: boolean;
  data: Record<string, unknown> | null;
  status: number;
  errorCode?: ErrorCode;
  errorMessage?: string;
  retryable: boolean;
  durationMs: number;
}

export interface TwgTransport {
  execute(query: string, variables: Record<string, unknown>): Promise<TwgExecutionResult>;
}

export interface JiraIssueRest {
  id: string;
  key: string;
  fields: {
    summary: string;
    status?: { name?: string; statusCategory?: { key?: string } };
    priority?: { name?: string };
    assignee?: { accountId?: string; displayName?: string } | null;
    updated?: string;
    duedate?: string | null;
    project?: { key?: string; name?: string };
    parent?: {
      id: string;
      key: string;
      fields?: {
        summary?: string;
        status?: { name?: string };
        priority?: { name?: string };
      };
    };
    subtasks?: Array<{
      id: string;
      key: string;
      fields?: {
        summary?: string;
        status?: { name?: string };
        priority?: { name?: string };
      };
    }>;
    issuelinks?: Array<{
      type?: { inward?: string; outward?: string };
      inwardIssue?: {
        id: string;
        key: string;
        fields?: {
          summary?: string;
          status?: { name?: string };
          priority?: { name?: string };
        };
      };
      outwardIssue?: {
        id: string;
        key: string;
        fields?: {
          summary?: string;
          status?: { name?: string };
          priority?: { name?: string };
        };
      };
    }>;
  };
}

export interface JiraReadResult<T> {
  ok: boolean;
  status: number;
  data: T | null;
  errorCode?: ErrorCode;
  errorMessage?: string;
}

export interface JiraReadTransport {
  getCurrentUserAccountId(): Promise<JiraReadResult<string>>;
  searchAssignedIssues(jql: string, maxResults: number): Promise<JiraReadResult<JiraIssueRest[]>>;
  getIssue(issueKeyOrId: string): Promise<JiraReadResult<JiraIssueRest>>;
}

export interface TwgGraphQLError {
  message?: string;
  path?: Array<string | number>;
  extensions?: {
    classification?: string;
    code?: string;
  };
}

interface TwgJsonPayload {
  data?: Record<string, unknown> | null;
  errors?: TwgGraphQLError[];
}

const AUTH_CLASSIFICATIONS = new Set([
  'Unauthorized',
  'PermissionDenied',
  'AccessDenied',
  'UNAUTHORIZED',
  'FORBIDDEN',
  'PERMISSION_DENIED',
]);

function sanitizeDiagnosticText(raw: string | undefined, maxLen = 140): string {
  if (!raw) return '';
  const cleaned = raw
    .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, 'Bearer [REDACTED]')
    .replace(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi, '[REDACTED_EMAIL]')
    .replace(/\s+/g, ' ')
    .trim();
  return cleaned.length > maxLen ? `${cleaned.slice(0, maxLen)}…` : cleaned;
}

function extractOperationName(query: string): string {
  const match = query.match(/\bquery\s+([A-Za-z0-9_]+)/);
  return match?.[1] ?? 'anonymous';
}

export function classifyTwgResponseError(
  status: number,
  errors?: TwgGraphQLError[],
): { errorCode: ErrorCode; retryable: boolean; message: string } {
  if (status === 401 || status === 403) {
    return {
      errorCode: 'PERMISSION_DENIED',
      retryable: false,
      message: `Teamwork Graph access denied (HTTP ${status}). Verify user permissions and granted app scopes.`,
    };
  }
  if (status === 429) {
    return {
      errorCode: 'RATE_LIMITED',
      retryable: true,
      message: 'Teamwork Graph rate limit exceeded (HTTP 429). Retry shortly.',
    };
  }
  if (errors && errors.length > 0) {
    const first = errors[0];
    const firstMsg = first?.message ?? 'GraphQL query error';
    const classification = first?.extensions?.classification ?? '';
    const extCode = first?.extensions?.code ?? '';

    if (AUTH_CLASSIFICATIONS.has(classification) || AUTH_CLASSIFICATIONS.has(extCode)) {
      return {
        errorCode: 'PERMISSION_DENIED',
        retryable: false,
        message: 'Teamwork Graph rejected access for this query or scope.',
      };
    }

    if (/RATE_LIMITED|TooManyRequests/i.test(classification) || /RATE_LIMITED/i.test(extCode)) {
      return {
        errorCode: 'RATE_LIMITED',
        retryable: true,
        message: 'Teamwork Graph rate limit exceeded. Retry shortly.',
      };
    }

    const isValidation =
      /validation|unknown argument|cannot query field|syntax error/i.test(firstMsg) ||
      /ValidationError/i.test(classification) ||
      /GRAPHQL_VALIDATION_FAILED/i.test(extCode);
    if (isValidation) {
      return {
        errorCode: 'GRAPHQL_VALIDATION_ERROR',
        retryable: false,
        message: 'Teamwork Graph rejected a query field or argument in this tenant schema.',
      };
    }
    return {
      errorCode: 'TEMPORARY_GRAPH_FAILURE',
      retryable: true,
      message: 'Teamwork Graph returned an execution error.',
    };
  }
  return {
    errorCode: 'TEMPORARY_GRAPH_FAILURE',
    retryable: status >= 500 || status === 0,
    message: `Teamwork Graph request failed (HTTP ${status || 'network'}).`,
  };
}

export function createForgeTwgTransport(): TwgTransport {
  return {
    async execute(query, variables) {
      const started = Date.now();
      const operation = extractOperationName(query);
      try {
        const res = await api.asUser().requestTeamworkGraph(query, variables);
        const durationMs = Date.now() - started;

        if (!res.ok) {
          const classified = classifyTwgResponseError(res.status);
          console.warn('[ShipSignal][TWG]', {
            operation,
            status: res.status,
            errorCode: classified.errorCode,
          });
          return {
            ok: false,
            data: null,
            status: res.status,
            errorCode: classified.errorCode,
            errorMessage: classified.message,
            retryable: classified.retryable,
            durationMs,
          };
        }

        const body = (await res.json()) as TwgJsonPayload;
        if (body.errors && body.errors.length > 0 && !body.data) {
          const classified = classifyTwgResponseError(res.status, body.errors);
          const first = body.errors[0];
          console.warn('[ShipSignal][TWG]', {
            operation,
            status: res.status,
            errorCode: classified.errorCode,
            classification: first?.extensions?.classification ?? null,
            extCode: first?.extensions?.code ?? null,
            path: first?.path ?? null,
            message: sanitizeDiagnosticText(first?.message),
          });
          return {
            ok: false,
            data: null,
            status: res.status,
            errorCode: classified.errorCode,
            errorMessage: classified.message,
            retryable: classified.retryable,
            durationMs,
          };
        }

        return {
          ok: true,
          data: body.data ?? null,
          status: res.status,
          retryable: false,
          durationMs,
        };
      } catch {
        return {
          ok: false,
          data: null,
          status: 0,
          errorCode: 'TEMPORARY_GRAPH_FAILURE',
          errorMessage: 'Teamwork Graph request failed before receiving a valid response.',
          retryable: true,
          durationMs: Date.now() - started,
        };
      }
    },
  };
}

export function createForgeJiraReadTransport(): JiraReadTransport {
  return {
    async getCurrentUserAccountId() {
      try {
        const res = await api.asUser().requestJira(route`/rest/api/3/myself`);
        if (!res.ok) {
          return {
            ok: false,
            status: res.status,
            data: null,
            errorCode:
              res.status === 401 || res.status === 403
                ? 'PERMISSION_DENIED'
                : 'TEMPORARY_GRAPH_FAILURE',
            errorMessage: `Unable to read current Jira user profile (HTTP ${res.status}).`,
          };
        }
        const json = (await res.json()) as { accountId?: string };
        return { ok: true, status: res.status, data: json.accountId ?? null };
      } catch {
        return {
          ok: false,
          status: 0,
          data: null,
          errorCode: 'TEMPORARY_GRAPH_FAILURE',
          errorMessage: 'Failed to resolve Jira current user identity.',
        };
      }
    },

    async searchAssignedIssues(jql, maxResults) {
      try {
        const res = await api
          .asUser()
          .requestJira(
            route`/rest/api/3/search/jql?jql=${jql}&maxResults=${maxResults}&fields=summary,status,priority,assignee,updated,duedate,project`,
          );
        if (!res.ok) {
          return {
            ok: false,
            status: res.status,
            data: null,
            errorCode:
              res.status === 401 || res.status === 403
                ? 'PERMISSION_DENIED'
                : res.status === 429
                  ? 'RATE_LIMITED'
                  : 'TEMPORARY_GRAPH_FAILURE',
            errorMessage: `Unable to read assigned Jira work items (HTTP ${res.status}).`,
          };
        }
        const json = (await res.json()) as { issues?: JiraIssueRest[] };
        return { ok: true, status: res.status, data: json.issues ?? [] };
      } catch {
        return {
          ok: false,
          status: 0,
          data: null,
          errorCode: 'TEMPORARY_GRAPH_FAILURE',
          errorMessage: 'Live assigned Jira search failed.',
        };
      }
    },

    async getIssue(issueKeyOrId) {
      try {
        const res = await api
          .asUser()
          .requestJira(
            route`/rest/api/3/issue/${issueKeyOrId}?fields=summary,status,priority,assignee,updated,duedate,project,parent,subtasks,issuelinks`,
          );
        if (!res.ok) {
          return {
            ok: false,
            status: res.status,
            data: null,
            errorCode:
              res.status === 404
                ? 'NOT_FOUND'
                : res.status === 401 || res.status === 403
                  ? 'PERMISSION_DENIED'
                  : 'TEMPORARY_GRAPH_FAILURE',
            errorMessage: `Jira issue read failed (HTTP ${res.status}).`,
          };
        }
        const json = (await res.json()) as JiraIssueRest;
        return { ok: true, status: res.status, data: json };
      } catch {
        return {
          ok: false,
          status: 0,
          data: null,
          errorCode: 'TEMPORARY_GRAPH_FAILURE',
          errorMessage: 'Failed to read Jira issue metadata.',
        };
      }
    },
  };
}

interface HierarchyConnectionShape<TNode> {
  pageInfo?: PageInfo | null;
  edges?: Array<{ node?: TNode | null } | null> | null;
}

export interface LiveAdapterDependencies {
  twgTransport?: TwgTransport;
  jiraTransport?: JiraReadTransport;
  pageSize?: number;
}

export class LiveAdapter implements ShipSignalAdapter {
  private readonly twg: TwgTransport;
  private readonly jira: JiraReadTransport;
  private readonly pageSize: number;

  constructor(
    private readonly ctx: AdapterContext,
    deps: LiveAdapterDependencies = {},
  ) {
    this.twg = deps.twgTransport ?? createForgeTwgTransport();
    this.jira = deps.jiraTransport ?? createForgeJiraReadTransport();
    this.pageSize = deps.pageSize ?? DEFAULT_PAGE_SIZE;
  }

  private async resolveUserAri(): Promise<{ userAri: string | null; error?: ErrorCode }> {
    const direct = resolveAtlassianUserAri(this.ctx.accountId);
    if (direct) return { userAri: direct };

    const myself = await this.jira.getCurrentUserAccountId();
    if (myself.ok && myself.data) {
      const fromJira = resolveAtlassianUserAri(myself.data);
      if (fromJira) return { userAri: fromJira };
    }
    return {
      userAri: null,
      error:
        myself.errorCode === 'PERMISSION_DENIED' ? 'PERMISSION_DENIED' : 'IDENTITY_ARI_UNAVAILABLE',
    };
  }

  async getAssignedWorkItems(): Promise<AssignedWorkItemsResponse> {
    const requestId = this.ctx.requestId ?? 'live-assigned';
    const { userAri, error: identityErr } = await this.resolveUserAri();
    const traces: GraphQueryTrace[] = [];

    if (!userAri) {
      const code = identityErr ?? 'IDENTITY_ARI_UNAVAILABLE';
      return AssignedWorkItemsResponseSchema.parse({
        mode: 'live',
        items: [],
        traces: [
          {
            queryName: 'atlassianUserAssignedJiraWorkItems',
            mode: 'live',
            durationMs: 0,
            resultCount: 0,
            outcome: 'permission_denied',
            errorCode: code,
          },
        ],
        error: {
          code,
          message: 'Current Atlassian user identity ARI is unavailable in this execution context.',
          retryable: false,
          requestId,
        },
      });
    }

    const paginated = await paginateTwgConnection<TwgJiraWorkItemNode>({
      pageSize: this.pageSize,
      fetchPage: async (cursor, first) => {
        const res = await this.twg.execute(
          TEAMWORK_GRAPH_QUERIES.atlassianUserAssignedJiraWorkItems.graphql,
          { userId: userAri, first, after: cursor },
        );
        const conn = res.data?.atlassianUserAssignedJiraWorkItems as
          HierarchyConnectionShape<TwgJiraWorkItemNode> | undefined;
        return {
          ok: res.ok,
          edges: conn?.edges ?? [],
          pageInfo: conn?.pageInfo ?? undefined,
          errorCode: res.errorCode,
          errorMessage: res.errorMessage,
          retryable: res.retryable,
          durationMs: res.durationMs,
        };
      },
    });

    traces.push({
      queryName: 'atlassianUserAssignedJiraWorkItems',
      mode: 'live',
      durationMs: paginated.durationMs,
      resultCount: paginated.nodes.length,
      outcome: paginated.outcome,
      errorCode: paginated.errorCode,
    });

    if (paginated.nodes.length > 0) {
      return normalizeAssignedItems(
        {
          generatedAt: new Date().toISOString(),
          assignedWorkGraphQL: {
            atlassianUserAssignedJiraWorkItems: {
              edges: paginated.nodes.map((node) => ({ node })),
            },
          },
          assignedTraces: traces,
          recentWorkGraphQL: {},
          recentTraces: [],
          contextsByKey: {},
        },
        'live',
      );
    }

    if (paginated.errorCode === 'RATE_LIMITED') {
      return AssignedWorkItemsResponseSchema.parse({
        mode: 'live',
        items: [],
        traces,
        error: {
          code: paginated.errorCode,
          message: paginated.errorMessage ?? 'Teamwork Graph rate limit exceeded. Retry shortly.',
          retryable: paginated.retryable,
          requestId,
        },
      });
    }

    // Bounded read-only Jira JQL fallback when Teamwork Graph returned empty or failed
    // (covers TEMPORARY_GRAPH_FAILURE, GRAPHQL_VALIDATION_ERROR, and PERMISSION_DENIED)
    const jqlStarted = Date.now();
    const jqlRes = await this.jira.searchAssignedIssues(
      'assignee = currentUser() ORDER BY updated DESC',
      this.pageSize,
    );

    const twgFailureReason = paginated.errorCode
      ? `Teamwork Graph assigned-work query failed (${paginated.errorCode}); displaying read-only Jira REST fallback results with incomplete Graph coverage.`
      : undefined;

    if (!jqlRes.ok || !jqlRes.data) {
      const code = jqlRes.errorCode ?? paginated.errorCode ?? 'PERMISSION_DENIED';
      traces.push({
        queryName: 'jiraSearchJql',
        mode: 'live',
        durationMs: Date.now() - jqlStarted,
        resultCount: 0,
        outcome: code === 'PERMISSION_DENIED' ? 'permission_denied' : 'temporary_failure',
        errorCode: code,
      });
      const combinedMessage = [paginated.errorMessage, jqlRes.errorMessage]
        .filter(Boolean)
        .join(' ');
      return AssignedWorkItemsResponseSchema.parse({
        mode: 'live',
        items: [],
        traces,
        uncertaintyNotes: twgFailureReason ? [twgFailureReason] : undefined,
        error: {
          code,
          message: combinedMessage || 'Unable to read assigned Jira work items.',
          retryable: Boolean(jqlRes.errorCode !== 'PERMISSION_DENIED' && paginated.retryable),
          requestId,
        },
      });
    }

    const cloudId = this.ctx.cloudId ?? 'cloud-site';
    const items: AssignedWorkItem[] = jqlRes.data.map((issue) => ({
      id: `ari:cloud:jira:${cloudId}:issue/${issue.id}`,
      key: issue.key,
      summary: issue.fields.summary,
      status: issue.fields.status?.name ?? null,
      priority: issue.fields.priority?.name ?? null,
      assignee: issue.fields.assignee?.displayName
        ? {
            accountId: issue.fields.assignee.accountId,
            displayName: issue.fields.assignee.displayName,
          }
        : null,
      updatedAt: issue.fields.updated ?? null,
      dueDate: issue.fields.duedate ?? null,
      projectKey: issue.fields.project?.key ?? null,
      projectName: issue.fields.project?.name ?? null,
      source: {
        sourceType: 'jira_read_api',
        sourceId: issue.key,
        displayTitle: `Jira Read API · ${issue.key}`,
        sourceUrl: safeExternalUrl(
          this.ctx.siteUrl ? `${this.ctx.siteUrl}/browse/${issue.key}` : undefined,
        ),
        relationshipType: 'ASSIGNED_WORK',
        capturedAt: issue.fields.updated,
      },
    }));

    traces.push({
      queryName: 'jiraSearchJql',
      mode: 'live',
      durationMs: Date.now() - jqlStarted,
      resultCount: items.length,
      outcome: items.length > 0 ? 'success' : 'empty',
    });

    return AssignedWorkItemsResponseSchema.parse({
      mode: 'live',
      items,
      traces,
      uncertaintyNotes: twgFailureReason ? [twgFailureReason] : undefined,
    });
  }

  async getRecentWorkContext(): Promise<RecentWorkContextResponse> {
    const { userAri, error: identityErr } = await this.resolveUserAri();
    if (!userAri) {
      return RecentWorkContextResponseSchema.parse({
        mode: 'live',
        items: [],
        traces: [
          {
            queryName: 'atlassianUserWorkQuery',
            mode: 'live',
            durationMs: 0,
            resultCount: 0,
            outcome: 'permission_denied',
            errorCode: identityErr ?? 'IDENTITY_ARI_UNAVAILABLE',
          },
        ],
      });
    }

    const paginated = await paginateTwgConnection<TwgRecentNode>({
      pageSize: 15,
      maxPages: 3,
      fetchPage: async (cursor, first) => {
        const res = await this.twg.execute(TEAMWORK_GRAPH_QUERIES.atlassianUserWorkQuery.graphql, {
          userId: userAri,
          window: 'P14D',
          first,
          after: cursor,
        });
        const conn = res.data?.atlassianUserWorkQuery as
          HierarchyConnectionShape<TwgRecentNode> | undefined;
        return {
          ok: res.ok,
          edges: conn?.edges ?? [],
          pageInfo: conn?.pageInfo ?? undefined,
          errorCode: res.errorCode,
          errorMessage: res.errorMessage,
          retryable: res.retryable,
          durationMs: res.durationMs,
        };
      },
    });

    return normalizeRecentWork(
      {
        generatedAt: new Date().toISOString(),
        assignedWorkGraphQL: {},
        assignedTraces: [],
        recentWorkGraphQL: {
          atlassianUserWorkQuery: {
            edges: paginated.nodes.map((node) => ({ node })),
          },
        },
        recentTraces: [
          {
            queryName: 'atlassianUserWorkQuery',
            mode: 'live',
            durationMs: paginated.durationMs,
            resultCount: paginated.nodes.length,
            outcome: paginated.outcome,
            errorCode: paginated.errorCode,
          },
        ],
        contextsByKey: {},
      },
      'live',
    );
  }

  private async fetchRemainingHierarchyKind(
    workItemAri: string,
    kind: RelationshipKind,
    initialEdges: TwgJiraWorkItemNode[],
    initialPageInfo?: PageInfo | null,
  ): Promise<{
    nodes: TwgJiraWorkItemNode[];
    truncated: boolean;
    durationMs: number;
    errorCode?: ErrorCode;
  }> {
    const nodes = [...initialEdges];
    let cursor = initialPageInfo?.endCursor ?? null;
    let hasNext = Boolean(initialPageInfo?.hasNextPage && cursor);
    let pages = 1;
    let durationMs = 0;
    const seen = new Set<string>(cursor ? [cursor] : []);

    while (hasNext && cursor && pages < 5) {
      const pageRes = await this.twg.execute(
        TEAMWORK_GRAPH_QUERIES.jiraWorkItemHierarchyPage.graphql,
        { id: workItemAri, kinds: [kind], first: this.pageSize, after: cursor },
      );
      durationMs += pageRes.durationMs;
      if (!pageRes.ok) {
        return { nodes, truncated: true, durationMs, errorCode: pageRes.errorCode };
      }
      const conn = pageRes.data?.jiraWorkItemHierarchy as
        HierarchyConnectionShape<TwgJiraWorkItemNode> | undefined;
      for (const edge of conn?.edges ?? []) {
        if (edge?.node) nodes.push(edge.node);
      }
      pages += 1;
      const nextCursor = conn?.pageInfo?.endCursor ?? null;
      if (!conn?.pageInfo?.hasNextPage || !nextCursor || seen.has(nextCursor)) {
        hasNext = false;
      } else {
        seen.add(nextCursor);
        cursor = nextCursor;
      }
    }

    return { nodes, truncated: hasNext, durationMs };
  }

  async getWorkItemContext(workItemId: string): Promise<WorkItemContext> {
    const trimmed = workItemId.trim();
    const isAri = trimmed.startsWith('ari:cloud:jira:');
    const cleanKey = isAri ? (trimmed.split('/').pop() ?? trimmed) : trimmed;

    const jiraResult = await this.jira.getIssue(cleanKey);
    const jiraIssue = jiraResult.data;
    const cloudId = this.ctx.cloudId;
    const workItemAri = resolveJiraWorkItemAri(trimmed, cloudId, jiraIssue?.id);

    if (!workItemAri && !jiraIssue) {
      return WorkItemContextSchema.parse({
        workItem: {
          id: trimmed,
          key: isAri ? null : trimmed,
          summary: `Work item "${trimmed}" not accessible`,
          status: null,
          priority: null,
          assignee: null,
          source: {
            sourceType: 'jira_read_api',
            sourceId: trimmed,
            displayTitle: `Unreadable Target ${trimmed}`,
          },
        },
        relatedItems: [],
        relationships: [],
        artifacts: [],
        traces: [
          {
            queryName: 'jiraWorkItem',
            mode: 'live',
            durationMs: 0,
            resultCount: 0,
            outcome: jiraResult.errorCode === 'PERMISSION_DENIED' ? 'permission_denied' : 'empty',
            errorCode: jiraResult.errorCode ?? 'NOT_FOUND',
          },
        ],
        uncertaintyNotes: [
          jiraResult.errorMessage ??
            'Work item ARI could not be resolved or user lacks Jira read permission.',
        ],
      });
    }

    const effectiveAri =
      workItemAri ?? `ari:cloud:jira:${cloudId ?? 'cloud-site'}:issue/${jiraIssue!.id}`;

    const [twgItem, twgHierarchy, twgDownstreamHierarchy, artifactsPaged] = await Promise.all([
      this.twg.execute(TEAMWORK_GRAPH_QUERIES.jiraWorkItem.graphql, { id: effectiveAri }),
      this.twg.execute(TEAMWORK_GRAPH_QUERIES.jiraWorkItemHierarchy.graphql, {
        id: effectiveAri,
        first: this.pageSize,
      }),
      this.twg.execute(TEAMWORK_GRAPH_QUERIES.jiraWorkItemDownstreamHierarchy.graphql, {
        id: effectiveAri,
        first: this.pageSize,
      }),
      paginateTwgConnection<TwgArtifactNode>({
        pageSize: this.pageSize,
        fetchPage: async (cursor, first) => {
          const res = await this.twg.execute(
            TEAMWORK_GRAPH_QUERIES.jiraWorkItemDevelopmentArtifacts.graphql,
            { id: effectiveAri, first, after: cursor },
          );
          const conn = res.data?.jiraWorkItemDevelopmentArtifacts as
            HierarchyConnectionShape<TwgArtifactNode> | undefined;
          return {
            ok: res.ok,
            edges: conn?.edges ?? [],
            pageInfo: conn?.pageInfo ?? undefined,
            errorCode: res.errorCode,
            errorMessage: res.errorMessage,
            retryable: res.retryable,
            durationMs: res.durationMs,
          };
        },
      }),
    ]);

    const twgNode = twgItem.data?.jiraWorkItem as TwgJiraWorkItemNode | undefined;

    if (!jiraIssue && !twgNode?.id) {
      return WorkItemContextSchema.parse({
        workItem: {
          id: effectiveAri,
          key: isAri ? null : cleanKey,
          summary: `Work item "${cleanKey}" not accessible`,
          status: null,
          priority: null,
          assignee: null,
          source: {
            sourceType: 'teamwork_graph',
            sourceId: cleanKey,
            displayTitle: `Unreadable Target ${cleanKey}`,
          },
        },
        relatedItems: [],
        relationships: [],
        artifacts: [],
        traces: [
          {
            queryName: 'jiraWorkItem',
            mode: 'live',
            durationMs: twgItem.durationMs,
            resultCount: 0,
            outcome:
              twgItem.errorCode === 'PERMISSION_DENIED'
                ? 'permission_denied'
                : twgItem.ok
                  ? 'empty'
                  : 'temporary_failure',
            errorCode: twgItem.errorCode,
          },
          {
            queryName: 'jiraWorkItemHierarchy',
            mode: 'live',
            durationMs: twgHierarchy.durationMs,
            resultCount: 0,
            outcome: twgHierarchy.ok
              ? 'empty'
              : twgHierarchy.errorCode === 'PERMISSION_DENIED'
                ? 'permission_denied'
                : 'temporary_failure',
            errorCode: twgHierarchy.errorCode,
          },
          {
            queryName: 'jiraWorkItemDownstreamHierarchy',
            mode: 'live',
            durationMs: twgDownstreamHierarchy.durationMs,
            resultCount: 0,
            outcome: twgDownstreamHierarchy.ok
              ? 'empty'
              : twgDownstreamHierarchy.errorCode === 'PERMISSION_DENIED'
                ? 'permission_denied'
                : 'temporary_failure',
            errorCode: twgDownstreamHierarchy.errorCode,
          },
          {
            queryName: 'jiraWorkItemDevelopmentArtifacts',
            mode: 'live',
            durationMs: artifactsPaged.durationMs,
            resultCount: 0,
            outcome: artifactsPaged.outcome,
            errorCode: artifactsPaged.errorCode,
          },
        ],
        uncertaintyNotes: [
          'Both Jira Read API and Teamwork Graph returned unreadable or empty results for this ARI.',
        ],
      });
    }

    const resolvedKey = jiraIssue?.key ?? twgNode?.key ?? (isAri ? cleanKey : cleanKey);
    const parentConn = twgHierarchy.data?.parents as
      HierarchyConnectionShape<TwgJiraWorkItemNode> | undefined;
    const blockedConn = twgHierarchy.data?.blockedBy as
      HierarchyConnectionShape<TwgJiraWorkItemNode> | undefined;
    const blocksConn = twgDownstreamHierarchy.data?.blocks as
      HierarchyConnectionShape<TwgJiraWorkItemNode> | undefined;
    const childrenConn = twgDownstreamHierarchy.data?.children as
      HierarchyConnectionShape<TwgJiraWorkItemNode> | undefined;

    const initialParents = (parentConn?.edges ?? [])
      .map((e) => e?.node)
      .filter((n): n is TwgJiraWorkItemNode => Boolean(n?.id));
    const initialBlockers = (blockedConn?.edges ?? [])
      .map((e) => e?.node)
      .filter((n): n is TwgJiraWorkItemNode => Boolean(n?.id));
    const initialBlocks = (blocksConn?.edges ?? [])
      .map((e) => e?.node)
      .filter((n): n is TwgJiraWorkItemNode => Boolean(n?.id));
    const initialChildren = (childrenConn?.edges ?? [])
      .map((e) => e?.node)
      .filter((n): n is TwgJiraWorkItemNode => Boolean(n?.id));

    const [extraParents, extraBlockers, extraBlocks, extraChildren] = await Promise.all([
      parentConn?.pageInfo?.hasNextPage
        ? this.fetchRemainingHierarchyKind(
            effectiveAri,
            'PARENT',
            initialParents,
            parentConn.pageInfo,
          )
        : Promise.resolve({
            nodes: initialParents,
            truncated: false,
            durationMs: 0,
            errorCode: undefined as ErrorCode | undefined,
          }),
      blockedConn?.pageInfo?.hasNextPage
        ? this.fetchRemainingHierarchyKind(
            effectiveAri,
            'BLOCKED_BY',
            initialBlockers,
            blockedConn.pageInfo,
          )
        : Promise.resolve({
            nodes: initialBlockers,
            truncated: false,
            durationMs: 0,
            errorCode: undefined as ErrorCode | undefined,
          }),
      blocksConn?.pageInfo?.hasNextPage
        ? this.fetchRemainingHierarchyKind(
            effectiveAri,
            'BLOCKS',
            initialBlocks,
            blocksConn.pageInfo,
          )
        : Promise.resolve({
            nodes: initialBlocks,
            truncated: false,
            durationMs: 0,
            errorCode: undefined as ErrorCode | undefined,
          }),
      childrenConn?.pageInfo?.hasNextPage
        ? this.fetchRemainingHierarchyKind(
            effectiveAri,
            'CHILD',
            initialChildren,
            childrenConn.pageInfo,
          )
        : Promise.resolve({
            nodes: initialChildren,
            truncated: false,
            durationMs: 0,
            errorCode: undefined as ErrorCode | undefined,
          }),
    ]);

    const workItem = normalizeJiraNodeToWorkItem(
      {
        id: effectiveAri,
        key: resolvedKey,
        summary: jiraIssue?.fields.summary ?? twgNode?.summary ?? resolvedKey,
        status: jiraIssue?.fields.status?.name
          ? { name: jiraIssue.fields.status.name }
          : twgNode?.status,
        priority: jiraIssue?.fields.priority?.name ?? twgNode?.priority,
        assignee: jiraIssue?.fields.assignee ?? twgNode?.assignee,
        updatedAt: jiraIssue?.fields.updated ?? twgNode?.createdAt,
        dueDate: jiraIssue?.fields.duedate ?? twgNode?.dueDate ?? null,
        projectKey: jiraIssue?.fields.project?.key ?? twgNode?.projectKey ?? null,
        projectName: jiraIssue?.fields.project?.name ?? twgNode?.projectName ?? null,
        webUrl:
          twgNode?.webUrl ??
          (this.ctx.siteUrl ? `${this.ctx.siteUrl}/browse/${resolvedKey}` : undefined),
      },
      {
        sourceType: twgNode?.id ? 'teamwork_graph' : 'jira_read_api',
        displayPrefix: twgNode?.id ? 'Teamwork Graph' : 'Jira Read API',
        relationshipType: 'ASSIGNED_WORK',
      },
    )!;

    const relatedItems: AssignedWorkItem[] = [];
    const seenRelatedIds = new Set<string>([effectiveAri]);
    const relationships: WorkItemRelationship[] = [];

    const addRelatedNode = (
      node: TwgJiraWorkItemNode,
      relationshipKind: RelationshipKind,
      sourceType: 'teamwork_graph' | 'jira_read_api',
    ) => {
      const targetId = node.id?.trim();
      if (!targetId) return;
      const displayPrefix =
        relationshipKind === 'PARENT'
          ? 'Parent'
          : relationshipKind === 'CHILD'
            ? 'Child'
            : relationshipKind === 'BLOCKS'
              ? 'Downstream'
              : 'Blocker';
      const item = normalizeJiraNodeToWorkItem(node, {
        sourceType,
        displayPrefix,
        relationshipType: relationshipKind,
      });
      if (item && !seenRelatedIds.has(targetId)) {
        seenRelatedIds.add(targetId);
        relatedItems.push(item);
      }

      const fromId = relationshipKind === 'PARENT' ? targetId : effectiveAri;
      const toId = relationshipKind === 'PARENT' ? effectiveAri : targetId;
      const duplicate = relationships.some(
        (r) => r.fromId === fromId && r.toId === toId && r.kind === relationshipKind,
      );
      if (!duplicate) {
        const displayId = node.key ?? targetId;
        const sourceId =
          relationshipKind === 'PARENT'
            ? `rel-parent-${displayId}`
            : relationshipKind === 'CHILD'
              ? `rel-child-${effectiveAri}-${displayId}`
              : relationshipKind === 'BLOCKS'
                ? `rel-blocks-${effectiveAri}-${displayId}`
                : `rel-blocked-${effectiveAri}-${displayId}`;
        const displayTitle =
          relationshipKind === 'PARENT'
            ? `PARENT ${displayId} -> ${resolvedKey}`
            : relationshipKind === 'CHILD'
              ? `CHILD ${resolvedKey} -> ${displayId}`
              : relationshipKind === 'BLOCKS'
                ? `BLOCKS ${resolvedKey} -> ${displayId}`
                : `BLOCKED_BY ${resolvedKey} -> ${displayId}`;
        relationships.push({
          fromId,
          toId,
          kind: relationshipKind,
          evidence: {
            sourceType,
            sourceId,
            displayTitle,
            sourceUrl: safeExternalUrl(node.webUrl),
            relationshipType: relationshipKind,
          },
        });
      }
    };

    for (const parentNode of extraParents.nodes) {
      addRelatedNode(parentNode, 'PARENT', 'teamwork_graph');
    }
    for (const blockerNode of extraBlockers.nodes) {
      addRelatedNode(blockerNode, 'BLOCKED_BY', 'teamwork_graph');
    }
    for (const downstreamNode of extraBlocks.nodes) {
      addRelatedNode(downstreamNode, 'BLOCKS', 'teamwork_graph');
    }
    for (const childNode of extraChildren.nodes) {
      addRelatedNode(childNode, 'CHILD', 'teamwork_graph');
    }

    const hasRelationForKey = (kind: RelationshipKind, key: string) =>
      relationships.some((r) => {
        if (r.kind !== kind) return false;
        const peerId = r.kind === 'PARENT' ? r.fromId : r.toId;
        return relatedItems.find((item) => item.id === peerId)?.key === key;
      });

    // Jira Read API enrichment when Teamwork Graph links were empty or unavailable
    const restCloud = cloudId ?? 'cloud-site';
    if (jiraIssue?.fields.parent && !relationships.some((r) => r.kind === 'PARENT')) {
      const p = jiraIssue.fields.parent;
      addRelatedNode(
        {
          id: `ari:cloud:jira:${restCloud}:issue/${p.id}`,
          key: p.key,
          summary: p.fields?.summary ?? p.key,
          status: p.fields?.status?.name ? { name: p.fields.status.name } : null,
          priority: p.fields?.priority?.name ?? null,
          webUrl: this.ctx.siteUrl ? `${this.ctx.siteUrl}/browse/${p.key}` : undefined,
        },
        'PARENT',
        'jira_read_api',
      );
    }

    for (const subtask of jiraIssue?.fields.subtasks ?? []) {
      if (!hasRelationForKey('CHILD', subtask.key)) {
        addRelatedNode(
          {
            id: `ari:cloud:jira:${restCloud}:issue/${subtask.id}`,
            key: subtask.key,
            summary: subtask.fields?.summary ?? subtask.key,
            status: subtask.fields?.status?.name ? { name: subtask.fields.status.name } : null,
            priority: subtask.fields?.priority?.name ?? null,
            webUrl: this.ctx.siteUrl ? `${this.ctx.siteUrl}/browse/${subtask.key}` : undefined,
          },
          'CHILD',
          'jira_read_api',
        );
      }
    }

    for (const link of jiraIssue?.fields.issuelinks ?? []) {
      const inward = (link.type?.inward ?? '').toLowerCase();
      if (inward.includes('blocked by') && link.inwardIssue) {
        const issue = link.inwardIssue;
        if (!hasRelationForKey('BLOCKED_BY', issue.key)) {
          addRelatedNode(
            {
              id: `ari:cloud:jira:${restCloud}:issue/${issue.id}`,
              key: issue.key,
              summary: issue.fields?.summary ?? issue.key,
              status: issue.fields?.status?.name ? { name: issue.fields.status.name } : null,
              priority: issue.fields?.priority?.name ?? null,
              webUrl: this.ctx.siteUrl ? `${this.ctx.siteUrl}/browse/${issue.key}` : undefined,
            },
            'BLOCKED_BY',
            'jira_read_api',
          );
        }
      }

      const outward = (link.type?.outward ?? '').toLowerCase();
      if (outward.includes('blocks') && link.outwardIssue) {
        const issue = link.outwardIssue;
        if (!hasRelationForKey('BLOCKS', issue.key)) {
          addRelatedNode(
            {
              id: `ari:cloud:jira:${restCloud}:issue/${issue.id}`,
              key: issue.key,
              summary: issue.fields?.summary ?? issue.key,
              status: issue.fields?.status?.name ? { name: issue.fields.status.name } : null,
              priority: issue.fields?.priority?.name ?? null,
              webUrl: this.ctx.siteUrl ? `${this.ctx.siteUrl}/browse/${issue.key}` : undefined,
            },
            'BLOCKS',
            'jira_read_api',
          );
        }
      }
    }

    const artifacts = normalizeDevelopmentArtifacts(artifactsPaged.nodes, {
      sourceType: 'teamwork_graph',
    });

    const uncertaintyNotes: string[] = [];
    if (!twgHierarchy.ok) {
      uncertaintyNotes.push(
        twgHierarchy.errorMessage ??
          'Teamwork Graph hierarchy query did not succeed; verified Jira read links used where available.',
      );
    }
    if (!twgDownstreamHierarchy.ok) {
      uncertaintyNotes.push(
        twgDownstreamHierarchy.errorMessage ??
          'Teamwork Graph downstream hierarchy query (BLOCKS/CHILD) was unavailable; verified Jira read links and subtasks used where available.',
      );
    }
    if (
      extraParents.truncated ||
      extraBlockers.truncated ||
      extraBlocks.truncated ||
      extraChildren.truncated
    ) {
      uncertaintyNotes.push(
        'Hierarchy results were truncated due to partial Teamwork Graph pagination.',
      );
    }
    if (artifactsPaged.outcome === 'permission_denied') {
      uncertaintyNotes.push(
        'Development artifact scopes returned unavailable or ungranted for the current user.',
      );
    } else if (artifactsPaged.outcome === 'partial') {
      uncertaintyNotes.push(
        artifactsPaged.errorMessage ??
          'Development artifact list may be incomplete due to partial pagination failure.',
      );
    } else if (artifactsPaged.outcome === 'temporary_failure') {
      uncertaintyNotes.push(
        artifactsPaged.errorMessage ?? 'Development artifact lookup encountered a temporary error.',
      );
    }

    const upstreamCount = extraParents.nodes.length + extraBlockers.nodes.length;
    const downstreamCount = extraBlocks.nodes.length + extraChildren.nodes.length;
    const hierarchyOutcome: GraphQueryOutcome = !twgHierarchy.ok
      ? twgHierarchy.errorCode === 'PERMISSION_DENIED'
        ? 'permission_denied'
        : 'temporary_failure'
      : extraParents.truncated || extraBlockers.truncated
        ? 'partial'
        : upstreamCount > 0 ||
            relationships.some((r) => r.kind === 'PARENT' || r.kind === 'BLOCKED_BY')
          ? 'success'
          : 'empty';

    const downstreamOutcome: GraphQueryOutcome = !twgDownstreamHierarchy.ok
      ? twgDownstreamHierarchy.errorCode === 'PERMISSION_DENIED'
        ? 'permission_denied'
        : 'temporary_failure'
      : extraBlocks.truncated || extraChildren.truncated
        ? 'partial'
        : downstreamCount > 0 ||
            relationships.some((r) => r.kind === 'BLOCKS' || r.kind === 'CHILD')
          ? 'success'
          : 'empty';

    const traces: GraphQueryTrace[] = [
      {
        queryName: 'jiraWorkItem',
        mode: 'live',
        durationMs: twgItem.durationMs,
        resultCount: twgNode?.id ? 1 : 0,
        outcome: twgItem.ok
          ? twgNode?.id
            ? 'success'
            : 'empty'
          : twgItem.errorCode === 'PERMISSION_DENIED'
            ? 'permission_denied'
            : 'temporary_failure',
        errorCode: twgItem.errorCode,
      },
      {
        queryName: 'jiraWorkItemHierarchy',
        mode: 'live',
        durationMs: twgHierarchy.durationMs + extraParents.durationMs + extraBlockers.durationMs,
        resultCount: upstreamCount,
        outcome: hierarchyOutcome,
        errorCode: twgHierarchy.errorCode ?? extraParents.errorCode ?? extraBlockers.errorCode,
      },
      {
        queryName: 'jiraWorkItemDownstreamHierarchy',
        mode: 'live',
        durationMs:
          twgDownstreamHierarchy.durationMs + extraBlocks.durationMs + extraChildren.durationMs,
        resultCount: downstreamCount,
        outcome: downstreamOutcome,
        errorCode:
          twgDownstreamHierarchy.errorCode ?? extraBlocks.errorCode ?? extraChildren.errorCode,
      },
      {
        queryName: 'jiraWorkItemDevelopmentArtifacts',
        mode: 'live',
        durationMs: artifactsPaged.durationMs,
        resultCount: artifacts.length,
        outcome: artifactsPaged.outcome,
        errorCode: artifactsPaged.errorCode,
      },
    ];

    return WorkItemContextSchema.parse({
      workItem,
      relatedItems,
      relationships,
      artifacts,
      traces,
      uncertaintyNotes,
    });
  }

  async buildHandoffBrief(workItemId: string): Promise<HandoffBrief> {
    const context = await this.getWorkItemContext(workItemId);
    return buildBriefFromNormalizedContext(context, 'live', new Date().toISOString());
  }
}
