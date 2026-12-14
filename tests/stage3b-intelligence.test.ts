import assert from 'node:assert/strict';
import test from 'node:test';
import riskScenariosJson from '../fixtures/mock/risk-scenarios.json';
import { MockAdapter } from '../src/backend/services/mock-adapter';
import { ReplayAdapter } from '../src/backend/services/replay-adapter';
import {
  buildDependencyGraph,
  buildRecoveryPlan,
  buildWorkspaceRiskSnapshot,
  createEvidenceRegistry,
  deriveProvenanceSummary,
  detectSharedBlockers,
  evaluateWorkItemRisk,
  makeEvidenceId,
  registerEvidence,
  simulateBlockerDelay,
  traverseDependencies,
  validateEvidenceIds,
} from '../src/shared/intelligence';
import { EvidenceReference, WorkItemContextSchema } from '../src/shared/schemas';

const REF_NOW = '2026-12-14T12:00:00Z';

function makeItem(params: {
  id: string;
  key: string;
  summary?: string;
  status?: string | null;
  assignee?: { accountId?: string; displayName: string } | null | undefined;
  updatedAt?: string | null;
  dueDate?: string | null;
  sourceType?: EvidenceReference['sourceType'];
  synthetic?: boolean;
}) {
  const srcType = params.sourceType ?? 'synthetic_mock';
  return {
    id: params.id,
    key: params.key,
    summary: params.summary ?? `Summary for ${params.key}`,
    status: params.status === undefined ? 'In Progress' : params.status,
    priority: 'High',
    assignee: params.assignee,
    updatedAt: params.updatedAt ?? null,
    dueDate: params.dueDate ?? null,
    synthetic: params.synthetic ?? srcType === 'synthetic_mock',
    source: {
      sourceType: srcType,
      sourceId: params.key,
      displayTitle: `${params.key}`,
      synthetic: params.synthetic ?? srcType === 'synthetic_mock',
    },
  };
}

function makeEdge(
  fromId: string,
  toId: string,
  kind: 'PARENT' | 'CHILD' | 'BLOCKED_BY' | 'BLOCKS',
  sourceId: string,
  sourceType: EvidenceReference['sourceType'] = 'synthetic_mock',
) {
  return {
    fromId,
    toId,
    kind,
    evidence: {
      sourceType,
      sourceId,
      displayTitle: `${kind} ${fromId} -> ${toId}`,
      relationshipType: kind,
      synthetic: sourceType === 'synthetic_mock',
    },
  };
}

test('Evidence validator enforces composite IDs, detects missing/malformed refs, and preserves provenance', () => {
  const registry = createEvidenceRegistry();
  const twgRef: EvidenceReference = {
    sourceType: 'teamwork_graph',
    sourceId: 'PAY-1',
    displayTitle: 'TWG PAY-1',
  };
  const jiraRef: EvidenceReference = {
    sourceType: 'jira_read_api',
    sourceId: 'PAY-1',
    displayTitle: 'Jira PAY-1',
  };
  const replayRef: EvidenceReference = {
    sourceType: 'recorded_replay',
    sourceId: 'CORE-901',
    displayTitle: 'Replay CORE-901',
    synthetic: true,
  };
  const mockRef: EvidenceReference = {
    sourceType: 'synthetic_mock',
    sourceId: 'PAY-42',
    displayTitle: 'Mock PAY-42',
    synthetic: true,
  };

  const twgId = registerEvidence(registry, twgRef);
  const jiraId = registerEvidence(registry, jiraRef);
  const replayId = registerEvidence(registry, replayRef);
  const mockId = registerEvidence(registry, mockRef);

  assert.equal(twgId, 'teamwork_graph::PAY-1');
  assert.equal(makeEvidenceId(twgRef), twgId);
  assert.equal(jiraId, 'jira_read_api::PAY-1');
  assert.notEqual(twgId, jiraId, 'duplicate sourceIds across sourceTypes must stay distinct');

  const malformed = registerEvidence(registry, {
    sourceType: 'teamwork_graph',
    sourceId: '',
    displayTitle: 'Invalid',
  } as EvidenceReference);
  assert.equal(malformed, null);

  const validRes = validateEvidenceIds([twgId!, jiraId!], registry);
  assert.equal(validRes.valid, true);
  assert.equal(validRes.resolved.length, 2);

  const missingRes = validateEvidenceIds([twgId!, 'teamwork_graph::NONEXISTENT'], registry);
  assert.equal(missingRes.valid, false);
  assert.deepEqual(missingRes.missingIds, ['teamwork_graph::NONEXISTENT']);

  const liveProv = deriveProvenanceSummary([twgId!, jiraId!], registry);
  assert.equal(liveProv.live, true);
  assert.equal(liveProv.synthetic, false);
  assert.equal(liveProv.replay, false);
  assert.equal(liveProv.mixed, false);

  const mixedProv = deriveProvenanceSummary([twgId!, replayId!, mockId!], registry);
  assert.equal(mixedProv.live, true);
  assert.equal(mixedProv.replay, true);
  assert.equal(mixedProv.synthetic, true);
  assert.equal(mixedProv.mixed, true);
});

