import type { AssignedWorkItem, WorkItemContext } from '../schemas';
import {
  createEvidenceRegistry,
  filterValidEvidenceIds,
  registerContextEvidence,
  registerEvidence,
} from './evidence-validator';
import type {
  CycleDetection,
  DependencyEdge,
  DependencyGraph,
  DependencyPath,
  DependencyTraversalOptions,
  DependencyTraversalResult,
  EvidenceRegistry,
  SharedBlockerInfo,
  TraversedHopNode,
  TruncationReason,
} from './types';

export const DEFAULT_MAX_TRAVERSAL_DEPTH = 5;
export const DEFAULT_MAX_TRAVERSAL_NODES = 50;

export function getStableItemId(item: AssignedWorkItem): string {
  return item.id?.trim() || item.key?.trim() || item.source.sourceId;
}

function mergeWorkItems(
  existing: AssignedWorkItem | undefined,
  incoming: AssignedWorkItem,
): AssignedWorkItem {
  if (!existing) return incoming;
  return {
    ...existing,
    id: existing.id ?? incoming.id ?? null,
    key: existing.key ?? incoming.key ?? null,
    summary: existing.summary || incoming.summary,
    status: existing.status ?? incoming.status ?? null,
    priority: existing.priority ?? incoming.priority ?? null,
    assignee: existing.assignee !== undefined ? existing.assignee : incoming.assignee,
    updatedAt: existing.updatedAt ?? incoming.updatedAt ?? null,
    dueDate: existing.dueDate ?? incoming.dueDate ?? null,
    projectKey: existing.projectKey ?? incoming.projectKey ?? null,
    projectName: existing.projectName ?? incoming.projectName ?? null,
    synthetic: existing.synthetic ?? incoming.synthetic,
  };
}

function addUniqueSorted(map: Record<string, string[]>, key: string, value: string) {
  if (!Object.hasOwn(map, key)) {
    map[key] = [value];
    return;
  }
  if (!map[key].includes(value)) {
    map[key].push(value);
    map[key].sort();
  }
}

export function resolveGraphNodeId(graph: DependencyGraph, idOrKey: string): string | null {
  const trimmed = idOrKey.trim();
  if (!trimmed) return null;
  if (Object.hasOwn(graph.nodesById, trimmed)) {
    return trimmed;
  }
  const byKey = Object.entries(graph.nodesById).find(([, item]) => item.key === trimmed);
  return byKey ? byKey[0] : null;
}

/**
 * Builds a normalized dependency graph from one or more loaded WorkItemContexts.
 * Strictly separates dependency relationships (BLOCKED_BY / BLOCKS) from
 * hierarchy relationships (PARENT / CHILD).
 */
export function buildDependencyGraph(
  contexts: WorkItemContext[],
  registry: EvidenceRegistry = createEvidenceRegistry(),
): DependencyGraph {
  const nodesById: Record<string, AssignedWorkItem> = {};
  const downstreamByBlocker: Record<string, string[]> = {};
  const upstreamByBlocked: Record<string, string[]> = {};
  const dependencyEdgesByPair: Record<string, DependencyEdge[]> = {};
  const parentsByChild: Record<string, string[]> = {};
  const childrenByParent: Record<string, string[]> = {};
  const hierarchyEdges: DependencyGraph['hierarchyEdges'] = [];
  const artifactsByItemId: DependencyGraph['artifactsByItemId'] = {};

  for (const ctx of contexts) {
    registerContextEvidence(ctx, registry);

    const rootId = getStableItemId(ctx.workItem);
    nodesById[rootId] = mergeWorkItems(nodesById[rootId], ctx.workItem);

    if (!Object.hasOwn(artifactsByItemId, rootId)) {
      artifactsByItemId[rootId] = [];
    }
    for (const artifact of ctx.artifacts) {
      if (!artifactsByItemId[rootId].some((a) => a.id === artifact.id)) {
        artifactsByItemId[rootId].push(artifact);
      }
    }

    for (const relItem of ctx.relatedItems) {
      const relId = getStableItemId(relItem);
      nodesById[relId] = mergeWorkItems(nodesById[relId], relItem);
    }

    for (const rel of ctx.relationships) {
      const evId = registerEvidence(registry, rel.evidence);
      const evidenceIds = evId ? [evId] : [];

      if (rel.kind === 'PARENT' || rel.kind === 'CHILD') {
        // Both PARENT and CHILD share direction: fromId = parent, toId = child
        addUniqueSorted(parentsByChild, rel.toId, rel.fromId);
        addUniqueSorted(childrenByParent, rel.fromId, rel.toId);
        const existingHier = hierarchyEdges.find(
          (e) => e.fromId === rel.fromId && e.toId === rel.toId && e.kind === rel.kind,
        );
        if (existingHier) {
          for (const id of evidenceIds) {
            if (!existingHier.evidenceIds.includes(id)) existingHier.evidenceIds.push(id);
          }
        } else {
          hierarchyEdges.push({
            fromId: rel.fromId,
            toId: rel.toId,
            kind: rel.kind,
            evidenceIds,
          });
        }
        continue;
      }

      // Dependency edges ONLY:
      // BLOCKED_BY: fromId (blocked) -> toId (blocker)
      // BLOCKS:     fromId (blocker) -> toId (blocked)
      const blockerId = rel.kind === 'BLOCKS' ? rel.fromId : rel.toId;
      const blockedId = rel.kind === 'BLOCKS' ? rel.toId : rel.fromId;

      addUniqueSorted(downstreamByBlocker, blockerId, blockedId);
      addUniqueSorted(upstreamByBlocked, blockedId, blockerId);

      const pairKey = `${blockerId}->${blockedId}`;
      if (!Object.hasOwn(dependencyEdgesByPair, pairKey)) {
        dependencyEdgesByPair[pairKey] = [];
      }
      const existingEdge = dependencyEdgesByPair[pairKey].find((e) => e.kind === rel.kind);
      if (existingEdge) {
        for (const id of evidenceIds) {
          if (!existingEdge.evidenceIds.includes(id)) existingEdge.evidenceIds.push(id);
        }
      } else {
        dependencyEdgesByPair[pairKey].push({
          fromId: rel.fromId,
          toId: rel.toId,
          kind: rel.kind,
          evidenceIds,
        });
      }
    }
  }

  return {
    nodesById,
    downstreamByBlocker,
    upstreamByBlocked,
    dependencyEdgesByPair,
    parentsByChild,
    childrenByParent,
    hierarchyEdges,
    artifactsByItemId,
  };
}

