import type { AssignedWorkItem, WorkItemContext } from '../schemas';
import { assessConfidence } from './confidence';
import { buildDependencyGraph, getStableItemId, traverseDependencies } from './dependency-engine';
import {
  createEvidenceRegistry,
  deriveProvenanceSummary,
  filterValidEvidenceIds,
  makeEvidenceId,
  registerContextEvidence,
} from './evidence-validator';
import type {
  DependencyGraph,
  EvidenceRegistry,
  ItemRiskAssessment,
  RiskAssessmentConfig,
  RiskSeverity,
  RiskSignal,
} from './types';

export const DEFAULT_STALE_BLOCKER_THRESHOLD_DAYS = 5;
const MS_PER_DAY = 86_400_000;

const SEVERITY_ORDER: Record<RiskSeverity, number> = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
  unknown: 0,
};

const EXPLICIT_PR_REVIEW_STATE_RE =
  /^(waiting for review|needs review|in review|changes requested)$/i;

export function parseIsoTimestampMs(value: string | null | undefined): number | null {
  if (!value || typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  // Date-only YYYY-MM-DD is evaluated against end-of-day UTC so due-today tasks are not prematurely overdue
  const normalized = /^\d{4}-\d{2}-\d{2}$/.test(trimmed) ? `${trimmed}T23:59:59.999Z` : trimmed;
  const ms = Date.parse(normalized);
  return Number.isNaN(ms) ? null : ms;
}

function isDoneStatus(status: string | null | undefined): boolean {
  return (status ?? '').trim().toLowerCase() === 'done';
}

function itemLabel(item: AssignedWorkItem): string {
  return item.key ?? item.id ?? item.source.sourceId;
}

export interface EvaluateWorkItemRiskInput {
  context: WorkItemContext;
  graph?: DependencyGraph;
  registry?: EvidenceRegistry;
  config: RiskAssessmentConfig;
}

/**
 * Evaluates explainable, rule-based engineering risk signals for a normalized WorkItemContext.
 * Zero opaque numeric risk scores; missing data never implies low risk.
 */
export function evaluateWorkItemRisk(input: EvaluateWorkItemRiskInput): ItemRiskAssessment {
  const { context, config } = input;
  const registry = input.registry ?? createEvidenceRegistry();
  registerContextEvidence(context, registry);

  const graph = input.graph ?? buildDependencyGraph([context], registry);
  const rootId = getStableItemId(context.workItem);
  const traversal = traverseDependencies(
    graph,
    rootId,
    { maxDepth: config.maxDepth, maxNodes: config.maxNodes },
    registry,
  );

  const refMs = parseIsoTimestampMs(config.referenceNowIso);
  const staleThresholdDays =
    config.staleBlockerThresholdDays && config.staleBlockerThresholdDays > 0
      ? config.staleBlockerThresholdDays
      : DEFAULT_STALE_BLOCKER_THRESHOLD_DAYS;

  const missingMetadata: string[] = [];
  if (refMs === null) {
    missingMetadata.push('referenceNowIso');
  }

  const baseConfidence = assessConfidence({
    contextLoaded: true,
    traces: context.traces,
    traversalTruncated: traversal.truncated,
    uncertaintyNotes: context.uncertaintyNotes,
    hasConfirmedRelationships: context.relationships.some(
      (r) => r.kind === 'BLOCKED_BY' || r.kind === 'BLOCKS',
    ),
  });

  const signals: RiskSignal[] = [];
  const rootEvidenceId = makeEvidenceId(context.workItem.source);
  const allItemEvidenceIds = new Set<string>(
    filterValidEvidenceIds([rootEvidenceId, ...traversal.evidenceIds], registry),
  );

  const buildProvenance = (evIds: string[]) => deriveProvenanceSummary(evIds, registry);

  // 1. DIRECT_BLOCKED_BY (explicit BLOCKED_BY / BLOCKS upstream only; never PARENT/CHILD)
  const directBlockerIds = [...(graph.upstreamByBlocked[rootId] ?? [])];
  const directBlockerItems = directBlockerIds
    .map((id) => graph.nodesById[id])
    .filter((item): item is AssignedWorkItem => Boolean(item));

  if (directBlockerItems.length > 0) {
    const activeBlockers = directBlockerItems.filter((b) => !isDoneStatus(b.status));
    const evIds = filterValidEvidenceIds(
      [
        rootEvidenceId,
        ...directBlockerItems.map((b) => makeEvidenceId(b.source)),
        ...traversal.upstreamBlockers.filter((u) => u.hop === 1).flatMap((u) => u.edgeEvidenceIds),
      ],
      registry,
    );
    for (const id of evIds) allItemEvidenceIds.add(id);

    const severity: RiskSeverity =
      activeBlockers.length >= 2 ? 'critical' : activeBlockers.length === 1 ? 'high' : 'low';

    signals.push({
      ruleId: 'DIRECT_BLOCKED_BY',
      title:
        activeBlockers.length > 0
          ? `Blocked by ${activeBlockers.length} active upstream work item${activeBlockers.length === 1 ? '' : 's'}`
          : 'Direct blockers are marked Done',
      severity,
      availability: 'available',
      explanation:
        activeBlockers.length > 0
          ? `${itemLabel(context.workItem)} is directly blocked by ${activeBlockers
              .map((b) => `${itemLabel(b)} (${b.status ?? 'Status unknown'})`)
              .join(', ')}.`
          : `${itemLabel(context.workItem)} has ${directBlockerItems.length} upstream blocker link(s), all currently marked Done.`,
      detectionRule:
        'Explicit BLOCKED_BY / BLOCKS dependency edges targeting the selected work item (excluding PARENT/CHILD hierarchy).',
      affectedItemIds: [rootId, ...directBlockerIds],
      evidenceIds: evIds,
      confidence: baseConfidence,
      provenance: buildProvenance(evIds),
    });
  }

  // 2. DOWNSTREAM_BLAST_RADIUS (reachable downstream via BLOCKS / BLOCKED_BY only)
  if (traversal.downstreamImpacted.length > 0) {
    const downstreamIds = traversal.downstreamImpacted.map((d) => d.itemId);
    const evIds = filterValidEvidenceIds(
      [
        rootEvidenceId,
        ...traversal.downstreamImpacted.flatMap((d) => [
          makeEvidenceId(d.item.source),
          ...d.edgeEvidenceIds,
        ]),
      ],
      registry,
    );
    for (const id of evIds) allItemEvidenceIds.add(id);

    const count = traversal.downstreamImpacted.length;
    const severity: RiskSeverity = count >= 3 ? 'critical' : count === 2 ? 'high' : 'medium';

    signals.push({
      ruleId: 'DOWNSTREAM_BLAST_RADIUS',
      title: `Impacts ${count} downstream dependent item${count === 1 ? '' : 's'}`,
      severity,
      availability: traversal.truncated ? 'partial' : 'available',
      explanation: `${itemLabel(context.workItem)} sits upstream of ${count} reachable dependency item(s): ${traversal.downstreamImpacted
        .slice(0, 4)
        .map((d) => itemLabel(d.item))
        .join(', ')}${count > 4 ? ` (+${count - 4} more)` : ''}.`,
      detectionRule:
        'Bounded BFS over explicit BLOCKS / BLOCKED_BY edges (hierarchy edges excluded).',
      affectedItemIds: [rootId, ...downstreamIds],
      evidenceIds: evIds,
      confidence: baseConfidence,
      provenance: buildProvenance(evIds),
    });
  }

  // 3. UNASSIGNED_BLOCKER (requires explicit assignee === null; undefined is unavailable)
  const upstreamItems = traversal.upstreamBlockers
    .map((u) => u.item)
    .filter((b) => !isDoneStatus(b.status));
  const explicitlyUnassigned = upstreamItems.filter((b) => b.assignee === null);
  const unknownAssigneeBlockers = upstreamItems.filter((b) => b.assignee === undefined);

  if (unknownAssigneeBlockers.length > 0) {
    missingMetadata.push('blocker.assignee');
  }

  if (explicitlyUnassigned.length > 0) {
    const evIds = filterValidEvidenceIds(
      [
        ...explicitlyUnassigned.map((b) => makeEvidenceId(b.source)),
        ...traversal.upstreamBlockers
          .filter((u) => explicitlyUnassigned.some((b) => getStableItemId(b) === u.itemId))
          .flatMap((u) => u.edgeEvidenceIds),
      ],
      registry,
    );
    for (const id of evIds) allItemEvidenceIds.add(id);

    signals.push({
      ruleId: 'UNASSIGNED_BLOCKER',
      title: `${explicitlyUnassigned.length} active blocker${explicitlyUnassigned.length === 1 ? ' is' : 's are'} unassigned`,
      severity: 'high',
      availability: 'available',
      explanation: `Active blocker ${explicitlyUnassigned.map(itemLabel).join(', ')} has assignee explicitly null (unowned).`,
      detectionRule:
        'Active upstream blocker where assignee field is explicitly null (undefined assignee is treated as unavailable, not unassigned).',
      affectedItemIds: explicitlyUnassigned.map(getStableItemId),
      evidenceIds: evIds,
      confidence: baseConfidence,
      provenance: buildProvenance(evIds),
    });
  }

  // 4. STALE_BLOCKER (requires valid blocker.updatedAt AND valid referenceNowIso)
  if (refMs !== null) {
    const staleBlockers: Array<{ item: AssignedWorkItem; ageDays: number }> = [];
    for (const blocker of upstreamItems) {
      const updatedMs = parseIsoTimestampMs(blocker.updatedAt);
      if (updatedMs === null) continue;
      const ageDays = Math.floor((refMs - updatedMs) / MS_PER_DAY);
      if (ageDays >= staleThresholdDays) {
        staleBlockers.push({ item: blocker, ageDays });
      }
    }

    if (staleBlockers.length > 0) {
      const evIds = filterValidEvidenceIds(
        staleBlockers.map((s) => makeEvidenceId(s.item.source)),
        registry,
      );
      for (const id of evIds) allItemEvidenceIds.add(id);

      const maxAge = Math.max(...staleBlockers.map((s) => s.ageDays));
      signals.push({
        ruleId: 'STALE_BLOCKER',
        title: `${staleBlockers.length} blocker${staleBlockers.length === 1 ? '' : 's'} inactive for >= ${staleThresholdDays} days`,
        severity: maxAge >= staleThresholdDays * 2 ? 'high' : 'medium',
        availability: 'available',
        explanation: staleBlockers
          .map(
            (s) =>
              `${itemLabel(s.item)} was last updated ${s.ageDays} day(s) before ${config.referenceNowIso}.`,
          )
          .join(' '),
        detectionRule: `Active upstream blocker with valid updatedAt >= ${staleThresholdDays} days older than explicit referenceNowIso.`,
        affectedItemIds: staleBlockers.map((s) => getStableItemId(s.item)),
        evidenceIds: evIds,
        confidence: baseConfidence,
        provenance: buildProvenance(evIds),
      });
    }
  }

  // 5. OVERDUE_WORK (requires valid dueDate AND valid referenceNowIso)
  const dueMs = parseIsoTimestampMs(context.workItem.dueDate);
  if (refMs !== null && dueMs !== null && !isDoneStatus(context.workItem.status)) {
    if (refMs > dueMs) {
      const overdueDays = Math.max(1, Math.ceil((refMs - dueMs) / MS_PER_DAY));
      const evIds = filterValidEvidenceIds([rootEvidenceId], registry);
      signals.push({
        ruleId: 'OVERDUE_WORK',
        title: `Target due date (${context.workItem.dueDate}) has passed`,
        severity: 'high',
        availability: 'available',
        explanation: `${itemLabel(context.workItem)} has dueDate ${context.workItem.dueDate}, which is ${overdueDays} day(s) past referenceNowIso (${config.referenceNowIso}) while status is "${context.workItem.status ?? 'Unknown'}".`,
        detectionRule:
          'Target work item has a valid non-null dueDate earlier than referenceNowIso and status is not Done.',
        affectedItemIds: [rootId],
        evidenceIds: evIds,
        confidence: baseConfidence,
        provenance: buildProvenance(evIds),
      });
    }
  }

  // 6. PR_WAITING_REVIEW (requires explicit review state; never inferred from PR existence alone)
  const waitingPrs = context.artifacts.filter(
    (a) =>
      a.type === 'pull_request' &&
      Boolean(a.state && EXPLICIT_PR_REVIEW_STATE_RE.test(a.state.trim())),
  );
  if (waitingPrs.length > 0) {
    const evIds = filterValidEvidenceIds(
      waitingPrs.map((pr) => makeEvidenceId(pr.source)),
      registry,
    );
    for (const id of evIds) allItemEvidenceIds.add(id);

    const prDescriptions = waitingPrs.map((pr) => {
      const prUpdatedMs = parseIsoTimestampMs(pr.updatedAt);
      if (refMs !== null && prUpdatedMs !== null) {
        const waitDays = Math.max(0, Math.floor((refMs - prUpdatedMs) / MS_PER_DAY));
        return `${pr.id} ("${pr.state}", updated ${waitDays}d before referenceNowIso)`;
      }
      return `${pr.id} ("${pr.state}", timestamp unavailable)`;
    });

    signals.push({
      ruleId: 'PR_WAITING_REVIEW',
      title: `${waitingPrs.length} linked PR${waitingPrs.length === 1 ? '' : 's'} awaiting review`,
      severity: 'medium',
      availability: 'available',
      explanation: `Linked pull request(s) in explicit review state: ${prDescriptions.join('; ')}.`,
      detectionRule:
        'Linked pull_request artifact with explicit review-waiting state (e.g. Waiting for Review, Needs Review, In Review, Changes Requested).',
      affectedItemIds: [rootId],
      evidenceIds: evIds,
      confidence: baseConfidence,
      provenance: buildProvenance(evIds),
    });
  }

  // 7. INCOMPLETE_GRAPH_COVERAGE (permission_denied, failed, partial traces, or traversal truncation)
  const problematicTraces = context.traces.filter(
    (t) =>
      t.outcome === 'permission_denied' ||
      t.outcome === 'temporary_failure' ||
      t.outcome === 'not_implemented' ||
      t.outcome === 'partial',
  );
  if (problematicTraces.length > 0 || traversal.truncated) {
    const evIds = filterValidEvidenceIds([rootEvidenceId], registry);
    const traceDesc = problematicTraces
      .map((t) => `${t.queryName}: ${t.outcome}${t.errorCode ? ` (${t.errorCode})` : ''}`)
      .join('; ');
    const truncDesc = traversal.truncated
      ? `Traversal truncated (${traversal.truncationReasons.join(', ')}).`
      : '';

    signals.push({
      ruleId: 'INCOMPLETE_GRAPH_COVERAGE',
      title: 'Incomplete dependency or artifact graph coverage',
      severity: 'unknown',
      availability: problematicTraces.some((t) => t.outcome === 'permission_denied')
        ? 'unavailable'
        : 'partial',
      explanation: `${[traceDesc, truncDesc].filter(Boolean).join(' ')} Missing edges cannot be assumed healthy.`,
      detectionRule:
        'One or more query traces reported permission_denied, temporary_failure, not_implemented, or partial, or BFS hit depth/node limits.',
      affectedItemIds: [rootId],
      evidenceIds: evIds,
      confidence: baseConfidence,
      provenance: buildProvenance(evIds),
    });
  }

  // 8. MISSING_DEPENDENCY_CONTEXT (uncertaintyNotes or unverified empty dependency graph)
  const hasAnyDepEdge = directBlockerIds.length > 0 || traversal.downstreamImpacted.length > 0;
  const hierarchyTraceSucceeded = context.traces.some(
    (t) =>
      (t.queryName === 'jiraWorkItemHierarchy' ||
        t.queryName === 'jiraWorkItemDownstreamHierarchy' ||
        t.queryName === 'jiraWorkItemBlockedBy') &&
      (t.outcome === 'success' || t.outcome === 'empty'),
  );

  if (
    context.uncertaintyNotes.length > 0 ||
    (!hasAnyDepEdge && !hierarchyTraceSucceeded && problematicTraces.length === 0)
  ) {
    const evIds = filterValidEvidenceIds([rootEvidenceId], registry);
    const noteText =
      context.uncertaintyNotes.length > 0
        ? context.uncertaintyNotes.join(' ')
        : 'No verified dependency query trace confirmed an empty dependency graph.';

    signals.push({
      ruleId: 'MISSING_DEPENDENCY_CONTEXT',
      title: 'Dependency context is missing or unverified',
      severity: 'unknown',
      availability: context.uncertaintyNotes.length > 0 ? 'partial' : 'unavailable',
      explanation: noteText,
      detectionRule:
        'Explicit uncertaintyNotes present or dependency relationships empty without confirmed dependency query coverage.',
      affectedItemIds: [rootId],
      evidenceIds: evIds,
      confidence: baseConfidence,
      provenance: buildProvenance(evIds),
    });
  }

  // Overall severity: highest concrete signal, or 'unknown' if no concrete risk fired but coverage is incomplete/unverified
  const concreteSignals = signals.filter((s) => s.severity !== 'unknown');
  const hasUnknownSignal = signals.some((s) => s.severity === 'unknown');
  let overallSeverity: RiskSeverity = 'low';

  if (concreteSignals.length > 0) {
    overallSeverity = concreteSignals.reduce<RiskSeverity>(
      (best, sig) => (SEVERITY_ORDER[sig.severity] > SEVERITY_ORDER[best] ? sig.severity : best),
      'low',
    );
  } else if (hasUnknownSignal || baseConfidence.coverageStatus !== 'complete') {
    overallSeverity = 'unknown';
  }

  const finalConfidence = assessConfidence({
    contextLoaded: true,
    traces: context.traces,
    traversalTruncated: traversal.truncated,
    uncertaintyNotes: context.uncertaintyNotes,
    missingRequiredMetadata: missingMetadata,
    hasConfirmedRelationships: hasAnyDepEdge,
  });

  const finalEvidenceIds = Array.from(allItemEvidenceIds);

  return {
    itemId: rootId,
    itemKey: context.workItem.key ?? null,
    summary: context.workItem.summary,
    overallSeverity,
    coverageStatus: finalConfidence.coverageStatus,
    signals,
    directBlockerIds,
    downstreamCount: traversal.downstreamImpacted.length,
    unassignedBlockerIds: explicitlyUnassigned.map(getStableItemId),
    confidence: finalConfidence,
    provenance: buildProvenance(finalEvidenceIds),
    evidenceIds: finalEvidenceIds,
    uncertaintyNotes: [...context.uncertaintyNotes],
  };
}
