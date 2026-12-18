import { z } from 'zod';
import { ApiErrorSchema, DataModeSchema, GraphQueryTraceSchema } from './common';
import { EvidenceReferenceSchema } from './evidence';
import { AssignedWorkItemSchema, RecentWorkContextSchema } from './work';

export const BriefStatusClassificationSchema = z.enum([
  'ready',
  'in_progress',
  'blocked',
  'insufficient_evidence',
]);
export type BriefStatusClassification = z.infer<typeof BriefStatusClassificationSchema>;

export const BriefFindingSchema = z.object({
  id: z.string().min(1),
  category: z.enum(['context', 'dependency', 'artifact', 'uncertainty']),
  statement: z.string().min(1),
  evidence: z.array(EvidenceReferenceSchema).min(1),
});
export type BriefFinding = z.infer<typeof BriefFindingSchema>;

export const RecommendedNextActionSchema = z.object({
  action: z.string().min(1),
  rationale: z.string().min(1),
  evidence: z.array(EvidenceReferenceSchema).min(1),
});
export type RecommendedNextAction = z.infer<typeof RecommendedNextActionSchema>;

export const BriefUncertaintySchema = z.object({
  hasUncertainty: z.boolean(),
  missingContext: z.array(z.string()),
  note: z.string().min(1).optional(),
});
export type BriefUncertainty = z.infer<typeof BriefUncertaintySchema>;

export const HandoffBriefSchema = z.object({
  selectedIssue: AssignedWorkItemSchema,
  statusClassification: BriefStatusClassificationSchema,
  factualFindings: z.array(BriefFindingSchema),
  recommendedNextAction: RecommendedNextActionSchema,
  uncertainty: BriefUncertaintySchema,
  generatedAt: z.string().min(1),
  mode: DataModeSchema,
  traces: z.array(GraphQueryTraceSchema),
  synthetic: z.boolean().optional(),
});
export type HandoffBrief = z.infer<typeof HandoffBriefSchema>;

export const AssignedWorkItemsResponseSchema = z.object({
  mode: DataModeSchema,
  items: z.array(AssignedWorkItemSchema),
  traces: z.array(GraphQueryTraceSchema),
  uncertaintyNotes: z.array(z.string()).optional(),
  error: ApiErrorSchema.optional(),
});
export type AssignedWorkItemsResponse = z.infer<typeof AssignedWorkItemsResponseSchema>;

export const RecentWorkContextResponseSchema = z.object({
  mode: DataModeSchema,
  items: z.array(RecentWorkContextSchema),
  traces: z.array(GraphQueryTraceSchema),
  error: ApiErrorSchema.optional(),
});
export type RecentWorkContextResponse = z.infer<typeof RecentWorkContextResponseSchema>;
