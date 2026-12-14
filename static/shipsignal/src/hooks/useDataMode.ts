import { useState } from 'react';
import { DataMode } from '@shared/schemas';
import { getStartupDataMode } from '../lib/api/data-mode';

export function useDataMode() {
  const [mode, setMode] = useState<DataMode>(() => getStartupDataMode());
  return { mode, setMode };
}
