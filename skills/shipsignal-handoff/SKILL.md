---
name: shipsignal-handoff
description: Traverses Jira parent and BLOCKED_BY links plus dev artifacts into an evidence-cited engineering handoff brief.
---

# ShipSignal Handoff Skill

Use this workflow whenever an engineer asks to understand blockers, development status, knowledge context, or next actions for an assigned Jira work item.

## Procedure

1. **Discover Assigned Work (if no key provided):**
   - Call `get-assigned-work-items` to list Jira issues assigned to the active engineer.
2. **Traverse Graph & Artifacts:**
   - Call `map-work-item-dependencies` with `issueKeyOrId`.
   - Inspect parent work items, `BLOCKED_BY` / `BLOCKS` edges, linked external pull requests, commits, deployments, and Confluence pages.
3. **Compile Cited Handoff Brief:**
   - Call `build-handoff-brief` with `issueKeyOrId`.
   - Present the structured brief with **exact `[EV-xx]` citations** on every factual claim.

## Strict Grounding Rules

- Never invent a blocker, PR status, commit SHA, Confluence page, or next action that is not backed by an `EvidenceRef` in `evidenceIndex`.
- Always report any `empty_or_ungranted` or `preview_unavailable` entries from `scopeDiagnostics` honestly.
- Never attempt or suggest Jira write mutations through ShipSignal actions.
