import { z } from 'zod';
import { ApiErrorSchema, DataModeSchema } from '../../shared/schemas';
import { shipSignalService } from '../services/shipsignal-service';

const ActionInputSchema = z.object({
  workItemId: z.string().min(1).optional(),
  mode: DataModeSchema.optional(),
});

interface RovoActionEvent {
  actionKey?: string;
  key?: string;
  payload?: Record<string, unknown>;
  workItemId?: string;
  mode?: string;
  context?: {
    accountId?: string;
    cloudId?: string;
    siteUrl?: string;
    moduleKey?: string;
  };
}

/**
 * Shared read-only Rovo Action & MCP handler delegating directly to ShipSignalService.
 */
export async function runRovoAction(
  event: RovoActionEvent,
  runtimeContext?: RovoActionEvent['context'],
) {
  const ctx = {
    ...(runtimeContext ?? {}),
    ...(event.context ?? {}),
    accountId: event.context?.accountId ?? runtimeContext?.accountId,
    cloudId: event.context?.cloudId ?? runtimeContext?.cloudId,
    siteUrl: event.context?.siteUrl ?? runtimeContext?.siteUrl,
    moduleKey: event.context?.moduleKey ?? runtimeContext?.moduleKey,
  };

  const parsedInput = ActionInputSchema.safeParse(
    event.payload ?? { workItemId: event.workItemId, mode: event.mode },
  );

  if (!parsedInput.success) {
    return ApiErrorSchema.parse({
      code: 'INVALID_INPUT',
      message: 'Malformed Rovo action parameters.',
      retryable: false,
      requestId: 'rovo-action-invalid',
    });
  }

  const mode = parsedInput.data.mode ?? (ctx.cloudId ? 'live' : 'mock');
  const adapter = shipSignalService.createAdapter({
    mode,
    accountId: ctx.accountId,
    cloudId: ctx.cloudId,
    siteUrl: ctx.siteUrl,
  });

  const actionKey =
    event.actionKey ??
    event.key ??
    ctx.moduleKey ??
    (parsedInput.data.workItemId ? 'build-handoff-brief' : 'get-assigned-work-items');

  if (actionKey === 'get-assigned-work-items') {
    return adapter.getAssignedWorkItems();
  }
  if (actionKey === 'get-recent-work-context') {
    return adapter.getRecentWorkContext();
  }

  const workItemId = parsedInput.data.workItemId;
  if (!workItemId) {
    return ApiErrorSchema.parse({
      code: 'INVALID_INPUT',
      message: 'workItemId is required for work item context and handoff brief actions.',
      retryable: false,
      requestId: 'rovo-action-missing-id',
    });
  }

  if (actionKey === 'get-work-item-context') {
    return adapter.getWorkItemContext(workItemId);
  }
  return adapter.buildHandoffBrief(workItemId);
}

export const handler = runRovoAction;
