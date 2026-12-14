import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  ExternalLink,
  FileText,
  GitFork,
  GitPullRequest,
  Layers,
} from 'lucide-react';
import { EvidenceReference } from '@shared/schemas';
import { formatIsoShort } from '../../lib/format/date';

interface EvidenceItemProps {
  evidence: EvidenceReference;
  categoryLabel: string;
  isHighlighted?: boolean;
  defaultExpanded?: boolean;
}

function getSourceIcon(evidence: EvidenceReference) {
  if (evidence.relationshipType === 'BLOCKED_BY' || evidence.relationshipType === 'PARENT') {
    return <GitFork className="h-3.5 w-3.5 shrink-0 text-[#44546F]" aria-hidden="true" />;
  }
  if (evidence.relationshipType === 'LINKED_DEVELOPMENT_ARTIFACT') {
    return <GitPullRequest className="h-3.5 w-3.5 shrink-0 text-[#0C66E4]" aria-hidden="true" />;
  }
  if (evidence.relationshipType === 'UNLINKED_RECENT_CONTEXT') {
    return <FileText className="h-3.5 w-3.5 shrink-0 text-[#626F86]" aria-hidden="true" />;
  }
  return <Layers className="h-3.5 w-3.5 shrink-0 text-[#0C66E4]" aria-hidden="true" />;
}

export const EvidenceItem: React.FC<EvidenceItemProps> = ({
  evidence,
  categoryLabel,
  isHighlighted = false,
  defaultExpanded = false,
}) => {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const isSynthetic = evidence.synthetic === true || evidence.sourceType === 'synthetic_mock';
  const isReplay = evidence.sourceType === 'recorded_replay';
  const allowExternalUrl = !isSynthetic && !isReplay && Boolean(evidence.sourceUrl);

  return (
    <div
      data-evidence-id={evidence.sourceId}
      className={`rounded-[6px] border bg-white transition-colors duration-[180ms] ${
        isHighlighted
          ? 'border-[#0C66E4] ring-2 ring-[#0C66E4]/20'
          : 'border-[#DFE1E6] hover:border-[#B3B9C4]'
      }`}
    >
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        className="flex w-full items-start justify-between gap-2 p-2.5 text-left"
      >
        <div className="flex min-w-0 items-start gap-2">
          <span className="mt-0.5">{getSourceIcon(evidence)}</span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-mono-tech text-[11px] font-bold text-[#172B4D]">
                {evidence.sourceId}
              </span>
              <span className="rounded-[4px] border border-[#DFE1E6] bg-[#F7F8F9] px-1.5 py-0.25 text-[10px] font-medium text-[#44546F]">
                {categoryLabel}
              </span>
            </div>
            <p className="mt-0.5 line-clamp-2 text-[12px] leading-snug text-[#44546F]">
              {evidence.displayTitle}
            </p>
          </div>
        </div>

        <span className="mt-0.5 shrink-0 text-[#626F86]" aria-hidden="true">
          {expanded ? (
            <ChevronDown className="h-3.5 w-3.5" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5" />
          )}
        </span>
      </button>

      {expanded && (
        <div className="space-y-1.5 border-t border-[#F1F2F4] bg-[#FAFBFC] px-3 py-2 text-[11px] text-[#44546F]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[#626F86]">Source Type</span>
            <code className="font-mono-tech text-[10px] text-[#172B4D]">{evidence.sourceType}</code>
          </div>
          {evidence.relationshipType && (
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#626F86]">Relation</span>
              <code className="font-mono-tech text-[10px] text-[#172B4D]">
                {evidence.relationshipType}
              </code>
            </div>
          )}
          {evidence.capturedAt && (
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#626F86]">Timestamp</span>
              <span className="font-mono-tech text-[10px] text-[#172B4D]">
                {formatIsoShort(evidence.capturedAt)}
              </span>
            </div>
          )}
          <div className="flex items-center justify-between gap-2 border-t border-[#DFE1E6] pt-1.5">
            <span className="text-[#626F86]">Record Origin</span>
            {isReplay ? (
              <span className="rounded-[4px] border border-[#CCE0FF] bg-[#E9F2FF] px-1.5 py-0.25 text-[10px] font-semibold text-[#0055CC]">
                Replayed capture
              </span>
            ) : isSynthetic ? (
              <span className="rounded-[4px] border border-[#F5CD47] bg-[#FFF7D6] px-1.5 py-0.25 text-[10px] font-semibold text-[#9E3E00]">
                Simulated record
              </span>
            ) : (
              <span className="rounded-[4px] border border-[#BAF3DB] bg-[#DCFFF1] px-1.5 py-0.25 text-[10px] font-semibold text-[#166B48]">
                Live record
              </span>
            )}
          </div>
          {allowExternalUrl && evidence.sourceUrl && (
            <div className="flex justify-end pt-1">
              <a
                href={evidence.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0055CC] hover:underline"
              >
                <span>Open source record</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
