import { z } from 'zod';

export const EvidenceSourceTypeSchema = z.enum([
  'teamwork_graph',
  'jira_read_api',
  'synthetic_mock',
  'recorded_replay',
]);
export type EvidenceSourceType = z.infer<typeof EvidenceSourceTypeSchema>;

export const EvidenceReferenceSchema = z.object({
  sourceType: EvidenceSourceTypeSchema,
  sourceId: z.string().min(1),
  displayTitle: z.string().min(1),
  sourceUrl: z.string().url().optional(),
  relationshipType: z.string().min(1).optional(),
  capturedAt: z.string().min(1).optional(),
  synthetic: z.boolean().optional(),
});
export type EvidenceReference = z.infer<typeof EvidenceReferenceSchema>;
