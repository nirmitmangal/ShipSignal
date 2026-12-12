import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import * as Tabs from '@radix-ui/react-tabs';
import { Bot, FileCheck2, GitFork } from 'lucide-react';
import { MotionConfig, motion } from 'motion/react';
import { Toaster, toast } from 'sonner';
import {
  fetchAssignedWorkItems,
  fetchWorkItemMap,
  ForgeBridgeUnavailableError,
  getInitialDataMode,
} from '@shared/data-adapter';
import { DataMode } from '@shared/schemas';
import { AssignedQueueRail } from './components/AssignedQueueRail';
import { CommandPalette } from './components/CommandPalette';
import { DependencyCanvas } from './components/DependencyCanvas';
import { EvidenceRail } from './components/EvidenceRail';
import { HandoffBriefView } from './components/HandoffBriefView';
import { RovoInspectorView } from './components/RovoInspectorView';
import { EmptyWorkItemState, LiveUnavailableState, WorkspaceSkeleton } from './components/StateViews';
import { StatusBadge, statusCategoryToTone } from './components/StatusBadge';
import { TopContextBar } from './components/TopContextBar';

type WorkspaceTab = 'canvas' | 'brief' | 'rovo';

export const App: React.FC = () => {
  const queryClient = useQueryClient();
  const [dataMode, setDataMode] = useState<DataMode>(() => getInitialDataMode());
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('canvas');
  const [isEvidenceRailOpen, setIsEvidenceRailOpen] = useState(true);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [activeEvidenceFilter, setActiveEvidenceFilter] = useState<string[]>([]);
  const [highlightedEvidenceId, setHighlightedEvidenceId] = useState<string | null>(null);

  const assignedQuery = useQuery({
    queryKey: ['assigned-work-items', dataMode],
    queryFn: () => fetchAssignedWorkItems(dataMode),
    retry: false,
  });

  const assignedItems = assignedQuery.data?.items ?? [];

  useEffect(() => {
    if (assignedItems.length === 0) return;
    const exists = selectedKey && assignedItems.some((item) => item.key === selectedKey);
    if (!exists) {
      setSelectedKey(assignedItems[0].key);
      setSelectedNodeId(null);
      setActiveEvidenceFilter([]);
      setHighlightedEvidenceId(null);
    }
  }, [assignedItems, selectedKey]);

  const mapQuery = useQuery({
    queryKey: ['work-item-map', dataMode, selectedKey],
    queryFn: () => {
      if (!selectedKey) return Promise.resolve(null);
      return fetchWorkItemMap(dataMode, selectedKey);
    },
    enabled: Boolean(selectedKey) && !assignedQuery.isError,
    retry: false,
  });

  const snapshot = mapQuery.data ?? null;

  const handleChangeMode = useCallback((nextMode: DataMode) => {
    setDataMode(nextMode);
    setSelectedKey(null);
    setSelectedNodeId(null);
    setActiveEvidenceFilter([]);
    setHighlightedEvidenceId(null);
    toast.info(`Switched data adapter to ${nextMode.toUpperCase()} mode`);
  }, []);

  const handleSelectKey = useCallback((key: string) => {
    setSelectedKey(key);
    setSelectedNodeId(null);
    setActiveEvidenceFilter([]);
    setHighlightedEvidenceId(null);
  }, []);

  const handleSelectCanvasNode = useCallback((nodeId: string | null, evidenceIds: string[]) => {
    setSelectedNodeId(nodeId);
    if (nodeId && evidenceIds.length > 0) {
      setActiveEvidenceFilter(evidenceIds);
      setHighlightedEvidenceId(evidenceIds[0]);
      setIsEvidenceRailOpen(true);
    } else {
      setActiveEvidenceFilter([]);
      setHighlightedEvidenceId(null);
    }
  }, []);

  const handleSelectEvidence = useCallback(
    (evidenceId: string) => {
      setHighlightedEvidenceId(evidenceId);
      setIsEvidenceRailOpen(true);
      if (!snapshot) return;
      const matchingWorkItem = snapshot.workItems.find((w) => w.evidenceIds.includes(evidenceId));
      const matchingArtifact = snapshot.artifacts.find((a) => a.evidenceIds.includes(evidenceId));
      const matchId = matchingWorkItem?.id ?? matchingArtifact?.id ?? null;
      if (matchId) {
        setSelectedNodeId(matchId);
      }
    },
    [snapshot],
  );

  const handleRefresh = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ['assigned-work-items', dataMode] });
    queryClient.invalidateQueries({ queryKey: ['work-item-map', dataMode] });
    toast.success('Refreshed work item dependency graph');
  }, [queryClient, dataMode]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput = target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsPaletteOpen((v) => !v);
        return;
      }

      if (inInput) return;

      if (e.key === '/') {
        e.preventDefault();
        setIsPaletteOpen(true);
      } else if (e.key === '1') {
        setActiveTab('canvas');
      } else if (e.key === '2') {
        setActiveTab('brief');
      } else if (e.key === '3') {
        setActiveTab('rovo');
      } else if (e.key.toLowerCase() === 'e') {
        setIsEvidenceRailOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setSelectedNodeId(null);
        setActiveEvidenceFilter([]);
        setHighlightedEvidenceId(null);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const activeTarget = useMemo(
    () => snapshot?.workItems.find((w) => w.role === 'target') ?? null,
    [snapshot],
  );

  const scopeDiagnostics =
    snapshot?.scopeDiagnostics ?? assignedQuery.data?.scopeDiagnostics ?? [];

  const liveError =
    assignedQuery.error instanceof ForgeBridgeUnavailableError
      ? assignedQuery.error
      : mapQuery.error instanceof ForgeBridgeUnavailableError
        ? mapQuery.error
        : null;

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="flex h-screen w-screen flex-col overflow-hidden"
        style={{ backgroundColor: 'var(--ss-bg-canvas)', color: 'var(--ss-ink-primary)' }}
      >
        <TopContextBar
          dataMode={dataMode}
          onChangeMode={handleChangeMode}
          selectedKey={activeTarget?.key ?? selectedKey}
          selectedSummary={activeTarget?.summary ?? null}
          activeUserLabel={
            snapshot?.activeUserLabel ?? assignedQuery.data?.activeUserLabel ?? 'Initializing...'
          }
          scopeDiagnostics={scopeDiagnostics}
          isRefreshing={assignedQuery.isFetching || mapQuery.isFetching}
          onRefresh={handleRefresh}
          onOpenPalette={() => setIsPaletteOpen(true)}
          isEvidenceRailOpen={isEvidenceRailOpen}
          onToggleEvidenceRail={() => setIsEvidenceRailOpen((v) => !v)}
        />

        <div className="flex min-h-0 flex-1 overflow-hidden">
          <AssignedQueueRail
            items={assignedItems}
            selectedKey={selectedKey}
            onSelectKey={handleSelectKey}
            isLoading={assignedQuery.isLoading}
          />

          <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
            {liveError ? (
              <LiveUnavailableState
                message={liveError.message}
                onSwitchMode={handleChangeMode}
                onRetry={handleRefresh}
              />
            ) : assignedQuery.isError || mapQuery.isError ? (
              <EmptyWorkItemState
                title="Unable to load work item context"
                detail="Verify your Jira permissions or switch to Replay or Mock mode in the top bar."
              />
            ) : assignedQuery.isLoading || mapQuery.isLoading ? (
              <WorkspaceSkeleton />
            ) : !snapshot ? (
              <EmptyWorkItemState
                title="Select an assigned Jira work item"
                detail="Choose a ticket from the left queue or press Ctrl+K to inspect its blocker map and evidence."
              />
            ) : (
              <Tabs.Root
                value={activeTab}
                onValueChange={(v) => setActiveTab(v as WorkspaceTab)}
                className="flex min-h-0 flex-1 flex-col"
              >
                {/* Work Item Header & View Tabs */}
                <div
                  className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-2.5"
                  style={{
                    backgroundColor: 'var(--ss-bg-surface)',
                    borderColor: 'var(--ss-border-default)',
                  }}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="font-mono-tech text-[13px] font-bold"
                        style={{ color: 'var(--ss-accent-ink)' }}
                      >
                        {snapshot.targetKey}
                      </span>
                      {activeTarget && (
                        <StatusBadge
                          compact
                          tone={statusCategoryToTone(activeTarget.statusCategory)}
                          label={activeTarget.status}
                        />
                      )}
                      {activeTarget?.parentKey && (
                        <span
                          className="font-mono-tech rounded border px-1.5 py-0.5 text-[11px]"
                          style={{
                            borderColor: 'var(--ss-border-default)',
                            backgroundColor: 'var(--ss-bg-subtle)',
                            color: 'var(--ss-ink-secondary)',
                          }}
                        >
                          Parent: {activeTarget.parentKey}
                        </span>
                      )}
                    </div>
                    <h1
                      className="mt-0.5 truncate text-[16px] font-bold tracking-tight"
                      style={{ color: 'var(--ss-ink-primary)' }}
                    >
                      {activeTarget?.summary}
                    </h1>
                  </div>

                  <Tabs.List
                    aria-label="ShipSignal workspace modes"
                    className="flex items-center rounded-md border p-0.5"
                    style={{
                      borderColor: 'var(--ss-border-default)',
                      backgroundColor: 'var(--ss-bg-subtle)',
                    }}
                  >
                    <Tabs.Trigger
                      value="canvas"
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded px-3 py-1.5 text-[12px] font-semibold transition-colors duration-150 data-[state=active]:bg-white data-[state=active]:text-[#0C66E4] data-[state=active]:shadow-xs"
                      style={{ color: 'var(--ss-ink-secondary)' }}
                    >
                      <GitFork className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Dependency Map</span>
                      <kbd className="font-mono-tech hidden text-[10px] opacity-65 sm:inline">1</kbd>
                    </Tabs.Trigger>
                    <Tabs.Trigger
                      value="brief"
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded px-3 py-1.5 text-[12px] font-semibold transition-colors duration-150 data-[state=active]:bg-white data-[state=active]:text-[#0C66E4] data-[state=active]:shadow-xs"
                      style={{ color: 'var(--ss-ink-secondary)' }}
                    >
                      <FileCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Handoff Brief</span>
                      <kbd className="font-mono-tech hidden text-[10px] opacity-65 sm:inline">2</kbd>
                    </Tabs.Trigger>
                    <Tabs.Trigger
                      value="rovo"
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded px-3 py-1.5 text-[12px] font-semibold transition-colors duration-150 data-[state=active]:bg-white data-[state=active]:text-[#0C66E4] data-[state=active]:shadow-xs"
                      style={{ color: 'var(--ss-ink-secondary)' }}
                    >
                      <Bot className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Rovo &amp; MCP</span>
                      <kbd className="font-mono-tech hidden text-[10px] opacity-65 sm:inline">3</kbd>
                    </Tabs.Trigger>
                  </Tabs.List>
                </div>

                {snapshot.diagnosticsNotice && (
                  <div
                    className="border-b px-4 py-1.5 text-[12px]"
                    style={{
                      borderColor: '#F0D58A',
                      backgroundColor: 'var(--ss-status-caution-bg)',
                      color: 'var(--ss-status-caution)',
                    }}
                  >
                    {snapshot.diagnosticsNotice}
                  </div>
                )}

                <Tabs.Content value="canvas" className="min-h-0 flex-1 outline-none">
                  <motion.div
                    key={`canvas-${snapshot.targetKey}`}
                    initial={{ opacity: 0.7 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.16 }}
                    className="h-full w-full"
                  >
                    <DependencyCanvas
                      snapshot={snapshot}
                      selectedNodeId={selectedNodeId}
                      highlightedEvidenceId={highlightedEvidenceId}
                      onSelectNode={handleSelectCanvasNode}
                    />
                  </motion.div>
                </Tabs.Content>

                <Tabs.Content value="brief" className="ss-scroll min-h-0 flex-1 overflow-y-auto outline-none">
                  <motion.div
                    key={`brief-${snapshot.targetKey}`}
                    initial={{ opacity: 0.7 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.16 }}
                  >
                    <HandoffBriefView
                      snapshot={snapshot}
                      highlightedEvidenceId={highlightedEvidenceId}
                      onSelectEvidence={handleSelectEvidence}
                      onFocusNodeOnCanvas={(nodeId, evidenceIds) => {
                        handleSelectCanvasNode(nodeId, evidenceIds);
                        setActiveTab('canvas');
                      }}
                    />
                  </motion.div>
                </Tabs.Content>

                <Tabs.Content value="rovo" className="ss-scroll min-h-0 flex-1 overflow-y-auto outline-none">
                  <motion.div
                    key={`rovo-${snapshot.targetKey}`}
                    initial={{ opacity: 0.7 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.16 }}
                  >
                    <RovoInspectorView snapshot={snapshot} />
                  </motion.div>
                </Tabs.Content>
              </Tabs.Root>
            )}
          </main>

          {isEvidenceRailOpen && snapshot && (
            <EvidenceRail
              evidenceIndex={snapshot.evidenceIndex}
              activeEvidenceIds={activeEvidenceFilter}
              highlightedEvidenceId={highlightedEvidenceId}
              scopeDiagnostics={snapshot.scopeDiagnostics}
              unverifiedClaimGuardCount={snapshot.brief.unverifiedClaimGuardCount}
              onSelectEvidence={handleSelectEvidence}
              onClearFilter={() => {
                setActiveEvidenceFilter([]);
                setHighlightedEvidenceId(null);
                setSelectedNodeId(null);
              }}
            />
          )}
        </div>

        <CommandPalette
          open={isPaletteOpen}
          onOpenChange={setIsPaletteOpen}
          items={assignedItems}
          evidenceIndex={snapshot?.evidenceIndex ?? []}
          onSelectIssue={handleSelectKey}
          onSelectEvidence={(id) => {
            handleSelectEvidence(id);
          }}
          onChangeMode={handleChangeMode}
          onSwitchTab={setActiveTab}
        />

        <Toaster position="bottom-right" richColors />
      </div>
    </MotionConfig>
  );
};
