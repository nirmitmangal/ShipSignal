import {
  BriefClaim,
  DataMode,
  DependencyEdge,
  DevArtifactNode,
  EvidenceRef,
  HandoffBrief,
  HandoffBriefSchema,
  RecommendedNextAction,
  ScopeStatus,
  WorkItemNode,
} from './schemas';

export interface BuildBriefInput {
  dataMode: DataMode;
  generatedAt: string;
  target: WorkItemNode;
  workItems: WorkItemNode[];
  artifacts: DevArtifactNode[];
  edges: DependencyEdge[];
  evidenceIndex: EvidenceRef[];
  scopeDiagnostics: ScopeStatus[];
}

/**
 * Deterministic, zero-hallucination brief compiler.
 * Every generated claim must reference >= 1 verified EvidenceRef present in evidenceIndex.
 * Any candidate claim whose evidenceIds cannot be resolved is dropped and counted
 * in `unverifiedClaimGuardCount`.
 */
export function buildEvidenceBackedBrief(input: BuildBriefInput): HandoffBrief {
  const validEvidenceIds = new Set(input.evidenceIndex.map((ev) => ev.id));
  const candidateClaims: BriefClaim[] = [];
  let unverifiedClaimGuardCount = 0;

  const pushVerifiedClaim = (claim: BriefClaim) => {
    const verifiedIds = claim.evidenceIds.filter((id) => validEvidenceIds.has(id));
    if (verifiedIds.length === 0) {
      unverifiedClaimGuardCount += 1;
      return;
    }
    candidateClaims.push({
      ...claim,
      evidenceIds: verifiedIds,
    });
  };

  // 1. Target & Parent Hierarchy Context
  const parentItem = input.workItems.find(
    (item) => item.id === input.target.parentId || item.role === 'parent',
  );
  if (parentItem) {
    const parentEdge = input.edges.find(
      (edge) =>
        edge.relation === 'PARENT_OF' &&
        edge.sourceId === parentItem.id &&
        edge.targetId === input.target.id,
    );
    pushVerifiedClaim({
      id: `claim-context-parent-${input.target.key}`,
      section: 'context',
      severity: 'info',
      statement: `${input.target.key} ("${input.target.summary}") is currently "${input.target.status}" (${input.target.priority}) under parent ${parentItem.issueType} ${parentItem.key} ("${parentItem.summary}").`,
      evidenceIds: Array.from(
        new Set([
          ...input.target.evidenceIds,
          ...parentItem.evidenceIds,
          ...(parentEdge?.evidenceIds ?? []),
        ]),
      ),
      relatedNodeIds: [input.target.id, parentItem.id],
    });
  } else {
    pushVerifiedClaim({
      id: `claim-context-target-${input.target.key}`,
      section: 'context',
      severity: 'info',
      statement: `${input.target.key} ("${input.target.summary}") is currently "${input.target.status}" (${input.target.priority}) with no parent hierarchy link returned.`,
      evidenceIds: input.target.evidenceIds,
      relatedNodeIds: [input.target.id],
    });
  }

  // 2. Blocker & Critical Path Traversal (BLOCKED_BY)
  const blockerEdges = input.edges.filter((edge) => edge.relation === 'BLOCKED_BY');
  const blockerNodes = input.workItems.filter((item) => item.role === 'blocker');

  if (blockerNodes.length === 0) {
    pushVerifiedClaim({
      id: `claim-blockers-clear-${input.target.key}`,
      section: 'blockers',
      severity: 'ready',
      statement: `No active BLOCKED_BY Jira dependencies were returned for ${input.target.key}.`,
      evidenceIds: input.target.evidenceIds,
      relatedNodeIds: [input.target.id],
    });
  } else {
    for (const blocker of blockerNodes) {
      const linkingEdge = blockerEdges.find(
        (edge) => edge.targetId === blocker.id || edge.sourceId === blocker.id,
      );
      const isDirect = linkingEdge?.sourceId === input.target.id;
      const severity =
        blocker.statusCategory === 'blocked' || blocker.priority === 'Highest'
          ? 'critical'
          : 'attention';
      pushVerifiedClaim({
        id: `claim-blocker-${blocker.key}`,
        section: 'blockers',
        severity,
        statement: `${isDirect ? 'Direct blocker' : 'Upstream chain blocker'} ${blocker.key} ("${blocker.summary}") is "${blocker.status}" (${blocker.priority}, assigned to ${blocker.assignee}).`,
        evidenceIds: Array.from(
          new Set([...blocker.evidenceIds, ...(linkingEdge?.evidenceIds ?? [])]),
        ),
        relatedNodeIds: [blocker.id, input.target.id],
      });
    }
  }

  // 3. Linked Development Artifacts (PRs, Commits, Deployments)
  const prs = input.artifacts.filter((a) => a.kind === 'pull_request');
  const commits = input.artifacts.filter((a) => a.kind === 'commit');
  const deployments = input.artifacts.filter((a) => a.kind === 'deployment');

  for (const pr of prs) {
    pushVerifiedClaim({
      id: `claim-pr-${pr.id}`,
      section: 'code_delivery',
      severity:
        pr.stateTone === 'blocked'
          ? 'critical'
          : pr.stateTone === 'caution'
            ? 'attention'
            : pr.stateTone === 'ready'
              ? 'ready'
              : 'info',
      statement: `Pull Request "${pr.title}" (${pr.subtitle}) is in state "${pr.state}" by ${pr.author}.`,
      evidenceIds: pr.evidenceIds,
      relatedNodeIds: [pr.id],
    });
  }

  for (const deploy of deployments) {
    pushVerifiedClaim({
      id: `claim-deploy-${deploy.id}`,
      section: 'code_delivery',
      severity: deploy.stateTone === 'blocked' ? 'critical' : deploy.stateTone === 'ready' ? 'ready' : 'attention',
      statement: `Deployment "${deploy.title}" (${deploy.subtitle}) reported status "${deploy.state}".`,
      evidenceIds: deploy.evidenceIds,
      relatedNodeIds: [deploy.id],
    });
  }

  if (commits.length > 0) {
    const commitEvidence = commits.flatMap((c) => c.evidenceIds);
    const latestCommit = commits[0];
    pushVerifiedClaim({
      id: `claim-commits-${input.target.key}`,
      section: 'code_delivery',
      severity: 'info',
      statement: `${commits.length} linked commit${commits.length > 1 ? 's' : ''} discovered; latest is "${latestCommit.title}" (${latestCommit.subtitle}) by ${latestCommit.author}.`,
      evidenceIds: commitEvidence,
      relatedNodeIds: commits.map((c) => c.id),
    });
  }

  if (prs.length === 0 && commits.length === 0 && deployments.length === 0) {
    pushVerifiedClaim({
      id: `claim-dev-empty-${input.target.key}`,
      section: 'code_delivery',
      severity: 'attention',
      statement: `No linked external pull requests, commits, or deployments were returned for ${input.target.key}.`,
      evidenceIds: input.target.evidenceIds,
      relatedNodeIds: [input.target.id],
    });
  }

  // 4. Linked Confluence Knowledge
  const docs = input.artifacts.filter((a) => a.kind === 'confluence_page');
  if (docs.length === 0) {
    pushVerifiedClaim({
      id: `claim-docs-empty-${input.target.key}`,
      section: 'knowledge',
      severity: 'attention',
      statement: `No linked Confluence pages were returned for ${input.target.key} under read:graph:page:confluence.`,
      evidenceIds: input.target.evidenceIds,
      relatedNodeIds: [input.target.id],
    });
  } else {
    for (const doc of docs) {
      pushVerifiedClaim({
        id: `claim-doc-${doc.id}`,
        section: 'knowledge',
        severity: 'info',
        statement: `Linked Confluence page "${doc.title}" (${doc.subtitle}) updated by ${doc.author}.`,
        evidenceIds: doc.evidenceIds,
        relatedNodeIds: [doc.id],
      });
    }
  }

  // 5. Recommended Next Action (strictly derived from observed blockers, PRs, deployments)
  const recommendedNextAction = deriveRecommendedAction({
    target: input.target,
    blockerNodes,
    prs,
    deployments,
    docs,
    validEvidenceIds,
  });

  pushVerifiedClaim({
    id: `claim-next-action-${input.target.key}`,
    section: 'next_action',
    severity: blockerNodes.length > 0 ? 'attention' : 'ready',
    statement: `${recommendedNextAction.action} — ${recommendedNextAction.rationale}`,
    evidenceIds: recommendedNextAction.evidenceIds,
    relatedNodeIds: [input.target.id, ...blockerNodes.map((b) => b.id)],
  });

  const headline =
    blockerNodes.length > 0
      ? `${input.target.key} has ${blockerNodes.length} upstream blocker${blockerNodes.length > 1 ? 's' : ''} and ${prs.length} linked PR${prs.length === 1 ? '' : 's'}.`
      : `${input.target.key} has zero active blockers across ${prs.length} PR${prs.length === 1 ? '' : 's'} and ${docs.length} Confluence doc${docs.length === 1 ? '' : 's'}.`;

  const markdown = formatBriefMarkdown({
    target: input.target,
    headline,
    claims: candidateClaims,
    recommendedNextAction,
    evidenceIndex: input.evidenceIndex,
    scopeDiagnostics: input.scopeDiagnostics,
  });

  return HandoffBriefSchema.parse({
    workItemKey: input.target.key,
    workItemId: input.target.id,
    generatedAt: input.generatedAt,
    dataMode: input.dataMode,
    headline,
    claims: candidateClaims,
    recommendedNextAction,
    markdown,
    unverifiedClaimGuardCount,
    scopeDiagnostics: input.scopeDiagnostics,
  });
}

