import React from 'react';
import { useReactFlow } from '@xyflow/react';
import { AlertTriangle, Focus, GitFork, Maximize2, Minus, Plus, RotateCcw } from 'lucide-react';

interface CanvasControlsProps {
  onCenterSelected: () => void;
  onInvestigateBlocker?: () => void;
  onShowBlastRadius: () => void;
  onResetView: () => void;
  hasUpstreamBlocker: boolean;
  hasDownstream: boolean;
}

export const CanvasControls: React.FC<CanvasControlsProps> = ({
  onCenterSelected,
  onInvestigateBlocker,
  onShowBlastRadius,
  onResetView,
  hasUpstreamBlocker,
  hasDownstream,
}) => {
  const { zoomIn, zoomOut, fitView } = useReactFlow();

  return (
    <div
      aria-label="Relationship canvas controls"
      className="flex flex-wrap items-center gap-1 rounded-[6px] border border-[#DFE1E6] bg-white p-1 shadow-sm"
    >
      <button
        type="button"
        onClick={() => zoomIn({ duration: 180 })}
        aria-label="Zoom in relationship canvas"
        title="Zoom in"
        className="rounded-[4px] p-1.5 text-[#44546F] hover:bg-[#F1F2F4] hover:text-[#172B4D]"
      >
        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={() => zoomOut({ duration: 180 })}
        aria-label="Zoom out relationship canvas"
        title="Zoom out"
        className="rounded-[4px] p-1.5 text-[#44546F] hover:bg-[#F1F2F4] hover:text-[#172B4D]"
      >
        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
      </button>

      <div className="mx-0.5 h-4 w-px bg-[#DFE1E6]" aria-hidden="true" />

      <button
        type="button"
        onClick={onCenterSelected}
        aria-label="Focus selected issue"
        title="Focus selected issue (Enter)"
        className="inline-flex items-center gap-1 rounded-[4px] bg-[#E9F2FF] px-2 py-1 text-[11px] font-semibold text-[#0055CC] hover:bg-[#CCE0FF]"
      >
        <Focus className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Focus selected</span>
      </button>

      {hasUpstreamBlocker && onInvestigateBlocker && (
        <button
          type="button"
          onClick={onInvestigateBlocker}
          aria-label="Investigate upstream blocker"
          title="Jump to upstream blocker"
          className="inline-flex items-center gap-1 rounded-[4px] border border-[#FFD5D2] bg-[#FFECEB] px-2 py-1 text-[11px] font-semibold text-[#C9372C] hover:bg-[#FFD5D2]"
        >
          <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Investigate blocker</span>
        </button>
      )}

      {hasDownstream && (
        <button
          type="button"
          onClick={onShowBlastRadius}
          aria-label="Show blast radius"
          title="Fit full downstream blast radius"
          className="inline-flex items-center gap-1 rounded-[4px] border border-[#FEDEC8] bg-[#FFF3EB] px-2 py-1 text-[11px] font-semibold text-[#9E3E00] hover:bg-[#FEDEC8]"
        >
          <GitFork className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Blast radius</span>
        </button>
      )}

      <button
        type="button"
        onClick={() => fitView({ padding: 0.22, duration: 220 })}
        aria-label="Fit relationship graph to view"
        title="Fit to view"
        className="inline-flex items-center gap-1 rounded-[4px] px-2 py-1 text-[11px] font-semibold text-[#44546F] hover:bg-[#F1F2F4] hover:text-[#172B4D]"
      >
        <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Fit</span>
      </button>

      <button
        type="button"
        onClick={onResetView}
        aria-label="Reset graph view"
        title="Reset graph view and inspection"
        className="inline-flex items-center gap-1 rounded-[4px] px-2 py-1 text-[11px] font-semibold text-[#44546F] hover:bg-[#F1F2F4] hover:text-[#172B4D]"
      >
        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Reset</span>
      </button>
    </div>
  );
};
