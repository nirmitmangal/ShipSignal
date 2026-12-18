# ShipSignal Video Production — Skill & Tool Audit

**Audit Date:** 2026-12-19  
**Project Root:** `D:\ShipSignal`  
**Production Workspace:** `D:\ShipSignal\video-production`

---

## 1. Installed Antigravity Project Skills (`D:\ShipSignal\.agents\skills`)

All 41 skills reside in `D:\ShipSignal\.agents\skills\<name>\SKILL.md` with valid `SKILL.md` frontmatter and instructions, and `D:\ShipSignal\AGENTS.md` / `GEMINI.md` preserve existing ShipSignal engineering rules alongside the managed video-editing skills table.

### A. Video Editing Collection (`iamaanahmad/agents-video-editing-skills`, MIT License)
Installed via `--agent antigravity --rules --project "D:\ShipSignal"` after `--dry-run` inspection and `AGENTS.md` backup (`video-production/_backup_AGENTS.md`):

| Skill | Physical Path | Antigravity Discovery | Contribution to 180s Master |
|---|---|---|---|
| `video-editing-router` | `.agents/skills/video-editing-router/SKILL.md` | Listed in `<skills>` (`Read`) | Primary route selector & safety rules (probe inputs, preserve raw sources) |
| `video-planning` | `.agents/skills/video-planning/SKILL.md` | Listed in `<skills>` | 180s 11-part storyboard & timing architecture |
| `remotion-programmatic-video` | `.agents/skills/remotion-programmatic-video/SKILL.md` | Listed in `<skills>` (`Read`) | Deterministic frame-driven Remotion 4.0.550 architecture synced to audio timings |
| `motion-design-craft` | `.agents/skills/motion-design-craft/SKILL.md` | Listed in `<skills>` (`Read`) | Typography contrast/legibility, easing rules, staggered reveals, avoiding AI clichés |
| `voiceover-tts` | `.agents/skills/voiceover-tts/SKILL.md` | Listed in `<skills>` (`Read`) | Local neural TTS auditioning (Kokoro vs Edge), 140–160 WPM pacing, continuous assembly |
| `captions-subtitles` | `.agents/skills/captions-subtitles/SKILL.md` | Listed in `<skills>` (`Read`) | Forced alignment / word timestamps (`faster-whisper`), phrase-broken `.srt` & caption overlays |
| `audio-mixing` | `.agents/skills/audio-mixing/SKILL.md` | Listed in `<skills>` (`Read`) | Sidechain music ducking (`volume=0.08–0.2`), fade envelopes, `-14.5 LUFS` loudnorm, `-1.5 dBTP` cap |
| `screen-recording-demos` | `.agents/skills/screen-recording-demos/SKILL.md` | Listed in `<skills>` (`Read`) | Playwright capture choreography, crisp 1080p zoomed focus, pointer visibility |
| `threejs-video-scenes` | `.agents/skills/threejs-video-scenes/SKILL.md` | Listed in `<skills>` (`Read`) | Frame-deterministic WebGL 3D network scenes (`@remotion/three`) synced to `useCurrentFrame()` |
| `video-qa` | `.agents/skills/video-qa/SKILL.md` | Listed in `<skills>` (`Read`) | `ffprobe`, `blackdetect`, `silencedetect`, `freezedetect`, `ebur128`, full contact-sheet inspection |
| `ffmpeg-essentials` | `.agents/skills/ffmpeg-essentials/SKILL.md` | Listed in `<skills>` | Media normalization, `yuv420p` BT.709 encode, muxing |
| `platform-export` | `.agents/skills/platform-export/SKILL.md` | Listed in `<skills>` | Final 1920×1080 30fps `+faststart` MP4 export validation |
| `thumbnails` | `.agents/skills/thumbnails/SKILL.md` | Listed in `<skills>` | Poster/contact-sheet frame extraction |
| `comfyui-ai-video` | `.agents/skills/comfyui-ai-video/SKILL.md` | Listed in `<skills>` | Inspected; local ComfyUI unavailable (`MISSING`) |
| `blender-video-production` | `.agents/skills/blender-video-production/SKILL.md` | Listed in `<skills>` | Inspected; Blender CLI not installed on system |
| `audiocraft-audio-generation` | `.agents/skills/audiocraft-audio-generation/SKILL.md` | Listed in `<skills>` | Inspected; PyTorch/AudioCraft not installed on 6GB RTX 3050 |
| `tonejs-programmatic-audio` | `.agents/skills/tonejs-programmatic-audio/SKILL.md` | Listed in `<skills>` | Inspected; Python DSP + FFmpeg used for deterministic 48 kHz soundtrack/SFX |
| Remaining 9 collection skills | `.agents/skills/<skill>/SKILL.md` | Listed in `<skills>` | Installed (`captions-subtitles`, `demucs-stem-separation`, `desktop-video-editing`, `hyperframes-html-video`, `manim-technical-animation`, `motion-canvas-video`, `moviepy-python-video`, `rembg-background-cutouts`, `vertical-shorts`, `video-footage-sourcing`) — excluded where out of scope |