function deriveRecommendedAction(params: {
  target: WorkItemNode;
  blockerNodes: WorkItemNode[];
  prs: DevArtifactNode[];
  deployments: DevArtifactNode[];
  docs: DevArtifactNode[];
  validEvidenceIds: Set<string>;
}): RecommendedNextAction {
  const { target, blockerNodes, prs, deployments, docs, validEvidenceIds } = params;
  const pickValid = (ids: string[]) => {
    const filtered = ids.filter((id) => validEvidenceIds.has(id));
    return filtered.length > 0 ? filtered : target.evidenceIds;
  };

  const blockedOrHighBlocker = blockerNodes.find((b) => b.statusCategory === 'blocked') ?? blockerNodes[0];
  const failingDeployment = deployments.find((d) => d.stateTone === 'blocked');
  const changesRequestedPr = prs.find((p) => p.stateTone === 'caution' || p.stateTone === 'blocked');
  const readyPr = prs.find((p) => p.stateTone === 'ready');

  if (blockedOrHighBlocker && readyPr) {
    return {
      action: `Unblock ${blockedOrHighBlocker.key} and merge approved ${readyPr.title.split(' ')[0]}`,
      rationale: `${blockedOrHighBlocker.key} is "${blockedOrHighBlocker.status}" while ${readyPr.subtitle} is already "${readyPr.state}"${failingDeployment ? ` and staging deployment "${failingDeployment.title}" failed` : ''}.`,
      ownerHint: `Coordinate with ${blockedOrHighBlocker.assignee} on ${blockedOrHighBlocker.key}`,
      evidenceIds: pickValid([
        ...blockedOrHighBlocker.evidenceIds,
        ...readyPr.evidenceIds,
        ...(failingDeployment?.evidenceIds ?? []),
      ]),
    };
  }

  if (blockedOrHighBlocker) {
    return {
      action: `Resolve upstream blocker ${blockedOrHighBlocker.key} before advancing ${target.key}`,
      rationale: `${blockedOrHighBlocker.key} ("${blockedOrHighBlocker.summary}") remains "${blockedOrHighBlocker.status}" (${blockedOrHighBlocker.priority}).`,
      ownerHint: `Sync with ${blockedOrHighBlocker.assignee}`,
      evidenceIds: pickValid([...blockedOrHighBlocker.evidenceIds, ...target.evidenceIds]),
    };
  }

  if (changesRequestedPr) {
    return {
      action: `Address review feedback on "${changesRequestedPr.title}"`,
      rationale: `No Jira blockers remain; ${changesRequestedPr.subtitle} is in "${changesRequestedPr.state}".`,
      ownerHint: `PR author ${changesRequestedPr.author}`,
      evidenceIds: pickValid([...changesRequestedPr.evidenceIds, ...target.evidenceIds]),
    };
  }

  if (readyPr) {
    return {
      action: `Merge "${readyPr.title}" and verify staging rollout`,
      rationale: `All checks and approvals passed on ${readyPr.subtitle} with zero active Jira blockers.`,
      ownerHint: `Assigned engineer ${target.assignee}`,
      evidenceIds: pickValid([...readyPr.evidenceIds, ...target.evidenceIds]),
    };
  }

  return {
    action: `Confirm implementation spec and link first pull request to ${target.key}`,
    rationale: `${docs.length} Confluence reference${docs.length === 1 ? '' : 's'} attached and no active PRs discovered yet.`,
    ownerHint: `Assigned engineer ${target.assignee}`,
    evidenceIds: pickValid([...target.evidenceIds, ...(docs[0]?.evidenceIds ?? [])]),
  };
}

