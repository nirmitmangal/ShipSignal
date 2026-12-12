import React from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  CircleDot,
  Clock,
} from 'lucide-react';

export type BadgeTone = 'blocked' | 'caution' | 'ready' | 'info' | 'neutral';

interface StatusBadgeProps {
  tone: BadgeTone;
  label: string;
  compact?: boolean;
}

const TONE_STYLES: Record<
  BadgeTone,
  { bg: string; color: string; border: string; Icon: React.ComponentType<{ className?: string }> }
> = {
  blocked: {
    bg: 'var(--ss-status-blocked-bg)',
    color: 'var(--ss-status-blocked)',
    border: '#F5C4C0',
    Icon: AlertOctagon,
  },
  caution: {
    bg: 'var(--ss-status-caution-bg)',
    color: 'var(--ss-status-caution)',
    border: '#F0D58A',
    Icon: AlertTriangle,
  },
  ready: {
    bg: 'var(--ss-status-ready-bg)',
    color: 'var(--ss-status-ready)',
    border: '#A6E6C9',
    Icon: CheckCircle2,
  },
  info: {
    bg: 'var(--ss-status-info-bg)',
    color: 'var(--ss-status-info)',
    border: '#B8D4FF',
    Icon: CircleDot,
  },
  neutral: {
    bg: 'var(--ss-bg-subtle)',
    color: 'var(--ss-ink-secondary)',
    border: 'var(--ss-border-default)',
    Icon: Clock,
  },
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ tone, label, compact = false }) => {
  const cfg = TONE_STYLES[tone];
  const Icon = cfg.Icon;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded border font-medium leading-none ${
        compact ? 'px-1.5 py-0.5 text-[11px]' : 'px-2 py-1 text-[12px]'
      }`}
      style={{
        backgroundColor: cfg.bg,
        color: cfg.color,
        borderColor: cfg.border,
      }}
    >
      <Icon className={compact ? 'h-3 w-3 shrink-0' : 'h-3.5 w-3.5 shrink-0'} aria-hidden="true" />
      <span className="truncate">{label}</span>
    </span>
  );
};

export function statusCategoryToTone(
  category: 'todo' | 'in_progress' | 'blocked' | 'done',
): BadgeTone {
  switch (category) {
    case 'blocked':
      return 'blocked';
    case 'in_progress':
      return 'info';
    case 'done':
      return 'ready';
    case 'todo':
    default:
      return 'neutral';
  }
}