### B. Official Remotion Skills (`remotion-dev/skills`)
Re-verified via `npx skills add remotion-dev/skills -a antigravity -y` across 14 skills in `.agents/skills/`:
- Loaded at session start: `remotion-best-practices`, `remotion-captions`, `remotion-create`, `remotion-docs`, `remotion-elements`, `remotion-interactivity`, `remotion-license`, `remotion-maps`, `remotion-markup`, `remotion-multimedia`, `remotion-render`, `remotion-saas`, `remotion-studio`, `remotion-upgrade`.
- `remotion-captions/SKILL.md` read and applied for standardized `@remotion/captions` JSON alignment schema.

### C. Project Motion Video (`itsmoeenahmad/project-motion-video`)
- Installed to `D:\ShipSignal\.agents\skills\project-motion-video\SKILL.md` (+ `references/audio-and-assets.md`, `references/studio-workflow.md`, `references/brief-and-storyboard.md`, `references/verification.md`).
- **Discovery Note:** Because `project-motion-video` was newly added mid-session into `.agents/skills/`, it was not in the session-start `<skills>` prompt header, so its `SKILL.md` and reference guides were read and applied directly from disk (`d:\ShipSignal\.agents\skills\project-motion-video\SKILL.md`).

### D. Core Antigravity Engineering Capabilities
| Capability | Discovery / Availability Status | Usage |
|---|---|---|
| **Conductor** (`conductor-*`) | Installed global plugin (`C:\Users\nirmi\.gemini\config\plugins\conductor\skills\`) | Structured multi-phase discovery → storyboard → voice → capture → Remotion → QA execution plan |
| **Context7** (`context7` MCP + `context7-docs`) | Connected & queried live | Retrieved Remotion 4.x `@remotion/transitions`, `@remotion/captions` (`createTikTokStyleCaptions`), and `@remotion/three` (`<ThreeCanvas>`) APIs |
| **Ralph Loop** (`ralph-loop`) | Installed global skill (`C:\Users\nirmi\.gemini\config\skills\ralph-loop\SKILL.md`) | Bounded QA/synchronization refinement loop (max 5 passes) |
| **CodeRabbit** (`coderabbit` CLI + plugin) | CLI authenticated (`nirmitmangal`, Plan: `Free`, Seat: `not assigned`; MCP plugin awaits sign-in) | Checked readiness; will attempt local review on production scripts if supported on Free plan, or log exact seat limitation without fabricating review claims |

---

## 2. Missing / Unavailable Dependencies Disclosed Honestly
- **Blender & ComfyUI:** Neither is installed on host (`blender: NOT FOUND`, `ComfyUI: MISSING`); `ThreeCanvas` (`@remotion/three`) + React SVG motion graphics replace Blender/ComfyUI cleanly.
- **Anonymous Hugging Face ZeroGPU:** Exhausted after prior generation of `ai_01_release_pressure.mp4` (`LTX-Video-Distilled`) and `ai_02_dependency_disruption.mp4` (`Wan 2.2 Lightning`); per directive, will not retry indefinitely or spend money.
- **Local Neural TTS (`kokoro-onnx`):** Checked (`HTTP 200` on PyPI, testing install & voice auditioning in Phase 4 alongside `faster-whisper 1.2.1` word alignment).
