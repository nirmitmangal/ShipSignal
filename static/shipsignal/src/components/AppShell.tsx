import React from 'react';
import { X } from 'lucide-react';

interface AppShellProps {
  header: React.ReactNode;
  overviewStrip?: React.ReactNode;
  workRail: React.ReactNode;
  canvas: React.ReactNode;
  evidenceRail: React.ReactNode;
  isWorkDrawerOpen: boolean;
  onCloseWorkDrawer: () => void;
  isEvidenceDrawerOpen: boolean;
  onCloseEvidenceDrawer: () => void;
}

export const AppShell: React.FC<AppShellProps> = ({
  header,
  overviewStrip,
  workRail,
  canvas,
  evidenceRail,
  isWorkDrawerOpen,
  onCloseWorkDrawer,
  isEvidenceDrawerOpen,
  onCloseEvidenceDrawer,
}) => (
  <div className="flex h-screen w-screen flex-col overflow-hidden bg-[#F7F8F9] text-[#172B4D]">
    {header}

    <div className="relative flex min-h-0 flex-1 overflow-hidden">
      {/* Desktop Left Work Rail (280px) */}
      <aside
        aria-label="Assigned work rail"
        className="hidden h-full w-[280px] shrink-0 flex-col border-r border-[#DFE1E6] bg-white lg:flex"
      >
        {workRail}
      </aside>

      {/* Mobile/Tablet Left Drawer (<1024px) */}
      {isWorkDrawerOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#091E42]/35"
            aria-hidden="true"
            onClick={onCloseWorkDrawer}
          />
          <aside
            aria-label="Assigned work drawer"
            className="relative z-50 flex h-full w-[290px] max-w-[85vw] flex-col border-r border-[#DFE1E6] bg-white shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-[#DFE1E6] bg-[#F1F2F4] px-3 py-2">
              <span className="text-[11px] font-bold tracking-wider uppercase text-[#44546F]">
                Assigned Work
              </span>
              <button
                type="button"
                onClick={onCloseWorkDrawer}
                aria-label="Close assigned work drawer"
                className="rounded-[4px] p-1 text-[#626F86] hover:bg-white hover:text-[#172B4D]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="min-h-0 flex-1">{workRail}</div>
          </aside>
        </div>
      )}

      {/* Center Flexible Relationship Canvas */}
      <main
        aria-label="Relationship canvas workspace"
        className="relative flex min-w-0 flex-1 flex-col bg-[#F7F8F9]"
      >
        {overviewStrip}
        <div className="relative min-h-0 flex-1">{canvas}</div>
      </main>

      {/* Desktop Right Evidence Rail (352px, within 340–360px spec) */}
      <aside
        aria-label="Evidence and next action rail"
        className="hidden h-full w-[352px] shrink-0 flex-col border-l border-[#DFE1E6] bg-white xl:flex"
      >
        {evidenceRail}
      </aside>

      {/* Controlled Evidence Drawer (<1280px) */}
      {isEvidenceDrawerOpen && (
        <div className="fixed inset-0 z-40 flex justify-end xl:hidden">
          <div
            className="fixed inset-0 bg-[#091E42]/35"
            aria-hidden="true"
            onClick={onCloseEvidenceDrawer}
          />
          <aside
            aria-label="Evidence and next action drawer"
            className="relative z-50 flex h-full w-[360px] max-w-[90vw] flex-col border-l border-[#DFE1E6] bg-white shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-[#DFE1E6] bg-[#F1F2F4] px-3 py-2">
              <span className="text-[11px] font-bold tracking-wider uppercase text-[#44546F]">
                Evidence &amp; Next Action
              </span>
              <button
                type="button"
                onClick={onCloseEvidenceDrawer}
                aria-label="Close evidence rail drawer"
                className="rounded-[4px] p-1 text-[#626F86] hover:bg-white hover:text-[#172B4D]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="min-h-0 flex-1">{evidenceRail}</div>
          </aside>
        </div>
      )}
    </div>
  </div>
);
