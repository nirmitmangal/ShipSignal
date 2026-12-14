import React from 'react';

export const LoadingState: React.FC<{ variant?: 'rail' | 'workspace' }> = ({
  variant = 'workspace',
}) => {
  if (variant === 'rail') {
    return (
      <div className="space-y-2 p-2" aria-busy="true" aria-label="Loading assigned work items">
        {[0, 1, 2, 3].map((idx) => (
          <div
            key={idx}
            className="h-24 animate-pulse rounded-md border border-[#DFE1E6] bg-[#F1F2F4]"
          />
        ))}
      </div>
    );
  }

  return (
    <div
      className="flex h-full w-full flex-col gap-4 p-6"
      aria-busy="true"
      aria-label="Loading dependency graph and evidence"
    >
      <div className="flex items-center justify-between">
        <div className="h-6 w-72 animate-pulse rounded bg-[#DFE1E6]" />
        <div className="h-6 w-28 animate-pulse rounded bg-[#DFE1E6]" />
      </div>
      <div className="grid flex-1 grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="h-44 animate-pulse rounded-md border border-[#DFE1E6] bg-white p-4" />
        <div className="h-56 animate-pulse rounded-md border border-[#DFE1E6] bg-white p-4" />
        <div className="h-44 animate-pulse rounded-md border border-[#DFE1E6] bg-white p-4" />
      </div>
    </div>
  );
};
