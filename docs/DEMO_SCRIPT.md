# ShipSignal Codegeist 2026 Demo Script (< 5 Minutes)

**Target Duration:** `4:30` (strictly under 5:00)  
**Target Platform:** ShipSignal inside Atlassian Jira (`jira:globalPage`) — clearly labeled **Synthetic Demo Data** if using `Mock` / `Replay` mode.  
**Pre-Recording Check:** Ensure the latest source (`ab1b345`+) is deployed and verified in Jira before recording inside Jira (Pass J). Never present synthetic data as live tenant data.

---

## Segment Breakdown

### 0:00–0:20 — Engineering Problem
- **Screen:** Jira issue list / opening slide or ShipSignal header (`Know what will break before your release does.`).
- **On-screen text:** `ShipSignal · Engineering Risk Command Center for Jira`
- **Narration:** "Before a release, engineers spend hours clicking through Jira links, parent epics, and open PRs just to figure out what is actually blocked—and generic AI summaries often guess without proof. ShipSignal solves this inside Jira with a deterministic, evidence-backed map of risk, blast radius, and recovery."

### 0:20–0:50 — Open ShipSignal Inside Jira
- **Screen Action:** Open **ShipSignal** from Jira Apps (`jira:globalPage`). Show the three-region workspace (`Work Rail`, `Relationship Canvas`, `Risk Inspector`) and the top `Risk Radar` strip. Point out the `Synthetic` / `Live` provenance badge and `Scanned X/Y` + `Unverified / Unscanned` counter.
- **On-screen text:** `DETECT → TRACE → SIMULATE → RECOMMEND → EXPLAIN`
- **Narration:** "ShipSignal runs natively on Atlassian Forge. At the top, Risk Radar shows exact workspace scan coverage—never hiding unscanned work as low risk—and every record displays its exact provenance."

### 0:50–1:30 — Identify `PAY-31` as a Central Blocker
- **Screen Action:** Point to the sorted Work Rail showing `PAY-31` (`Finalize payment API error contract`) at the top with `Critical` and `Impacts 3` badges. Click `PAY-31`.
- **On-screen text:** `PAY-31 · Critical Central Blocker (Impacts 3)`
- **Narration:** "Right at the top of the risk-sorted queue, ShipSignal flags `PAY-31` as a Critical bottleneck impacting three downstream tasks. Selecting `PAY-31` immediately updates the blast radius and inspector."

### 1:30–2:10 — Investigate Downstream Blast Radius & Evidence
- **Screen Action:** Pan/fit the `@xyflow/react` canvas showing `PAY-10` (`Parent · Hierarchy`, dashed slate) separated from `BLOCKS` edges (`PAY-42`, `PAY-58`, `PAY-85`) and linked `PR-181`. Click a `BLOCKS` edge (`rel-blocks-10031-10042`) to show the bottom inspection strip, then view `Risk & Evidence` (`DOWNSTREAM_BLAST_RADIUS`, `PR_WAITING_REVIEW`).
- **On-screen text:** `Hierarchy (PARENT) ≠ Blocking Dependency (BLOCKS)`
- **Narration:** "On the canvas, parent hierarchy stays visually and mathematically separate from blocking dependencies. Clicking any edge or signal reveals the exact `EvidenceReference` and detection rule behind it—no opaque 0-to-100 scores."

### 2:10–2:50 — Run Hypothetical 3-Day Delay Simulation
- **Screen Action:** Click the `Simulator` tab, select `3d` delay, toggle or explain the serial-propagation checkbox, and click `Run 3-Day Exposure Simulation`. Highlight `Baseline (0d)` vs `Hypothetical (3d)` (`3 exposed`), dependency paths, and `"Projected date: None (not predicted)"`.
- **On-screen text:** `Exposure Simulation Only · No Fabricated Release Dates`
- **Narration:** "In the Simulator tab, we model a hypothetical 3-day slip on `PAY-31`. ShipSignal shows all 3 exposed downstream items and dependency paths while explicitly refusing to fabricate release dates or shift Jira due dates."

### 2:50–3:25 — Inspect Evidence-Backed Recovery Plan
- **Screen Action:** Click the `Recovery` tab. Show `Read-only recovery plan · Zero Jira writes`, Rank `#1 · P0` (`Top Priority`: `RESOLVE CENTRAL BLOCKER`), and click the `PAY-31` evidence chip to jump back to `Risk & Evidence` and highlight the record.
- **On-screen text:** `Read-Only P0 / P1 / P2 Recovery Actions`
- **Narration:** "Finally, the Recovery tab ranks read-only actions by bottleneck impact—putting `RESOLVE CENTRAL BLOCKER` on `PAY-31` at Rank 1 P0, with clickable evidence and zero Jira mutations."

### 3:25–4:00 — Rovo / Cycle & Architecture Verification *(Conditional)*
- **Note:** **ONLY** demonstrate live Rovo Agent/Action invocation if verified inside the deployed Jira tenant in Pass J. If Rovo is not live-verified on the free tenant, instead click `PAY-90` to show `Cycle detected (2 circular edges broken)` and briefly show `manifest.yml` (`rovo:agent`, `rovo:skill`, `action`, `rovo:mcp`, read-only scopes).
- **Narration (fallback):** "ShipSignal also handles circular dependencies safely—breaking cycles on `PAY-90`—and exposes these exact deterministic engines through read-only Rovo Actions, Agent, Skill, and MCP declarations."

### 4:00–4:30 — Atlassian Integration & Conclusion
- **Screen:** Summary card showing Atlassian Forge + Teamwork Graph + Rovo + Read-only security.
- **On-screen text:** `ShipSignal · Built for Atlassian Codegeist 2026`
- **Narration:** "Built entirely on Atlassian Forge with Teamwork Graph, Jira Read API fallback, and read-only Rovo/MCP modules—ShipSignal helps engineering teams know what will break before their release does."

---

## Recording Checklist
- [ ] Latest source deployed and verified on `shipsignaldev.atlassian.net` (Pass J) OR synthetic mode clearly disclosed on-screen.
- [ ] `1920x1080` / `1440x900` clean browser window, zero console errors, zero DevTools clutter.
- [ ] Audio clear, no copyrighted music, duration under `5:00`, uploaded as Public YouTube video.
