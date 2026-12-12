import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Background,
  BackgroundVariant,
  Controls,
  Edge,
  MarkerType,
  Node,
  ReactFlow,
  ReactFlowInstance,
} from '@xyflow/react';
import { Maximize2 } from 'lucide-react';
import { DependencyEdge, WorkItemMapSnapshot } from '@shared/schemas';
import { DependencyNode, ShipSignalNodeData } from './DependencyNode';
import { BadgeTone, statusCategoryToTone } from './StatusBadge';

type CanvasLens = 'all' | 'blockers' | 'artifacts';

interface DependencyCanvasProps {
  snapshot: WorkItemMapSnapshot;
  selectedNodeId: string | null;
  highlightedEvidenceId: string | null;
  onSelectNode: (nodeId: string | null, evidenceIds: string[]) => void;
}

const NODE_TYPES = {
  shipsignal: DependencyNode,
};

function edgeStrokeColor(relation: DependencyEdge['relation']): string {
  switch (relation) {
    case 'BLOCKED_BY':
    case 'BLOCKS':
      return '#C9372C';
    case 'PARENT_OF':
      return '#44546F';
    case 'DEPLOYED_BY':
      return '#B65C02';
    case 'IMPLEMENTS':
    case 'COMMITTED_TO':
      return '#0C66E4';
    case 'DOCUMENTS':
    default:
      return '#1F845A';
  }
}

