import React from 'react';
import { Info, ShieldCheck } from 'lucide-react';
import { BriefFinding, EvidenceReference, RecentWorkContext } from '@shared/schemas';
import { EvidenceItem } from './EvidenceItem';

interface EvidenceListProps {
  findings: BriefFinding[];
  linkedRecords: Array<{ categoryLabel: string; evidence: EvidenceReference }>;
  recentContext: RecentWorkContext[];
  highlightedEvidenceId?: string | null;
  onSelectCitation: (sourceId: string) => void;
}

export const EvidenceList: React.FC<EvidenceListProps> = ({
  findings,
  linkedRecords,
  recentContext,
  highlightedEvidenceId,
  onSelectCitation,
}) => (
  <div className="space-y-4">
    {/* B. WHY THIS MATTERS */}
    <section aria-labelledby="ss-findings-heading" className="space-y-2">
      <h3
        id="ss-findings-heading"
        className="text-[11px] font-bold tracking-[0.06em] uppercase text-[#44546F]"
      >
        Why This Matters
      </h3>

      {findings.length === 0 ? (
        <div className="rounded-[6px] border border-[#DFE1E6] bg-[#F7F8F9] p-3 text-[12px] text-[#44546F]">
          Not enough linked context to make an evidence-backed recommendation.
        </div>
      ) : (
        <ul className="space-y-2">
          {findings.map((finding) => (
            <li
              key={finding.id}
              className="rounded-[6px] border border-[#DFE1E6] bg-white p-2.5 text-[12px] leading-snug text-[#172B4D]"
            >
              <p>{finding.statement}</p>
              <div className="mt-1.5 flex flex-wrap items-center gap-1">
                {finding.evidence.map((ev) => (
                  <button
                    key={`${finding.id}-${ev.sourceId}`}
                    type="button"
                    onClick={() => onSelectCitation(ev.sourceId)}
                    className="font-mono-tech inline-flex items-center gap-1 rounded-[4px] border border-[#CCE0FF] bg-[#E9F2FF] px-1.5 py-0.5 text-[10px] font-semibold text-[#0055CC] hover:bg-[#CCE0FF]"
                    title={`Jump to evidence ${ev.sourceId}`}
                  >
                    <ShieldCheck className="h-2.5 w-2.5" aria-hidden="true" />
                    <span>{ev.sourceId}</span>
                  </button>
                ))}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>

    {/* C. LINKED EVIDENCE */}
    <section aria-labelledby="ss-linked-evidence-heading" className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <h3
          id="ss-linked-evidence-heading"
          className="text-[11px] font-bold tracking-[0.06em] uppercase text-[#44546F]"
        >
          Linked Evidence
        </h3>
        <span className="font-mono-tech text-[11px] text-[#626F86]">
          {linkedRecords.length} record{linkedRecords.length === 1 ? '' : 's'}
        </span>
      </div>

      {linkedRecords.length === 0 ? (
        <div className="rounded-[6px] border border-[#DFE1E6] bg-[#F7F8F9] p-3 text-[12px] text-[#44546F]">
          No linked development artifacts or relationship records found.
        </div>
      ) : (
        <div className="space-y-1.5">
          {linkedRecords.map((entry, idx) => (
            <EvidenceItem
              key={`${entry.evidence.sourceId}-${idx}`}
              evidence={entry.evidence}
              categoryLabel={entry.categoryLabel}
              isHighlighted={highlightedEvidenceId === entry.evidence.sourceId}
              defaultExpanded={idx === 0}
            />
          ))}
        </div>
      )}
    </section>

    {/* UNLINKED RECENT USER CONTEXT (explicitly separate from issue graph edges) */}
    {recentContext.length > 0 && (
      <section aria-labelledby="ss-recent-context-heading" className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <h3
            id="ss-recent-context-heading"
            className="text-[11px] font-bold tracking-[0.06em] uppercase text-[#626F86]"
          >
            Recent User Context (Unlinked)
          </h3>
          <span className="rounded-[4px] border border-[#DFE1E6] bg-[#F1F2F4] px-1.5 py-0.25 text-[10px] font-medium text-[#626F86]">
            No Graph edge
          </span>
        </div>

        <p className="flex items-start gap-1.5 text-[11px] leading-snug text-[#626F86]">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            Recent Confluence objects are shown for situational awareness only; they are not linked
            to the selected Jira issue by a Graph edge.
          </span>
        </p>

        <div className="space-y-1.5">
          {recentContext.map((item) => (
            <EvidenceItem
              key={`${item.objectId}::${item.objectType}::${item.evidence.sourceType}`}
              evidence={item.evidence}
              categoryLabel={item.objectType}
              isHighlighted={highlightedEvidenceId === item.evidence.sourceId}
            />
          ))}
        </div>
      </section>
    )}
  </div>
);
