import React from 'react';
import { WorkspaceRiskSnapshot } from '@shared/intelligence';
import { AssignedWorkItem } from '@shared/schemas';
import { EmptyState } from '../../components/EmptyState';
import { LoadingState } from '../../components/LoadingState';
import {
  getAssessmentForItem,
  RiskFilterOption,
  WorkSortOption,
} from '../../hooks/useWorkspaceIntelligence';
import { WorkItemFilters } from './WorkItemFilters';
import { WorkItemRow } from './WorkItemRow';
import { WorkItemSearch } from './WorkItemSearch';

interface WorkRailProps {
  items: AssignedWorkItem[];
  totalCount: number;
  selectedKey?: string;
  search: string;
  statusFilter: string;
  priorityFilter: string;
  riskFilter: RiskFilterOption;
  sortBy: WorkSortOption;
  statusOptions: string[];
  priorityOptions: string[];
  isLoading: boolean;
  errorMessage?: string;
  blockerCountsByKey: Record<string, number>;
  snapshot?: WorkspaceRiskSnapshot;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onPriorityChange: (value: string) => void;
  onRiskChange: (value: RiskFilterOption) => void;
  onSortChange: (value: WorkSortOption) => void;
  onResetFilters: () => void;
  onSelectItem: (keyOrId: string) => void;
}

export const WorkRail: React.FC<WorkRailProps> = ({
  items,
  totalCount,
  selectedKey,
  search,
  statusFilter,
  priorityFilter,
  riskFilter,
  sortBy,
  statusOptions,
  priorityOptions,
  isLoading,
  errorMessage,
  blockerCountsByKey,
  snapshot,
  searchInputRef,
  onSearchChange,
  onStatusChange,
  onPriorityChange,
  onRiskChange,
  onSortChange,
  onResetFilters,
  onSelectItem,
}) => {
  const hasActiveFilters =
    search.trim().length > 0 ||
    statusFilter !== 'all' ||
    priorityFilter !== 'all' ||
    riskFilter !== 'all';

  return (
    <div className="flex h-full flex-col bg-white">
      <div className="ss-rail-header space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[11px] font-bold tracking-[0.06em] uppercase text-[#44546F]">
            MY ASSIGNED WORK
          </h2>
          <span
            aria-label="Assigned item count"
            className="font-mono-tech rounded-[4px] border border-[#DFE1E6] bg-white px-1.5 py-0.5 text-[11px] font-semibold text-[#172B4D]"
          >
            {items.length}/{totalCount}
          </span>
        </div>

        <WorkItemSearch value={search} onChange={onSearchChange} inputRef={searchInputRef} />

        <WorkItemFilters
          statusFilter={statusFilter}
          priorityFilter={priorityFilter}
          riskFilter={riskFilter}
          sortBy={sortBy}
          statusOptions={statusOptions}
          priorityOptions={priorityOptions}
          onStatusChange={onStatusChange}
          onPriorityChange={onPriorityChange}
          onRiskChange={onRiskChange}
          onSortChange={onSortChange}
          onReset={onResetFilters}
          hasActiveFilters={hasActiveFilters}
        />
      </div>

      <div className="ss-scroll min-h-0 flex-1 overflow-y-auto p-2.5">
        {isLoading ? (
          <LoadingState variant="rail" />
        ) : errorMessage ? (
          <div className="rounded-[6px] border border-[#FFD5D2] bg-[#FFECEB] p-3 text-[12px] text-[#C9372C]">
            {errorMessage}
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            title="No assigned work items found."
            description={
              hasActiveFilters
                ? 'No work items match your active search or risk filters.'
                : 'This workspace returned zero assigned Jira items.'
            }
            actionLabel={hasActiveFilters ? 'Reset filters' : undefined}
            onAction={hasActiveFilters ? onResetFilters : undefined}
          />
        ) : (
          <div role="listbox" aria-label="Assigned Jira work items" className="space-y-2">
            {items.map((item) => {
              const keyOrId = item.key ?? item.id ?? item.summary;
              const isSelected = keyOrId === selectedKey;
              return (
                <WorkItemRow
                  key={keyOrId}
                  item={item}
                  isSelected={isSelected}
                  blockerCount={blockerCountsByKey[keyOrId]}
                  assessment={getAssessmentForItem(item, snapshot)}
                  onSelect={() => onSelectItem(keyOrId)}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
