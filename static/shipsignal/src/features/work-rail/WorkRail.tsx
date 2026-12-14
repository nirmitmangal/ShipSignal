import React from 'react';
import { AssignedWorkItem } from '@shared/schemas';
import { EmptyState } from '../../components/EmptyState';
import { LoadingState } from '../../components/LoadingState';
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
  statusOptions: string[];
  priorityOptions: string[];
  isLoading: boolean;
  errorMessage?: string;
  blockerCountsByKey: Record<string, number>;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onPriorityChange: (value: string) => void;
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
  statusOptions,
  priorityOptions,
  isLoading,
  errorMessage,
  blockerCountsByKey,
  searchInputRef,
  onSearchChange,
  onStatusChange,
  onPriorityChange,
  onResetFilters,
  onSelectItem,
}) => {
  const hasActiveFilters =
    search.trim().length > 0 || statusFilter !== 'all' || priorityFilter !== 'all';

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
          statusOptions={statusOptions}
          priorityOptions={priorityOptions}
          onStatusChange={onStatusChange}
          onPriorityChange={onPriorityChange}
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
                ? 'No synthetic issues match your active search or filters.'
                : 'This simulated workspace returned zero assigned Jira items.'
            }
            actionLabel={hasActiveFilters ? 'Reset filters' : undefined}
            onAction={hasActiveFilters ? onResetFilters : undefined}
          />
        ) : (
          <div role="listbox" aria-label="Assigned Jira work items" className="space-y-2">
            {items.map((item) => {
              const keyOrId = item.key ?? item.id ?? item.summary;
              const blockerCount = blockerCountsByKey[keyOrId];
              return (
                <WorkItemRow
                  key={keyOrId}
                  item={item}
                  isSelected={selectedKey === keyOrId}
                  blockerCount={blockerCount}
                  onSelect={() => onSelectItem(keyOrId)}
                />
              );
            })}
          </div>
        )}
      </div>

      <div className="border-t border-[#DFE1E6] bg-[#F7F8F9] px-3 py-2 text-[11px] text-[#626F86]">
        <span className="font-mono-tech">J</span> / <span className="font-mono-tech">K</span>{' '}
        navigate · <span className="font-mono-tech">/</span> search ·{' '}
        <span className="font-mono-tech">?</span> help
      </div>
    </div>
  );
};
