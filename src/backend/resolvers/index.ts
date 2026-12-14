import Resolver from '@forge/resolver';
import { z } from 'zod';
import { DataModeSchema } from '../../shared/schemas';
import { shipSignalService } from '../services/shipsignal-service';

const resolver = new Resolver();

const ModePayloadSchema = z.object({
  mode: DataModeSchema.optional(),
});

const WorkItemPayloadSchema = z.object({
  workItemId: z.string().min(1),
  mode: DataModeSchema.optional(),
});

resolver.define('getAssignedWorkItems', async ({ payload, context }) => {
  const parsed = ModePayloadSchema.parse(payload ?? {});
  const adapter = shipSignalService.createAdapter({
    mode: parsed.mode ?? 'live',
    accountId: context.accountId,
    cloudId: context.cloudId,
    siteUrl: context.siteUrl,
  });
  return adapter.getAssignedWorkItems();
});

resolver.define('getWorkItemContext', async ({ payload, context }) => {
  const parsed = WorkItemPayloadSchema.parse(payload);
  const adapter = shipSignalService.createAdapter({
    mode: parsed.mode ?? 'live',
    accountId: context.accountId,
    cloudId: context.cloudId,
    siteUrl: context.siteUrl,
  });
  return adapter.getWorkItemContext(parsed.workItemId);
});

resolver.define('getRecentWorkContext', async ({ payload, context }) => {
  const parsed = ModePayloadSchema.parse(payload ?? {});
  const adapter = shipSignalService.createAdapter({
    mode: parsed.mode ?? 'live',
    accountId: context.accountId,
    cloudId: context.cloudId,
    siteUrl: context.siteUrl,
  });
  return adapter.getRecentWorkContext();
});

resolver.define('buildHandoffBrief', async ({ payload, context }) => {
  const parsed = WorkItemPayloadSchema.parse(payload);
  const adapter = shipSignalService.createAdapter({
    mode: parsed.mode ?? 'live',
    accountId: context.accountId,
    cloudId: context.cloudId,
    siteUrl: context.siteUrl,
  });
  return adapter.buildHandoffBrief(parsed.workItemId);
});

resolver.define('getStageStatus', ({ context }) => ({
  stage: 0,
  runtime: 'forge-nodejs24',
  hasCloudContext: Boolean(context.cloudId),
  hasUserContext: Boolean(context.accountId),
  liveGraphIntegrated: false,
}));

export const handler = resolver.getDefinitions();
