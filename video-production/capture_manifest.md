# ShipSignal — Raw Product Capture Manifest (180s Film)

**Capture Script:** `video-production/scripts/capture_180s_product.py`  
**Metadata Source:** `video-production/assets/product-capture/product_capture_meta.json`  
**Target Environment:** `http://localhost:5173/` · `Replay` Mode (`Replayed Data` / `REPLAYED` / `recorded_replay`)  
**Visual Inspection Sheet:** `video-production/reports/product_180s_captures_sheet.jpg`

---

## Captured Clips Inventory

| Scene / File | Viewport Capture | Scaled Output | Frames | Duration (`s`) | Verified Content & Interactions |
|---|---|---|---|---|---|
| **Part 6 — Detect** (`part06_detect.mp4`) | `1920x1080` | `1920x1080` (`yuv420p`, 30fps) | `395` | `13.17` | Clean Replay start (`KAN-6` active, zero `PLAT-440`); clicks `Risk Radar` (`Scanned 5/5`, `Shared Bottlenecks: 1`); hovers `Replayed Data` header pill; selects `KAN-4` (`High Risk`, `INTELLIGENCE ASSESSMENT`). |
| **Part 7 — Trace** (`part07_trace.mp4`) | `1920x1080` | `1920x1080` (`yuv420p`, 30fps) | `440` | `14.67` | Clicks `KAN-5` (`Prepare deployment configuration`, `To Do`, `High`, `Unassigned`); sweeps smoothly across `BLOCKS` edge -> `KAN-4` -> `BLOCKS (H2)` edge -> `KAN-6` (`Release smoke testing`, `Medium`, `Hop 2`). |
| **Part 8 — Explain** (`part08_explain.mp4`) | `1440x810` | `1920x1080` (`yuv420p`, 30fps) | `431` | `14.37` | Clicks `Risk & Evidence` on `KAN-4`; scrolls through fired rules (`DIRECT_BLOCKED_BY`, `DOWNSTREAM_BLAST_RADIUS`, `UNASSIGNED_BLOCKER`), explicit relationship ARIs (`recorded_replay`), and `MISSING_DEPENDENCY_CONTEXT` warnings. |
| **Part 9 — Recover** (`part09_recover.mp4`) | `1440x810` | `1920x1080` (`yuv420p`, 30fps) | `524` | `17.47` | Clicks `Recovery (4)`; shows `Read-only recovery plan · Zero Jira writes`; scrolls sequentially through ranked actions `#1 P1` (Resolve central blocker), `#2 P1` (Reassign unowned blocker), `#3 P2` (Recheck downstream work), and `#4 P2` (Confirm missing context). |
| **Part 10 — Simulate** (`part10_simulate.mp4`) | `1440x810` | `1920x1080` (`yuv420p`, 30fps) | `517` | `17.23` | Clicks `Simulator` tab; selects `5d` delay preset; chooses `KAN-5`; clicks `Run 5-Day Exposure Simulation`; renders `BASELINE (0D): 2 exposed`, `HYPOTHETICAL (5D): 2 exposed`, `Projected date: None (not predicted)`, `KAN-4` (`Hop 1`), and `KAN-6` (`Hop 2`). |

## Integrity & Provenance Notes

- All `Replayed Data` badges and `REPLAY (SYNTHETIC)` / `REPLAYED` node labels remain clearly visible inside captured UI panels.
- Left Work Rail (`5/5`), Central Dependency Graph, and Right Risk Inspector render with zero horizontal overflow clipping or mid-word truncation across all 5 captures.
