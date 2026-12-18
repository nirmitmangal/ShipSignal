# ShipSignal Release Readiness Matrix (Codegeist 2026 Release Candidate)

**Current Source Checkpoint:** Branch `main` @ `e697e56` (+ Replay scenario expansion in `src/shared/twg/replay-bundle.ts` and `submission/` judge docs)  
**Deployed Tenant State:** `shipsignaldev.atlassian.net` — Forge `development` Major Version `2` (`2026-12-18T12:08:07.358Z`, Installation ID `ca2a2019-007f-4fff-a65b-8156207bf941`, `Up-to-date`). `staging` and `production` environments were last deployed `2026-12-14T16:44:59Z`.

---

## Component & Capability Status

| Capability / Requirement | Status | Notes / Evidence |
|---|---|---|
| TypeScript (`tsc --noEmit`), ESLint, Prettier, Vite build, Tests | **Verified** | Validated across quality gates (`npm run test`, `typecheck`, `lint`, `build`, `manifest:validate`). |
| Manifest Schema (`@forge/manifest` & `forge lint`) | **Verified** | `0` errors (`13` strictly read-only scopes, `nodejs24.x`, `actionVerb: GET`). |
| Mock Mode Command Center UI | **Verified locally** | `PAY-31` blast radius, 3d simulation, P0 recovery, `PAY-90` cycle, `0` console/network errors. |
| Replay Mode UI & `KAN-5 -> KAN-4 -> KAN-6` Chain | **Verified locally** | `src/shared/twg/replay-bundle.ts` renders `KAN-5 -> BLOCKS -> KAN-4 -> BLOCKS -> KAN-6` with explicit `Replayed Data` / `REPLAYED` / `recorded_replay` provenance. |
| 180s Product Film (`ShipSignal_Codegeist_2026_Master.mp4`) | **Verified** | `180.011s`, `5400` frames, `1920x1080`, `30fps`, `yuv420p` / `bt709`, `aac 48kHz` stereo, `-14.6 LUFS`, `0` black/decode/silence errors (`video-production/final_qa_report.md`). |
| Live Jira / Teamwork Graph Tenant Verification | **Partial / Env-gated** | Jira REST fallback (`KAN-4`) verified in `development`; full Teamwork Graph & Rovo/MCP remain subject to tenant Preview scopes/enablement. |
| Live Rovo Agent / Actions / MCP Invocation in Tenant | **Unverified** | Declared cleanly in `manifest.yml` (`shipsignal-agent`, `shipsignal-handoff`, 8 `GET` actions, `shipsignal-mcp`), but unverified live on the free Jira tenant. |
| Production Forge Deploy & Sharing Link | **Pending user action** | Requires user authorization for `forge deploy -e production` and Forge Developer Console Sharing enablement. |
| YouTube Upload & Devpost Submission | **Pending user action** | Drafts prepared in `docs/` and `submission/`; uploading/publishing withheld per rules. |
