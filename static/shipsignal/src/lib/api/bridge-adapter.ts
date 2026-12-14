import {
  AssignedWorkItemsResponse,
  AssignedWorkItemsResponseSchema,
  DataMode,
  HandoffBrief,
  HandoffBriefSchema,
  RecentWorkContextResponse,
  RecentWorkContextResponseSchema,
  ShipSignalAdapter,
  WorkItemContext,
  WorkItemContextSchema,
} from '@shared/schemas';
import { SharedReplayAdapter } from '@shared/twg/replay-bundle';
import { FrontendMockAdapter, MockAdapterError, MockScenarioPreset } from './mock-adapter';

export class AdapterRuntimeError extends MockAdapterError {}

async function loadForgeBridge() {
  if (typeof window === 'undefined' || window.parent === window) {
    return null;
  }
  try {
    return await import('@forge/bridge');
  } catch {
    return null;
  }
}

async function detectForgeRuntimeContext(): Promise<{
  inForge: boolean;
  accountId?: string;
  cloudId?: string;
  siteUrl?: string;
}> {
  const bridge = await loadForgeBridge();
  if (!bridge) {
    return { inForge: false };
  }

  try {
    const context = await Promise.race([
      bridge.view.getContext(),
      new Promise<null>((resolve) => {
        window.setTimeout(() => resolve(null), 900);
      }),
    ]);

    if (!context || (!context.cloudId && !context.accountId)) {
      return { inForge: false };
    }

    return {
      inForge: true,
      accountId: context.accountId,
      cloudId: context.cloudId,
      siteUrl: context.siteUrl,
    };
  } catch {
    return { inForge: false };
  }
}

/**
 * Direct `@forge/bridge` `requestTeamworkGraph()` helper for Forge Custom UI contexts.
 */
export async function executeBridgeTeamworkGraphQuery(
  query: string,
  variables: Record<string, unknown>,
) {
  const bridge = await loadForgeBridge();
  const runtime = bridge ? await detectForgeRuntimeContext() : { inForge: false };
  if (!bridge || !runtime.inForge) {
    throw new AdapterRuntimeError({
      code: 'FORGE_BRIDGE_UNAVAILABLE',
      message:
        'Live Teamwork Graph requests via @forge/bridge require running inside an Atlassian Forge Jira Custom UI frame.',
      retryable: false,
      requestId: 'bridge-twg-unsupported',
    });
  }
  return bridge.requestTeamworkGraph(query, variables);
}

/**
 * Live Custom UI adapter communicating through `@forge/bridge` `invoke` to the Forge backend.
 * Uses lazy dynamic import so local Vite Mock/Replay preview outside Jira never crashes on load.
 */
export class ForgeLiveBridgeAdapter implements ShipSignalAdapter {
  private async requireBridge() {
    const runtime = await detectForgeRuntimeContext();
    const bridge = runtime.inForge ? await loadForgeBridge() : null;
    if (!runtime.inForge || !bridge) {
      throw new AdapterRuntimeError({
        code: 'FORGE_BRIDGE_UNAVAILABLE',
        message:
          'Live Atlassian mode requires ShipSignal to run inside Jira (Atlassian Forge Custom UI). Switch to Mock or Replay mode for local browser preview.',
        retryable: false,
        requestId: 'forge-runtime-check',
      });
    }
    return bridge;
  }

  async getAssignedWorkItems(): Promise<AssignedWorkItemsResponse> {
    const bridge = await this.requireBridge();
    const raw = await bridge.invoke<unknown>('getAssignedWorkItems', { mode: 'live' });
    const parsed = AssignedWorkItemsResponseSchema.parse(raw);
    if (parsed.error) {
      throw new AdapterRuntimeError(parsed.error);
    }
    return parsed;
  }

  async getWorkItemContext(workItemId: string): Promise<WorkItemContext> {
    const bridge = await this.requireBridge();
    const raw = await bridge.invoke<unknown>('getWorkItemContext', { workItemId, mode: 'live' });
    return WorkItemContextSchema.parse(raw);
  }

  async getRecentWorkContext(): Promise<RecentWorkContextResponse> {
    const bridge = await this.requireBridge();
    const raw = await bridge.invoke<unknown>('getRecentWorkContext', { mode: 'live' });
    return RecentWorkContextResponseSchema.parse(raw);
  }

  async buildHandoffBrief(workItemId: string): Promise<HandoffBrief> {
    const bridge = await this.requireBridge();
    const raw = await bridge.invoke<unknown>('buildHandoffBrief', { workItemId, mode: 'live' });
    return HandoffBriefSchema.parse(raw);
  }
}

export function createShipSignalAdapter(params: {
  mode: DataMode;
  scenario?: MockScenarioPreset;
  latencyMs?: number;
  signal?: AbortSignal;
}): ShipSignalAdapter {
  switch (params.mode) {
    case 'mock':
      return new FrontendMockAdapter({
        scenario: params.scenario,
        latencyMs: params.latencyMs,
        signal: params.signal,
      });
    case 'replay':
      return new SharedReplayAdapter();
    case 'live':
      return new ForgeLiveBridgeAdapter();
  }
}
