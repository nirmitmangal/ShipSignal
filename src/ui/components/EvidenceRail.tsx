import React from 'react';
import {
  CheckCircle2,
  ExternalLink,
  FilterX,
  Lock,
  ShieldCheck,
  ShieldQuestion,
} from 'lucide-react';
import { EvidenceRef, ScopeStatus } from '@shared/schemas';

interface EvidenceRailProps {
  evidenceIndex: EvidenceRef[];
  activeEvidenceIds: string[];
  highlightedEvidenceId: string | null;
  scopeDiagnostics: ScopeStatus[];
  unverifiedClaimGuardCount: number;
  onSelectEvidence: (evidenceId: string) => void;
  onClearFilter: () => void;
}

export const EvidenceRail: React.FC<EvidenceRailProps> = ({
  evidenceIndex,
  activeEvidenceIds,
  highlightedEvidenceId,
  scopeDiagnostics,
  unverifiedClaimGuardCount,
  onSelectEvidence,
  onClearFilter,
}) => {
  const isFiltered = activeEvidenceIds.length > 0;
  const visibleEvidence = isFiltered
    ? evidenceIndex.filter((ev) => activeEvidenceIds.includes(ev.id))
    : evidenceIndex;

  const missingScopes = scopeDiagnostics.filter(
    (s) => s.status === 'empty_or_ungranted' || s.status === 'preview_unavailable',
  );

  return (
    <aside
      aria-label="Signature Evidence Rail"
      className="flex h-full w-[356px] shrink-0 flex-col border-l"
      style={{
        backgroundColor: 'var(--ss-bg-surface)',
        borderColor: 'var(--ss-border-default)',
      }}
    >
      <div
        className="border-b px-3.5 py-2.5"
        style={{ borderColor: 'var(--ss-border-default)', backgroundColor: 'var(--ss-bg-subtle)' }}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <ShieldCheck
              className="h-4 w-4 shrink-0"
              style={{ color: 'var(--ss-accent)' }}
              aria-hidden="true"
            />
            <h2
              className="text-[12px] font-bold tracking-wider uppercase"
              style={{ color: 'var(--ss-ink-primary)' }}
            >
              Evidence Rail ({visibleEvidence.length}/{evidenceIndex.length})
            </h2>
          </div>

          {isFiltered && (
            <button
              type="button"
              onClick={onClearFilter}
              className="inline-flex cursor-pointer items-center gap-1 rounded border px-2 py-0.5 text-[11px] font-semibold hover:bg-white"
              style={{
                borderColor: 'var(--ss-border-default)',
                color: 'var(--ss-accent-ink)',
              }}
            >
              <FilterX className="h-3 w-3" aria-hidden="true" />
              Show all
            </button>
          )}
        </div>
        <p className="mt-1 text-[12px]" style={{ color: 'var(--ss-ink-secondary)' }}>
          Every graph node and brief claim maps to a verified source record below.
        </p>
      </div>

      <div className="ss-scroll flex-1 space-y-2.5 overflow-y-auto p-3">
        {missingScopes.length > 0 && (
          <div
            className="rounded-md border p-2.5"
            style={{
              borderColor: '#F0D58A',
              backgroundColor: 'var(--ss-status-caution-bg)',
            }}
          >
            <div className="flex items-center gap-1.5 text-[12px] font-semibold" style={{ color: 'var(--ss-status-caution)' }}>
              <ShieldQuestion className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Partial Scope Coverage ({missingScopes.length})</span>
            </div>
            {missingScopes.map((s) => (
              <p key={s.scope} className="mt-1 text-[11px]" style={{ color: 'var(--ss-ink-secondary)' }}>
                <code className="font-mono-tech font-semibold">{s.scope}</code>: {s.note}
              </p>
            ))}
          </div>
        )}

        {visibleEvidence.map((ev) => {
          const isFocused = highlightedEvidenceId === ev.id;
          return (
            <article
              key={ev.id}
              onClick={() => onSelectEvidence(ev.id)}
              className="cursor-pointer rounded-md border p-3 transition-colors duration-150"
              style={{
                borderColor: isFocused ? 'var(--ss-accent)' : 'var(--ss-border-default)',
                backgroundColor: isFocused ? 'var(--ss-accent-subtle)' : 'var(--ss-bg-surface)',
                boxShadow: isFocused ? 'inset 3px 0 0 var(--ss-accent)' : undefined,
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span
                    className="font-mono-tech rounded px-1.5 py-0.5 text-[11px] font-bold"
                    style={{
                      backgroundColor: isFocused ? 'var(--ss-accent)' : 'var(--ss-bg-subtle)',
                      color: isFocused ? '#FFFFFF' : 'var(--ss-ink-primary)',
                    }}
                  >
                    {ev.id}
                  </span>
                  <span
                    className="text-[11px] font-semibold"
                    style={{ color: 'var(--ss-ink-secondary)' }}
                  >
                    {ev.sourceLabel}
                  </span>
                </div>
                <span
                  className="inline-flex items-center gap-1 text-[11px] font-semibold"
                  style={{ color: 'var(--ss-status-ready)' }}
                >
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                  Verified
                </span>
              </div>

              <h3
                className="mt-2 text-[13px] font-semibold leading-snug"
                style={{ color: 'var(--ss-ink-primary)' }}
              >
                {ev.title}
              </h3>

              <p
                className="mt-1.5 rounded border px-2 py-1.5 text-[12px] leading-relaxed"
                style={{
                  borderColor: 'var(--ss-border-default)',
                  backgroundColor: 'var(--ss-bg-canvas)',
                  color: 'var(--ss-ink-secondary)',
                }}
              >
                {ev.excerpt}
              </p>

              <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5 text-[11px]">
                <code
                  className="font-mono-tech inline-flex items-center gap-1 rounded px-1.5 py-0.5"
                  style={{
                    backgroundColor: 'var(--ss-bg-subtle)',
                    color: 'var(--ss-ink-muted)',
                  }}
                >
                  <Lock className="h-2.5 w-2.5" aria-hidden="true" />
                  {ev.scopeRequired}
                </code>

                {ev.webUrl && (
                  <a
                    href={ev.webUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-1 font-semibold hover:underline"
                    style={{ color: 'var(--ss-accent-ink)' }}
                  >
                    <span>Source</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                )}
              </div>

              <div
                className="font-mono-tech mt-1.5 truncate text-[11px]"
                style={{ color: 'var(--ss-ink-muted)' }}
                title={ev.queryOrEndpoint}
              >
                {ev.queryOrEndpoint}
              </div>
            </article>
          );
        })}
      </div>

      {/* Zero-Hallucination Integrity Footer */}
      <div
        className="flex items-center justify-between border-t px-3.5 py-2 text-[11px]"
        style={{
          borderColor: 'var(--ss-border-default)',
          backgroundColor: 'var(--ss-bg-subtle)',
          color: 'var(--ss-ink-secondary)',
        }}
      >
        <span className="font-semibold">
          {unverifiedClaimGuardCount} ungrounded claims blocked
        </span>
        <span className="font-mono-tech" style={{ color: 'var(--ss-status-ready)' }}>
          100% cited
        </span>
      </div>
    </aside>
  );
};
