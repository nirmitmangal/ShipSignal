import type { GraphQueryTrace } from '../schemas';
import type { ConfidenceAssessment, ConfidenceDegradationReason, CoverageStatus } from './types';

export interface AssessConfidenceInput {
  contextLoaded: boolean;
  traces?: GraphQueryTrace[];
  traversalTruncated?: boolean;
  uncertaintyNotes?: string[];
  missingRequiredMetadata?: string[];
  incompleteProvenance?: boolean;
  hasConfirmedRelationships?: boolean;
}

/**
 * Deterministic confidence classification without statistical probabilities.
 * Decreases monotonically when traces fail, permissions are denied,
 * pagination/traversal is truncated, or required metadata is absent.
 */
export function assessConfidence(input: AssessConfidenceInput): ConfidenceAssessment {
  if (!input.contextLoaded) {
    return {
      level: 'unavailable',
      coverageStatus: 'unscanned',
      reasons: ['Work item context has not been loaded/scanned yet.'],
      degradedBy: ['UNSCANNED_CONTEXT'],
    };
  }

  const traces = input.traces ?? [];
  const degradedBy: ConfidenceDegradationReason[] = [];
  const reasons: string[] = [];

  const hasDenied = traces.some((t) => t.outcome === 'permission_denied');
  const hasFailed = traces.some(
    (t) => t.outcome === 'temporary_failure' || t.outcome === 'not_implemented',
  );
  const hasPartial = traces.some((t) => t.outcome === 'partial');

  if (hasDenied) {
    degradedBy.push('PERMISSION_DENIED');
    reasons.push('One or more Graph or Jira queries returned permission_denied.');
  }
  if (hasFailed) {
    degradedBy.push('QUERY_FAILED');
    reasons.push('One or more dependency or artifact queries failed.');
  }
  if (hasPartial) {
    degradedBy.push('PARTIAL_PAGINATION');
    reasons.push('Query pagination stopped early due to partial results or rate limits.');
  }
  if (input.traversalTruncated) {
    degradedBy.push('TRAVERSAL_TRUNCATED');
    reasons.push('Graph traversal hit configured depth or node limits.');
  }
  if ((input.missingRequiredMetadata?.length ?? 0) > 0) {
    degradedBy.push('MISSING_REQUIRED_METADATA');
    reasons.push(`Missing metadata fields: ${input.missingRequiredMetadata!.join(', ')}.`);
  }
  if (input.incompleteProvenance) {
    degradedBy.push('INCOMPLETE_PROVENANCE');
    reasons.push('One or more claims lacked complete validated evidence provenance.');
  }
  if (
    (input.uncertaintyNotes?.length ?? 0) > 0 &&
    !hasDenied &&
    !hasFailed &&
    !hasPartial &&
    !input.hasConfirmedRelationships
  ) {
    degradedBy.push('EMPTY_UNVERIFIED_COVERAGE');
    reasons.push(input.uncertaintyNotes![0]);
  }

  let coverageStatus: CoverageStatus = 'complete';
  if (hasDenied) {
    coverageStatus = 'permission_denied';
  } else if (hasFailed) {
    coverageStatus = 'failed';
  } else if (hasPartial || input.traversalTruncated) {
    coverageStatus = 'partial';
  }

  let level: ConfidenceAssessment['level'] = 'high';
  if (hasDenied || hasFailed) {
    level = 'low';
  } else if (degradedBy.length >= 2) {
    level = 'low';
  } else if (degradedBy.length === 1) {
    level = 'medium';
  }

  return {
    level,
    coverageStatus,
    reasons:
      reasons.length > 0
        ? reasons
        : ['All executed queries completed with verified evidence provenance.'],
    degradedBy,
  };
}
