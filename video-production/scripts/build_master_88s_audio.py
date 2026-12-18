import math
import struct
import subprocess
import time
import wave
from pathlib import Path

# Act windows (start_sec, end_sec, id, narration_text)
ACTS = [
    (
        0.30,
        9.60,
        "m01_problem",
        "Releases rarely fail all at once. One blocker goes unnoticed. Dependencies pile up. Teams discover the impact when it's already too late.",
    ),
    (
        10.20,
        18.70,
        "m02_ripple",
        "One blocked task can put the work behind it at risk. Without upstream visibility, exposure compounds across dependent issues.",
    ),
    (
        19.40,
        24.80,
        "m03_reveal",
        "Meet ShipSignal. Know what will break before your release does.",
    ),
    (
        25.60,
        35.60,
        "m04_detect",
        "In Replay mode, Risk Radar scans workspace context, surfaces Replayed Data provenance, and flags KAN 4 as High Risk.",
    ),
    (
        36.40,
        46.60,
        "m05_trace",
        "Trace actual dependency edges on the canvas: unassigned KAN 5 blocks KAN 4, which blocks KAN 6 downstream.",
    ),
    (
        47.40,
        57.60,
        "m06_explain",
        "Every blocked assessment links directly to triggered risk rules, recorded replay evidence, and explicit missing-context warnings.",
    ),
    (
        58.30,
        67.50,
        "m07_recover",
        "A deterministic recovery plan sequences four read-only steps: unblocking and assigning KAN 5 first, then rechecking downstream context.",
    ),
    (
        68.30,
        77.50,
        "m08_simulate",
        "Run a hypothetical five-day delay on KAN 5. Both baseline and five-day scenarios expose two items, with projected date set to None.",
    ),
    (
        78.20,
        87.60,
        "m09_payoff",
        "Detect risk. Trace dependencies. Understand the impact. Find a recovery path. ShipSignal helps engineering teams see trouble before it derails the release.",
    ),
]

OUT_DIR = Path("video-production/audio/narration/master88")
OUT_DIR.mkdir(parents=True, exist_ok=True)
SR = 48000
DUR = 89.0
TOTAL_SAMPLES = int(DUR * SR)

vo_inputs = []
filter_parts = []
mix_labels = []
cursor_sec = 0.25

