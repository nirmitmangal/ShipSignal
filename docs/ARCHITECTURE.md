# ShipSignal System Architecture (Stage 3E)

ShipSignal (**"Know what will break before your release does."**) is a read-only Atlassian Forge Engineering Risk Command Center for Jira (`DETECT -> TRACE -> SIMULATE -> RECOMMEND -> EXPLAIN`).

---

## 1. High-Level Architecture

```
Jira Global Page (Custom UI: React 19 + Vite + Tailwind + @xyflow/react + Radix UI)
  │
  ├── Mock Mode   ──▶ FrontendMockAdapter (fixtures/mock/*.json)
  ├── Replay Mode ──▶ SharedReplayAdapter (src/shared/twg/replay-bundle.ts)
  └── Live Mode   ──▶ ForgeLiveBridgeAdapter (@forge/bridge invoke)
                         │
                         ▼
Forge Backend (nodejs24.x: src/backend/resolvers/index.ts & src/backend/actions/rovo-action.ts)
  │
  ├── ShipSignalService (Mock | Replay | Live)
  ├── LiveAdapter (api.asUser()):
  │     ├── Teamwork Graph Curated Queries (src/shared/graph/queries.ts)
  │     └── Read-only Jira REST v3 Fallback (/rest/api/3/search/jql, /rest/api/3/issue)
  ├── Shared Normalizer & Schemas (src/shared/twg/normalizer.ts, src/shared/schemas/*)
  └── Deterministic Intelligence Layer (src/shared/intelligence/*)
        ├── dependency-engine.ts   (bounded BFS, cycles, shared blockers, hierarchy separation)
        ├── risk-engine.ts         (8 explainable rules, no opaque 0-100 scores)
        ├── scenario-engine.ts     (0..60d exposure simulator, projectedReleaseDate: null)
        ├── recovery-planner.ts    (read-only P0/P1/P2 action ranking)
        ├── evidence-validator.ts  (composite sourceType::sourceId registry & provenance)
        ├── confidence.ts          (coverage-driven confidence assessment)
        └── workspace-snapshot.ts  (scanned vs unscanned workspace aggregation)
```

---

## 2. Core Architectural Principles

1. **Zero External AI & Zero External Databases:** All risk, blast-radius, simulation, and recovery logic runs deterministically in TypeScript (`src/shared/intelligence/`). No LLM calculates risk or invents dates.
2. **Strictly Read-Only:** `manifest.yml` declares only read scopes (`read:jira-work`, `read:jira-user`, `read:graph:*`) and `actionVerb: GET` across all 8 Rovo actions and MCP tools.
3. **Separated Hierarchy & Dependency Semantics:**
   - `BLOCKED_BY` (`fromId` blocked -> `toId` blocker) and `BLOCKS` (`fromId` blocker -> `toId` blocked) drive blast radius and risk.
   - `PARENT` and `CHILD` (`fromId` parent -> `toId` child) remain strictly hierarchy context and are never counted as blockers.
4. **Teamwork Graph + Jira Read-Only Fallback:**
   - Primary queries: `atlassianUserAssignedJiraWorkItems`, `jiraWorkItem`, `jiraWorkItemHierarchy` (`PARENT`, `BLOCKED_BY`), `jiraWorkItemDownstreamHierarchy` (`BLOCKS`, `CHILD`), `jiraWorkItemDevelopmentArtifacts`, and `atlassianUserWorkQuery` (unlinked recent context).
   - Fallback: When Teamwork Graph returns empty or lacks preview field support, `LiveAdapter` enriches `duedate`, `project`, `parent`, `subtasks` (`CHILD`), and `issuelinks` (`inwardIssue` -> `BLOCKED_BY`, `outwardIssue` -> `BLOCKS`) via read-only Jira REST APIs while tagging provenance accurately (`teamwork_graph` vs `jira_read_api`).
5. **Bounded Workspace Coverage:** `useWorkspaceIntelligence.ts` caps automatic context scanning at `DEFAULT_CONTEXT_SCAN_LIMIT = 8` via React Query (`useQueries`) and marks unloaded items explicitly as `Unverified` (`coverageStatus: 'unscanned'`, `overallSeverity: 'unknown'`).
6. **Rovo & MCP Reuse:** `src/backend/actions/rovo-action.ts` and `src/backend/mcp/tools.ts` delegate directly to the same `ShipSignalService` and `src/shared/intelligence/` functions used by the UI.
