import React from 'react';
import { AlertOctagon, RefreshCw } from 'lucide-react';

interface ErrorStateProps {
  code: string;
  message: string;
  retryable?: boolean;
  onRetry?: () => void;
  onResetPreset?: () => void;
  resetLabel?: string;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  code,
  message,
  retryable = true,
  onRetry,
  onResetPreset,
  resetLabel = 'Return to Mock Data',
}) => (
  <div role="alert" aria-live="polite" className="flex h-full items-center justify-center p-6">
    <div className="max-w-md rounded-lg border border-[#F5C4C0] bg-white p-5">
      <div className="flex items-center gap-2.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[#FFECEB] text-[#C9372C]">
          <AlertOctagon className="h-4 w-4" aria-hidden="true" />
        </div>
        <div>
          <h2 className="text-[14px] font-bold text-[#172B4D]">Unable to Read Work Context</h2>
          <code className="font-mono-tech text-[11px] text-[#C9372C]">{code}</code>
        </div>
      </div>

      <p className="mt-3 text-[13px] leading-relaxed text-[#44546F]">{message}</p>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {retryable && onRetry && (
          <button type="button" onClick={onRetry} className="ss-btn-primary">
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Retry</span>
          </button>
        )}
        {onResetPreset && (
          <button type="button" onClick={onResetPreset} className="ss-btn-secondary">
            {resetLabel}
          </button>
        )}
      </div>
    </div>
  </div>
);
