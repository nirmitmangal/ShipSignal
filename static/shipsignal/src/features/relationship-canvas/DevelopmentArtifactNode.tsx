import React from 'react';
import { Handle, Node, NodeProps, Position } from '@xyflow/react';
import { GitCommitHorizontal, GitPullRequest, Package, Rocket } from 'lucide-react';
import { DevelopmentArtifact } from '@shared/schemas';
import { getJiraStatusStyle } from '../../lib/format/status';

export interface DevelopmentArtifactNodeData extends Record<string, unknown> {
  artifact: DevelopmentArtifact;
  isInspected: boolean;
}

export type DevelopmentArtifactFlowNode = Node<DevelopmentArtifactNodeData, 'artifact'>;

function renderArtifactIcon(type: DevelopmentArtifact['type']) {
  switch (type) {
    case 'pull_request':
      return <GitPullRequest className="h-3.5 w-3.5 text-[#44546F]" aria-hidden="true" />;
    case 'commit':
      return <GitCommitHorizontal className="h-3.5 w-3.5 text-[#44546F]" aria-hidden="true" />;
    case 'deployment':
      return <Rocket className="h-3.5 w-3.5 text-[#44546F]" aria-hidden="true" />;
    default:
      return <Package className="h-3.5 w-3.5 text-[#44546F]" aria-hidden="true" />;
  }
}

export const DevelopmentArtifactNode: React.FC<NodeProps<DevelopmentArtifactFlowNode>> = ({
  data,
}) => {
  const { artifact, isInspected } = data;
  const stateStyle = getJiraStatusStyle(artifact.state ?? 'Linked');

  return (
    <div
      className="w-[264px] overflow-hidden rounded-[6px] bg-[#FAFBFC] transition-shadow duration-[180ms]"
      style={{
        border: `${isInspected ? '2px' : '1px'} dashed ${isInspected ? '#0C66E4' : '#8590A2'}`,
        boxShadow: isInspected
          ? '0 0 0 3px rgba(12, 102, 228, 0.16)'
          : '0 2px 6px rgba(9, 30, 66, 0.04)',
      }}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!h-2 !w-2 !border !border-white !bg-[#8590A2]"
      />
      <Handle
        id="top-target"
        type="target"
        position={Position.Top}
        className="!h-2 !w-2 !border !border-white !bg-[#8590A2]"
      />

      <div className="flex items-center justify-between border-b border-[#DFE1E6] bg-[#F1F2F4] px-3 py-1.5">
        <div className="flex items-center gap-1.5">
          {renderArtifactIcon(artifact.type)}
          <span className="text-[10px] font-bold tracking-[0.06em] uppercase text-[#44546F]">
            {artifact.type.replace('_', ' ')}
          </span>
        </div>
        <span className="font-mono-tech text-[11px] font-semibold text-[#172B4D]">
          {artifact.source.sourceId}
        </span>
      </div>

      <div className="p-3">
        <p className="line-clamp-2 text-[13px] leading-[1.35] font-semibold text-[#172B4D]">
          {artifact.title}
        </p>

        <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px]">
          <span className="font-mono-tech truncate rounded-[4px] border border-[#DFE1E6] bg-white px-1.5 py-0.5 text-[10px] text-[#44546F]">
            {artifact.repository?.name ?? 'repository'}
          </span>

          <span
            className="rounded-[4px] border px-1.5 py-0.5 text-[10px] font-semibold"
            style={{
              backgroundColor: stateStyle.bg,
              color: stateStyle.text,
              borderColor: stateStyle.border,
            }}
          >
            {artifact.state ?? 'Linked'}
          </span>
        </div>

        <div className="mt-2 border-t border-[#DFE1E6] pt-1.5 text-[10px] font-medium text-[#626F86]">
          {artifact.source.sourceType === 'recorded_replay'
            ? 'Replayed artifact capture'
            : artifact.synthetic === true || artifact.source.sourceType === 'synthetic_mock'
              ? 'Simulated record · no external link target'
              : 'Live Teamwork Graph artifact'}
        </div>
      </div>
    </div>
  );
};
