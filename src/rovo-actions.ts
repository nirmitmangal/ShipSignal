import { getMockAssignedWorkList, getMockWorkItemMap } from './data/mock/fixtures';
import { REPLAY_TWG_BUNDLE } from './data/replay/fixtures';
import { fetchLiveAssignedWorkItems, fetchLiveWorkItemMap } from './forge-live-adapter';
import { DataMode, DataModeSchema, RovoActionInputSchema } from './shared/schemas';
import { normalizeAssignedWorkList, normalizeWorkItemMapSnapshot } from './shared/twg-normalizer';

interface RovoInvocationPayload {
  actionKey?: string;
  key?: string;
  payload?: Record<string, unknown>;
  issueKeyOrId?: string;
  dataMode?: string;
  context?: {
    accountId?: string;
    cloudId?: string;
    siteUrl?: string;
    moduleKey?: string;
  };
}

/**
 * Deterministic read-only handler backing all Rovo Agent actions (`actionVerb: GET`)
 * and `rovo:mcp` tools.
 */
export async function run(event: RovoInvocationPayload, runtimeContext?: RovoInvocationPayload['context']) {
  const ctx = event.context ?? runtimeContext ?? {};
  const actionKey = event.actionKey ?? event.key ?? ctx.moduleKey ?? 'build-handoff-brief';
  const rawInput = event.payload ?? {
    issueKeyOrId: event.issueKeyOrId,
    dataMode: event.dataMode,
  };

  const parsedInput = RovoActionInputSchema.safeParse(rawInput);
  if (!parsedInput.success) {
    return {
      error: 'INVALID_ACTION_INPUT',
      message: 'ShipSignal Rovo action received malformed parameters.',
    };
  }

  const parsedMode = DataModeSchema.safeParse(parsedInput.data.dataMode);
  const mode: DataMode = parsedMode.success
    ? parsedMode.data
    : ctx.cloudId
      ? 'live'
      : 'mock';

  if (actionKey === 'get-assigned-work-items') {
    if (mode === 'mock') return getMockAssignedWorkList();
    if (mode === 'replay') return normalizeAssignedWorkList(REPLAY_TWG_BUNDLE, 'replay');
    return fetchLiveAssignedWorkItems({
      accountId: ctx.accountId,
      cloudId: ctx.cloudId,
      siteUrl: ctx.siteUrl,
    });
  }

  const issueKeyOrId = parsedInput.data.issueKeyOrId;
  if (!issueKeyOrId) {
    return {
      error: 'MISSING_ISSUE_KEY',
      message: 'issueKeyOrId is required for dependency traversal and handoff brief generation.',
    };
  }

  const snapshot =
    mode === 'mock'
      ? getMockWorkItemMap(issueKeyOrId)
      : mode === 'replay'
        ? normalizeWorkItemMapSnapshot(REPLAY_TWG_BUNDLE, issueKeyOrId, 'replay')
        : await fetchLiveWorkItemMap(issueKeyOrId, {
            accountId: ctx.accountId,
            cloudId: ctx.cloudId,
            siteUrl: ctx.siteUrl,
          });

  if (!snapshot) {
    return {
      error: 'WORK_ITEM_NOT_FOUND',
      message: `No readable Jira work item found for "${issueKeyOrId}" in mode "${mode}".`,
    };
  }

  if (actionKey === 'map-work-item-dependencies') {
    return {
      dataMode: snapshot.dataMode,
      targetKey: snapshot.targetKey,
      workItems: snapshot.workItems,
      artifacts: snapshot.artifacts,
      edges: snapshot.edges,
      evidenceIndex: snapshot.evidenceIndex,
      scopeDiagnostics: snapshot.scopeDiagnostics,
    };
  }

  return {
    dataMode: snapshot.dataMode,
    targetKey: snapshot.targetKey,
    brief: snapshot.brief,
    evidenceIndex: snapshot.evidenceIndex,
    scopeDiagnostics: snapshot.scopeDiagnostics,
  };
}
