import { assessConfidence } from './confidence';
import { resolveGraphNodeId, traverseDependencies } from './dependency-engine';
import {
  deriveProvenanceSummary,
  filterValidEvidenceIds,
  makeEvidenceId,
} from './evidence-validator';
import { parseIsoTimestampMs } from './risk-engine';
import type { ScenarioInput, ScenarioResult } from './types';

export const MIN_DELAY_DAYS = 0;
export const MAX_DELAY_DAYS = 60;

/**
 * Deterministic single-blocker what-if exposure simulator.
 * Never fabricates release dates, task durations, or sprint calendars.
 */
export function simulateBlockerDelay(input: ScenarioInput): ScenarioResult {
  const {
    blockerId,
    delayDays,
    assumeSerialPropagation = false,
    referenceNowIso,
    graph,
    registry,
    traces = [],
    maxDepth,
    maxNodes,
  } = input;

  const isValidDelay =
    typeof delayDays === 'number' &&
    Number.isInteger(delayDays) &&
    delayDays >= MIN_DELAY_DAYS &&
    delayDays <= MAX_DELAY_DAYS;

  if (!isValidDelay) {
    const confidence = assessConfidence({
      contextLoaded: false,
      traces,
    });
    return {
      valid: false,
      status: 'invalid_input',
      blockerId,
      selectedBlocker: null,
      delayDays,
      assumeSerialPropagation,
      referenceNowIso,
      reachableDownstream: [],
      dependencyPaths: [],
      maxHopDepth: 0,
      projectedReleaseDate: null,
      assumptions: [
        `Serial propagation assumption: ${assumeSerialPropagation ? 'enabled (explicitly assumed)' : 'disabled (exposure only)'}.`,
      ],
      limitations: [
        `Invalid delayDays (${String(delayDays)}): must be an integer between ${MIN_DELAY_DAYS} and ${MAX_DELAY_DAYS}.`,
      ],
      cyclesDetected: [],
      truncated: false,
      evidenceIds: [],
      confidence,
      provenance: deriveProvenanceSummary([], registry),
    };
  }

  const resolvedId = resolveGraphNodeId(graph, blockerId);
  if (!resolvedId || !graph.nodesById[resolvedId]) {
    const confidence = assessConfidence({
      contextLoaded: false,
      traces,
    });
    return {
      valid: false,
      status: 'blocker_not_found',
      blockerId,
      selectedBlocker: null,
      delayDays,
      assumeSerialPropagation,
      referenceNowIso,
      reachableDownstream: [],
      dependencyPaths: [],
      maxHopDepth: 0,
      projectedReleaseDate: null,
      assumptions: [
        `Serial propagation assumption: ${assumeSerialPropagation ? 'enabled (explicitly assumed)' : 'disabled (exposure only)'}.`,
      ],
      limitations: [`Blocker "${blockerId}" was not found in the normalized dependency graph.`],
      cyclesDetected: [],
      truncated: false,
      evidenceIds: [],
      confidence,
      provenance: deriveProvenanceSummary([], registry),
    };
  }

  const selectedBlocker = graph.nodesById[resolvedId];
  const traversal = traverseDependencies(graph, resolvedId, { maxDepth, maxNodes }, registry);

  const rootEvidenceId = makeEvidenceId(selectedBlocker.source);
  const evidenceIds = filterValidEvidenceIds(
    [
      rootEvidenceId,
      ...traversal.downstreamImpacted.flatMap((d) => [
        makeEvidenceId(d.item.source),
        ...d.edgeEvidenceIds,
      ]),
    ],
    registry,
  );

  const missingDueDateCount = [
    selectedBlocker,
    ...traversal.downstreamImpacted.map((d) => d.item),
  ].filter((item) => !parseIsoTimestampMs(item.dueDate)).length;

  const assumptions: string[] = [
    assumeSerialPropagation
      ? `Explicit serial-propagation assumption: a ${delayDays}-day slip on ${selectedBlocker.key ?? resolvedId} is modeled as exposing downstream tasks sequentially without claiming actual completion dates.`
      : `Exposure-only mode: identifies reachable downstream dependency items without assuming all tasks execute strictly in series.`,
    'Hierarchy relationships (PARENT / CHILD) are excluded from blocking propagation.',
    'No task durations, sprint calendars, or release dates are fabricated.',
  ];

  const limitations: string[] = [
    'Jira issue links do not provide task duration or effort estimates; no projected release date is calculated.',
  ];
  if (missingDueDateCount > 0) {
    limitations.push(`${missingDueDateCount} item(s) in this scenario lack a valid dueDate.`);
  }
  if (traversal.cyclesDetected.length > 0) {
    limitations.push(
      `${traversal.cyclesDetected.length} dependency cycle(s) were detected and broken during BFS traversal.`,
    );
  }
  if (traversal.truncated) {
    limitations.push(
      `Downstream traversal was bounded/truncated (${traversal.truncationReasons.join(', ')}).`,
    );
  }
  if (parseIsoTimestampMs(referenceNowIso) === null) {
    limitations.push('Provided referenceNowIso could not be parsed as an ISO timestamp.');
  }

  const confidence = assessConfidence({
    contextLoaded: true,
    traces,
    traversalTruncated: traversal.truncated,
    missingRequiredMetadata: missingDueDateCount > 0 ? ['dueDate'] : [],
    hasConfirmedRelationships: traversal.downstreamImpacted.length > 0,
  });

  if (traversal.downstreamImpacted.length === 0) {
    if (
      traversal.hierarchyContext.childIds.length > 0 ||
      traversal.hierarchyContext.parentIds.length > 0
    ) {
      limitations.push(
        'Selected item has hierarchy (PARENT/CHILD) links, which are not treated as blocking dependencies.',
      );
    }
    return {
      valid: true,
      status: 'no_downstream_dependencies',
      blockerId: resolvedId,
      selectedBlocker,
      delayDays,
      assumeSerialPropagation,
      referenceNowIso,
      reachableDownstream: [],
      dependencyPaths: [],
      maxHopDepth: 0,
      projectedReleaseDate: null,
      assumptions,
      limitations,
      cyclesDetected: traversal.cyclesDetected,
      truncated: traversal.truncated,
      evidenceIds,
      confidence,
      provenance: deriveProvenanceSummary(evidenceIds, registry),
    };
  }

  const reachableDownstream = traversal.downstreamImpacted.map((d) => ({
    itemId: d.itemId,
    key: d.item.key ?? null,
    summary: d.item.summary,
    status: d.item.status ?? null,
    dueDate: d.item.dueDate ?? null,
    hopDepth: d.hop,
    path: d.path,
    evidenceIds: filterValidEvidenceIds(
      [makeEvidenceId(d.item.source), ...d.edgeEvidenceIds],
      registry,
    ),
  }));

  const maxHopDepth = Math.max(...reachableDownstream.map((d) => d.hopDepth));

  return {
    valid: true,
    status: 'simulated',
    blockerId: resolvedId,
    selectedBlocker,
    delayDays,
    assumeSerialPropagation,
    referenceNowIso,
    reachableDownstream,
    dependencyPaths: traversal.downstreamPaths,
    maxHopDepth,
    projectedReleaseDate: null,
    assumptions,
    limitations,
    cyclesDetected: traversal.cyclesDetected,
    truncated: traversal.truncated,
    evidenceIds,
    confidence,
    provenance: deriveProvenanceSummary(evidenceIds, registry),
  };
}