function getPairEvidenceIds(
  graph: DependencyGraph,
  blockerId: string,
  blockedId: string,
): string[] {
  const edges = graph.dependencyEdgesByPair[`${blockerId}->${blockedId}`] ?? [];
  const ids: string[] = [];
  for (const edge of edges) {
    for (const id of edge.evidenceIds) {
      if (!ids.includes(id)) ids.push(id);
    }
  }
  return ids;
}

interface BfsQueueEntry {
  nodeId: string;
  hop: number;
  path: string[];
  evidenceIds: string[];
}

function runBoundedBfs(params: {
  graph: DependencyGraph;
  rootId: string;
  direction: 'upstream' | 'downstream';
  maxDepth: number;
  maxNodes: number;
}): {
  hops: TraversedHopNode[];
  paths: DependencyPath[];
  cycles: CycleDetection[];
  truncated: boolean;
  truncationReasons: TruncationReason[];
  evidenceIds: string[];
} {
  const { graph, rootId, direction, maxDepth, maxNodes } = params;
  const adjacency =
    direction === 'downstream' ? graph.downstreamByBlocker : graph.upstreamByBlocked;

  const hops: TraversedHopNode[] = [];
  const paths: DependencyPath[] = [];
  const cycles: CycleDetection[] = [];
  const truncationReasons: TruncationReason[] = [];
  const allEvidenceIds: string[] = [];
  const visited = new Set<string>([rootId]);

  const queue: BfsQueueEntry[] = [{ nodeId: rootId, hop: 0, path: [rootId], evidenceIds: [] }];

  const addTruncation = (reason: TruncationReason) => {
    if (!truncationReasons.includes(reason)) truncationReasons.push(reason);
  };

  while (queue.length > 0) {
    const current = queue.shift()!;
    const neighbors = adjacency[current.nodeId] ?? [];
    if (neighbors.length === 0) continue;

    if (current.hop >= maxDepth) {
      addTruncation('DEPTH_LIMIT_REACHED');
      continue;
    }

    for (const nextId of neighbors) {
      const pairEv =
        direction === 'downstream'
          ? getPairEvidenceIds(graph, current.nodeId, nextId)
          : getPairEvidenceIds(graph, nextId, current.nodeId);

      // Cycle detection when nextId is already on the active path (including self/2-node cycle)
      if (current.path.includes(nextId)) {
        cycles.push({
          fromId: current.nodeId,
          toId: nextId,
          path: [...current.path, nextId],
          evidenceIds: pairEv,
        });
        for (const id of pairEv) {
          if (!allEvidenceIds.includes(id)) allEvidenceIds.push(id);
        }
        continue;
      }

      // Duplicate suppression for already-visited DAG diamonds
      if (visited.has(nextId)) {
        continue;
      }

      if (hops.length >= maxNodes) {
        addTruncation('NODE_LIMIT_REACHED');
        continue;
      }

      visited.add(nextId);
      const nextPath = [...current.path, nextId];
      const nextEv = Array.from(new Set([...current.evidenceIds, ...pairEv]));
      const item = graph.nodesById[nextId];

      if (item) {
        hops.push({
          itemId: nextId,
          item,
          hop: current.hop + 1,
          path: nextPath,
          edgeEvidenceIds: pairEv,
        });
        paths.push({
          nodes: nextPath,
          evidenceIds: nextEv,
        });
        for (const id of nextEv) {
          if (!allEvidenceIds.includes(id)) allEvidenceIds.push(id);
        }
      }

      queue.push({
        nodeId: nextId,
        hop: current.hop + 1,
        path: nextPath,
        evidenceIds: nextEv,
      });
    }
  }

  return {
    hops,
    paths,
    cycles,
    truncated: truncationReasons.length > 0,
    truncationReasons,
    evidenceIds: allEvidenceIds,
  };
}

