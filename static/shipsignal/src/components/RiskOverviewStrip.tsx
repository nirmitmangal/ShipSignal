import React from 'react';
import { AlertOctagon, AlertTriangle, Crosshair, GitFork, HelpCircle, Radar } from 'lucide-react';
import { WorkspaceRiskSnapshot } from '@shared/intelligence';
import { DataMode } from '@shared/schemas';

interface RiskOverviewStripProps {
  snapshot: WorkspaceRiskSnapshot;
  mode: DataMode;
  selectedKey?: string;
  isScanning: boolean;
}

export const RiskOverviewStrip: React.FC<RiskOverviewStripProps> = ({
  snapshot,
  mode,
  selectedKey,
  isScanning,
}) => {
  const assessments = Object.values(snapshot.assessmentsByIssue);
  const criticalCount = assessments.filter((a) => a.overallSeverity === 'critical').length;
  const highCount = assessments.filter((a) => a.overallSeverity === 'high').length;
  const sharedBottleneckCount = snapshot.centralBlockers.filter(
    (b) => b.downstreamCount >= 2,
  ).length;
  const unverifiedCount = assessments.filter(
    (a) => a.coverageStatus === 'unscanned' || a.overallSeverity === 'unknown',
  ).length;

  const hasTwg = snapshot.provenance.origins.includes('teamwork_graph');
  const hasJiraRest = snapshot.provenance.origins.includes('jira_read_api');
  const provenanceLabel =
    mode === 'live'
      ? hasTwg && hasJiraRest
        ? 'Mixed Live (TWG + Jira REST)'
        : hasJiraRest && !hasTwg
          ? 'Live (Jira REST Fallback)'
          : snapshot.provenance.mixed
            ? 'Live + Mixed'
            : snapshot.incompleteReasons.length > 0
              ? 'Live · Incomplete Graph'
              : 'Live Graph'
      : mode === 'replay'
        ? 'Replay (Synthetic)'
        : 'Synthetic';

  return (
    <section
      aria-label="Engineering risk overview"
      className="flex min-h-[48px] shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-1.5 border-b border-[#DFE1E6] bg-white px-4 py-1.5"
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.05em] uppercase text-[#44546F]">
          <Radar className="h-3.5 w-3.5 text-[#0C66E4]" aria-hidden="true" />
          <span>Risk Radar</span>
        </span>

        <span className="h-3.5 w-px bg-[#DFE1E6]" aria-hidden="true" />

        <span
          data-testid="overview-coverage"
          className="font-mono-tech inline-flex items-center gap-1 rounded-[4px] border border-[#DFE1E6] bg-[#F7F8F9] px-2 py-0.5 text-[11px] font-semibold text-[#172B4D]"
          title="Evaluated contexts out of total assigned items"
        >
          <span>
            Scanned {snapshot.coverage.scanned}/{snapshot.coverage.totalAssigned}
          </span>
          {isScanning && <span className="text-[#0C66E4]">· scanning</span>}
        </span>

        <span
          data-testid="overview-critical"
          className={`inline-flex items-center gap-1 rounded-[4px] border px-2 py-0.5 text-[11px] font-semibold ${
            criticalCount > 0
              ? 'border-[#FFD5D2] bg-[#FFECEB] text-[#AE2E24]'
              : 'border-[#DFE1E6] bg-[#F7F8F9] text-[#44546F]'
          }`}
        >
          <AlertOctagon className="h-3 w-3" aria-hidden="true" />
          <span>Critical: {criticalCount}</span>
        </span>

        <span
          data-testid="overview-high"
          className={`inline-flex items-center gap-1 rounded-[4px] border px-2 py-0.5 text-[11px] font-semibold ${
            highCount > 0
              ? 'border-[#FEDEC8] bg-[#FFF3EB] text-[#9E3E00]'
              : 'border-[#DFE1E6] bg-[#F7F8F9] text-[#44546F]'
          }`}
        >
          <AlertTriangle className="h-3 w-3" aria-hidden="true" />
          <span>High: {highCount}</span>
        </span>

        <span
          data-testid="overview-shared-bottlenecks"
          className={`inline-flex items-center gap-1 rounded-[4px] border px-2 py-0.5 text-[11px] font-semibold ${
            sharedBottleneckCount > 0
              ? 'border-[#CCE0FF] bg-[#E9F2FF] text-[#0055CC]'
              : 'border-[#DFE1E6] bg-[#F7F8F9] text-[#44546F]'
          }`}
        >
          <GitFork className="h-3 w-3" aria-hidden="true" />
          <span>Shared Bottlenecks: {sharedBottleneckCount}</span>
        </span>

        {(unverifiedCount > 0 || snapshot.incompleteReasons.length > 0) && (
          <span
            data-testid="overview-unverified"
            className="inline-flex items-center gap-1 rounded-[4px] border border-[#F5CD47] bg-[#FFF7D6] px-2 py-0.5 text-[11px] font-semibold text-[#7F5F01]"
            title={snapshot.incompleteReasons.join(' ')}
          >
            <HelpCircle className="h-3 w-3" aria-hidden="true" />
            <span>Unverified / Unscanned: {unverifiedCount}</span>
          </span>
        )}
      </div>

      <div className="flex items-center gap-2">
        {selectedKey && (
          <span className="font-mono-tech inline-flex items-center gap-1 rounded-[4px] border border-[#DFE1E6] bg-[#F7F8F9] px-2 py-0.5 text-[11px] font-semibold text-[#172B4D]">
            <Crosshair className="h-3 w-3 text-[#0C66E4]" aria-hidden="true" />
            <span>Target: {selectedKey}</span>
          </span>
        )}
        <span className="rounded-[4px] border border-[#DFE1E6] bg-[#F1F2F4] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#44546F]">
          {provenanceLabel}
        </span>
      </div>
    </section>
  );
};
