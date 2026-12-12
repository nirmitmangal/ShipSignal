import { z } from 'zod';

export const DataModeSchema = z.enum(['mock', 'live', 'replay']);
export type DataMode = z.infer<typeof DataModeSchema>;

export const ScopeDomainSchema = z.enum([
  'jira',
  'teamwork_graph_issue',
  'teamwork_graph_pr',
  'teamwork_graph_commit',
  'teamwork_graph_deployment',
  'confluence',
  'user_team',
]);
export type ScopeDomain = z.infer<typeof ScopeDomainSchema>;

export const ScopeAvailabilityStatusSchema = z.enum([
  'available',
  'empty_or_ungranted',
  'preview_unavailable',
  'mocked',
  'replayed',
]);
export type ScopeAvailabilityStatus = z.infer<typeof ScopeAvailabilityStatusSchema>;

export const ScopeStatusSchema = z.object({
  scope: z.string().min(1),
  domain: ScopeDomainSchema,
  status: ScopeAvailabilityStatusSchema,
  note: z.string().min(1),
});
export type ScopeStatus = z.infer<typeof ScopeStatusSchema>;

export const EvidenceSourceTypeSchema = z.enum([
  'teamwork_graph',
  'jira_read_api',
  'mock_fixture',
  'replay_capture',
]);
export type EvidenceSourceType = z.infer<typeof EvidenceSourceTypeSchema>;

export const EvidenceIdSchema = z.string().regex(/^EV-\d{2,}$/, 'Evidence ID must match EV-XX');

export const EvidenceRefSchema = z.object({
  id: EvidenceIdSchema,
  sourceType: EvidenceSourceTypeSchema,
  sourceLabel: z.string().min(1),
  queryOrEndpoint: z.string().min(1),
  ariOrKey: z.string().min(1),
  title: z.string().min(1),
  excerpt: z.string().min(1),
  capturedAt: z.string().min(1),
  webUrl: z.string().nullable(),
  scopeRequired: z.string().min(1),
  verified: z.boolean(),
});
export type EvidenceRef = z.infer<typeof EvidenceRefSchema>;

export const WorkItemStatusCategorySchema = z.enum(['todo', 'in_progress', 'blocked', 'done']);
export type WorkItemStatusCategory = z.infer<typeof WorkItemStatusCategorySchema>;

export const WorkItemNodeSchema = z.object({
  id: z.string().min(1),
  key: z.string().min(1),
  summary: z.string().min(1),
  issueType: z.string().min(1),
  status: z.string().min(1),
  statusCategory: WorkItemStatusCategorySchema,
  priority: z.string().min(1),
  assignee: z.string().min(1),
  teamName: z.string().nullable(),
  updatedAt: z.string().min(1),
  webUrl: z.string().nullable(),
  parentId: z.string().nullable(),
  parentKey: z.string().nullable(),
  role: z.enum(['target', 'parent', 'blocker', 'downstream']),
  evidenceIds: z.array(EvidenceIdSchema).min(1),
});
export type WorkItemNode = z.infer<typeof WorkItemNodeSchema>;

export const DevArtifactKindSchema = z.enum([
  'pull_request',
  'commit',
  'deployment',
  'confluence_page',
]);
export type DevArtifactKind = z.infer<typeof DevArtifactKindSchema>;

export const ArtifactStateToneSchema = z.enum(['ready', 'caution', 'blocked', 'info']);
export type ArtifactStateTone = z.infer<typeof ArtifactStateToneSchema>;

export const DevArtifactNodeSchema = z.object({
  id: z.string().min(1),
  kind: DevArtifactKindSchema,
  title: z.string().min(1),
  subtitle: z.string().min(1),
  state: z.string().min(1),
  stateTone: ArtifactStateToneSchema,
  author: z.string().min(1),
  updatedAt: z.string().min(1),
  webUrl: z.string().nullable(),
  evidenceIds: z.array(EvidenceIdSchema).min(1),
});
export type DevArtifactNode = z.infer<typeof DevArtifactNodeSchema>;

export const EdgeRelationSchema = z.enum([
  'BLOCKED_BY',
  'BLOCKS',
  'PARENT_OF',
  'IMPLEMENTS',
  'COMMITTED_TO',
  'DEPLOYED_BY',
  'DOCUMENTS',
]);
export type EdgeRelation = z.infer<typeof EdgeRelationSchema>;

