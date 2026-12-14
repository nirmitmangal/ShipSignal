# ShipSignal Architecture (Authoritative — Stage 0)

## 1. Project Objective

**ShipSignal** is an Atlassian Forge application for **Codegeist 2026 (Apps for Software Teams)** that turns assigned Jira work into an evidence-backed map of `PARENT` and `BLOCKED_BY` relationships, linked development artifacts, non-relational recent context, and an explicit handoff brief.

Every factual claim and recommended next action must trace to an explicit `EvidenceReference`. ShipSignal never invents relationships, artifacts, statuses, or permissions.

---

## 2. Target Users & Product Workflow

- **Primary Users:** Software engineers picking up, handing off, or triaging assigned Jira issues; engineering leads reviewing sprint blockers.
- **Core Workflow:**
  1. Engineer opens **ShipSignal** (`jira:globalPage`) inside Jira or queries the **ShipSignal Rovo Agent**.
  2. Engineer selects an assigned Jira work item (`getAssignedWorkItems()`).
  3. ShipSignal reads available Teamwork Graph context (`getWorkItemContext(workItemId)`), traverses `PARENT` and `BLOCKED_BY` edges, and discovers linked development artifacts (PRs, commits, repositories).
  4. Optional non-relational context (`getRecentWorkContext()`) is kept separate unless an actual Graph edge proves linkage.
  5. Engineer inspects the **Signature Evidence Rail** alongside the relationship map and exports an evidence-backed `HandoffBrief` (`buildHandoffBrief(workItemId)`), including explicit uncertainty notes when scopes or links are missing.

---

## 3. System Architecture

```mermaid
flowchart TB
  subgraph JiraHost["Jira Cloud / Rovo Platform"]
    JGP["jira:globalPage Custom UI<br/>static/shipsignal/dist/ (React + Vite + @xyflow/react)"]
    AGENT["rovo:agent (shipsignal-agent)<br/>+ rovo:skill (shipsignal-handoff)"]
    MCP["rovo:mcp (shipsignal-mcp)"]
  end

  subgraph ForgeRuntime["Atlassian Forge Hosted Runtime (nodejs24.x)"]
    RES["Forge Resolver (src/backend/resolvers/index.ts)"]
    ACT["Read-Only Rovo Actions (src/backend/actions/rovo-action.ts)"]
    SVC["ShipSignalService (src/backend/services/shipsignal-service.ts)"]
    ZOD["Shared Zod Contracts (src/shared/schemas/)"]
  end

  subgraph DataModes["DATA_MODE Adapter Layer (mock | live | replay)"]
    MOCK["Mock Adapter (fixtures/mock/)"]
    REPLAY["Replay Adapter (fixtures/recorded/)"]
    LIVE["Live Adapter (asUser Teamwork Graph + Jira Read API)"]
  end

  JGP -- "@forge/bridge invoke()" --> RES
  AGENT -- "GET actions + SKILL.md" --> ACT
  MCP -- "MCP tool bridge" --> ACT
  RES --> SVC
  ACT --> SVC
  SVC --> ZOD
  SVC --> MOCK
  SVC --> REPLAY
  SVC --> LIVE
```

### Why Forge Bridge & Functions Instead of a Separate Server

Using Atlassian Forge Custom UI (`@forge/bridge`) and Forge `nodejs24.x` functions eliminates external hosting, eliminates user-supplied API keys, preserves Atlassian-managed per-user OAuth (`asUser()`), and avoids data egress outside Atlassian's trust boundary.

**Explicit Non-Goals & Architectural Constraints:**
- **No custom REST endpoints.**
- **No SSE or WebSocket subsystem.**
- **No external LLM.**
- **No external database.**
- **No customer-content persistence.**
- **No Jira write permissions.**
- **MCP external access is optional** for the core demo; primary execution works natively inside Jira (`jira:globalPage`) and in-product Rovo.

---

## 4. Exact Directory Tree

