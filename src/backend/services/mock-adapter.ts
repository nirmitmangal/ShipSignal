import assignedWorkJson from '../../../fixtures/mock/assigned-work.json';
import emptyDependenciesJson from '../../../fixtures/mock/empty-dependencies.json';
import extendedContextsJson from '../../../fixtures/mock/extended-contexts.json';
import missingArtifactsJson from '../../../fixtures/mock/missing-artifacts.json';
import recentContextJson from '../../../fixtures/mock/recent-context.json';
import riskScenariosJson from '../../../fixtures/mock/risk-scenarios.json';
import workContextFullJson from '../../../fixtures/mock/work-context-full.json';
import { compileHandoffBrief } from '../../shared/brief/brief-compiler';
import {
  AssignedWorkItemsResponse,
  AssignedWorkItemsResponseSchema,
  HandoffBrief,
  RecentWorkContextResponse,
  RecentWorkContextResponseSchema,
  ShipSignalAdapter,
  WorkItemContext,
  WorkItemContextSchema,
} from '../../shared/schemas';

const MOCK_TS = '2026-12-12T18:25:00Z';

const MOCK_CONTEXT_MAP: Record<string, unknown> = {
  ...(riskScenariosJson.contextsByKey as Record<string, unknown>),
  'PAY-42': workContextFullJson,
  'PAY-51': emptyDependenciesJson,
  'PAY-63': missingArtifactsJson,
  ...(extendedContextsJson.contextsByKey as Record<string, unknown>),
};

/**
 * Backend mock adapter backed directly by the validated Stage 1 synthetic fixtures.
 */
export class MockAdapter implements ShipSignalAdapter {
  async getAssignedWorkItems(): Promise<AssignedWorkItemsResponse> {
    return AssignedWorkItemsResponseSchema.parse(assignedWorkJson);
  }

  async getWorkItemContext(workItemId: string): Promise<WorkItemContext> {
    const direct = MOCK_CONTEXT_MAP[workItemId];
    if (direct) {
      return WorkItemContextSchema.parse(direct);
    }

    for (const raw of Object.values(MOCK_CONTEXT_MAP)) {
      const candidate = raw as { workItem?: { id?: string; key?: string } };
      if (candidate.workItem?.id === workItemId || candidate.workItem?.key === workItemId) {
        return WorkItemContextSchema.parse(raw);
      }
    }

    return WorkItemContextSchema.parse({
      synthetic: true,
      workItem: {
        id: workItemId,
        key: workItemId,
        summary: `Work item "${workItemId}" not found in synthetic mock dataset`,
        status: null,
        priority: null,
        assignee: null,
        synthetic: true,
        source: {
          sourceType: 'synthetic_mock',
          sourceId: workItemId,
          displayTitle: `Missing Mock Target ${workItemId}`,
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
          durationMs: 2,
          resultCount: 0,
          outcome: 'empty',
        },
      ],
      uncertaintyNotes: [`No synthetic fixture matches "${workItemId}".`],
    });
  }

  async getRecentWorkContext(): Promise<RecentWorkContextResponse> {
    return RecentWorkContextResponseSchema.parse(recentContextJson);
  }

  async buildHandoffBrief(workItemId: string): Promise<HandoffBrief> {
    const context = await this.getWorkItemContext(workItemId);
    return compileHandoffBrief({
      mode: 'mock',
      context,
      generatedAt: MOCK_TS,
    });
  }
}
