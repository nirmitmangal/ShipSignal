# ShipSignal Architecture (Authoritative — Stage 0)

> **Status:** Authoritative baseline from Stage 1 onward. Any consequential architectural change must be appended to the **Decision Log** below.

## 1. Mission & Competition Alignment

**ShipSignal** turns Jira work into an evidence-backed map of blockers, parent hierarchy, linked development artifacts, Confluence knowledge, and the single clearest next action.

- **Primary Target:** Atlassian Codegeist 2026 — *Apps for Software Teams*
- **Bonus Targets:**
  1. *Best apps with Teamwork Graph integration*
  2. *Best Rovo / Assignable Agent*
  3. *Best app with Atlassian MCP*

### Non-Negotiable Core Invariants

1. **Evidence-Grounded Truth:** Every factual claim in the dependency canvas, handoff brief, or Rovo action output **must** cite at least one verified `EvidenceRef` (`[EV-xx]`). ShipSignal never fabricates relationships, development artifacts, issue statuses, timestamps, or user permissions.
2. **Read-Only Safety:** ShipSignal performs **zero Jira write operations** (`GET` / read-only scopes and `actionVerb: GET` actions only).
3. **Zero External Infrastructure:** No external database, no external AI provider, no separate hosted backend, and no external credentials or personal API tokens. All authentication is Atlassian-managed via Forge (`asUser()`).
4. **Access-Risk Resilience:** External MCP client connections require Atlassian administrator activation. Therefore, the primary Codegeist demo and user workflow run **natively inside Jira (`jira:globalPage`)** and via the **in-product Rovo Agent / Skill**, while `rovo:mcp` exposes the same read-only `action` tools for environments where MCP is enabled.

---

## 2. System Architecture

```mermaid
flowchart TB
  subgraph JiraCloud["Atlassian Cloud / Jira Workspace"]
    JGP["jira:globalPage Custom UI<br/>(React 19 + Vite + @xyflow/react)"]
    ROVO["Rovo Agent (shipsignal-handoff-agent)<br/>+ rovo:skill (SKILL.md)"]
    MCP["rovo:mcp Server<br/>(shipsignal-mcp)"]
  end

  subgraph ForgeRuntime["Atlassian Forge Hosted Runtime (nodejs24.x)"]
    RES["Forge Custom UI Resolver<br/>(@forge/resolver)"]
    ACT["Read-Only Rovo Actions<br/>(actionVerb: GET)"]
    CORE["Deterministic Evidence & Brief Engine<br/>(Zod-validated Shared Core)"]
    BRIDGE["Data Mode Adapter<br/>mock | live | replay"]
  end

  subgraph AtlassianData["Atlassian Platform APIs (asUser)"]
    TWG["Teamwork Graph API<br/>requestTeamworkGraph() (Curated Queries)"]
    JIRA_READ["Jira Cloud Read API<br/>(Read-only supplement for issue links/hierarchy)"]
  end

  subgraph LocalAssets["Bundled Deterministic Fixtures"]
    MOCK["Synthetic Engineering Dataset<br/>(src/data/mock/)"]
    REPLAY["Sanitized Captured TWG Payloads<br/>(src/data/replay/)"]
  end

  JGP -- "@forge/bridge invoke()" --> RES
  JGP -- "@forge/bridge requestTeamworkGraph() (optional direct)" --> TWG
  ROVO -- "invokes actions + follows SKILL.md" --> ACT
  MCP -- "exposes action tools" --> ACT

  RES --> BRIDGE
  ACT --> BRIDGE
  BRIDGE --> CORE
  BRIDGE -- "DATA_MODE=live" --> TWG
  BRIDGE -- "DATA_MODE=live (read-only fallback)" --> JIRA_READ
  BRIDGE -- "DATA_MODE=mock" --> MOCK
  BRIDGE -- "DATA_MODE=replay" --> REPLAY
```

---

## 3. Data Architecture & Adapter Contract

### 3.1 Runtime `DATA_MODE` Contract

All UI and backend data access flows through a single typed adapter contract parameterized by:

```ts
export type DataMode = 'mock' | 'live' | 'replay';
```

- **`mock`**: Deterministic synthetic engineering dataset representing realistic multi-repo software delivery work (assigned Jira issues, parent Epics, `BLOCKED_BY` chains, linked PRs, commits, deployments, and Confluence specs/runbooks). Requires zero Atlassian authentication and powers `npm run dev`.
- **`live`**: Executes real current-user requests inside Forge via `api.asUser().requestTeamworkGraph(...)` (and `@forge/bridge` where appropriate), with read-only Jira fallback (`api.asUser().requestJira(...)`) solely for documented issue-link / parent fields when a Teamwork Graph curated field is unavailable or missing a scope.
- **`replay`**: Reads sanitized, committed, redacted Teamwork Graph JSON snapshots (`src/data/replay/`) through the **exact same GraphQL-to-domain normalizer** used by `live` mode. Guarantees deterministic verification of Teamwork Graph parsing without leaking customer data or requiring live cloud access during offline review.

