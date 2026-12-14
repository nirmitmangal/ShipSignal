import React from 'react';
import { GitFork } from 'lucide-react';
import { AssignedWorkItem } from '@shared/schemas';
import { formatRelativeDay } from '../../lib/format/date';
import { getJiraStatusStyle, getPriorityStyle } from '../../lib/format/status';

interface WorkItemRowProps {
  item: AssignedWorkItem;
  isSelected: boolean;
  blockerCount?: number;
  onSelect: () => void;
}

export const WorkItemRow: React.FC<WorkItemRowProps> = ({
  item,
  isSelected,
  blockerCount,
  onSelect,
}) => {
  const statusStyle = getJiraStatusStyle(item.status);
  const priorityStyle = getPriorityStyle(item.priority);
  const issueKey = item.key ?? item.id ?? 'Unkeyed';

  return (
    <button
      type="button"
      role="option"
      aria-selected={isSelected}
      data-issue-key={issueKey}
      onClick={onSelect}
      className={`group relative w-full rounded-[6px] border p-3 text-left transition-all duration-[180ms] ${
        isSelected
          ? 'border-[#0C66E4] bg-[#E9F2FF]/65 shadow-[inset_3px_0_0_#0C66E4]'
          : 'border-[#DFE1E6] bg-white hover:border-[#B3B9C4] hover:bg-[#F7F8F9]'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono-tech text-[12px] font-semibold text-[#172B4D]">{issueKey}</span>

        <div className="flex items-center gap-1.5">
          {typeof blockerCount === 'number' && blockerCount > 0 && (
            <span
              className="inline-flex items-center gap-1 rounded-[4px] border border-[#FFD5D2] bg-[#FFECEB] px-1.5 py-0.5 text-[10px] font-semibold text-[#C9372C]"
              title={`${blockerCount} verified BLOCKED_BY dependency`}
            >
              <GitFork className="h-2.5 w-2.5" aria-hidden="true" />
              <span>Blocked ({blockerCount})</span>
            </span>
          )}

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
        </div>
      </div>

      <p className="mt-1.5 line-clamp-2 text-[13px] leading-[1.35] font-medium text-[#172B4D]">
        {item.summary}
      </p>

      <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-[#626F86]">
        <span
          className="rounded-[4px] border px-1.5 py-0.25 text-[10px] font-semibold"
          style={{
            backgroundColor: priorityStyle.bg,
            color: priorityStyle.text,
            borderColor: priorityStyle.border,
          }}
        >
          {priorityStyle.label}
        </span>

        <span className="font-mono-tech text-[11px]">
          {item.updatedAt ? formatRelativeDay(item.updatedAt) : 'Timestamp n/a'}
        </span>
      </div>
    </button>
  );
};
