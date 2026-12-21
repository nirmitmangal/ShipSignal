# ShipSignal — Devpost Submission Copy (Final Draft)

- **Project Name:** ShipSignal
- **Tagline:** Know what will break before your release does — an evidence-backed Engineering Risk Command Center for Jira.
- **Category:** Apps for Software Teams
- **Bonus Targets:** Best Apps with Teamwork Graph Integration · Best Agents (Rovo / Assignable Agent) · Best App with Atlassian MCP
- **Demo Video:** 180-second product film (`ShipSignal_Codegeist_2026_Master_V3_4K.mp4`, `3840x2160` UHD, `60fps`, `180.011s`, demonstrating the verified Replay `KAN-5 -> KAN-4 -> KAN-6` workflow) — [https://www.youtube.com/watch?v=FNC6LDQqDrg](https://www.youtube.com/watch?v=FNC6LDQqDrg)

---

## Elevator Pitch
Engineering teams discover blockers too late when dependencies, unassigned upstream tasks, and impact chains are buried across separate Jira tickets. **ShipSignal** runs natively on Atlassian Forge (`jira:globalPage`) and turns assigned Jira work into a deterministic, evidence-backed map of `BLOCKS`/`BLOCKED_BY` blast radius, `PARENT`/`CHILD` hierarchy, 5-day exposure simulation, and ranked read-only recovery actions (`DETECT -> TRACE -> SIMULATE -> RECOMMEND -> EXPLAIN`).

## Key Features
- **Risk Radar Overview:** Reports bounded scan coverage (`Scanned X/Y`), critical/high counts, shared bottlenecks, and explicit `Unverified / Unscanned` visibility.
- **Blast-Radius Canvas (`@xyflow/react`):** Traces multi-hop `BLOCKS`/`BLOCKED_BY` chains separately from `PARENT`/`CHILD` hierarchy, detects cycles safely, and displays linked development artifacts when available.
- **Risk & Evidence Inspector:** Evaluates 8 deterministic rules with clickable `EvidenceReference` citations and explicit `Live` / `Replay` / `Synthetic` provenance — zero opaque 0–100 AI scores.
- **5-Day Exposure Simulator:** Models `0..60` day hypothetical blocker delays and downstream hop exposure without fabricating release dates (`projectedReleaseDate: null`).
- **Read-Only Recovery Planner:** Ranks `P0` / `P1` / `P2` actions (`RESOLVE_CENTRAL_BLOCKER`, `REASSIGN_UNOWNED_BLOCKER`, `RECHECK_DOWNSTREAM_WORK`, `REQUEST_MISSING_DECISION`) with zero Jira writes.
- **Teamwork Graph, Rovo & MCP Modules:** Declares `rovo:agent`, `rovo:skill`, 8 `GET` `action` modules, and `rovo:mcp` in `manifest.yml` sharing the exact same deterministic `src/shared/intelligence/` engine (live Rovo/MCP tenant invocation remains unverified on the free dev site).

## Built With
Atlassian Forge (`nodejs24.x`), React 19, TypeScript, Vite, Tailwind CSS, `@xyflow/react`, Radix UI, TanStack Query, Zod, Motion, Lucide, Atlassian Teamwork Graph, Jira REST API (read-only), Rovo Agent / Skill / Action / MCP modules.
