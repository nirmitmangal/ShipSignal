# ShipSignal Security & Reliability Review (Stage 3E — Pass D)

This targeted review inspects the actual Stage 3C/3D codebase (`manifest.yml`, `src/backend/`, `src/shared/`, `static/shipsignal/src/`). It does **not** claim formal security certification.

## Summary Verification

- **Jira write scopes:** None (`0` write scopes in `manifest.yml`).
- **Mutating Rovo actions:** None (all `8` actions declare `actionVerb: GET`; `SHIPSIGNAL_MCP_TOOLS` enforces `actionVerb: 'GET'`).
- **External AI / External DB:** None.

---

## Findings & Mitigations

### 1. Read-Only Jira & Teamwork Graph Scopes
- **Severity:** Info (Control Verified)
- **Source file:** `manifest.yml` (`permissions.scopes`)
- **Actual evidence:** Only read scopes are declared (`read:jira-work`, `read:jira-user`, `read:graph:issue:jira`, `read:graph:issue-status:jira`, `read:graph:priority:jira`, `read:graph:project:jira`, `read:graph:user:atlassian`, `read:graph:pull-request:external`, `read:graph:repository:external`, `read:graph:commit:external`, `read:graph:branch:external`, `read:graph:deployment:external`, `read:graph:page:confluence`).
- **Potential impact:** Prevents accidental or prompt-injected Jira/Confluence mutations.
- **Status:** Verified; no fix needed.

### 2. Rovo Action & MCP Input/Output Validation
- **Severity:** Low (Mitigated)
- **Source files:** `src/backend/actions/rovo-action.ts`, `src/backend/mcp/tools.ts`, `src/backend/resolvers/index.ts`
- **Actual evidence:** All 4 intelligence actions validate payloads via strict Zod schemas (`AnalyzeWorkRiskInputSchema`, `AnalyzeBlastRadiusInputSchema`, `SimulateBlockerDelayInputSchema`, `GetRecoveryPlanInputSchema`) and validate responses against `*OutputSchema` / `ApiErrorSchema`. `dispatchMcpTool()` rejects unknown tool keys with `INVALID_INPUT`.
- **Potential impact:** Prevents malformed tool calls, out-of-range delays (`0..60`), or unbounded `maxDepth` (`1..10`) / `maxNodes` (`1..100`) arguments.
- **Status:** Verified in `tests/stage3c-rovo-mcp.test.ts`.

### 3. Identity & Tenant Context Authorization
- **Severity:** Medium (Handled via Forge `asUser()`)
- **Source files:** `src/backend/services/live-adapter.ts`, `src/backend/resolvers/index.ts`
- **Actual evidence:** All live Jira REST and Teamwork Graph calls use `@forge/api`'s `api.asUser()`, executing strictly under the active Jira user's permissions. Missing identity ARI fails closed with `IDENTITY_ARI_UNAVAILABLE` rather than falling back to another user or mock data.
- **Potential impact:** Prevents cross-user privilege escalation.
- **Status:** Verified in unit tests; live tenant `asUser()` execution for Stage 3A–3C awaits post-deployment Pass J verification.

### 4. Untrusted External URLs & Issue Content Sanitization
- **Severity:** Medium (Mitigated)
- **Source file:** `src/shared/twg/normalizer.ts` (`safeExternalUrl`), React JSX text rendering
- **Actual evidence:** `safeExternalUrl()` permits only `http:` and `https:` URLs and rejects `javascript:`, `data:`, or malformed strings. UI components render issue summaries and titles as React text nodes without `dangerouslySetInnerHTML`.
- **Potential impact:** Mitigates stored XSS via crafted Jira summaries or Teamwork Graph URLs.
- **Status:** Verified in `tests/stage2-integration.test.ts`.

### 5. Secret Hygiene, Redaction & Error Boundaries
- **Severity:** Low (Mitigated)
- **Source files:** `src/backend/services/live-adapter.ts`, `src/backend/actions/rovo-action.ts`, `scripts/validate-fixtures.ts`, `.gitignore`
- **Actual evidence:** No API keys or authorization headers are stored, logged, or returned. `toSafeApiError()` and transport wrappers return sanitized `ApiError` objects without raw stack traces or tokens. `validate-fixtures.ts` checks fixtures against non-example emails and tenant domains.
- **Potential impact:** Prevents accidental credential leakage in Forge logs or client responses.
- **Status:** Verified.

### 6. Graph Traversal, Cycle, Pagination & Workspace Scan Bounds
- **Severity:** Medium (Mitigated)
- **Source files:** `src/shared/intelligence/dependency-engine.ts`, `src/shared/twg/normalizer.ts`, `static/shipsignal/src/hooks/useWorkspaceIntelligence.ts`
- **Actual evidence:** BFS traversal is bounded (`DEFAULT_MAX_TRAVERSAL_DEPTH = 5`, `DEFAULT_MAX_TRAVERSAL_NODES = 50`) with explicit `visited` duplicate suppression and active-path cycle detection (`cyclesDetected`). `paginateTwgConnection()` caps pagination at `MAX_PAGINATION_PAGES = 10` and detects repeated cursors. Frontend workspace scanning caps automatic context fetches at `DEFAULT_CONTEXT_SCAN_LIMIT = 8`.
- **Potential impact:** Prevents infinite loops on cyclic Jira links (`PAY-90 <-> PAY-91`) and unbounded N+1 Forge bridge requests.
- **Status:** Verified in `tests/stage3b-intelligence.test.ts` and `tests/stage3d-command-center.test.ts`.

### 7. Live-Mode Failure Honesty & Synthetic Provenance Separation
- **Severity:** High-importance Reliability Control (Mitigated)
- **Source files:** `static/shipsignal/src/lib/api/bridge-adapter.ts`, `src/backend/services/live-adapter.ts`, `src/shared/intelligence/evidence-validator.ts`
- **Actual evidence:** Outside Forge, `ForgeLiveBridgeAdapter` throws `FORGE_BRIDGE_UNAVAILABLE` without falling back to mock fixtures. Inside `LiveAdapter`, denied or unavailable Teamwork Graph queries surface `permission_denied` / `temporary_failure` traces and `uncertaintyNotes`. `makeEvidenceId()` namespaces evidence by `${sourceType}::${sourceId}` and `deriveProvenanceSummary()` tracks `synthetic`, `replay`, `live`, and `mixed` origins.
- **Potential impact:** Prevents misleading engineers with synthetic data labeled as live Jira data.
- **Status:** Verified in `tests/stage3c-rovo-mcp.test.ts`, `tests/stage3d-command-center.test.ts`, and Chromium.

### 8. `@forge/manifest` `app.rovo` Schema Lag (Advisory)
- **Severity:** Low (Operational / Pre-2027)
- **Source files:** `manifest.yml`, `node_modules/@forge/manifest/package.json` (`13.10.0`)
- **Actual evidence:** `forge lint` (`16.1.0`) emits a non-blocking warning regarding `app.rovo` ahead of Jan 5, 2027, while `@forge/manifest@13.10.0` does not yet include `app.rovo` in `manifest-schema.json`.
- **Recommended fix:** Upgrade `@forge/manifest` / Forge CLI when ready to declare `app.rovo` before Jan 5, 2027.
- **Status:** Unresolved intentionally to preserve valid `manifest:validate` (`0` errors).
