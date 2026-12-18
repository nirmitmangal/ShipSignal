import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { MotionConfig } from 'motion/react';
import { toast } from 'sonner';
import { DataMode, WorkItemContext } from '@shared/schemas';
import { AppHeader } from '../components/AppHeader';
import { AppShell } from '../components/AppShell';
import { CommandPalette } from '../components/CommandPalette';
import { RiskOverviewStrip } from '../components/RiskOverviewStrip';
import { ShortcutHelp } from '../components/ShortcutHelp';
import { ToastProvider } from '../components/ToastProvider';
import { EvidenceRail } from '../features/evidence-rail/EvidenceRail';
import { RelationshipCanvas } from '../features/relationship-canvas/RelationshipCanvas';
import { WorkRail } from '../features/work-rail/WorkRail';
import { useDataMode } from '../hooks/useDataMode';
import {
  filterAndSortWorkItems,
  RiskFilterOption,
  useWorkspaceIntelligence,
  WorkSortOption,
} from '../hooks/useWorkspaceIntelligence';
import { createShipSignalAdapter } from '../lib/api/bridge-adapter';
import { MockAdapterError, MockScenarioPreset } from '../lib/api/mock-adapter';

function toStructuredError(error: unknown): {
  code: string;
  message: string;
  retryable: boolean;
} {
  if (error instanceof MockAdapterError) {
    return {
      code: error.code,
      message: error.message,
      retryable: error.retryable,
    };
  }
  if (error instanceof Error) {
    return {
      code: 'MOCK_ADAPTER_ERROR',
      message: error.message,
      retryable: true,
    };
  }
  return {
    code: 'UNKNOWN_ERROR',
    message: 'An unexpected error occurred while reading mock fixtures.',
    retryable: true,
  };
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName.toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return true;
  return target.isContentEditable;
}

