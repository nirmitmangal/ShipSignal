# ShipSignal

**Turn Jira work into an evidence-backed map of blockers, code, knowledge, and the next action.**

Built for **Atlassian Codegeist 2026** (*Apps for Software Teams*), targeting:
- **Best apps with Teamwork Graph integration**
- **Best Rovo / Assignable Agent**
- **Best app with Atlassian MCP**

---

## Why ShipSignal?

Engineers picking up or handing off a Jira ticket spend 20–40 minutes reconstructing context across parent Epics, `BLOCKED_BY` chains, open pull requests, failing staging deployments, and Confluence specs. Generic AI summaries hallucinate statuses or miss upstream blockers.

**ShipSignal enforces an Evidence-or-Silence contract:**
Every node in the dependency canvas, every claim in the Handoff Brief, and every Rovo/MCP tool response is backed by a verified `EvidenceRef` (`[EV-xx]`) validated by Zod (`BriefClaim.evidenceIds.min(1)`). Zero Jira writes, zero external databases, zero third-party AI APIs, and zero user-supplied API tokens.

---

## Architecture

```mermaid
flowchart LR
  User["Engineer in Jira / Rovo"] --> GlobalPage["jira:globalPage Custom UI<br/>(React + Vite + @xyflow/react)"]
  User --> RovoAgent["rovo:agent (shipsignal-agent)<br/>+ rovo:skill (SKILL.md)"]
  MCP["rovo:mcp (shipsignal-mcp)"] --> Actions["Read-Only Actions (actionVerb: GET)"]

  GlobalPage -- "@forge/bridge invoke()" --> Resolver["Forge Resolver (@forge/resolver)"]
  RovoAgent --> Actions
  Resolver --> Adapter["Data Mode Adapter (mock | live | replay)"]
  Actions --> Adapter

  Adapter -- "live" --> TWG["Teamwork Graph API (asUser)"]
  Adapter -- "live (fallback)" --> JiraRead["Jira Cloud Read API (GET only)"]
  Adapter -- "mock" --> MockData["src/data/mock/fixtures.ts"]
  Adapter -- "replay" --> ReplayData["src/data/replay/fixtures.ts"]
  Adapter --> BriefEngine["Deterministic Brief & Evidence Engine (Zod)"]
```

---

## Forge Modules (`manifest.yml`)

| Module | Key | Purpose |
| :--- | :--- | :--- |
| `jira:globalPage` | `shipsignal-workbench` | Primary Custom UI workbench under Jira Apps (`layout: native`) |
| `function` | `resolver` (`index.handler`) | Backend `@forge/resolver` handling `getAssignedWorkItems`, `getWorkItemMap`, `getRuntimeHealth` |
| `function` | `rovo-action-fn` (`rovo-actions.run`) | Read-only handler backing Rovo Agent, Skill, and MCP tools |
| `rovo:agent` | `shipsignal-agent` | Evidence-strict Rovo teammate with conversation starters |
| `rovo:skill` | `shipsignal-handoff` | Procedural workflow in `skills/shipsignal-handoff/SKILL.md` |
| `action` | `get-assigned-work-items` | `actionVerb: GET` — lists assigned Jira work items |
| `action` | `map-work-item-dependencies` | `actionVerb: GET` — traverses parent, `BLOCKED_BY`, PRs, commits, deployments, Confluence |
| `action` | `build-handoff-brief` | `actionVerb: GET` — compiles cited Handoff Brief + next action |
| `rovo:mcp` | `shipsignal-mcp` | Exposes the 3 `GET` actions via Atlassian MCP |

---

## Data Modes (`mock | live | replay`)

Configured at startup via `VITE_DATA_MODE=mock` (see `.env.example`) and **switchable at runtime** in the Top Context Bar:

- **`mock`** — Deterministic synthetic engineering scenarios (`PAY-412`, `PAY-429`, `AUTH-88`) requiring zero Atlassian authentication. Powers `npm run dev`.
- **`replay`** — Sanitized, redacted Teamwork Graph GraphQL payloads (`CORE-901`, `CORE-914` on `example.atlassian.net`) executed through the exact shared `twg-normalizer.ts` used in production.
- **`live`** — Executes `api.asUser().requestTeamworkGraph(...)` inside Forge (`nodejs24.x`) with read-only Jira `issuelinks`/parent fallback and honest per-scope diagnostics. Outside Jira, surfaces a clear `FORGE_BRIDGE_UNAVAILABLE` fallback without requesting personal tokens.

---

## Local Development & Verification

Use `npm.cmd` in Windows PowerShell if script execution policy blocks `npm.ps1`.

```bash
# Install dependencies (pinned in package-lock.json)
npm.cmd install

# Boot locally in mock mode (no Atlassian auth required)
npm.cmd run dev

# Typecheck & production Custom UI build (outputs to dist/ui)
npm.cmd run typecheck
npm.cmd run build

# Validate Forge manifest.yml using official @forge/manifest schema
npm.cmd run manifest:validate

# Official Forge CLI commands (requires Node ^22.23.4 || ^24.22.1 || >=26.12.1 and Forge login)
npm.cmd run forge:lint
npm.cmd run forge:register
npm.cmd run forge:deploy
npm.cmd run forge:install
```

---

## Keyboard Shortcuts

- `Ctrl+K` / `Cmd+K` or `/` — Open Command Palette (jump to Jira issues, `[EV-xx]` evidence, views, or modes)
- `1` / `2` / `3` — Switch between **Dependency Map**, **Handoff Brief**, and **Rovo & MCP**
- `E` — Toggle the **Signature Evidence Rail**
- `F` — Fit dependency graph to viewport
- `Esc` — Clear active node/evidence selection

---

## Honest Access & Preview API Notes

- **Teamwork Graph Preview API:** Missing granular scopes (`read:graph:*`) or unconfigured external connectors return empty or partial edges. ShipSignal displays exact per-scope `ScopeStatus` diagnostics rather than fabricating missing links.
- **External MCP Access Risk:** External MCP client connections require Atlassian administrator enablement. ShipSignal's primary workflow and demo operate 100% natively inside Jira (`jira:globalPage`) and in-product Rovo.
