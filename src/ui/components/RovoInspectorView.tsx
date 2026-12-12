import React, { useState } from 'react';
import { Bot, CheckCircle2, Play, ShieldAlert, Terminal, Wrench } from 'lucide-react';
import { WorkItemMapSnapshot } from '@shared/schemas';
import { StatusBadge } from './StatusBadge';

interface RovoInspectorViewProps {
  snapshot: WorkItemMapSnapshot;
}

type RovoActionKey =
  | 'get-assigned-work-items'
  | 'map-work-item-dependencies'
  | 'build-handoff-brief';

const REGISTERED_ACTIONS: Array<{
  key: RovoActionKey;
  name: string;
  verb: 'GET';
  description: string;
  inputs: string;
}> = [
  {
    key: 'get-assigned-work-items',
    name: 'Get Assigned Work Items',
    verb: 'GET',
    description: 'Lists Jira work items assigned to the current user via Teamwork Graph.',
    inputs: 'dataMode?: "live" | "replay" | "mock"',
  },
  {
    key: 'map-work-item-dependencies',
    name: 'Map Work Item Dependencies',
    verb: 'GET',
    description:
      'Traverses parent hierarchy, BLOCKED_BY chains, pull requests, commits, deployments, and Confluence pages.',
    inputs: 'issueKeyOrId: string, dataMode?: string',
  },
  {
    key: 'build-handoff-brief',
    name: 'Build Handoff Brief',
    verb: 'GET',
    description:
      'Compiles an evidence-cited handoff brief with recommended next action and scope diagnostics.',
    inputs: 'issueKeyOrId: string, dataMode?: string',
  },
];

