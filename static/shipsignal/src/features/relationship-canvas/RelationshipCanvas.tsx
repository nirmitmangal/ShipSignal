import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Background,
  BackgroundVariant,
  MarkerType,
  Node,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
} from '@xyflow/react';
import { motion } from 'motion/react';
import { GitBranch, Info, X } from 'lucide-react';
import { EvidenceReference, WorkItemContext } from '@shared/schemas';
import { EmptyState } from '../../components/EmptyState';
import { ErrorState } from '../../components/ErrorState';
import { LoadingState } from '../../components/LoadingState';
import { CanvasControls } from './CanvasControls';
import { DevelopmentArtifactFlowNode, DevelopmentArtifactNode } from './DevelopmentArtifactNode';
import { RelationshipEdge, ShipSignalEdge } from './RelationshipEdge';
import { WorkItemFlowNode, WorkItemNode, WorkItemNodeVariant } from './WorkItemNode';

interface RelationshipCanvasProps {
  context?: WorkItemContext;
  isLoading: boolean;
  error?: { code: string; message: string; retryable?: boolean };
  focusRequestCounter: number;
  onRetry: () => void;
  onResetScenario?: () => void;
  resetLabel?: string;
  onHighlightEvidence?: (sourceId: string) => void;
}

type ShipSignalNode = WorkItemFlowNode | DevelopmentArtifactFlowNode;

interface InspectedItem {
  kind: 'node' | 'edge';
  title: string;
  subtitle: string;
  detail: string;
  evidence: EvidenceReference;
}

const NODE_TYPES = {
  workItem: WorkItemNode,
  artifact: DevelopmentArtifactNode,
};

const EDGE_TYPES = {
  relationship: RelationshipEdge,
};

const SELECTED_POS = { x: 240, y: 200 };
const WORK_ITEM_WIDTH = 276;