test('Dependency engine handles upstream, multi-hop downstream, hierarchy exclusion, cycles, shared blockers, duplicates, and bounds', () => {
  // Graph:
  // A (blocker) -> BLOCKS -> B -> BLOCKS -> C -> BLOCKS -> D
  // A -> BLOCKS -> E (so A is a shared/central blocker)
  // P -> PARENT -> A, A -> CHILD -> H (hierarchy only; must NOT appear in blockers or downstream)
  // Duplicate edge A -> B via BLOCKS and B -> BLOCKED_BY -> A
  const ctxA = WorkItemContextSchema.parse({
    synthetic: true,
    workItem: makeItem({ id: 'issue/A', key: 'A' }),
    relatedItems: [
      makeItem({ id: 'issue/B', key: 'B' }),
      makeItem({ id: 'issue/E', key: 'E' }),
      makeItem({ id: 'issue/P', key: 'P' }),
      makeItem({ id: 'issue/H', key: 'H' }),
    ],
    relationships: [
      makeEdge('issue/A', 'issue/B', 'BLOCKS', 'edge-ab-1'),
      makeEdge('issue/B', 'issue/A', 'BLOCKED_BY', 'edge-ba-dup'),
      makeEdge('issue/A', 'issue/E', 'BLOCKS', 'edge-ae-1'),
      makeEdge('issue/P', 'issue/A', 'PARENT', 'edge-pa-hier'),
      makeEdge('issue/A', 'issue/H', 'CHILD', 'edge-ah-hier'),
    ],
    artifacts: [],
    traces: [
      {
        queryName: 'jiraWorkItemHierarchy',
        mode: 'mock',
        durationMs: 1,
        resultCount: 4,
        outcome: 'success',
      },
    ],
    uncertaintyNotes: [],
  });

  const ctxB = WorkItemContextSchema.parse({
    synthetic: true,
    workItem: makeItem({ id: 'issue/B', key: 'B' }),
    relatedItems: [makeItem({ id: 'issue/C', key: 'C' })],
    relationships: [makeEdge('issue/B', 'issue/C', 'BLOCKS', 'edge-bc-1')],
    artifacts: [],
    traces: [
      {
        queryName: 'jiraWorkItemHierarchy',
        mode: 'mock',
        durationMs: 1,
        resultCount: 1,
        outcome: 'success',
      },
    ],
    uncertaintyNotes: [],
  });

  const ctxC = WorkItemContextSchema.parse({
    synthetic: true,
    workItem: makeItem({ id: 'issue/C', key: 'C' }),
    relatedItems: [makeItem({ id: 'issue/D', key: 'D' })],
    relationships: [makeEdge('issue/C', 'issue/D', 'BLOCKS', 'edge-cd-1')],
    artifacts: [],
    traces: [
      {
        queryName: 'jiraWorkItemHierarchy',
        mode: 'mock',
        durationMs: 1,
        resultCount: 1,
        outcome: 'success',
      },
    ],
    uncertaintyNotes: [],
  });

  const registry = createEvidenceRegistry();
  const graph = buildDependencyGraph([ctxA, ctxB, ctxC], registry);

  // Full traversal from A
  const travA = traverseDependencies(graph, 'A', { maxDepth: 5, maxNodes: 50 }, registry);
  assert.deepEqual(
    travA.downstreamImpacted.map((n) => `${n.itemId}@${n.hop}`),
    ['issue/B@1', 'issue/E@1', 'issue/C@2', 'issue/D@3'],
  );
  assert.equal(
    travA.upstreamBlockers.length,
    0,
    'PARENT issue/P must NOT be treated as an upstream blocker',
  );
  assert.deepEqual(travA.hierarchyContext.parentIds, ['issue/P']);
  assert.deepEqual(travA.hierarchyContext.childIds, ['issue/H']);
  assert.equal(travA.truncated, false);

  // Deterministic ordering check
  const travA2 = traverseDependencies(graph, 'A', { maxDepth: 5, maxNodes: 50 }, registry);
  assert.deepEqual(travA, travA2);

  // Upstream from D: C -> B -> A
  const travD = traverseDependencies(graph, 'D', { maxDepth: 5, maxNodes: 50 }, registry);
  assert.deepEqual(
    travD.upstreamBlockers.map((n) => `${n.itemId}@${n.hop}`),
    ['issue/C@1', 'issue/B@2', 'issue/A@3'],
  );

  // Shared blocker detection
  const shared = detectSharedBlockers(graph);
  assert.equal(shared[0]?.blockerId, 'issue/A');
  assert.equal(shared[0]?.downstreamCount, 4);

  // Depth truncation (maxDepth = 1 from A stops before C and D)
  const depthLimited = traverseDependencies(graph, 'A', { maxDepth: 1, maxNodes: 50 }, registry);
  assert.equal(depthLimited.truncated, true);
  assert.ok(depthLimited.truncationReasons.includes('DEPTH_LIMIT_REACHED'));
  assert.deepEqual(
    depthLimited.downstreamImpacted.map((n) => n.itemId),
    ['issue/B', 'issue/E'],
  );

  // Node truncation (maxNodes = 2)
  const nodeLimited = traverseDependencies(graph, 'A', { maxDepth: 5, maxNodes: 2 }, registry);
  assert.equal(nodeLimited.truncated, true);
  assert.ok(nodeLimited.truncationReasons.includes('NODE_LIMIT_REACHED'));
  assert.equal(nodeLimited.downstreamImpacted.length, 2);

  // Cycle detection using Stage 3A PAY-90 <-> PAY-91 fixture
  const cyclicCtx = WorkItemContextSchema.parse(riskScenariosJson.contextsByKey['PAY-90']);
  const cyclicGraph = buildDependencyGraph([cyclicCtx], registry);
  const travCycle = traverseDependencies(cyclicGraph, 'PAY-90', {}, registry);
  assert.ok(travCycle.cyclesDetected.length >= 1);
  assert.equal(travCycle.downstreamImpacted.length, 1);
});

