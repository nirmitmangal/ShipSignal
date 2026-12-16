import { z } from 'zod';
import {
  buildDependencyGraph,
  buildRecoveryPlan,
  ConfidenceAssessment,
  createEvidenceRegistry,
  evaluateWorkItemRisk,
  EvidenceRegistry,
  ProvenanceSummary,
  simulateBlockerDelay,
  traverseDependencies,
} from '../../shared/intelligence';
import {
  ApiErrorSchema,
  DataModeSchema,
  EvidenceReference,
  EvidenceReferenceSchema,
} from '../../shared/schemas';
import { shipSignalService } from '../services/shipsignal-service';

const DETERMINISTIC_NON_LIVE_REFERENCE_ISO = '2026-12-14T12:00:00Z';

export const AnalyzeWorkRiskInputSchema = z.object({
  workItemId: z.string().min(1),
  mode: DataModeSchema.optional(),
  referenceNowIso: z.string().min(1).optional(),
  staleBlockerThresholdDays: z.number().int().min(1).max(90).optional(),
});

export const AnalyzeBlastRadiusInputSchema = z.object({
  workItemId: z.string().min(1),
  maxDepth: z.number().int().min(1).max(10).optional(),
  maxNodes: z.number().int().min(1).max(100).optional(),
  mode: DataModeSchema.optional(),
});

export const SimulateBlockerDelayInputSchema = z.object({
  blockerId: z.string().min(1),
  delayDays: z.number().int().min(0).max(60),
  assumeSerialPropagation: z.boolean().optional(),
  referenceNowIso: z.string().min(1).optional(),
  mode: DataModeSchema.optional(),
});

export const GetRecoveryPlanInputSchema = z.object({
  workItemId: z.string().min(1),
  mode: DataModeSchema.optional(),
  referenceNowIso: z.string().min(1).optional(),
});

const BaseActionInputSchema = z.object({
  workItemId: z.string().min(1).optional(),
  blockerId: z.string().min(1).optional(),
  mode: DataModeSchema.optional(),
});

const ConfidenceOutputSchema = z.object({
  level: z.enum(['high', 'medium', 'low', 'unavailable']),
  coverageStatus: z.enum(['complete', 'partial', 'permission_denied', 'failed', 'unscanned']),
  reasons: z.array(z.string()),
  degradedBy: z.array(z.string()),
});

const ProvenanceOutputSchema = z.object({
  origins: z.array(z.string()),
  synthetic: z.boolean(),
  replay: z.boolean(),
  live: z.boolean(),
  mixed: z.boolean(),
});

export const AnalyzeWorkRiskOutputSchema = z.object({
  action: z.literal('analyze-work-risk'),
  readOnly: z.literal(true),
  workItemId: z.string().min(1),
  mode: DataModeSchema,
  overallSeverity: z.enum(['critical', 'high', 'medium', 'low', 'unknown']),
  coverageStatus: z.enum(['complete', 'partial', 'permission_denied', 'failed', 'unscanned']),
  triggeredSignals: z.array(
    z.object({
      ruleId: z.string().min(1),
      title: z.string().min(1),
      severity: z.enum(['critical', 'high', 'medium', 'low', 'unknown']),
      availability: z.enum(['available', 'partial', 'unavailable']),
      explanation: z.string().min(1),
      detectionRule: z.string().min(1),
      affectedItemIds: z.array(z.string()),
      evidence: z.array(EvidenceReferenceSchema),
    }),
  ),
  confidence: ConfidenceOutputSchema,
  supportingEvidence: z.array(EvidenceReferenceSchema),
  missingContext: z.array(z.string()),
  provenance: ProvenanceOutputSchema,
});

