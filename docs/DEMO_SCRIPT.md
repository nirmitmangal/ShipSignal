# ShipSignal Codegeist 2026 Demo Script (180s Master Film)

**Delivered Runtime:** `3:00` (`180.011 s`, `5,400` frames @ `30 fps`, `1920x1080`)  
**Delivered File:** `ShipSignal_Codegeist_2026_Master.mp4` (verified via `video-production/final_qa_report.md`)  
**Product Mode Shown:** **Replay Mode** (`Replayed Data` / `REPLAYED` / `recorded_replay`) modeling the verified `KAN-5 -> KAN-4 -> KAN-6` blocker chain — never misrepresented as Live tenant data.

---

## 11-Part Structure (`00:00–03:00`)

1. **00:00–00:12 · The Hook:** A release can look ready while upstream dependencies are quietly stuck, holding up testing, coordination, and downstream work.
2. **00:12–00:37 · The Problem Chain:** `KAN-5` (*Prepare deployment configuration*, `To Do`, `High`, `Unassigned`) `BLOCKS` `KAN-4` (*ShipSignal Live Integration Test*), which `BLOCKS` `KAN-6` (*Release smoke testing*).
3. **00:37–00:49 · Why Siloed Tickets Fail:** Viewing isolated issues hides shared blockers, ownership gaps, and downstream blast radius.
4. **00:49–01:03 · Introduce ShipSignal:** Engineering Risk Command Center for Jira — *Know what will break before your release does.* (`Detect Risk`, `Trace Dependencies`, `Choose Next Step`).
5. **01:03–01:24 · How It Works:** Atlassian data (`LiveAdapter` Teamwork Graph + Jira Read REST / Replay / Mock) -> Graph Normalizer (`PARENT`/`CHILD` vs `BLOCKS`/`BLOCKED_BY`) -> Deterministic Rule Engine -> Blast Radius + `EvidenceReference` -> Read-Only Recovery Planner.
6. **01:24–01:39 · Product Demo — Detect:** Verify `Replayed Data` provenance header, inspect `Risk Radar`, and select `KAN-4` (`High Risk`).
7. **01:39–01:57 · Product Demo — Trace:** Select upstream blocker `KAN-5` (`To Do`, `High`, `Unassigned`) and trace `BLOCKS -> KAN-4 -> BLOCKS (H2) -> KAN-6`.
8. **01:57–02:11 · Product Demo — Explain:** Open `Risk & Evidence` to inspect fired rules (`DIRECT_BLOCKED_BY`, `DOWNSTREAM_BLAST_RADIUS`, `UNASSIGNED_BLOCKER`), `recorded_replay` evidence citations, and explicit missing-context warnings.
9. **02:11–02:29 · Product Demo — Recover:** Open `Recovery (4)` showing all 4 ranked read-only actions (`#1 P1` Resolve KAN-5, `#2 P1` Reassign owner, `#3 P2` Recheck downstream work, `#4 P2` Confirm missing context) with zero Jira writes.
10. **02:29–02:47 · Product Demo — Simulate:** Run the 5-day exposure simulation on `KAN-5` (`BASELINE (0D): 2 exposed`, `HYPOTHETICAL (5D): 2 exposed`, `KAN-4` Hop 1, `KAN-6` Hop 2, `Projected date: None`).
11. **02:47–03:00 · Conclusion:** `DETECT · TRACE · SIMULATE · RECOMMEND · EXPLAIN` — see the risk before it becomes your release surprise.