export function detectSharedBlockers(
  graph: DependencyGraph,
  options: DependencyTraversalOptions = {},
): SharedBlockerInfo[] {
  const maxDepth = options.maxDepth ?? DEFAULT_MAX_TRAVERSAL_DEPTH;
  const maxNodes = options.maxNodes ?? DEFAULT_MAX_TRAVERSAL_NODES;
  const shared: SharedBlockerInfo[] = [];

  const candidateIds = Object.keys(graph.downstreamByBlocker).sort();
  for (const blockerId of candidateIds) {
    const blocker = graph.nodesById[blockerId];
    if (!blocker) continue;
    const bfs = runBoundedBfs({
      graph,
      rootId: blockerId,
      direction: 'downstream',
      maxDepth,
      maxNodes,
    });
    if (bfs.hops.length >= 2) {
      shared.push({
        blockerId,
        blocker,
        downstreamItemIds: bfs.hops.map((h) => h.itemId),
        downstreamCount: bfs.hops.length,
        evidenceIds: bfs.evidenceIds,
      });
    }
  }

  return shared.sort((a, b) => {
    if (b.downstreamCount !== a.downstreamCount) {
      return b.downstreamCount - a.downstreamCount;
    }
    return a.blockerId.localeCompare(b.blockerId);
  });
}

export function traverseDependencies(
  graph: DependencyGraph,
  rootIdOrKey: string,
  options: DependencyTraversalOptions = {},
  registry?: EvidenceRegistry,
): DependencyTraversalResult {
  const maxDepth = Math.max(0, options.maxDepth ?? DEFAULT_MAX_TRAVERSAL_DEPTH);
  const maxNodes = Math.max(0, options.maxNodes ?? DEFAULT_MAX_TRAVERSAL_NODES);

  const rootId = resolveGraphNodeId(graph, rootIdOrKey) ?? rootIdOrKey;
  const rootItem = graph.nodesById[rootId] ?? null;

  const upstream = runBoundedBfs({
    graph,
    rootId,
    direction: 'upstream',
    maxDepth,
    maxNodes,
  });
  const downstream = runBoundedBfs({
    graph,
    rootId,
    direction: 'downstream',
    maxDepth,
    maxNodes,
  });

  const parentIds = [...(graph.parentsByChild[rootId] ?? [])];
  const childIds = [...(graph.childrenByParent[rootId] ?? [])];
  const hierarchyEvidenceIds: string[] = [];
  for (const hEdge of graph.hierarchyEdges) {
    if (hEdge.toId === rootId || hEdge.fromId === rootId) {
      for (const id of hEdge.evidenceIds) {
        if (!hierarchyEvidenceIds.includes(id)) hierarchyEvidenceIds.push(id);
      }
    }
  }

  const cyclesDetected = [...upstream.cycles, ...downstream.cycles];
  const truncationReasons: TruncationReason[] = Array.from(
    new Set([...upstream.truncationReasons, ...downstream.truncationReasons]),
  );

  const combinedEvidence = Array.from(
    new Set([...upstream.evidenceIds, ...downstream.evidenceIds, ...hierarchyEvidenceIds]),
  );
  const validatedEvidence = registry
    ? filterValidEvidenceIds(combinedEvidence, registry)
    : combinedEvidence;

  const sharedBlockers = detectSharedBlockers(graph, { maxDepth, maxNodes }).filter(
    (sb) => upstream.hops.some((u) => u.itemId === sb.blockerId) || sb.blockerId === rootId,
  );

  return {
    rootId,
    rootItem,
    upstreamBlockers: upstream.hops,
    downstreamImpacted: downstream.hops,
    upstreamPaths: upstream.paths,
    downstreamPaths: downstream.paths,
    hierarchyContext: {
      parentIds,
      childIds,
      evidenceIds: hierarchyEvidenceIds,
    },
    sharedBlockers,
    cyclesDetected,
    truncated: truncationReasons.length > 0,
    truncationReasons,
    evidenceIds: validatedEvidence,
  };
}
