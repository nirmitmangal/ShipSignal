# ShipSignal — Codegeist 2026 Bonus Prize Evidence

**Primary Category:** Apps for Software Teams  
**Targeted Bonus Categories:**
1. Best Apps with Teamwork Graph Integration
2. Best Agents (Rovo / Assignable Agent)
3. Best App with Atlassian MCP

*(Honesty note: Only implemented modules and verified behaviors are claimed below; live tenant Rovo/MCP execution on the free Jira site remains unverified live.)*

---

## 1. Best Apps with Teamwork Graph Integration

- **Curated Query Definitions:** [src/shared/graph/queries.ts](file:///d:/ShipSignal/src/shared/graph/queries.ts) defines `shipsignal_assigned_work`, `shipsignal_work_item_hierarchy`, `shipsignal_work_item_downstream`, `shipsignal_dev_artifacts`, and `shipsignal_recent_work` using Atlassian Teamwork Graph `requestTeamworkGraph`.
- **Live Adapter & Provenance:** [src/backend/services/live-adapter.ts](file:///d:/ShipSignal/src/backend/services/live-adapter.ts) executes Teamwork Graph queries via `api.asUser()`, classifies GraphQL validation/auth failures transparently, preserves `GraphQueryTrace` records, and falls back to read-only Jira REST (`asUser().requestJira(...)`) when Graph preview fields are unavailable.
- **Scopes & Verification:** 11 read-only `read:graph:*` scopes in [manifest.yml](file:///d:/ShipSignal/manifest.yml); normalized and tested across `Mock`, `Replay` ([src/shared/twg/replay-bundle.ts](file:///d:/ShipSignal/src/shared/twg/replay-bundle.ts)), and `Live` unit tests (`tests/`).

## 2. Best Agents (Rovo / Assignable Agent)

- **Forge Manifest Declarations:** [manifest.yml](file:///d:/ShipSignal/manifest.yml) declares `rovo:agent` (`shipsignal-agent`), `rovo:skill` (`shipsignal-handoff` -> [skills/shipsignal-handoff](file:///d:/ShipSignal/skills/shipsignal-handoff/SKILL.md)), and 8 read-only `action` modules (`actionVerb: GET`) backed by `rovo-action-fn`.
- **Shared Deterministic Engine Reuse:** [src/backend/actions/rovo-action.ts](file:///d:/ShipSignal/src/backend/actions/rovo-action.ts) routes `get-assigned-work-items`, `get-work-item-context`, `get-recent-work-context`, `build-handoff-brief`, `analyze-work-risk`, `analyze-dependency-blast-radius`, `simulate-blocker-delay`, and `get-recovery-plan` through the exact same `src/shared/intelligence/` engines used by the UI — returning `EvidenceReference` citations, confidence, and provenance without inventing scores or release dates.
- **Verification Status:** Verified locally via automated tests and `forge lint`; live Rovo Agent invocation inside a Rovo-enabled Jira Cloud tenant remains **unverified live**.

## 3. Best App with Atlassian MCP

- **MCP Module & Tool Registration:** [manifest.yml](file:///d:/ShipSignal/manifest.yml) declares `rovo:mcp` (`shipsignal-mcp`) exposing all 8 read-only actions, paired with [src/backend/mcp/tools.ts](file:///d:/ShipSignal/src/backend/mcp/tools.ts).
- **Read-Only Guardrails:** Every MCP tool is `actionVerb: GET`, executes via `asUser()`, and enforces deterministic evidence provenance (`Live`, `Replay`, or `Synthetic`).
- **Verification Status:** Verified via Zod schema checks, unit tests, and Forge manifest lint; live external MCP client invocation against the Jira tenant remains **unverified live**.
