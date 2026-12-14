import { z } from 'zod';
import { GraphQueryTraceSchema } from './common';
import { EvidenceReferenceSchema } from './evidence';

export const UserSummarySchema = z.object({
  accountId: z.string().min(1).optional(),
  displayName: z.string().min(1),
});
export type UserSummary = z.infer<typeof UserSummarySchema>;

export const AssignedWorkItemSchema = z.object({
  id: z.string().min(1).nullable().optional(),
  key: z.string().min(1).nullable().optional(),
  summary: z.string().min(1),
  status: z.string().min(1).nullable().optional(),
  priority: z.string().min(1).nullable().optional(),
  assignee: UserSummarySchema.nullable().optional(),
  updatedAt: z.string().min(1).nullable().optional(),
  dueDate: z.string().min(1).nullable().optional(),
  projectKey: z.string().min(1).nullable().optional(),
  projectName: z.string().min(1).nullable().optional(),
  synthetic: z.boolean().optional(),
  source: EvidenceReferenceSchema,
});
export type AssignedWorkItem = z.infer<typeof AssignedWorkItemSchema>;

/**
 * Relationship kind semantics (strictly separated):
 * - Hierarchy: `PARENT` (fromId = parent -> toId = child), `CHILD` (fromId = parent -> toId = child)
 * - Dependency: `BLOCKED_BY` (fromId = blocked -> toId = blocker), `BLOCKS` (fromId = blocker -> toId = blocked)
 * Hierarchy relationships must never be treated as blocking dependencies by default.
 */
export const RelationshipKindSchema = z.enum(['PARENT', 'BLOCKED_BY', 'BLOCKS', 'CHILD']);
export type RelationshipKind = z.infer<typeof RelationshipKindSchema>;

export const WorkItemRelationshipSchema = z.object({
  fromId: z.string().min(1),
  toId: z.string().min(1),
  kind: RelationshipKindSchema,
  evidence: EvidenceReferenceSchema,
});
export type WorkItemRelationship = z.infer<typeof WorkItemRelationshipSchema>;

export const DevelopmentArtifactTypeSchema = z.enum([
  'pull_request',
  'commit',
  'repository',
  'deployment',
  'branch',
]);
export type DevelopmentArtifactType = z.infer<typeof DevelopmentArtifactTypeSchema>;

export const DevelopmentArtifactSchema = z.object({
  id: z.string().min(1),
  type: DevelopmentArtifactTypeSchema,
  title: z.string().min(1),
  url: z.string().url().optional(),
  repository: z
    .object({
      name: z.string().min(1),
      url: z.string().url().optional(),
      provider: z.string().min(1).optional(),
    })
    .optional(),
  state: z.string().min(1).optional(),
  updatedAt: z.string().min(1).nullable().optional(),
  synthetic: z.boolean().optional(),
  source: EvidenceReferenceSchema,
});
export type DevelopmentArtifact = z.infer<typeof DevelopmentArtifactSchema>;

export const RecentWorkContextSchema = z.object({
  objectId: z.string().min(1),
  title: z.string().min(1),
  objectType: z.string().min(1),
  activityAt: z.string().min(1).optional(),
  note: z.string().min(1).optional(),
  synthetic: z.boolean().optional(),
  evidence: EvidenceReferenceSchema,
});
export type RecentWorkContext = z.infer<typeof RecentWorkContextSchema>;

export const WorkItemContextSchema = z.object({
  workItem: AssignedWorkItemSchema,
  relatedItems: z.array(AssignedWorkItemSchema),
  relationships: z.array(WorkItemRelationshipSchema),
  artifacts: z.array(DevelopmentArtifactSchema),
  traces: z.array(GraphQueryTraceSchema),
  uncertaintyNotes: z.array(z.string()),
  synthetic: z.boolean().optional(),
});
export type WorkItemContext = z.infer<typeof WorkItemContextSchema>;
