import json
import subprocess
import time
from pathlib import Path

STEMS = [
    ("stem_01_hidden_blocker", "An engineering task rarely exists in isolation. One unresolved blocker can put an entire chain of work at risk."),
    ("stem_02_meet_shipsignal", "Meet ShipSignal, an Engineering Risk Command Center for Jira. It brings work items, dependencies and engineering evidence into one place, helping teams see what needs attention before work moves forward."),
    ("stem_03_detect_trace", "Here, a real Jira dependency chain connects three tasks. KAN 5 blocks KAN 4, and KAN 4 blocks KAN 6. ShipSignal traces the upstream blocker and reveals the downstream work exposed by that relationship."),
    ("stem_04_risk_evidence", "ShipSignal connects dependency relationships with engineering context. In this scenario, the upstream blocker is unassigned and overdue. The Evidence Inspector makes the supporting Jira information visible, so teams can inspect why a finding exists."),
    ("stem_05_recovery", "Detection is only the first step. Recovery prioritizes what the team should address. Resolve the upstream blocker first. Coordinate ownership. Then recheck downstream work as KAN 4 progresses. The recommendations are evidence-backed, and the team remains in control."),
    ("stem_06_simulation", "What happens if the blocker is delayed? We simulate a hypothetical five-day exposure. The engine traces KAN 4 at the first hop and KAN 6 at the second. Two downstream items remain exposed. ShipSignal models the dependency impact without pretending to predict an actual release date."),
    ("stem_07_provenance", "Every conclusion remains inspectable. ShipSignal makes its evidence and provenance visible, distinguishing linked work from unrelated context. Its recommendations are read-only. Your team decides what changes in Jira."),
    ("stem_08_brand_outro", "ShipSignal. See the risk. Understand the impact. Make the next move with evidence."),
]

OUT_DIR = Path("video-production/audio/narration")
OUT_DIR.mkdir(parents=True, exist_ok=True)
test_mp3 = OUT_DIR / "_test.mp3"
if test_mp3.exists():
    test_mp3.unlink()


def synth_all(voice: str):
    results = []
    for name, text in STEMS:
        mp3_path = OUT_DIR / f"{name}.mp3"
        wav_path = OUT_DIR / f"{name}.wav"
        ok = False
        for attempt in range(2):
            proc = subprocess.run(
                ["edge-tts", "--voice", voice, "--text", text, "--write-media", str(mp3_path)],
                capture_output=True,
                text=True,
            )
            if proc.returncode == 0 and mp3_path.exists() and mp3_path.stat().st_size > 1000:
                ok = True
                break
            time.sleep(0.5)
        if not ok:
            raise RuntimeError(f"Voice {voice} failed on {name}")
        subprocess.run(
            ["ffmpeg", "-y", "-i", str(mp3_path), "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(wav_path)],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        probe = subprocess.check_output(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(wav_path)],
            text=True,
        ).strip()
        dur = float(probe)
        results.append({"name": name, "voice": voice, "wav": str(wav_path), "duration_sec": round(dur, 3), "text": text})
    return results


used_voice = "en-IN-PrabhatNeural"
try:
    results = synth_all("en-IN-PrabhatNeural")
except Exception as exc:
    print("en-IN-PrabhatNeural failed, falling back to single consistent voice en-US-AndrewNeural:", exc)
    used_voice = "en-US-AndrewNeural"
    results = synth_all("en-US-AndrewNeural")

for r in results:
    print(f"{r['name']} ({r['voice']}): {r['duration_sec']:.3f}s")

(OUT_DIR / "stems_metadata.json").write_text(json.dumps({"voice": used_voice, "stems": results}, indent=2), encoding="utf-8")
print("USED_VOICE:", used_voice)
print("TOTAL_SPEECH_SEC:", round(sum(r["duration_sec"] for r in results), 3))