export const DependencyEdgeSchema = z.object({
  id: z.string().min(1),
  sourceId: z.string().min(1),
  targetId: z.string().min(1),
  relation: EdgeRelationSchema,
  label: z.string().min(1),
  evidenceIds: z.array(EvidenceIdSchema).min(1),
});
export type DependencyEdge = z.infer<typeof DependencyEdgeSchema>;

export const BriefSectionSchema = z.enum([
  'context',
  'blockers',
  'code_delivery',
  'knowledge',
  'next_action',
]);
export type BriefSection = z.infer<typeof BriefSectionSchema>;

export const BriefClaimSchema = z.object({
  id: z.string().min(1),
  section: BriefSectionSchema,
  statement: z.string().min(1),
  severity: z.enum(['critical', 'attention', 'info', 'ready']),
  evidenceIds: z.array(EvidenceIdSchema).min(1),
  relatedNodeIds: z.array(z.string()),
});
export type BriefClaim = z.infer<typeof BriefClaimSchema>;

export const RecommendedNextActionSchema = z.object({
  action: z.string().min(1),
  rationale: z.string().min(1),
  ownerHint: z.string().min(1),
  evidenceIds: z.array(EvidenceIdSchema).min(1),
});
export type RecommendedNextAction = z.infer<typeof RecommendedNextActionSchema>;

export const HandoffBriefSchema = z.object({
  workItemKey: z.string().min(1),
  workItemId: z.string().min(1),
  generatedAt: z.string().min(1),
  dataMode: DataModeSchema,
  headline: z.string().min(1),
  claims: z.array(BriefClaimSchema),
  recommendedNextAction: RecommendedNextActionSchema,
  markdown: z.string().min(1),
  unverifiedClaimGuardCount: z.number().int().nonnegative(),
  scopeDiagnostics: z.array(ScopeStatusSchema),
});
export type HandoffBrief = z.infer<typeof HandoffBriefSchema>;

export const WorkItemMapSnapshotSchema = z.object({
  dataMode: DataModeSchema,
  generatedAt: z.string().min(1),
  targetKey: z.string().min(1),
  activeUserLabel: z.string().min(1),
  workItems: z.array(WorkItemNodeSchema),
  artifacts: z.array(DevArtifactNodeSchema),
  edges: z.array(DependencyEdgeSchema),
  evidenceIndex: z.array(EvidenceRefSchema),
  brief: HandoffBriefSchema,
  scopeDiagnostics: z.array(ScopeStatusSchema),
  diagnosticsNotice: z.string().nullable(),
});
export type WorkItemMapSnapshot = z.infer<typeof WorkItemMapSnapshotSchema>;

export const AssignedWorkItemSummarySchema = z.object({
  id: z.string().min(1),
  key: z.string().min(1),
  summary: z.string().min(1),
  issueType: z.string().min(1),
  status: z.string().min(1),
  statusCategory: WorkItemStatusCategorySchema,
  priority: z.string().min(1),
  parentKey: z.string().nullable(),
  parentSummary: z.string().nullable(),
  blockerCount: z.number().int().nonnegative(),
  prCount: z.number().int().nonnegative(),
  docCount: z.number().int().nonnegative(),
  updatedAt: z.string().min(1),
  evidenceId: EvidenceIdSchema,
});
export type AssignedWorkItemSummary = z.infer<typeof AssignedWorkItemSummarySchema>;

export const AssignedWorkListResponseSchema = z.object({
  dataMode: DataModeSchema,
  activeUserLabel: z.string().min(1),
  items: z.array(AssignedWorkItemSummarySchema),
  scopeDiagnostics: z.array(ScopeStatusSchema),
  diagnosticsNotice: z.string().nullable(),
});
export type AssignedWorkListResponse = z.infer<typeof AssignedWorkListResponseSchema>;

export const RovoActionInputSchema = z.object({
  issueKeyOrId: z.string().min(1).optional(),
  dataMode: DataModeSchema.optional(),
});
export type RovoActionInput = z.infer<typeof RovoActionInputSchema>;
