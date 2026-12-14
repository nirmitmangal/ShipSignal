import React from 'react';
import { Inbox } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  actionLabel,
  onAction,
}) => (
  <div className="flex flex-col items-center justify-center rounded-lg border border-[#DFE1E6] bg-white p-6 text-center">
    <Inbox className="h-6 w-6 text-[#626F86]" aria-hidden="true" />
    <p className="mt-2.5 text-[14px] font-semibold text-[#172B4D]">{title}</p>
    {description && <p className="mt-1 max-w-sm text-[13px] text-[#44546F]">{description}</p>}
    {actionLabel && onAction && (
      <button type="button" onClick={onAction} className="ss-btn-secondary mt-3">
        {actionLabel}
      </button>
    )}
  </div>
);
