# ShipSignal — Asset Credits & Provenance Ledger

**Production:** ShipSignal — Codegeist 2026 Official Product Film (`180.000s`, `1920x1080`, `30 fps`)  
**Budget:** ₹0 (zero paid subscriptions, zero paid stock, zero external paid APIs)

---

## 1. Real Application Footage (Sanitized Replay Mode)

Captured directly via headless Microsoft Edge + Playwright against the running ShipSignal application (`http://localhost:5173/`) explicitly switched to **Replay Mode** (`Replayed Data` / `REPLAYED` / `recorded_replay`), backed by `src/shared/twg/replay-bundle.ts` modeling the verified `KAN-5 -> KAN-4 -> KAN-6` blocker chain:

- `video-production/assets/product-capture/part06_detect.mp4` (`1920x1080` capture, `395` frames)
- `video-production/assets/product-capture/part07_trace.mp4` (`1920x1080` capture, `440` frames)
- `video-production/assets/product-capture/part08_explain.mp4` (`1440x810` crisp UI capture scaled cleanly to `1920x1080`, `431` frames)
- `video-production/assets/product-capture/part09_recover.mp4` (`1440x810` crisp UI capture scaled cleanly to `1920x1080`, `524` frames)
- `video-production/assets/product-capture/part10_simulate.mp4` (`1440x810` crisp UI capture scaled cleanly to `1920x1080`, `517` frames)

## 2. Generative AI Video Clips (Existing Free ZeroGPU Baseline)

Preserved from prior free anonymous Hugging Face ZeroGPU session (no paid tiers or retries used):

- `video-production/remotion/public/ai/ai_01_release_pressure.mp4` — LTX-Video-Distilled, `153` frames (`5.10s`), used cleanly in Part 1 opening release-readiness scene.
- `video-production/remotion/public/ai/ai_02_dependency_disruption.mp4` — Wan 2.2 Lightning, `107` frames (`3.57s`), used softly in Part 3 disruption transition.

## 3. Procedural 3D & Vector Motion Graphics (Original Project Code)

- `@remotion/three` + `three` (`0.187.0`): `video-production/remotion/src/components/Network3D.tsx` — smooth volumetric 3D dependency constellation (`Part 3` & `Part 11`).
- `@remotion/captions` + `@remotion/transitions` + React/SVG: `CaptionTrack.tsx`, `ChromeFrame.tsx`, `Scene01to05.tsx`, `Scene06to11.tsx`, `ShipSignalCodegeist180s.tsx`.
- All UI icons/marks rendered as original bespoke SVG paths inside `ChromeFrame.tsx` and ShipSignal source (`lucide-react` / Radix UI in live app).

## 4. Narration, Forced Alignment, Music & Sound Design

- **Voiceover Synthesis:** Local offline `kokoro-onnx` neural TTS (`kokoro-v1.0.onnx` FP32 + `voices-v1.0.bin`, voice `am_michael`, speed `1.07`) generated via `video-production/scripts/build_voiceover_180s.py`.
- **Word-Level Forced Alignment:** Local `faster-whisper` (`base.en` English model) pinned cleanly inside `video-production/audio/narration_alignment.json` and compiled to `video-production/remotion/src/data/timeline.ts`.
- **Music & Sound Effects:** Original deterministic polyphonic electronic + soft-impact + analytical UI tone score synthesized directly at `48 kHz` stereo via NumPy (`video-production/scripts/build_master_audio_180s.py`), sidechain-ducked under narration (`threshold=0.018:ratio=5.5`) and loudness-normalized with FFmpeg `loudnorm`.