test('Risk engine evaluates all 8 rules accurately without inferring missing metadata as risk or low severity', () => {
  const registry = createEvidenceRegistry();

  // Case 1: Full multi-rule trigger (DIRECT_BLOCKED_BY, DOWNSTREAM_BLAST_RADIUS, UNASSIGNED_BLOCKER, STALE_BLOCKER, OVERDUE_WORK, PR_WAITING_REVIEW)
  const richCtx = WorkItemContextSchema.parse({
    synthetic: true,
    workItem: makeItem({
      id: 'issue/100',
      key: 'PAY-100',
      status: 'In Progress',
      assignee: { displayName: 'Riley' },
      dueDate: '2026-12-10', // past REF_NOW 2026-12-14
      updatedAt: '2026-12-13T00:00:00Z',
    }),
    relatedItems: [
      makeItem({
        id: 'issue/101',
        key: 'PAY-101',
        status: 'To Do',
        assignee: null, // explicitly unassigned
        updatedAt: '2026-12-01T00:00:00Z', // 13 days old -> stale (>=5)
      }),
      makeItem({
        id: 'issue/102',
        key: 'PAY-102',
        status: 'To Do',
        assignee: { displayName: 'Alex' },
      }),
    ],
    relationships: [
      makeEdge('issue/100', 'issue/101', 'BLOCKED_BY', 'rel-100-101'),
      makeEdge('issue/100', 'issue/102', 'BLOCKS', 'rel-100-102'),
    ],
    artifacts: [
      {
        id: 'PR-500',
        type: 'pull_request',
        title: 'PR #500 awaiting review',
        state: 'Waiting for Review',
        updatedAt: '2026-12-10T12:00:00Z',
        synthetic: true,
        source: {
          sourceType: 'synthetic_mock',
          sourceId: 'PR-500',
          displayTitle: 'PR-500',
          synthetic: true,
        },
      },
    ],
    traces: [
      {
        queryName: 'jiraWorkItemHierarchy',
        mode: 'mock',
        durationMs: 2,
        resultCount: 2,
        outcome: 'success',
      },
    ],
    uncertaintyNotes: [],
  });

  const richRisk = evaluateWorkItemRisk({
    context: richCtx,
    registry,
    config: { referenceNowIso: REF_NOW, staleBlockerThresholdDays: 5 },
  });

  const ruleIds = new Set(richRisk.signals.map((s) => s.ruleId));
  assert.ok(ruleIds.has('DIRECT_BLOCKED_BY'));
  assert.ok(ruleIds.has('DOWNSTREAM_BLAST_RADIUS'));
  assert.ok(ruleIds.has('UNASSIGNED_BLOCKER'));
  assert.ok(ruleIds.has('STALE_BLOCKER'));
  assert.ok(ruleIds.has('OVERDUE_WORK'));
  assert.ok(ruleIds.has('PR_WAITING_REVIEW'));
  assert.equal(richRisk.overallSeverity, 'high');
  assert.equal(validateEvidenceIds(richRisk.evidenceIds, registry).valid, true);

  // Deterministic output check
  const richRisk2 = evaluateWorkItemRisk({
    context: richCtx,
    registry,
    config: { referenceNowIso: REF_NOW, staleBlockerThresholdDays: 5 },
  });
  assert.deepEqual(richRisk, richRisk2);

  // Case 2: Missing assignee (undefined), missing/invalid dueDate, invalid updatedAt, PR state="Open" (not waiting review)
  const ambiguousCtx = WorkItemContextSchema.parse({
    synthetic: true,
    workItem: makeItem({
      id: 'issue/200',
      key: 'PAY-200',
      dueDate: 'not-a-date',
    }),
    relatedItems: [
      makeItem({
        id: 'issue/201',
        key: 'PAY-201',
        assignee: undefined, // unavailable, NOT null
        updatedAt: 'invalid-ts',
      }),
    ],
    relationships: [makeEdge('issue/200', 'issue/201', 'BLOCKED_BY', 'rel-200-201')],
    artifacts: [
      {
        id: 'PR-501',
        type: 'pull_request',
        title: 'Draft or plain open PR',
        state: 'Open',
        synthetic: true,
        source: {
          sourceType: 'synthetic_mock',
          sourceId: 'PR-501',
          displayTitle: 'PR-501',
          synthetic: true,
        },
      },
    ],
    traces: [
      {
        queryName: 'jiraWorkItemHierarchy',
        mode: 'mock',
        durationMs: 2,
        resultCount: 1,
        outcome: 'success',
      },
    ],
    uncertaintyNotes: [],
  });

  const ambiguousRisk = evaluateWorkItemRisk({
    context: ambiguousCtx,
    registry,
    config: { referenceNowIso: REF_NOW, staleBlockerThresholdDays: 5 },
  });
  const ambRules = new Set(ambiguousRisk.signals.map((s) => s.ruleId));
  assert.equal(
    ambRules.has('UNASSIGNED_BLOCKER'),
    false,
    'undefined assignee must NOT trigger UNASSIGNED_BLOCKER',
  );
  assert.equal(
    ambRules.has('STALE_BLOCKER'),
    false,
    'invalid updatedAt must NOT trigger STALE_BLOCKER',
  );
  assert.equal(
    ambRules.has('OVERDUE_WORK'),
    false,
    'invalid dueDate must NOT trigger OVERDUE_WORK',
  );
  assert.equal(
    ambRules.has('PR_WAITING_REVIEW'),
    false,
    'plain Open PR state must NOT trigger PR_WAITING_REVIEW',
  );
  assert.ok(ambiguousRisk.confidence.degradedBy.includes('MISSING_REQUIRED_METADATA'));

  // Case 3: Permission denied / partial query -> INCOMPLETE_GRAPH_COVERAGE + unknown severity (never low!)
  const deniedCtx = WorkItemContextSchema.parse(riskScenariosJson.contextsByKey['PAY-95']);
  const deniedRisk = evaluateWorkItemRisk({
    context: deniedCtx,
    registry,
    config: { referenceNowIso: REF_NOW },
  });
  assert.ok(deniedRisk.signals.some((s) => s.ruleId === 'INCOMPLETE_GRAPH_COVERAGE'));
  assert.equal(deniedRisk.overallSeverity, 'unknown');
  assert.equal(deniedRisk.confidence.level, 'low');
  assert.equal(deniedRisk.coverageStatus, 'permission_denied');

  // Case 4: Verified empty dependency context with no uncertainty -> low severity
  const verifiedEmptyCtx = WorkItemContextSchema.parse({
    synthetic: true,
    workItem: makeItem({ id: 'issue/300', key: 'PAY-300', dueDate: '2026-12-30' }),
    relatedItems: [],
    relationships: [],
    artifacts: [],
    traces: [
      {
        queryName: 'jiraWorkItemHierarchy',
        mode: 'mock',
        durationMs: 2,
        resultCount: 0,
        outcome: 'empty',
      },
    ],
    uncertaintyNotes: [],
  });
  const cleanRisk = evaluateWorkItemRisk({
    context: verifiedEmptyCtx,
    registry,
    config: { referenceNowIso: REF_NOW },
  });
  assert.equal(cleanRisk.overallSeverity, 'low');
  assert.equal(cleanRisk.confidence.level, 'high');
});

