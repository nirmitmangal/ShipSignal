# ShipSignal — 180-Second Codegeist 2026 Master Storyboard (Final Synced Map)

**Final Runtime:** `180.000s` (`5,400` frames @ `30 fps`, word-aligned via `video-production/audio/narration_alignment.json`)  
**Master File:** `video-production/renders/ShipSignal_Codegeist_2026_Master.mp4` (`1920x1080`, 16:9, H.264 `yuv420p`, AAC Stereo `48 kHz`)  
**Product Truth Source:** Verified Replay workflow (`http://localhost:5173/`, `Replayed Data` / `REPLAYED` / `recorded_replay`), backed by read-only Forge integration (`shipsignaldev.atlassian.net`).

---

## Verified Core Scenario

| Issue | Summary | Status | Priority | Ownership |
|---|---|---|---|---|
| **KAN-5** | Prepare deployment configuration | To Do | High | Unassigned |
| **KAN-4** | ShipSignal Live Integration Test | To Do | High | Engineer (Sanitized Replay) |
| **KAN-6** | Release smoke testing | To Do | Medium | Unassigned |

**Dependency Chain:** `KAN-5 -[BLOCKS]-> KAN-4 -[BLOCKS]-> KAN-6`

---

## 11-Part Synchronized Scene Map

| Part | Time Window | Exact Frames | Visual & Motion Choreography | Media & Code Sources |
|---|---|---|---|---|
| **01 · Hook / Problem** | `00:00.0–00:12.3` | `0–370` (`370f`) | Ops environment (`ai_01`) + green `APPEARS READY` pill; flips to red `QUIETLY STUCK` on `"stuck."` (`f=99`) with crimson signal beam sweeping across -> 3 impact stage cards. | `ai/ai_01_release_pressure.mp4`, `Scene01Hook` |
| **02 · Demonstrate Problem** | `00:12.3–00:37.6` | `370–1129` (`759f`) | Word-locked custom chain builds `KAN-5` (`To Do`, `High`, `Unassigned`, `f=470`) -> `BLOCKS` -> `KAN-4` (`f=673`) -> `BLOCKS` -> `KAN-6` (`f=821`) -> upstream bottleneck highlight. | Custom SVG/React cascade (`Scene02Problem`) |
| **03 · Why This Matters** | `00:37.6–00:49.5` | `1129–1485` (`356f`) | Siloed drifting tickets (`KAN-5`, `KAN-4`, `KAN-6`) -> `ai_02` disruption crossfade -> 36-segment Three.js `<Network3D mode="disrupt-converge">` converging on `"ownership"` (`f=1370`). | `ai/ai_02_dependency_disruption.mp4`, `Network3D.tsx`, `Scene03Why` |
| **04 · Introduce ShipSignal** | `00:49.5–01:03.8` | `1485–1914` (`429f`) | Vector `<ShipSignalLogo>` reveal (`f=1512`), tagline *"Know what will break before your release does."*, and 3 workflow pillars (`Detect Risk`, `Trace Dependencies`, `Choose Next Step`). | `ChromeFrame.tsx`, `Scene04Reveal` |
| **05 · How It Works** | `01:03.8–01:24.7` | `1914–2540` (`626f`) | Codebase-accurate 5-stage horizontal pipeline (`LiveAdapter` -> Graph Normalizer -> Deterministic Rule Engine -> Blast Radius + `EvidenceReference` -> Read-Only Recovery Planner). | `ARCHITECTURE.md`, `Scene05HowItWorks` |
| **06 · Detect in Product** | `01:24.7–01:39.6` | `2540–2989` (`449f`) | Genuine ShipSignal Replay UI: `Risk Radar`, explicit pointer onto `Replayed Data` header (`f=2765`), clicking `KAN-4` (`f=2879`) -> `High Risk` & `INTELLIGENCE ASSESSMENT`. | `part06_detect.mp4` (`395f`), `Scene06Detect` |
| **07 · Trace Dependencies** | `01:39.6–01:57.6` | `2989–3527` (`538f`) | Clicks upstream blocker `KAN-5` (`f=3071`), traces `BLOCKS` -> `KAN-4` (`f=3224`) -> `BLOCKS (H2)` -> `KAN-6` (`f=3341`) alongside non-occluding chain tracker bar. | `part07_trace.mp4` (`440f`), `Scene07Trace` |
| **08 · Risk & Evidence** | `01:57.6–02:11.2` | `3527–3937` (`410f`) | Crisp `1440x810` Capture: opens `Risk & Evidence` on `KAN-4`; inspects `DIRECT_BLOCKED_BY`, `DOWNSTREAM_BLAST_RADIUS`, `UNASSIGNED_BLOCKER`, `recorded_replay`, and missing-context warnings. | `part08_explain.mp4` (`431f`), `Scene08Explain` |
| **09 · Recovery Plan** | `02:11.2–02:29.5` | `3937–4484` (`547f`) | Opens `Recovery (4)` revealing all 4 ranked actions (`#1 P1` Resolve KAN-5, `#2 P1` Reassign owner, `#3 P2` Recheck downstream, `#4 P2` Confirm context), then morphs into Horizontal Read-Only Timeline (`f=4332`). | `part09_recover.mp4` (`524f`), `Scene09Recover` |
| **10 · Simulate Exposure** | `02:29.5–02:47.1` | `4484–5013` (`529f`) | Selects `5d` preset & `KAN-5`, runs `5-Day Exposure Simulation`: honestly displays `BASELINE (0D): 2 exposed`, `HYPOTHETICAL (5D): 2 exposed`, `KAN-4 (Hop 1)`, `KAN-6 (Hop 2)`, `Projected date: None`. | `part10_simulate.mp4` (`517f`), `Scene10Simulate` |
| **11 · Conclusion** | `02:47.1–03:00.0` | `5013–5400` (`387f`) | Three.js `<Network3D mode="resolve">` settles from red urgency to serene blue lattice while `DETECT · TRACE · SIMULATE · RECOMMEND · EXPLAIN` illuminate on exact words (`f=5144..5232`), holding closing slate. | `Network3D.tsx`, `Scene11Conclusion` |
