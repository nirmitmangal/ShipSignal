import {
  BriefFinding,
  DevelopmentArtifact,
  HandoffBrief,
  HandoffBriefSchema,
  RecommendedNextAction,
  WorkItemContext,
} from '@shared/schemas';

function artifactLabel(artifact: DevelopmentArtifact): string {
  if (artifact.type === 'pull_request') {
    return `${artifact.source.sourceId} (${artifact.title})`;
  }
  return artifact.title;
}

/**
 * Deterministic Stage 1 mock brief builder.
 * Guarantees every factual finding and recommendation cites a valid EvidenceReference
 * and never invents advice when linked dependency/artifact context is absent.
 */
export function compileMockHandoffBrief(context: WorkItemContext): HandoffBrief {
  const { workItem, relatedItems, relationships, artifacts, traces, uncertaintyNotes } = context;
  const issueKey = workItem.key ?? workItem.id ?? 'Selected Issue';

  const findings: BriefFinding[] = [];
  const missingContext = [...uncertaintyNotes];

  const parentRel = relationships.find((r) => r.kind === 'PARENT' && r.toId === workItem.id);
  const parentItem = parentRel
    ? relatedItems.find((item) => item.id === parentRel.fromId)
    : undefined;

  if (parentRel && parentItem) {
    findings.push({
      id: `finding-parent-${issueKey}`,
      category: 'context',
      statement: `${issueKey} is tracked under parent ${parentItem.key ?? parentItem.id} ("${parentItem.summary}").`,
      evidence: [parentRel.evidence, parentItem.source],
    });
  } else {
    findings.push({
      id: `finding-no-parent-${issueKey}`,
      category: 'context',
      statement: `${issueKey} ("${workItem.summary}") has status "${workItem.status ?? 'Unavailable'}" with no linked parent item.`,
      evidence: [workItem.source],
    });
  }

  const blockerRels = relationships.filter((r) => r.kind === 'BLOCKED_BY');
  const blockers = blockerRels
    .map((rel) => ({
      rel,
      item: relatedItems.find((item) => item.id === rel.toId),
    }))
    .filter(
      (
        entry,
      ): entry is { rel: (typeof blockerRels)[number]; item: NonNullable<typeof entry.item> } =>
        Boolean(entry.item),
    );

  if (blockers.length === 0) {
    findings.push({
      id: `finding-no-blockers-${issueKey}`,
      category: 'dependency',
      statement: `No BLOCKED_BY Jira dependencies were returned for ${issueKey}.`,
      evidence: [workItem.source],
    });
  } else {
    for (const { rel, item } of blockers) {
      const blockerKey = item.key ?? item.id ?? 'Dependency';
      findings.push({
        id: `finding-blocker-${blockerKey}`,
        category: 'dependency',
        statement: `${issueKey} is BLOCKED_BY ${blockerKey} ("${item.summary}"), currently "${item.status ?? 'Unknown'}" (assigned to ${item.assignee?.displayName ?? 'Unassigned'}).`,
        evidence: [rel.evidence, item.source],
      });
    }
  }

  if (artifacts.length === 0) {
    findings.push({
      id: `finding-no-artifacts-${issueKey}`,
      category: 'uncertainty',
      statement: `No linked development artifacts were returned for ${issueKey}.`,
      evidence: [workItem.source],
    });
    if (!missingContext.some((m) => m.toLowerCase().includes('artifact'))) {
      missingContext.push('No linked development artifacts available.');
    }
  } else {
    for (const art of artifacts) {
      findings.push({
        id: `finding-artifact-${art.id}`,
        category: 'artifact',
        statement: `Linked ${art.type.replace('_', ' ')} ${artifactLabel(art)} in ${art.repository?.name ?? 'repository'} is "${art.state ?? 'Linked'}".`,
        evidence: [art.source],
      });
    }
  }

  const recommendedNextAction = deriveDeterministicAction(context, blockers);

  const statusClassification: HandoffBrief['statusClassification'] =
    blockers.length > 0
      ? 'blocked'
      : (workItem.status ?? '').toLowerCase() === 'done'
        ? 'ready'
        : blockers.length === 0 && artifacts.length === 0 && !workItem.status
          ? 'insufficient_evidence'
          : artifacts.some((a) => (a.state ?? '').toLowerCase().includes('approved'))
            ? 'ready'
            : 'in_progress';

  return HandoffBriefSchema.parse({
    selectedIssue: workItem,
    statusClassification,
    factualFindings: findings,
    recommendedNextAction,
    uncertainty: {
      hasUncertainty: missingContext.length > 0,
      missingContext: Array.from(new Set(missingContext)),
      note:
        missingContext.length > 0
          ? 'All facts come strictly from synthetic mock fixtures; missing links are stated explicitly.'
          : undefined,
    },
    generatedAt: '2026-12-12T18:25:00Z',
    mode: 'mock',
    traces,
    synthetic: true,
  });
}

function deriveDeterministicAction(
  context: WorkItemContext,
  blockers: Array<{
    rel: WorkItemContext['relationships'][number];
    item: WorkItemContext['relatedItems'][number];
  }>,
): RecommendedNextAction {
  const { workItem, artifacts } = context;
  const issueKey = workItem.key ?? workItem.id ?? 'this issue';
  const prs = artifacts.filter((a) => a.type === 'pull_request');

  if (blockers.length === 1) {
    const first = blockers[0];
    const blockerKey = first.item.key ?? first.item.id ?? 'the blocker';
    return {
      action: `Review ${blockerKey} before continuing ${issueKey}.`,
      rationale: `${blockerKey} ("${first.item.summary}") is currently "${first.item.status ?? 'Open'}" and blocks ${issueKey}${prs[0] ? ` while ${prs[0].source.sourceId} remains ${prs[0].state ?? 'Open'}` : ''}.`,
      evidence: [first.rel.evidence, first.item.source, ...(prs[0] ? [prs[0].source] : [])],
    };
  }

  if (blockers.length > 1) {
    const keys = blockers.map((b) => b.item.key ?? b.item.id).join(' and ');
    return {
      action: `Resolve upstream blockers ${keys} before advancing ${issueKey}.`,
      rationale: `${blockers.length} active BLOCKED_BY dependencies prevent unblocked completion of ${issueKey}.`,
      evidence: blockers.flatMap((b) => [b.rel.evidence, b.item.source]),
    };
  }

  const approvedPr = prs.find((p) => (p.state ?? '').toLowerCase().includes('approved'));
  if (approvedPr) {
    return {
      action: `Merge approved ${approvedPr.source.sourceId} for ${issueKey}.`,
      rationale: `Zero active blockers remain and ${approvedPr.source.sourceId} ("${approvedPr.title}") is "${approvedPr.state}".`,
      evidence: [approvedPr.source, workItem.source],
    };
  }

  if (prs.length > 0) {
    return {
      action: `Review open ${prs[0].source.sourceId} for ${issueKey}.`,
      rationale: `No Jira blockers are present; ${prs[0].source.sourceId} ("${prs[0].title}") is "${prs[0].state ?? 'Open'}".`,
      evidence: [prs[0].source, workItem.source],
    };
  }

  if ((workItem.status ?? '').toLowerCase() === 'done') {
    return {
      action: `No dependency action required; ${issueKey} is already Done.`,
      rationale: `${issueKey} is marked Done with zero active BLOCKED_BY relationships.`,
      evidence: [workItem.source],
    };
  }

  return {
    action: 'Not enough linked context to recommend a specific dependency action.',
    rationale: `No BLOCKED_BY relationships or linked pull requests were returned for ${issueKey}.`,
    evidence: [workItem.source],
  };
}
