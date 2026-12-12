import React from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  Download,
  FileText,
  GitPullRequest,
  Layers,
  OctagonAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';
import { BriefClaim, WorkItemMapSnapshot } from '@shared/schemas';
import { BadgeTone, StatusBadge } from './StatusBadge';

interface HandoffBriefViewProps {
  snapshot: WorkItemMapSnapshot;
  highlightedEvidenceId: string | null;
  onSelectEvidence: (evidenceId: string) => void;
  onFocusNodeOnCanvas: (nodeId: string, evidenceIds: string[]) => void;
}

const SECTION_META: Array<{
  key: BriefClaim['section'];
  title: string;
  Icon: React.ComponentType<{ className?: string }>;
}> = [
  { key: 'context', title: 'Parent & Workstream Context', Icon: Layers },
  { key: 'blockers', title: 'Blockers & Critical Path', Icon: OctagonAlert },
  { key: 'code_delivery', title: 'Linked Code & Deployment State', Icon: GitPullRequest },
  { key: 'knowledge', title: 'Linked Knowledge (Confluence)', Icon: FileText },
];

function claimSeverityToTone(severity: BriefClaim['severity']): BadgeTone {
  switch (severity) {
    case 'critical':
      return 'blocked';
    case 'attention':
      return 'caution';
    case 'ready':
      return 'ready';
    case 'info':
    default:
      return 'info';
  }
}

