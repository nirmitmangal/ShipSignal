import { getMockAssignedWorkList, getMockWorkItemMap } from '../data/mock/fixtures';
import { REPLAY_TWG_BUNDLE } from '../data/replay/fixtures';
import {
  AssignedWorkListResponse,
  AssignedWorkListResponseSchema,
  DataMode,
  DataModeSchema,
  WorkItemMapSnapshot,
  WorkItemMapSnapshotSchema,
} from './schemas';
import { normalizeAssignedWorkList, normalizeWorkItemMapSnapshot } from './twg-normalizer';

export class ForgeBridgeUnavailableError extends Error {
  readonly code = 'FORGE_BRIDGE_UNAVAILABLE';
  constructor(message = 'Live Teamwork Graph requests require an Atlassian Forge Custom UI runtime inside Jira.') {
    super(message);
    this.name = 'ForgeBridgeUnavailableError';
  }
}

export function getInitialDataMode(): DataMode {
  const raw =
    typeof import.meta !== 'undefined' && import.meta.env
      ? (import.meta.env.VITE_DATA_MODE as string | undefined)
      : undefined;
  const parsed = DataModeSchema.safeParse(raw);
  return parsed.success ? parsed.data : 'mock';
}

export function isRunningInsideForgeIframe(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.self !== window.top && Boolean((window as unknown as { __BRIDGE__?: unknown }).__BRIDGE__ || document.referrer.includes('atlassian.net'));
  } catch {
    return true;
  }
}

async function invokeForgeResolver<T>(functionKey: string, payload?: Record<string, unknown>): Promise<T> {
  if (typeof window === 'undefined') {
    throw new ForgeBridgeUnavailableError();
  }

  let bridgeModule: typeof import('@forge/bridge');
  try {
    bridgeModule = await import('@forge/bridge');
  } catch {
    throw new ForgeBridgeUnavailableError('Unable to load @forge/bridge in the current browser session.');
  }

  try {
    const context = await Promise.race([
      bridgeModule.view.getContext(),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new ForgeBridgeUnavailableError('Timed out waiting for Forge Custom UI parent context.')), 1800),
      ),
    ]);

    if (!context || !('cloudId' in context)) {
      throw new ForgeBridgeUnavailableError();
    }

    const result = await bridgeModule.invoke(functionKey, payload);
    return result as T;
  } catch (err) {
    if (err instanceof ForgeBridgeUnavailableError) {
      throw err;
    }
    throw new ForgeBridgeUnavailableError(
      err instanceof Error ? err.message : 'Forge bridge invocation failed outside Jira.',
    );
  }
}

export async function fetchAssignedWorkItems(mode: DataMode): Promise<AssignedWorkListResponse> {
  if (mode === 'mock') {
    return getMockAssignedWorkList();
  }
  if (mode === 'replay') {
    return normalizeAssignedWorkList(REPLAY_TWG_BUNDLE, 'replay');
  }
  const raw = await invokeForgeResolver<unknown>('getAssignedWorkItems', { dataMode: 'live' });
  return AssignedWorkListResponseSchema.parse(raw);
}

export async function fetchWorkItemMap(
  mode: DataMode,
  issueKeyOrId: string,
): Promise<WorkItemMapSnapshot | null> {
  if (mode === 'mock') {
    return getMockWorkItemMap(issueKeyOrId);
  }
  if (mode === 'replay') {
    return normalizeWorkItemMapSnapshot(REPLAY_TWG_BUNDLE, issueKeyOrId, 'replay');
  }
  const raw = await invokeForgeResolver<unknown>('getWorkItemMap', {
    issueKeyOrId,
    dataMode: 'live',
  });
  if (!raw) return null;
  return WorkItemMapSnapshotSchema.parse(raw);
}
