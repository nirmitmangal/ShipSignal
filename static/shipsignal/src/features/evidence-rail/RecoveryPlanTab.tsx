import React from 'react';
import { CheckCircle2, FileCheck2, Lock } from 'lucide-react';
import { EvidenceRegistry, RecoveryPlan, RecoveryPriority } from '@shared/intelligence';

interface RecoveryPlanTabProps {
  plan?: RecoveryPlan;
  registry: EvidenceRegistry;
  onSelectCitation: (sourceId: string) => void;
}

const PRIORITY_STYLE: Record<RecoveryPriority, { bg: string; text: string; border: string }> = {
  P0: { bg: '#FFECEB', text: '#AE2E24', border: '#FFD5D2' },
  P1: { bg: '#FFF3EB', text: '#9E3E00', border: '#FEDEC8' },
  P2: { bg: '#E9F2FF', text: '#0055CC', border: '#CCE0FF' },
};

export const RecoveryPlanTab: React.FC<RecoveryPlanTabProps> = ({
  plan,
  registry,
  onSelectCitation,
}) => {
  if (!plan || plan.actions.length === 0) {
    return (
      <div className="rounded-[6px] border border-[#DFE1E6] bg-white p-3 text-[12px] text-[#44546F]">
        No recovery actions required or insufficient loaded context for this target.
      </div>
    );
  }

  return (
    <div className="space-y-3" data-testid="recovery-plan-tab">
      <div className="flex items-center justify-between rounded-[6px] border border-[#DFE1E6] bg-[#F7F8F9] px-3 py-2 text-[11px] text-[#44546F]">
        <span className="inline-flex items-center gap-1.5 font-semibold text-[#172B4D]">
          <Lock className="h-3.5 w-3.5 text-[#166B48]" aria-hidden="true" />
          <span>Read-only recovery plan · Zero Jira writes</span>
        </span>
        <span className="font-mono-tech text-[10px]">Confidence: {plan.confidence.level}</span>
      </div>

      <div className="space-y-2.5">
        {plan.actions.map((act, index) => {
          const pStyle = PRIORITY_STYLE[act.priority];
          const isTop = index === 0;
          return (
            <div
              key={act.id}
              data-testid={`recovery-action-rank-${act.rank}`}
              className={`rounded-[6px] border p-3 ${
                isTop
                  ? 'border-[#0C66E4] bg-[#E9F2FF]/45 shadow-[inset_3px_0_0_#0C66E4]'
                  : 'border-[#DFE1E6] bg-white'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span
                    className="font-mono-tech rounded-[4px] border px-1.5 py-0.5 text-[10px] font-bold"
                    style={{
                      backgroundColor: pStyle.bg,
                      color: pStyle.text,
                      borderColor: pStyle.border,
                    }}
                  >
                    #{act.rank} · {act.priority}
                  </span>
                  {isTop && (
                    <span className="inline-flex items-center gap-1 rounded-[4px] bg-[#0C66E4] px-1.5 py-0.5 text-[10px] font-semibold text-white">
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      <span>Top Priority</span>
                    </span>
                  )}
                </div>

                <span className="font-mono-tech text-[10px] uppercase text-[#626F86]">
                  {act.category.replace(/_/g, ' ')}
                </span>
              </div>

              <p className="mt-2 text-[12.5px] font-semibold leading-[1.4] text-[#172B4D]">
                {act.action}
              </p>
              <p className="mt-1 text-[11.5px] leading-[1.4] text-[#44546F]">{act.reason}</p>

              {act.assumptions.length > 0 && (
                <p className="mt-1.5 text-[10.5px] text-[#626F86]">
                  Assumptions: {act.assumptions.join(' ')}
                </p>
              )}

              {act.evidenceIds.length > 0 && (
                <div className="mt-2 flex flex-wrap items-center gap-1.5 border-t border-[#F1F2F4] pt-2">
                  <FileCheck2 className="h-3 w-3 text-[#0C66E4]" aria-hidden="true" />
                  {act.evidenceIds.map((evId) => {
                    const entry = registry.byId[evId];
                    if (!entry) return null;
                    return (
                      <button
                        key={evId}
                        type="button"
                        onClick={() => onSelectCitation(entry.reference.sourceId)}
                        className="font-mono-tech rounded-[4px] border border-[#CCE0FF] bg-[#E9F2FF] px-1.5 py-0.5 text-[10px] font-semibold text-[#0055CC] hover:bg-[#CCE0FF]"
                      >
                        {entry.reference.sourceId}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
