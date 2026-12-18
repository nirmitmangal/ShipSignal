import { useMemo } from 'react';
import { useQueries } from '@tanstack/react-query';
import {
  buildDependencyGraph,
  buildRecoveryPlan,
  buildWorkspaceRiskSnapshot,
  createEvidenceRegistry,
  DependencyGraph,
  DependencyTraversalResult,
  getStableItemId,
  ItemRiskAssessment,
  RecoveryPlan,
  RiskSeverity,
  traverseDependencies,
  WorkspaceRiskSnapshot,
} from '@shared/intelligence';
import { AssignedWorkItem, DataMode, GraphQueryTrace, WorkItemContext } from '@shared/schemas';
import { createShipSignalAdapter } from '../lib/api/bridge-adapter';
import { MockScenarioPreset } from '../lib/api/mock-adapter';

export const DEFAULT_CONTEXT_SCAN_LIMIT = 8;
export const DETERMINISTIC_MOCK_REFERENCE_ISO = '2026-12-14T12:00:00Z';

export type RiskFilterOption = 'all' | 'critical' | 'high' | 'medium' | 'low' | 'unverified';
export type WorkSortOption = 'severity' | 'downstream' | 'default';

const SEVERITY_RANK: Record<RiskSeverity | 'unscanned', number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
  unknown: 4,
  unscanned: 5,
};

export function getItemIdentifier(item: AssignedWorkItem): string {
  return item.key ?? item.id ?? item.summary;
}

export function selectBoundedScanKeys(
  items: AssignedWorkItem[],
  activeKey?: string,
  limit: number = DEFAULT_CONTEXT_SCAN_LIMIT,
): string[] {
  const capped = Math.max(0, limit);
  const result: string[] = [];
  const seen = new Set<string>();

  if (activeKey) {
    seen.add(activeKey);
    result.push(activeKey);
  }

  for (const item of items) {
    if (result.length >= capped) break;
    const key = getItemIdentifier(item);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    result.push(key);
  }

  return result;
}

export function getAssessmentForItem(
  item: AssignedWorkItem,
  snapshot?: WorkspaceRiskSnapshot,
): ItemRiskAssessment | undefined {
  if (!snapshot) return undefined;
  const stableId = getStableItemId(item);
  if (Object.hasOwn(snapshot.assessmentsByIssue, stableId)) {
    return snapshot.assessmentsByIssue[stableId];
  }
  return Object.values(snapshot.assessmentsByIssue).find(
    (a) => (item.key && a.itemKey === item.key) || a.itemId === item.id,
  );
}

export function filterAndSortWorkItems(params: {
  items: AssignedWorkItem[];
  snapshot?: WorkspaceRiskSnapshot;
  search: string;
  statusFilter: string;
  priorityFilter: string;
  riskFilter: RiskFilterOption;
  sortBy: WorkSortOption;
}): AssignedWorkItem[] {
  const { items, snapshot, search, statusFilter, priorityFilter, riskFilter, sortBy } = params;
  const term = search.trim().toLowerCase();

  const filtered = items.filter((item) => {
    if (statusFilter !== 'all' && item.status !== statusFilter) return false;
    if (priorityFilter !== 'all' && item.priority !== priorityFilter) return false;

    if (term) {
      const key = (item.key ?? item.id ?? '').toLowerCase();
      if (!key.includes(term) && !item.summary.toLowerCase().includes(term)) {
        return false;
      }
    }

    if (riskFilter !== 'all') {
      const assessment = getAssessmentForItem(item, snapshot);
      const isUnverified =
        !assessment ||
        assessment.coverageStatus === 'unscanned' ||
        assessment.overallSeverity === 'unknown';

      if (riskFilter === 'unverified') {
        return isUnverified;
      }
      if (isUnverified) {
        return false;
      }
      return assessment.overallSeverity === riskFilter;
    }

    return true;
  });

  if (sortBy === 'default') {
    return filtered;
  }

  const originalIndex = new Map<AssignedWorkItem, number>();
  items.forEach((item, idx) => originalIndex.set(item, idx));

  return [...filtered].sort((a, b) => {
    const aAssess = getAssessmentForItem(a, snapshot);
    const bAssess = getAssessmentForItem(b, snapshot);
    const aSev =
      !aAssess || aAssess.coverageStatus === 'unscanned' ? 'unscanned' : aAssess.overallSeverity;
    const bSev =
      !bAssess || bAssess.coverageStatus === 'unscanned' ? 'unscanned' : bAssess.overallSeverity;
    const aDown = aAssess?.downstreamCount ?? 0;
    const bDown = bAssess?.downstreamCount ?? 0;

    if (sortBy === 'downstream') {
      if (bDown !== aDown) return bDown - aDown;
      if (SEVERITY_RANK[aSev] !== SEVERITY_RANK[bSev]) {
        return SEVERITY_RANK[aSev] - SEVERITY_RANK[bSev];
      }
    } else {
      if (SEVERITY_RANK[aSev] !== SEVERITY_RANK[bSev]) {
        return SEVERITY_RANK[aSev] - SEVERITY_RANK[bSev];
      }
      if (bDown !== aDown) return bDown - aDown;
    }

    return (originalIndex.get(a) ?? 0) - (originalIndex.get(b) ?? 0);
  });
}