export const DependencyCanvas: React.FC<DependencyCanvasProps> = ({
  snapshot,
  selectedNodeId,
  highlightedEvidenceId,
  onSelectNode,
}) => {
  const [lens, setLens] = useState<CanvasLens>('all');
  const [rfInstance, setRfInstance] = useState<ReactFlowInstance<Node<ShipSignalNodeData>> | null>(
    null,
  );

  const fitGraph = useCallback(() => {
    rfInstance?.fitView({ padding: 0.18, duration: 200 });
  }, [rfInstance]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        fitGraph();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [fitGraph]);

  const { nodes, edges } = useMemo(() => {
    const targetItem = snapshot.workItems.find((w) => w.role === 'target') ?? snapshot.workItems[0];
    const parentItems = snapshot.workItems.filter((w) => w.role === 'parent');
    const blockerItems = snapshot.workItems.filter((w) => w.role === 'blocker');
    const visibleArtifacts = lens === 'blockers' ? [] : snapshot.artifacts;
    const visibleBlockers = lens === 'artifacts' ? [] : blockerItems;

    // Partition blockers into direct (connected to target) and 2-hop upstream
    const directBlockerIds = new Set(
      snapshot.edges
        .filter((e) => e.relation === 'BLOCKED_BY' && e.sourceId === targetItem.id)
        .map((e) => e.targetId),
    );
    const directBlockers = visibleBlockers.filter((b) => directBlockerIds.has(b.id));
    const upstreamBlockers = visibleBlockers.filter((b) => !directBlockerIds.has(b.id));

    const flowNodes: Array<Node<ShipSignalNodeData>> = [];

    const makeWorkNode = (
      item: (typeof snapshot.workItems)[number],
      x: number,
      y: number,
    ): Node<ShipSignalNodeData> => {
      const isHighlightedByEvidence = Boolean(
        highlightedEvidenceId && item.evidenceIds.includes(highlightedEvidenceId),
      );
      return {
        id: item.id,
        type: 'shipsignal',
        position: { x, y },
        data: {
          entityType: 'work_item',
          role: item.role,
          codeLabel: item.key,
          title: item.summary,
          subtitle: `${item.issueType} · ${item.assignee}${item.teamName ? ` · ${item.teamName}` : ''}`,
          statusLabel: item.status,
          tone: statusCategoryToTone(item.statusCategory),
          evidenceIds: item.evidenceIds,
          isSelected: selectedNodeId === item.id,
          isHighlightedByEvidence,
        },
      };
    };

    // Center column: Parent top, Target center
    const centerX = 360;
    const targetY = 230;

    if (parentItems.length > 0 && lens !== 'artifacts') {
      parentItems.forEach((p, idx) => {
        flowNodes.push(makeWorkNode(p, centerX + idx * 300, 30));
      });
    }

    flowNodes.push(makeWorkNode(targetItem, centerX, targetY));

    // Left columns: Blockers flowing into Target
    directBlockers.forEach((b, idx) => {
      const offsetY = targetY + (idx - (directBlockers.length - 1) / 2) * 180;
      flowNodes.push(makeWorkNode(b, 20, offsetY));
    });

    upstreamBlockers.forEach((b, idx) => {
      const offsetY = targetY + 140 + idx * 175;
      flowNodes.push(makeWorkNode(b, -300, offsetY));
    });

    // Right column: Linked PRs, Commits, Deployments, Confluence Pages
    visibleArtifacts.forEach((art, idx) => {
      const isHighlightedByEvidence = Boolean(
        highlightedEvidenceId && art.evidenceIds.includes(highlightedEvidenceId),
      );
      const startY = Math.max(20, targetY - ((visibleArtifacts.length - 1) * 155) / 2);
      const codeLabel =
        art.kind === 'pull_request'
          ? art.title.match(/PR #\d+/)?.[0] ?? 'PR'
          : art.kind === 'commit'
            ? art.subtitle.split('·').pop()?.trim() ?? 'SHA'
            : art.kind === 'deployment'
              ? 'DEPLOY'
              : 'WIKI';

      flowNodes.push({
        id: art.id,
        type: 'shipsignal',
        position: { x: 720, y: startY + idx * 155 },
        data: {
          entityType: 'artifact',
          artifactKind: art.kind,
          codeLabel,
          title: art.title,
          subtitle: art.subtitle,
          statusLabel: art.state,
          tone: art.stateTone as BadgeTone,
          evidenceIds: art.evidenceIds,
          isSelected: selectedNodeId === art.id,
          isHighlightedByEvidence,
        },
      });
    });

    const visibleNodeIds = new Set(flowNodes.map((n) => n.id));
    const flowEdges: Edge[] = snapshot.edges
      .filter((e) => visibleNodeIds.has(e.sourceId) && visibleNodeIds.has(e.targetId))
      .map((edge) => {
        const stroke = edgeStrokeColor(edge.relation);
        const isParent = edge.relation === 'PARENT_OF';
        const isBlocked = edge.relation === 'BLOCKED_BY';
        const isHighlighted =
          selectedNodeId === edge.sourceId ||
          selectedNodeId === edge.targetId ||
          Boolean(highlightedEvidenceId && edge.evidenceIds.includes(highlightedEvidenceId));

        return {
          id: edge.id,
          source: edge.sourceId,
          target: edge.targetId,
          sourceHandle: isParent ? 'bottom' : undefined,
          targetHandle: isParent ? 'top' : undefined,
          label: edge.label,
          type: 'smoothstep',
          animated: isBlocked,
          style: {
            stroke,
            strokeWidth: isHighlighted ? 2.4 : 1.6,
            strokeDasharray: edge.relation === 'DOCUMENTS' ? '5 4' : undefined,
          },
          labelStyle: {
            fill: stroke,
            fontSize: 10,
            fontWeight: 700,
            fontFamily: 'var(--ss-font-mono)',
          },
          labelBgStyle: {
            fill: '#FFFFFF',
            fillOpacity: 0.94,
          },
          labelBgPadding: [4, 2] as [number, number],
          markerEnd: {
            type: MarkerType.ArrowClosed,
            width: 16,
            height: 16,
            color: stroke,
          },
        };
      });

    return { nodes: flowNodes, edges: flowEdges };
  }, [snapshot, lens, selectedNodeId, highlightedEvidenceId]);

  useEffect(() => {
    const timer = setTimeout(() => {
      rfInstance?.fitView({ padding: 0.16, duration: 180 });
    }, 60);
    return () => clearTimeout(timer);
  }, [snapshot.targetKey, lens, rfInstance]);

  return (
    <div className="relative flex h-full w-full flex-col">
      {/* Canvas Filter & Legend Sub-toolbar */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 border-b px-3 py-2"
        style={{
          backgroundColor: 'var(--ss-bg-surface)',
          borderColor: 'var(--ss-border-default)',
        }}
      >
        <div className="flex items-center gap-1.5" role="group" aria-label="Dependency canvas lens">
          {(
            [
              { id: 'all', label: `All Nodes (${snapshot.workItems.length + snapshot.artifacts.length})` },
              {
                id: 'blockers',
                label: `Blockers & Parent (${snapshot.workItems.filter((w) => w.role === 'blocker').length})`,
              },
              {
                id: 'artifacts',
                label: `Code & Docs (${snapshot.artifacts.length})`,
              },
            ] as Array<{ id: CanvasLens; label: string }>
          ).map((item) => {
            const active = lens === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setLens(item.id)}
                aria-pressed={active}
                className="cursor-pointer rounded border px-2.5 py-1 text-[12px] font-semibold transition-colors duration-150"
                style={{
                  borderColor: active ? 'var(--ss-accent)' : 'var(--ss-border-default)',
                  backgroundColor: active ? 'var(--ss-accent-subtle)' : 'var(--ss-bg-surface)',
                  color: active ? 'var(--ss-accent-ink)' : 'var(--ss-ink-secondary)',
                }}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3 text-[11px]" style={{ color: 'var(--ss-ink-secondary)' }}>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#C9372C]" aria-hidden="true" />
            BLOCKED_BY
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#0C66E4]" aria-hidden="true" />
            Code / PR / Commit
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#1F845A]" aria-hidden="true" />
            Confluence
          </span>
          <button
            type="button"
            onClick={fitGraph}
            className="inline-flex cursor-pointer items-center gap-1 rounded border px-2 py-0.5 text-[11px] font-semibold hover:bg-[#F7F8F9]"
            style={{
              borderColor: 'var(--ss-border-default)',
              color: 'var(--ss-ink-primary)',
            }}
            title="Fit graph to view (Shortcut: F)"
          >
            <Maximize2 className="h-3 w-3" aria-hidden="true" />
            Fit (F)
          </button>
        </div>
      </div>

      {/* React Flow Canvas */}
      <div className="flex-1" style={{ backgroundColor: 'var(--ss-bg-canvas)' }}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={NODE_TYPES}
          onInit={setRfInstance}
          onNodeClick={(_, node) => {
            onSelectNode(node.id, node.data.evidenceIds);
          }}
          onPaneClick={() => onSelectNode(null, [])}
          fitView
          minZoom={0.35}
          maxZoom={1.5}
          proOptions={{ hideAttribution: true }}
        >
          <Background variant={BackgroundVariant.Dots} gap={18} size={1.2} color="#CBD2DC" />
          <Controls showInteractive={false} />
        </ReactFlow>
      </div>
    </div>
  );
};
