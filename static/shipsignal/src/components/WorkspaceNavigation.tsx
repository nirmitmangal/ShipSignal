import React from 'react';
import { ChevronRight, Layers, PanelLeft, PanelRight } from 'lucide-react';

interface WorkspaceNavigationProps {
  selectedKey?: string;
  showWorkDrawerToggle?: boolean;
  isWorkDrawerOpen?: boolean;
  onToggleWorkDrawer?: () => void;
  isEvidenceDrawerOpen?: boolean;
  onToggleEvidenceDrawer?: () => void;
}

export const WorkspaceNavigation: React.FC<WorkspaceNavigationProps> = ({
  selectedKey,
  showWorkDrawerToggle = false,
  isWorkDrawerOpen = false,
  onToggleWorkDrawer,
  isEvidenceDrawerOpen = false,
  onToggleEvidenceDrawer,
}) => (
  <nav aria-label="Workspace context" className="flex items-center gap-2">
    {showWorkDrawerToggle && onToggleWorkDrawer && (
      <button
        type="button"
        onClick={onToggleWorkDrawer}
        aria-expanded={isWorkDrawerOpen}
        aria-label="Toggle assigned work rail"
        className="inline-flex h-8 items-center gap-1.5 rounded-[6px] border border-[#DFE1E6] bg-white px-2.5 text-[12px] font-semibold text-[#172B4D] hover:bg-[#F7F8F9] lg:hidden"
      >
        <PanelLeft className="h-3.5 w-3.5 text-[#44546F]" aria-hidden="true" />
        <span>Work</span>
      </button>
    )}

    <div className="hidden items-center gap-1.5 rounded-[6px] border border-[#DFE1E6] bg-[#F7F8F9] px-2.5 py-1 text-[12px] text-[#44546F] xl:inline-flex">
      <Layers className="h-3.5 w-3.5 text-[#0C66E4]" aria-hidden="true" />
      <span className="font-medium text-[#172B4D]">Jira</span>
      <ChevronRight className="h-3 w-3 text-[#626F86]" aria-hidden="true" />
      <span>Payments Platform</span>
      {selectedKey && (
        <>
          <ChevronRight className="h-3 w-3 text-[#626F86]" aria-hidden="true" />
          <span className="font-mono-tech font-semibold text-[#172B4D]">{selectedKey}</span>
        </>
      )}
    </div>

    {onToggleEvidenceDrawer && (
      <button
        type="button"
        onClick={onToggleEvidenceDrawer}
        aria-expanded={isEvidenceDrawerOpen}
        aria-label="Toggle evidence rail"
        className="inline-flex h-8 items-center gap-1.5 rounded-[6px] border border-[#DFE1E6] bg-white px-2.5 text-[12px] font-semibold text-[#172B4D] hover:bg-[#F7F8F9] xl:hidden"
      >
        <PanelRight className="h-3.5 w-3.5 text-[#0C66E4]" aria-hidden="true" />
        <span>Evidence</span>
      </button>
    )}
  </nav>
);