export interface WorkspaceIntelligenceResult {
  snapshot: WorkspaceRiskSnapshot;
  graph: DependencyGraph;
  activeAssessment?: ItemRiskAssessment;
  activeTraversal?: DependencyTraversalResult;
  activeRecoveryPlan?: RecoveryPlan;
  failedContextKeys: string[];
  isScanningContexts: boolean;
  scanLimit: number;
  referenceNowIso: string;
}

export function useWorkspaceIntelligence(params: {
  items: AssignedWorkItem[];
  activeKey?: string;
  activeContext?: WorkItemContext;
  assignedTraces?: GraphQueryTrace[];
  assignedUncertaintyNotes?: string[];
  mode: DataMode;
  scenario: MockScenarioPreset;
  latencyMs: number;
  assignedFailed: boolean;
  scanLimit?: number;
}): WorkspaceIntelligenceResult {
  const {
    items,
    activeKey,
    activeContext,
    assignedTraces = [],
    assignedUncertaintyNotes = [],
    mode,
    scenario,
    latencyMs,
    assignedFailed,
    scanLimit = DEFAULT_CONTEXT_SCAN_LIMIT,
  } = params;

  const referenceNowIso = useMemo(
    () => (mode === 'live' ? new Date().toISOString() : DETERMINISTIC_MOCK_REFERENCE_ISO),
    [mode],
  );

  const scanKeys = useMemo(
    () => (assignedFailed ? [] : selectBoundedScanKeys(items, activeKey, scanLimit)),
    [activeKey, assignedFailed, items, scanLimit],
  );

  const contextQueries = useQueries({
    queries: scanKeys.map((key) => ({
      queryKey: ['work-context', key, mode, scenario, latencyMs],
      enabled: !assignedFailed && Boolean(key),
      staleTime: 60_000,
      retry: false,
      queryFn: ({ signal }: { signal: AbortSignal }) =>
        createShipSignalAdapter({ mode, scenario, latencyMs, signal }).getWorkItemContext(key),
    })),
  });

  const isScanningContexts = contextQueries.some((q) => q.isLoading);

  const { loadedContexts, failedContextKeys } = useMemo(() => {
    const byId = new Map<string, WorkItemContext>();
    const failed: string[] = [];

    contextQueries.forEach((q, idx) => {
      const key = scanKeys[idx];
      if (q.isError) {
        if (key) failed.push(key);
        return;
      }
      if (q.data) {
        byId.set(getStableItemId(q.data.workItem), q.data);
      }
    });

    if (activeContext) {
      byId.set(getStableItemId(activeContext.workItem), activeContext);
    }

    return {
      loadedContexts: Array.from(byId.values()),
      failedContextKeys: failed,
    };
  }, [activeContext, contextQueries, scanKeys]);

  return useMemo(() => {
    const snapshot = buildWorkspaceRiskSnapshot({
      assignedWorkItems: items,
      contexts: loadedContexts,
      traces: assignedTraces,
      config: {
        referenceNowIso,
        staleBlockerThresholdDays: 5,
        maxDepth: 5,
        maxNodes: 50,
      },
    });

    if (assignedUncertaintyNotes.length > 0) {
      for (const note of assignedUncertaintyNotes) {
        if (!snapshot.incompleteReasons.includes(note)) {
          snapshot.incompleteReasons.push(note);
        }
      }
    }
    if (failedContextKeys.length > 0) {
      snapshot.incompleteReasons.push(
        `Context loading failed for ${failedContextKeys.length} issue(s): ${failedContextKeys.join(', ')}.`,
      );
    }
    if (items.length > scanLimit) {
      snapshot.incompleteReasons.push(
        `Bounded workspace scan evaluated up to ${scanLimit} of ${items.length} assigned items; click any unscanned item to load it.`,
      );
    }

    const registry = createEvidenceRegistry();
    for (const entry of Object.values(snapshot.evidenceRegistry.byId)) {
      registry.byId[entry.id] = entry;
      if (!registry.order.includes(entry.id)) registry.order.push(entry.id);
    }
    const graph = buildDependencyGraph(loadedContexts, registry);

    const targetItem = activeKey
      ? items.find((i) => getItemIdentifier(i) === activeKey)
      : undefined;
    const activeAssessment = targetItem
      ? getAssessmentForItem(targetItem, snapshot)
      : activeContext
        ? snapshot.assessmentsByIssue[getStableItemId(activeContext.workItem)]
        : undefined;

    const activeTargetId = activeContext ? getStableItemId(activeContext.workItem) : activeKey;

    const activeTraversal =
      activeTargetId && Object.keys(graph.nodesById).length > 0
        ? traverseDependencies(graph, activeTargetId, { maxDepth: 5, maxNodes: 50 }, registry)
        : undefined;

    const activeRecoveryPlan =
      activeTargetId && (activeContext || activeAssessment)
        ? buildRecoveryPlan({
            targetIdOrKey: activeTargetId,
            context: activeContext,
            graph,
            riskAssessment: activeAssessment,
            registry,
            referenceNowIso,
          })
        : undefined;

    return {
      snapshot,
      graph,
      activeAssessment,
      activeTraversal,
      activeRecoveryPlan,
      failedContextKeys,
      isScanningContexts,
      scanLimit,
      referenceNowIso,
    };
  }, [
    activeContext,
    activeKey,
    assignedTraces,
    assignedUncertaintyNotes,
    failedContextKeys,
    isScanningContexts,
    items,
    loadedContexts,
    referenceNowIso,
    scanLimit,
  ]);
}
