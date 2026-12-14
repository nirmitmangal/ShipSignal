import React from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Keyboard, X } from 'lucide-react';

interface ShortcutHelpProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const SHORTCUTS: Array<{ keys: string[]; description: string }> = [
  { keys: ['/'], description: 'Focus assigned issue search input' },
  { keys: ['Ctrl', 'K'], description: 'Open command palette (Cmd+K on macOS)' },
  { keys: ['J'], description: 'Select next assigned issue in list' },
  { keys: ['K'], description: 'Select previous assigned issue in list' },
  { keys: ['Enter'], description: 'Focus & fit selected issue on relationship canvas' },
  { keys: ['?'], description: 'Toggle this keyboard shortcut guide' },
  { keys: ['Esc'], description: 'Close active overlay, selection card, or drawer' },
];

export const ShortcutHelp: React.FC<ShortcutHelpProps> = ({ open, onOpenChange }) => (
  <Dialog.Root open={open} onOpenChange={onOpenChange}>
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-50 bg-[#091E42]/40" />
      <Dialog.Content className="fixed top-1/2 left-1/2 z-50 w-[92vw] max-w-[460px] -translate-x-1/2 -translate-y-1/2 rounded-[8px] border border-[#DFE1E6] bg-white p-5 shadow-xl">
        <div className="flex items-start justify-between gap-3 border-b border-[#DFE1E6] pb-3">
          <div className="flex items-center gap-2">
            <Keyboard className="h-4 w-4 text-[#0C66E4]" aria-hidden="true" />
            <Dialog.Title className="text-[15px] font-bold text-[#172B4D]">
              Keyboard Shortcuts
            </Dialog.Title>
          </div>
          <Dialog.Close asChild>
            <button
              type="button"
              aria-label="Close keyboard shortcuts"
              className="rounded-[4px] p-1 text-[#626F86] hover:bg-[#F1F2F4] hover:text-[#172B4D]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </Dialog.Close>
        </div>

        <Dialog.Description className="mt-2 text-[12px] text-[#626F86]">
          Single-key shortcuts stay disabled while typing inside search or text fields.
        </Dialog.Description>

        <ul className="mt-3 divide-y divide-[#F1F2F4]">
          {SHORTCUTS.map((item) => (
            <li key={item.description} className="flex items-center justify-between gap-3 py-2.5">
              <span className="text-[13px] text-[#172B4D]">{item.description}</span>
              <div className="flex shrink-0 items-center gap-1">
                {item.keys.map((key) => (
                  <kbd
                    key={key}
                    className="font-mono-tech rounded-[4px] border border-[#DFE1E6] bg-[#F7F8F9] px-1.5 py-0.5 text-[11px] font-semibold text-[#172B4D]"
                  >
                    {key}
                  </kbd>
                ))}
              </div>
            </li>
          ))}
        </ul>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>
);