function formatBriefMarkdown(params: {
  target: WorkItemNode;
  headline: string;
  claims: BriefClaim[];
  recommendedNextAction: RecommendedNextAction;
  evidenceIndex: EvidenceRef[];
  scopeDiagnostics: ScopeStatus[];
}): string {
  const { target, headline, claims, recommendedNextAction, evidenceIndex, scopeDiagnostics } = params;
  const lines: string[] = [
    `# ShipSignal Handoff Brief — ${target.key}`,
    '',
    `**Summary:** ${target.summary}`,
    `**Headline:** ${headline}`,
    '',
  ];

  const sectionLabels: Array<{ key: BriefClaim['section']; title: string }> = [
    { key: 'context', title: 'Parent & Workstream Context' },
    { key: 'blockers', title: 'Blockers & Critical Path' },
    { key: 'code_delivery', title: 'Linked Code & Deployment State' },
    { key: 'knowledge', title: 'Linked Knowledge (Confluence)' },
  ];

  for (const section of sectionLabels) {
    const sectionClaims = claims.filter((c) => c.section === section.key);
    if (sectionClaims.length === 0) continue;
    lines.push(`## ${section.title}`);
    for (const claim of sectionClaims) {
      const cites = claim.evidenceIds.map((id) => `[${id}]`).join(' ');
      lines.push(`- ${claim.statement} ${cites}`);
    }
    lines.push('');
  }

  const nextCites = recommendedNextAction.evidenceIds.map((id) => `[${id}]`).join(' ');
  lines.push('## Recommended Next Action');
  lines.push(`- **Action:** ${recommendedNextAction.action} ${nextCites}`);
  lines.push(`- **Rationale:** ${recommendedNextAction.rationale}`);
  lines.push(`- **Owner Hint:** ${recommendedNextAction.ownerHint}`);
  lines.push('');

  const missingScopes = scopeDiagnostics.filter(
    (s) => s.status === 'empty_or_ungranted' || s.status === 'preview_unavailable',
  );
  if (missingScopes.length > 0) {
    lines.push('## Scope & Access Diagnostics');
    for (const scope of missingScopes) {
      lines.push(`- \`${scope.scope}\` (${scope.status}): ${scope.note}`);
    }
    lines.push('');
  }

  lines.push('## Evidence Index');
  for (const ev of evidenceIndex) {
    lines.push(
      `- **[${ev.id}]** (${ev.sourceLabel} · \`${ev.ariOrKey}\` · \`${ev.scopeRequired}\`): ${ev.excerpt}`,
    );
  }

  return lines.join('\n');
}