export const RovoInspectorView: React.FC<RovoInspectorViewProps> = ({ snapshot }) => {
  const [activeAction, setActiveAction] = useState<RovoActionKey>('build-handoff-brief');

  const simulatedOutput = React.useMemo(() => {
    if (activeAction === 'get-assigned-work-items') {
      return {
        dataMode: snapshot.dataMode,
        activeUserLabel: snapshot.activeUserLabel,
        selectedTarget: snapshot.targetKey,
        totalEvidenceIndexed: snapshot.evidenceIndex.length,
      };
    }
    if (activeAction === 'map-work-item-dependencies') {
      return {
        dataMode: snapshot.dataMode,
        targetKey: snapshot.targetKey,
        workItemCount: snapshot.workItems.length,
        artifactCount: snapshot.artifacts.length,
        edgeCount: snapshot.edges.length,
        evidenceIds: snapshot.evidenceIndex.map((e) => e.id),
      };
    }
    return {
      dataMode: snapshot.dataMode,
      targetKey: snapshot.targetKey,
      headline: snapshot.brief.headline,
      recommendedNextAction: snapshot.brief.recommendedNextAction,
      claimsCount: snapshot.brief.claims.length,
      unverifiedClaimGuardCount: snapshot.brief.unverifiedClaimGuardCount,
    };
  }, [activeAction, snapshot]);

  return (
    <div className="mx-auto max-w-4xl space-y-5 p-6">
      {/* Architecture & Access Risk Note */}
      <div
        className="rounded-lg border bg-white p-5"
        style={{ borderColor: 'var(--ss-border-default)' }}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-md"
              style={{
                backgroundColor: 'var(--ss-accent-subtle)',
                color: 'var(--ss-accent-ink)',
              }}
            >
              <Bot className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-[16px] font-bold" style={{ color: 'var(--ss-ink-primary)' }}>
                Rovo Agent, Skill &amp; Atlassian MCP Modules
              </h2>
              <p className="text-[12px]" style={{ color: 'var(--ss-ink-secondary)' }}>
                Declared in <code className="font-mono-tech">manifest.yml</code> using read-only{' '}
                <code className="font-mono-tech">actionVerb: GET</code> handlers
              </p>
            </div>
          </div>

          <StatusBadge tone="ready" label="Read-Only · Zero Jira Writes" />
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div
            className="rounded-md border p-3"
            style={{
              borderColor: 'var(--ss-border-default)',
              backgroundColor: 'var(--ss-bg-canvas)',
            }}
          >
            <div className="text-[11px] font-bold uppercase" style={{ color: 'var(--ss-ink-muted)' }}>
              rovo:agent
            </div>
            <div
              className="font-mono-tech mt-1 text-[13px] font-semibold"
              style={{ color: 'var(--ss-ink-primary)' }}
            >
              shipsignal-agent
            </div>
            <p className="mt-1 text-[12px]" style={{ color: 'var(--ss-ink-secondary)' }}>
              Evidence-strict Rovo teammate bound to 3 GET actions and 1 procedural skill.
            </p>
          </div>

          <div
            className="rounded-md border p-3"
            style={{
              borderColor: 'var(--ss-border-default)',
              backgroundColor: 'var(--ss-bg-canvas)',
            }}
          >
            <div className="text-[11px] font-bold uppercase" style={{ color: 'var(--ss-ink-muted)' }}>
              rovo:skill
            </div>
            <div
              className="font-mono-tech mt-1 text-[13px] font-semibold"
              style={{ color: 'var(--ss-ink-primary)' }}
            >
              shipsignal-handoff
            </div>
            <p className="mt-1 text-[12px]" style={{ color: 'var(--ss-ink-secondary)' }}>
              Backed by <code className="font-mono-tech">skills/shipsignal-handoff/SKILL.md</code>.
            </p>
          </div>

          <div
            className="rounded-md border p-3"
            style={{
              borderColor: 'var(--ss-border-default)',
              backgroundColor: 'var(--ss-bg-canvas)',
            }}
          >
            <div className="text-[11px] font-bold uppercase" style={{ color: 'var(--ss-ink-muted)' }}>
              rovo:mcp
            </div>
            <div
              className="font-mono-tech mt-1 text-[13px] font-semibold"
              style={{ color: 'var(--ss-ink-primary)' }}
            >
              shipsignal-mcp
            </div>
            <p className="mt-1 text-[12px]" style={{ color: 'var(--ss-ink-secondary)' }}>
              Exposes the same 3 GET actions to Rovo Studio and authorized external MCP clients.
            </p>
          </div>
        </div>

        <div
          className="mt-4 flex items-start gap-2.5 rounded-md border p-3 text-[12px]"
          style={{
            borderColor: '#F0D58A',
            backgroundColor: 'var(--ss-status-caution-bg)',
            color: 'var(--ss-ink-primary)',
          }}
        >
          <ShieldAlert
            className="mt-0.5 h-4 w-4 shrink-0"
            style={{ color: 'var(--ss-status-caution)' }}
            aria-hidden="true"
          />
          <div>
            <strong className="font-semibold">Access-Risk Boundary:</strong> External MCP client
            connections require Atlassian site-administrator activation. ShipSignal keeps the entire
            primary workflow functional inside Jira (<code className="font-mono-tech">jira:globalPage</code>)
            and in-product Rovo even when external MCP access is disabled.
          </div>
        </div>
      </div>

      {/* Interactive Deterministic Action Preview */}
      <div
        className="rounded-lg border bg-white"
        style={{ borderColor: 'var(--ss-border-default)' }}
      >
        <div
          className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5"
          style={{
            borderColor: 'var(--ss-border-default)',
            backgroundColor: 'var(--ss-bg-subtle)',
          }}
        >
          <div className="flex items-center gap-2">
            <Wrench className="h-4 w-4 text-[#44546F]" aria-hidden="true" />
            <h3
              className="text-[13px] font-bold tracking-wide uppercase"
              style={{ color: 'var(--ss-ink-primary)' }}
            >
              Local Action Contract Preview ({snapshot.targetKey})
            </h3>
          </div>
          <span className="text-[11px] font-medium" style={{ color: 'var(--ss-ink-muted)' }}>
            Simulates <code className="font-mono-tech">src/rovo-actions.ts</code> payload using active{' '}
            <code className="font-mono-tech">{snapshot.dataMode}</code> snapshot
          </span>
        </div>

        <div className="grid gap-4 p-4 lg:grid-cols-2">
          <div className="space-y-2">
            {REGISTERED_ACTIONS.map((action) => {
              const selected = activeAction === action.key;
              return (
                <button
                  key={action.key}
                  type="button"
                  onClick={() => setActiveAction(action.key)}
                  className="w-full cursor-pointer rounded-md border p-3 text-left transition-colors duration-150"
                  style={{
                    borderColor: selected ? 'var(--ss-accent)' : 'var(--ss-border-default)',
                    backgroundColor: selected
                      ? 'var(--ss-accent-subtle)'
                      : 'var(--ss-bg-surface)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="font-mono-tech text-[12px] font-bold"
                      style={{ color: selected ? 'var(--ss-accent-ink)' : 'var(--ss-ink-primary)' }}
                    >
                      {action.key}
                    </span>
                    <span
                      className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-bold"
                      style={{
                        backgroundColor: 'var(--ss-status-ready-bg)',
                        color: 'var(--ss-status-ready)',
                      }}
                    >
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      {action.verb}
                    </span>
                  </div>
                  <p className="mt-1 text-[12px]" style={{ color: 'var(--ss-ink-secondary)' }}>
                    {action.description}
                  </p>
                  <code
                    className="font-mono-tech mt-1.5 block text-[11px]"
                    style={{ color: 'var(--ss-ink-muted)' }}
                  >
                    inputs: {action.inputs}
                  </code>
                </button>
              );
            })}
          </div>

          <div
            className="flex flex-col rounded-md border"
            style={{
              borderColor: 'var(--ss-border-default)',
              backgroundColor: '#0F172A',
              color: '#E2E8F0',
            }}
          >
            <div className="flex items-center justify-between border-b border-[#1E293B] px-3 py-2 text-[11px]">
              <span className="font-mono-tech inline-flex items-center gap-1.5 font-semibold text-[#93C5FD]">
                <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                {activeAction} output
              </span>
              <span className="inline-flex items-center gap-1 text-[#86EFAC]">
                <Play className="h-3 w-3" aria-hidden="true" />
                Zod-validated
              </span>
            </div>
            <pre className="ss-scroll font-mono-tech flex-1 overflow-auto p-3 text-[12px] leading-relaxed">
              {JSON.stringify(simulatedOutput, null, 2)}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
