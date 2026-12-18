import { SharedReplayAdapter } from '../../src/shared/twg/replay-bundle';
import {
  buildDependencyGraph,
  buildRecoveryPlan,
  buildWorkspaceRiskSnapshot,
  createEvidenceRegistry,
  evaluateWorkItemRisk,
  getStableItemId,
  simulateBlockerDelay,
} from '../../src/shared/intelligence';

async function main() {
  const start = Date.now();
  const adapter = new SharedReplayAdapter();
  const assigned = await adapter.getAssignedWorkItems();
  const ctx4 = await adapter.getWorkItemContext('KAN-4');
  const ctx5 = await adapter.getWorkItemContext('KAN-5');
  const ctx6 = await adapter.getWorkItemContext('KAN-6');
  const recent = await adapter.getRecentWorkContext();

  const reg = createEvidenceRegistry();
  const snap = buildWorkspaceRiskSnapshot({
    assignedWorkItems: assigned.items,
    contexts: [ctx4, ctx5, ctx6],
    traces: assigned.traces,
    config: { referenceNowIso: '2026-12-18T12:00:00Z' },
  });
  const graph = buildDependencyGraph([ctx4, ctx5, ctx6], reg);
  const risk = evaluateWorkItemRisk({
    context: ctx4,
    graph,
    registry: reg,
    config: { referenceNowIso: '2026-12-18T12:00:00Z' },
  });
  const recovery = buildRecoveryPlan({
    targetIdOrKey: getStableItemId(ctx4.workItem),
    context: ctx4,
    graph,
    riskAssessment: risk,
    registry: reg,
    referenceNowIso: '2026-12-18T12:00:00Z',
  });
  const sim = simulateBlockerDelay({
    blockerId: 'KAN-5',
    delayDays: 5,
    assumeSerialPropagation: false,
    referenceNowIso: '2026-12-18T12:00:00Z',
    graph,
    registry: reg,
    traces: ctx4.traces,
  });

  console.log(
    JSON.stringify(
      {
        elapsedMs: Date.now() - start,
        assignedKeys: assigned.items.map((i) => i.key),
        kan4SourceType: ctx4.workItem.source.sourceType,
        kan4Relationships: ctx4.relationships.map((r) => `${r.fromId.split('/').pop()} -[${r.kind}]-> ${r.toId.split('/').pop()}`),
        kan4Risk: {
          severity: risk.overallSeverity,
          confidence: risk.confidence.level,
          signals: risk.signals.map((s) => s.ruleId),
        },
        kan4Recovery: recovery.actions.map((a) => `${a.rank}. [${a.priority}] ${a.action}`),
        kan5Simulation5d: {
          valid: sim.valid,
          blocker: sim.selectedBlocker?.key,
          downstream: sim.reachableDownstream.map((d) => `${d.key}@hop${d.hop}`),
          confidence: sim.confidence.level,
          projectedReleaseDate: sim.projectedReleaseDate,
        },
        recentCount: recent.items.length,
        scannedCount: snap.coverage.scannedCount,
      },
      null,
      2,
    ),
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
