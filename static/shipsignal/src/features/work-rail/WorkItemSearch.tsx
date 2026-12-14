import React from 'react';
import { Search, X } from 'lucide-react';

interface WorkItemSearchProps {
  value: string;
  onChange: (value: string) => void;
  inputRef: React.RefObject<HTMLInputElement | null>;
}

export const WorkItemSearch: React.FC<WorkItemSearchProps> = ({ value, onChange, inputRef }) => (
  <div className="relative">
    <Search
      className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#626F86]"
      aria-hidden="true"
    />
    <input
      ref={inputRef}
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder="Search key or summary..."
      aria-label="Search assigned Jira issues"
      className="h-8 w-full rounded-[6px] border border-[#DFE1E6] bg-white pr-12 pl-8 text-[12px] text-[#172B4D] placeholder:text-[#626F86] focus:border-[#0C66E4] focus:outline-none"
    />
    {value ? (
      <button
        type="button"
        onClick={() => onChange('')}
        aria-label="Clear search query"
        className="absolute top-1/2 right-2 -translate-y-1/2 rounded-[4px] p-0.5 text-[#626F86] hover:bg-[#F1F2F4] hover:text-[#172B4D]"
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    ) : (
      <kbd
        aria-hidden="true"
        className="font-mono-tech pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 rounded-[4px] border border-[#DFE1E6] bg-[#F7F8F9] px-1.5 py-0.5 text-[10px] text-[#626F86]"
      >
        /
      </kbd>
    )}
  </div>
);
