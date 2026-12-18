import json
import math
import struct
import subprocess
import wave
from pathlib import Path

TIMELINE = json.loads(Path("video-production/storyboard/master-timeline.json").read_text(encoding="utf-8"))
SR = 48000
DURATION = TIMELINE["durationSec"]
TOTAL_SAMPLES = int(DURATION * SR)

# 1. Assemble sequential master_voiceover.wav (zero overlap)
vo_inputs = []
filter_parts = []
mix_labels = []
prev_end = 0.0
alignment_rows = []

for i, scene in enumerate(TIMELINE["scenes"]):
    wav_path = f"video-production/audio/narration/{scene['narrationStem']}.wav"
    start_sec = scene["startSec"] + scene["narrationOffsetSec"]
    dur_sec = scene["narrationDurationSec"]
    end_sec = start_sec + dur_sec
    gap_from_prev = start_sec - prev_end
    assert gap_from_prev >= 0.5, f"Stem overlap or insufficient pause on {scene['id']}: {gap_from_prev:.3f}s"
    assert end_sec <= scene["startSec"] + scene["durationSec"] - 0.5, f"Stem overflows scene {scene['id']}"
    prev_end = end_sec
    alignment_rows.append(
        f"| {scene['index']} | {scene['title']} | {scene['startSec']:.1f}s–{scene['startSec']+scene['durationSec']:.1f}s | "
        f"{start_sec:.2f}s | {dur_sec:.3f}s | {end_sec:.2f}s | {gap_from_prev:.2f}s | OK |"
    )
    vo_inputs.extend(["-i", wav_path])
    delay_ms = int(round(start_sec * 1000))
    filter_parts.append(f"[{i}:a]adelay={delay_ms}|{delay_ms}[v{i}]")
    mix_labels.append(f"[v{i}]")

filter_complex = ";".join(filter_parts) + f";{''.join(mix_labels)}amix=inputs={len(TIMELINE['scenes'])}:duration=longest:normalize=0[vo]"
master_vo = "video-production/audio/narration/master_voiceover.wav"
subprocess.run(
    ["ffmpeg", "-y", *vo_inputs, "-filter_complex", filter_complex, "-map", "[vo]", "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", master_vo],
    check=True,
    stdout=subprocess.DEVNULL,
    stderr=subprocess.DEVNULL,
)

# 2. Synthesize restrained engineering-documentary ambient sound bed (48 kHz stereo)
bed_path = Path("video-production/audio/music/sound_bed.wav")
bed_path.parent.mkdir(parents=True, exist_ok=True)
chords = [
    (0.0, 25.0, [110.0, 164.81, 220.0, 261.63]),      # Am7 (quiet tension)
    (25.0, 50.0, [98.0, 146.83, 196.0, 246.94]),      # G6/9 (movement)
    (50.0, 72.0, [87.31, 130.81, 174.61, 220.0]),     # Fmaj7 (focus)
    (72.0, 124.0, [130.81, 196.0, 246.94, 293.66]),   # Cmaj9 (momentum)
    (124.0, 155.0, [110.0, 164.81, 220.0, 329.63]),   # Am9 -> resolution
]

with wave.open(str(bed_path), "wb") as wf:
    wf.setnchannels(2)
    wf.setsampwidth(2)
    wf.setframerate(SR)
    chunk_size = 48000
    for start_idx in range(0, TOTAL_SAMPLES, chunk_size):
        end_idx = min(TOTAL_SAMPLES, start_idx + chunk_size)
        frames = bytearray()
        for n in range(start_idx, end_idx):
            t = n / SR
            env = 1.0
            if t < 2.0:
                env *= t / 2.0
            if t > DURATION - 3.5:
                env *= max(0.0, (DURATION - t) / 3.5)
            # Soft pulse every 2 seconds (30 BPM)
            pulse = 0.85 + 0.15 * math.sin(2 * math.pi * 0.5 * t)
            val_l = 0.0
            val_r = 0.0
            for c_start, c_end, freqs in chords:
                if c_start <= t < c_end:
                    c_env = 1.0
                    if t - c_start < 1.5:
                        c_env *= (t - c_start) / 1.5
                    if c_end - t < 1.5:
                        c_env *= (c_end - t) / 1.5
                    for k, f in enumerate(freqs):
                        phase = 2 * math.pi * f * t
                        s = math.sin(phase) * (0.22 / (k + 1))
                        val_l += s * c_env * (1.0 - 0.08 * (k % 2))
                        val_r += s * c_env * (0.92 + 0.08 * (k % 2))
            sample_l = max(-32767, min(32767, int(val_l * env * pulse * 9500)))
            sample_r = max(-32767, min(32767, int(val_r * env * pulse * 9500)))
            frames.extend(struct.pack("<hh", sample_l, sample_r))
        wf.writeframes(bytes(frames))

# 3. Mix with sidechain ducking + loudnorm (-14.5 LUFS, TP -1.5 dBTP)
master_audio = "video-production/audio/master/master_audio.wav"
Path("video-production/audio/master").mkdir(parents=True, exist_ok=True)
ducked_tmp = "video-production/audio/master/_ducked.wav"
subprocess.run(
    [
        "ffmpeg", "-y", "-i", master_vo, "-i", str(bed_path),
        "-filter_complex",
        "[0:a]asplit=2[vo][sc];[1:a]volume=0.22[m];[m][sc]sidechaincompress=threshold=0.03:ratio=6:attack=25:release=450[duck];[vo][duck]amix=inputs=2:duration=first:normalize=0[a]",
        "-map", "[a]", "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", ducked_tmp,
    ],
    check=True,
    stdout=subprocess.DEVNULL,
    stderr=subprocess.DEVNULL,
)
subprocess.run(
    [
        "ffmpeg", "-y", "-i", ducked_tmp,
        "-af", "loudnorm=I=-14.5:TP=-1.5:LRA=9",
        "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", master_audio,
    ],
    check=True,
    stdout=subprocess.DEVNULL,
    stderr=subprocess.DEVNULL,
)
Path(ducked_tmp).unlink(missing_ok=True)

report = [
    "# Narration Alignment Report",
    "",
    f"- **Voice:** `{TIMELINE['voice']}`",
    f"- **Master Duration:** `{DURATION:.1f}s` ({TIMELINE['durationInFrames']} frames @ {TIMELINE['fps']} fps)",
    "- **Overlap Check:** 0 overlaps; minimum inter-stem pause >= 0.50s",
    "",
    "| Scene | Title | Window | VO Start | VO Duration | VO End | Gap Since Prev | Status |",
    "|---|---|---|---|---|---|---|---|",
    *alignment_rows,
]
Path("video-production/reports/narration_alignment_report.md").write_text("\n".join(report) + "\n", encoding="utf-8")
print("MASTER_AUDIO_READY:", master_audio)
