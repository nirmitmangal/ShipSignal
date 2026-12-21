# ShipSignal Release Readiness Matrix (Codegeist 2026 Release Candidate)

**Current Source Checkpoint:** Branch `main` @ `3467493` (+ submission documentation sync)  
**Deployed Tenant State:** `shipsignaldev.atlassian.net` runs Forge `development` (`Up-to-date`). Production deployment and external Forge sharing are executed as part of final release submission.

---

## Component & Capability Status

| Capability / Requirement | Status | Notes / Evidence |
|---|---|---|
| TypeScript (`tsc --noEmit`), ESLint, Prettier, Vite build, Tests | **Verified** | Validated across quality gates (`npm run test`, `typecheck`, `lint`, `build`, `manifest:validate`). |
| Manifest Schema (`@forge/manifest` & `forge lint`) | **Verified** | `0` errors (`13` strictly read-only scopes, `nodejs24.x`, `actionVerb: GET`). |
| Mock Mode Command Center UI | **Verified locally** | `PAY-31` blast radius, 3d simulation, P0 recovery, `PAY-90` cycle, `0` console/network errors. |
| Replay Mode UI & `KAN-5 -> KAN-4 -> KAN-6` Chain | **Verified locally** | `src/shared/twg/replay-bundle.ts` renders `KAN-5 -> BLOCKS -> KAN-4 -> BLOCKS -> KAN-6` with explicit `Replayed Data` / `REPLAYED` / `recorded_replay` provenance. |
| 180s Product Film (`ShipSignal_Codegeist_2026_Master_V3_4K.mp4`) | **Verified** | `180.011s`, `10800` frames, `3840x2160`, `60fps`, `yuv420p` / `bt709`, `aac 48kHz` stereo, `-14.3 LUFS`, `0` freeze/decode/silence errors (`video-production/v3-4k/qa_report_v3_4k.md`). |
| Live Jira / Teamwork Graph Tenant Verification | **Partial / Env-gated** | Jira REST fallback (`KAN-4`) verified in `development`; full Teamwork Graph & Rovo/MCP remain subject to tenant Preview scopes/enablement. |
| Live Rovo Agent / Actions / MCP Invocation in Tenant | **Unverified** | Declared cleanly in `manifest.yml` (`shipsignal-agent`, `shipsignal-handoff`, 8 `GET` actions, `shipsignal-mcp`), but unverified live on the free Jira tenant. |
| Production Forge Deploy & Sharing Link | **Pending user action** | Requires user authorization for `forge deploy -e production` and Forge Developer Console Sharing enablement. |
| YouTube Upload & Devpost Submission | **Pending user action** | Drafts prepared in `docs/` and `submission/`; uploading/publishing withheld per rules. |