export const AnalyzeBlastRadiusOutputSchema = z.object({
  action: z.literal('analyze-dependency-blast-radius'),
  readOnly: z.literal(true),
  workItemId: z.string().min(1),
  mode: DataModeSchema,
  upstreamBlockers: z.array(
    z.object({
      itemId: z.string().min(1),
      key: z.string().nullable(),
      summary: z.string().min(1),
      hop: z.number().int().positive(),
      path: z.array(z.string()),
    }),
  ),
  downstreamAffected: z.array(
    z.object({
      itemId: z.string().min(1),
      key: z.string().nullable(),
      summary: z.string().min(1),
      hop: z.number().int().positive(),
      path: z.array(z.string()),
    }),
  ),
  sharedBlockers: z.array(
    z.object({
      blockerId: z.string().min(1),
      key: z.string().nullable(),
      downstreamCount: z.number().int().nonnegative(),
      downstreamItemIds: z.array(z.string()),
    }),
  ),
  hierarchyContext: z.object({
    parentIds: z.array(z.string()),
    childIds: z.array(z.string()),
  }),
  dependencyPaths: z.array(
    z.object({
      nodes: z.array(z.string()),
      evidenceIds: z.array(z.string()),
    }),
  ),
  cycles: z.array(
    z.object({
      fromId: z.string(),
      toId: z.string(),
      path: z.array(z.string()),
    }),
  ),
  truncated: z.boolean(),
  truncationReasons: z.array(z.string()),
  evidence: z.array(EvidenceReferenceSchema),
  confidence: ConfidenceOutputSchema,
  provenance: ProvenanceOutputSchema,
});

export const SimulateBlockerDelayOutputSchema = z.object({
  action: z.literal('simulate-blocker-delay'),
  readOnly: z.literal(true),
  valid: z.boolean(),
  status: z.enum(['simulated', 'invalid_input', 'blocker_not_found', 'no_downstream_dependencies']),
  blockerId: z.string().min(1),
  mode: DataModeSchema,
  delayDays: z.number().int().min(0).max(60),
  assumeSerialPropagation: z.boolean(),
  projectedReleaseDate: z.null(),
  hypotheticalExposureCount: z.number().int().nonnegative(),
  maxHopDepth: z.number().int().nonnegative(),
  affectedWork: z.array(
    z.object({
      itemId: z.string().min(1),
      key: z.string().nullable(),
      summary: z.string().min(1),
      hopDepth: z.number().int().positive(),
      path: z.array(z.string()),
    }),
  ),
  dependencyPaths: z.array(
    z.object({
      nodes: z.array(z.string()),
      evidenceIds: z.array(z.string()),
    }),
  ),
  assumptions: z.array(z.string()),
  limitations: z.array(z.string()),
  evidence: z.array(EvidenceReferenceSchema),
  confidence: ConfidenceOutputSchema,
  provenance: ProvenanceOutputSchema,
});

export const GetRecoveryPlanOutputSchema = z.object({
  action: z.literal('get-recovery-plan'),
  readOnly: z.literal(true),
  workItemId: z.string().min(1),
  mode: DataModeSchema,
  actions: z.array(
    z.object({
      id: z.string().min(1),
      rank: z.number().int().positive(),
      priority: z.enum(['P0', 'P1', 'P2']),
      category: z.enum([
        'RESOLVE_CENTRAL_BLOCKER',
        'REVIEW_BLOCKING_PR',
        'REASSIGN_UNOWNED_BLOCKER',
        'REQUEST_MISSING_DECISION',
        'RECHECK_DOWNSTREAM_WORK',
      ]),
      action: z.string().min(1),
      reason: z.string().min(1),
      affectedItemIds: z.array(z.string()),
      evidence: z.array(EvidenceReferenceSchema),
      assumptions: z.array(z.string()),
    }),
  ),
  evidence: z.array(EvidenceReferenceSchema),
  confidence: ConfidenceOutputSchema,
  provenance: ProvenanceOutputSchema,
});

export interface RovoActionEvent {
  actionKey?: string;
  key?: string;
  payload?: Record<string, unknown>;
  workItemId?: string;
  blockerId?: string;
  delayDays?: number;
  assumeSerialPropagation?: boolean;
  maxDepth?: number;
  maxNodes?: number;
  referenceNowIso?: string;
  staleBlockerThresholdDays?: number;
  mode?: string;
  context?: {
    accountId?: string;
    cloudId?: string;
    siteUrl?: string;
    moduleKey?: string;
  };
}

function resolveEvidenceReferences(ids: string[], registry: EvidenceRegistry): EvidenceReference[] {
  const seen = new Set<string>();
  const refs: EvidenceReference[] = [];
  for (const id of ids) {
    if (seen.has(id)) continue;
    const entry = registry.byId[id];
    if (!entry) continue;
    seen.add(id);
    refs.push(entry.reference);
  }
  return refs;
}

