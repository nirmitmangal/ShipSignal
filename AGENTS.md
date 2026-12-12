# ShipSignal Agent Operating Instructions (Authoritative — Stage 0)

## 1. Authority Hierarchy

From Stage 1 onward, **`ARCHITECTURE.md`**, **`DESIGN.md`**, and **`AGENTS.md`** are authoritative. Never contradict them. If an essential change is unavoidable, record the rationale in `ARCHITECTURE.md` under **Decision Log** and document any deviation in the stage report.

## 2. Core Product Rules

1. **Evidence or Silence:** Every factual assertion, blocker claim, artifact link, and recommended next action must trace to an `EvidenceRef` (`[EV-xx]`) in `evidenceIndex`. Never fabricate Jira keys, PR numbers, commit SHAs, Confluence pages, timestamps, or permissions.
2. **Read-Only Operations Only:** Never add Jira mutation endpoints, write scopes (`write:jira-work`, etc.), or mutating Rovo `actionVerb` values (`CREATE`, `UPDATE`, `DELETE`, `TRIGGER`). All actions use `actionVerb: GET`.
3. **No External Backends or Secrets:** Never add external databases, hosted APIs, third-party LLM SDKs, or user-supplied API token prompts.
4. **Honest Access Boundaries:**
   - Teamwork Graph is a Preview API; always handle partial or empty scope responses gracefully and display scope diagnostics honestly.
   - Never assume external MCP client access is enabled by an admin; keep the primary workflow 100% functional inside Jira (`jira:globalPage`) and Rovo (`rovo:agent` + `rovo:skill`).

## 3. Data Modes & Fixture Hygiene

- Supported modes: `mock | live | replay` (runtime-switchable, initialized from `VITE_DATA_MODE`, defaulting to `mock`).
- Never commit `.env`, personal emails, real Atlassian cloud IDs/site URLs, OAuth tokens, or unredacted Teamwork Graph captures.
- Replay fixtures in `src/data/replay/` must be sanitized (`example.atlassian.net`, synthetic account IDs, redacted excerpts).

## 4. Forge & Dependency Discipline

- Never invent Forge manifest properties, module keys, Teamwork Graph curated queries, or scope names. Verify against official Atlassian documentation and `forge lint`.
- Pin all npm dependencies in `package-lock.json` and log every newly added package in the stage report.
- Note for Windows PowerShell in this environment: use `npm.cmd` / `npx.cmd` when PowerShell script execution policy blocks `npm.ps1`.

## 5. Quality & Verification Gates

Every stage must verify before completion:
- `npm.cmd run typecheck` passes with zero errors.
- `npm.cmd run build` passes cleanly (once Vite/Forge build is configured in Stage 1+).
- `npm.cmd run dev` boots cleanly in `mock` mode without Atlassian auth.
- `forge lint` / manifest validation passes where supported by `@forge/cli`.
- Browser verification (Stage 3+ / Stage 5) at `1440x900` and `1920x1080` with zero console errors.
- Commit each stage with a descriptive commit message and emit the full 4-part End-of-Stage output (`ACCEPTANCE CHECKLIST`, `DEFINITION OF DONE`, `STAGE REPORT`, `HUMAN GATE CHECK`).