for i, (min_start, max_end, name, text) in enumerate(ACTS):
    mp3 = OUT_DIR / f"{name}.mp3"
    wav = OUT_DIR / f"{name}.wav"
    if not mp3.exists() or mp3.stat().st_size <= 1000:
        for _ in range(3):
            proc = subprocess.run(
                ["edge-tts", "--voice", "en-US-AndrewNeural", "--rate=+6%", "--text", text, "--write-media", str(mp3)],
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
    start_sec = round(max(cursor_sec, min_start), 3)
    end_sec = start_sec + dur
    print(f"{name}: start={start_sec:.2f}s dur={dur:.3f}s end={end_sec:.2f}s (limit={max_end:.2f}s)", flush=True)
    if end_sec > max_end:
        print(f"  WARNING: {name} slightly exceeds act window by {end_sec - max_end:.2f}s")
    assert end_sec <= DUR - 0.15, f"Overflow past 88s on {name}: end={end_sec:.2f}s"
    cursor_sec = end_sec + 0.35
    vo_inputs.extend(["-i", str(wav)])
    delay_ms = int(round(start_sec * 1000))
    filter_parts.append(f"[{i}:a]adelay={delay_ms}|{delay_ms}[v{i}]")
    mix_labels.append(f"[v{i}]")

vo_wav = OUT_DIR / "master_88s_vo.wav"
fc = ";".join(filter_parts) + f";{''.join(mix_labels)}amix=inputs={len(ACTS)}:duration=longest:normalize=0,apad=whole_dur=89[vo]"
subprocess.run(
    ["ffmpeg", "-y", *vo_inputs, "-filter_complex", fc, "-map", "[vo]", "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(vo_wav)],
    check=True,
    stdout=subprocess.DEVNULL,
    stderr=subprocess.DEVNULL,
)

# Original restrained electronic/orchestral hybrid score + subtle impacts + UI clicks
bed_wav = OUT_DIR / "master_88s_bed_sfx.wav"
# Warm analog-like harmonic progressions (D minor tension -> A minor analytical -> C/G resolve)
CHORDS = [
    (0.0, 10.0, [73.42, 110.0, 146.83, 174.61]),     # Dm9 low tension
    (10.0, 19.0, [65.41, 98.0, 146.83, 164.81]),     # Dm/C cascade pulse
    (19.0, 25.2, [110.0, 164.81, 220.0, 261.63]),    # Am crisp reveal
    (25.2, 47.0, [98.0, 146.83, 196.0, 246.94]),     # Gsus2/G focused analysis
    (47.0, 68.0, [87.31, 130.81, 174.61, 220.0]),    # Fmaj7 steady evidence & plan
    (68.0, 78.0, [98.0, 146.83, 196.0, 220.0]),      # Gsus4 simulation build
    (78.0, 89.0, [110.0, 164.81, 220.0, 329.63]),    # Am -> Emaj calm resolution
]
SUBTLE_IMPACTS = [0.05, 10.0, 19.0, 36.0, 58.0, 78.0]
UI_CLICKS = [29.6, 41.2, 43.0, 52.8, 59.0, 61.5, 69.5, 71.2, 74.5]

with wave.open(str(bed_wav), "wb") as wf:
    wf.setnchannels(2)
    wf.setsampwidth(2)
    wf.setframerate(SR)
    frames = bytearray()
    for n in range(TOTAL_SAMPLES):
        t = n / SR
        master_env = min(1.0, t / 0.6) * (max(0.0, (DUR - t) / 2.2) if t > DUR - 2.2 else 1.0)
        # Gentle 96 BPM rhythmic pulse (1.6 Hz quarter-note envelope on bass harmonic)
        pulse = 0.88 + 0.12 * math.sin(2 * math.pi * 0.8 * t)
        vl = vr = 0.0

        for cs, ce, freqs in CHORDS:
            if cs <= t < ce:
                ce_env = min(1.0, (t - cs) / 0.7) * min(1.0, (ce - t) / 0.7)
                for k, f in enumerate(freqs):
                    # Subtle string-like detuned chorus pair for warm orchestral pad
                    s = (math.sin(2 * math.pi * f * t) * 0.65 + math.sin(2 * math.pi * (f * 1.0025) * t) * 0.35) * (0.20 / (k + 1))
                    pan_l = 1.0 - 0.12 * (k % 2)
                    pan_r = 0.88 + 0.12 * (k % 2)
                    vl += s * ce_env * pan_l
                    vr += s * ce_env * pan_r

        # Restrained shimmer riser 16.5s -> 19.0s before Brand Reveal
        if 16.5 <= t < 19.02:
            p = (t - 16.5) / 2.5
            rf = 130.0 + 340.0 * (p ** 2.0)
            re = 0.09 * (p ** 1.5) * min(1.0, (19.02 - t) / 0.08)
            rs = math.sin(2 * math.pi * rf * t)
            vl += rs * re
            vr += rs * re

        # Soft bass impacts at Act boundaries (restrained, non-trailer)
        for imp_t in SUBTLE_IMPACTS:
            dt = t - imp_t
            if 0.0 <= dt < 0.85:
                fd = 36.0 + 48.0 * math.exp(-dt * 10.0)
                ie = math.exp(-dt * 4.5) * (1.0 - math.exp(-dt * 90.0))
                sub = math.sin(2 * math.pi * fd * dt) * ie * 0.42
                vl += sub
                vr += sub

        # Restrained glass UI interaction ticks
        for tk_t in UI_CLICKS:
            dt = t - tk_t
            if 0.0 <= dt < 0.09:
                te = math.exp(-dt * 50.0)
                tk = (math.sin(2 * math.pi * 920.0 * dt) + 0.4 * math.sin(2 * math.pi * 1380.0 * dt)) * te * 0.13
                vl += tk * 0.9
                vr += tk

        sl = max(-32767, min(32767, int((vl * master_env * pulse) * 14500)))
        sr = max(-32767, min(32767, int((vr * master_env * pulse) * 14500)))
        frames.extend(struct.pack("<hh", sl, sr))
    wf.writeframes(bytes(frames))

master88 = Path("video-production/remotion/public/audio/master_88s_audio.wav")
duck_tmp = OUT_DIR / "_duck.wav"
# Clean high-clarity EQ/compression on narration + smooth sidechain ducking on music bed
subprocess.run(
    [
        "ffmpeg", "-y", "-i", str(vo_wav), "-i", str(bed_wav),
        "-filter_complex", "[0:a]highpass=f=80,acompressor=threshold=-18dB:ratio=2.5:attack=10:release=120,asplit=2[vo][sc];[1:a]volume=0.34[m];[m][sc]sidechaincompress=threshold=0.02:ratio=6:attack=18:release=380[duck];[vo][duck]amix=inputs=2:duration=first:normalize=0[a]",
        "-map", "[a]", "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(duck_tmp),
    ],
    check=True,
    stdout=subprocess.DEVNULL,
    stderr=subprocess.DEVNULL,
)
subprocess.run(
    ["ffmpeg", "-y", "-i", str(duck_tmp), "-af", "loudnorm=I=-14.5:TP=-1.5:LRA=9", "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(master88)],
    check=True,
    stdout=subprocess.DEVNULL,
    stderr=subprocess.DEVNULL,
)
duck_tmp.unlink(missing_ok=True)
print("MASTER_88S_AUDIO_READY:", master88)