```text
shipsignal/
  manifest.yml
  package.json
  package-lock.json
  tsconfig.json
  vite.config.ts
  eslint.config.js
  .prettierrc.json
  .gitignore
  .env.example
  README.md
  ARCHITECTURE.md
  DESIGN.md
  AGENTS.md
  skills/
    shipsignal-handoff/
      SKILL.md
  static/
    shipsignal/
      index.html
      src/
        main.tsx
        app/
          App.tsx
        components/
          StatusPill.tsx
        features/
          work-rail/
            WorkRailPlaceholder.tsx
          relationship-canvas/
            RelationshipCanvasPlaceholder.tsx
          evidence-rail/
            EvidenceRailPlaceholder.tsx
        hooks/
          useDataMode.ts
        lib/
          api/
            data-mode.ts
          format/
            date.ts
        styles/
          tokens.css
          globals.css
  src/
    index.ts
    rovo-action.ts
    shared/
      schemas/
        common.ts
        work.ts
        evidence.ts
        brief.ts
        index.ts
      graph/
        queries.ts
    backend/
      index.ts
      services/
        shipsignal-service.ts
      actions/
        rovo-action.ts
      mcp/
        tools.ts
      resolvers/
        index.ts
  fixtures/
    mock/
      assigned-work.json
      work-context-full.json
      empty-dependencies.json
      missing-artifacts.json
      permission-denied.json
      temporary-graph-failure.json
    recorded/
      sample-replay-stub.json
    schema/
      contracts.md
  scripts/
    seed.ts
    validate-fixtures.ts
    validate-manifest.mjs
    smoke.sh
  docs/
    stage-0-manifest-audit.md
```

---

## 5. Frontend Component Ownership (`static/shipsignal/src/`)

- `app/App.tsx`: Top-level shell, `MotionConfig reducedMotion="user"`, `DATA_MODE` switcher state, workbench layout.
- `features/work-rail/`: Assigned Jira work list, status/blocker filters, keyboard navigation.
- `features/relationship-canvas/`: `@xyflow/react` dependency canvas (`PARENT`, `BLOCKED_BY`, linked dev artifacts).
- `features/evidence-rail/`: Signature Evidence Rail linking every claim and edge to `EvidenceReference` cards.
- `components/`: Shared UI primitives (`StatusPill.tsx`, Radix wrappers).
- `hooks/`: React state/query hooks (`useDataMode.ts`).
- `lib/api/` & `lib/format/`: Mode initialization, Forge bridge invocation wrappers, date/key formatters.
- `styles/`: `tokens.css` (custom CSS variables) and `globals.css` (Tailwind v4 + React Flow base styles).

---

## 6. Backend Function & Service Ownership (`src/backend/`)

Forge bundler resolves handlers directly in `src/` (`index.handler`, `rovo-action.handler`), which thin-shim into `src/backend/`:
- `src/backend/services/shipsignal-service.ts`: Core `ShipSignalService` and `ShipSignalAdapter` orchestration (`mock | live | replay`). Stage 0 provides structural stubs only.
- `src/backend/resolvers/index.ts`: `@forge/resolver` endpoints (`getAssignedWorkItems`, `getWorkItemContext`, `getRecentWorkContext`, `buildHandoffBrief`, `getStageStatus`).
- `src/backend/actions/rovo-action.ts`: Shared read-only Rovo action dispatcher (`actionVerb: GET`).
- `src/backend/mcp/tools.ts`: `rovo:mcp` tool registry delegating to the identical `ShipSignalService`.

---

## 7. Shared Contracts & Schemas (`src/shared/schemas/`)

All response boundaries validate at runtime with Zod:
- `common.ts`: `DataModeSchema` (`mock | live | replay`), `ErrorCodeSchema`, `ApiErrorSchema`, `GraphQueryTraceSchema`, `AdapterContextSchema`.
- `evidence.ts`: `EvidenceSourceTypeSchema`, `EvidenceReferenceSchema`.
- `work.ts`: `AssignedWorkItemSchema` (nullable/optional unavailable fields), `WorkItemRelationshipSchema` (`PARENT | BLOCKED_BY`), `DevelopmentArtifactSchema`, `RecentWorkContextSchema`, `WorkItemContextSchema`.
- `brief.ts`: `HandoffBriefSchema` (every `BriefFinding` and `RecommendedNextAction` enforces `.min(1)` evidence references; explicit `uncertainty` object), `AssignedWorkItemsResponseSchema`, `RecentWorkContextResponseSchema`.
- `index.ts`: Barrel export + `ShipSignalAdapter` interface.

---

## 8. Teamwork Graph Query Strategy (`src/shared/graph/queries.ts`)

ShipSignal uses **verified Teamwork Graph curated queries** rather than raw unapproved Cypher:
- `atlassianUserAssignedJiraWorkItems` — assigned Jira issues for active user ARI.
- `jiraWorkItem` — direct work item lookup by ARI.
- `jiraWorkItemBlockedBy` — `BLOCKED_BY` traversal.
- `jiraWorkItemLinkedExternalPullRequests` — linked external pull requests.
- `atlassianUserRecentlyViewed` — recent work activity (strictly non-relational unless linked by an explicit Graph edge).

Live execution is deferred to Stage 2; Stage 0 registers the verified GraphQL documents and required read-only scopes.

---

## 9. Jira User-Context & Permission Strategy