### 3.2 Startup Default vs. Runtime Switching

- `VITE_DATA_MODE=mock` sets the **initial startup mode** when running locally via Vite.
- When running inside an Atlassian Forge Custom UI frame (detected safely via `@forge/bridge` `view.getContext()`), the app can default or switch to `live`, while always allowing the user to switch between `mock`, `live`, and `replay` at runtime via the Top Context Bar mode switcher (persisted in React state / `sessionStorage`).
- If `live` mode is selected outside a Forge runtime (e.g., `localhost` Vite dev server), the adapter reports an honest, structured `FORGE_BRIDGE_UNAVAILABLE` diagnostic state rather than failing silently or faking live data.

### 3.3 Transport Constraint

- **Zero custom HTTP/REST/SSE/WebSocket endpoints.**
- Communication happens strictly via:
  - `@forge/bridge` (`invoke`, `view.getContext`, `requestTeamworkGraph`)
  - `@forge/resolver` backend handlers
  - `@forge/api` (`api.asUser().requestTeamworkGraph`, read-only `api.asUser().requestJira`)
  - Forge `action` handlers invoked by `rovo:agent` / `rovo:mcp`

---

## 4. Atlassian Forge Modules & Verified API Surface

### 4.1 Manifest Modules (`manifest.yml`)

| Module | Key | Purpose |
| :--- | :--- | :--- |
| `jira:globalPage` | `shipsignal-workbench` | Primary interactive workbench under Jira Apps (`layout: native`, Custom UI `resource: main`, `resolver.function: resolver`) |
| `function` | `resolver` | Node.js `nodejs24.x` Forge resolver serving Custom UI bridge invocations |
| `function` | `rovo-action-fn` | Node.js `nodejs24.x` Forge handler backing read-only Rovo actions |
| `rovo:agent` | `shipsignal-agent` | Assignable / interactive Rovo teammate with evidence-strict prompt, `conversationStarters`, `actions`, and `skills` |
| `rovo:skill` | `shipsignal-handoff` | `SKILL.md` procedural workflow + tool dependencies (`dependencies.tools` as action key strings) |
| `action` | `get-assigned-work-items` | `actionVerb: GET` — lists assigned Jira work items for user context |
| `action` | `map-work-item-dependencies` | `actionVerb: GET` — traverses parent + `BLOCKED_BY` + dev/knowledge links |
| `action` | `build-handoff-brief` | `actionVerb: GET` — produces evidence-cited handoff brief JSON + markdown |
| `rovo:mcp` | `shipsignal-mcp` | Exposes the three `GET` actions as MCP tools (`name` ≤ 30 chars) |

### 4.2 Teamwork Graph Curated Queries & Scopes (Preview API)

ShipSignal uses **verified Teamwork Graph curated queries** and **granular read-only scopes**:

- **Documented Curated Queries Used:**
  - `atlassianUserAssignedJiraWorkItems(userId: $userId, first: $first)` — fetches `JiraWorkItem` nodes assigned to the active user.
  - `jiraWorkItem(id: $id)` — direct ARI lookup for `key`, `summary`, `status`, `webUrl`.
  - `jiraWorkItemLinkedExternalPullRequests(id: $id, first: $first)` — fetches `ExternalPullRequest` nodes linked to the work item.
  - `jiraWorkItemLinkedExternalCommits(id: $id, first: $first)` — fetches `ExternalCommit` nodes linked to the work item.
  - `jiraWorkItemLinkedExternalDeployments(id: $id, first: $first)` — fetches `ExternalDeployment` nodes linked to the work item.
  - `jiraWorkItemLinkedConfluencePages(id: $id, first: $first)` — fetches `ConfluencePage` nodes linked to the work item.
  - `jiraWorkItemBlockedBy(id: $id, first: $first)` — traverses blocking `JiraWorkItem` dependencies (with explicit schema-availability checks and read-only Jira `issuelinks` fallback when preview fields return empty or unsupported on a tenant).

- **Granular Read-Only Scopes (`permissions.scopes`):**
  - `read:graph:issue:jira`
  - `read:graph:project:jira`
  - `read:graph:page:confluence`
  - `read:graph:pull-request:external`
  - `read:graph:commit:external`
  - `read:graph:deployment:external`
  - `read:graph:user:atlassian`
  - `read:graph:team:atlassian`
  - `read:jira-work` (read-only Jira REST fallback for parent / `Blocks` issue links)
  - `read:jira-user` (read-only user context lookup when needed)

- **Partial-Scope & Preview Degradation Rule:** Per Teamwork Graph documentation, missing scopes or unconfigured external connectors return empty/partial nodes rather than hard failures. ShipSignal surfaces a per-domain `ScopeAvailability` diagnostic (`available` | `empty_or_ungranted` | `preview_unavailable`) in the UI and brief so engineers always know what was checked vs. ungranted.

