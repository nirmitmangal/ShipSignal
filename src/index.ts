import Resolver from '@forge/resolver';
import { z } from 'zod';
import { getMockAssignedWorkList, getMockWorkItemMap } from './data/mock/fixtures';
import { REPLAY_TWG_BUNDLE } from './data/replay/fixtures';
import { fetchLiveAssignedWorkItems, fetchLiveWorkItemMap } from './forge-live-adapter';
import { DataModeSchema } from './shared/schemas';
import { normalizeAssignedWorkList, normalizeWorkItemMapSnapshot } from './shared/twg-normalizer';

const resolver = new Resolver();

const AssignedInputSchema = z.object({
  dataMode: DataModeSchema.optional(),
});

const MapInputSchema = z.object({
  issueKeyOrId: z.string().min(1),
  dataMode: DataModeSchema.optional(),
});

resolver.define('getAssignedWorkItems', async ({ payload, context }) => {
  const parsed = AssignedInputSchema.parse(payload ?? {});
  const mode = parsed.dataMode ?? 'live';

  if (mode === 'mock') {
    return getMockAssignedWorkList();
  }
  if (mode === 'replay') {
    return normalizeAssignedWorkList(REPLAY_TWG_BUNDLE, 'replay');
  }

  return fetchLiveAssignedWorkItems({
    accountId: context.accountId,
    cloudId: context.cloudId,
    siteUrl: context.siteUrl,
  });
});

resolver.define('getWorkItemMap', async ({ payload, context }) => {
  const parsed = MapInputSchema.parse(payload);
  const mode = parsed.dataMode ?? 'live';

  if (mode === 'mock') {
    return getMockWorkItemMap(parsed.issueKeyOrId);
  }
  if (mode === 'replay') {
    return normalizeWorkItemMapSnapshot(REPLAY_TWG_BUNDLE, parsed.issueKeyOrId, 'replay');
  }

  return fetchLiveWorkItemMap(parsed.issueKeyOrId, {
    accountId: context.accountId,
    cloudId: context.cloudId,
    siteUrl: context.siteUrl,
  });
});

resolver.define('getRuntimeHealth', ({ context }) => {
  return {
    runtime: 'forge-nodejs24',
    hasCloudContext: Boolean(context.cloudId),
    hasUserContext: Boolean(context.accountId),
    supportedModes: ['mock', 'live', 'replay'],
  };
});

export const handler = resolver.getDefinitions();
