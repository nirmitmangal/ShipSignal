import React, { useMemo, useState } from 'react';
import { FileText, GitPullRequest, Layers, OctagonAlert, Search } from 'lucide-react';
import { AssignedWorkItemSummary } from '@shared/schemas';
import { StatusBadge, statusCategoryToTone } from './StatusBadge';

interface AssignedQueueRailProps {
  items: AssignedWorkItemSummary[];
  selectedKey: string | null;
  onSelectKey: (key: string) => void;
  isLoading: boolean;
}

export const AssignedQueueRail: React.FC<AssignedQueueRailProps> = ({
  items,
  selectedKey,
  onSelectKey,
  isLoading,
}) => {
  const [query, setQuery] = useState('');
  const [onlyBlocked, setOnlyBlocked] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (onlyBlocked && item.blockerCount === 0) return false;
      if (!q) return true;
      return (
        item.key.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        (item.parentKey?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [items, query, onlyBlocked]);

  return (
    <aside
      aria-label="Assigned Jira work queue"
      className="flex h-full w-[272px] shrink-0 flex-col border-r"
      style={{
        backgroundColor: 'var(--ss-bg-surface)',
        borderColor: 'var(--ss-border-default)',
      }}
    >
      <div
        className="border-b px-3 py-2.5"
        style={{ borderColor: 'var(--ss-border-default)', backgroundColor: 'var(--ss-bg-subtle)' }}
      >
        <div className="flex items-center justify-between">
          <h2
            className="text-[11px] font-bold tracking-wider uppercase"
            style={{ color: 'var(--ss-ink-secondary)' }}
          >
            Assigned Work ({items.length})
          </h2>
          <button
            type="button"
            onClick={() => setOnlyBlocked((v) => !v)}
            aria-pressed={onlyBlocked}
            className="cursor-pointer rounded border px-1.5 py-0.5 text-[11px] font-semibold transition-colors duration-150"
            style={{
              borderColor: onlyBlocked ? 'var(--ss-status-blocked)' : 'var(--ss-border-default)',
              backgroundColor: onlyBlocked
                ? 'var(--ss-status-blocked-bg)'
                : 'var(--ss-bg-surface)',
              color: onlyBlocked ? 'var(--ss-status-blocked)' : 'var(--ss-ink-secondary)',
            }}
          >
            Blocked only
          </button>
        </div>

        <div className="relative mt-2">
          <Search
            className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2"
            style={{ color: 'var(--ss-ink-muted)' }}
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter key or summary..."
            aria-label="Filter assigned Jira work items"
            className="w-full rounded-md border py-1.5 pr-2.5 pl-8 text-[12px] transition-colors duration-150 placeholder:text-[#626F86]"
            style={{
              borderColor: 'var(--ss-border-default)',
              backgroundColor: 'var(--ss-bg-surface)',
              color: 'var(--ss-ink-primary)',
            }}
          />
        </div>
      </div>

      <nav className="ss-scroll flex-1 overflow-y-auto p-2" aria-label="Assigned Jira issues">
        {isLoading ? (
          <div className="space-y-2 p-1">
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="h-24 animate-pulse rounded-md border"
                style={{
                  borderColor: 'var(--ss-border-default)',
                  backgroundColor: 'var(--ss-bg-subtle)',
                }}
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-4 text-center">
            <p className="text-[13px] font-medium" style={{ color: 'var(--ss-ink-secondary)' }}>
              No assigned work items match this filter.
            </p>
            {(query || onlyBlocked) && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setOnlyBlocked(false);
                }}
                className="mt-2 cursor-pointer text-[12px] font-semibold"
                style={{ color: 'var(--ss-accent)' }}
              >
                Reset queue filters
              </button>
            )}
          </div>
        ) : (
          <ul className="space-y-1.5">
            {filtered.map((item) => {
              const isSelected = item.key === selectedKey;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onSelectKey(item.key)}
                    aria-current={isSelected ? 'true' : undefined}
                    className="w-full cursor-pointer rounded-md border p-2.5 text-left transition-colors duration-150"
                    style={{
                      borderColor: isSelected ? 'var(--ss-accent)' : 'var(--ss-border-default)',
                      backgroundColor: isSelected
                        ? 'var(--ss-accent-subtle)'
                        : 'var(--ss-bg-surface)',
                      boxShadow: isSelected ? 'inset 3px 0 0 var(--ss-accent)' : undefined,
                    }}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span
                        className="font-mono-tech text-[12px] font-bold"
                        style={{ color: isSelected ? 'var(--ss-accent-ink)' : 'var(--ss-ink-primary)' }}
                      >
                        {item.key}
                      </span>
                      <StatusBadge
                        compact
                        tone={statusCategoryToTone(item.statusCategory)}
                        label={item.status}
                      />
                    </div>

                    <p
                      className="mt-1.5 line-clamp-2 text-[13px] font-medium leading-snug"
                      style={{ color: 'var(--ss-ink-primary)' }}
                    >
                      {item.summary}
                    </p>

                    {item.parentKey && (
                      <div
                        className="mt-2 flex items-center gap-1 text-[11px]"
                        style={{ color: 'var(--ss-ink-muted)' }}
                      >
                        <Layers className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span className="font-mono-tech font-medium">{item.parentKey}</span>
                        <span className="truncate">{item.parentSummary}</span>
                      </div>
                    )}

                    <div
                      className="mt-2 flex items-center gap-2.5 border-t pt-1.5 text-[11px]"
                      style={{
                        borderColor: isSelected ? '#C7DEFF' : 'var(--ss-border-default)',
                        color: 'var(--ss-ink-secondary)',
                      }}
                    >
                      <span
                        className="inline-flex items-center gap-1 font-medium"
                        style={{
                          color:
                            item.blockerCount > 0
                              ? 'var(--ss-status-blocked)'
                              : 'var(--ss-status-ready)',
                        }}
                      >
                        <OctagonAlert className="h-3 w-3" aria-hidden="true" />
                        {item.blockerCount} blocker{item.blockerCount === 1 ? '' : 's'}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <GitPullRequest className="h-3 w-3" aria-hidden="true" />
                        {item.prCount} PR{item.prCount === 1 ? '' : 's'}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <FileText className="h-3 w-3" aria-hidden="true" />
                        {item.docCount}
                      </span>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </nav>
    </aside>
  );
};
