import React from 'react';
import { ArrowUpRight, ShieldCheck } from 'lucide-react';
import { RecommendedNextAction } from '@shared/schemas';

interface NextActionPanelProps {
  recommendation: RecommendedNextAction;
  hasUncertainty: boolean;
  missingContext: string[];
  onSelectCitation: (sourceId: string) => void;
}

export const NextActionPanel: React.FC<NextActionPanelProps> = ({
  recommendation,
  hasUncertainty,
  missingContext,
  onSelectCitation,
}) => (
  <section aria-labelledby="ss-next-action-heading" className="space-y-2">
    <h3
      id="ss-next-action-heading"
      className="text-[11px] font-bold tracking-[0.06em] uppercase text-[#44546F]"
    >
      Recommended Next Action
    </h3>

    <div className="rounded-[8px] border border-[#CCE0FF] bg-[#E9F2FF]/65 p-3.5">
      <div className="flex items-start gap-2">
        <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-[#0055CC]" aria-hidden="true" />
        <p className="text-[13px] leading-snug font-bold text-[#172B4D]">{recommendation.action}</p>
      </div>

      <p className="mt-1.5 text-[12px] leading-relaxed text-[#44546F]">
        {recommendation.rationale}
      </p>

      <div className="mt-2.5 flex flex-wrap items-center gap-1">
        {recommendation.evidence.map((ev) => (
          <button
            key={`next-${ev.sourceId}`}
            type="button"
            onClick={() => onSelectCitation(ev.sourceId)}
            className="font-mono-tech inline-flex items-center gap-1 rounded-[4px] border border-[#CCE0FF] bg-white px-1.5 py-0.5 text-[10px] font-semibold text-[#0055CC] hover:bg-[#CCE0FF]/50"
            title={`Inspect supporting evidence ${ev.sourceId}`}
          >
            <ShieldCheck className="h-2.5 w-2.5" aria-hidden="true" />
            <span>{ev.sourceId}</span>
          </button>
        ))}
      </div>

      {hasUncertainty && missingContext.length > 0 && (
        <div className="mt-3 border-t border-[#CCE0FF] pt-2 text-[11px] text-[#44546F]">
          <span className="font-semibold text-[#172B4D]">Explicit gaps: </span>
          <span>{missingContext.join(' ')}</span>
        </div>
      )}
    </div>
  </section>
);
