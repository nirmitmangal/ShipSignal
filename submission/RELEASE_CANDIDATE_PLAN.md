# ShipSignal — Codegeist 2026 Final Release Candidate Plan

**Target Checkpoint:** `main` (`e697e56` base)  
**Target Environment:** Atlassian Forge (`nodejs24.x`) — `production` / shareable install link + public GitHub submission

---

## 1. Dirty Working Tree Audit

### Modified Tracked Files
1. `src/shared/twg/replay-bundle.ts` (**REQUIRED FOR JUDGE REPLAY**)
   - **Exact Diff:** Expands `RECORDED_REPLAY_BUNDLE` from `2` to `5` assigned items (`KAN-4`, `KAN-5`, `KAN-6` added alongside `CORE-901`, `CORE-914`), updates `atlassianUserWorkQuery` (`1 -> 3`), and adds full sanitized `KAN-4`, `KAN-5`, and `KAN-6` contexts (`KAN-5 -> BLOCKS -> KAN-4 -> BLOCKS -> KAN-6`, `Engineer (Sanitized Replay)`, `example.atlassian.net`, `jira_read_api` traces, explicit `uncertaintyNotes`).
   - **Decision:** **Keep and commit** — directly enables the verified `KAN-5 -> KAN-4 -> KAN-6` judge-facing Replay walkthrough.
2. `AGENTS.md` (**NOT APPLICATION CODE**)
   - **Exact Diff:** Appends `<!-- BEGIN agents-video-editing-skills (managed) -->` table referencing `.agents/skills/*/SKILL.md` while keeping the original ShipSignal constitution intact at lines 1–15.
   - **Decision:** Optional agent-tooling metadata; revert or keep intentionally depending on whether `.agents/` is excluded from the public repo.

### Untracked Files Classification
- **Required Application Source:** None (all app changes live in `src/shared/twg/replay-bundle.ts`).
- **Documentation / Submission:** `submission/RELEASE_CANDIDATE_PLAN.md` (new).
- **Optional Antigravity / Agent Tooling:** `.agents/`, `GEMINI.md`, `skills-lock.json` — local editor/agent skill metadata; should be excluded or removed from the clean public release repo.
- **Video Production Workspace (`video-production/`, ~2.34 GB):** Contains Remotion source, `video-production/remotion/node_modules/`, `video-production/remotion/build/`, `assets/` captures, `audio/` WAVs, and `renders/`. Must NOT be committed wholesale (especially `node_modules/`, `build/`, raw `.webm` captures).
- **Final MP4 (`ShipSignal_Codegeist_2026_Master.mp4`, `29.70 MB`):** Final 180s Codegeist demo deliverable for YouTube upload; should be `.gitignore`d / kept out of Git history to keep the repo lightweight.

---

## 2. Security, Privacy & `.gitignore` Audit

- **Secret & Personal-Data Scan (`Select-String` across `src/`, `static/`, `docs/`, `skills/`, `manifest.yml`, `README.md`, `AGENTS.md`, `package.json`):**
  - **0** API tokens (`ATATT`, `ghp_`, `AIza`), passwords, or personal emails (`gmail.com`, `nirmitmangal`) found.
  - `docs/RELEASE_READINESS.md` (line 4, 18) and `README.md` (line 72) reference the non-secret test site URL `shipsignaldev.atlassian.net` and installation ID `ca2a2019-007f-4fff-a65b-8156207bf941`.
- **`.gitignore` Gaps:**
  - `.gitignore` excludes `node_modules/`, `static/shipsignal/dist/`, `.env`, `.forge/`, and `*.raw.json`, **but does NOT exclude**:
    - `ShipSignal_Codegeist_2026_Master.mp4` (`*.mp4`)
    - `video-production/` (or `video-production/remotion/node_modules/`, `video-production/remotion/build/`, `video-production/assets/`, `video-production/renders/`)
    - Optional agent files (`.agents/`, `GEMINI.md`, `skills-lock.json`)

---

## 3. Stale Documentation Requiring Updates

1. `README.md`:
   - Line 72 claims `shipsignaldev.atlassian.net` runs `2.4.0` (`7d64330`) and awaits `ExternalDeployment.title` fixes — stale relative to `e697e56` and the `2026-12-18T12:08:07.358Z` development deployment.
   - Line 75 notes missing `LICENSE`.
