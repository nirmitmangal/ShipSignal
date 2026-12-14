import type { WorkItemContext } from '../schemas';
import { assessConfidence } from './confidence';
import { buildDependencyGraph, getStableItemId, traverseDependencies } from './dependency-engine';
import {
  createEvidenceRegistry,
  deriveProvenanceSummary,
  filterValidEvidenceIds,
  makeEvidenceId,
  registerEvidence,
} from './evidence-validator';
import { evaluateWorkItemRisk } from './risk-engine';
import type {
  ItemRiskAssessment,
  WorkspaceBlockerSummary,
  WorkspaceRiskSnapshot,
  WorkspaceSnapshotInput,
} from './types';

/**
 * Builds a deterministic workspace-level risk snapshot across assigned work items
 * and loaded WorkItemContexts. Unloaded items are marked unscanned/unknown — never low risk.
 */
export function buildWorkspaceRiskSnapshot(input: WorkspaceSnapshotInput): WorkspaceRiskSnapshot {
  const { assignedWorkItems, contexts, traces = [], config } = input;
  const registry = createEvidenceRegistry();

  for (const item of assignedWorkItems) {
    registerEvidence(registry, item.source);
  }

  const graph = buildDependencyGraph(contexts, registry);

  const contextByIdOrKey = new Map<string, WorkItemContext>();
  for (const ctx of contexts) {
    const id = getStableItemId(ctx.workItem);
    contextByIdOrKey.set(id, ctx);
    if (ctx.workItem.key) {
      contextByIdOrKey.set(ctx.workItem.key, ctx);
    }
  }

  const assessmentsByIssue: Record<string, ItemRiskAssessment> = {};
  const incompleteReasonsSet = new Set<string>();
  const allEvidenceIds = new Set<string>(registry.order);

  let scanned = 0;
  let unscanned = 0;
  let partial = 0;
  let permissionDenied = 0;
  let failed = 0;

  for (const item of assignedWorkItems) {
    const itemId = getStableItemId(item);
    const ctx =
      contextByIdOrKey.get(itemId) ?? (item.key ? contextByIdOrKey.get(item.key) : undefined);

    if (!ctx) {
      unscanned += 1;
      const confidence = assessConfidence({ contextLoaded: false });
      const evIds = filterValidEvidenceIds([makeEvidenceId(item.source)], registry);
      incompleteReasonsSet.add(`${item.key ?? itemId}: work item context not loaded (unscanned).`);
      assessmentsByIssue[itemId] = {
        itemId,
        itemKey: item.key ?? null,
        summary: item.summary,
        overallSeverity: 'unknown',
        coverageStatus: 'unscanned',
        signals: [],
        directBlockerIds: [],
        downstreamCount: 0,
        unassignedBlockerIds: [],
        confidence,
        provenance: deriveProvenanceSummary(evIds, registry),
        evidenceIds: evIds,
        uncertaintyNotes: ['Work item context has not been loaded/scanned yet.'],
      };
      continue;
    }

    scanned += 1;
    const assessment = evaluateWorkItemRisk({
      context: ctx,
      graph,
      registry,
      config,
    });
    assessmentsByIssue[itemId] = assessment;

    for (const id of assessment.evidenceIds) {
      allEvidenceIds.add(id);
    }

    if (assessment.coverageStatus === 'partial') partial += 1;
    if (assessment.coverageStatus === 'permission_denied') permissionDenied += 1;
    if (assessment.coverageStatus === 'failed') failed += 1;

    if (assessment.coverageStatus !== 'complete') {
      for (const reason of assessment.confidence.reasons) {
        incompleteReasonsSet.add(`${item.key ?? itemId}: ${reason}`);
      }
    }
  }

  // Also include any loaded contexts that were not in assignedWorkItems (e.g., direct target lookups)
  for (const ctx of contexts) {
    const itemId = getStableItemId(ctx.workItem);
    if (Object.hasOwn(assessmentsByIssue, itemId)) continue;
    scanned += 1;
    const assessment = evaluateWorkItemRisk({
      context: ctx,
      graph,
      registry,
      config,
    });
    assessmentsByIssue[itemId] = assessment;
    for (const id of assessment.evidenceIds) allEvidenceIds.add(id);
    if (assessment.coverageStatus === 'partial') partial += 1;
    if (assessment.coverageStatus === 'permission_denied') permissionDenied += 1;
    if (assessment.coverageStatus === 'failed') failed += 1;
  }

  for (const trace of traces) {
    if (trace.outcome !== 'success' && trace.outcome !== 'empty') {
      incompleteReasonsSet.add(
        `Workspace trace ${trace.queryName}: ${trace.outcome}${trace.errorCode ? ` (${trace.errorCode})` : ''}.`,
      );
    }
  }

  const downstreamCounts: Record<string, number> = {};
  const centralBlockers: WorkspaceBlockerSummary[] = [];
  const unassignedBlockerIds: string[] = [];

  const blockerIds = Object.keys(graph.downstreamByBlocker).sort();
  for (const blockerId of blockerIds) {
    const blocker = graph.nodesById[blockerId];
    if (!blocker) continue;
    const traversal = traverseDependencies(
      graph,
      blockerId,
      { maxDepth: config.maxDepth, maxNodes: config.maxNodes },
      registry,
    );
    const downstreamItemIds = traversal.downstreamImpacted.map((d) => d.itemId);
    downstreamCounts[blockerId] = downstreamItemIds.length;

    const assigneeKnown = blocker.assignee !== undefined;
    const unassigned = blocker.assignee === null;
    if (unassigned && !unassignedBlockerIds.includes(blockerId)) {
      unassignedBlockerIds.push(blockerId);
    }

    const evIds = filterValidEvidenceIds(
      [makeEvidenceId(blocker.source), ...traversal.evidenceIds],
      registry,
    );
    centralBlockers.push({
      blockerId,
      key: blocker.key ?? null,
      summary: blocker.summary,
      downstreamCount: downstreamItemIds.length,
      downstreamItemIds,
      assigneeKnown,
      unassigned,
      evidenceIds: evIds,
    });
  }

  centralBlockers.sort((a, b) => {
    if (b.downstreamCount !== a.downstreamCount) {
      return b.downstreamCount - a.downstreamCount;
    }
    return a.blockerId.localeCompare(b.blockerId);
  });

  const finalEvidenceIds = Array.from(allEvidenceIds);

  return {
    referenceNowIso: config.referenceNowIso,
    assessmentsByIssue,
    centralBlockers,
    downstreamCounts,
    unassignedBlockerIds: unassignedBlockerIds.sort(),
    coverage: {
      totalAssigned: assignedWorkItems.length,
      scanned,
      unscanned,
      partial,
      permissionDenied,
      failed,
    },
    incompleteReasons: Array.from(incompleteReasonsSet),
    evidenceRegistry: registry,
    provenance: deriveProvenanceSummary(finalEvidenceIds, registry),
  };
}
