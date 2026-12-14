import React from 'react';
import { Database } from 'lucide-react';
import { DataMode } from '@shared/schemas';

interface SourceModeBadgeProps {
  mode: DataMode;
  synthetic?: boolean;
}

export const SourceModeBadge: React.FC<SourceModeBadgeProps> = ({ mode, synthetic = true }) => {
  const label =
    mode === 'mock'
      ? synthetic
        ? 'Synthetic Mock'
        : 'Mock'
      : mode === 'replay'
        ? 'Captured Replay'
        : 'Live Graph (Stage 2)';

  return (
    <span
      className="inline-flex items-center gap-1.5 rounded border px-2 py-1 text-[12px] font-semibold"
      style={{
        borderColor: '#F0D58A',
        backgroundColor: 'var(--ss-status-caution-bg)',
        color: 'var(--ss-status-caution)',
      }}
      title="Data provenance mode — synthetic mock fixtures do not connect to live Jira"
    >
      <Database className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
};
