# ShipSignal — Final 180s Codegeist 2026 Master QA Report

**Master File:** `video-production/renders/ShipSignal_Codegeist_2026_Master.mp4`  
**Root Deliverable Copy:** `ShipSignal_Codegeist_2026_Master.mp4`  
**Full Contact Sheet:** `video-production/final_contact_sheet.jpg` (`5x4` grid across `0s–180s`, 9s interval)

---

## 1. Stream & Container Verification (`ffprobe`)

| Metric | Observed Result | Requirement Status |
|---|---|---|
| Duration | `180.011 s` (`5400` frames target) | Pass (`180.000s` target) |
| Video Codec / Profile | `h264 / High` | Pass |
| Resolution & Aspect | `1920x1080` (`16:9`) | Pass (`1920x1080`, 16:9) |
| Frame Rate | `30/1` (`nb_frames=5400`) | Pass (`30 fps` constant) |
| Pixel Format / Color | `yuv420p` / `bt709` | Pass (`yuv420p`) |
| Audio Stream | `aac`, `48000 Hz`, `2 ch` | Pass (`aac`, 48 kHz stereo) |
| File Size | `29.70 MB` | Faststart enabled (`moov` atom fronted) |

---

## 2. Decode, Black Frame, Freeze & Audio Loudness Checks

- **FFmpeg Full Decode Integrity (`-v error -f null -`):** Exit code `0` (`0 error bytes`)
- **Black-Frame Detection (`blackdetect d=0.08, pix_th=0.05`):** `0` events detected  
  - None (zero unintentional black frames).
- **Freeze-Frame Detection (`freezedetect d=2.5s`):** `6` brief intentional diagram/pipeline reading holds  
  - `[Parsed_freezedetect_0 @ 0000020eed9ebe40] lavfi.freezedetect.freeze_start: 16.7`
  - `[Parsed_freezedetect_0 @ 0000020eed9ebe40] lavfi.freezedetect.freeze_duration: 5.733333`
  - `[Parsed_freezedetect_0 @ 0000020eed9ebe40] lavfi.freezedetect.freeze_end: 22.433333`
  - `[Parsed_freezedetect_0 @ 0000020eed9ebe40] lavfi.freezedetect.freeze_start: 31.766667`
  - `[Parsed_freezedetect_0 @ 0000020eed9ebe40] lavfi.freezedetect.freeze_duration: 2.533333`
  - `[Parsed_freezedetect_0 @ 0000020eed9ebe40] lavfi.freezedetect.freeze_end: 34.3`
  - `[Parsed_freezedetect_0 @ 0000020eed9ebe40] lavfi.freezedetect.freeze_start: 34.3`
  - `[Parsed_freezedetect_0 @ 0000020eed9ebe40] lavfi.freezedetect.freeze_duration: 3.1`
  - `[Parsed_freezedetect_0 @ 0000020eed9ebe40] lavfi.freezedetect.freeze_end: 37.4`
  - `[Parsed_freezedetect_0 @ 0000020eed9ebe40] lavfi.freezedetect.freeze_start: 70.6`
  - `[Parsed_freezedetect_0 @ 0000020eed9ebe40] lavfi.freezedetect.freeze_duration: 2.933333`
  - `[Parsed_freezedetect_0 @ 0000020eed9ebe40] lavfi.freezedetect.freeze_end: 73.533333`
  - `[Parsed_freezedetect_0 @ 0000020eed9ebe40] lavfi.freezedetect.freeze_start: 96.366667`
  - `[Parsed_freezedetect_0 @ 0000020eed9ebe40] lavfi.freezedetect.freeze_duration: 3.033333`
  - `[Parsed_freezedetect_0 @ 0000020eed9ebe40] lavfi.freezedetect.freeze_end: 99.4`
  - `[Parsed_freezedetect_0 @ 0000020eed9ebe40] lavfi.freezedetect.freeze_start: 128.366667`
  - `[Parsed_freezedetect_0 @ 0000020eed9ebe40] lavfi.freezedetect.freeze_duration: 2.633333`
  - `[Parsed_freezedetect_0 @ 0000020eed9ebe40] lavfi.freezedetect.freeze_end: 131`
- **Audio Silence Detection (`silencedetect -48dB d=2.5s`):** `0` events  
  - None (continuous narrative + score bed).
- **Integrated Loudness (`ebur128`):** `-14.6 LUFS` · LRA `3.0 LU` · True Peak `-2.6 dBFS` (zero clipping)

---

## 3. Content & Product Truthfulness Checklist

- **Problem -> Solution -> Proof Flow:** Opens with release-readiness problem (`KAN-5 -> KAN-4 -> KAN-6`), reveals ShipSignal, explains actual shipped modules (`LiveAdapter`, graph normalizer, deterministic rules, blast radius, recovery planner), walks through real Replay UI (`Detect`, `Trace`, `Explain`, `Recover`, `Simulate`), and closes cleanly.
- **Provenance Honesty:** UI explicitly shows `Replayed Data` / `REPLAYED` / `recorded_replay`, and voiceover explicitly states Replay usage.
- **Simulator Integrity:** `BASELINE (0D): 2 exposed`, `HYPOTHETICAL (5D): 2 exposed`, `KAN-4` (`Hop 1`), `KAN-6` (`Hop 2`), `Projected date: None (not predicted)` — no fabricated scores or predicted release dates.
- **Voiceover & Caption Sync:** Local Kokoro v1.0 (`am_michael`, replacing banned `en-US-AndrewNeural`), word-aligned via `faster-whisper` `base.en` (`video-production/audio/narration_alignment.json`), readable bottom caption capsule clear of app controls.