const RelationshipCanvasInner: React.FC<RelationshipCanvasProps> = ({
  context,
  isLoading,
  error,
  focusRequestCounter,
  onRetry,
  onResetScenario,
  resetLabel,
  onHighlightEvidence,
}) => {
  const { fitView, setCenter } = useReactFlow();
  const canvasContainerRef = useRef<HTMLDivElement | null>(null);
  const [inspectionState, setInspectionState] = useState<{
    issueId: string;
    item: InspectedItem;
    nodeId: string | null;
    edgeId: string | null;
  } | null>(null);

  const selectedIssueId = context?.workItem.id ?? context?.workItem.key ?? 'selected';
  const activeInspection =
    inspectionState && inspectionState.issueId === selectedIssueId ? inspectionState : null;
  const inspected = activeInspection?.item ?? null;
  const inspectedNodeId = activeInspection?.nodeId ?? null;
  const inspectedEdgeId = activeInspection?.edgeId ?? null;

  const handleInspectEdge = useCallback(
    (edgeInfo: { id: string; label: string; explanation: string; evidence: EvidenceReference }) => {
      setInspectionState({
        issueId: selectedIssueId,
        nodeId: null,
        edgeId: edgeInfo.id,
        item: {
          kind: 'edge',
          title: edgeInfo.label,
          subtitle: edgeInfo.evidence.sourceId,
          detail: edgeInfo.explanation,
          evidence: edgeInfo.evidence,
        },
      });
      onHighlightEvidence?.(edgeInfo.evidence.sourceId);
    },
    [onHighlightEvidence, selectedIssueId],
  );

  const { nodes, edges } = useMemo<{ nodes: ShipSignalNode[]; edges: ShipSignalEdge[] }>(() => {
    if (!context) return { nodes: [], edges: [] };

    const builtNodes: ShipSignalNode[] = [];
    const builtEdges: ShipSignalEdge[] = [];

    const parentRel = context.relationships.find(
      (rel) => rel.kind === 'PARENT' && rel.toId === context.workItem.id,
    );
    const parentItem = parentRel
      ? context.relatedItems.find((item) => item.id === parentRel.fromId)
      : undefined;

    const blockerRels = context.relationships.filter((rel) => rel.kind === 'BLOCKED_BY');
    const blockerEntries = blockerRels
      .map((rel) => ({
        rel,
        item: context.relatedItems.find((item) => item.id === rel.toId),
      }))
      .filter(
        (
          entry,
        ): entry is { rel: (typeof blockerRels)[number]; item: NonNullable<typeof entry.item> } =>
          Boolean(entry.item),
      );

    if (parentRel && parentItem) {
      const parentId = parentItem.id ?? parentItem.key ?? 'parent';
      builtNodes.push({
        id: parentId,
        type: 'workItem',
        position: { x: SELECTED_POS.x, y: 12 },
        data: {
          item: parentItem,
          variant: 'parent' as WorkItemNodeVariant,
          isInspected: inspectedNodeId === parentId,
        },
      });

      const edgeId = `edge-parent-${parentId}`;
      builtEdges.push({
        id: edgeId,
        source: parentId,
        target: selectedIssueId,
        type: 'relationship',
        markerEnd: { type: MarkerType.ArrowClosed, color: '#626F86', width: 16, height: 16 },
        data: {
          category: 'PARENT',
          label: 'PARENT',
          explanation: `${parentItem.key ?? parentId} is the parent item containing ${context.workItem.key ?? selectedIssueId}.`,
          evidence: parentRel.evidence,
          isInspected: inspectedEdgeId === edgeId,
          onInspectEdge: handleInspectEdge,
        },
      });
    }

    builtNodes.push({
      id: selectedIssueId,
      type: 'workItem',
      position: SELECTED_POS,
      data: {
        item: context.workItem,
        variant: 'selected' as WorkItemNodeVariant,
        isInspected: inspectedNodeId === selectedIssueId,
      },
    });

    const blockerSpread = 324;
    const blockerStartX = SELECTED_POS.x - ((blockerEntries.length - 1) * blockerSpread) / 2;
    let blockerMaxRight = SELECTED_POS.x + WORK_ITEM_WIDTH;

    blockerEntries.forEach(({ rel, item }, index) => {
      const blockerId = item.id ?? item.key ?? `blocker-${index}`;
      const blockerX = blockerStartX + index * blockerSpread;
      blockerMaxRight = Math.max(blockerMaxRight, blockerX + WORK_ITEM_WIDTH);
      builtNodes.push({
        id: blockerId,
        type: 'workItem',
        position: { x: blockerX, y: 410 },
        data: {
          item,
          variant: 'blocker' as WorkItemNodeVariant,
          isInspected: inspectedNodeId === blockerId,
        },
      });

      const edgeId = `edge-blocked-${blockerId}`;
      builtEdges.push({
        id: edgeId,
        source: selectedIssueId,
        target: blockerId,
        type: 'relationship',
        markerEnd: { type: MarkerType.ArrowClosed, color: '#C9372C', width: 18, height: 18 },
        data: {
          category: 'BLOCKED_BY',
          label: 'BLOCKED_BY',
          explanation: `${context.workItem.key ?? selectedIssueId} is blocked by ${item.key ?? blockerId} ("${item.summary}").`,
          evidence: rel.evidence,
          isInspected: inspectedEdgeId === edgeId,
          onInspectEdge: handleInspectEdge,
        },
      });
    });

    const artifactX = Math.max(SELECTED_POS.x + 490, blockerMaxRight + 165);
    const artifactStepY = 160;
    const artifactStartY = Math.max(
      12,
      SELECTED_POS.y - ((context.artifacts.length - 1) * artifactStepY) / 2,
    );

    context.artifacts.forEach((artifact, index) => {
      const artId = artifact.id;
      builtNodes.push({
        id: artId,
        type: 'artifact',
        position: { x: artifactX, y: artifactStartY + index * artifactStepY },
        data: {
          artifact,
          isInspected: inspectedNodeId === artId,
        },
      });

      const edgeId = `edge-artifact-${artId}`;
      builtEdges.push({
        id: edgeId,
        source: selectedIssueId,
        sourceHandle: 'side-source',
        target: artId,
        type: 'relationship',
        markerEnd: { type: MarkerType.ArrowClosed, color: '#0C66E4', width: 16, height: 16 },
        data: {
          category: 'LINKED_ARTIFACT',
          label: 'LINKED ARTIFACT',
          explanation: `${artifact.type.replace('_', ' ')} ${artifact.source.sourceId} ("${artifact.title}") is linked to ${context.workItem.key ?? selectedIssueId}.`,
          evidence: artifact.source,
          isInspected: inspectedEdgeId === edgeId,
          onInspectEdge: handleInspectEdge,
        },
      });
    });

    return { nodes: builtNodes, edges: builtEdges };
  }, [context, handleInspectEdge, inspectedEdgeId, inspectedNodeId, selectedIssueId]);

  const handleCenterSelected = useCallback(() => {
    setCenter(SELECTED_POS.x + 138, SELECTED_POS.y + 82, { zoom: 1, duration: 220 });
  }, [setCenter]);

  useEffect(() => {
    if (!context) return;
    const timer = window.setTimeout(() => {
      fitView({ padding: 0.24, duration: 220 });
    }, 30);
    return () => window.clearTimeout(timer);
  }, [context, fitView]);

  const hasContext = Boolean(context);

  useEffect(() => {
    if (!hasContext) return;
    const el = canvasContainerRef.current;
    let timer: number | undefined;
    const scheduleFit = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        fitView({ padding: 0.24, duration: 150 });
      }, 90);
    };

    const observer =
      el && typeof ResizeObserver !== 'undefined' ? new ResizeObserver(scheduleFit) : null;
    if (el && observer) {
      observer.observe(el);
    }
    window.addEventListener('resize', scheduleFit);

    return () => {
      window.clearTimeout(timer);
      observer?.disconnect();
      window.removeEventListener('resize', scheduleFit);
    };
  }, [fitView, hasContext, selectedIssueId]);

  useEffect(() => {
    if (focusRequestCounter > 0) {
      handleCenterSelected();
    }
  }, [focusRequestCounter, handleCenterSelected]);

  useEffect(() => {
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setInspectionState(null);
      }
    };
    window.addEventListener('keydown', onEscape);
    return () => window.removeEventListener('keydown', onEscape);
  }, []);

  const handleNodeClick = useCallback(
    (_event: React.MouseEvent, node: Node) => {
      if (!context) return;

      if (node.type === 'artifact') {
        const artifactData = (node as DevelopmentArtifactFlowNode).data.artifact;
        setInspectionState({
          issueId: selectedIssueId,
          edgeId: null,
          nodeId: node.id,
          item: {
            kind: 'node',
            title: `${artifactData.source.sourceId} · ${artifactData.type.replace('_', ' ')}`,
            subtitle: `${artifactData.repository?.name ?? 'repository'} (${artifactData.state ?? 'Linked'})`,
            detail: artifactData.title,
            evidence: artifactData.source,
          },
        });
        onHighlightEvidence?.(artifactData.source.sourceId);
        return;
      }

      const workData = (node as WorkItemFlowNode).data.item;
      setInspectionState({
        issueId: selectedIssueId,
        edgeId: null,
        nodeId: node.id,
        item: {
          kind: 'node',
          title: `${workData.key ?? workData.id} · ${workData.status ?? 'Status unavailable'}`,
          subtitle: `Assignee: ${workData.assignee?.displayName ?? 'Unassigned'}`,
          detail: workData.summary,
          evidence: workData.source,
        },
      });
      onHighlightEvidence?.(workData.source.sourceId);
    },
    [context, onHighlightEvidence, selectedIssueId],
  );

  if (isLoading) {
    return <LoadingState variant="workspace" />;
  }

  if (error) {
    return (
      <ErrorState
        code={error.code}
        message={error.message}
        retryable={error.retryable}
        onRetry={onRetry}
        onResetPreset={onResetScenario}
        resetLabel={resetLabel}
      />
    );
  }

  if (!context) {
    return (
      <div className="flex h-full items-center justify-center p-6">
        <EmptyState
          title="No assigned work items found."
          description="Select an assigned Jira issue from the work rail to inspect its dependency chain and linked artifacts."
        />
      </div>
    );
  }

  const noDependencies = context.relationships.length === 0;
  const noArtifacts = context.artifacts.length === 0;

  return (
    <div className="relative flex h-full w-full flex-col">
      {/* Canvas Subheader */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DFE1E6] bg-white px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <GitBranch className="h-4 w-4 shrink-0 text-[#0C66E4]" aria-hidden="true" />
          <span className="font-mono-tech shrink-0 text-[13px] font-bold text-[#172B4D]">
            {context.workItem.key ?? context.workItem.id}
          </span>
          <span className="truncate text-[13px] font-medium text-[#44546F]">
            {context.workItem.summary}
          </span>
        </div>

        <CanvasControls onCenterSelected={handleCenterSelected} />
      </div>

      {/* Explicit Empty Dependency / Artifact Notices when relationships or artifacts are absent */}
      {(noDependencies || noArtifacts) && (
        <div className="flex flex-wrap items-center gap-2 border-b border-[#DFE1E6] bg-[#F1F2F4] px-4 py-1.5 text-[11px] text-[#44546F]">
          <Info className="h-3.5 w-3.5 shrink-0 text-[#626F86]" aria-hidden="true" />
          {noDependencies && <span>No linked dependencies found.</span>}
          {noDependencies && noArtifacts && <span aria-hidden="true">·</span>}
          {noArtifacts && <span>No linked development artifacts available.</span>}
        </div>
      )}

      {/* @xyflow/react Canvas */}
      <motion.div
        ref={canvasContainerRef}
        key={selectedIssueId}
        initial={{ opacity: 0.72 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
        className="relative min-h-0 flex-1 bg-[#F7F8F9]"
      >
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={NODE_TYPES}
          edgeTypes={EDGE_TYPES}
          style={{ backgroundColor: '#F7F8F9' }}
          onNodeClick={handleNodeClick}
          onPaneClick={() => setInspectionState(null)}
          fitView
          minZoom={0.45}
          maxZoom={1.7}
          nodesDraggable={false}
          nodesConnectable={false}
          proOptions={{ hideAttribution: true }}
        >
          <Background
            variant={BackgroundVariant.Dots}
            gap={20}
            size={1.2}
            bgColor="#F7F8F9"
            color="#CFD5DE"
          />
        </ReactFlow>
      </motion.div>

      {/* Docked Graph Inspection Strip (unobstructed below graph) */}
      {inspected && (
        <div
          role="region"
          aria-label="Selected graph item details"
          className="flex flex-wrap items-center justify-between gap-3 border-t border-[#DFE1E6] bg-white px-4 py-2.5 shadow-[0_-2px_8px_rgba(9,30,66,0.05)]"
        >
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono-tech text-[11px] font-bold text-[#0C66E4]">
                {inspected.title}
              </span>
              <span className="text-[11px] text-[#626F86]">· {inspected.subtitle}</span>
              <span
                className={`rounded-[4px] border px-1.5 py-0.25 text-[10px] font-semibold ${
                  inspected.evidence.sourceType === 'recorded_replay'
                    ? 'border-[#CCE0FF] bg-[#E9F2FF] text-[#0055CC]'
                    : inspected.evidence.synthetic === true ||
                        inspected.evidence.sourceType === 'synthetic_mock'
                      ? 'border-[#F5CD47] bg-[#FFF7D6] text-[#9E3E00]'
                      : 'border-[#BAF3DB] bg-[#DCFFF1] text-[#166B48]'
                }`}
              >
                {inspected.evidence.sourceType === 'recorded_replay'
                  ? 'Replayed capture'
                  : inspected.evidence.synthetic === true ||
                      inspected.evidence.sourceType === 'synthetic_mock'
                    ? 'Simulated record'
                    : 'Live record'}
              </span>
            </div>
            <p className="mt-0.5 truncate text-[12px] text-[#172B4D]">{inspected.detail}</p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span className="font-mono-tech text-[10px] text-[#626F86]">
              Evidence: {inspected.evidence.sourceId} (
              {inspected.evidence.sourceType === 'recorded_replay'
                ? 'Replayed'
                : inspected.evidence.synthetic === true ||
                    inspected.evidence.sourceType === 'synthetic_mock'
                  ? 'Simulated'
                  : 'Live'}
              )
            </span>
            <button
              type="button"
              aria-label="Close graph item inspection"
              onClick={() => setInspectionState(null)}
              className="rounded-[4px] p-1 text-[#626F86] hover:bg-[#F1F2F4] hover:text-[#172B4D]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export const RelationshipCanvas: React.FC<RelationshipCanvasProps> = (props) => (
  <ReactFlowProvider>
    <RelationshipCanvasInner {...props} />
  </ReactFlowProvider>
);
