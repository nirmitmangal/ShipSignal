import React from 'react';
import { GitFork } from 'lucide-react';
import { ItemRiskAssessment, RiskSeverity } from '@shared/intelligence';
import { AssignedWorkItem } from '@shared/schemas';
import { formatRelativeDay } from '../../lib/format/date';
import { getJiraStatusStyle, getPriorityStyle } from '../../lib/format/status';

interface WorkItemRowProps {
  item: AssignedWorkItem;
  isSelected: boolean;
  blockerCount?: number;
  assessment?: ItemRiskAssessment;
  onSelect: () => void;
}

const RISK_BADGE_STYLES: Record<
  RiskSeverity | 'unscanned',
  { label: string; bg: string; text: string; border: string }
> = {
  critical: { label: 'Critical', bg: '#FFECEB', text: '#AE2E24', border: '#FFD5D2' },
  high: { label: 'High Risk', bg: '#FFF3EB', text: '#9E3E00', border: '#FEDEC8' },
  medium: { label: 'Medium', bg: '#FFF7D6', text: '#7F5F01', border: '#F5CD47' },
  low: { label: 'Low Risk', bg: '#DCFFF1', text: '#166B48', border: '#BAF3DB' },
  unknown: { label: 'Unverified', bg: '#F1F2F4', text: '#44546F', border: '#DFE1E6' },
  unscanned: { label: 'Unverified', bg: '#F1F2F4', text: '#44546F', border: '#DFE1E6' },
};

export const WorkItemRow: React.FC<WorkItemRowProps> = ({
  item,
  isSelected,
  blockerCount,
  assessment,
  onSelect,
}) => {
  const statusStyle = getJiraStatusStyle(item.status);
  const priorityStyle = getPriorityStyle(item.priority);
  const issueKey = item.key ?? item.id ?? 'Unkeyed';

  const riskKey: RiskSeverity | 'unscanned' =
    !assessment || assessment.coverageStatus === 'unscanned'
      ? 'unscanned'
      : assessment.overallSeverity;
  const riskStyle = RISK_BADGE_STYLES[riskKey];
  const downstreamCount = assessment?.downstreamCount ?? 0;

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

        <div className="flex flex-wrap items-center justify-end gap-1">
          <span
            data-testid={`risk-badge-${issueKey}`}
            className="rounded-[4px] border px-1.5 py-0.5 text-[10px] font-semibold"
            style={{
              backgroundColor: riskStyle.bg,
              color: riskStyle.text,
              borderColor: riskStyle.border,
            }}
          >
            {riskStyle.label}
          </span>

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

      <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5 text-[11px] text-[#626F86]">
        <div className="flex items-center gap-1">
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

          {downstreamCount > 0 && (
            <span
              className="inline-flex items-center gap-1 rounded-[4px] border border-[#CCE0FF] bg-[#E9F2FF] px-1.5 py-0.25 text-[10px] font-semibold text-[#0055CC]"
              title={`Impacts ${downstreamCount} downstream dependent item(s)`}
            >
              <GitFork className="h-2.5 w-2.5" aria-hidden="true" />
              <span>Impacts {downstreamCount}</span>
            </span>
          )}

          {typeof blockerCount === 'number' && blockerCount > 0 && downstreamCount === 0 && (
            <span
              className="inline-flex items-center gap-1 rounded-[4px] border border-[#FFD5D2] bg-[#FFECEB] px-1.5 py-0.25 text-[10px] font-semibold text-[#C9372C]"
              title={`${blockerCount} verified BLOCKED_BY dependency`}
            >
              <span>Blocked ({blockerCount})</span>
            </span>
          )}
        </div>

        <span className="font-mono-tech text-[11px]">
          {item.updatedAt ? formatRelativeDay(item.updatedAt) : 'Timestamp n/a'}
        </span>
      </div>
    </button>
  );
};