function defaultReferenceIso(mode: 'mock' | 'live' | 'replay', override?: string): string {
  if (override) return override;
  return mode === 'live' ? new Date().toISOString() : DETERMINISTIC_NON_LIVE_REFERENCE_ISO;
}

function toSafeApiError(error: unknown, requestId: string) {
  if (
    error &&
    typeof error === 'object' &&
    'code' in error &&
    'message' in error &&
    typeof (error as { code: unknown }).code === 'string' &&
    typeof (error as { message: unknown }).message === 'string'
  ) {
    const parsed = ApiErrorSchema.safeParse({
      code: (error as { code: string }).code,
      message: (error as { message: string }).message,
      retryable: Boolean((error as { retryable?: unknown }).retryable),
      requestId,
    });
    if (parsed.success) return parsed.data;
  }

  return ApiErrorSchema.parse({
    code: 'INTERNAL_ERROR',
    message: error instanceof Error ? error.message : 'Unable to execute read-only Rovo action.',
    retryable: false,
    requestId,
  });
}

function extractRawPayload(event: RovoActionEvent): Record<string, unknown> {
  if (event.payload && typeof event.payload === 'object') {
    return event.payload;
  }
  const raw: Record<string, unknown> = {};
  if (event.workItemId !== undefined) raw.workItemId = event.workItemId;
  if (event.blockerId !== undefined) raw.blockerId = event.blockerId;
  if (event.delayDays !== undefined) raw.delayDays = event.delayDays;
  if (event.assumeSerialPropagation !== undefined) {
    raw.assumeSerialPropagation = event.assumeSerialPropagation;
  }
  if (event.maxDepth !== undefined) raw.maxDepth = event.maxDepth;
  if (event.maxNodes !== undefined) raw.maxNodes = event.maxNodes;
  if (event.referenceNowIso !== undefined) raw.referenceNowIso = event.referenceNowIso;
  if (event.staleBlockerThresholdDays !== undefined) {
    raw.staleBlockerThresholdDays = event.staleBlockerThresholdDays;
  }
  if (event.mode !== undefined) raw.mode = event.mode;
  return raw;
}

function formatConfidence(c: ConfidenceAssessment) {
  return {
    level: c.level,
    coverageStatus: c.coverageStatus,
    reasons: c.reasons,
    degradedBy: c.degradedBy,
  };
}

function formatProvenance(p: ProvenanceSummary) {
  return {
    origins: p.origins,
    synthetic: p.synthetic,
    replay: p.replay,
    live: p.live,
    mixed: p.mixed,
  };
}

