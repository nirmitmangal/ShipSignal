import React from 'react';
import * as Popover from '@radix-ui/react-popover';
import { HelpCircle, Search, Settings2, Waypoints } from 'lucide-react';
import { DataMode } from '@shared/schemas';
import { MockScenarioPreset } from '../lib/api/mock-adapter';
import { SourceModeBadge } from './SourceModeBadge';
import { WorkspaceNavigation } from './WorkspaceNavigation';

interface AppHeaderProps {
  mode: DataMode;
  onModeChange: (mode: DataMode) => void;
  selectedKey?: string;
  scenario: MockScenarioPreset;
  latencyMs: number;
  onScenarioChange: (scenario: MockScenarioPreset) => void;
  onLatencyChange: (ms: number) => void;
  onOpenCommandPalette: () => void;
  onOpenShortcutHelp: () => void;
  isWorkDrawerOpen: boolean;
  onToggleWorkDrawer: () => void;
  isEvidenceDrawerOpen: boolean;
  onToggleEvidenceDrawer: () => void;
}

const DATA_MODE_OPTIONS: Array<{ value: DataMode; label: string }> = [
  { value: 'mock', label: 'Mock' },
  { value: 'replay', label: 'Replay' },
  { value: 'live', label: 'Live' },
];

const SCENARIO_OPTIONS: Array<{ value: MockScenarioPreset; label: string; detail: string }> = [
  { value: 'default', label: 'Payments Platform (Default)', detail: '12 synthetic Jira issues' },
  { value: 'empty_work', label: 'Empty Assigned Work', detail: 'Zero assigned issues state' },
  {
    value: 'permission_denied',
    label: 'Permission-Limited Graph',
    detail: 'Structured permission error',
  },
  {
    value: 'temporary_failure',
    label: 'Temporary Graph Failure',
    detail: 'Retryable Graph error state',
  },
];