test('Scenario engine validates delay bounds, simulates exposure without inventing release dates, and handles cycles/missing blockers', () => {
  const registry = createEvidenceRegistry();
  const fanoutCtx = WorkItemContextSchema.parse(riskScenariosJson.contextsByKey['PAY-31']);
  const cyclicCtx = WorkItemContextSchema.parse(riskScenariosJson.contextsByKey['PAY-90']);
  const emptyCtx = WorkItemContextSchema.parse(riskScenariosJson.contextsByKey['PAY-87']);

  const graph = buildDependencyGraph([fanoutCtx, cyclicCtx, emptyCtx], registry);

  // 0-day boundary & 60-day boundary
  const zeroDay = simulateBlockerDelay({
    blockerId: 'PAY-31',
    delayDays: 0,
    assumeSerialPropagation: true,
    referenceNowIso: REF_NOW,
    graph,
    registry,
    traces: fanoutCtx.traces,
  });
  assert.equal(zeroDay.valid, true);
  assert.equal(zeroDay.status, 'simulated');
  assert.equal(zeroDay.reachableDownstream.length, 3);
  assert.equal(zeroDay.projectedReleaseDate, null);

  const sixtyDay = simulateBlockerDelay({
    blockerId: 'PAY-31',
    delayDays: 60,
    referenceNowIso: REF_NOW,
    graph,
    registry,
  });
  assert.equal(sixtyDay.valid, true);
  assert.equal(sixtyDay.delayDays, 60);
  assert.equal(sixtyDay.projectedReleaseDate, null);

  // Invalid delays
  for (const badDelay of [-1, 61, 1.5, Number.NaN]) {
    const bad = simulateBlockerDelay({
      blockerId: 'PAY-31',
      delayDays: badDelay,
      referenceNowIso: REF_NOW,
      graph,
      registry,
    });
    assert.equal(bad.valid, false);
    assert.equal(bad.status, 'invalid_input');
    assert.equal(bad.projectedReleaseDate, null);
  }

  // Blocker not found
  const missing = simulateBlockerDelay({
    blockerId: 'PAY-999',
    delayDays: 3,
    referenceNowIso: REF_NOW,
    graph,
    registry,
  });
  assert.equal(missing.valid, false);
  assert.equal(missing.status, 'blocker_not_found');

  // No downstream dependencies
  const noDown = simulateBlockerDelay({
    blockerId: 'PAY-87',
    delayDays: 5,
    referenceNowIso: REF_NOW,
    graph,
    registry,
  });
  assert.equal(noDown.valid, true);
  assert.equal(noDown.status, 'no_downstream_dependencies');
  assert.equal(noDown.reachableDownstream.length, 0);

  // Cycles & incomplete traces
  const cyclicSim = simulateBlockerDelay({
    blockerId: 'PAY-90',
    delayDays: 7,
    referenceNowIso: REF_NOW,
    graph,
    registry,
    traces: [
      {
        queryName: 'jiraWorkItemHierarchy',
        mode: 'mock',
        durationMs: 2,
        resultCount: 1,
        outcome: 'partial',
      },
    ],
  });
  assert.equal(cyclicSim.valid, true);
  assert.ok(cyclicSim.cyclesDetected.length >= 1);
  assert.equal(cyclicSim.confidence.level, 'low');
  assert.ok(cyclicSim.confidence.degradedBy.includes('PARTIAL_PAGINATION'));
  assert.equal(cyclicSim.projectedReleaseDate, null);
});

