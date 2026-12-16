import React from 'react';
import { Handle, Node, NodeProps, Position } from '@xyflow/react';
import { AlertTriangle, CornerDownRight, GitFork, Layers, User } from 'lucide-react';
import { AssignedWorkItem } from '@shared/schemas';
import { getJiraStatusStyle, getPriorityStyle } from '../../lib/format/status';

export type WorkItemNodeVariant = 'selected' | 'parent' | 'child' | 'blocker' | 'downstream';

export interface WorkItemNodeData extends Record<string, unknown> {
  item: AssignedWorkItem;
  variant: WorkItemNodeVariant;
  isInspected: boolean;
  sharedBlockerCount?: number;
  hop?: number;
}

export type WorkItemFlowNode = Node<WorkItemNodeData, 'workItem'>;

const VARIANT_META: Record<
  WorkItemNodeVariant,
  {
    eyebrow: string;
    headerBg: string;
    headerInk: string;
    border: string;
    shadow: string;
  }
> = {
  selected: {
    eyebrow: 'Selected Issue',
    headerBg: '#E9F2FF',
    headerInk: '#0055CC',
    border: '#0C66E4',
    shadow: '0 8px 20px rgba(9, 30, 66, 0.10)',
  },
  parent: {
    eyebrow: 'Parent (Hierarchy)',
    headerBg: '#F1F2F4',
    headerInk: '#44546F',
    border: '#B3B9C4',
    shadow: '0 2px 6px rgba(9, 30, 66, 0.05)',
  },
  child: {
    eyebrow: 'Child (Hierarchy)',
    headerBg: '#F1F2F4',
    headerInk: '#44546F',
    border: '#B3B9C4',
    shadow: '0 2px 6px rgba(9, 30, 66, 0.05)',
  },
  blocker: {
    eyebrow: 'Upstream Blocker',
    headerBg: '#FFECEB',
    headerInk: '#C9372C',
    border: '#E27D75',
    shadow: '0 4px 12px rgba(201, 55, 44, 0.08)',
  },
  downstream: {
    eyebrow: 'Downstream Impact',
    headerBg: '#FFF3EB',
    headerInk: '#9E3E00',
    border: '#F1A16D',
    shadow: '0 4px 12px rgba(158, 62, 0, 0.07)',
  },
};

export const WorkItemNode: React.FC<NodeProps<WorkItemFlowNode>> = ({ data }) => {
  const { item, variant, isInspected, sharedBlockerCount, hop } = data;
  const meta = VARIANT_META[variant];
  const statusStyle = getJiraStatusStyle(item.status);
  const priorityStyle = getPriorityStyle(item.priority);
  const key = item.key ?? item.id ?? 'Issue';

  return (
    <div
      className="w-[276px] overflow-hidden rounded-[8px] bg-white transition-shadow duration-[180ms]"
      style={{
        border: `${variant === 'selected' || isInspected ? '2px' : '1px'} solid ${
          isInspected ? '#0C66E4' : meta.border
        }`,
        boxShadow: isInspected ? '0 0 0 3px rgba(12, 102, 228, 0.18)' : meta.shadow,
      }}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!h-2 !w-2 !border !border-white !bg-[#8590A2]"
      />
      <Handle
        id="left-target"
        type="target"
        position={Position.Left}
        className="!h-2 !w-2 !border !border-white !bg-[#8590A2]"
      />

      <div
        className="flex items-center justify-between border-b border-[#DFE1E6] px-3 py-1.5"
        style={{ backgroundColor: meta.headerBg }}
      >
        <div className="flex items-center gap-1.5">
          {variant === 'blocker' ? (
            <AlertTriangle className="h-3.5 w-3.5 text-[#C9372C]" aria-hidden="true" />
          ) : variant === 'downstream' ? (
            <GitFork className="h-3.5 w-3.5 text-[#9E3E00]" aria-hidden="true" />
          ) : variant === 'parent' || variant === 'child' ? (
            <CornerDownRight className="h-3.5 w-3.5 text-[#44546F]" aria-hidden="true" />
          ) : (
            <Layers className="h-3.5 w-3.5 text-[#0055CC]" aria-hidden="true" />
          )}
          <span
            className="text-[10px] font-bold tracking-[0.06em] uppercase"
            style={{ color: meta.headerInk }}
          >
            {meta.eyebrow}
          </span>
        </div>

        <span className="font-mono-tech text-[11px] font-bold text-[#172B4D]">{key}</span>
      </div>

      <div className="p-3">
        <p className="line-clamp-2 text-[13px] leading-[1.4] font-semibold text-[#172B4D]">
          {item.summary}
        </p>

        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <span
            className="rounded-[4px] border px-1.5 py-0.5 text-[10px] font-semibold"
            style={{
              backgroundColor: statusStyle.bg,
              color: statusStyle.text,
              borderColor: statusStyle.border,
            }}
          >
            {statusStyle.label}
          </span>

          {item.priority && (
            <span
              className="rounded-[4px] border px-1.5 py-0.5 text-[10px] font-semibold"
              style={{
                backgroundColor: priorityStyle.bg,
                color: priorityStyle.text,
                borderColor: priorityStyle.border,
              }}
            >
              {priorityStyle.label}
            </span>
          )}

          {typeof sharedBlockerCount === 'number' && sharedBlockerCount >= 2 && (
            <span className="rounded-[4px] border border-[#FFD5D2] bg-[#FFECEB] px-1.5 py-0.5 text-[10px] font-semibold text-[#AE2E24]">
              Shared Blocker · {sharedBlockerCount}
            </span>
          )}

          {typeof hop === 'number' && hop >= 2 && (
            <span className="font-mono-tech rounded-[4px] border border-[#DFE1E6] bg-[#F1F2F4] px-1.5 py-0.5 text-[10px] font-semibold text-[#44546F]">
              Hop {hop}
            </span>
          )}
        </div>

        <div className="mt-2.5 flex items-center justify-between border-t border-[#F1F2F4] pt-2 text-[11px] text-[#626F86]">
          <span className="inline-flex items-center gap-1 truncate">
            <User className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>{item.assignee?.displayName ?? 'Unassigned'}</span>
          </span>
          <span className="font-mono-tech text-[10px] uppercase text-[#626F86]">
            {item.source.sourceType === 'recorded_replay'
              ? 'Replayed'
              : item.synthetic === true || item.source.sourceType === 'synthetic_mock'
                ? 'Synthetic'
                : 'Live Jira'}
          </span>
        </div>
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        className="!h-2 !w-2 !border !border-white !bg-[#8590A2]"
      />
      <Handle
        id="side-source"
        type="source"
        position={Position.Right}
        className="!h-2 !w-2 !border !border-white !bg-[#8590A2]"
      />
    </div>
  );
};
