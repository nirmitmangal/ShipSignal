import assert from 'node:assert/strict';
import test from 'node:test';
import assignedWorkJson from '../fixtures/mock/assigned-work.json';
import riskScenariosJson from '../fixtures/mock/risk-scenarios.json';
import {
  buildDependencyGraph,
  buildRecoveryPlan,
  buildWorkspaceRiskSnapshot,
  createEvidenceRegistry,
  simulateBlockerDelay,
  traverseDependencies,
} from '../src/shared/intelligence';
import { AssignedWorkItemsResponseSchema, WorkItemContextSchema } from '../src/shared/schemas';
import { SharedReplayAdapter } from '../src/shared/twg/replay-bundle';
import {
  DETERMINISTIC_MOCK_REFERENCE_ISO,
  filterAndSortWorkItems,
  getAssessmentForItem,
  selectBoundedScanKeys,
} from '../static/shipsignal/src/hooks/useWorkspaceIntelligence';
import { createShipSignalAdapter } from '../static/shipsignal/src/lib/api/bridge-adapter';
import { FrontendMockAdapter } from '../static/shipsignal/src/lib/api/mock-adapter';

test('Stage 3D bounded scan selection caps requests and prioritizes active key', () => {
  const assigned = AssignedWorkItemsResponseSchema.parse(assignedWorkJson);
  assert.ok(assigned.items.some((i) => i.key === 'PAY-31'));

  const scanKeys = selectBoundedScanKeys(assigned.items, 'PAY-79', 8);
  assert.equal(scanKeys.length, 8);
  assert.equal(scanKeys[0], 'PAY-79');
  assert.equal(new Set(scanKeys).size, 8);
});

test('Stage 3D risk overview aggregation marks unscanned items as unverified rather than low risk', async () => {
  const mock = new FrontendMockAdapter({ latencyMs: 0 });
  const assigned = await mock.getAssignedWorkItems();

  // Only scan first 6 items so remaining items stay unscanned
  const subsetKeys = selectBoundedScanKeys(assigned.items, 'PAY-31', 6);
  const loadedContexts = await Promise.all(subsetKeys.map((k) => mock.getWorkItemContext(k)));

  const snapshot = buildWorkspaceRiskSnapshot({
    assignedWorkItems: assigned.items,
    contexts: loadedContexts,
    traces: assigned.traces,
    config: { referenceNowIso: DETERMINISTIC_MOCK_REFERENCE_ISO },
  });

  assert.equal(snapshot.coverage.totalAssigned, assigned.items.length);
  assert.equal(snapshot.coverage.scanned, 6);
  assert.equal(snapshot.coverage.unscanned, assigned.items.length - 6);
  assert.equal(snapshot.provenance.synthetic, true);

  const pay31Assessment = Object.values(snapshot.assessmentsByIssue).find(
    (a) => a.itemKey === 'PAY-31',
  );
  assert.equal(pay31Assessment?.overallSeverity, 'critical');
  assert.equal(pay31Assessment?.downstreamCount, 3);

  const unscannedItem = assigned.items.find((i) => !subsetKeys.includes(i.key!));
  assert.ok(unscannedItem);
  const unscannedAssessment = getAssessmentForItem(unscannedItem!, snapshot);
  assert.equal(unscannedAssessment?.coverageStatus, 'unscanned');
  assert.equal(unscannedAssessment?.overallSeverity, 'unknown');
});

test('Stage 3D filtering and sorting preserve unverified items in All and filter/sort deterministically', async () => {
  const mock = new FrontendMockAdapter({ latencyMs: 0 });
  const assigned = await mock.getAssignedWorkItems();
  const subsetKeys = ['PAY-31', 'PAY-42', 'PAY-51', 'PAY-89'];
  const loadedContexts = await Promise.all(subsetKeys.map((k) => mock.getWorkItemContext(k)));

  const snapshot = buildWorkspaceRiskSnapshot({
    assignedWorkItems: assigned.items,
    contexts: loadedContexts,
    traces: assigned.traces,
    config: { referenceNowIso: DETERMINISTIC_MOCK_REFERENCE_ISO },
  });

  // 'all' never hides unverified items
  const allFiltered = filterAndSortWorkItems({
    items: assigned.items,
    snapshot,
    search: '',
    statusFilter: 'all',
    priorityFilter: 'all',
    riskFilter: 'all',
    sortBy: 'severity',
  });
  assert.equal(allFiltered.length, assigned.items.length);
  assert.equal(allFiltered[0]?.key, 'PAY-31');

  // 'critical' returns critical items
  const criticalOnly = filterAndSortWorkItems({
    items: assigned.items,
    snapshot,
    search: '',
    statusFilter: 'all',
    priorityFilter: 'all',
    riskFilter: 'critical',
    sortBy: 'severity',
  });
  assert.ok(criticalOnly.some((i) => i.key === 'PAY-31'));

  // 'unverified' surfaces unscanned items cleanly
  const unverifiedOnly = filterAndSortWorkItems({
    items: assigned.items,
    snapshot,
    search: '',
    statusFilter: 'all',
    priorityFilter: 'all',
    riskFilter: 'unverified',
    sortBy: 'default',
  });
  assert.ok(unverifiedOnly.length >= assigned.items.length - subsetKeys.length);
  assert.equal(
    unverifiedOnly.some((i) => i.key === 'PAY-31'),
    false,
  );

  // Downstream sort puts PAY-31 (3 downstream) first
  const byDownstream = filterAndSortWorkItems({
    items: assigned.items,
    snapshot,
    search: '',
    statusFilter: 'all',
    priorityFilter: 'all',
    riskFilter: 'all',
    sortBy: 'downstream',
  });
  assert.equal(byDownstream[0]?.key, 'PAY-31');
});

