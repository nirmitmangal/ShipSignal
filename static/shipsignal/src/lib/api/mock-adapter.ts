import {
  AssignedWorkItemsResponse,
  AssignedWorkItemsResponseSchema,
  HandoffBrief,
  HandoffBriefSchema,
  RecentWorkContextResponse,
  RecentWorkContextResponseSchema,
  ShipSignalAdapter,
  WorkItemContext,
  WorkItemContextSchema,
} from '@shared/schemas';
import assignedWorkJson from '@fixtures/mock/assigned-work.json';
import emptyAssignedWorkJson from '@fixtures/mock/empty-assigned-work.json';
import emptyDependenciesJson from '@fixtures/mock/empty-dependencies.json';
import extendedContextsJson from '@fixtures/mock/extended-contexts.json';
import missingArtifactsJson from '@fixtures/mock/missing-artifacts.json';
import permissionDeniedJson from '@fixtures/mock/permission-denied.json';
import recentContextJson from '@fixtures/mock/recent-context.json';
import riskScenariosJson from '@fixtures/mock/risk-scenarios.json';
import temporaryGraphFailureJson from '@fixtures/mock/temporary-graph-failure.json';
import workContextFullJson from '@fixtures/mock/work-context-full.json';
import { compileMockHandoffBrief } from '../brief/compile-brief';

export type MockScenarioPreset =
  'default' | 'empty_work' | 'permission_denied' | 'temporary_failure';

export class MockAdapterError extends Error {
  readonly code: string;
  readonly retryable: boolean;
  readonly requestId: string;

  constructor(params: { code: string; message: string; retryable: boolean; requestId: string }) {
    super(params.message);
    this.name = 'MockAdapterError';
    this.code = params.code;
    this.retryable = params.retryable;
    this.requestId = params.requestId;
  }
}

const CONTEXT_MAP: Record<string, unknown> = {
  ...(riskScenariosJson.contextsByKey as Record<string, unknown>),
  'PAY-42': workContextFullJson,
  'PAY-51': emptyDependenciesJson,
  'PAY-63': missingArtifactsJson,
  ...(extendedContextsJson.contextsByKey as Record<string, unknown>),
};

function sleepWithAbort(ms: number, signal?: AbortSignal): Promise<void> {
  if (ms <= 0) return Promise.resolve();
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Request aborted', 'AbortError'));
      return;
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(new DOMException('Request aborted', 'AbortError'));
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

export class FrontendMockAdapter implements ShipSignalAdapter {
  constructor(
    private readonly options: {
      scenario?: MockScenarioPreset;
      latencyMs?: number;
      signal?: AbortSignal;
    } = {},
  ) {}

  private async delay() {
    await sleepWithAbort(this.options.latencyMs ?? 150, this.options.signal);
  }

  async getAssignedWorkItems(): Promise<AssignedWorkItemsResponse> {
    await this.delay();
    const scenario = this.options.scenario ?? 'default';

    let raw: unknown = assignedWorkJson;
    if (scenario === 'empty_work') raw = emptyAssignedWorkJson;
    if (scenario === 'permission_denied') raw = permissionDeniedJson;
    if (scenario === 'temporary_failure') raw = temporaryGraphFailureJson;

    const parsed = AssignedWorkItemsResponseSchema.parse(raw);
    if (parsed.error) {
      throw new MockAdapterError(parsed.error);
    }
    return parsed;
  }

  async getWorkItemContext(workItemId: string): Promise<WorkItemContext> {
    await this.delay();
    const scenario = this.options.scenario ?? 'default';

    if (scenario === 'permission_denied') {
      const err = AssignedWorkItemsResponseSchema.parse(permissionDeniedJson).error!;
      throw new MockAdapterError(err);
    }
    if (scenario === 'temporary_failure') {
      const err = AssignedWorkItemsResponseSchema.parse(temporaryGraphFailureJson).error!;
      throw new MockAdapterError(err);
    }

    if (Object.hasOwn(CONTEXT_MAP, workItemId)) {
      return WorkItemContextSchema.parse(CONTEXT_MAP[workItemId]);
    }

    const allContexts = Object.values(CONTEXT_MAP).map((c) => WorkItemContextSchema.parse(c));
    const byAri = allContexts.find((c) => c.workItem.id === workItemId);
    if (byAri) return byAri;

    return WorkItemContextSchema.parse({
      synthetic: true,
      workItem: {
        id: workItemId,
        key: workItemId,
        summary: `Synthetic mock work item "${workItemId}" not found`,
        status: null,
        priority: null,
        assignee: null,
        synthetic: true,
        source: {
          sourceType: 'synthetic_mock',
          sourceId: workItemId,
          displayTitle: `Missing Mock Work Item ${workItemId}`,
          synthetic: true,
        },
      },
      relatedItems: [],
      relationships: [],
      artifacts: [],
      traces: [
        {
          queryName: 'jiraWorkItem',
          mode: 'mock',
          durationMs: 4,
          resultCount: 0,
          outcome: 'empty',
        },
      ],
      uncertaintyNotes: [`No synthetic fixture found for "${workItemId}".`],
    });
  }

  async getRecentWorkContext(): Promise<RecentWorkContextResponse> {
    await this.delay();
    return RecentWorkContextResponseSchema.parse(recentContextJson);
  }

  async buildHandoffBrief(workItemId: string): Promise<HandoffBrief> {
    const context = await this.getWorkItemContext(workItemId);
    return HandoffBriefSchema.parse(compileMockHandoffBrief(context));
  }
}