test('Recovery planner prioritizes central bottlenecks, unassigned blockers, waiting PRs, and missing decisions read-only', () => {
  const registry = createEvidenceRegistry();
  const fanoutCtx = WorkItemContextSchema.parse(riskScenariosJson.contextsByKey['PAY-31']);
  const unassignedCtx = WorkItemContextSchema.parse(riskScenariosJson.contextsByKey['PAY-88']);
  const prWaitCtx = WorkItemContextSchema.parse(riskScenariosJson.contextsByKey['PAY-89']);
  const deniedCtx = WorkItemContextSchema.parse(riskScenariosJson.contextsByKey['PAY-95']);

  const graph = buildDependencyGraph([fanoutCtx, unassignedCtx, prWaitCtx, deniedCtx], registry);

  const planCentral = buildRecoveryPlan({
    targetIdOrKey: 'PAY-31',
    context: fanoutCtx,
    graph,
    registry,
    referenceNowIso: REF_NOW,
  });
  assert.equal(planCentral.readOnly, true);
  assert.equal(planCentral.actions[0]?.category, 'RESOLVE_CENTRAL_BLOCKER');
  assert.equal(planCentral.actions[0]?.priority, 'P0');
  assert.equal(planCentral.actions[0]?.rank, 1);
  assert.ok(planCentral.actions.some((a) => a.category === 'REVIEW_BLOCKING_PR'));
  assert.ok(planCentral.actions.some((a) => a.category === 'RECHECK_DOWNSTREAM_WORK'));
  assert.equal(validateEvidenceIds(planCentral.evidenceIds, registry).valid, true);

  const planUnassigned = buildRecoveryPlan({
    targetIdOrKey: 'PAY-88',
    context: unassignedCtx,
    graph,
    registry,
    referenceNowIso: REF_NOW,
  });
  assert.ok(planUnassigned.actions.some((a) => a.category === 'REASSIGN_UNOWNED_BLOCKER'));

  const planPr = buildRecoveryPlan({
    targetIdOrKey: 'PAY-89',
    context: prWaitCtx,
    graph,
    registry,
    referenceNowIso: REF_NOW,
  });
  assert.ok(planPr.actions.some((a) => a.category === 'REVIEW_BLOCKING_PR'));

  const planDenied = buildRecoveryPlan({
    targetIdOrKey: 'PAY-95',
    context: deniedCtx,
    graph,
    registry,
    referenceNowIso: REF_NOW,
  });
  assert.ok(planDenied.actions.some((a) => a.category === 'REQUEST_MISSING_DECISION'));
});

