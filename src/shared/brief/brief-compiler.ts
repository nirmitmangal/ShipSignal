import {
  AssignedWorkItem,
  BriefFinding,
  DataMode,
  DevelopmentArtifact,
  EvidenceReference,
  GraphQueryTrace,
  HandoffBrief,
  HandoffBriefSchema,
  RecommendedNextAction,
  WorkItemContext,
} from '../schemas';

export interface CompileBriefInput {
  mode: DataMode;
  context: WorkItemContext;
  generatedAt: string;
}

function formatPrLabel(artifact: DevelopmentArtifact): string {
  const match = artifact.title.match(/PR\s*#\d+/i);
  return match ? match[0] : `"${artifact.title}"`;
}

/**
 * Deterministic, zero-hallucination HandoffBrief compiler.
 * Every factual finding and recommended next action MUST carry >= 1 EvidenceReference.
 */
export function compileHandoffBrief(input: CompileBriefInput): HandoffBrief {
  const { mode, context, generatedAt } = input;
  const { workItem, relatedItems, relationships, artifacts, traces, uncertaintyNotes } = context;

  const findings: BriefFinding[] = [];
  const missingContext = [...uncertaintyNotes];

  // 1. Work Item & Parent Context
  const parentRel = relationships.find((rel) => rel.kind === 'PARENT' && rel.toId === workItem.id);
  const parentItem = parentRel
    ? relatedItems.find((item) => item.id === parentRel.fromId)
    : undefined;

  if (parentRel && parentItem) {
    findings.push({
      id: `finding-parent-${workItem.key ?? workItem.id ?? 'target'}`,
      category: 'context',
      statement: `${workItem.key ?? 'Target'} ("${workItem.summary}") is "${workItem.status ?? 'Unknown'}" (${workItem.priority ?? 'Unspecified'}) under parent ${parentItem.key ?? parentItem.id} ("${parentItem.summary}").`,
      evidence: [workItem.source, parentRel.evidence, parentItem.source],
    });
  } else {
    findings.push({
      id: `finding-context-${workItem.key ?? workItem.id ?? 'target'}`,
      category: 'context',
      statement: `${workItem.key ?? 'Target'} ("${workItem.summary}") is "${workItem.status ?? 'Unknown'}" (${workItem.priority ?? 'Unspecified'}) with no PARENT relationship returned.`,
      evidence: [workItem.source],
    });
    missingContext.push('No PARENT relationship returned for this work item.');
  }

  // 2. BLOCKED_BY Relationships
  const blockedRels = relationships.filter((rel) => rel.kind === 'BLOCKED_BY');
  const activeBlockers: Array<{ item: AssignedWorkItem; evidence: EvidenceReference[] }> = [];
  const resolvedBlockers: Array<{ item: AssignedWorkItem; evidence: EvidenceReference[] }> = [];

  for (const rel of blockedRels) {
    const blocker = relatedItems.find((item) => item.id === rel.toId);
    if (!blocker) continue;
    const isDone = (blocker.status ?? '').toLowerCase() === 'done';
    const entry = { item: blocker, evidence: [rel.evidence, blocker.source] };
    if (isDone) {
      resolvedBlockers.push(entry);
    } else {
      activeBlockers.push(entry);
    }
  }

  const blockerTraceFailed = traces.some(
    (t) =>
      (t.queryName === 'jiraWorkItemBlockedBy' || t.queryName === 'jiraWorkItemHierarchy') &&
      (t.outcome === 'permission_denied' ||
        t.outcome === 'temporary_failure' ||
        t.outcome === 'not_implemented'),
  );

  if (activeBlockers.length === 0 && resolvedBlockers.length === 0) {
    if (blockerTraceFailed) {
      findings.push({
        id: `finding-blockers-unverified-${workItem.key ?? 'target'}`,
        category: 'uncertainty',
        statement: `Blocker status for ${workItem.key ?? 'target'} could not be confirmed because dependency query coverage was incomplete.`,
        evidence: [workItem.source],
      });
      missingContext.push('BLOCKED_BY query did not complete cleanly.');
    } else {
      findings.push({
        id: `finding-blockers-clear-${workItem.key ?? 'target'}`,
        category: 'dependency',
        statement: `Zero BLOCKED_BY relationships were returned for ${workItem.key ?? 'target'}.`,
        evidence: [workItem.source],
      });
    }
  } else {
    for (const { item, evidence } of activeBlockers) {
      const isDirect = blockedRels.some(
        (rel) => rel.fromId === workItem.id && rel.toId === item.id,
      );
      findings.push({
        id: `finding-blocker-${item.key ?? item.id ?? 'dep'}`,
        category: 'dependency',
        statement: `${isDirect ? 'Direct blocker' : 'Upstream chain blocker'} ${item.key ?? item.id} ("${item.summary}") is "${item.status ?? 'Unknown'}" (${item.priority ?? 'Unspecified'}).`,
        evidence,
      });
    }
    for (const { item, evidence } of resolvedBlockers) {
      findings.push({
        id: `finding-blocker-done-${item.key ?? item.id ?? 'dep'}`,
        category: 'dependency',
        statement: `Linked dependency ${item.key ?? item.id} ("${item.summary}") is already "${item.status}".`,
        evidence,
      });
    }
  }

  // 3. Linked Development Artifacts
  const prs = artifacts.filter((a) => a.type === 'pull_request');
  const commits = artifacts.filter((a) => a.type === 'commit');
  const deployments = artifacts.filter((a) => a.type === 'deployment');
  const branches = artifacts.filter((a) => a.type === 'branch');
  const repositories = artifacts.filter((a) => a.type === 'repository');

  for (const pr of prs) {
    findings.push({
      id: `finding-pr-${pr.id}`,
      category: 'artifact',
      statement: `Pull Request "${pr.title}" (${pr.repository?.name ?? 'repository'}) reports state "${pr.state ?? 'LINKED'}".`,
      evidence: [pr.source],
    });
  }

  for (const dep of deployments) {
    findings.push({
      id: `finding-deploy-${dep.id}`,
      category: 'artifact',
      statement: `Deployment "${dep.title}" reports state "${dep.state ?? 'RECORDED'}".`,
      evidence: [dep.source],
    });
  }

  if (branches.length > 0) {
    findings.push({
      id: `finding-branches-${workItem.key ?? 'target'}`,
      category: 'artifact',
      statement: `${branches.length} linked branch${branches.length === 1 ? '' : 'es'} discovered (${branches[0].title}).`,
      evidence: branches.map((b) => b.source),
    });
  }

  if (
    repositories.length > 0 &&
    prs.length === 0 &&
    commits.length === 0 &&
    branches.length === 0
  ) {
    findings.push({
      id: `finding-repos-${workItem.key ?? 'target'}`,
      category: 'artifact',
      statement: `${repositories.length} linked repositor${repositories.length === 1 ? 'y' : 'ies'} discovered (${repositories[0].title}).`,
      evidence: repositories.map((r) => r.source),
    });
  }

  if (commits.length > 0) {
    findings.push({
      id: `finding-commits-${workItem.key ?? 'target'}`,
      category: 'artifact',
      statement: `${commits.length} linked commit${commits.length === 1 ? '' : 's'} discovered (${commits[0].title}).`,
      evidence: commits.map((c) => c.source),
    });
  }

  if (artifacts.length === 0) {
    findings.push({
      id: `finding-artifacts-empty-${workItem.key ?? 'target'}`,
      category: 'uncertainty',
      statement: `No linked development artifacts (PRs, commits, repositories, or deployments) were returned for ${workItem.key ?? 'target'}.`,
      evidence: [workItem.source],
    });
    missingContext.push('No linked development artifacts discovered.');
  }

  // 4. Recommended Next Action
  const recommendedNextAction = deriveRecommendedAction({
    workItem,
    activeBlockers,
    blockerTraceFailed,
    prs,
    deployments,
  });

  // 5. Status Classification
  const statusClassification: HandoffBrief['statusClassification'] =
    activeBlockers.length > 0
      ? 'blocked'
      : blockerTraceFailed && artifacts.length === 0
        ? 'insufficient_evidence'
        : (workItem.status ?? '').toLowerCase().includes('done')
          ? 'ready'
          : prs.some((p) => (p.state ?? '').toLowerCase().includes('approved')) &&
              !deployments.some((d) => (d.state ?? '').toLowerCase().includes('fail'))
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
          ? 'Missing relationships or scopes are stated explicitly rather than inferred.'
          : undefined,
    },
    generatedAt,
    mode,
    traces,
    synthetic: context.synthetic,
  });
}