- All Jira and Teamwork Graph calls execute strictly via `api.asUser()` (or `@forge/bridge` `requestTeamworkGraph()`), inheriting the active engineer's Atlassian permissions.
- Declared scopes in `manifest.yml` are strictly read-only (`read:jira-work`, `read:jira-user`, `read:graph:issue:jira`, `read:graph:issue-status:jira`, `read:graph:priority:jira`, `read:graph:project:jira`, `read:graph:user:atlassian`, `read:graph:pull-request:external`, `read:graph:repository:external`, `read:graph:commit:external`).
- Confluence scopes (`read:graph:page:confluence`) are intentionally omitted in Stage 0 until Confluence curated queries are explicitly added.

---

## 10. Rovo Agent, Skill, Action & MCP Integration Architecture

- `rovo:agent` (`shipsignal-agent`): Read-only analyst configured with evidence-citation instructions and 4 `GET` actions.
- `rovo:skill` (`shipsignal-handoff`): Defined in `skills/shipsignal-handoff/SKILL.md` with explicit action dependencies.
- `action` (`get-assigned-work-items`, `get-work-item-context`, `get-recent-work-context`, `build-handoff-brief`): Verified Forge `action` syntax (`actionVerb: GET`) backed by `rovo-action.handler`.
- `rovo:mcp` (`shipsignal-mcp`): Exposes the exact 4 read-only actions as MCP tools.
- **Metadata Compatibility Note:** Atlassian's upcoming Jan 5, 2027 `app.rovo` block (`tag: shipsig`, `description: Evidence-backed Jira work context and blocker analysis`, `keywords: [jira, blockers, handoffs]`) is rejected by stable `@forge/manifest@13.10.0` (`@forge/cli@16.1.0`). Logged in Decision Log and `docs/stage-0-manifest-audit.md`.

---

## 11. `DATA_MODE` Adapter Design

- `DataMode = 'mock' | 'live' | 'replay'`
- Startup mode initialized from `VITE_DATA_MODE` (defaults to `mock`).
- Runtime mode switchable via UI (`useDataMode`) without restarting the app.
- All three adapters implement `ShipSignalAdapter` (`getAssignedWorkItems`, `getWorkItemContext`, `getRecentWorkContext`, `buildHandoffBrief`).

---

## 12. Record / Replay Strategy

- `fixtures/recorded/` stores sanitized, schema-validated Teamwork Graph snapshots using synthetic domains (`example.atlassian.net`) and redacted IDs.
- Replay runs through the same Zod schemas and normalization contracts as `live` mode so offline validation tests production parsing behavior without customer data.

---

## 13. Error Handling

- Typed `ApiError` (`code`, `message`, `retryable`, `requestId`) and `GraphQueryTrace` (`outcome`: `success | empty | permission_denied | temporary_failure | not_implemented`).
- Missing scopes or empty Teamwork Graph responses degrade gracefully into `uncertaintyNotes` / `BriefUncertainty` rather than throwing uncaught exceptions or inventing data.

---

## 14. Privacy & Redaction Rules

- Zero customer emails, real tenant subdomains, account IDs, or tokens may be logged or committed.
- `scripts/validate-fixtures.ts` enforces synthetic markers and rejects non-example emails or `.atlassian.net` tenant URLs in committed fixtures.
- `.env` and `fixtures/recorded/*.raw.json` are excluded in `.gitignore`.

---

## 15. Runtime Configuration

- Forge runtime: `nodejs24.x`
- Custom UI static resource root: `static/shipsignal/dist` (built by Vite with `base: './'`)
- Local UI preview: Vite dev server (`http://localhost:5173`) running with `VITE_DATA_MODE=mock`.

---

## 16. npm Scripts & Forge Commands

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Start Vite local UI dev server in `mock` mode |
| `npm run build` | Build Custom UI bundle into `static/shipsignal/dist/` |
| `npm run typecheck` | Run TypeScript strict check (`tsc --noEmit`) |
| `npm run lint` | Run ESLint across shared, backend, frontend, and scripts |
| `npm run format` / `format:check` | Format / verify Prettier formatting |
| `npm run seed` | Validate and print summary of Stage 0 synthetic fixtures |
| `npm run validate:fixtures` | Validate fixture schemas and sanitization rules |
| `npm run manifest:validate` | Validate `manifest.yml` via installed `@forge/manifest` |
| `npm run forge:lint` | Run `forge lint` via `@forge/cli` (requires Node `^22.23.4 \|\| ^24.22.1 \|\| >=26.12.1`) |
| `npm run forge:tunnel` | Start Forge local tunnel |
| `npm run forge:deploy` | Build UI and deploy Forge app |
| `npm run smoke` | Run POSIX smoke verification (`scripts/smoke.sh`) |

---

## 17. Exact Environment Variables

- `VITE_DATA_MODE`: Startup adapter mode (`mock` | `live` | `replay`). Default in `.env.example` is `mock`. Zero secret env vars exist.

