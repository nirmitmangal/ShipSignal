import React from 'react';
import { Handle, NodeProps, Position } from '@xyflow/react';
import {
  BookOpen,
  GitCommitHorizontal,
  GitPullRequest,
  Layers,
  OctagonAlert,
  Rocket,
  ShieldCheck,
  Target,
} from 'lucide-react';
import { DevArtifactKind, WorkItemNode } from '@shared/schemas';
import { BadgeTone, StatusBadge } from './StatusBadge';

export interface ShipSignalNodeData extends Record<string, unknown> {
  entityType: 'work_item' | 'artifact';
  role?: WorkItemNode['role'];
  artifactKind?: DevArtifactKind;
  codeLabel: string;
  title: string;
  subtitle: string;
  statusLabel: string;
  tone: BadgeTone;
  evidenceIds: string[];
  isSelected: boolean;
  isHighlightedByEvidence: boolean;
}

const TONE_BORDER_COLOR: Record<BadgeTone, string> = {
  blocked: '#C9372C',
  caution: '#B65C02',
  ready: '#1F845A',
  info: '#0C66E4',
  neutral: '#8590A2',
};

function renderNodeIcon(data: ShipSignalNodeData) {
  if (data.entityType === 'work_item') {
    if (data.role === 'target') return <Target className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
    if (data.role === 'parent') return <Layers className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
    return <OctagonAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
  }
  switch (data.artifactKind) {
    case 'pull_request':
      return <GitPullRequest className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
    case 'commit':
      return <GitCommitHorizontal className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
    case 'deployment':
      return <Rocket className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
    case 'confluence_page':
    default:
      return <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
  }
}

function roleTagLabel(data: ShipSignalNodeData): string {
  if (data.entityType === 'work_item') {
    if (data.role === 'target') return 'ASSIGNED TARGET';
    if (data.role === 'parent') return 'PARENT EPIC';
    return 'UPSTREAM BLOCKER';
  }
  switch (data.artifactKind) {
    case 'pull_request':
      return 'PULL REQUEST';
    case 'commit':
      return 'COMMIT';
    case 'deployment':
      return 'DEPLOYMENT';
    case 'confluence_page':
    default:
      return 'CONFLUENCE';
  }
}

export const DependencyNode: React.FC<NodeProps> = ({ data }) => {
  const nodeData = data as ShipSignalNodeData;
  const activeBorder = nodeData.isSelected || nodeData.isHighlightedByEvidence;
  const accentStrip = TONE_BORDER_COLOR[nodeData.tone];

  return (
    <div
      className="w-[272px] rounded-md border bg-white text-left transition-all duration-150"
      style={{
        borderColor: activeBorder ? 'var(--ss-accent)' : 'var(--ss-border-default)',
        borderLeftWidth: '4px',
        borderLeftColor: accentStrip,
        boxShadow: activeBorder
          ? '0 0 0 2px rgba(12, 102, 228, 0.22), 0 4px 12px rgba(9, 30, 66, 0.08)'
          : '0 1px 3px rgba(9, 30, 66, 0.06)',
      }}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!h-2 !w-2 !border !border-white !bg-[#626F86]"
      />
      <Handle
        type="target"
        position={Position.Top}
        id="top"
        className="!h-2 !w-2 !border !border-white !bg-[#626F86]"
      />

      <div className="px-3 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <div
            className="flex items-center gap-1.5 text-[11px] font-bold tracking-wide uppercase"
            style={{
              color:
                nodeData.role === 'target'
                  ? 'var(--ss-accent)'
                  : nodeData.tone === 'blocked'
                    ? 'var(--ss-status-blocked)'
                    : 'var(--ss-ink-secondary)',
            }}
          >
            {renderNodeIcon(nodeData)}
            <span>{roleTagLabel(nodeData)}</span>
          </div>
          <span
            className="font-mono-tech rounded px-1.5 py-0.5 text-[11px] font-semibold"
            style={{
              backgroundColor: 'var(--ss-bg-subtle)',
              color: 'var(--ss-ink-primary)',
            }}
          >
            {nodeData.codeLabel}
          </span>
        </div>

        <p
          className="mt-1.5 line-clamp-2 text-[13px] font-semibold leading-snug"
          style={{ color: 'var(--ss-ink-primary)' }}
        >
          {nodeData.title}
        </p>

        <p className="mt-1 truncate text-[12px]" style={{ color: 'var(--ss-ink-muted)' }}>
          {nodeData.subtitle}
        </p>

        <div className="mt-2.5 flex items-center justify-between gap-2 border-t pt-2" style={{ borderColor: 'var(--ss-border-default)' }}>
          <StatusBadge compact tone={nodeData.tone} label={nodeData.statusLabel} />
          <span
            className="font-mono-tech inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium"
            style={{
              backgroundColor: 'var(--ss-accent-subtle)',
              color: 'var(--ss-accent-ink)',
            }}
            title="Verified Evidence Reference"
          >
            <ShieldCheck className="h-3 w-3" aria-hidden="true" />
            {nodeData.evidenceIds[0]}
          </span>
        </div>
      </div>

      <Handle
        type="source"
        position={Position.Right}
        className="!h-2 !w-2 !border !border-white !bg-[#626F86]"
      />
      <Handle
        type="source"
        position={Position.Bottom}
        id="bottom"
        className="!h-2 !w-2 !border !border-white !bg-[#626F86]"
      />
    </div>
  );
};
