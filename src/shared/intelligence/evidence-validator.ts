import {
  EvidenceReference,
  EvidenceReferenceSchema,
  EvidenceSourceType,
  WorkItemContext,
} from '../schemas';
import type { EvidenceRegistry, EvidenceValidationResult, ProvenanceSummary } from './types';

/**
 * Computes a stable, unambiguous composite identity from sourceType + sourceId.
 * Prevents collisions when distinct sources (e.g., teamwork_graph vs jira_read_api)
 * report the same raw sourceId.
 */
export function makeEvidenceId(ref: Pick<EvidenceReference, 'sourceType' | 'sourceId'>): string {
  return `${ref.sourceType}::${ref.sourceId.trim()}`;
}

export function createEvidenceRegistry(initialRefs: EvidenceReference[] = []): EvidenceRegistry {
  const registry: EvidenceRegistry = {
    byId: {},
    order: [],
  };
  for (const ref of initialRefs) {
    registerEvidence(registry, ref);
  }
  return registry;
}

export function registerEvidence(
  registry: EvidenceRegistry,
  ref: EvidenceReference,
): string | null {
  const parsed = EvidenceReferenceSchema.safeParse(ref);
  if (!parsed.success) {
    return null;
  }
  const normalized = parsed.data;
  const id = makeEvidenceId(normalized);
  if (!Object.hasOwn(registry.byId, id)) {
    registry.byId[id] = { id, reference: normalized };
    registry.order.push(id);
  }
  return id;
}

export function registerContextEvidence(
  context: WorkItemContext,
  registry: EvidenceRegistry = createEvidenceRegistry(),
): EvidenceRegistry {
  registerEvidence(registry, context.workItem.source);
  for (const item of context.relatedItems) {
    registerEvidence(registry, item.source);
  }
  for (const rel of context.relationships) {
    registerEvidence(registry, rel.evidence);
  }
  for (const artifact of context.artifacts) {
    registerEvidence(registry, artifact.source);
  }
  return registry;
}

export function validateEvidenceIds(
  ids: string[],
  registry: EvidenceRegistry,
): EvidenceValidationResult {
  const missingIds: string[] = [];
  const malformedIds: string[] = [];
  const resolved: EvidenceRegistry['byId'][string][] = [];
  const seen = new Set<string>();

  for (const id of ids) {
    if (!id || seen.has(id)) continue;
    seen.add(id);
    const entry = registry.byId[id];
    if (!entry) {
      missingIds.push(id);
      continue;
    }
    const parsed = EvidenceReferenceSchema.safeParse(entry.reference);
    if (!parsed.success) {
      malformedIds.push(id);
      continue;
    }
    resolved.push(entry);
  }

  return {
    valid: missingIds.length === 0 && malformedIds.length === 0,
    missingIds,
    malformedIds,
    resolved,
  };
}

export function filterValidEvidenceIds(ids: string[], registry: EvidenceRegistry): string[] {
  const result: string[] = [];
  const seen = new Set<string>();
  for (const id of ids) {
    if (!id || seen.has(id)) continue;
    const entry = registry.byId[id];
    if (!entry) continue;
    if (!EvidenceReferenceSchema.safeParse(entry.reference).success) continue;
    seen.add(id);
    result.push(id);
  }
  return result;
}

export function deriveProvenanceSummary(
  ids: string[],
  registry: EvidenceRegistry,
): ProvenanceSummary {
  const originsSet = new Set<EvidenceSourceType>();
  let synthetic = false;
  let replay = false;
  let live = false;

  for (const id of ids) {
    const entry = registry.byId[id];
    if (!entry) continue;
    const ref = entry.reference;
    originsSet.add(ref.sourceType);
    if (ref.sourceType === 'synthetic_mock' || ref.synthetic === true) {
      synthetic = true;
    }
    if (ref.sourceType === 'recorded_replay') {
      replay = true;
    }
    if (ref.sourceType === 'teamwork_graph' || ref.sourceType === 'jira_read_api') {
      live = true;
    }
  }

  const origins = Array.from(originsSet).sort();
  const modeBuckets = [synthetic, replay, live].filter(Boolean).length;

  return {
    origins,
    synthetic,
    replay,
    live,
    mixed: modeBuckets > 1,
  };
}
