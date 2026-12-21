# ShipSignal Codegeist 2026 Demo Script (180s Master Film V3)

**Delivered Runtime:** `3:00` (`180.011 s`, `10,800` frames @ `60 fps`, `3840x2160`)  
**Delivered File:** `ShipSignal_Codegeist_2026_Master_V3_4K.mp4` (verified via `video-production/v3-4k/qa_report_v3_4k.md`)  
**Product Mode Shown:** **Replay Mode** (`Replayed Data` / `REPLAYED` / `recorded_replay`) modeling the verified `KAN-5 -> KAN-4 -> KAN-6` blocker chain — never misrepresented as Live tenant data.

---

## 12-Scene Structure (`00:00–03:00`)

1. **00:00.0–00:15.5 · The Hook:** A release can look organized right up to the moment one hidden dependency holds it up.
2. **00:15.5–00:34.0 · The Actual Problem:** `KAN-5` (*Prepare deployment configuration*, `To Do`, `High`, `Unassigned`) `BLOCKS` `KAN-4` (*ShipSignal Live Integration Test*), which `BLOCKS` `KAN-6` (*Release smoke testing*).
3. **00:34.0–00:49.0 · Why This Matters:** On a flat Jira board, these look like separate tickets; tracing relationships exposes two-hop downstream impact.
4. **00:49.0–01:03.0 · Product Reveal:** Meet ShipSignal, an Engineering Risk Command Center for Jira — *Know what will break before your release does.*
5. **01:03.0–01:14.0 · How It Works:** `DETECT -> TRACE -> SIMULATE -> RECOMMEND -> EXPLAIN`.
6. **01:14.0–01:28.0 · Product Demo — Replay Intro:** Verify `RECORDED REPLAY DATA — NOT LIVE JIRA` / `Replayed Data` provenance and `Risk Radar`.
7. **01:28.0–01:46.0 · Product Demo — Trace Blast Radius:** Start at `KAN-6`, trace upstream to `KAN-4` and `KAN-5`, then inspect both sides from `KAN-4`.
8. **01:46.0–02:01.0 · Product Demo — Explain the Evidence:** Open `Risk & Evidence` to inspect fired rules (`DIRECT_BLOCKED_BY`, `UNASSIGNED_BLOCKER`, `MISSING_DEPENDENCY_CONTEXT`), `recorded_replay` evidence citations, coverage, and confidence.
9. **02:01.0–02:18.0 · Product Demo — Recovery Recommendations:** Open `Recovery (4)` showing all 4 ranked read-only actions (`P1` resolve `KAN-5`, `P1` coordinate owner for `KAN-5`, `P2` recheck downstream work, `P2` request missing context) with zero Jira writes.
10. **02:18.0–02:33.5 · Product Demo — What-If Simulation:** Run the 5-day exposure simulation on `KAN-5` showing `2` reachable downstream items, `Confidence: Medium`, and `No projected release date`.
11. **02:33.5–02:47.0 · Trust and Control:** `READ-ONLY`, `ZERO JIRA WRITES`, `ZERO AUTOMATIC MUTATIONS` — engineers stay in charge.
12. **02:47.0–03:00.0 · Final Brand Payoff:** *See the blocker before it spreads* — ShipSignal, *Know what will break before your release does.*
