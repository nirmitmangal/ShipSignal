import React, { useMemo, useState } from 'react';
import { AlertCircle, ArrowRight, Play, ShieldAlert } from 'lucide-react';
import {
  DependencyGraph,
  EvidenceRegistry,
  getStableItemId,
  simulateBlockerDelay,
} from '@shared/intelligence';
import { GraphQueryTrace } from '@shared/schemas';

interface ScenarioSimulatorTabProps {
  graph: DependencyGraph;
  registry: EvidenceRegistry;
  traces: GraphQueryTrace[];
  referenceNowIso: string;
  selectedBlockerKeyOrId?: string;
  onSelectBlocker: (keyOrId: string) => void;
  onSelectCitation: (sourceId: string) => void;
}

const DELAY_PRESETS = [0, 1, 3, 5, 7, 14] as const;

export const ScenarioSimulatorTab: React.FC<ScenarioSimulatorTabProps> = ({
  graph,
  registry,
  traces,
  referenceNowIso,
  selectedBlockerKeyOrId,
  onSelectBlocker,
  onSelectCitation,
}) => {
  const [delayDays, setDelayDays] = useState<number>(3);
  const [assumeSerialPropagation, setAssumeSerialPropagation] = useState<boolean>(false);
  const [runCounter, setRunCounter] = useState<number>(0);

  const blockerOptions = useMemo(() => {
    const items = Object.values(graph.nodesById);
    return items
      .map((item) => {
        const id = getStableItemId(item);
        const directDown = (graph.downstreamByBlocker[id] ?? []).length;
        return { item, id, keyOrId: item.key ?? id, directDown };
      })
      .sort((a, b) => {
        if (b.directDown !== a.directDown) return b.directDown - a.directDown;
        return a.keyOrId.localeCompare(b.keyOrId);
      });
  }, [graph]);

  const effectiveBlocker = useMemo(() => {
    if (selectedBlockerKeyOrId) return selectedBlockerKeyOrId;
    return blockerOptions[0]?.keyOrId ?? '';
  }, [blockerOptions, selectedBlockerKeyOrId]);

  const baseline = useMemo(
    () =>
      simulateBlockerDelay({
        blockerId: effectiveBlocker,
        delayDays: 0,
        assumeSerialPropagation: false,
        referenceNowIso,
        graph,
        registry,
        traces,
      }),
    [effectiveBlocker, graph, referenceNowIso, registry, traces],
  );

  const scenarioResult = useMemo(() => {
    void runCounter;
    return simulateBlockerDelay({
      blockerId: effectiveBlocker,
      delayDays,
      assumeSerialPropagation,
      referenceNowIso,
      graph,
      registry,
      traces,
    });
  }, [
    assumeSerialPropagation,
    delayDays,
    effectiveBlocker,
    graph,
    referenceNowIso,
    registry,
    runCounter,
    traces,
  ]);

  return (
    <div className="space-y-3.5" data-testid="scenario-simulator-tab">
      <div className="rounded-[6px] border border-[#CCE0FF] bg-[#E9F2FF]/70 p-2.5 text-[11px] text-[#0055CC]">
        <div className="flex items-start gap-1.5">
          <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            <strong>Exposure simulator only — not a release-date predictor.</strong> No release
            dates, task durations, or shifted due dates are fabricated.
          </span>
        </div>
      </div>

      <div className="space-y-2.5 rounded-[6px] border border-[#DFE1E6] bg-white p-3">
        <div>
          <label
            htmlFor="ss-scenario-blocker"
            className="block text-[11px] font-bold uppercase tracking-wide text-[#44546F]"
          >
            Selected Blocker
          </label>
          <select
            id="ss-scenario-blocker"
            value={effectiveBlocker}
            onChange={(e) => onSelectBlocker(e.target.value)}
            className="mt-1 h-8 w-full rounded-[6px] border border-[#DFE1E6] bg-white px-2 text-[12px] font-medium text-[#172B4D] focus:border-[#0C66E4] focus:outline-none"
          >
            {blockerOptions.length === 0 ? (
              <option value="">No loaded issues</option>
            ) : (
              blockerOptions.map((opt) => (
                <option key={opt.id} value={opt.keyOrId}>
                  {opt.keyOrId} — {opt.item.summary}
                  {opt.directDown > 0 ? ` (${opt.directDown} direct)` : ''}
                </option>
              ))
            )}
          </select>
        </div>

        <div>
          <span className="block text-[11px] font-bold uppercase tracking-wide text-[#44546F]">
            Hypothetical Delay (Days)
          </span>
          <div className="mt-1.5 grid grid-cols-6 gap-1">
            {DELAY_PRESETS.map((days) => {
              const active = delayDays === days;
              return (
                <button
                  key={days}
                  type="button"
                  data-testid={`delay-preset-${days}`}
                  aria-pressed={active}
                  onClick={() => setDelayDays(days)}
                  className={`font-mono-tech rounded-[4px] border py-1 text-[11px] font-semibold transition-colors ${
                    active
                      ? 'border-[#0C66E4] bg-[#0C66E4] text-white'
                      : 'border-[#DFE1E6] bg-[#F7F8F9] text-[#172B4D] hover:border-[#B3B9C4]'
                  }`}
                >
                  {days}d
                </button>
              );
            })}
          </div>
        </div>

        <label className="flex cursor-pointer items-start gap-2 rounded-[4px] border border-[#DFE1E6] bg-[#F7F8F9] p-2 text-[11px] text-[#44546F]">
          <input
            type="checkbox"
            checked={assumeSerialPropagation}
            onChange={(e) => setAssumeSerialPropagation(e.target.checked)}
            className="mt-0.5 rounded border-[#B3B9C4]"
          />
          <span>
            Assume serial propagation (explicitly hypothetical; Jira links do not prove serial
            schedules)
          </span>
        </label>

        <button
          type="button"
          data-testid="run-scenario-button"
          onClick={() => setRunCounter((c) => c + 1)}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-[6px] bg-[#0C66E4] px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-[#0055CC]"
        >
          <Play className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Run {delayDays}-Day Exposure Simulation</span>
        </button>
      </div>

      {/* Baseline vs Hypothetical Exposure */}
      {scenarioResult.status === 'invalid_input' ||
      scenarioResult.status === 'blocker_not_found' ? (
        <div className="rounded-[6px] border border-[#FFD5D2] bg-[#FFECEB] p-3 text-[12px] text-[#AE2E24]">
          <div className="flex items-center gap-1.5 font-semibold">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Simulation unavailable ({scenarioResult.status.replace('_', ' ')})</span>
          </div>
          <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-[11px]">
            {scenarioResult.limitations.map((lim, i) => (
              <li key={i}>{lim}</li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-[6px] border border-[#DFE1E6] bg-white p-2.5">
              <div className="text-[10px] font-bold uppercase text-[#626F86]">Baseline (0d)</div>
              <div className="font-mono-tech mt-0.5 text-[14px] font-bold text-[#172B4D]">
                {baseline.reachableDownstream.length} exposed
              </div>
              <div className="text-[11px] text-[#626F86]">Max depth: {baseline.maxHopDepth}</div>
            </div>
            <div className="rounded-[6px] border border-[#FEDEC8] bg-[#FFF3EB] p-2.5">
              <div className="text-[10px] font-bold uppercase text-[#9E3E00]">
                Hypothetical ({scenarioResult.delayDays}d)
              </div>
              <div className="font-mono-tech mt-0.5 text-[14px] font-bold text-[#9E3E00]">
                {scenarioResult.reachableDownstream.length} exposed
              </div>
              <div className="text-[11px] text-[#9E3E00]">Projected date: None (not predicted)</div>
            </div>
          </div>

          {scenarioResult.status === 'no_downstream_dependencies' ? (
            <div className="rounded-[6px] border border-[#DFE1E6] bg-white p-3 text-[12px] text-[#44546F]">
              Zero downstream blocking dependencies found for{' '}
              <span className="font-mono-tech font-semibold">
                {scenarioResult.selectedBlocker?.key ?? scenarioResult.blockerId}
              </span>
              .
            </div>
          ) : (
            <div className="rounded-[6px] border border-[#DFE1E6] bg-white p-3">
              <div className="flex items-center justify-between">
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#44546F]">
                  Reachable Downstream Work ({scenarioResult.reachableDownstream.length})
                </h4>
                <span className="font-mono-tech text-[10px] text-[#626F86]">
                  Confidence: {scenarioResult.confidence.level}
                </span>
              </div>

              <div className="mt-2 space-y-2">
                {scenarioResult.reachableDownstream.map((item) => (
                  <div
                    key={item.itemId}
                    className="rounded-[4px] border border-[#DFE1E6] bg-[#F7F8F9] p-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-tech text-[11px] font-bold text-[#172B4D]">
                        {item.key ?? item.itemId}
                      </span>
                      <span className="font-mono-tech rounded-[4px] border border-[#FEDEC8] bg-[#FFF3EB] px-1.5 py-0.25 text-[10px] font-semibold text-[#9E3E00]">
                        Hop {item.hopDepth}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11.5px] font-medium text-[#172B4D]">
                      {item.summary}
                    </p>
                    <div className="mt-1 flex items-center gap-1 text-[10px] text-[#626F86]">
                      <ArrowRight className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span className="font-mono-tech truncate">
                        {item.path.map((p) => p.split('/').pop()).join(' → ')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-[6px] border border-[#DFE1E6] bg-white p-3 text-[11px] text-[#44546F]">
            <div className="font-bold uppercase tracking-wider text-[#172B4D]">
              Assumptions &amp; Limitations
            </div>
            <ul className="mt-1.5 list-disc space-y-1 pl-4">
              {scenarioResult.assumptions.map((a, idx) => (
                <li key={`a-${idx}`}>{a}</li>
              ))}
              {scenarioResult.limitations.map((l, idx) => (
                <li key={`l-${idx}`} className="text-[#9E3E00]">
                  {l}
                </li>
              ))}
            </ul>

            {scenarioResult.evidenceIds.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-1 border-t border-[#F1F2F4] pt-2">
                {scenarioResult.evidenceIds.map((evId) => {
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
        </div>
      )}
    </div>
  );
};
