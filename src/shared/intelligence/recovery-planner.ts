import type { AssignedWorkItem, WorkItemContext } from '../schemas';
import { assessConfidence } from './confidence';
import { getStableItemId, traverseDependencies } from './dependency-engine';
import {
  deriveProvenanceSummary,
  filterValidEvidenceIds,
  makeEvidenceId,
} from './evidence-validator';
import type {
  DependencyGraph,
  EvidenceRegistry,
  ItemRiskAssessment,
  RecoveryAction,
  RecoveryActionCategory,
  RecoveryPlan,
  RecoveryPriority,
} from './types';

const PRIORITY_ORDER: Record<RecoveryPriority, number> = {
  P0: 0,
  P1: 1,
  P2: 2,
};

const CATEGORY_ORDER: Record<RecoveryActionCategory, number> = {
  RESOLVE_CENTRAL_BLOCKER: 0,
  REVIEW_BLOCKING_PR: 1,
  REASSIGN_UNOWNED_BLOCKER: 2,
  REQUEST_MISSING_DECISION: 3,
  RECHECK_DOWNSTREAM_WORK: 4,
};

const EXPLICIT_PR_REVIEW_STATE_RE =
  /^(waiting for review|needs review|in review|changes requested)$/i;

function itemLabel(item: AssignedWorkItem): string {
  return item.key ?? item.id ?? item.source.sourceId;
}

export interface BuildRecoveryPlanInput {
  targetIdOrKey: string;
  context?: WorkItemContext;
  graph: DependencyGraph;
  riskAssessment?: ItemRiskAssessment;
  registry: EvidenceRegistry;
  referenceNowIso: string;
}

/**
 * Generates deterministic, strictly read-only recovery actions grounded
 * in verified dependency, ownership, PR review-state, and coverage signals.
 */
