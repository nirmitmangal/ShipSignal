import json
from pathlib import Path

d = json.loads(Path("video-production/audio/narration_alignment.json").read_text(encoding="utf-8"))
for s in d["sections"]:
    print(f"{s['id']:18s} frames={s['startFrame']:4d}..{s['endFrame']:4d} ({s['durationFrames']:3d}f = {s['durationFrames']/30:5.2f}s) | speech={s['spokenStartSec']:.2f}..{s['spokenEndSec']:.2f}s")

print("\n=== KEY WORD TRIGGERS ===")
keys = {"kan-5", "kan-4", "kan-6", "blocks", "replay", "shipsignal", "resolve", "ownership", "recheck", "confirm", "five-day", "baseline", "hypothetical", "none", "warning", "stuck"}
for w in d["words"]:
    clean = w["word"].strip(".,:;—\"'").lower()
    if clean in keys or any(clean.startswith(k) for k in ("kan-", "shipsignal")):
        print(f"{w['sectionId']:16s} {w['word']:16s} absFrame={w['startFrame']:4d} ({w['startMs']/1000:6.2f}s)")

# Export centralized TypeScript timeline + caption source of truth cleanly into Remotion
ts_dir = Path("video-production/remotion/src/data")
ts_dir.mkdir(parents=True, exist_ok=True)
sections_map = {s["id"]: s for s in d["sections"]}
ts_content = (
    "// AUTO-GENERATED FROM video-production/audio/narration_alignment.json — DO NOT HAND-EDIT TIMINGS\n"
    "import type { Caption } from '@remotion/captions';\n\n"
    f"export const FILM_FPS = {d['fps']};\n"
    f"export const FILM_TOTAL_FRAMES = {d['totalFrames']};\n"
    f"export const FILM_DURATION_SEC = {d['durationSec']};\n\n"
    f"export const SECTIONS = {json.dumps(sections_map, indent=2)} as const;\n\n"
    f"export const WORD_TIMINGS = {json.dumps(d['words'], indent=2)};\n\n"
    f"export const FILM_CAPTIONS: Caption[] = {json.dumps(d['captions'], indent=2)};\n"
)
(ts_dir / "timeline.ts").write_text(ts_content, encoding="utf-8")
print("\nWROTE:", ts_dir / "timeline.ts")
