import React from 'react';
import { AlertTriangle, CheckCircle2, Clock, HelpCircle } from 'lucide-react';
import { HandoffBrief } from '@shared/schemas';

interface AssessmentPanelProps {
  brief: HandoffBrief;
  blockerCount: number;
  artifactCount: number;
}

const CLASSIFICATION_STYLES: Record<
  HandoffBrief['statusClassification'],
  {
    label: string;
    bg: string;
    border: string;
    text: string;
    icon: React.ReactNode;
  }
> = {
  blocked: {
    label: 'Blocked',
    bg: '#FFECEB',
    border: '#FFD5D2',
    text: '#C9372C',
    icon: <AlertTriangle className="h-3.5 w-3.5 text-[#C9372C]" aria-hidden="true" />,
  },
  in_progress: {
    label: 'In Progress',
    bg: '#E9F2FF',
    border: '#CCE0FF',
    text: '#0055CC',
    icon: <Clock className="h-3.5 w-3.5 text-[#0055CC]" aria-hidden="true" />,
  },
  ready: {
    label: 'Ready',
    bg: '#DCFFF1',
    border: '#BAF3DB',
    text: '#166B48',
    icon: <CheckCircle2 className="h-3.5 w-3.5 text-[#166B48]" aria-hidden="true" />,
  },
  insufficient_evidence: {
    label: 'Insufficient Evidence',
    bg: '#FFF7D6',
    border: '#F5CD47',
    text: '#9E3E00',
    icon: <HelpCircle className="h-3.5 w-3.5 text-[#9E3E00]" aria-hidden="true" />,
  },
};

export const AssessmentPanel: React.FC<AssessmentPanelProps> = ({
  brief,
  blockerCount,
  artifactCount,
}) => {
  const baseStyle = CLASSIFICATION_STYLES[brief.statusClassification];
  const issue = brief.selectedIssue;
  const displayLabel =
    brief.statusClassification === 'in_progress'
      ? (issue.status ?? '').toLowerCase() === 'to do'
        ? 'Unblocked · To Do'
        : 'Active · Unblocked'
      : baseStyle.label;
  const style = { ...baseStyle, label: displayLabel };

  return (
    <section aria-labelledby="ss-assessment-heading" className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <h3
          id="ss-assessment-heading"
          className="text-[11px] font-bold tracking-[0.06em] uppercase text-[#44546F]"
        >
          Current Assessment
        </h3>
        <span
          className="inline-flex items-center gap-1 rounded-[4px] border px-2 py-0.5 text-[11px] font-semibold"
          style={{
            backgroundColor: style.bg,
            borderColor: style.border,
            color: style.text,
          }}
        >
          {style.icon}
          <span>{style.label}</span>
        </span>
      </div>

      <div className="rounded-[6px] border border-[#DFE1E6] bg-[#F7F8F9] p-3">
        <div className="flex items-baseline justify-between gap-2">
          <span className="font-mono-tech text-[12px] font-bold text-[#172B4D]">
            {issue.key ?? issue.id ?? 'Issue'}
          </span>
          <span className="text-[11px] text-[#626F86]">
            Jira status: <strong className="text-[#172B4D]">{issue.status ?? 'Unavailable'}</strong>
          </span>
        </div>

        <p className="mt-1 text-[12px] leading-snug text-[#44546F]">{issue.summary}</p>

        <dl className="mt-2.5 grid grid-cols-2 gap-2 border-t border-[#DFE1E6] pt-2 text-[11px]">
          <div>
            <dt className="text-[#626F86]">BLOCKED_BY Links</dt>
            <dd
              className={`font-mono-tech font-semibold ${
                blockerCount > 0 ? 'text-[#C9372C]' : 'text-[#172B4D]'
              }`}
            >
              {blockerCount > 0 ? `${blockerCount} active` : 'None found'}
            </dd>
          </div>
          <div>
            <dt className="text-[#626F86]">Linked Artifacts</dt>
            <dd className="font-mono-tech font-semibold text-[#172B4D]">
              {artifactCount > 0 ? `${artifactCount} linked` : 'None available'}
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
};
