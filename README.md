# ShipSignal

**Know what will break before your release does.**

An evidence-backed **Engineering Risk Command Center** for Jira (`DETECT -> TRACE -> SIMULATE -> RECOMMEND -> EXPLAIN`), built for **Atlassian Codegeist 2026** (*Apps for Software Teams*).

---

## Core Capabilities

- **Risk Radar Overview:** Tracks bounded workspace scan coverage (`Scanned X/Y`), critical blockers, high-risk issues, shared bottlenecks, and explicit `Unverified / Unscanned` counts.
- **Risk-Aware Work Queue:** Filters and sorts assigned Jira work by deterministic severity (`Critical`, `High`, `Medium`, `Low`, `Unverified`), downstream impact, status, and priority.
- **Dependency Blast-Radius Canvas (`@xyflow/react`):** Traces multi-hop `BLOCKED_BY` / `BLOCKS` dependencies separately from non-blocking `PARENT` / `CHILD` hierarchy, flags shared blockers, breaks dependency cycles, and surfaces linked pull requests, commits, branches, and deployments.
- **Three-Tab Risk Inspector (`@radix-ui/react-tabs`):**
  - **Risk & Evidence:** Evaluates 8 deterministic rules (`DIRECT_BLOCKED_BY`, `DOWNSTREAM_BLAST_RADIUS`, `UNASSIGNED_BLOCKER`, `STALE_BLOCKER`, `OVERDUE_WORK`, `PR_WAITING_REVIEW`, `MISSING_DEPENDENCY_CONTEXT`, `INCOMPLETE_GRAPH_COVERAGE`) with clickable composite `EvidenceReference` citations (`sourceType::sourceId`) and `Live` / `Replay` / `Synthetic` provenance.
  - **Scenario Simulator:** Models `0..60` day hypothetical blocker slip exposure with explicit assumptions and limitations (`projectedReleaseDate` is always `null`).
  - **Recovery Plan:** Ranks read-only `P0` / `P1` / `P2` actions (`RESOLVE_CENTRAL_BLOCKER`, `REVIEW_BLOCKING_PR`, `REASSIGN_UNOWNED_BLOCKER`, `REQUEST_MISSING_DECISION`, `RECHECK_DOWNSTREAM_WORK`) with zero Jira writes.
- **Rovo Agent, Skill, Actions & MCP:** Exposes 8 strictly read-only (`actionVerb: GET`) tools sharing the exact same deterministic intelligence engines (`src/shared/intelligence/`).

---

## Technology Stack

- **Platform:** Atlassian Forge (`nodejs24.x`, `jira:globalPage`, `rovo:agent`, `rovo:skill`, `action`, `rovo:mcp`)
- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, `@xyflow/react`, Radix UI (`dialog`, `popover`, `tabs`, `tooltip`), TanStack Query, Motion, Lucide, `cmdk`, `sonner`
- **Backend & Schemas:** `@forge/api`, `@forge/bridge`, `@forge/resolver`, Zod
- **Zero External Dependencies:** No external database, no external AI API, and no Jira write scopes.

---

## Local Setup & Verification

```bash
# Install pinned dependencies
npm install

# Validate synthetic/recorded Stage 0 fixtures
npm run validate:fixtures

# Run formatting, tests (52 tests), typecheck, lint, and production Vite build
npm run format:check
npm run test
npm run typecheck
npm run lint
npm run build

# Validate Forge manifest offline and with Forge CLI
npm run manifest:validate
npm run forge:lint

# Start local Vite dev server (Mock & Replay modes; no Forge auth required)
npm run dev
```

*(In Windows PowerShell, use `npm.cmd` and `forge.cmd` if script execution policy blocks `.ps1` shims.)*

---

## Forge Deployment & Jira Installation

1. Authenticate Forge CLI: `forge login`
2. Build Custom UI and deploy to development: `npm run forge:deploy` (or `npm.cmd run build` then `forge.cmd deploy -e development`)
3. Install or upgrade on your Jira site: `forge install --site <your-site>.atlassian.net --product jira --environment development` (or `forge install --upgrade`)
4. Tunnel during development: `npm run forge:tunnel`

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), [docs/EVALUATION.md](docs/EVALUATION.md), [docs/SECURITY_REVIEW.md](docs/SECURITY_REVIEW.md), and [docs/RELEASE_READINESS.md](docs/RELEASE_READINESS.md) for detailed audits.

---

## Known Limitations

- **Current Deployed Tenant State:** The `shipsignaldev.atlassian.net` installation (`ca2a2019-007f-4fff-a65b-8156207bf941`) runs Forge `development` Major Version `2` (latest deployment `2026-12-18T12:08:07Z`), and `production` has not been updated since `2026-12-14`. Live Rovo Agent/MCP execution on the free tenant remains unverified live.
- **Teamwork Graph & External MCP:** Teamwork Graph is a Preview API whose fields/scopes vary by tenant; external MCP clients require site-administrator enablement.
- **Simulation Scope:** Scenario simulation models dependency exposure only and never fabricates release dates (`projectedReleaseDate: null`).
- **Demo Media:** The final 180-second Codegeist product film (`ShipSignal_Codegeist_2026_Master.mp4`) demonstrates the verified Replay workflow (`KAN-5 -> KAN-4 -> KAN-6`, explicitly labeled `Replayed Data` / `REPLAYED`) and is excluded from Git tracking.