2. `docs/RELEASE_READINESS.md`:
   - Line 3–4 stamped at `ab1b345` (`30/30` tests, Stage 2 `89a73da` deployed) — stale relative to `e697e56` (`52/52` tests cited in `README.md`/`DEVPOST_SUBMISSION.md`) and `2026-12-18` development deployments.
3. `docs/DEMO_SCRIPT.md`:
   - Check/align demo URL & Replay-first walkthrough notes with the final 180s video (`ShipSignal_Codegeist_2026_Master.mp4`) and YouTube link once uploaded.

---

## 4. `manifest.yml` Production Deployment Prerequisites

- **App ID:** `ari:cloud:ecosystem::app/751a9e0b-a005-44ba-a11c-ec4f1bbb1ebc`
- **Runtime:** `nodejs24.x` (`resolver`, `rovo-action-fn`)
- **Modules:** `jira:globalPage` (`resource: main` -> `static/shipsignal/dist`), `rovo:agent` (`shipsignal-agent`), `rovo:skill` (`shipsignal-handoff` -> `skills/shipsignal-handoff`), 8 `action` modules (all `actionVerb: GET`), `rovo:mcp` (`shipsignal-mcp`).
- **Environment Variables:** Zero required secrets or external API keys (`No external DB / No external LLM`); optional `VITE_DATA_MODE` defaults to `mock` and switches at runtime (`mock | replay | live`).
- **Permissions (13 strictly read-only scopes):** `read:jira-work`, `read:jira-user`, and 11 `read:graph:*` scopes.
- **Production Prerequisites:**
  1. Run `npm run build` so `static/shipsignal/dist` is up-to-date before `forge deploy -e production`.
  2. Note `staging` and `production` environments were last deployed `2026-12-14T16:44:59Z`; deploying `production` + enabling Forge App Distribution (`Sharing`) is required if judges install via shareable link.
  3. Confirm non-blocking `app.rovo` manifest lint warning remains advisory only before Forge CLI cutoff.

---

## 5. Exact Files Included in Final Application Release

- **Core App & Manifest:** `manifest.yml`, `package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`, `eslint.config.js`, `.prettierrc.json`, `.env.example`, `.gitignore`
- **Backend, Shared & Replay:** `src/**` (including updated `src/shared/twg/replay-bundle.ts`)
- **Frontend UI:** `static/shipsignal/index.html`, `static/shipsignal/src/**` (`dist/` built at deploy time, excluded from Git)
- **Rovo Skill & Fixtures & Tests & Scripts:** `skills/shipsignal-handoff/**`, `fixtures/**`, `tests/**`, `scripts/**`
- **Documentation & Submission:** `README.md`, `ARCHITECTURE.md`, `DESIGN.md`, `AGENTS.md` (cleaned), `LICENSE` (to add), `docs/**`, `submission/**`

---

## 6. Prioritized Execution Plan & Blockers

1. **P0 — Ignore generated media & agent-local clutter:** Update `.gitignore` for `*.mp4`, `video-production/`, `.agents/`, `GEMINI.md`, `skills-lock.json`; restore `AGENTS.md` to clean repo rules if excluding `.agents/`.
2. **P0 — Add root `LICENSE`:** Select and commit an open-source license (e.g., MIT/Apache-2.0) required for public Codegeist repositories.
3. **P1 — Commit verified Replay update & sync docs:** Commit `src/shared/twg/replay-bundle.ts`, update stale checkpoints in `README.md` and `docs/RELEASE_READINESS.md`, and run final verification (`npm run format:check`, `test`, `typecheck`, `lint`, `build`, `forge lint`).
4. **P1 — Production Forge Deploy & Judge Packaging (with user approval):** Deploy `production` (`forge deploy -e production`), enable distribution link if submitting installable Forge app, and add judge testing notes under `submission/`.
5. **P1 — External Submission:** Upload `ShipSignal_Codegeist_2026_Master.mp4` to YouTube, push clean `main` to GitHub, flip repo visibility to public if required by Codegeist rules, and submit Devpost entry using `docs/DEVPOST_SUBMISSION.md`.
