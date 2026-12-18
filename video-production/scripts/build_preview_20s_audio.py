import math
import struct
import subprocess
import time
import wave
from pathlib import Path

STEMS = [
    ("p20_01_problem", "One unassigned blocker can hold up an entire release."),
    ("p20_02_intro_detect", "Meet ShipSignal, an Engineering Risk Command Center for Jira."),
    ("p20_03_trace", "It traces KAN 5, KAN 4, and KAN 6 with verified evidence."),
    ("p20_04_recover_sim", "Recovery ranks four actions, and simulation maps five-day exposure."),
    ("p20_05_close", "ShipSignal. Know what will break before your release does."),
]

OUT_DIR = Path("video-production/audio/narration/preview20")
OUT_DIR.mkdir(parents=True, exist_ok=True)
SR = 48000
DUR = 20.0
TOTAL_SAMPLES = int(DUR * SR)

vo_inputs = []
filter_parts = []
mix_labels = []
cursor_sec = 0.20

for i, (name, text) in enumerate(STEMS):
    mp3 = OUT_DIR / f"{name}.mp3"
    wav = OUT_DIR / f"{name}.wav"
    if not mp3.exists() or mp3.stat().st_size <= 1000:
        for attempt in range(3):
            proc = subprocess.run(
                ["edge-tts", "--voice", "en-US-AndrewNeural", "--rate=+8%", "--text", text, "--write-media", str(mp3)],
                capture_output=True,
                text=True,
            )
            if proc.returncode == 0 and mp3.exists() and mp3.stat().st_size > 1000:
                break
            time.sleep(0.4)
    subprocess.run(["ffmpeg", "-y", "-i", str(mp3), "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(wav)], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(wav)], text=True).strip())
    start_sec = round(cursor_sec, 3)
    end_sec = start_sec + dur
    print(f"{name}: start={start_sec:.2f}s dur={dur:.3f}s end={end_sec:.2f}s")
    assert end_sec <= DUR - 0.05, f"Overflow on {name}: end={end_sec:.2f}s"
    cursor_sec = end_sec + 0.16
    vo_inputs.extend(["-i", str(wav)])
    delay_ms = int(round(start_sec * 1000))
    filter_parts.append(f"[{i}:a]adelay={delay_ms}|{delay_ms}[v{i}]")
    mix_labels.append(f"[v{i}]")

vo_wav = OUT_DIR / "preview_20s_vo.wav"
fc = ";".join(filter_parts) + f";{''.join(mix_labels)}amix=inputs={len(STEMS)}:duration=longest:normalize=0,apad=whole_dur=20[vo]"
subprocess.run(["ffmpeg", "-y", *vo_inputs, "-filter_complex", fc, "-map", "[vo]", "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(vo_wav)], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

bed_wav = OUT_DIR / "preview_20s_bed.wav"
chords = [
    (0.0, 7.6, [110.0, 164.81, 220.0, 261.63]),
    (7.6, 16.5, [130.81, 196.0, 246.94, 293.66]),
    (16.5, 20.0, [110.0, 164.81, 220.0, 329.63]),
]
with wave.open(str(bed_wav), "wb") as wf:
    wf.setnchannels(2)
    wf.setsampwidth(2)
    wf.setframerate(SR)
    frames = bytearray()
    for n in range(TOTAL_SAMPLES):
        t = n / SR
        env = min(1.0, t / 0.8) * (max(0.0, (DUR - t) / 1.5) if t > DUR - 1.5 else 1.0)
        pulse = 0.88 + 0.12 * math.sin(2 * math.pi * 0.5 * t)
        vl = vr = 0.0
        for cs, ce, freqs in chords:
            if cs <= t < ce:
                ce_env = min(1.0, (t - cs) / 0.6) * (min(1.0, (ce - t) / 0.6))
                for k, f in enumerate(freqs):
                    s = math.sin(2 * math.pi * f * t) * (0.22 / (k + 1))
                    vl += s * ce_env * (1.0 - 0.08 * (k % 2))
                    vr += s * ce_env * (0.92 + 0.08 * (k % 2))
        frames.extend(struct.pack("<hh", max(-32767, min(32767, int(vl * env * pulse * 9500))), max(-32767, min(32767, int(vr * env * pulse * 9500)))))
    wf.writeframes(bytes(frames))

master20 = "video-production/remotion/public/audio/preview_20s_audio.wav"
duck_tmp = OUT_DIR / "_duck.wav"
subprocess.run([
    "ffmpeg", "-y", "-i", str(vo_wav), "-i", str(bed_wav),
    "-filter_complex", "[0:a]asplit=2[vo][sc];[1:a]volume=0.22[m];[m][sc]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=350[duck];[vo][duck]amix=inputs=2:duration=first:normalize=0[a]",
    "-map", "[a]", "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(duck_tmp),
], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
subprocess.run(["ffmpeg", "-y", "-i", str(duck_tmp), "-af", "loudnorm=I=-14.5:TP=-1.5:LRA=9", "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", master20], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
duck_tmp.unlink(missing_ok=True)
print("PREVIEW_20S_AUDIO_READY:", master20)