---

## 5. Shared Schema & Evidence Engine (`src/shared/`)

All data crossing the adapter, UI, and Rovo actions conforms to strict Zod schemas in `src/shared/schemas.ts`:

- `WorkItemNode`: `id` (ARI), `key`, `summary`, `issueType`, `status`, `statusCategory`, `priority`, `assignee`, `updatedAt`, `webUrl`, `parentId`, `evidenceIds`.
- `DependencyEdge`: `id`, `sourceId`, `targetId`, `relation` (`BLOCKED_BY` | `BLOCKS` | `PARENT_OF` | `IMPLEMENTS` | `DEPLOYED_BY` | `DOCUMENTS`), `label`, `evidenceIds`.
- `DevArtifactNode`: `id` (ARI or deterministic ID), `kind` (`pull_request` | `commit` | `deployment` | `confluence_page`), `title`, `subtitle` (repo/branch/space/env), `state`, `author`, `updatedAt`, `webUrl`, `evidenceIds`.
- `EvidenceRef`: `id` (`EV-01`, `EV-02`, ...), `sourceType` (`teamwork_graph` | `jira_read_api` | `mock_fixture` | `replay_capture`), `sourceLabel`, `queryOrEndpoint`, `ariOrKey`, `excerpt`, `capturedAt`, `webUrl`, `scopeRequired`, `verified`.
- `BriefClaim`: `id`, `section`, `statement`, `severity` (`critical` | `attention` | `info` | `ready`), `evidenceIds` (Zod `.min(1)` enforced!), `relatedNodeIds`.
- `HandoffBrief`: `workItemKey`, `generatedAt`, `dataMode`, `headline`, `claims`, `recommendedNextAction`, `markdown`, `scopeDiagnostics`, `evidenceIndex`.

**Hard Validation Rule:** `BriefClaim.evidenceIds` enforces `.min(1)` in Zod. Any claim lacking a valid `EvidenceRef` in `evidenceIndex` is rejected by the deterministic brief builder.

---

## 6. Security & Privacy Posture

1. **Authentication:** 100% Atlassian-managed (`asUser()`). No API keys, OAuth secrets, or PATs stored or requested.
2. **Input Validation:** Every Forge resolver payload and Rovo action input is validated with Zod before execution.
3. **Output Redaction:** Replay fixtures and error logs strip tenant domains, emails, and tokens; error responses return safe structured codes without stack traces.
4. **No External Egress:** `permissions.external` is omitted completely—zero external fetch calls.

---

## 7. Decision Log

| ID | Date | Decision | Rationale |
| :--- | :--- | :--- | :--- |
| **DEC-001** | 2026-12-13 | Use Atlassian Forge Custom UI (`jira:globalPage` with `layout: native`) + React 19 + Vite + Tailwind CSS + `@xyflow/react` | Custom UI supports `@xyflow/react` dependency graphs, `cmdk` command palette, keyboard shortcuts, and the Signature Evidence Rail cleanly inside Jira. |
| **DEC-002** | 2026-12-13 | Single deterministic Shared Core (`src/shared/`) compiled into both Custom UI and Forge `nodejs24.x` functions | Guarantees identical Zod validation, evidence-citation enforcement, and handoff brief generation across Jira UI, Rovo Agent, and `rovo:mcp`. |
| **DEC-003** | 2026-12-13 | `DATA_MODE = mock \| live \| replay` with `VITE_DATA_MODE=mock` startup default and runtime switcher | Enables frictionless zero-auth local development (`npm run dev`), deterministic replay of sanitized Teamwork Graph payloads, and live Forge `asUser().requestTeamworkGraph()` execution. |
| **DEC-004** | 2026-12-13 | Pair Teamwork Graph curated queries with read-only Jira `issuelinks`/parent fallback (`read:jira-work`) | Teamwork Graph is a Preview API whose curated fields or connector scopes vary per site; a read-only Jira fallback preserves factual parent/`BLOCKED_BY` traversal without inventing data. |
| **DEC-005** | 2026-12-13 | Keep all Rovo actions strictly `actionVerb: GET` and mirror them in `rovo:mcp` | Satisfies the "No Jira write operations" rule and mitigates external MCP admin-activation risk by making Jira + Rovo Agent self-contained. |
| **DEC-006** | 2026-12-13 | Enforce `.min(1)` `evidenceIds` on every `BriefClaim` at the Zod schema boundary | Turns "every factual claim must be supported by an evidence reference" into a compile-time and runtime invariant rather than a UI convention. |
| **DEC-007** | 2026-12-13 | Validate `manifest.yml` against installed `@forge/manifest` schema (`rovo:skill.dependencies.tools` as string array, `app.description` without unsupported `app.rovo`) | Verified directly against `@forge/manifest` v16 JSON schema; `scripts/validate-manifest.mjs` runs official `@forge/manifest` validation even when host Node `v24.19.0` is below `@forge/cli` `^24.22.1` engine gate. |
