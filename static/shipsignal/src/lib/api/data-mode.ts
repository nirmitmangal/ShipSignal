import { DataMode, DataModeSchema } from '@shared/schemas';

export function getStartupDataMode(): DataMode {
  const raw = import.meta.env.VITE_DATA_MODE;
  const parsed = DataModeSchema.safeParse(raw);
  return parsed.success ? parsed.data : 'mock';
}

export function getModeDescription(mode: DataMode): string {
  switch (mode) {
    case 'mock':
      return 'Synthetic mock fixtures (no Atlassian auth required).';
    case 'replay':
      return 'Sanitized recorded Teamwork Graph captures (wired in Stage 2).';
    case 'live':
      return 'Atlassian Forge asUser() Teamwork Graph runtime (wired in Stage 2).';
  }
}
