# ShipSignal Codegeist 2026 — Cinematic Replay Storyboard (KAN-5 → KAN-4 → KAN-6)

**Mode:** Genuine **Recorded Replay** (`http://localhost:5173/`, `Replayed Data` / `REPLAYED` / `recorded_replay` provenance visible on-screen; never misrepresented as Live).  
**Format:** 1920 × 1080, 16:9, constant 30 FPS, H.264 / AAC 48 kHz Stereo, zero burned-in subtitles.

---

## Shot-by-Shot Storyboard (8 Beats)

| # | Scene | Editorial Role | Visual Footage / Asset | Spoken Narrative Direction |
|---|---|---|---|---|
| 1 | **The Problem** (`00:00–00:18`) | Problem-first opening before showing the command center | `replay_01_mode_and_kan5.mp4` (tight framing on unassigned `KAN-5 Prepare deployment configuration`, `To Do`, `High`, blocking downstream work) + clean problem title card (`KAN-5` context) | Engineering teams discover blockers too late, when release work is already at risk. |
| 2 | **Introduce ShipSignal** (`00:18–00:34`) | Product introduction & workflow reveal | Clean editorial lockup (`SHIPSIGNAL · Engineering Risk Command Center for Jira · DETECT · TRACE · SIMULATE · RECOMMEND · EXPLAIN`) transitioning into `replay_02_detect_kan4.mp4` header (`Replayed Data`) | Meet ShipSignal, an Engineering Risk Command Center for Jira. |
| 3 | **Detect (`KAN-4`)** (`00:34–00:50`) | Establish `KAN-4`'s risk in Work Rail & Risk Radar | `replay_02_detect_kan4.mp4` (Work Rail selection of `KAN-4`, `High Risk`, `Risk Radar` overview) | Open the Replay workspace to inspect `KAN-4` and detect active risk signals immediately. |
| 4 | **Trace (`KAN-5 → KAN-4 → KAN-6`)** (`00:50–01:12`) | Multi-hop dependency graph & edge inspection | `replay_03_trace_chain.mp4` (`KAN-5 BLOCKS KAN-4 BLOCKS KAN-6`, clicking `BLOCKED_BY` and `BLOCKS` edges to display evidence explanation) | Trace the real dependency chain: `KAN-5` blocks `KAN-4`, which blocks `KAN-6`. |
| 5 | **Explain (`Risk & Evidence`)** (`01:12–01:34`) | Risk rules, missing-context honesty, & `recorded_replay` provenance | `replay_04_risk_and_evidence.mp4` (scrolling through `DIRECT_BLOCKED_BY`, `DOWNSTREAM_BLAST_RADIUS`, `UNASSIGNED_BLOCKER`, `MISSING_DEPENDENCY_CONTEXT`, `LINKED EVIDENCE`, and `RECENT USER CONTEXT (UNLINKED)`) | Inspect why each finding exists, with explicit `recorded_replay` provenance and unlinked recent context kept separate. |
| 6 | **Recover (All 4 Recommendations)** (`01:34–01:58`) | Read-only ranked actions | `replay_05_recovery_four_actions.mp4` (`#1 P1` Resolve `KAN-5`, `#2 P1` Coordinate ownership for unassigned `KAN-5`, `#3 P2` Recheck downstream work, `#4 P2` Confirm missing dependency context; zero Jira writes) | Prioritized, read-only recovery recommendations explain all four next steps while leaving Jira decisions with the team. |
| 7 | **Simulate (5-Day Exposure)** (`01:58–02:24`) | Honest what-if dependency exposure | `replay_06_simulator_5day.mp4` (selecting `KAN-5`, `5d`, clicking `Run 5-Day Exposure Simulation`; showing `Baseline 0d: 2 exposed`, `Hypothetical 5d: 2 exposed`, `KAN-4 Hop 1`, `KAN-6 Hop 2`, `Confidence: medium`, `Projected date: None (not predicted)`) | Simulate a hypothetical 5-day delay on `KAN-5`: both baseline and hypothetical expose 2 downstream items, with no fabricated increase or predicted release date. |
| 8 | **Close** (`02:24–02:38`) | Product resolution & brand lockup | Full workspace resolve (`replay_02` / `replay_03` wide hold) into minimal `SHIPSIGNAL — Know what will break before your release does.` | ShipSignal helps engineering teams understand, investigate, and respond to risk before it derails a release. |

---

## Stage 4 — 20-Second Review Preview (`preview_20s.mp4`, 600 frames @ 30fps)
Condenses the complete Problem → Product → Trace → Explain → Recover → Simulate → Close arc using all 6 genuine Replay footage clips (`replay_01` through `replay_06`):
- `00:00.0–00:03.5` (0–106f): `01 · PROBLEM` — Unassigned blocker `KAN-5` (`replay_01_mode_and_kan5.mp4`)
- `00:03.3–00:07.1` (98–212f): `02 · DETECT` — ShipSignal Risk Command Center & `KAN-4` (`replay_02_detect_kan4.mp4`)
- `00:06.8–00:09.7` (204–290f): `03 · TRACE` — Dependency chain `KAN-5 → KAN-4 → KAN-6` (`replay_03_trace_chain.mp4`)
- `00:09.4–00:12.4` (282–372f): `04 · EXPLAIN` — Risk & Evidence inspector & `recorded_replay` provenance (`replay_04_risk_and_evidence.mp4`)
- `00:12.1–00:14.6` (364–438f): `05 · RECOVER` — All 4 priority-ranked recovery actions (`replay_05_recovery_four_actions.mp4`)
- `00:14.3–00:16.9` (430–508f): `06 · SIMULATE` — 5-day exposure simulation: 2 exposed (`KAN-4`, `KAN-6`), projected date `None` (`replay_06_simulator_5day.mp4`)
- `00:16.5–00:20.0` (496–600f): Crisp `SHIPSIGNAL` closing slate (`Know what will break before your release does.`)