---

## 18. Per-Stage Allowed Edit Scope

- **Stage 0 (Current):** Foundation docs, configs, `manifest.yml`, `src/shared/`, `src/backend/` stubs, `static/shipsignal/` minimal branded shell, `fixtures/`, `scripts/`, `docs/`.
- **Stage 1:** Mock adapter implementation (`src/backend/services/`), complete mock-driven Custom UI (`static/shipsignal/src/features/`).
- **Stage 2:** Live Teamwork Graph & Jira Read API adapter, Replay normalizer, Forge resolver & Rovo action wiring.
- **Stage 3:** Relationship canvas, Evidence Rail bi-directional linking, Handoff Brief export polish.
- **Stage 4–5:** End-to-end verification, Forge site deploy checks, final Codegeist submission assets.

---

## 19. Risk Register

| Risk | Severity | Mitigation |
| :--- | :--- | :--- |
| Teamwork Graph Preview API field or scope variance across tenants | High | Graceful per-query `GraphQueryTrace`, explicit `uncertainty`, read-only Jira `issuelinks` fallback in Stage 2 |
| External MCP client access disabled by tenant admin | Medium | Primary experience works 100% inside Jira (`jira:globalPage`) and in-product Rovo Agent |
| `@forge/cli@16.1.0` Node engine gate (`^24.22.1`) vs host `v24.19.0` | Medium | Offline validation script (`npm run manifest:validate`) runs installed `@forge/manifest` directly |
| `app.rovo` metadata rejected by `@forge/manifest@13.10.0` | Low | Documented target `app.rovo` block (`tag: shipsig`) for upgrade when Forge CLI schema enables it |

---

## 20. Decision Log & Installed Packages

### Installed Packages (Pinned in `package-lock.json`)
- **Runtime:** `react@^19.1.0`, `react-dom@^19.1.0`, `@forge/bridge@^7.5.0`, `@forge/api@^8.6.0`, `@forge/resolver@^2.0.2`, `zod@^4.3.6`, `@tanstack/react-query@^5.108.7`, `@xyflow/react@^13.1.0`, `motion@^15.0.2`, `lucide-react@^1.91.0`, `cmdk@^1.1.1`, `sonner@^2.0.8`, `@radix-ui/react-dialog@^1.1.15`, `@radix-ui/react-popover@^1.1.15`, `@radix-ui/react-tabs@^1.1.13`, `@radix-ui/react-tooltip@^1.2.8`, `@fontsource/plus-jakarta-sans@^5.2.8`, `@fontsource/jetbrains-mono@^5.2.8`.
- **Dev:** `typescript@^5.8.3`, `vite@^6.3.5`, `@vitejs/plugin-react@^4.6.0`, `tailwindcss@^4.1.18`, `@tailwindcss/vite@^4.1.18`, `prettier@^3.8.3`, `eslint@^10.2.0`, `@eslint/js@^10.0.1`, `typescript-eslint@^8.58.0`, `eslint-plugin-react-hooks@^7.0.1`, `eslint-plugin-react-refresh@^0.5.2`, `tsx@^4.21.0`, `@forge/cli@^16.1.0`, `@types/node@^24.0.0`, `@types/react@^19.1.0`, `@types/react-dom@^19.1.0`.

### Decision Log
| ID | Decision | Rationale |
| :--- | :--- | :--- |
| **DEC-001** | Build Custom UI with Vite (`static/shipsignal/dist/`) and thin `src/` Forge entry shims (`src/index.ts`, `src/rovo-action.ts`) | Preserves clean `src/backend/` architecture while satisfying Forge's requirement that `function.handler` resolve inside `src/`. |
| **DEC-002** | Use Forge `action` module (`actionVerb: GET`) rather than `rovo:action` | Verified directly in `@forge/manifest@13.10.0` `SUPPORTED_MODULES` and `manifest.d.ts`: Rovo actions use `modules.action`. |
| **DEC-003** | Omit `app.rovo` from active `manifest.yml` until `@forge/manifest` stable adds it | `@forge/manifest@13.10.0` fails validation on `app.rovo`; required Jan 5, 2027 values (`tag: shipsig`) are recorded in comments and `docs/stage-0-manifest-audit.md`. |
| **DEC-004** | Bundle `@fontsource/plus-jakarta-sans` and `@fontsource/jetbrains-mono` locally | Avoids external font CDN egress blocked by Forge Custom UI CSP when `permissions.external` is omitted. |
| **DEC-005** | Keep Stage 0 adapters strictly structural (`NOT_IMPLEMENTED_STAGE_0`) | Enforces honest boundaries without pretending live Teamwork Graph integration exists before Stage 2. |