export const AppHeader: React.FC<AppHeaderProps> = ({
  mode,
  onModeChange,
  selectedKey,
  scenario,
  latencyMs,
  onScenarioChange,
  onLatencyChange,
  onOpenCommandPalette,
  onOpenShortcutHelp,
  isWorkDrawerOpen,
  onToggleWorkDrawer,
  isEvidenceDrawerOpen,
  onToggleEvidenceDrawer,
}) => (
  <header
    className="flex h-[64px] shrink-0 items-center justify-between gap-4 border-b bg-white px-4"
    style={{ borderColor: 'var(--ss-border-default)' }}
  >
    <div className="flex min-w-0 items-center gap-3">
      <div className="flex items-center gap-2.5">
        <span
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] bg-[#0C66E4] text-white"
          aria-hidden="true"
        >
          <Waypoints className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-[15px] font-bold tracking-tight text-[#172B4D]">ShipSignal</span>
            <span className="hidden rounded-[4px] border border-[#DFE1E6] bg-[#F1F2F4] px-1.5 py-0.5 text-[10px] font-semibold tracking-wide uppercase text-[#44546F] md:inline-block">
              Engineering Risk Command Center
            </span>
          </div>
        </div>
      </div>

      <WorkspaceNavigation
        selectedKey={selectedKey}
        showWorkDrawerToggle
        isWorkDrawerOpen={isWorkDrawerOpen}
        onToggleWorkDrawer={onToggleWorkDrawer}
        isEvidenceDrawerOpen={isEvidenceDrawerOpen}
        onToggleEvidenceDrawer={onToggleEvidenceDrawer}
      />
    </div>

    <div className="flex shrink-0 items-center gap-2">
      <button
        type="button"
        onClick={onOpenCommandPalette}
        className="hidden h-8 items-center gap-2 rounded-[6px] border border-[#DFE1E6] bg-[#F7F8F9] px-2.5 text-[12px] text-[#44546F] transition-colors hover:border-[#B3B9C4] hover:text-[#172B4D] md:inline-flex"
        title="Open command palette (Ctrl+K / Cmd+K)"
      >
        <Search className="h-3.5 w-3.5 text-[#626F86]" aria-hidden="true" />
        <span>Jump to issue or evidence...</span>
        <kbd className="font-mono-tech rounded-[4px] border border-[#DFE1E6] bg-white px-1.5 py-0.5 text-[10px] text-[#626F86]">
          Ctrl+K
        </kbd>
      </button>

      <SourceModeBadge mode={mode} synthetic={mode !== 'live'} />

      <button
        type="button"
        onClick={onOpenShortcutHelp}
        aria-label="Keyboard shortcuts guide"
        title="Keyboard shortcuts (?)"
        className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-[#DFE1E6] bg-white text-[#44546F] transition-colors hover:bg-[#F7F8F9] hover:text-[#172B4D]"
      >
        <HelpCircle className="h-4 w-4" aria-hidden="true" />
      </button>

      <Popover.Root>
        <Popover.Trigger asChild>
          <button
            type="button"
            aria-label="Workspace fixture settings"
            title="Synthetic fixture scenario settings"
            className="inline-flex h-8 items-center gap-1.5 rounded-[6px] border border-[#DFE1E6] bg-white px-2.5 text-[12px] font-semibold text-[#44546F] transition-colors hover:bg-[#F7F8F9] hover:text-[#172B4D]"
          >
            <Settings2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Settings</span>
          </button>
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content
            align="end"
            sideOffset={8}
            className="z-50 w-80 rounded-[8px] border border-[#DFE1E6] bg-white p-3 shadow-lg"
          >
            <div className="mb-3 border-b border-[#DFE1E6] pb-2.5">
              <p className="text-[11px] font-bold tracking-wider uppercase text-[#172B4D]">
                Data Adapter Mode
              </p>
              <div className="mt-1.5 flex gap-1.5">
                {DATA_MODE_OPTIONS.map((opt) => {
                  const active = mode === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => onModeChange(opt.value)}
                      className={`flex-1 rounded-[4px] border px-2 py-1 text-[11px] font-semibold transition-colors ${
                        active
                          ? 'border-[#0C66E4] bg-[#E9F2FF] text-[#0055CC]'
                          : 'border-[#DFE1E6] bg-[#F7F8F9] text-[#44546F] hover:text-[#172B4D]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
              <p className="mt-1 text-[10px] text-[#626F86]">
                {mode === 'mock'
                  ? 'Synthetic payments fixtures (default).'
                  : mode === 'replay'
                    ? 'Sanitized Teamwork Graph replay capture.'
                    : 'Live Jira + Teamwork Graph via Forge bridge.'}
              </p>
            </div>

            {mode === 'mock' && (
              <>
                <div className="mb-2 border-b border-[#DFE1E6] pb-2">
                  <p className="text-[12px] font-bold tracking-wider uppercase text-[#172B4D]">
                    Mock Fixture Scenario
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#626F86]">
                    Inspect synthetic workspace states locally without Atlassian auth.
                  </p>
                </div>

                <div className="space-y-1.5">
                  {SCENARIO_OPTIONS.map((opt) => {
                    const active = scenario === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => onScenarioChange(opt.value)}
                        className={`w-full rounded-[6px] border px-2.5 py-2 text-left transition-colors ${
                          active
                            ? 'border-[#0C66E4] bg-[#E9F2FF] text-[#172B4D]'
                            : 'border-[#DFE1E6] bg-white text-[#44546F] hover:bg-[#F7F8F9]'
                        }`}
                      >
                        <div className="text-[12px] font-semibold text-[#172B4D]">{opt.label}</div>
                        <div className="text-[11px] text-[#626F86]">{opt.detail}</div>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-3 border-t border-[#DFE1E6] pt-2.5">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-[#44546F]">
                    <span>Simulated Adapter Latency</span>
                    <span className="font-mono-tech text-[#172B4D]">{latencyMs}ms</span>
                  </div>
                  <div className="mt-1.5 flex gap-1.5">
                    {[0, 160, 450].map((ms) => (
                      <button
                        key={ms}
                        type="button"
                        onClick={() => onLatencyChange(ms)}
                        className={`font-mono-tech flex-1 rounded-[4px] border px-2 py-1 text-[11px] font-medium ${
                          latencyMs === ms
                            ? 'border-[#0C66E4] bg-[#E9F2FF] text-[#0055CC]'
                            : 'border-[#DFE1E6] bg-[#F7F8F9] text-[#44546F]'
                        }`}
                      >
                        {ms === 0 ? 'Instant' : `${ms}ms`}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    </div>
  </header>
);