test('Stage 3D blast radius, 3-day simulation, recovery ranking, and evidence provenance work end-to-end for PAY-31', async () => {
  const mock = new FrontendMockAdapter({ latencyMs: 0 });
  const pay31Ctx = await mock.getWorkItemContext('PAY-31');
  const registry = createEvidenceRegistry();
  const graph = buildDependencyGraph([pay31Ctx], registry);

  // Hierarchy PARENT PAY-10 excluded from blockers & downstream blast radius
  const traversal = traverseDependencies(graph, 'PAY-31', { maxDepth: 5, maxNodes: 50 }, registry);
  assert.equal(traversal.upstreamBlockers.length, 0);
  assert.deepEqual(traversal.hierarchyContext.parentIds, [
    'ari:cloud:jira:synthetic-pay:issue/10010',
  ]);
  assert.equal(traversal.downstreamImpacted.length, 3);
  assert.ok(traversal.downstreamImpacted.some((d) => d.item.key === 'PAY-42'));
  assert.ok(traversal.downstreamImpacted.some((d) => d.item.key === 'PAY-58'));

  // 3-day simulation without invented release date
  const sim3d = simulateBlockerDelay({
    blockerId: 'PAY-31',
    delayDays: 3,
    assumeSerialPropagation: true,
    referenceNowIso: DETERMINISTIC_MOCK_REFERENCE_ISO,
    graph,
    registry,
    traces: pay31Ctx.traces,
  });
  assert.equal(sim3d.valid, true);
  assert.equal(sim3d.delayDays, 3);
  assert.equal(sim3d.reachableDownstream.length, 3);
  assert.equal(sim3d.projectedReleaseDate, null);
  assert.equal(sim3d.provenance.synthetic, true);

  // Recovery plan: P0 Resolve Central Blocker ranked #1, read-only
  const plan = buildRecoveryPlan({
    targetIdOrKey: 'PAY-31',
    context: pay31Ctx,
    graph,
    registry,
    referenceNowIso: DETERMINISTIC_MOCK_REFERENCE_ISO,
  });
  assert.equal(plan.readOnly, true);
  assert.equal(plan.actions[0]?.rank, 1);
  assert.equal(plan.actions[0]?.priority, 'P0');
  assert.equal(plan.actions[0]?.category, 'RESOLVE_CENTRAL_BLOCKER');
  assert.ok(plan.actions[0]!.evidenceIds.length > 0);
});

test('Stage 3D handles cycles, truncation, Replay mode, and Live mode FORGE_BRIDGE_UNAVAILABLE honestly', async () => {
  const registry = createEvidenceRegistry();
  const cyclicCtx = WorkItemContextSchema.parse(riskScenariosJson.contextsByKey['PAY-90']);
  const partialCtx = WorkItemContextSchema.parse(riskScenariosJson.contextsByKey['PAY-93']);
  const graph = buildDependencyGraph([cyclicCtx, partialCtx], registry);

  const cycleTrav = traverseDependencies(graph, 'PAY-90', {}, registry);
  assert.ok(cycleTrav.cyclesDetected.length >= 1);

  const truncatedTrav = traverseDependencies(
    buildDependencyGraph(
      [WorkItemContextSchema.parse(riskScenariosJson.contextsByKey['PAY-31'])],
      registry,
    ),
    'PAY-31',
    { maxNodes: 2 },
    registry,
  );
  assert.equal(truncatedTrav.truncated, true);

  // Replay mode works cleanly
  const replay = new SharedReplayAdapter();
  const replayAssigned = await replay.getAssignedWorkItems();
  assert.equal(replayAssigned.mode, 'replay');
  assert.ok(replayAssigned.items.some((i) => i.key === 'CORE-901'));

  // Live mode outside Forge throws structured FORGE_BRIDGE_UNAVAILABLE without falling back to mock
  const liveAdapter = createShipSignalAdapter({ mode: 'live' });
  await assert.rejects(
    () => liveAdapter.getAssignedWorkItems(),
    (err: unknown) =>
      err instanceof Error &&
      'code' in err &&
      (err as { code: string }).code === 'FORGE_BRIDGE_UNAVAILABLE',
  );
});
