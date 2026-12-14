import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import { ShieldAlert } from 'lucide-react';
import {
  DataMode,
  EvidenceReference,
  HandoffBrief,
  RecentWorkContext,
  WorkItemContext,
} from '@shared/schemas';
import { EmptyState } from '../../components/EmptyState';
import { ErrorState } from '../../components/ErrorState';
import { LoadingState } from '../../components/LoadingState';
import { SourceModeBadge } from '../../components/SourceModeBadge';
import { AssessmentPanel } from './AssessmentPanel';
import { EvidenceList } from './EvidenceList';
import { NextActionPanel } from './NextActionPanel';

interface EvidenceRailProps {
  mode: DataMode;
  context?: WorkItemContext;
  brief?: HandoffBrief;
  recentContext: RecentWorkContext[];
  isLoading: boolean;
  error?: { code: string; message: string; retryable?: boolean };
  highlightedEvidenceId?: string | null;
  onHighlightEvidence: (sourceId: string) => void;
  onRetry: () => void;
}

function collectLinkedRecords(
  context: WorkItemContext,
): Array<{ categoryLabel: string; evidence: EvidenceReference }> {
  const seen = new Set<string>();
  const records: Array<{ categoryLabel: string; evidence: EvidenceReference }> = [];

  const pushUnique = (categoryLabel: string, evidence: EvidenceReference) => {
    const key = `${categoryLabel}:${evidence.sourceId}`;
    if (seen.has(key)) return;
    seen.add(key);
    records.push({ categoryLabel, evidence });
  };

  pushUnique('Selected Jira', context.workItem.source);

  for (const rel of context.relationships) {
    pushUnique(rel.kind, rel.evidence);
  }

  for (const related of context.relatedItems) {
    pushUnique('Related Jira', related.source);
  }

  for (const artifact of context.artifacts) {
    pushUnique(artifact.type.replace('_', ' '), artifact.source);
  }

  return records;
}

export const EvidenceRail: React.FC<EvidenceRailProps> = ({
  mode,
  context,
  brief,
  recentContext,
  isLoading,
  error,
  highlightedEvidenceId,
  onHighlightEvidence,
  onRetry,
}) => {
  const blockerCount = useMemo(
    () => context?.relationships.filter((r) => r.kind === 'BLOCKED_BY').length ?? 0,
    [context],
  );

  const linkedRecords = useMemo(() => (context ? collectLinkedRecords(context) : []), [context]);

  const handleCitationSelect = (sourceId: string) => {
    onHighlightEvidence(sourceId);
    const el = document.querySelector(`[data-evidence-id="${CSS.escape(sourceId)}"]`);
    if (el instanceof HTMLElement) {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  return (
    <div className="flex h-full flex-col bg-white">
      <div className="ss-rail-header flex items-center justify-between gap-2">
        <h2 className="text-[11px] font-bold tracking-[0.06em] uppercase text-[#44546F]">
          EVIDENCE &amp; NEXT ACTION
        </h2>
        <SourceModeBadge mode={mode} synthetic={mode !== 'live'} />
      </div>

      <div className="ss-scroll min-h-0 flex-1 overflow-y-auto p-3.5">
        {isLoading ? (
          <LoadingState variant="rail" />
        ) : error ? (
          <ErrorState
            code={error.code}
            message={error.message}
            retryable={error.retryable}
            onRetry={onRetry}
          />
        ) : !context || !brief ? (
          <EmptyState
            title="Not enough linked context to make an evidence-backed recommendation."
            description="Select an assigned work item on the left to inspect its dependency evidence and deterministic handoff recommendation."
          />
        ) : (
          <motion.div
            key={brief.selectedIssue.key ?? brief.selectedIssue.id ?? 'brief'}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
            className="space-y-4"
          >
            <AssessmentPanel
              brief={brief}
              blockerCount={blockerCount}
              artifactCount={context.artifacts.length}
            />

            <NextActionPanel
              recommendation={brief.recommendedNextAction}
              hasUncertainty={brief.uncertainty.hasUncertainty}
              missingContext={brief.uncertainty.missingContext}
              onSelectCitation={handleCitationSelect}
            />

            <EvidenceList
              findings={brief.factualFindings}
              linkedRecords={linkedRecords}
              recentContext={recentContext}
              highlightedEvidenceId={highlightedEvidenceId}
              onSelectCitation={handleCitationSelect}
            />
          </motion.div>
        )}
      </div>

      <div className="border-t border-[#DFE1E6] bg-[#F7F8F9] px-3.5 py-2 text-[11px] text-[#44546F]">
        <div className="flex items-center gap-1.5">
          <ShieldAlert
            className={`h-3.5 w-3.5 shrink-0 ${
              mode === 'live'
                ? 'text-[#166B48]'
                : mode === 'replay'
                  ? 'text-[#0055CC]'
                  : 'text-[#9E3E00]'
            }`}
            aria-hidden="true"
          />
          <span>
            {mode === 'live' ? (
              <>
                Source: <strong>LIVE DATA</strong> (Atlassian Forge Teamwork Graph &amp; Jira).
              </>
            ) : mode === 'replay' ? (
              <>
                Source: <strong>REPLAYED DATA</strong> (Sanitized Teamwork Graph capture).
              </>
            ) : (
              <>
                Source: <strong>SYNTHETIC DATA</strong> (Local mock fixtures).
              </>
            )}
          </span>
        </div>
      </div>
    </div>
  );
};
