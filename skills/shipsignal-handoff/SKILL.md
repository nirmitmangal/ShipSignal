---
name: shipsignal-handoff
description: Traverses Jira PARENT and BLOCKED_BY links plus development artifacts into an evidence-backed handoff brief.
---

# ShipSignal Handoff Skill

Use this read-only procedure whenever an engineer asks for work context, blockers, linked PRs/repositories, or a handoff brief.

## Procedure

1. **Discover Assigned Work:** Call `get-assigned-work-items` to list Jira issues assigned to the engineer.
2. **Traverse Dependencies & Artifacts:** Call `get-work-item-context` with `workItemId` to inspect `PARENT` and `BLOCKED_BY` relationships and linked development artifacts.
3. **Check Recent Context (Non-Relational):** Optionally call `get-recent-work-context`. Never treat recent work as a causal dependency unless an explicit Graph edge links them.
4. **Compile Evidence-Backed Brief:** Call `build-handoff-brief` with `workItemId` and cite every factual finding and recommended next action with its exact evidence reference.

## Guardrails

- Never invent Jira keys, statuses, relationships, or PR URLs.
- Report uncertainty explicitly when scopes or artifacts are missing.
- Never attempt Jira write operations.
