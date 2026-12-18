# Codegeist 2026 Devpost Submission Draft — ShipSignal

## Project Title
**ShipSignal**

## Tagline
Know what will break before your release does — an evidence-backed Engineering Risk Command Center for Jira.

## Primary Category
**Apps for Software Teams**

## Eligible Bonus Categories
- **Best Agents (Rovo / Assignable Agent)**
- **Best Apps with Teamwork Graph Integration**
- **Best App with Atlassian MCP**

*(Note: Best Marketplace Published App is not targeted unless published prior to submission.)*

---

## Inspiration
Engineering leads and senior developers spend hours piecing together Jira parent links, hidden `BLOCKED_BY` chains, unowned subtasks, and stalled pull requests across tabs before a release. Worse, generic AI summaries often hallucinate blocker relationships or invent release dates without citing verifiable records.

ShipSignal turns assigned Jira work into a deterministic, evidence-backed map of blockers, code artifacts, blast radius, and ranked recovery actions (`DETECT -> TRACE -> SIMULATE -> RECOMMEND -> EXPLAIN`).

## What It Does
- **Risk Radar Overview Strip:** Reports bounded workspace scan coverage (`Scanned X/Y`), critical blockers, high-risk items, shared bottlenecks, and explicit `Unverified / Unscanned` counts.
- **Risk-Aware Work Queue:** Filters and sorts assigned Jira work by risk severity (`Critical`, `High`, `Medium`, `Low`, `Unverified`), downstream impact count, Jira status, and priority.
- **Interactive Blast-Radius Canvas (`@xyflow/react`):** Traces multi-hop `BLOCKED_BY` / `BLOCKS` dependency chains separately from non-blocking `PARENT` / `CHILD` hierarchy, flags shared blockers, breaks and surfaces dependency cycles, and displays linked pull requests/commits/repositories.
- **Three-Tab Risk Inspector (`@radix-ui/react-tabs`):**
  1. **Risk & Evidence:** Explains 8 deterministic rule-based risk signals (`DIRECT_BLOCKED_BY`, `DOWNSTREAM_BLAST_RADIUS`, `UNASSIGNED_BLOCKER`, `STALE_BLOCKER`, `OVERDUE_WORK`, `PR_WAITING_REVIEW`, `MISSING_DEPENDENCY_CONTEXT`, `INCOMPLETE_GRAPH_COVERAGE`) with clickable `EvidenceReference` citations and explicit `Live` / `Replay` / `Synthetic` provenance.
  2. **Scenario Simulator:** Models `0..60` day hypothetical blocker delay exposure with explicit serial-propagation assumptions and limitations — never fabricating release dates (`projectedReleaseDate: null`).
  3. **Recovery Plan:** Ranks strictly read-only `P0` / `P1` / `P2` actions (`RESOLVE_CENTRAL_BLOCKER`, `REVIEW_BLOCKING_PR`, `REASSIGN_UNOWNED_BLOCKER`, `REQUEST_MISSING_DECISION`, `RECHECK_DOWNSTREAM_WORK`) grounded in verified evidence.
- **Rovo Agent, Skill, Actions & MCP:** Exposes all 8 read-only capabilities (`get-assigned-work-items`, `get-work-item-context`, `get-recent-work-context`, `build-handoff-brief`, `analyze-work-risk`, `analyze-dependency-blast-radius`, `simulate-blocker-delay`, `get-recovery-plan`) through `rovo:agent`, `rovo:skill`, `action` (`actionVerb: GET`), and `rovo:mcp`.

## How We Built It
- **Platform:** Atlassian Forge (`nodejs24.x` backend + `jira:globalPage` Custom UI).
- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, `@xyflow/react`, Radix UI (`dialog`, `popover`, `tabs`, `tooltip`), TanStack Query, Motion, Lucide, cmdk, and sonner.
- **Backend & Intelligence:** Shared Zod schemas (`src/shared/schemas/`), curated Teamwork Graph queries + read-only Jira REST fallback (`src/backend/services/live-adapter.ts`), and pure deterministic intelligence engines (`src/shared/intelligence/`).
- **Data & Verification:** Three runtime-switchable modes (`Mock`, `Replay`, `Live`) with zero external databases, zero external AI keys, and zero Jira write permissions. Verified locally with automated tests (`tsx --test`), TypeScript, ESLint, Vite build, Forge manifest validation, and a `180s` (`1920x1080`, `30fps`) Replay-mode product film (`KAN-5 -> KAN-4 -> KAN-6`).

## Atlassian Integration
- **Forge `jira:globalPage` & `@forge/bridge`:** Native Jira workspace integration with `asUser()` execution.
- **Teamwork Graph Curated Queries:** Uses `atlassianUserAssignedJiraWorkItems`, `jiraWorkItemHierarchy`, `jiraWorkItemDownstreamHierarchy`, `jiraWorkItemDevelopmentArtifacts`, and `atlassianUserWorkQuery` (with read-only Jira REST fallback when Graph preview fields are unavailable).
- **Rovo & MCP:** `shipsignal-agent` (`rovo:agent`), `shipsignal-handoff` (`rovo:skill`), 8 `GET` `action` modules, and `shipsignal-mcp` (`rovo:mcp`).

## Challenges We Ran Into
- Keeping `PARENT` / `CHILD` hierarchy visually and mathematically separate from `BLOCKED_BY` / `BLOCKS` dependencies so epics are never misclassified as blockers.
- Handling partial Teamwork Graph coverage, permission denials, cyclic Jira links, and unscanned items honestly (`Unknown` / `Unverified`) rather than silently treating missing data as healthy.
- Ensuring `@forge/manifest@13.10.0` compatibility alongside upcoming `app.rovo` advisories.

## Accomplishments That We're Proud Of
- Zero-hallucination evidence architecture: every signal, graph edge, simulation result, and recovery action traces back to a composite `sourceType::sourceId` `EvidenceReference`.
- Complete deterministic `Mock`, `Replay`, and `Live` adapter parity backed by `52` passing automated tests.

## What's Next
- Deploy the final release candidate to `production` (pending release approval), verify live Rovo Agent/MCP execution in a Rovo-enabled Jira Cloud tenant, and expand Teamwork Graph development-artifact coverage as preview fields stabilize.
