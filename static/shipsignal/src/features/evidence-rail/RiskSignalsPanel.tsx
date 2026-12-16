import React from 'react';
import { AlertTriangle, FileCheck2, Info, ShieldCheck } from 'lucide-react';
import { EvidenceRegistry, ItemRiskAssessment, RiskSeverity } from '@shared/intelligence';

interface RiskSignalsPanelProps {
  assessment: ItemRiskAssessment;
  registry: EvidenceRegistry;
  onSelectCitation: (sourceId: string) => void;
}

const SEVERITY_BADGE: Record<
  RiskSeverity,
  { label: string; bg: string; text: string; border: string }
> = {
  critical: { label: 'Critical', bg: '#FFECEB', text: '#AE2E24', border: '#FFD5D2' },
  high: { label: 'High', bg: '#FFF3EB', text: '#9E3E00', border: '#FEDEC8' },
  medium: { label: 'Medium', bg: '#FFF7D6', text: '#7F5F01', border: '#F5CD47' },
  low: { label: 'Low', bg: '#DCFFF1', text: '#166B48', border: '#BAF3DB' },
  unknown: { label: 'Unverified', bg: '#F1F2F4', text: '#44546F', border: '#DFE1E6' },
};

export const RiskSignalsPanel: React.FC<RiskSignalsPanelProps> = ({
  assessment,
  registry,
  onSelectCitation,
}) => {
  const overall = SEVERITY_BADGE[assessment.overallSeverity];
  const provenanceLabel = assessment.provenance.mixed
    ? 'Mixed'
    : assessment.provenance.live
      ? 'Live'
      : assessment.provenance.replay
        ? 'Replay (Synthetic)'
        : 'Synthetic';

  return (
    <section aria-label="Risk signals assessment" className="space-y-3">
      <div className="rounded-[6px] border border-[#DFE1E6] bg-[#F7F8F9] p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-[#0C66E4]" aria-hidden="true" />
            <span className="text-[11px] font-bold tracking-wider uppercase text-[#44546F]">
              Intelligence Assessment
            </span>
          </div>
          <span
            data-testid="inspector-overall-severity"
            className="rounded-[4px] border px-2 py-0.5 text-[11px] font-bold"
            style={{
              backgroundColor: overall.bg,
              color: overall.text,
              borderColor: overall.border,
            }}
          >
            {overall.label}
          </span>
        </div>

        <div className="mt-2 grid grid-cols-3 gap-2 text-[11px]">
          <div className="rounded-[4px] border border-[#DFE1E6] bg-white px-2 py-1.5">
            <div className="text-[10px] font-semibold uppercase text-[#626F86]">Confidence</div>
            <div className="font-mono-tech mt-0.5 font-semibold capitalize text-[#172B4D]">
              {assessment.confidence.level}
            </div>
          </div>
          <div className="rounded-[4px] border border-[#DFE1E6] bg-white px-2 py-1.5">
            <div className="text-[10px] font-semibold uppercase text-[#626F86]">Coverage</div>
            <div className="font-mono-tech mt-0.5 font-semibold capitalize text-[#172B4D]">
              {assessment.coverageStatus.replace('_', ' ')}
            </div>
          </div>
          <div className="rounded-[4px] border border-[#DFE1E6] bg-white px-2 py-1.5">
            <div className="text-[10px] font-semibold uppercase text-[#626F86]">Provenance</div>
            <div className="font-mono-tech mt-0.5 font-semibold text-[#172B4D]">
              {provenanceLabel}
            </div>
          </div>
        </div>

        {assessment.uncertaintyNotes.length > 0 && (
          <div className="mt-2.5 rounded-[4px] border border-[#F5CD47] bg-[#FFF7D6] p-2 text-[11px] text-[#7F5F01]">
            <div className="flex items-center gap-1 font-semibold">
              <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Missing-context warnings</span>
            </div>
            <ul className="mt-1 list-disc space-y-0.5 pl-4">
              {assessment.uncertaintyNotes.map((note, idx) => (
                <li key={idx}>{note}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {assessment.signals.length === 0 ? (
        <div className="rounded-[6px] border border-[#DFE1E6] bg-white p-3 text-[12px] text-[#44546F]">
          No risk signals triggered under complete query coverage.
        </div>
      ) : (
        <div className="space-y-2.5">
          {assessment.signals.map((signal) => {
            const sev = SEVERITY_BADGE[signal.severity];
            return (
              <div
                key={signal.ruleId}
                data-testid={`risk-signal-${signal.ruleId}`}
                className="rounded-[6px] border border-[#DFE1E6] bg-white p-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <AlertTriangle
                      className="h-3.5 w-3.5 shrink-0 text-[#9E3E00]"
                      aria-hidden="true"
                    />
                    <span className="font-mono-tech text-[10px] font-bold uppercase text-[#44546F]">
                      {signal.ruleId}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="rounded-[4px] border border-[#DFE1E6] bg-[#F7F8F9] px-1.5 py-0.5 text-[10px] font-medium capitalize text-[#44546F]">
                      {signal.availability}
                    </span>
                    <span
                      className="rounded-[4px] border px-1.5 py-0.5 text-[10px] font-bold"
                      style={{
                        backgroundColor: sev.bg,
                        color: sev.text,
                        borderColor: sev.border,
                      }}
                    >
                      {sev.label}
                    </span>
                  </div>
                </div>

                <h4 className="mt-1.5 text-[12.5px] font-semibold text-[#172B4D]">
                  {signal.title}
                </h4>
                <p className="mt-1 text-[12px] leading-[1.45] text-[#44546F]">
                  {signal.explanation}
                </p>

                <div className="mt-2 rounded-[4px] bg-[#F7F8F9] px-2 py-1.5 text-[11px] text-[#44546F]">
                  <span className="font-semibold text-[#172B4D]">Rule: </span>
                  <span>{signal.detectionRule}</span>
                </div>

                {signal.evidenceIds.length > 0 && (
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <FileCheck2 className="h-3 w-3 text-[#0C66E4]" aria-hidden="true" />
                    {signal.evidenceIds.map((evId) => {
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
      )}
    </section>
  );
};
