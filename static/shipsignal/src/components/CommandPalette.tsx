import React from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Command } from 'cmdk';
import { ArrowRight, Focus, Keyboard, RotateCcw, Search, ShieldCheck } from 'lucide-react';
import { AssignedWorkItem, EvidenceReference } from '@shared/schemas';

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: AssignedWorkItem[];
  evidenceList: Array<{ label: string; ref: EvidenceReference }>;
  onSelectIssue: (keyOrId: string) => void;
  onSelectEvidence: (sourceId: string) => void;
  onCenterSelectedIssue: () => void;
  onResetFilters: () => void;
  onOpenShortcutHelp: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onOpenChange,
  items,
  evidenceList,
  onSelectIssue,
  onSelectEvidence,
  onCenterSelectedIssue,
  onResetFilters,
  onOpenShortcutHelp,
}) => (
  <Dialog.Root open={open} onOpenChange={onOpenChange}>
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-50 bg-[#091E42]/40" />
      <Dialog.Content
        aria-label="ShipSignal command palette"
        className="fixed top-[14%] left-1/2 z-50 w-[92vw] max-w-[580px] -translate-x-1/2 overflow-hidden rounded-[8px] border border-[#DFE1E6] bg-white shadow-2xl"
      >
        <Dialog.Title className="sr-only">
          Jump to assigned Jira issue, evidence citation, or workspace action
        </Dialog.Title>
        <Command label="ShipSignal Command Palette" className="flex flex-col">
          <div className="flex items-center gap-2 border-b border-[#DFE1E6] px-3.5 py-2.5">
            <Search className="h-4 w-4 shrink-0 text-[#626F86]" aria-hidden="true" />
            <Command.Input
              autoFocus
              placeholder="Search Jira key, issue summary, evidence citation, or action..."
              className="w-full bg-transparent text-[14px] text-[#172B4D] outline-none placeholder:text-[#626F86]"
            />
            <kbd className="font-mono-tech rounded-[4px] border border-[#DFE1E6] bg-[#F1F2F4] px-1.5 py-0.5 text-[11px] text-[#626F86]">
              ESC
            </kbd>
          </div>

          <Command.List className="ss-scroll max-h-[360px] overflow-y-auto p-2">
            <Command.Empty className="py-8 text-center text-[13px] text-[#626F86]">
              No matching Jira issues, evidence records, or actions.
            </Command.Empty>

            <Command.Group
              heading="Assigned Jira Work Items"
              className="px-2 py-1 text-[11px] font-bold tracking-wider uppercase text-[#626F86]"
            >
              {items.map((item) => {
                const keyOrId = item.key ?? item.id ?? item.summary;
                return (
                  <Command.Item
                    key={keyOrId}
                    value={`${item.key ?? ''} ${item.summary} ${item.status ?? ''}`}
                    onSelect={() => {
                      onSelectIssue(keyOrId);
                      onOpenChange(false);
                    }}
                    className="mt-1 flex cursor-pointer items-center justify-between gap-2 rounded-[6px] px-2.5 py-2 text-[13px] aria-selected:bg-[#E9F2FF]"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="font-mono-tech shrink-0 rounded-[4px] bg-[#F1F2F4] px-1.5 py-0.5 text-[11px] font-bold text-[#172B4D]">
                        {item.key ?? item.id}
                      </span>
                      <span className="truncate font-medium text-[#172B4D]">{item.summary}</span>
                    </div>
                    <ArrowRight
                      className="h-3.5 w-3.5 shrink-0 text-[#626F86]"
                      aria-hidden="true"
                    />
                  </Command.Item>
                );
              })}
            </Command.Group>

            {evidenceList.length > 0 && (
              <Command.Group
                heading="Linked Evidence Citations"
                className="mt-2 px-2 py-1 text-[11px] font-bold tracking-wider uppercase text-[#626F86]"
              >
                {evidenceList.map(({ label, ref }) => (
                  <Command.Item
                    key={`${label}-${ref.sourceId}`}
                    value={`${label} ${ref.sourceId} ${ref.displayTitle}`}
                    onSelect={() => {
                      onSelectEvidence(ref.sourceId);
                      onOpenChange(false);
                    }}
                    className="mt-1 flex cursor-pointer items-center justify-between gap-2 rounded-[6px] px-2.5 py-2 text-[13px] aria-selected:bg-[#E9F2FF]"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <ShieldCheck
                        className="h-3.5 w-3.5 shrink-0 text-[#0C66E4]"
                        aria-hidden="true"
                      />
                      <span className="font-mono-tech shrink-0 text-[11px] font-bold text-[#0C66E4]">
                        {label}
                      </span>
                      <span className="truncate text-[#172B4D]">{ref.displayTitle}</span>
                    </div>
                    <span className="font-mono-tech shrink-0 text-[11px] text-[#626F86]">
                      {ref.sourceId}
                    </span>
                  </Command.Item>
                ))}
              </Command.Group>
            )}

            <Command.Group
              heading="Workspace Actions"
              className="mt-2 px-2 py-1 text-[11px] font-bold tracking-wider uppercase text-[#626F86]"
            >
              <Command.Item
                value="center fit selected issue canvas"
                onSelect={() => {
                  onCenterSelectedIssue();
                  onOpenChange(false);
                }}
                className="mt-1 flex cursor-pointer items-center gap-2 rounded-[6px] px-2.5 py-2 text-[13px] aria-selected:bg-[#E9F2FF]"
              >
                <Focus className="h-3.5 w-3.5 text-[#44546F]" aria-hidden="true" />
                <span>Return Canvas to Selected Issue</span>
              </Command.Item>
              <Command.Item
                value="reset search filters"
                onSelect={() => {
                  onResetFilters();
                  onOpenChange(false);
                }}
                className="mt-1 flex cursor-pointer items-center gap-2 rounded-[6px] px-2.5 py-2 text-[13px] aria-selected:bg-[#E9F2FF]"
              >
                <RotateCcw className="h-3.5 w-3.5 text-[#44546F]" aria-hidden="true" />
                <span>Reset Work Rail Search &amp; Filters</span>
              </Command.Item>
              <Command.Item
                value="keyboard shortcuts help"
                onSelect={() => {
                  onOpenChange(false);
                  onOpenShortcutHelp();
                }}
                className="mt-1 flex cursor-pointer items-center gap-2 rounded-[6px] px-2.5 py-2 text-[13px] aria-selected:bg-[#E9F2FF]"
              >
                <Keyboard className="h-3.5 w-3.5 text-[#44546F]" aria-hidden="true" />
                <span>Open Keyboard Shortcuts Guide (?)</span>
              </Command.Item>
            </Command.Group>
          </Command.List>
        </Command>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>
);