export const App: React.FC = () => {
  const { mode, setMode } = useDataMode();
  const queryClient = useQueryClient();
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const lastSlashShortcutAtRef = useRef<number>(0);

  const [scenario, setScenario] = useState<MockScenarioPreset>('default');
  const [latencyMs, setLatencyMs] = useState<number>(160);
  const [selectedKey, setSelectedKey] = useState<string>('PAY-42');
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [riskFilter, setRiskFilter] = useState<RiskFilterOption>('all');
  const [sortBy, setSortBy] = useState<WorkSortOption>('severity');
  const [selectedBlockerForSimulation, setSelectedBlockerForSimulation] = useState<
    string | undefined
  >(undefined);

  const [commandOpen, setCommandOpen] = useState<boolean>(false);
  const [shortcutOpen, setShortcutOpen] = useState<boolean>(false);
  const [workDrawerOpen, setWorkDrawerOpen] = useState<boolean>(false);
  const [evidenceDrawerOpen, setEvidenceDrawerOpen] = useState<boolean>(false);
  const [highlightedEvidenceId, setHighlightedEvidenceId] = useState<string | null>(null);
  const [focusRequestCounter, setFocusRequestCounter] = useState<number>(0);

  const assignedQuery = useQuery({
    queryKey: ['assigned-work', mode, scenario, latencyMs],
    queryFn: ({ signal }) =>
      createShipSignalAdapter({ mode, scenario, latencyMs, signal }).getAssignedWorkItems(),
    retry: false,
  });

  const allItems = useMemo(() => assignedQuery.data?.items ?? [], [assignedQuery.data]);

  const statusOptions = useMemo(() => {
    const values = new Set<string>();
    for (const item of allItems) {
      if (item.status) values.add(item.status);
    }
    return Array.from(values);
  }, [allItems]);

  const priorityOptions = useMemo(() => {
    const values = new Set<string>();
    for (const item of allItems) {
      if (item.priority) values.add(item.priority);
    }
    return Array.from(values);
  }, [allItems]);

  const activeKey = useMemo(() => {
    if (allItems.length === 0) return undefined;
    const match = allItems.find((item) => (item.key ?? item.id ?? item.summary) === selectedKey);
    if (match) return match.key ?? match.id ?? match.summary;
    const first = allItems[0];
    return first.key ?? first.id ?? first.summary;
  }, [allItems, selectedKey]);

  const contextQuery = useQuery({
    queryKey: ['work-context', activeKey, mode, scenario, latencyMs],
    enabled: Boolean(activeKey) && !assignedQuery.isError,
    staleTime: 60_000,
    queryFn: ({ signal }) =>
      createShipSignalAdapter({ mode, scenario, latencyMs, signal }).getWorkItemContext(activeKey!),
    retry: false,
  });

  const intelligence = useWorkspaceIntelligence({
    items: allItems,
    activeKey,
    activeContext: assignedQuery.isError ? undefined : contextQuery.data,
    assignedTraces: assignedQuery.data?.traces,
    assignedUncertaintyNotes: assignedQuery.data?.uncertaintyNotes,
    mode,
    scenario,
    latencyMs,
    assignedFailed: assignedQuery.isError,
  });

  const filteredItems = useMemo(
    () =>
      filterAndSortWorkItems({
        items: allItems,
        snapshot: intelligence.snapshot,
        search,
        statusFilter,
        priorityFilter,
        riskFilter,
        sortBy,
      }),
    [allItems, intelligence.snapshot, priorityFilter, riskFilter, search, sortBy, statusFilter],
  );

  const briefQuery = useQuery({
    queryKey: ['handoff-brief', activeKey, mode, scenario, latencyMs],
    enabled: Boolean(activeKey) && !assignedQuery.isError,
    queryFn: ({ signal }) =>
      createShipSignalAdapter({ mode, scenario, latencyMs, signal }).buildHandoffBrief(activeKey!),
    retry: false,
  });

  const recentQuery = useQuery({
    queryKey: ['recent-context', mode, scenario, latencyMs],
    enabled: (mode !== 'mock' || scenario === 'default') && !assignedQuery.isError,
    queryFn: ({ signal }) =>
      createShipSignalAdapter({ mode, scenario, latencyMs, signal }).getRecentWorkContext(),
    retry: false,
  });

  const blockerCountsByKey = useMemo(() => {
    const map: Record<string, number> = {};
    const entries = queryClient.getQueriesData<WorkItemContext>({ queryKey: ['work-context'] });
    for (const [, data] of entries) {
      if (!data) continue;
      const key = data.workItem.key ?? data.workItem.id ?? data.workItem.summary;
      const count = data.relationships.filter((rel) => rel.kind === 'BLOCKED_BY').length;
      if (count > 0) {
        map[key] = count;
      }
    }
    if (contextQuery.data) {
      const key =
        contextQuery.data.workItem.key ??
        contextQuery.data.workItem.id ??
        contextQuery.data.workItem.summary;
      const count = contextQuery.data.relationships.filter(
        (rel) => rel.kind === 'BLOCKED_BY',
      ).length;
      if (count > 0) {
        map[key] = count;
      }
    }
    return map;
  }, [contextQuery.data, queryClient]);

  const paletteEvidenceList = useMemo(() => {
    const ctx = contextQuery.data;
    if (!ctx) return [];
    const list: Array<{ label: string; ref: WorkItemContext['workItem']['source'] }> = [
      { label: 'Selected Jira', ref: ctx.workItem.source },
      ...ctx.relationships.map((rel) => ({ label: rel.kind, ref: rel.evidence })),
      ...ctx.relatedItems.map((item) => ({ label: 'Related Jira', ref: item.source })),
      ...ctx.artifacts.map((art) => ({ label: art.type.replace('_', ' '), ref: art.source })),
    ];
    return list;
  }, [contextQuery.data]);

  const handleSearchChange = useCallback(
    (next: string) => {
      if (
        !search &&
        next.startsWith('/') &&
        performance.now() - lastSlashShortcutAtRef.current < 150
      ) {
        const stripped = next.slice(1);
        setSearch(stripped);
        return;
      }
      setSearch(next);
    },
    [search],
  );

  const handleResetFilters = useCallback(() => {
    setSearch('');
    setStatusFilter('all');
    setPriorityFilter('all');
    setRiskFilter('all');
  }, []);

  const handleSelectItem = useCallback((keyOrId: string) => {
    setSelectedKey(keyOrId);
    setHighlightedEvidenceId(null);
    setSelectedBlockerForSimulation(undefined);
    setWorkDrawerOpen(false);
  }, []);

  const handleScenarioChange = useCallback((next: MockScenarioPreset) => {
    setScenario(next);
    setHighlightedEvidenceId(null);
    toast.info(`Mock scenario switched to "${next.replace('_', ' ')}".`);
  }, []);

  const handleModeChange = useCallback(
    (nextMode: DataMode) => {
      setMode(nextMode);
      setHighlightedEvidenceId(null);
      if (nextMode === 'mock') {
        setSelectedKey('PAY-42');
      } else if (nextMode === 'replay') {
        setSelectedKey('CORE-901');
      } else {
        setSelectedKey('');
      }
      toast.info(`Data adapter mode set to "${nextMode.toUpperCase()}".`);
    },
    [setMode],
  );

  const handleRetry = useCallback(() => {
    void assignedQuery.refetch();
    if (activeKey) {
      void contextQuery.refetch();
      void briefQuery.refetch();
    }
    void recentQuery.refetch();
  }, [activeKey, assignedQuery, briefQuery, contextQuery, recentQuery]);

  const handleHighlightEvidence = useCallback((sourceId: string) => {
    setHighlightedEvidenceId(sourceId);
    if (window.innerWidth < 1280) {
      setEvidenceDrawerOpen(true);
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setCommandOpen((prev) => !prev);
        return;
      }

      if (event.key === 'Escape') {
        setCommandOpen(false);
        setShortcutOpen(false);
        setWorkDrawerOpen(false);
        setEvidenceDrawerOpen(false);
        if (document.activeElement instanceof HTMLElement) {
          document.activeElement.blur();
        }
        return;
      }

      if (isEditableElement(event.target)) {
        return;
      }

      if (event.key === '/') {
        event.preventDefault();
        event.stopPropagation();
        lastSlashShortcutAtRef.current = performance.now();
        window.setTimeout(() => searchInputRef.current?.focus(), 0);
        return;
      }

      if (event.key === '?') {
        event.preventDefault();
        setShortcutOpen((prev) => !prev);
        return;
      }

      if (event.key.toLowerCase() === 'j' && filteredItems.length > 0) {
        event.preventDefault();
        const currentIdx = filteredItems.findIndex(
          (item) => (item.key ?? item.id ?? item.summary) === activeKey,
        );
        const nextIdx = currentIdx < filteredItems.length - 1 ? currentIdx + 1 : 0;
        const next = filteredItems[nextIdx];
        handleSelectItem(next.key ?? next.id ?? next.summary);
        return;
      }

      if (event.key.toLowerCase() === 'k' && filteredItems.length > 0) {
        event.preventDefault();
        const currentIdx = filteredItems.findIndex(
          (item) => (item.key ?? item.id ?? item.summary) === activeKey,
        );
        const prevIdx = currentIdx > 0 ? currentIdx - 1 : filteredItems.length - 1;
        const prev = filteredItems[prevIdx];
        handleSelectItem(prev.key ?? prev.id ?? prev.summary);
        return;
      }

      if (event.key === 'Enter' && activeKey) {
        const activeTag = document.activeElement?.tagName.toLowerCase();
        if (activeTag !== 'button' && activeTag !== 'a' && activeTag !== 'select') {
          event.preventDefault();
          setFocusRequestCounter((prev) => prev + 1);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [activeKey, filteredItems, handleSelectItem]);

  const workspaceError = assignedQuery.error
    ? toStructuredError(assignedQuery.error)
    : contextQuery.error
      ? toStructuredError(contextQuery.error)
      : briefQuery.error
        ? toStructuredError(briefQuery.error)
        : undefined;

  const isWorkspaceLoading =
    assignedQuery.isLoading ||
    (Boolean(activeKey) &&
      !assignedQuery.isError &&
      (contextQuery.isLoading || briefQuery.isLoading));

  return (
    <MotionConfig reducedMotion="user">
      <AppShell
        isWorkDrawerOpen={workDrawerOpen}
        onCloseWorkDrawer={() => setWorkDrawerOpen(false)}
        isEvidenceDrawerOpen={evidenceDrawerOpen}
        onCloseEvidenceDrawer={() => setEvidenceDrawerOpen(false)}
        header={
          <AppHeader
            mode={mode}
            onModeChange={handleModeChange}
            selectedKey={activeKey}
            scenario={scenario}
            latencyMs={latencyMs}
            onScenarioChange={handleScenarioChange}
            onLatencyChange={setLatencyMs}
            onOpenCommandPalette={() => setCommandOpen(true)}
            onOpenShortcutHelp={() => setShortcutOpen(true)}
            isWorkDrawerOpen={workDrawerOpen}
            onToggleWorkDrawer={() => setWorkDrawerOpen((prev) => !prev)}
            isEvidenceDrawerOpen={evidenceDrawerOpen}
            onToggleEvidenceDrawer={() => setEvidenceDrawerOpen((prev) => !prev)}
          />
        }
        workRail={
          <WorkRail
            items={filteredItems}
            totalCount={allItems.length}
            selectedKey={activeKey}
            search={search}
            statusFilter={statusFilter}
            priorityFilter={priorityFilter}
            riskFilter={riskFilter}
            sortBy={sortBy}
            statusOptions={statusOptions}
            priorityOptions={priorityOptions}
            isLoading={assignedQuery.isLoading}
            errorMessage={
              assignedQuery.error ? toStructuredError(assignedQuery.error).message : undefined
            }
            blockerCountsByKey={blockerCountsByKey}
            snapshot={intelligence.snapshot}
            searchInputRef={searchInputRef}
            onSearchChange={handleSearchChange}
            onStatusChange={setStatusFilter}
            onPriorityChange={setPriorityFilter}
            onRiskChange={setRiskFilter}
            onSortChange={setSortBy}
            onResetFilters={handleResetFilters}
            onSelectItem={handleSelectItem}
          />
        }
        overviewStrip={
          <RiskOverviewStrip
            snapshot={intelligence.snapshot}
            mode={mode}
            selectedKey={activeKey}
            isScanning={intelligence.isScanningContexts}
          />
        }
        canvas={
          <RelationshipCanvas
            context={assignedQuery.isError ? undefined : contextQuery.data}
            graph={intelligence.graph}
            traversal={intelligence.activeTraversal}
            registry={intelligence.snapshot.evidenceRegistry}
            isLoading={isWorkspaceLoading}
            error={workspaceError}
            focusRequestCounter={focusRequestCounter}
            onRetry={handleRetry}
            onResetScenario={
              mode !== 'mock'
                ? () => handleModeChange('mock')
                : scenario !== 'default'
                  ? () => handleScenarioChange('default')
                  : undefined
            }
            resetLabel={
              mode !== 'mock' ? 'Switch to Mock Data' : 'Return to Standard Mock Fixtures'
            }
            onHighlightEvidence={handleHighlightEvidence}
            onSelectBlockerForSimulation={(blockerId) => {
              setSelectedBlockerForSimulation(blockerId);
              if (window.innerWidth < 1280) {
                setEvidenceDrawerOpen(true);
              }
            }}
            onSelectIssue={handleSelectItem}
          />
        }
        evidenceRail={
          <EvidenceRail
            mode={mode}
            context={assignedQuery.isError ? undefined : contextQuery.data}
            brief={assignedQuery.isError ? undefined : briefQuery.data}
            recentContext={recentQuery.data?.items ?? []}
            graph={intelligence.graph}
            registry={intelligence.snapshot.evidenceRegistry}
            assessment={intelligence.activeAssessment}
            recoveryPlan={intelligence.activeRecoveryPlan}
            referenceNowIso={intelligence.referenceNowIso}
            selectedBlockerForSimulation={selectedBlockerForSimulation}
            onSelectBlockerForSimulation={setSelectedBlockerForSimulation}
            isLoading={isWorkspaceLoading}
            error={workspaceError}
            highlightedEvidenceId={highlightedEvidenceId}
            onHighlightEvidence={handleHighlightEvidence}
            onRetry={handleRetry}
          />
        }
      />

      <CommandPalette
        open={commandOpen}
        onOpenChange={setCommandOpen}
        items={allItems}
        evidenceList={paletteEvidenceList}
        onSelectIssue={handleSelectItem}
        onSelectEvidence={handleHighlightEvidence}
        onCenterSelectedIssue={() => setFocusRequestCounter((prev) => prev + 1)}
        onResetFilters={handleResetFilters}
        onOpenShortcutHelp={() => setShortcutOpen(true)}
      />

      <ShortcutHelp open={shortcutOpen} onOpenChange={setShortcutOpen} />
      <ToastProvider />
    </MotionConfig>
  );
};
