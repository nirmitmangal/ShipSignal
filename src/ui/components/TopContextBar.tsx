import React from 'react';
import * as Popover from '@radix-ui/react-popover';
import {
  Command,
  PanelRightClose,
  PanelRightOpen,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { DataMode, ScopeStatus } from '@shared/schemas';

interface TopContextBarProps {
  dataMode: DataMode;
  onChangeMode: (mode: DataMode) => void;
  selectedKey: string | null;
  selectedSummary: string | null;
  activeUserLabel: string;
  scopeDiagnostics: ScopeStatus[];
  isRefreshing: boolean;
  onRefresh: () => void;
  onOpenPalette: () => void;
  isEvidenceRailOpen: boolean;
  onToggleEvidenceRail: () => void;
}

const MODE_OPTIONS: Array<{ value: DataMode; label: string; hint: string }> = [
  { value: 'mock', label: 'Mock', hint: 'Synthetic zero-auth dataset' },
  { value: 'replay', label: 'Replay', hint: 'Sanitized captured Teamwork Graph' },
  { value: 'live', label: 'Live', hint: 'Current-user Forge Teamwork Graph' },
];

export const TopContextBar: React.FC<TopContextBarProps> = ({
  dataMode,
  onChangeMode,
  selectedKey,
  selectedSummary,
  activeUserLabel,
  scopeDiagnostics,
  isRefreshing,
  onRefresh,
  onOpenPalette,
  isEvidenceRailOpen,
  onToggleEvidenceRail,
}) => {
  const degradedScopes = scopeDiagnostics.filter(
    (s) => s.status === 'empty_or_ungranted' || s.status === 'preview_unavailable',
  );

  return (
    <header
      className="flex h-[52px] shrink-0 items-center justify-between border-b px-4"
      style={{
        backgroundColor: 'var(--ss-bg-surface)',
        borderColor: 'var(--ss-border-default)',
      }}
    >
      {/* Left: Brand + Active Issue Switcher */}
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex items-center gap-2">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect width="24" height="24" rx="5" fill="#0C66E4" />
            <circle cx="7" cy="12" r="2.2" fill="#FFFFFF" />
            <circle cx="17" cy="7.5" r="2.2" fill="#FFFFFF" />
            <circle cx="17" cy="16.5" r="2.2" fill="#FFFFFF" />
            <path
              d="M9.1 11.1L14.9 8.4M9.1 12.9L14.9 15.6"
              stroke="#FFFFFF"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
          <span
            className="text-[15px] font-bold tracking-tight"
            style={{ color: 'var(--ss-ink-primary)' }}
          >
            ShipSignal
          </span>
        </div>

        <span className="h-4 w-px bg-[#DFE1E6]" aria-hidden="true" />

        <button
          type="button"
          onClick={onOpenPalette}
          className="flex max-w-[440px] cursor-pointer items-center gap-2 rounded-md border px-2.5 py-1.5 text-left transition-colors duration-150 hover:border-[#B3B9C4] hover:bg-[#F7F8F9]"
          style={{
            borderColor: 'var(--ss-border-default)',
            backgroundColor: 'var(--ss-bg-surface)',
          }}
          aria-label="Open work item switcher and command palette"
        >
          <span
            className="font-mono-tech shrink-0 rounded px-1.5 py-0.5 text-[12px] font-semibold"
            style={{
              backgroundColor: 'var(--ss-accent-subtle)',
              color: 'var(--ss-accent-ink)',
            }}
          >
            {selectedKey ?? 'Select Issue'}
          </span>
          <span
            className="truncate text-[13px] font-medium"
            style={{ color: 'var(--ss-ink-primary)' }}
          >
            {selectedSummary ?? 'Search assigned Jira work items'}
          </span>
          <kbd
            className="font-mono-tech ml-1 inline-flex shrink-0 items-center gap-0.5 rounded border px-1.5 py-0.5 text-[11px]"
            style={{
              borderColor: 'var(--ss-border-default)',
              backgroundColor: 'var(--ss-bg-subtle)',
              color: 'var(--ss-ink-muted)',
            }}
          >
            <Command className="h-2.5 w-2.5" aria-hidden="true" />K
          </kbd>
        </button>
      </div>

      {/* Right: Runtime Data Mode + Scope Diagnostics + Refresh + Evidence Toggle */}
      <div className="flex items-center gap-2">
        <span
          className="hidden text-[12px] xl:inline"
          style={{ color: 'var(--ss-ink-muted)' }}
          title="Active Engineer Context"
        >
          {activeUserLabel}
        </span>

        {/* Runtime DATA_MODE Switcher */}
        <div
          role="group"
          aria-label="Data source mode"
          className="flex items-center rounded-md border p-0.5"
          style={{
            borderColor: 'var(--ss-border-default)',
            backgroundColor: 'var(--ss-bg-subtle)',
          }}
        >
          {MODE_OPTIONS.map((opt) => {
            const active = dataMode === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                title={opt.hint}
                onClick={() => onChangeMode(opt.value)}
                aria-pressed={active}
                className={`cursor-pointer rounded px-2.5 py-1 text-[12px] font-semibold transition-colors duration-150 ${
                  active ? 'shadow-xs' : 'hover:text-[#172B4D]'
                }`}
                style={{
                  backgroundColor: active ? 'var(--ss-bg-surface)' : 'transparent',
                  color: active ? 'var(--ss-accent)' : 'var(--ss-ink-secondary)',
                }}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* Scope & Preview API Diagnostics Popover */}
        <Popover.Root>
          <Popover.Trigger asChild>
            <button
              type="button"
              className="flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-[12px] font-medium transition-colors duration-150 hover:border-[#B3B9C4]"
              style={{
                borderColor: degradedScopes.length > 0 ? '#F0D58A' : 'var(--ss-border-default)',
                backgroundColor:
                  degradedScopes.length > 0 ? 'var(--ss-status-caution-bg)' : 'var(--ss-bg-surface)',
                color:
                  degradedScopes.length > 0 ? 'var(--ss-status-caution)' : 'var(--ss-ink-secondary)',
              }}
              aria-label="Inspect Teamwork Graph scope diagnostics"
            >
              {degradedScopes.length > 0 ? (
                <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <ShieldCheck
                  className="h-3.5 w-3.5 shrink-0"
                  style={{ color: 'var(--ss-status-ready)' }}
                  aria-hidden="true"
                />
              )}
              <span>
                {degradedScopes.length > 0
                  ? `${degradedScopes.length} Scope Notice`
                  : `${scopeDiagnostics.length || 5} Scopes OK`}
              </span>
            </button>
          </Popover.Trigger>
          <Popover.Portal>
            <Popover.Content
              align="end"
              sideOffset={6}
              className="z-50 w-[360px] rounded-lg border p-3 shadow-lg"
              style={{
                backgroundColor: 'var(--ss-bg-surface)',
                borderColor: 'var(--ss-border-default)',
              }}
            >
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-[13px] font-semibold" style={{ color: 'var(--ss-ink-primary)' }}>
                  Teamwork Graph &amp; Jira Scope Diagnostics
                </h3>
                <span
                  className="font-mono-tech rounded px-1.5 py-0.5 text-[11px] uppercase"
                  style={{
                    backgroundColor: 'var(--ss-bg-subtle)',
                    color: 'var(--ss-ink-secondary)',
                  }}
                >
                  {dataMode}
                </span>
              </div>
              <p className="mb-2.5 text-[12px]" style={{ color: 'var(--ss-ink-secondary)' }}>
                Teamwork Graph is a Preview API. Empty or ungranted scopes are reported explicitly
                instead of inventing missing artifacts.
              </p>
              <ul className="space-y-1.5">
                {scopeDiagnostics.map((scope) => {
                  const isPartial =
                    scope.status === 'empty_or_ungranted' || scope.status === 'preview_unavailable';
                  return (
                    <li
                      key={`${scope.scope}-${scope.domain}`}
                      className="rounded border p-2"
                      style={{
                        borderColor: isPartial ? '#F0D58A' : 'var(--ss-border-default)',
                        backgroundColor: isPartial
                          ? 'var(--ss-status-caution-bg)'
                          : 'var(--ss-bg-canvas)',
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <code
                          className="font-mono-tech text-[11px] font-medium"
                          style={{ color: 'var(--ss-ink-primary)' }}
                        >
                          {scope.scope}
                        </code>
                        <span
                          className="text-[11px] font-semibold"
                          style={{
                            color: isPartial
                              ? 'var(--ss-status-caution)'
                              : 'var(--ss-status-ready)',
                          }}
                        >
                          {scope.status}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px]" style={{ color: 'var(--ss-ink-secondary)' }}>
                        {scope.note}
                      </p>
                    </li>
                  );
                })}
              </ul>
            </Popover.Content>
          </Popover.Portal>
        </Popover.Root>

        <button
          type="button"
          onClick={onRefresh}
          disabled={isRefreshing}
          className="flex cursor-pointer items-center justify-center rounded-md border p-1.5 transition-colors duration-150 hover:border-[#B3B9C4] hover:bg-[#F7F8F9] disabled:opacity-50"
          style={{
            borderColor: 'var(--ss-border-default)',
            color: 'var(--ss-ink-secondary)',
          }}
          title="Refresh dependency map"
          aria-label="Refresh dependency map"
        >
          <RefreshCw
            className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
        </button>

        <button
          type="button"
          onClick={onToggleEvidenceRail}
          aria-pressed={isEvidenceRailOpen}
          className="flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-[12px] font-semibold transition-colors duration-150"
          style={{
            borderColor: isEvidenceRailOpen ? 'var(--ss-accent)' : 'var(--ss-border-default)',
            backgroundColor: isEvidenceRailOpen
              ? 'var(--ss-accent-subtle)'
              : 'var(--ss-bg-surface)',
            color: isEvidenceRailOpen ? 'var(--ss-accent-ink)' : 'var(--ss-ink-secondary)',
          }}
          title="Toggle Signature Evidence Rail (Shortcut: E)"
        >
          {isEvidenceRailOpen ? (
            <PanelRightClose className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <PanelRightOpen className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>Evidence Rail</span>
        </button>
      </div>
    </header>
  );
};