test('Workspace snapshot aggregates coverage, marks unscanned items unknown, and preserves mixed/synthetic provenance', async () => {
  const mock = new MockAdapter();
  const replay = new ReplayAdapter();

  const assigned = await mock.getAssignedWorkItems();
  const pay42 = await mock.getWorkItemContext('PAY-42');
  const pay31 = WorkItemContextSchema.parse(riskScenariosJson.contextsByKey['PAY-31']);
  const pay95 = WorkItemContextSchema.parse(riskScenariosJson.contextsByKey['PAY-95']);
  const replayCore901 = await replay.getWorkItemContext('CORE-901');

  // Subset of contexts loaded (so some assigned items are unscanned) + mixed replay context
  const snapshot = buildWorkspaceRiskSnapshot({
    assignedWorkItems: assigned.items,
    contexts: [pay42, pay31, pay95, replayCore901],
    traces: assigned.traces,
    config: { referenceNowIso: REF_NOW },
  });

  assert.equal(snapshot.coverage.totalAssigned, assigned.items.length);
  assert.ok(
    snapshot.coverage.unscanned >= 1,
    'unloaded assigned items must be counted as unscanned',
  );
  assert.equal(snapshot.coverage.permissionDenied, 1);

  const unscannedItem = assigned.items.find((i) => i.key === 'PAY-51');
  assert.ok(unscannedItem?.id);
  const unscannedAssessment = snapshot.assessmentsByIssue[unscannedItem!.id!];
  assert.equal(unscannedAssessment?.coverageStatus, 'unscanned');
  assert.equal(unscannedAssessment?.overallSeverity, 'unknown');
  assert.equal(unscannedAssessment?.confidence.level, 'unavailable');

  assert.equal(snapshot.centralBlockers[0]?.key, 'PAY-31');
  assert.equal(snapshot.provenance.synthetic, true);
  assert.equal(snapshot.provenance.replay, true);
  assert.equal(snapshot.provenance.mixed, true);
  assert.equal(
    validateEvidenceIds(Object.keys(snapshot.evidenceRegistry.byId), snapshot.evidenceRegistry)
      .valid,
    true,
  );
});
