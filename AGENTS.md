# ShipSignal Agent Operating Instructions (Authoritative — Stage 0)

- **Product Objective:** Turn assigned Jira work into an evidence-backed map of `PARENT` and `BLOCKED_BY` relationships, linked development artifacts, and a grounded next action.
- **Stack:** Atlassian Forge (`jira:globalPage`, `rovo:agent`, `rovo:skill`, `action`, `rovo:mcp`), React + TypeScript + Vite (`static/shipsignal/`), Node.js `nodejs24.x` backend (`src/backend/`), Zod shared schemas (`src/shared/`), TanStack Query, `@xyflow/react`, Tailwind CSS, Radix UI primitives, Motion, Lucide, cmdk, sonner.
- **Architecture Authority:** `ARCHITECTURE.md` is authoritative from Stage 0 onward. Log any unavoidable deviation in its Decision Log.
- **Design Authority:** `DESIGN.md` is authoritative. Never introduce banned gradients, neon glows, emoji icons, or generic SaaS templates.
- **Evidence-First Requirement:** Every factual finding and recommended next action must include explicit `EvidenceReference` entries. State uncertainty explicitly when context or scopes are missing.
- **Data Mode Requirements:** Support `mock | live | replay` via `ShipSignalAdapter`, initialized from `VITE_DATA_MODE` (default `mock`) and switchable at runtime.
- **Forge Authentication Rules:** Atlassian-managed `asUser()` / `@forge/bridge` only. Never prompt for personal API tokens.
- **No External LLM / No External DB:** Zero external AI SDKs, zero external databases, zero separate hosted servers.
- **No Write Permissions:** Strictly read-only scopes and `actionVerb: GET`. Zero Jira mutations.
- **Privacy Constraints:** Never commit `.env`, personal emails, real tenant URLs, or unredacted Graph captures. Synthetic fixtures must be marked `synthetic: true`.
- **Allowed Edit Scope Discipline:** Respect the active stage scope in `ARCHITECTURE.md` §18. Do not advance past Stage 0 until Stage 0 gates pass and the Stage 0 Report is emitted.
- **Quality Gates:** `npm run typecheck`, `npm run build`, `npm run format:check`, `npm run seed`, `npm run validate:fixtures`, `npm run manifest:validate` / `forge:lint`, and `npm run dev` verification.
- **Git Requirements:** Commit each stage cleanly (`feat(stage-0): establish ShipSignal Forge architecture` for Stage 0) with zero untracked secrets.