export const HandoffBriefView: React.FC<HandoffBriefViewProps> = ({
  snapshot,
  highlightedEvidenceId,
  onSelectEvidence,
  onFocusNodeOnCanvas,
}) => {
  const { brief } = snapshot;
  const [copiedKind, setCopiedKind] = React.useState<'md' | 'slack' | null>(null);

  const handleCopyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(brief.markdown);
      setCopiedKind('md');
      toast.success(`Copied Markdown brief for ${brief.workItemKey}`);
      setTimeout(() => setCopiedKind(null), 1800);
    } catch {
      toast.error('Clipboard access denied in browser context');
    }
  };

  const handleCopySlack = async () => {
    const slackLines = [
      `*ShipSignal Handoff — ${brief.workItemKey}* (${brief.dataMode.toUpperCase()})`,
      brief.headline,
      `*Next Action:* ${brief.recommendedNextAction.action} [${brief.recommendedNextAction.evidenceIds.join(', ')}]`,
      `*Owner Hint:* ${brief.recommendedNextAction.ownerHint}`,
      ...brief.claims
        .filter((c) => c.section === 'blockers' || c.section === 'code_delivery')
        .map((c) => `• ${c.statement} [${c.evidenceIds.join(', ')}]`),
    ].join('\n');

    try {
      await navigator.clipboard.writeText(slackLines);
      setCopiedKind('slack');
      toast.success(`Copied compact Slack handoff for ${brief.workItemKey}`);
      setTimeout(() => setCopiedKind(null), 1800);
    } catch {
      toast.error('Clipboard access denied in browser context');
    }
  };

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `shipsignal-${brief.workItemKey.toLowerCase()}-${brief.dataMode}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${brief.workItemKey} snapshot JSON`);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5 p-6">
      {/* Header + Export Actions */}
      <div
        className="rounded-lg border bg-white p-5"
        style={{ borderColor: 'var(--ss-border-default)' }}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-bold uppercase"
                style={{
                  backgroundColor: 'var(--ss-accent-subtle)',
                  color: 'var(--ss-accent-ink)',
                }}
              >
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Evidence-Backed Brief
              </span>
              <span
                className="font-mono-tech rounded px-2 py-0.5 text-[11px] font-medium"
                style={{
                  backgroundColor: 'var(--ss-bg-subtle)',
                  color: 'var(--ss-ink-secondary)',
                }}
              >
                {brief.claims.length} verified claims · {brief.unverifiedClaimGuardCount} blocked
              </span>
            </div>
            <h2
              className="mt-2.5 text-[18px] font-bold tracking-tight"
              style={{ color: 'var(--ss-ink-primary)' }}
            >
              {brief.headline}
            </h2>
            <p className="mt-1 text-[12px]" style={{ color: 'var(--ss-ink-muted)' }}>
              Click any inline <code className="font-mono-tech">[EV-xx]</code> badge to inspect
              its verbatim source record in the Evidence Rail.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyMarkdown}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-[12px] font-semibold text-white transition-colors duration-150 hover:bg-[#0055CC]"
              style={{ backgroundColor: 'var(--ss-accent)' }}
            >
              {copiedKind === 'md' ? (
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>Copy Markdown</span>
            </button>
            <button
              type="button"
              onClick={handleCopySlack}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3 py-1.5 text-[12px] font-semibold hover:bg-[#F7F8F9]"
              style={{
                borderColor: 'var(--ss-border-default)',
                color: 'var(--ss-ink-primary)',
              }}
            >
              {copiedKind === 'slack' ? (
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>Slack Summary</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadJson}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-[12px] font-semibold hover:bg-[#F7F8F9]"
              style={{
                borderColor: 'var(--ss-border-default)',
                color: 'var(--ss-ink-secondary)',
              }}
              title="Export Snapshot JSON"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>JSON</span>
            </button>
          </div>
        </div>

        {/* Recommended Next Action Callout */}
        <div
          className="mt-4 rounded-md border p-4"
          style={{
            borderColor: '#B8D4FF',
            backgroundColor: 'var(--ss-accent-subtle)',
            borderLeftWidth: '4px',
            borderLeftColor: 'var(--ss-accent)',
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider uppercase"
              style={{ color: 'var(--ss-accent-ink)' }}
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Recommended Next Action
            </span>
            <div className="flex flex-wrap items-center gap-1">
              {brief.recommendedNextAction.evidenceIds.map((evId) => (
                <button
                  key={evId}
                  type="button"
                  onClick={() => onSelectEvidence(evId)}
                  className="font-mono-tech cursor-pointer rounded border px-1.5 py-0.5 text-[11px] font-bold transition-colors duration-150"
                  style={{
                    borderColor:
                      highlightedEvidenceId === evId ? 'var(--ss-accent)' : '#9EC2FF',
                    backgroundColor:
                      highlightedEvidenceId === evId ? 'var(--ss-accent)' : '#FFFFFF',
                    color: highlightedEvidenceId === evId ? '#FFFFFF' : 'var(--ss-accent-ink)',
                  }}
                >
                  [{evId}]
                </button>
              ))}
            </div>
          </div>

          <p
            className="mt-1.5 text-[15px] font-bold"
            style={{ color: 'var(--ss-ink-primary)' }}
          >
            {brief.recommendedNextAction.action}
          </p>
          <p className="mt-1 text-[13px]" style={{ color: 'var(--ss-ink-secondary)' }}>
            {brief.recommendedNextAction.rationale}
          </p>
          <p className="mt-2 text-[12px] font-semibold" style={{ color: 'var(--ss-ink-primary)' }}>
            Owner Hint: <span className="font-normal">{brief.recommendedNextAction.ownerHint}</span>
          </p>
        </div>
      </div>

      {/* Structured Sections */}
      {SECTION_META.map(({ key, title, Icon }) => {
        const sectionClaims = brief.claims.filter((c) => c.section === key);
        if (sectionClaims.length === 0) return null;

        return (
          <section
            key={key}
            aria-label={title}
            className="rounded-lg border bg-white"
            style={{ borderColor: 'var(--ss-border-default)' }}
          >
            <div
              className="flex items-center justify-between border-b px-4 py-2.5"
              style={{
                borderColor: 'var(--ss-border-default)',
                backgroundColor: 'var(--ss-bg-subtle)',
              }}
            >
              <div className="flex items-center gap-2">
                <Icon className="h-4 w-4 text-[#44546F]" aria-hidden="true" />
                <h3
                  className="text-[13px] font-bold tracking-wide uppercase"
                  style={{ color: 'var(--ss-ink-primary)' }}
                >
                  {title}
                </h3>
              </div>
              <span className="font-mono-tech text-[11px]" style={{ color: 'var(--ss-ink-muted)' }}>
                {sectionClaims.length} item{sectionClaims.length === 1 ? '' : 's'}
              </span>
            </div>

            <ul className="divide-y" style={{ borderColor: 'var(--ss-border-default)' }}>
              {sectionClaims.map((claim) => {
                const primaryNodeId = claim.relatedNodeIds[0];
                return (
                  <li key={claim.id} className="px-4 py-3.5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="mb-1.5 flex flex-wrap items-center gap-2">
                          <StatusBadge
                            compact
                            tone={claimSeverityToTone(claim.severity)}
                            label={claim.severity.toUpperCase()}
                          />
                          <div className="flex flex-wrap items-center gap-1">
                            {claim.evidenceIds.map((evId) => {
                              const active = highlightedEvidenceId === evId;
                              return (
                                <button
                                  key={evId}
                                  type="button"
                                  onClick={() => onSelectEvidence(evId)}
                                  className="font-mono-tech cursor-pointer rounded border px-1.5 py-0.5 text-[11px] font-bold transition-colors duration-150"
                                  style={{
                                    borderColor: active ? 'var(--ss-accent)' : '#B8D4FF',
                                    backgroundColor: active
                                      ? 'var(--ss-accent)'
                                      : 'var(--ss-accent-subtle)',
                                    color: active ? '#FFFFFF' : 'var(--ss-accent-ink)',
                                  }}
                                >
                                  [{evId}]
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <p
                          className="text-[14px] leading-relaxed"
                          style={{ color: 'var(--ss-ink-primary)' }}
                        >
                          {claim.statement}
                        </p>
                      </div>

                      {primaryNodeId && (
                        <button
                          type="button"
                          onClick={() => onFocusNodeOnCanvas(primaryNodeId, claim.evidenceIds)}
                          className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded border px-2 py-1 text-[11px] font-semibold hover:bg-[#F7F8F9]"
                          style={{
                            borderColor: 'var(--ss-border-default)',
                            color: 'var(--ss-ink-secondary)',
                          }}
                        >
                          <span>Locate Node</span>
                          <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
};
