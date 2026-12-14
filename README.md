# ShipSignal

**Turn Jira work into an evidence-backed map of blockers, parent hierarchy, linked code, and the next action.**

Built for **Atlassian Codegeist 2026** (*Apps for Software Teams*).

---

## What ShipSignal Does

- Displays Jira work items assigned to the active engineer.
- Traverses actual `PARENT` and `BLOCKED_BY` relationships via Atlassian Teamwork Graph (and read-only Jira fallback when needed).
- Discovers linked development artifacts (pull requests, commits, repositories) and keeps non-relational recent work separate.
- Anchors every factual finding and recommended next action to explicit `EvidenceReference` records in the **Signature Evidence Rail**.

## Target User

Software engineers handing off, picking up, or unblocking Jira work, and engineering leads triaging sprint dependencies.

## Architecture at a Glance

- **Forge Custom UI (`jira:globalPage`):** React + TypeScript + Vite built to `static/shipsignal/dist/`.
- **Forge Backend (`nodejs24.x`):** Shared `ShipSignalService` serving `@forge/resolver`, read-only Rovo `action` (`actionVerb: GET`), `rovo:agent`, `rovo:skill`, and `rovo:mcp`.
- **Shared Zod Schemas (`src/shared/schemas/`):** Strict validation for `DataMode` (`mock | live | replay`), `AssignedWorkItem`, `WorkItemRelationship`, `DevelopmentArtifact`, `RecentWorkContext`, `EvidenceReference`, `HandoffBrief`, `GraphQueryTrace`, and `ApiError`.

See [ARCHITECTURE.md](ARCHITECTURE.md) and [DESIGN.md](DESIGN.md) for full specifications.

---

## Requirements

- Node.js `>=20` (Note: `@forge/cli@16.1.0` requires `^22.23.4 || ^24.22.1 || >=26.12.1` for `forge` CLI execution)
- npm (`npm.cmd` in Windows PowerShell when execution policy restricts `npm.ps1`)
- No external API keys, external databases, or third-party AI provider keys are required.

---

## Local Installation & Verification

```bash
# Install pinned dependencies
npm install

# Validate and inspect synthetic Stage 0 fixture stubs
npm run seed
npm run validate:fixtures

# Typecheck, format check, and build Custom UI into static/shipsignal/dist/
npm run typecheck
npm run format:check
npm run build

# Start local Vite dev server using mock mode (no Forge auth required)
npm run dev
```

---

## Forge Development Setup & Deployment

1. Authenticate Forge CLI with your Atlassian developer account: `npx forge login`
2. Register the app ID in `manifest.yml`: `npx forge register`
3. Validate manifest syntax:
   - `npm run forge:lint` (on supported Node `^22.23.4 || ^24.22.1 || >=26.12.1`)
   - `npm run manifest:validate` (offline `@forge/manifest` schema validator)
4. Build and deploy to your Forge development environment:
   - `npm run forge:deploy`
   - `npx forge install`
5. Tunnel local changes during active development:
   - `npm run forge:tunnel`

---

## Known Access Conditions for Teamwork Graph, Rovo & MCP

- **Teamwork Graph Preview API:** Granular `read:graph:*` scopes and external repository connectors depend on tenant configuration. Missing scopes return empty or partial results rather than hard errors; ShipSignal surfaces explicit uncertainty states.
- **Rovo & Atlassian MCP:** External MCP client connections require Atlassian site-administrator activation. ShipSignal's primary workflow runs inside Jira (`jira:globalPage`) and in-product Rovo without requiring external MCP access.
