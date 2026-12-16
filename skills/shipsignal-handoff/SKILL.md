---
name: shipsignal-handoff
description: Deterministic engineering risk, dependency blast-radius, blocker simulation, and read-only recovery guidance.
---

# ShipSignal Engineering Intelligence Skill

Use these strictly read-only tools whenever an engineer asks why work is risky, what a blocker affects, what happens if a blocker slips, or which recovery step to prioritize.

## When to Invoke Each Tool

1. **`get-assigned-work-items`**: List assigned Jira issues before selecting an investigation target.
2. **`analyze-work-risk`**: Evaluate deterministic rule-based risk signals, confidence, provenance, and missing context for a `workItemId`.
3. **`analyze-dependency-blast-radius`**: Trace bounded upstream blockers (`BLOCKED_BY`), downstream impact (`BLOCKS`), shared blockers, and cycles for a `workItemId` (with optional `maxDepth`).
4. **`simulate-blocker-delay`**: Model hypothetical exposure for a `blockerId` with integer `delayDays` (`0..60`) and optional `assumeSerialPropagation`. Never predict release dates.
5. **`get-recovery-plan`**: Return ranked read-only `P0`/`P1`/`P2` recovery actions grounded in evidence.
6. **`build-handoff-brief`** / **`get-work-item-context`** / **`get-recent-work-context`**: Compile handoff summaries or inspect raw normalized context and unlinked recent activity.

## Interpretation Rules

- **Severity (`critical | high | medium | low | unknown`)**: Never invent numeric scores. Treat `unknown` as unverified coverage, never as healthy/`low`.
- **Dependency Direction**: `BLOCKED_BY` (`blocked -> blocker`) and `BLOCKS` (`blocker -> blocked`) represent blocking dependencies. `PARENT` and `CHILD` are hierarchy only and must never be counted as blockers.
- **Incomplete Coverage & Confidence (`high | medium | low | unavailable`)**: Surface `permission_denied`, `partial`, `failed`, or truncated traversals explicitly and lower confidence accordingly.
- **Simulation**: Present `simulate-blocker-delay` as hypothetical exposure only (`projectedReleaseDate` is always `null`). Disclose serial-propagation assumptions and missing `dueDate` limitations.
- **Provenance & Citations**: Explicitly label `Live`, `Replay`, or `Synthetic` provenance and cite `sourceId` (and `sourceUrl` only when returned by the tool). Never perform or claim Jira writes.
