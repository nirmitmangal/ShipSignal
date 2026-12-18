# ShipSignal Video Production — Skill Manifest

| Skill | Source | Local Path | Status | Usage |
|---|---|---|---|---|
| `remotion-programmatic-video` | `agents-video-editing-skills` | `video-production/.agents/skills/remotion-programmatic-video/SKILL.md` | Read & Used | Remotion composition structure, `spring`/`interpolate` determinism, `staticFile`, `<OffthreadVideo>` |
| `motion-design-craft` | `agents-video-editing-skills` | `video-production/.agents/skills/motion-design-craft/SKILL.md` | Read & Used | 30fps durations, ease-out/ease-in-out rules, `damping: 200` smooth springs, avoiding AI clichés |
| `audio-mixing` | `agents-video-editing-skills` | `video-production/.agents/skills/audio-mixing/SKILL.md` | Read & Used | Sidechain ducking, −14 to −16 LUFS loudnorm, −1 dBTP peak cap, stereo 48 kHz mix |
| `video-qa` | `agents-video-editing-skills` | `video-production/.agents/skills/video-qa/SKILL.md` | Read & Used | FFprobe stream validation, `blackdetect`, `freezedetect`, `silencedetect`, `ebur128`, contact sheet |
| `voiceover-tts` | `agents-video-editing-skills` | `video-production/.agents/skills/voiceover-tts/SKILL.md` | Available | `edge-tts --voice en-IN-PrabhatNeural` stem generation & sequential timing |
| `ffmpeg-essentials` | `agents-video-editing-skills` | `video-production/.agents/skills/ffmpeg-essentials/SKILL.md` | Available | WAV conversion, sound bed synthesis, muxing, CFR 30fps H.264/AAC encoding |
| `platform-export` | `agents-video-editing-skills` | `video-production/.agents/skills/platform-export/SKILL.md` | Available | 1920×1080 `yuv420p` `+faststart` MP4 export |
| `screen-recording-demos` | `agents-video-editing-skills` | `video-production/.agents/skills/screen-recording-demos/SKILL.md` | Available | Real UI capture framing and cursor pacing |
| `remotion-best-practices` | `remotion-dev/skills` | `.agents/skills/remotion-best-practices/SKILL.md` | Available | Remotion 4.x best practices |
| `remotion-render` | `remotion-dev/skills` | `.agents/skills/remotion-render/SKILL.md` | Available | Headless MP4 rendering via `npx remotion render` |
| `vertical-shorts` | `agents-video-editing-skills` | `video-production/.agents/skills/vertical-shorts/SKILL.md` | Omitted | Not used — target output is 16:9 horizontal (1920×1080) |
| `captions-subtitles` | `agents-video-editing-skills` | `video-production/.agents/skills/captions-subtitles/SKILL.md` | Omitted | Not used — burned-in subtitles are explicitly forbidden |
| `THE-AI-VIDEO-EDITOR` / `HyperFrames` | `github.com/ThaddeusHackz/THE-AI-VIDEO-EDITOR` | Not installed locally | Omitted | Remotion is the sole rendering engine per Section 9/10 |
