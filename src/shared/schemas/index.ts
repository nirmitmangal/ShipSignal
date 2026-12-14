export * from './common';
export * from './evidence';
export * from './work';
export * from './brief';

import type { AssignedWorkItemsResponse, HandoffBrief, RecentWorkContextResponse } from './brief';
import type { WorkItemContext } from './work';

/**
 * Shared adapter contract implemented by mock, live, and replay providers.
 * All three modes return identical Zod-validated response structures.
 */
export interface ShipSignalAdapter {
  getAssignedWorkItems(): Promise<AssignedWorkItemsResponse>;
  getWorkItemContext(workItemId: string): Promise<WorkItemContext>;
  getRecentWorkContext(): Promise<RecentWorkContextResponse>;
  buildHandoffBrief(workItemId: string): Promise<HandoffBrief>;
}
