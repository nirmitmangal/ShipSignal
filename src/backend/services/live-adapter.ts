import api, { route } from '@forge/api';
import { TEAMWORK_GRAPH_QUERIES } from '../../shared/graph/queries';
import {
  AdapterContext,
  AssignedWorkItemsResponse,
  AssignedWorkItemsResponseSchema,
  GraphQueryTrace,
  HandoffBrief,
  RecentWorkContextResponse,
  RecentWorkContextResponseSchema,
  ShipSignalAdapter,
  WorkItemContext,
  WorkItemContextSchema,
} from '../../shared/schemas';
import {
  buildBriefFromNormalizedContext,
  normalizeAssignedItems,
  normalizeRecentWork,
  normalizeWorkItemContext,
  RawTwgBundle,
} from './twg-normalizer';

interface TwgJson {
  data?: Record<string, unknown> | null;
  errors?: Array<{ message?: string }>;
}

interface JiraIssueRest {
  id: string;
  key: string;
  fields: {
    summary: string;
    status?: { name?: string; statusCategory?: { key?: string } };
    priority?: { name?: string };
    assignee?: { displayName?: string } | null;
    updated?: string;
    parent?: {
      id: string;
      key: string;
      fields?: {
        summary?: string;
        status?: { name?: string };
        priority?: { name?: string };
      };
    };
    issuelinks?: Array<{
      type?: { inward?: string };
      inwardIssue?: {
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

async function execTwg(
  queryName: keyof typeof TEAMWORK_GRAPH_QUERIES,
  variables: Record<string, unknown>,
): Promise<{ ok: boolean; data: Record<string, unknown> | null; trace: GraphQueryTrace }> {
  const started = Date.now();
  const descriptor = TEAMWORK_GRAPH_QUERIES[queryName];
  try {
    const res = await api.asUser().requestTeamworkGraph(descriptor.graphql, variables);
    const durationMs = Date.now() - started;

    if (res.status === 401 || res.status === 403) {
      return {
        ok: false,
        data: null,
        trace: {
          queryName: descriptor.name,
          mode: 'live',
          durationMs,
          resultCount: 0,
          outcome: 'permission_denied',
          errorCode: 'PERMISSION_DENIED',
        },
      };
    }

    if (!res.ok) {
      return {
        ok: false,
        data: null,
        trace: {
          queryName: descriptor.name,
          mode: 'live',
          durationMs,
          resultCount: 0,
          outcome: 'temporary_failure',
          errorCode: 'TEMPORARY_GRAPH_FAILURE',
        },
      };
    }

    const body = (await res.json()) as TwgJson;
    if (body.errors && body.errors.length > 0 && !body.data) {
      return {
        ok: false,
        data: null,
        trace: {
          queryName: descriptor.name,
          mode: 'live',
          durationMs,
          resultCount: 0,
          outcome: 'temporary_failure',
          errorCode: 'TEMPORARY_GRAPH_FAILURE',
        },
      };
    }

    return {
      ok: true,
      data: body.data ?? null,
      trace: {
        queryName: descriptor.name,
        mode: 'live',
        durationMs,
        resultCount: 1,
        outcome: 'success',
      },
    };
  } catch {
    return {
      ok: false,
      data: null,
      trace: {
        queryName: descriptor.name,
        mode: 'live',
        durationMs: Date.now() - started,
        resultCount: 0,
        outcome: 'temporary_failure',
        errorCode: 'TEMPORARY_GRAPH_FAILURE',
      },
    };
  }
}

async function fetchJiraIssueReadOnly(issueKeyOrId: string): Promise<JiraIssueRest | null> {
  try {
    const res = await api
      .asUser()
      .requestJira(
        route`/rest/api/3/issue/${issueKeyOrId}?fields=summary,status,priority,assignee,updated,parent,issuelinks`,
      );
    if (!res.ok) return null;
    return (await res.json()) as JiraIssueRest;
  } catch {
    return null;
  }
}

export class LiveAdapter implements ShipSignalAdapter {
  constructor(private readonly ctx: AdapterContext) {}

  async getAssignedWorkItems(): Promise<AssignedWorkItemsResponse> {
    const userAri = this.ctx.accountId ? `ari:cloud:identity::user/${this.ctx.accountId}` : '';
    const traces: GraphQueryTrace[] = [];

    if (userAri) {
      const twg = await execTwg('atlassianUserAssignedJiraWorkItems', {
        userId: userAri,
        first: 20,
      });
      const edges =
        (
          twg.data?.atlassianUserAssignedJiraWorkItems as
            RawTwgBundle['assignedWorkGraphQL']['atlassianUserAssignedJiraWorkItems'] | undefined
        )?.edges ?? [];
      traces.push({
        ...twg.trace,
        resultCount: edges.length,
        outcome: twg.ok ? (edges.length > 0 ? 'success' : 'empty') : twg.trace.outcome,
      });

      if (twg.ok && edges.length > 0) {
        return normalizeAssignedItems(
          {
            generatedAt: new Date().toISOString(),
            assignedWorkGraphQL: { atlassianUserAssignedJiraWorkItems: { edges } },
            assignedTraces: traces,
            recentWorkGraphQL: {},
            recentTraces: [],
            contextsByKey: {},
          },
          'live',
        );
      }
    }

    // Read-only Jira JQL fallback (zero mutations)
    const started = Date.now();
    try {
      const jqlRes = await api
        .asUser()
        .requestJira(
          route`/rest/api/3/search/jql?jql=${'assignee = currentUser() ORDER BY updated DESC'}&maxResults=20&fields=summary,status,priority,assignee,updated`,
        );
      if (!jqlRes.ok) {
        return AssignedWorkItemsResponseSchema.parse({
          mode: 'live',
          items: [],
          traces: [
            ...traces,
            {
              queryName: 'jiraSearchJql',
              mode: 'live',
              durationMs: Date.now() - started,
              resultCount: 0,
              outcome: jqlRes.status === 403 ? 'permission_denied' : 'temporary_failure',
              errorCode: jqlRes.status === 403 ? 'PERMISSION_DENIED' : 'TEMPORARY_GRAPH_FAILURE',
            },
          ],
          error: {
            code: jqlRes.status === 403 ? 'PERMISSION_DENIED' : 'TEMPORARY_GRAPH_FAILURE',
            message: `Unable to read assigned Jira work items (HTTP ${jqlRes.status}).`,
            retryable: jqlRes.status !== 403,
            requestId: this.ctx.requestId ?? 'live-assigned-jql',
          },
        });
      }

      const payload = (await jqlRes.json()) as { issues?: JiraIssueRest[] };
      const issues = payload.issues ?? [];
      const cloudId = this.ctx.cloudId ?? 'cloud-site';

      return AssignedWorkItemsResponseSchema.parse({
        mode: 'live',
        items: issues.map((issue) => ({
          id: `ari:cloud:jira:${cloudId}:issue/${issue.id}`,
          key: issue.key,
          summary: issue.fields.summary,
          status: issue.fields.status?.name ?? null,
          priority: issue.fields.priority?.name ?? null,
          assignee: issue.fields.assignee?.displayName
            ? { displayName: issue.fields.assignee.displayName }
            : null,
          updatedAt: issue.fields.updated ?? null,
          source: {
            sourceType: 'jira_read_api',
            sourceId: issue.key,
            displayTitle: `Jira Read API · ${issue.key}`,
            sourceUrl: this.ctx.siteUrl ? `${this.ctx.siteUrl}/browse/${issue.key}` : undefined,
            capturedAt: issue.fields.updated,
          },
        })),
        traces: [
          ...traces,
          {
            queryName: 'jiraSearchJql',
            mode: 'live',
            durationMs: Date.now() - started,
            resultCount: issues.length,
            outcome: issues.length > 0 ? 'success' : 'empty',
          },
        ],
      });
    } catch {
      return AssignedWorkItemsResponseSchema.parse({
        mode: 'live',
        items: [],
        traces,
        error: {
          code: 'TEMPORARY_GRAPH_FAILURE',
          message: 'Live assigned Jira work lookup failed.',
          retryable: true,
          requestId: this.ctx.requestId ?? 'live-assigned-err',
        },
      });
    }
  }

  async getRecentWorkContext(): Promise<RecentWorkContextResponse> {
    const userAri = this.ctx.accountId ? `ari:cloud:identity::user/${this.ctx.accountId}` : '';
    if (!userAri) {
      return RecentWorkContextResponseSchema.parse({
        mode: 'live',
        items: [],
        traces: [
          {
            queryName: 'atlassianUserRecentlyViewed',
            mode: 'live',
            durationMs: 0,
            resultCount: 0,
            outcome: 'permission_denied',
            errorCode: 'PERMISSION_DENIED',
          },
        ],
      });
    }

    const twg = await execTwg('atlassianUserRecentlyViewed', {
      userId: userAri,
      since: 'P7D',
      first: 10,
    });
    const edges =
      (
        twg.data?.atlassianUserRecentlyViewed as
          RawTwgBundle['recentWorkGraphQL']['atlassianUserRecentlyViewed'] | undefined
      )?.edges ?? [];

    return normalizeRecentWork(
      {
        generatedAt: new Date().toISOString(),
        assignedWorkGraphQL: {},
        assignedTraces: [],
        recentWorkGraphQL: { atlassianUserRecentlyViewed: { edges } },
        recentTraces: [
          {
            ...twg.trace,
            resultCount: edges.length,
            outcome: twg.ok ? (edges.length > 0 ? 'success' : 'empty') : twg.trace.outcome,
          },
        ],
        contextsByKey: {},
      },
      'live',
    );
  }

  async getWorkItemContext(workItemId: string): Promise<WorkItemContext> {
    const cleanKey = workItemId.startsWith('ari:cloud:jira:')
      ? (workItemId.split('/').pop() ?? workItemId)
      : workItemId;
    const jiraIssue = await fetchJiraIssueReadOnly(cleanKey);
    const cloudId = this.ctx.cloudId ?? 'cloud-site';
    const workItemAri = workItemId.startsWith('ari:cloud:jira:')
      ? workItemId
      : jiraIssue
        ? `ari:cloud:jira:${cloudId}:issue/${jiraIssue.id}`
        : '';

    if (!workItemAri && !jiraIssue) {
      return WorkItemContextSchema.parse({
        workItem: {
          id: workItemId,
          key: workItemId,
          summary: `Work item "${workItemId}" not accessible`,
          status: null,
          priority: null,
          assignee: null,
          source: {
            sourceType: 'jira_read_api',
            sourceId: workItemId,
            displayTitle: `Unreadable Target ${workItemId}`,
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
            outcome: 'empty',
            errorCode: 'NOT_FOUND',
          },
        ],
        uncertaintyNotes: ['Work item was not found or user lacks Jira/Graph read permission.'],
      });
    }

    const [twgItem, twgBlocked, twgPrs] = await Promise.all([
      execTwg('jiraWorkItem', { id: workItemAri }),
      execTwg('jiraWorkItemBlockedBy', { id: workItemAri, first: 20 }),
      execTwg('jiraWorkItemLinkedExternalPullRequests', { id: workItemAri, first: 20 }),
    ]);

    const twgNode = twgItem.data?.jiraWorkItem as
      | { id?: string; key?: string; summary?: string; status?: { name?: string }; webUrl?: string }
      | undefined;

    if (!jiraIssue && !twgNode?.id) {
      return WorkItemContextSchema.parse({
        workItem: {
          id: workItemAri,
          key: cleanKey,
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
        traces: [twgItem.trace, twgBlocked.trace, twgPrs.trace],
        uncertaintyNotes: ['Both Jira Read API and Teamwork Graph returned empty for this ARI.'],
      });
    }

    const resolvedKey = jiraIssue?.key ?? twgNode?.key ?? cleanKey;
    const blockedEdges =
      (
        twgBlocked.data?.jiraWorkItemBlockedBy as
          | {
              edges?: Array<{
                node?: {
                  id: string;
                  key?: string;
                  summary?: string;
                  status?: { name?: string };
                  webUrl?: string;
                };
              }>;
            }
          | undefined
      )?.edges ?? [];

    const blockedBy: RawTwgBundle['contextsByKey'][string]['blockedBy'] = blockedEdges
      .filter((e) => Boolean(e.node?.id))
      .map((e) => ({
        fromId: workItemAri,
        toItem: {
          id: e.node!.id,
          key: e.node!.key,
          summary: e.node!.summary ?? e.node!.key ?? e.node!.id,
          status: e.node!.status?.name,
          webUrl: e.node!.webUrl,
        },
        relationshipSource: 'teamwork_graph' as const,
      }));

    for (const link of jiraIssue?.fields.issuelinks ?? []) {
      const inward = (link.type?.inward ?? '').toLowerCase();
      if (inward.includes('blocked by') && link.inwardIssue) {
        const key = link.inwardIssue.key;
        if (!blockedBy.some((b) => b.toItem.key === key)) {
          blockedBy.push({
            fromId: workItemAri,
            toItem: {
              id: `ari:cloud:jira:${cloudId}:issue/${link.inwardIssue.id}`,
              key,
              summary: link.inwardIssue.fields?.summary ?? key,
              status: link.inwardIssue.fields?.status?.name,
              priority: link.inwardIssue.fields?.priority?.name,
              webUrl: this.ctx.siteUrl ? `${this.ctx.siteUrl}/browse/${key}` : undefined,
            },
            relationshipSource: 'jira_read_api',
          });
        }
      }
    }

    const prEdges =
      (
        twgPrs.data?.jiraWorkItemLinkedExternalPullRequests as
          { edges?: Array<{ node?: { id: string; title?: string; url?: string } }> } | undefined
      )?.edges ?? [];

    const uncertaintyNotes: string[] = [];
    if (!twgBlocked.ok) {
      uncertaintyNotes.push(
        'Teamwork Graph BLOCKED_BY preview query did not succeed; Jira read-only issuelinks used.',
      );
    }
    if (!twgPrs.ok) {
      uncertaintyNotes.push(
        'External PR scope (read:graph:pull-request:external) returned unavailable or ungranted.',
      );
    }

    const bundle: RawTwgBundle = {
      generatedAt: new Date().toISOString(),
      assignedWorkGraphQL: {},
      assignedTraces: [],
      recentWorkGraphQL: {},
      recentTraces: [],
      contextsByKey: {
        [resolvedKey]: {
          workItem: {
            id: workItemAri,
            key: resolvedKey,
            summary: jiraIssue?.fields.summary ?? twgNode?.summary ?? resolvedKey,
            status: jiraIssue?.fields.status?.name ?? twgNode?.status?.name,
            priority: jiraIssue?.fields.priority?.name,
            assigneeName: jiraIssue?.fields.assignee?.displayName ?? null,
            updatedAt: jiraIssue?.fields.updated,
            webUrl:
              twgNode?.webUrl ??
              (this.ctx.siteUrl ? `${this.ctx.siteUrl}/browse/${resolvedKey}` : undefined),
          },
          parent: jiraIssue?.fields.parent
            ? {
                id: `ari:cloud:jira:${cloudId}:issue/${jiraIssue.fields.parent.id}`,
                key: jiraIssue.fields.parent.key,
                summary: jiraIssue.fields.parent.fields?.summary ?? jiraIssue.fields.parent.key,
                status: jiraIssue.fields.parent.fields?.status?.name,
                priority: jiraIssue.fields.parent.fields?.priority?.name,
                webUrl: this.ctx.siteUrl
                  ? `${this.ctx.siteUrl}/browse/${jiraIssue.fields.parent.key}`
                  : undefined,
                relationshipSource: 'jira_read_api',
              }
            : null,
          blockedBy,
          pullRequests: prEdges
            .filter((e) => Boolean(e.node?.id))
            .map((e) => ({
              id: e.node!.id,
              title: e.node!.title ?? 'Linked Pull Request',
              url: e.node!.url,
            })),
          commits: [],
          traces: [
            { ...twgItem.trace, resultCount: twgNode ? 1 : 0 },
            { ...twgBlocked.trace, resultCount: blockedBy.length },
            { ...twgPrs.trace, resultCount: prEdges.length },
          ],
          uncertaintyNotes,
        },
      },
    };

    const normalized = normalizeWorkItemContext(bundle, resolvedKey, 'live');
    if (!normalized) {
      throw new Error(`Failed to normalize live context for ${resolvedKey}`);
    }
    return normalized;
  }

  async buildHandoffBrief(workItemId: string): Promise<HandoffBrief> {
    const context = await this.getWorkItemContext(workItemId);
    return buildBriefFromNormalizedContext(context, 'live', new Date().toISOString());
  }
}
