import React from 'react';
import { BaseEdge, Edge, EdgeLabelRenderer, EdgeProps, getSmoothStepPath } from '@xyflow/react';
import { EvidenceReference } from '@shared/schemas';

export type RelationshipEdgeCategory =
  'BLOCKED_BY' | 'BLOCKS' | 'PARENT' | 'CHILD' | 'LINKED_ARTIFACT';

export interface RelationshipEdgeData extends Record<string, unknown> {
  category: RelationshipEdgeCategory;
  label: string;
  explanation: string;
  evidence: EvidenceReference;
  isInspected?: boolean;
  onInspectEdge?: (edgeInfo: {
    id: string;
    label: string;
    explanation: string;
    evidence: EvidenceReference;
  }) => void;
}

export type ShipSignalEdge = Edge<RelationshipEdgeData, 'relationship'>;

export const RelationshipEdge: React.FC<EdgeProps<ShipSignalEdge>> = ({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  markerEnd,
  data,
}) => {
  const [edgePath, labelX, labelY] = getSmoothStepPath({
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    borderRadius: 8,
  });

  const category = data?.category ?? 'PARENT';
  const isBlockedBy = category === 'BLOCKED_BY';
  const isBlocks = category === 'BLOCKS';
  const isDependency = isBlockedBy || isBlocks;
  const isArtifact = category === 'LINKED_ARTIFACT';
  const isHierarchy = category === 'PARENT' || category === 'CHILD';
  const isInspected = Boolean(data?.isInspected);

  const strokeColor = isBlockedBy
    ? '#C9372C'
    : isBlocks
      ? '#B45309'
      : isArtifact
        ? '#0C66E4'
        : '#626F86';

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        markerEnd={markerEnd}
        style={{
          stroke: strokeColor,
          strokeWidth: isDependency || isInspected ? 2.25 : 1.5,
          strokeDasharray: isHierarchy ? '4 4' : isArtifact ? '5 4' : undefined,
        }}
      />

      {data && (
        <EdgeLabelRenderer>
          <div
            style={{
              position: 'absolute',
              transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
              pointerEvents: 'all',
            }}
          >
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                data.onInspectEdge?.({
                  id,
                  label: data.label,
                  explanation: data.explanation,
                  evidence: data.evidence,
                });
              }}
              className={`font-mono-tech rounded-[4px] border px-2 py-0.5 text-[10px] font-bold tracking-wide transition-transform hover:scale-[1.03] ${
                isBlockedBy
                  ? 'border-[#FFD5D2] bg-[#FFECEB] text-[#C9372C]'
                  : isBlocks
                    ? 'border-[#FEDEC8] bg-[#FFF3EB] text-[#9E3E00]'
                    : isArtifact
                      ? 'border-[#CCE0FF] bg-[#E9F2FF] text-[#0055CC]'
                      : 'border-[#DFE1E6] bg-white text-[#44546F]'
              } ${isInspected ? 'ring-2 ring-[#0C66E4]' : ''}`}
              title="Click to inspect relationship evidence"
            >
              {data.label}
            </button>
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
};