function deriveRecommendedAction(params: {
  workItem: AssignedWorkItem;
  activeBlockers: Array<{ item: AssignedWorkItem; evidence: EvidenceReference[] }>;
  blockerTraceFailed: boolean;
  prs: DevelopmentArtifact[];
  deployments: DevelopmentArtifact[];
}): RecommendedNextAction {
  const { workItem, activeBlockers, blockerTraceFailed, prs, deployments } = params;

  const failingDeploy = deployments.find((d) => (d.state ?? '').toLowerCase().includes('fail'));
  const approvedPr = prs.find((p) => (p.state ?? '').toLowerCase().includes('approved'));
  const changesPr = prs.find((p) => (p.state ?? '').toLowerCase().includes('change'));
  const firstBlocker = activeBlockers[0];

  if (firstBlocker && approvedPr) {
    return {
      action: `Unblock ${firstBlocker.item.key ?? firstBlocker.item.id} and merge approved ${formatPrLabel(approvedPr)}`,
      rationale: `${firstBlocker.item.key ?? 'Blocker'} is "${firstBlocker.item.status ?? 'Open'}" while ${formatPrLabel(approvedPr)} is "${approvedPr.state}"${failingDeploy ? ` and "${failingDeploy.title}" failed` : ''}.`,
      evidence: [
        ...firstBlocker.evidence,
        approvedPr.source,
        ...(failingDeploy ? [failingDeploy.source] : []),
      ],
    };
  }

  if (firstBlocker) {
    return {
      action: `Resolve upstream blocker ${firstBlocker.item.key ?? firstBlocker.item.id} before advancing ${workItem.key ?? 'work item'}`,
      rationale: `${firstBlocker.item.key ?? 'Blocker'} ("${firstBlocker.item.summary}") remains "${firstBlocker.item.status ?? 'Open'}".`,
      evidence: [...firstBlocker.evidence, workItem.source],
    };
  }

  if (failingDeploy) {
    return {
      action: `Investigate failed deployment "${failingDeploy.title}" before merging`,
      rationale: `Deployment reported "${failingDeploy.state ?? 'FAILED'}" even with zero active blockers.`,
      evidence: [failingDeploy.source, workItem.source],
    };
  }

  if (changesPr) {
    return {
      action: `Address review feedback on ${formatPrLabel(changesPr)}`,
      rationale: `${changesPr.repository?.name ?? 'Repository'} PR is in "${changesPr.state}" state.`,
      evidence: [changesPr.source, workItem.source],
    };
  }

  if (approvedPr) {
    if (blockerTraceFailed) {
      return {
        action: `Confirm Jira blocker links before merging ${formatPrLabel(approvedPr)}`,
        rationale: `${formatPrLabel(approvedPr)} is approved, but BLOCKED_BY traversal did not complete cleanly.`,
        evidence: [approvedPr.source, workItem.source],
      };
    }
    return {
      action: `Merge ${formatPrLabel(approvedPr)} and monitor rollout`,
      rationale: `${formatPrLabel(approvedPr)} is "${approvedPr.state}" with zero active BLOCKED_BY links.`,
      evidence: [approvedPr.source, workItem.source],
    };
  }

  if (prs.length > 0) {
    return {
      action: `Inspect review and CI checks on ${formatPrLabel(prs[0])}`,
      rationale: `${formatPrLabel(prs[0])} is linked (${prs[0].state ?? 'OPEN'}) to ${workItem.key ?? 'target'}.`,
      evidence: [prs[0].source, workItem.source],
    };
  }

  if ((workItem.status ?? '').toLowerCase().includes('done')) {
    return {
      action: `No dependency action required; ${workItem.key ?? 'work item'} is already Done.`,
      rationale: `${workItem.key ?? 'Work item'} is marked Done with zero active BLOCKED_BY relationships.`,
      evidence: [workItem.source],
    };
  }

  return {
    action: 'Not enough linked context to recommend a specific dependency action.',
    rationale:
      'No active BLOCKED_BY links or linked pull requests were returned for this work item.',
    evidence: [workItem.source],
  };
}

export function traceSuccess(
  queryName: string,
  mode: DataMode,
  resultCount: number,
): GraphQueryTrace {
  return {
    queryName,
    mode,
    durationMs: mode === 'mock' ? 4 : 12,
    resultCount,
    outcome: resultCount > 0 ? 'success' : 'empty',
  };
}
