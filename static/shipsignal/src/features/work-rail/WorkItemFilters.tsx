import React from 'react';
import { RotateCcw } from 'lucide-react';

interface WorkItemFiltersProps {
  statusFilter: string;
  priorityFilter: string;
  statusOptions: string[];
  priorityOptions: string[];
  onStatusChange: (value: string) => void;
  onPriorityChange: (value: string) => void;
  onReset: () => void;
  hasActiveFilters: boolean;
}

export const WorkItemFilters: React.FC<WorkItemFiltersProps> = ({
  statusFilter,
  priorityFilter,
  statusOptions,
  priorityOptions,
  onStatusChange,
  onPriorityChange,
  onReset,
  hasActiveFilters,
}) => (
  <div className="space-y-1.5">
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
