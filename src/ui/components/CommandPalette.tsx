import React from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Command } from 'cmdk';
import { ArrowRight, Database, FileSearch, Search, ShieldCheck } from 'lucide-react';
import { AssignedWorkItemSummary, DataMode, EvidenceRef } from '@shared/schemas';

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: AssignedWorkItemSummary[];
  evidenceIndex: EvidenceRef[];
  onSelectIssue: (key: string) => void;
  onSelectEvidence: (evidenceId: string) => void;
  onChangeMode: (mode: DataMode) => void;
  onSwitchTab: (tab: 'canvas' | 'brief' | 'rovo') => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onOpenChange,
  items,
  evidenceIndex,
  onSelectIssue,
  onSelectEvidence,
  onChangeMode,
  onSwitchTab,
}) => {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[#091E42]/40" />
        <Dialog.Content
          aria-label="ShipSignal command palette"
          className="fixed top-[14%] left-1/2 z-50 w-[92vw] max-w-[580px] -translate-x-1/2 overflow-hidden rounded-lg border bg-white shadow-2xl"
          style={{ borderColor: 'var(--ss-border-default)' }}
        >
          <Dialog.Title className="sr-only">
            Jump to assigned Jira issue, evidence citation, or data mode
          </Dialog.Title>
          <Command label="ShipSignal Command Palette" className="flex flex-col">
            <div
              className="flex items-center gap-2 border-b px-3.5 py-2.5"
              style={{ borderColor: 'var(--ss-border-default)' }}
            >
              <Search className="h-4 w-4 shrink-0" style={{ color: 'var(--ss-ink-muted)' }} aria-hidden="true" />
              <Command.Input
                autoFocus
                placeholder="Search Jira key, blocker summary, [EV-xx], or mode..."
                className="w-full bg-transparent text-[14px] outline-none placeholder:text-[#626F86]"
                style={{ color: 'var(--ss-ink-primary)' }}
              />
              <kbd
                className="font-mono-tech rounded border px-1.5 py-0.5 text-[11px]"
                style={{
                  borderColor: 'var(--ss-border-default)',
                  backgroundColor: 'var(--ss-bg-subtle)',
                  color: 'var(--ss-ink-muted)',
                }}
              >
                ESC
              </kbd>
            </div>

            <Command.List className="ss-scroll max-h-[360px] overflow-y-auto p-2">
              <Command.Empty
                className="py-8 text-center text-[13px]"
                style={{ color: 'var(--ss-ink-muted)' }}
              >
                No matching Jira issues, evidence records, or commands.
              </Command.Empty>

              <Command.Group
                heading="Assigned Jira Work Items"
                className="px-2 py-1 text-[11px] font-bold tracking-wider uppercase text-[#626F86]"
              >
                {items.map((item) => (
                  <Command.Item
                    key={item.id}
                    value={`${item.key} ${item.summary} ${item.parentKey ?? ''}`}
                    onSelect={() => {
                      onSelectIssue(item.key);
                      onOpenChange(false);
                    }}
                    className="mt-1 flex cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 py-2 text-[13px] aria-selected:bg-[#E9F2FF]"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className="font-mono-tech shrink-0 rounded px-1.5 py-0.5 text-[11px] font-bold"
                        style={{
                          backgroundColor: 'var(--ss-bg-subtle)',
                          color: 'var(--ss-ink-primary)',
                        }}
                      >
                        {item.key}
                      </span>
                      <span className="truncate font-medium" style={{ color: 'var(--ss-ink-primary)' }}>
                        {item.summary}
                      </span>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#626F86]" aria-hidden="true" />
                  </Command.Item>
                ))}
              </Command.Group>

              {evidenceIndex.length > 0 && (
                <Command.Group
                  heading="Verified Evidence Records"
                  className="mt-2 px-2 py-1 text-[11px] font-bold tracking-wider uppercase text-[#626F86]"
                >
                  {evidenceIndex.map((ev) => (
                    <Command.Item
                      key={ev.id}
                      value={`${ev.id} ${ev.ariOrKey} ${ev.title} ${ev.excerpt}`}
                      onSelect={() => {
                        onSelectEvidence(ev.id);
                        onOpenChange(false);
                      }}
                      className="mt-1 flex cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 py-2 text-[13px] aria-selected:bg-[#E9F2FF]"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#0C66E4]" aria-hidden="true" />
                        <span className="font-mono-tech shrink-0 text-[11px] font-bold text-[#0C66E4]">
                          {ev.id}
                        </span>
                        <span className="truncate text-[#172B4D]">{ev.title}</span>
                      </div>
                      <span className="font-mono-tech shrink-0 text-[11px] text-[#626F86]">
                        {ev.ariOrKey}
                      </span>
                    </Command.Item>
                  ))}
                </Command.Group>
              )}

              <Command.Group
                heading="Workspace Views & Data Modes"
                className="mt-2 px-2 py-1 text-[11px] font-bold tracking-wider uppercase text-[#626F86]"
              >
                <Command.Item
                  value="view dependency canvas map"
                  onSelect={() => {
                    onSwitchTab('canvas');
                    onOpenChange(false);
                  }}
                  className="mt-1 flex cursor-pointer items-center gap-2 rounded-md px-2.5 py-2 text-[13px] aria-selected:bg-[#E9F2FF]"
                >
                  <FileSearch className="h-3.5 w-3.5 text-[#44546F]" aria-hidden="true" />
                  <span>Switch to Dependency Canvas (1)</span>
                </Command.Item>
                <Command.Item
                  value="view handoff brief citations"
                  onSelect={() => {
                    onSwitchTab('brief');
                    onOpenChange(false);
                  }}
                  className="mt-1 flex cursor-pointer items-center gap-2 rounded-md px-2.5 py-2 text-[13px] aria-selected:bg-[#E9F2FF]"
                >
                  <FileSearch className="h-3.5 w-3.5 text-[#44546F]" aria-hidden="true" />
                  <span>Switch to Evidence-Backed Handoff Brief (2)</span>
                </Command.Item>
                <Command.Item
                  value="view rovo agent skill mcp readiness"
                  onSelect={() => {
                    onSwitchTab('rovo');
                    onOpenChange(false);
                  }}
                  className="mt-1 flex cursor-pointer items-center gap-2 rounded-md px-2.5 py-2 text-[13px] aria-selected:bg-[#E9F2FF]"
                >
                  <FileSearch className="h-3.5 w-3.5 text-[#44546F]" aria-hidden="true" />
                  <span>Switch to Rovo &amp; MCP Inspector (3)</span>
                </Command.Item>
                {(['mock', 'replay', 'live'] as DataMode[]).map((mode) => (
                  <Command.Item
                    key={mode}
                    value={`mode ${mode} data adapter`}
                    onSelect={() => {
                      onChangeMode(mode);
                      onOpenChange(false);
                    }}
                    className="mt-1 flex cursor-pointer items-center gap-2 rounded-md px-2.5 py-2 text-[13px] aria-selected:bg-[#E9F2FF]"
                  >
                    <Database className="h-3.5 w-3.5 text-[#44546F]" aria-hidden="true" />
                    <span>Switch Data Mode to {mode.toUpperCase()}</span>
                  </Command.Item>
                ))}
              </Command.Group>
            </Command.List>
          </Command>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