/**
 * Shared read-only Rovo Action & MCP handler delegating directly to
 * ShipSignalService and Stage 3B deterministic intelligence engines.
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

  const rawPayload = extractRawPayload(event);
  const baseParsed = BaseActionInputSchema.safeParse({
    workItemId: rawPayload.workItemId,
    blockerId: rawPayload.blockerId,
    mode: rawPayload.mode,
  });

  if (!baseParsed.success) {
    return ApiErrorSchema.parse({
      code: 'INVALID_INPUT',
      message: 'Malformed Rovo action parameters.',
      retryable: false,
      requestId: 'rovo-action-invalid',
    });
  }

  const mode = baseParsed.data.mode ?? (ctx.cloudId ? 'live' : 'mock');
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
    (baseParsed.data.workItemId ? 'build-handoff-brief' : 'get-assigned-work-items');

  try {
    if (actionKey === 'get-assigned-work-items') {
      return await adapter.getAssignedWorkItems();
    }
    if (actionKey === 'get-recent-work-context') {
      return await adapter.getRecentWorkContext();
    }

    if (actionKey === 'analyze-work-risk') {
      const parsed = AnalyzeWorkRiskInputSchema.safeParse(rawPayload);
      if (!parsed.success) {
        return ApiErrorSchema.parse({
          code: 'INVALID_INPUT',
          message: 'workItemId is required for analyze-work-risk.',
          retryable: false,
          requestId: 'rovo-analyze-risk-invalid',
        });
      }
      const context = await adapter.getWorkItemContext(parsed.data.workItemId);
      const registry = createEvidenceRegistry();
      const graph = buildDependencyGraph([context], registry);
      const assessment = evaluateWorkItemRisk({
        context,
        graph,
        registry,
        config: {
          referenceNowIso: defaultReferenceIso(mode, parsed.data.referenceNowIso),
          staleBlockerThresholdDays: parsed.data.staleBlockerThresholdDays,
        },
      });

      return AnalyzeWorkRiskOutputSchema.parse({
        action: 'analyze-work-risk',
        readOnly: true,
        workItemId: parsed.data.workItemId,
        mode,
        overallSeverity: assessment.overallSeverity,
        coverageStatus: assessment.coverageStatus,
        triggeredSignals: assessment.signals.map((s) => ({
          ruleId: s.ruleId,
          title: s.title,
          severity: s.severity,
          availability: s.availability,
          explanation: s.explanation,
          detectionRule: s.detectionRule,
          affectedItemIds: s.affectedItemIds,
          evidence: resolveEvidenceReferences(s.evidenceIds, registry),
        })),
        confidence: formatConfidence(assessment.confidence),
        supportingEvidence: resolveEvidenceReferences(assessment.evidenceIds, registry),
        missingContext: assessment.uncertaintyNotes,
        provenance: formatProvenance(assessment.provenance),
      });
    }

    if (actionKey === 'analyze-dependency-blast-radius') {
      const parsed = AnalyzeBlastRadiusInputSchema.safeParse(rawPayload);
      if (!parsed.success) {
        return ApiErrorSchema.parse({
          code: 'INVALID_INPUT',
          message:
            'workItemId (and optional positive maxDepth/maxNodes) is required for analyze-dependency-blast-radius.',
          retryable: false,
          requestId: 'rovo-blast-radius-invalid',
        });
      }
      const context = await adapter.getWorkItemContext(parsed.data.workItemId);
      const registry = createEvidenceRegistry();
      const graph = buildDependencyGraph([context], registry);
      const assessment = evaluateWorkItemRisk({
        context,
        graph,
        registry,
        config: { referenceNowIso: defaultReferenceIso(mode) },
      });
      const traversal = traverseDependencies(
        graph,
        context.workItem.id ?? parsed.data.workItemId,
        { maxDepth: parsed.data.maxDepth, maxNodes: parsed.data.maxNodes },
        registry,
      );

      return AnalyzeBlastRadiusOutputSchema.parse({
        action: 'analyze-dependency-blast-radius',
        readOnly: true,
        workItemId: parsed.data.workItemId,
        mode,
        upstreamBlockers: traversal.upstreamBlockers.map((u) => ({
          itemId: u.itemId,
          key: u.item.key ?? null,
          summary: u.item.summary,
          hop: u.hop,
          path: u.path,
        })),
        downstreamAffected: traversal.downstreamImpacted.map((d) => ({
          itemId: d.itemId,
          key: d.item.key ?? null,
          summary: d.item.summary,
          hop: d.hop,
          path: d.path,
        })),
        sharedBlockers: traversal.sharedBlockers.map((sb) => ({
          blockerId: sb.blockerId,
          key: sb.blocker.key ?? null,
          downstreamCount: sb.downstreamCount,
          downstreamItemIds: sb.downstreamItemIds,
        })),
        hierarchyContext: {
          parentIds: traversal.hierarchyContext.parentIds,
          childIds: traversal.hierarchyContext.childIds,
        },
        dependencyPaths: traversal.downstreamPaths,
        cycles: traversal.cyclesDetected.map((c) => ({
          fromId: c.fromId,
          toId: c.toId,
          path: c.path,
        })),
        truncated: traversal.truncated,
        truncationReasons: traversal.truncationReasons,
        evidence: resolveEvidenceReferences(traversal.evidenceIds, registry),
        confidence: formatConfidence(assessment.confidence),
        provenance: formatProvenance(assessment.provenance),
      });
    }

    if (actionKey === 'simulate-blocker-delay') {
      const parsed = SimulateBlockerDelayInputSchema.safeParse(rawPayload);
      if (!parsed.success) {
        return ApiErrorSchema.parse({
          code: 'INVALID_INPUT',
          message:
            'blockerId and integer delayDays (0..60) are required for simulate-blocker-delay.',
          retryable: false,
          requestId: 'rovo-simulate-invalid',
        });
      }
      const context = await adapter.getWorkItemContext(parsed.data.blockerId);
      const registry = createEvidenceRegistry();
      const graph = buildDependencyGraph([context], registry);
      const sim = simulateBlockerDelay({
        blockerId: parsed.data.blockerId,
        delayDays: parsed.data.delayDays,
        assumeSerialPropagation: parsed.data.assumeSerialPropagation ?? false,
        referenceNowIso: defaultReferenceIso(mode, parsed.data.referenceNowIso),
        graph,
        registry,
        traces: context.traces,
      });

      return SimulateBlockerDelayOutputSchema.parse({
        action: 'simulate-blocker-delay',
        readOnly: true,
        valid: sim.valid,
        status: sim.status,
        blockerId: sim.blockerId,
        mode,
        delayDays: sim.delayDays,
        assumeSerialPropagation: sim.assumeSerialPropagation,
        projectedReleaseDate: null,
        hypotheticalExposureCount: sim.reachableDownstream.length,
        maxHopDepth: sim.maxHopDepth,
        affectedWork: sim.reachableDownstream.map((a) => ({
          itemId: a.itemId,
          key: a.key,
          summary: a.summary,
          hopDepth: a.hopDepth,
          path: a.path,
        })),
        dependencyPaths: sim.dependencyPaths,
        assumptions: sim.assumptions,
        limitations: sim.limitations,
        evidence: resolveEvidenceReferences(sim.evidenceIds, registry),
        confidence: formatConfidence(sim.confidence),
        provenance: formatProvenance(sim.provenance),
      });
    }

    if (actionKey === 'get-recovery-plan') {
      const parsed = GetRecoveryPlanInputSchema.safeParse(rawPayload);
      if (!parsed.success) {
        return ApiErrorSchema.parse({
          code: 'INVALID_INPUT',
          message: 'workItemId is required for get-recovery-plan.',
          retryable: false,
          requestId: 'rovo-recovery-invalid',
        });
      }
      const refIso = defaultReferenceIso(mode, parsed.data.referenceNowIso);
      const context = await adapter.getWorkItemContext(parsed.data.workItemId);
      const registry = createEvidenceRegistry();
      const graph = buildDependencyGraph([context], registry);
      const assessment = evaluateWorkItemRisk({
        context,
        graph,
        registry,
        config: { referenceNowIso: refIso },
      });
      const plan = buildRecoveryPlan({
        targetIdOrKey: parsed.data.workItemId,
        context,
        graph,
        riskAssessment: assessment,
        registry,
        referenceNowIso: refIso,
      });

      return GetRecoveryPlanOutputSchema.parse({
        action: 'get-recovery-plan',
        readOnly: true,
        workItemId: parsed.data.workItemId,
        mode,
        actions: plan.actions.map((a) => ({
          id: a.id,
          rank: a.rank,
          priority: a.priority,
          category: a.category,
          action: a.action,
          reason: a.reason,
          affectedItemIds: a.affectedItemIds,
          evidence: resolveEvidenceReferences(a.evidenceIds, registry),
          assumptions: a.assumptions,
        })),
        evidence: resolveEvidenceReferences(plan.evidenceIds, registry),
        confidence: formatConfidence(plan.confidence),
        provenance: formatProvenance(plan.provenance),
      });
    }

    const workItemId = baseParsed.data.workItemId;
    if (!workItemId) {
      return ApiErrorSchema.parse({
        code: 'INVALID_INPUT',
        message: 'workItemId is required for work item context and handoff brief actions.',
        retryable: false,
        requestId: 'rovo-action-missing-id',
      });
    }

    if (actionKey === 'get-work-item-context') {
      return await adapter.getWorkItemContext(workItemId);
    }
    return await adapter.buildHandoffBrief(workItemId);
  } catch (error) {
    return toSafeApiError(error, `rovo-${actionKey}-error`);
  }
}

export const handler = runRovoAction;
