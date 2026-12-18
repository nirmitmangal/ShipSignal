import React, { useMemo, useState } from 'react';
import * as Tabs from '@radix-ui/react-tabs';
import { motion } from 'motion/react';
import { ShieldAlert } from 'lucide-react';
import {
  DependencyGraph,
  EvidenceRegistry,
  ItemRiskAssessment,
  RecoveryPlan,
} from '@shared/intelligence';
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
import { RecoveryPlanTab } from './RecoveryPlanTab';
import { RiskSignalsPanel } from './RiskSignalsPanel';
import { ScenarioSimulatorTab } from './ScenarioSimulatorTab';

export type InspectorTab = 'evidence' | 'scenario' | 'recovery';

interface EvidenceRailProps {
  mode: DataMode;
  context?: WorkItemContext;
  brief?: HandoffBrief;
  recentContext: RecentWorkContext[];
  graph: DependencyGraph;
  registry: EvidenceRegistry;
  assessment?: ItemRiskAssessment;
  recoveryPlan?: RecoveryPlan;
  referenceNowIso: string;
  selectedBlockerForSimulation?: string;
  onSelectBlockerForSimulation: (keyOrId: string) => void;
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
  graph,
  registry,
  assessment,
  recoveryPlan,
  referenceNowIso,
  selectedBlockerForSimulation,
  onSelectBlockerForSimulation,
  isLoading,
  error,
  highlightedEvidenceId,
  onHighlightEvidence,
  onRetry,
}) => {
  const [activeTab, setActiveTab] = useState<InspectorTab>('evidence');

  const blockerCount = useMemo(
    () => context?.relationships.filter((r) => r.kind === 'BLOCKED_BY').length ?? 0,
    [context],
  );

  const linkedRecords = useMemo(() => (context ? collectLinkedRecords(context) : []), [context]);

  const handleCitationSelect = (sourceId: string) => {
    setActiveTab('evidence');
    onHighlightEvidence(sourceId);
    window.setTimeout(() => {
      const el = document.querySelector(`[data-evidence-id="${CSS.escape(sourceId)}"]`);
      if (el instanceof HTMLElement) {
        el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }, 40);
  };

  const hasTwgOrigin = Boolean(assessment?.provenance.origins.includes('teamwork_graph'));
  const hasJiraRestOrigin = Boolean(assessment?.provenance.origins.includes('jira_read_api'));
  const liveMixed = mode === 'live' && hasTwgOrigin && hasJiraRestOrigin;
  const liveFallbackUsed = mode === 'live' && hasJiraRestOrigin && !hasTwgOrigin;

  return (
    <Tabs.Root
      value={activeTab}
      onValueChange={(val) => setActiveTab(val as InspectorTab)}
      className="flex h-full flex-col bg-white"
    >
      <div className="ss-rail-header space-y-2">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[11px] font-bold tracking-[0.06em] uppercase text-[#44546F]">
            RISK INSPECTOR
          </h2>
          <SourceModeBadge
            mode={mode}
            synthetic={mode !== 'live'}
            liveFallbackUsed={liveFallbackUsed}
            liveMixed={liveMixed}
          />
        </div>

        <Tabs.List
          aria-label="Risk inspector tabs"
          className="grid grid-cols-3 gap-1 rounded-[6px] border border-[#DFE1E6] bg-[#F7F8F9] p-0.5"
        >
          <Tabs.Trigger
            value="evidence"
            data-testid="tab-evidence"
            className="rounded-[4px] px-1.5 py-1 text-[11px] font-semibold text-[#44546F] transition-colors data-[state=active]:bg-white data-[state=active]:text-[#0055CC] data-[state=active]:shadow-xs"
          >
            Risk &amp; Evidence
          </Tabs.Trigger>
          <Tabs.Trigger
            value="scenario"
            data-testid="tab-scenario"
            className="rounded-[4px] px-1.5 py-1 text-[11px] font-semibold text-[#44546F] transition-colors data-[state=active]:bg-white data-[state=active]:text-[#0055CC] data-[state=active]:shadow-xs"
          >
            Simulator
          </Tabs.Trigger>
          <Tabs.Trigger
            value="recovery"
            data-testid="tab-recovery"
            className="rounded-[4px] px-1.5 py-1 text-[11px] font-semibold text-[#44546F] transition-colors data-[state=active]:bg-white data-[state=active]:text-[#0055CC] data-[state=active]:shadow-xs"
          >
            Recovery ({recoveryPlan?.actions.length ?? 0})
          </Tabs.Trigger>
        </Tabs.List>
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
            description="Select an assigned work item on the left to inspect its risk signals, blast radius, simulation, and recovery plan."
          />
        ) : (
          <>
            <Tabs.Content value="evidence" className="focus:outline-none">
              <motion.div
                key={brief.selectedIssue.key ?? brief.selectedIssue.id ?? 'brief'}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
                className="space-y-4"
              >
                {assessment && (
                  <RiskSignalsPanel
                    assessment={assessment}
                    registry={registry}
                    onSelectCitation={handleCitationSelect}
                  />
                )}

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
            </Tabs.Content>

            <Tabs.Content value="scenario" className="focus:outline-none">
              <ScenarioSimulatorTab
                graph={graph}
                registry={registry}
                traces={context.traces}
                referenceNowIso={referenceNowIso}
                selectedBlockerKeyOrId={
                  selectedBlockerForSimulation ??
                  context.workItem.key ??
                  context.workItem.id ??
                  undefined
                }
                onSelectBlocker={onSelectBlockerForSimulation}
                onSelectCitation={handleCitationSelect}
              />
            </Tabs.Content>

            <Tabs.Content value="recovery" className="focus:outline-none">
              <RecoveryPlanTab
                plan={recoveryPlan}
                registry={registry}
                onSelectCitation={handleCitationSelect}
              />
            </Tabs.Content>
          </>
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
              liveMixed ? (
                <>
                  Source: <strong>MIXED LIVE</strong> (Teamwork Graph + Jira REST fallback).
                </>
              ) : liveFallbackUsed ? (
                <>
                  Source: <strong>LIVE JIRA REST FALLBACK</strong> (Incomplete Teamwork Graph
                  coverage).
                </>
              ) : (
                <>
                  Source: <strong>LIVE DATA</strong> (Atlassian Forge Teamwork Graph &amp; Jira).
                </>
              )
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
    </Tabs.Root>
  );
};