export function buildRecoveryPlan(input: BuildRecoveryPlanInput): RecoveryPlan {
  const { targetIdOrKey, context, graph, riskAssessment, registry, referenceNowIso } = input;
  const traversal = traverseDependencies(graph, targetIdOrKey, {}, registry);
  const rootId = traversal.rootId;
  const targetItem = traversal.rootItem ?? context?.workItem ?? null;

  const baseConfidence =
    riskAssessment?.confidence ??
    assessConfidence({
      contextLoaded: Boolean(context ?? targetItem),
      traces: context?.traces,
      traversalTruncated: traversal.truncated,
      uncertaintyNotes: context?.uncertaintyNotes,
      hasConfirmedRelationships:
        traversal.upstreamBlockers.length > 0 || traversal.downstreamImpacted.length > 0,
    });

  const actionsMap = new Map<string, Omit<RecoveryAction, 'rank'>>();

  const upsertAction = (action: Omit<RecoveryAction, 'rank'>) => {
    if (!actionsMap.has(action.id)) {
      actionsMap.set(action.id, action);
    }
  };

  // 1. RESOLVE_CENTRAL_BLOCKER
  const activeUpstream = traversal.upstreamBlockers
    .map((u) => u.item)
    .filter((b) => (b.status ?? '').trim().toLowerCase() !== 'done');

  if (traversal.downstreamImpacted.length >= 2 && targetItem) {
    const evIds = filterValidEvidenceIds(
      [
        makeEvidenceId(targetItem.source),
        ...traversal.downstreamImpacted.flatMap((d) => [
          makeEvidenceId(d.item.source),
          ...d.edgeEvidenceIds,
        ]),
      ],
      registry,
    );
    upsertAction({
      id: `rec-RESOLVE_CENTRAL_BLOCKER-${itemLabel(targetItem)}`,
      priority: 'P0',
      category: 'RESOLVE_CENTRAL_BLOCKER',
      action: `Prioritize resolving ${itemLabel(targetItem)} ("${targetItem.summary}") to unblock ${traversal.downstreamImpacted.length} downstream items.`,
      reason: `${itemLabel(targetItem)} sits upstream of ${traversal.downstreamImpacted.length} reachable dependent work item(s).`,
      affectedItemIds: [rootId, ...traversal.downstreamImpacted.map((d) => d.itemId)],
      evidenceIds: evIds,
      confidence: baseConfidence,
      assumptions: ['Read-only recommendation; no Jira status mutation performed.'],
      readOnly: true,
    });
  } else if (activeUpstream.length > 0) {
    const centralFirst = [...activeUpstream].sort((a, b) => {
      const aDown = (graph.downstreamByBlocker[getStableItemId(a)] ?? []).length;
      const bDown = (graph.downstreamByBlocker[getStableItemId(b)] ?? []).length;
      if (bDown !== aDown) return bDown - aDown;
      return getStableItemId(a).localeCompare(getStableItemId(b));
    });
    const topBlocker = centralFirst[0];
    const topBlockerId = getStableItemId(topBlocker);
    const topDownstreamCount = (graph.downstreamByBlocker[topBlockerId] ?? []).length;
    const evIds = filterValidEvidenceIds(
      [
        ...(targetItem ? [makeEvidenceId(targetItem.source)] : []),
        makeEvidenceId(topBlocker.source),
        ...traversal.upstreamBlockers
          .filter((u) => u.itemId === topBlockerId)
          .flatMap((u) => u.edgeEvidenceIds),
      ],
      registry,
    );

    upsertAction({
      id: `rec-RESOLVE_CENTRAL_BLOCKER-${itemLabel(topBlocker)}`,
      priority: topDownstreamCount >= 2 || activeUpstream.length >= 2 ? 'P0' : 'P1',
      category: 'RESOLVE_CENTRAL_BLOCKER',
      action: `Resolve upstream blocker ${itemLabel(topBlocker)} before advancing ${targetItem ? itemLabel(targetItem) : rootId}.`,
      reason:
        topDownstreamCount >= 2
          ? `${itemLabel(topBlocker)} is a shared blocker affecting ${topDownstreamCount} downstream item(s).`
          : `${itemLabel(topBlocker)} is an active upstream blocker (${topBlocker.status ?? 'Status unknown'}).`,
      affectedItemIds: [rootId, topBlockerId],
      evidenceIds: evIds,
      confidence: baseConfidence,
      assumptions: ['Read-only recommendation; no Jira status mutation performed.'],
      readOnly: true,
    });
  }

  // 2. REVIEW_BLOCKING_PR (ONLY when explicit PR review state exists)
  const artifacts = context?.artifacts ?? graph.artifactsByItemId[rootId] ?? [];
  const waitingPrs = artifacts.filter(
    (a) =>
      a.type === 'pull_request' &&
      Boolean(a.state && EXPLICIT_PR_REVIEW_STATE_RE.test(a.state.trim())),
  );
  for (const pr of waitingPrs) {
    const evIds = filterValidEvidenceIds(
      [...(targetItem ? [makeEvidenceId(targetItem.source)] : []), makeEvidenceId(pr.source)],
      registry,
    );
    upsertAction({
      id: `rec-REVIEW_BLOCKING_PR-${pr.id}`,
      priority: traversal.downstreamImpacted.length > 0 ? 'P0' : 'P1',
      category: 'REVIEW_BLOCKING_PR',
      action: `Review pull request ${pr.id} ("${pr.title}") currently in state "${pr.state}".`,
      reason: `Pull request ${pr.id} explicitly reports review-waiting state "${pr.state}".`,
      affectedItemIds: [rootId],
      evidenceIds: evIds,
      confidence: baseConfidence,
      assumptions: [
        'PR review state is taken directly from normalized artifact metadata without inferring unrecorded review duration.',
      ],
      readOnly: true,
    });
  }

  // 3. REASSIGN_UNOWNED_BLOCKER (ONLY when assignee === null; NEVER when undefined)
  const unassignedBlockers = activeUpstream.filter((b) => b.assignee === null);
  for (const blocker of unassignedBlockers) {
    const blockerId = getStableItemId(blocker);
    const evIds = filterValidEvidenceIds(
      [
        makeEvidenceId(blocker.source),
        ...traversal.upstreamBlockers
          .filter((u) => u.itemId === blockerId)
          .flatMap((u) => u.edgeEvidenceIds),
      ],
      registry,
    );
    upsertAction({
      id: `rec-REASSIGN_UNOWNED_BLOCKER-${itemLabel(blocker)}`,
      priority: 'P1',
      category: 'REASSIGN_UNOWNED_BLOCKER',
      action: `Coordinate ownership assignment for unassigned blocker ${itemLabel(blocker)} ("${blocker.summary}").`,
      reason: `${itemLabel(blocker)} has assignee explicitly null while actively blocking downstream work.`,
      affectedItemIds: [rootId, blockerId],
      evidenceIds: evIds,
      confidence: baseConfidence,
      assumptions: ['Does not fabricate an assignee or perform any Jira write operation.'],
      readOnly: true,
    });
  }

  // 4. REQUEST_MISSING_DECISION (incomplete coverage, permission denied, or missing context)
  const hasIncompleteCoverage =
    baseConfidence.coverageStatus !== 'complete' ||
    (context?.uncertaintyNotes.length ?? 0) > 0 ||
    Boolean(
      riskAssessment?.signals.some(
        (s) =>
          s.ruleId === 'MISSING_DEPENDENCY_CONTEXT' || s.ruleId === 'INCOMPLETE_GRAPH_COVERAGE',
      ),
    );

  if (hasIncompleteCoverage && targetItem) {
    const evIds = filterValidEvidenceIds([makeEvidenceId(targetItem.source)], registry);
    upsertAction({
      id: `rec-REQUEST_MISSING_DECISION-${itemLabel(targetItem)}`,
      priority:
        baseConfidence.coverageStatus === 'permission_denied' ||
        baseConfidence.coverageStatus === 'failed'
          ? 'P1'
          : 'P2',
      category: 'REQUEST_MISSING_DECISION',
      action: `Confirm missing dependency context or scope access for ${itemLabel(targetItem)} before treating it as unblocked.`,
      reason:
        context?.uncertaintyNotes[0] ??
        `Coverage status is "${baseConfidence.coverageStatus}". Missing edges cannot be assumed healthy.`,
      affectedItemIds: [rootId],
      evidenceIds: evIds,
      confidence: baseConfidence,
      assumptions: ['Does not fabricate an organizational owner or decision-maker.'],
      readOnly: true,
    });
  }

  // 5. RECHECK_DOWNSTREAM_WORK (when downstream items or cycles exist)
  if (
    (traversal.downstreamImpacted.length > 0 || traversal.cyclesDetected.length > 0) &&
    targetItem
  ) {
    const evIds = filterValidEvidenceIds(
      [
        makeEvidenceId(targetItem.source),
        ...traversal.downstreamImpacted.flatMap((d) => d.edgeEvidenceIds),
        ...traversal.cyclesDetected.flatMap((c) => c.evidenceIds),
      ],
      registry,
    );
    upsertAction({
      id: `rec-RECHECK_DOWNSTREAM_WORK-${itemLabel(targetItem)}`,
      priority: 'P2',
      category: 'RECHECK_DOWNSTREAM_WORK',
      action:
        traversal.cyclesDetected.length > 0
          ? `Break dependency cycle involving ${itemLabel(targetItem)} and recheck linked items.`
          : `Recheck ${traversal.downstreamImpacted.length} downstream dependent item(s) once ${itemLabel(targetItem)} progresses.`,
      reason:
        traversal.cyclesDetected.length > 0
          ? `${traversal.cyclesDetected.length} circular dependency edge(s) were detected.`
          : `${traversal.downstreamImpacted.length} downstream item(s) depend on ${itemLabel(targetItem)}.`,
      affectedItemIds: [rootId, ...traversal.downstreamImpacted.map((d) => d.itemId)],
      evidenceIds: evIds,
      confidence: baseConfidence,
      assumptions: ['Read-only follow-up check; no Jira mutations performed.'],
      readOnly: true,
    });
  }

  const sortedActions = Array.from(actionsMap.values()).sort((a, b) => {
    if (PRIORITY_ORDER[a.priority] !== PRIORITY_ORDER[b.priority]) {
      return PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
    }
    if (b.affectedItemIds.length !== a.affectedItemIds.length) {
      return b.affectedItemIds.length - a.affectedItemIds.length;
    }
    if (CATEGORY_ORDER[a.category] !== CATEGORY_ORDER[b.category]) {
      return CATEGORY_ORDER[a.category] - CATEGORY_ORDER[b.category];
    }
    return a.id.localeCompare(b.id);
  });

  const actions: RecoveryAction[] = sortedActions.map((a, idx) => ({
    ...a,
    rank: idx + 1,
  }));

  const planEvidenceIds = filterValidEvidenceIds(
    actions.flatMap((a) => a.evidenceIds),
    registry,
  );

  return {
    targetId: rootId,
    generatedReferenceIso: referenceNowIso,
    readOnly: true,
    actions,
    evidenceIds: planEvidenceIds,
    confidence: baseConfidence,
    provenance: deriveProvenanceSummary(planEvidenceIds, registry),
  };
}
