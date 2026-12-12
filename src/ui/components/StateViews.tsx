import React from 'react';
import { AlertTriangle, Database, RefreshCw, ShieldAlert } from 'lucide-react';
import { DataMode } from '@shared/schemas';

export const WorkspaceSkeleton: React.FC = () => {
  return (
    <div className="flex h-full w-full flex-col gap-4 p-6" aria-busy="true" aria-label="Loading work item map">
      <div className="flex items-center justify-between">
        <div className="h-6 w-64 animate-pulse rounded bg-[#DFE1E6]" />
        <div className="h-6 w-32 animate-pulse rounded bg-[#DFE1E6]" />
      </div>
      <div className="grid flex-1 grid-cols-3 gap-4">
        <div className="h-44 animate-pulse rounded-md border border-[#DFE1E6] bg-white p-4" />
        <div className="h-56 animate-pulse rounded-md border border-[#DFE1E6] bg-white p-4" />
        <div className="h-44 animate-pulse rounded-md border border-[#DFE1E6] bg-white p-4" />
      </div>
    </div>
  );
};

interface LiveUnavailableStateProps {
  message: string;
  onSwitchMode: (mode: DataMode) => void;
  onRetry: () => void;
}

export const LiveUnavailableState: React.FC<LiveUnavailableStateProps> = ({
  message,
  onSwitchMode,
  onRetry,
}) => {
  return (
    <div className="flex h-full items-center justify-center p-6">
      <div
        className="max-w-lg rounded-lg border bg-white p-6"
        style={{ borderColor: 'var(--ss-border-default)' }}
      >
        <div className="flex items-center gap-2.5">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-md"
            style={{ backgroundColor: 'var(--ss-status-caution-bg)', color: 'var(--ss-status-caution)' }}
          >
            <ShieldAlert className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-[15px] font-bold" style={{ color: 'var(--ss-ink-primary)' }}>
              Live Forge Runtime Not Connected
            </h2>
            <p className="text-[12px]" style={{ color: 'var(--ss-ink-muted)' }}>
              Atlassian-managed authentication is active only inside Jira Cloud
            </p>
          </div>
        </div>

        <p className="mt-3 text-[13px] leading-relaxed" style={{ color: 'var(--ss-ink-secondary)' }}>
          {message}
        </p>

        <div
          className="mt-4 rounded-md border p-3 text-[12px]"
          style={{
            borderColor: 'var(--ss-border-default)',
            backgroundColor: 'var(--ss-bg-canvas)',
            color: 'var(--ss-ink-secondary)',
          }}
        >
          ShipSignal never asks for personal API tokens or external credentials. Switch to{' '}
          <strong className="font-semibold text-[#172B4D]">Replay</strong> to test the exact
          Teamwork Graph GraphQL normalizer locally, or{' '}
          <strong className="font-semibold text-[#172B4D]">Mock</strong> for the full synthetic demo.
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onSwitchMode('replay')}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-[13px] font-semibold text-white transition-colors duration-150"
            style={{ backgroundColor: 'var(--ss-accent)' }}
          >
            <Database className="h-3.5 w-3.5" aria-hidden="true" />
            Switch to Replay Mode
          </button>
          <button
            type="button"
            onClick={() => onSwitchMode('mock')}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3 py-1.5 text-[13px] font-semibold hover:bg-[#F7F8F9]"
            style={{
              borderColor: 'var(--ss-border-default)',
              color: 'var(--ss-ink-primary)',
            }}
          >
            Switch to Mock Mode
          </button>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[12px] font-semibold hover:bg-[#F7F8F9]"
            style={{ color: 'var(--ss-ink-secondary)' }}
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Retry Live
          </button>
        </div>
      </div>
    </div>
  );
};

export const EmptyWorkItemState: React.FC<{ title: string; detail: string }> = ({
  title,
  detail,
}) => (
  <div className="flex h-full items-center justify-center p-6">
    <div
      className="max-w-md rounded-lg border bg-white p-6 text-center"
      style={{ borderColor: 'var(--ss-border-default)' }}
    >
      <AlertTriangle
        className="mx-auto h-7 w-7"
        style={{ color: 'var(--ss-ink-muted)' }}
        aria-hidden="true"
      />
      <h2 className="mt-3 text-[15px] font-bold" style={{ color: 'var(--ss-ink-primary)' }}>
        {title}
      </h2>
      <p className="mt-1.5 text-[13px]" style={{ color: 'var(--ss-ink-secondary)' }}>
        {detail}
      </p>
    </div>
  </div>
);
