import React from 'react';
import { Database } from 'lucide-react';
import { DataMode } from '@shared/schemas';

interface SourceModeBadgeProps {
  mode: DataMode;
  synthetic?: boolean;
  liveFallbackUsed?: boolean;
  liveMixed?: boolean;
}

const BADGE_STYLES: Record<
  DataMode,
  {
    bg: string;
    border: string;
    color: string;
    title: string;
  }
> = {
  mock: {
    bg: 'var(--ss-status-caution-bg)',
    border: '#F0D58A',
    color: 'var(--ss-status-caution)',
    title: 'SYNTHETIC DATA — local mock fixtures without live Jira connection',
  },
  replay: {
    bg: 'var(--ss-status-info-bg)',
    border: '#CCE0FF',
    color: 'var(--ss-accent-ink)',
    title: 'REPLAYED DATA — sanitized Teamwork Graph capture normalized through shared schemas',
  },
  live: {
    bg: 'var(--ss-status-ready-bg)',
    border: '#BAF3DB',
    color: 'var(--ss-status-ready)',
    title: 'LIVE DATA — real Atlassian Forge asUser() Teamwork Graph & Jira Read API',
  },
};

export const SourceModeBadge: React.FC<SourceModeBadgeProps> = ({
  mode,
  synthetic = true,
  liveFallbackUsed = false,
  liveMixed = false,
}) => {
  const style = BADGE_STYLES[mode];
  const label =
    mode === 'live'
      ? liveMixed
        ? 'Live (TWG + Jira REST)'
        : liveFallbackUsed
          ? 'Live (Jira REST Fallback)'
          : 'Live Data'
      : mode === 'replay'
        ? 'Replayed Data'
        : synthetic
          ? 'Synthetic Mock'
          : 'Mock Data';

  return (
    <span
      className="inline-flex items-center gap-1.5 rounded border px-2 py-1 text-[12px] font-semibold"
      style={{
        borderColor: style.border,
        backgroundColor: style.bg,
        color: style.color,
      }}
      title={style.title}
    >
      <Database className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
};
