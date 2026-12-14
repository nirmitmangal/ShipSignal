---
name: shipsignal-handoff
description: Traverses Jira PARENT and BLOCKED_BY links plus development artifacts into an evidence-backed handoff brief.
---

# ShipSignal Handoff Skill

Use this read-only procedure whenever an engineer asks for Jira work context, upstream blockers, linked code artifacts, or a handoff brief.

## Procedure

1. **Retrieve Selected Work Item:** Call `get-assigned-work-items` to list assigned Jira issues, or identify the requested Jira key / Teamwork Graph ARI (`workItemId`).
2. **Retrieve Explicit Hierarchy Relationships:** Call `get-work-item-context` to traverse verified `PARENT` and `BLOCKED_BY` relationships with preserved directionality.
3. **Retrieve Linked Development Artifacts:** Inspect the pull requests, commits, branches, deployments, and repositories returned alongside the work item context.
4. **Validate Evidence & Separate Supplementary Context:** Confirm every claim maps to an explicit `EvidenceReference`. Optionally call `get-recent-work-context` for supplementary awareness, never treating unlinked recent items as confirmed Jira dependencies.
5. **Compile Deterministic Handoff Brief:** Call `build-handoff-brief` with `workItemId` to produce factual findings, status classification, and the evidence-backed next action.
6. **Explain Uncertainty & Missing Context:** Surface any missing scopes, absent parent links, unlinked artifacts, or Graph errors explicitly.

## Guardrails

- Never invent Jira keys, statuses, relationships, pull request states, or URLs.
- Report insufficient evidence honestly when dependency or artifact context is unavailable.
- Never attempt Jira writes, issue transitions, assignments, or PR merges.
