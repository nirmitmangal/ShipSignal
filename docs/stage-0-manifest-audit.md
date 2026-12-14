# Stage 0 Manifest & Official API Compatibility Audit

## Verified Module Syntax (`@forge/manifest@13.10.0`)

- `jira:globalPage`: Verified (`key`, `resource`, `resolver.function`, `title`, `layout: native`).
- `function`: Verified (`handler` resolves top-level files inside `src/`, e.g., `index.handler`, `rovo-action.handler`).
- `rovo:agent`: Verified (`key`, `name`, `description`, `prompt`, `conversationStarters`, `actions`, `skills`).
- `rovo:skill`: Verified (`key`, `source.dir`, `dependencies.tools` as string array of action keys).
- `action`: Verified Rovo Action module key (`action`, not `rovo:action`), with mandatory `actionVerb: GET`, `function`, `description`, `inputs`.
- `rovo:mcp`: Verified (`key`, `name`, `tools` array of action keys).
- `permissions.scopes`: All 10 declared scopes are strictly read-only and verified against `@forge/manifest`'s `getTeamworkGraphScopes()` + Jira read scopes.

## Unresolved Official Compatibility Issue: `app.rovo`

- **Documentation expectation:** Atlassian docs state `rovo:skill` and `rovo:mcp` apps will require `app.rovo` (`tag: shipsig`, `description: Evidence-backed Jira work context and blocker analysis`, `keywords: [jira, blockers, handoffs]`) starting **January 5, 2027**.
- **Installed stable `@forge/manifest@13.10.0` (`@forge/cli@16.1.0`) behavior:** Schema validation rejects `app.rovo` with `app should NOT have additional property 'rovo'`.
- **Stage 0 Resolution:** Documented the exact `app.rovo` values in `manifest.yml` comments and kept `manifest.yml` valid against stable `@forge/manifest@13.10.0` so validation passes cleanly today. Re-enable `app.rovo` when `@forge/cli` / `@forge/manifest` ships schema support in `latest`.
