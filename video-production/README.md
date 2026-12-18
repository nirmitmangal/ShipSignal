# ShipSignal — Codegeist 2026 Product Film Production

This directory contains the reproducible Remotion composition, FFmpeg audio pipeline, Playwright screen recordings, and QA reports for `ShipSignal_Codegeist_2026_Demo_Final.mp4`.

## Reproducible Commands

```powershell
# 1. Generate 48 kHz stereo narration stems (edge-tts + ffmpeg)
python video-production/scripts/generate_narration.py

# 2. Assemble sequential voiceover, ambient sound bed, and LUFS-normalized master audio
python video-production/scripts/build_master_audio.py

# 3. Capture 1920x1080 30fps interactive ShipSignal UI recordings (requires Vite server on :5173)
$env:NODE_PATH = "D:\ShipSignal\video-production\remotion\node_modules"
node video-production/scripts/capture_ui.cjs

# 4. Render 15s Stage B test gate, full preview, or final master MP4
cd video-production/remotion
npm.cmd run render:test
npm.cmd run render:preview
npm.cmd run render:final
```

## Technical Specification
- **Resolution:** 1920 × 1080 (16:9)
- **Frame Rate:** Constant 30 FPS (4,650 frames / 155.0 s)
- **Codecs:** H.264 (`avc1`) + AAC Stereo 48 kHz
- **Subtitles:** None (zero burned-in captions)
