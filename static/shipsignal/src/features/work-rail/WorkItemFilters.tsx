import React from 'react';
import { RotateCcw } from 'lucide-react';
import { RiskFilterOption, WorkSortOption } from '../../hooks/useWorkspaceIntelligence';

interface WorkItemFiltersProps {
  statusFilter: string;
  priorityFilter: string;
  riskFilter: RiskFilterOption;
  sortBy: WorkSortOption;
  statusOptions: string[];
  priorityOptions: string[];
  onStatusChange: (value: string) => void;
  onPriorityChange: (value: string) => void;
  onRiskChange: (value: RiskFilterOption) => void;
  onSortChange: (value: WorkSortOption) => void;
  onReset: () => void;
  hasActiveFilters: boolean;
}

const RISK_FILTER_OPTIONS: Array<{ value: RiskFilterOption; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'critical', label: 'Critical' },
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
  { value: 'unverified', label: 'Unverified' },
];

export const WorkItemFilters: React.FC<WorkItemFiltersProps> = ({
  statusFilter,
  priorityFilter,
  riskFilter,
  sortBy,
  statusOptions,
  priorityOptions,
  onStatusChange,
  onPriorityChange,
  onRiskChange,
  onSortChange,
  onReset,
  hasActiveFilters,
}) => (
  <div className="space-y-1.5">
    <div role="group" aria-label="Filter by risk severity" className="flex flex-wrap gap-1">
      {RISK_FILTER_OPTIONS.map((opt) => {
        const active = riskFilter === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onRiskChange(opt.value)}
            aria-pressed={active}
            className={`rounded-[4px] border px-1.5 py-0.5 text-[10px] font-semibold transition-colors ${
              active
                ? 'border-[#0C66E4] bg-[#E9F2FF] text-[#0055CC]'
                : 'border-[#DFE1E6] bg-white text-[#44546F] hover:border-[#B3B9C4] hover:text-[#172B4D]'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>

    <div className="grid grid-cols-2 gap-1.5">
      <div>
        <label htmlFor="ss-filter-status" className="sr-only">
          Filter by Jira status
        </label>
        <select
          id="ss-filter-status"
          value={statusFilter}
          onChange={(e) => onStatusChange(e.target.value)}
          className="h-7 w-full rounded-[6px] border border-[#DFE1E6] bg-white px-2 text-[11px] font-medium text-[#172B4D] focus:border-[#0C66E4] focus:outline-none"
        >
          <option value="all">All statuses</option>
          {statusOptions.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="ss-filter-priority" className="sr-only">
          Filter by Jira priority
        </label>
        <select
          id="ss-filter-priority"
          value={priorityFilter}
          onChange={(e) => onPriorityChange(e.target.value)}
          className="h-7 w-full rounded-[6px] border border-[#DFE1E6] bg-white px-2 text-[11px] font-medium text-[#172B4D] focus:border-[#0C66E4] focus:outline-none"
        >
          <option value="all">All priorities</option>
          {priorityOptions.map((priority) => (
            <option key={priority} value={priority}>
              {priority}
            </option>
          ))}
        </select>
      </div>
    </div>

    <div className="flex items-center gap-1.5">
      <label
        htmlFor="ss-sort-work"
        className="shrink-0 text-[10px] font-semibold uppercase text-[#626F86]"
      >
        Sort
      </label>
      <select
        id="ss-sort-work"
        value={sortBy}
        onChange={(e) => onSortChange(e.target.value as WorkSortOption)}
        className="h-7 w-full rounded-[6px] border border-[#DFE1E6] bg-white px-2 text-[11px] font-medium text-[#172B4D] focus:border-[#0C66E4] focus:outline-none"
      >
        <option value="severity">Risk severity</option>
        <option value="downstream">Downstream impact</option>
        <option value="default">Default order</option>
      </select>
    </div>

    {hasActiveFilters && (
      <button
        type="button"
        onClick={onReset}
        className="inline-flex w-full items-center justify-center gap-1 rounded-[4px] border border-[#DFE1E6] bg-[#F7F8F9] py-1 text-[11px] font-semibold text-[#44546F] hover:bg-[#F1F2F4] hover:text-[#172B4D]"
      >
        <RotateCcw className="h-3 w-3" aria-hidden="true" />
        <span>Reset filters</span>
      </button>
    )}
  </div>
);
