import math
import struct
import subprocess
import time
import wave
from pathlib import Path

STEMS = [
    ("cp20_01_problem", "Releases rarely fail all at once."),
    ("cp20_02_cascade_brand", "One unnoticed blocker spreads fast—until ShipSignal."),
    ("cp20_03_proof", "Replay mode traces KAN 5 to KAN 6, cites evidence, and ranks four recovery steps."),
    ("cp20_04_sim_close", "Five-day simulation exposes two items, never faking release dates. Know before it breaks."),
]

OUT_DIR = Path("video-production/audio/narration/creative_preview20")
OUT_DIR.mkdir(parents=True, exist_ok=True)
SR = 48000
DUR = 20.0
TOTAL_SAMPLES = int(DUR * SR)

# Desired cue start windows matching visual beats cleanly:
MIN_STARTS = [0.20, 2.85, 7.80, 13.85]

vo_inputs = []
filter_parts = []
mix_labels = []
cursor_sec = 0.22

for i, (name, text) in enumerate(STEMS):
    mp3 = OUT_DIR / f"{name}.mp3"
    wav = OUT_DIR / f"{name}.wav"
    if not mp3.exists() or mp3.stat().st_size <= 1000:
        for _ in range(3):
            proc = subprocess.run(
                ["edge-tts", "--voice", "en-US-AndrewNeural", "--rate=+11%", "--text", text, "--write-media", str(mp3)],
                capture_output=True,
                text=True,
            )
            if proc.returncode == 0 and mp3.exists() and mp3.stat().st_size > 1000:
                break
            time.sleep(0.4)
    subprocess.run(
        ["ffmpeg", "-y", "-i", str(mp3), "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(wav)],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    dur = float(
        subprocess.check_output(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(wav)],
            text=True,
        ).strip()
    )
    start_sec = round(max(cursor_sec, MIN_STARTS[i]), 3)
    end_sec = start_sec + dur
    print(f"{name}: start={start_sec:.2f}s dur={dur:.3f}s end={end_sec:.2f}s", flush=True)
    assert end_sec <= DUR - 0.05, f"Overflow on {name}: end={end_sec:.2f}s"
    cursor_sec = end_sec + 0.14
    vo_inputs.extend(["-i", str(wav)])
    delay_ms = int(round(start_sec * 1000))
    filter_parts.append(f"[{i}:a]adelay={delay_ms}|{delay_ms}[v{i}]")
    mix_labels.append(f"[v{i}]")

vo_wav = OUT_DIR / "creative_preview_20s_vo.wav"
fc = ";".join(filter_parts) + f";{''.join(mix_labels)}amix=inputs={len(STEMS)}:duration=longest:normalize=0,apad=whole_dur=20[vo]"
subprocess.run(
    ["ffmpeg", "-y", *vo_inputs, "-filter_complex", fc, "-map", "[vo]", "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(vo_wav)],
    check=True,
    stdout=subprocess.DEVNULL,
    stderr=subprocess.DEVNULL,
)

# Synthesize bespoke cinematic sound bed + impacts + riser + tactile accents
sfx_bed_wav = OUT_DIR / "creative_preview_20s_bed_sfx.wav"
chords = [
    (0.0, 5.4, [73.42, 110.0, 146.83, 174.61]),     # D minor dark tension
    (5.4, 14.0, [98.0, 146.83, 196.0, 220.0]),      # Gsus2 analytical clarity
    (14.0, 20.0, [110.0, 164.81, 220.0, 261.63]),   # A minor resolution
]
IMPACTS = [0.04, 2.60, 5.40, 14.10]
TICKS = [8.10, 10.75, 12.55, 14.70, 17.60]

with wave.open(str(sfx_bed_wav), "wb") as wf:
    wf.setnchannels(2)
    wf.setsampwidth(2)
    wf.setframerate(SR)
    frames = bytearray()
    for n in range(TOTAL_SAMPLES):
        t = n / SR
        master_env = min(1.0, t / 0.25) * (max(0.0, (DUR - t) / 1.2) if t > DUR - 1.2 else 1.0)
        pulse = 0.86 + 0.14 * math.sin(2 * math.pi * 0.65 * t)
        vl = vr = 0.0

        # Harmonic music pad
        for cs, ce, freqs in chords:
            if cs <= t < ce:
                ce_env = min(1.0, (t - cs) / 0.35) * min(1.0, (ce - t) / 0.45)
                for k, f in enumerate(freqs):
                    s = math.sin(2 * math.pi * f * t) * (0.20 / (k + 1))
                    vl += s * ce_env * (1.0 - 0.10 * (k % 2))
                    vr += s * ce_env * (0.90 + 0.10 * (k % 2))

        # Restrained shimmer riser 2.8s -> 5.4s leading into ShipSignal reveal
        if 2.8 <= t < 5.42:
            p = (t - 2.8) / 2.6
            freq = 140.0 + 420.0 * (p ** 2.2)
            r_amp = 0.14 * (p ** 1.6) * min(1.0, (5.42 - t) / 0.06)
            shimmer = math.sin(2 * math.pi * freq * t) + 0.4 * math.sin(2 * math.pi * freq * 1.5 * t)
            vl += shimmer * r_amp
            vr += shimmer * r_amp

        # Low-frequency sub-bass impacts
        for imp_t in IMPACTS:
            dt = t - imp_t
            if 0.0 <= dt < 0.75:
                f_drop = 34.0 + 56.0 * math.exp(-dt * 12.0)
                i_env = math.exp(-dt * 5.2) * (1.0 - math.exp(-dt * 120.0))
                sub = math.sin(2 * math.pi * f_drop * dt) * i_env * 0.55
                vl += sub
                vr += sub

        # Restrained analytical UI / transition ticks
        for tk_t in TICKS:
            dt = t - tk_t
            if 0.0 <= dt < 0.12:
                tk_env = math.exp(-dt * 42.0)
                tick = (math.sin(2 * math.pi * 880.0 * dt) + 0.5 * math.sin(2 * math.pi * 1320.0 * dt)) * tk_env * 0.18
                vl += tick * 0.85
                vr += tick * 1.0

        sl = max(-32767, min(32767, int((vl * master_env * pulse) * 14000)))
        sr = max(-32767, min(32767, int((vr * master_env * pulse) * 14000)))
        frames.extend(struct.pack("<hh", sl, sr))
    wf.writeframes(bytes(frames))

master20 = Path("video-production/remotion/public/audio/creative_preview_20s_audio.wav")
duck_tmp = OUT_DIR / "_duck.wav"
subprocess.run(
    [
        "ffmpeg", "-y", "-i", str(vo_wav), "-i", str(sfx_bed_wav),
        "-filter_complex", "[0:a]asplit=2[vo][sc];[1:a]volume=0.38[m];[m][sc]sidechaincompress=threshold=0.025:ratio=6:attack=15:release=320[duck];[vo][duck]amix=inputs=2:duration=first:normalize=0[a]",
        "-map", "[a]", "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(duck_tmp),
    ],
    check=True,
    stdout=subprocess.DEVNULL,
    stderr=subprocess.DEVNULL,
)
subprocess.run(
    ["ffmpeg", "-y", "-i", str(duck_tmp), "-af", "loudnorm=I=-14.5:TP=-1.5:LRA=9", "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(master20)],
    check=True,
    stdout=subprocess.DEVNULL,
    stderr=subprocess.DEVNULL,
)
duck_tmp.unlink(missing_ok=True)
print("CREATIVE_PREVIEW_AUDIO_READY:", master20)
