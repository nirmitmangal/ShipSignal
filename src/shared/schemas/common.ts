import { z } from 'zod';

export const DataModeSchema = z.enum(['mock', 'live', 'replay']);
export type DataMode = z.infer<typeof DataModeSchema>;

export const ErrorCodeSchema = z.enum([
  'FORGE_BRIDGE_UNAVAILABLE',
  'PERMISSION_DENIED',
  'IDENTITY_ARI_UNAVAILABLE',
  'RATE_LIMITED',
  'GRAPHQL_VALIDATION_ERROR',
  'TEMPORARY_GRAPH_FAILURE',
  'NOT_FOUND',
  'INVALID_INPUT',
  'NOT_IMPLEMENTED_STAGE_0',
  'INTERNAL_ERROR',
]);
export type ErrorCode = z.infer<typeof ErrorCodeSchema>;

export const ApiErrorSchema = z.object({
  code: ErrorCodeSchema,
  message: z.string().min(1),
  retryable: z.boolean(),
  requestId: z.string().min(1),
});
export type ApiError = z.infer<typeof ApiErrorSchema>;

export const GraphQueryOutcomeSchema = z.enum([
  'success',
  'partial',
  'empty',
  'permission_denied',
  'temporary_failure',
  'not_implemented',
]);
export type GraphQueryOutcome = z.infer<typeof GraphQueryOutcomeSchema>;

export const GraphQueryTraceSchema = z.object({
  queryName: z.string().min(1),
  mode: DataModeSchema,
  durationMs: z.number().nonnegative(),
  resultCount: z.number().int().nonnegative(),
  outcome: GraphQueryOutcomeSchema,
  errorCode: ErrorCodeSchema.optional(),
});
export type GraphQueryTrace = z.infer<typeof GraphQueryTraceSchema>;

export const AdapterContextSchema = z.object({
  mode: DataModeSchema,
  accountId: z.string().min(1).optional(),
  cloudId: z.string().min(1).optional(),
  siteUrl: z.string().min(1).optional(),
  requestId: z.string().min(1).optional(),
});
export type AdapterContext = z.infer<typeof AdapterContextSchema>;
