import json
import math
import random
import struct
import subprocess
import wave
from pathlib import Path

ALIGN = json.loads(Path("video-production/audio/narration_alignment.json").read_text(encoding="utf-8"))
NARRATION_WAV = Path("video-production/audio/narration_master.wav")
MUSIC_DIR = Path("video-production/assets/music")
SFX_DIR = Path("video-production/assets/sfx")
MUSIC_DIR.mkdir(parents=True, exist_ok=True)
SFX_DIR.mkdir(parents=True, exist_ok=True)
OUT_MASTER = Path("video-production/remotion/public/audio/master_180s_mix.wav")
OUT_MASTER.parent.mkdir(parents=True, exist_ok=True)

SR = 48000
DUR = float(ALIGN["durationSec"])
N_SAMPLES = int(round(DUR * SR))
RNG = random.Random(2026)

def word_time(section_id: str, needle: str, default: float) -> float:
    for w in ALIGN["words"]:
        if w["sectionId"] == section_id and needle.lower() in w["word"].lower():
            return w["startMs"] / 1000.0
    return default

# Exact word-synced sound design cues from narration_alignment.json
WARN_HIT = word_time("part01_hook", "stuck", 3.30) + 0.10
TICKS = [
    (word_time("part02_problem", "KAN-5", 15.66), 740.0, 0.11),
    (word_time("part02_problem", "blocks", 22.20), 620.0, 0.11),
    (word_time("part02_problem", "KAN-4", 22.42), 820.0, 0.11),
    (word_time("part02_problem", "KAN-6", 27.38), 920.0, 0.11),
    (word_time("part06_detect", "Replay", 92.16), 880.0, 0.10),
    (word_time("part06_detect", "KAN-4", 95.96), 980.0, 0.11),
    (word_time("part07_trace", "KAN-5", 102.36), 760.0, 0.10),
    (word_time("part07_trace", "Blocks", 107.46), 880.0, 0.11),
    (word_time("part07_trace", "KAN-6", 111.36), 980.0, 0.11),
    (word_time("part08_explain", "rules", 124.5), 840.0, 0.09),
    (word_time("part09_recover", "resolve", 136.24), 784.0, 0.13),    # 4 rising notes G5->A5->B5->D6
    (word_time("part09_recover", "ownership", 138.22), 880.0, 0.13),
    (word_time("part09_recover", "recheck", 139.48), 987.77, 0.13),
    (word_time("part09_recover", "confirm", 141.18), 1174.66, 0.13),
    (word_time("part10_simulate", "five-day", 151.18), 720.0, 0.11),
    (word_time("part10_simulate", "baseline", 154.98), 860.0, 0.10),
    (word_time("part10_simulate", "hypothetical", 157.86), 960.0, 0.10),
]

S_REVEAL = next(s["startSec"] for s in ALIGN["sections"] if s["id"] == "part04_reveal")
S_HOW = next(s["startSec"] for s in ALIGN["sections"] if s["id"] == "part05_how")
S_DETECT = next(s["startSec"] for s in ALIGN["sections"] if s["id"] == "part06_detect")
S_EXPLAIN = next(s["startSec"] for s in ALIGN["sections"] if s["id"] == "part08_explain")
S_CONCL = next(s["startSec"] for s in ALIGN["sections"] if s["id"] == "part11_conclusion")

SOFT_IMPACTS = [0.08, WARN_HIT, S_REVEAL, S_DETECT, S_CONCL]

# Realistic subtle mechanical workstation key taps in Part 1 (0.4s .. 7.8s)
KEY_TAPS = []
kt = 0.55
while kt < 7.6:
    KEY_TAPS.append((kt, 1600.0 + RNG.uniform(-320, 420), RNG.uniform(0.025, 0.045)))
    kt += RNG.uniform(0.11, 0.34)

# Original restrained electronic + orchestral progression across exact section boundaries
CHORDS = [
    (0.0, 14.0, [73.42, 110.0, 146.83, 174.61]),            # Dm9 quiet uncertainty
    (14.0, 38.0, [65.41, 98.0, 146.83, 164.81]),            # Dm/C chain demonstration
    (38.0, S_REVEAL, [69.30, 103.83, 155.56, 196.0]),       # Suspended tension build
    (S_REVEAL, S_HOW, [110.0, 164.81, 220.0, 261.63]),      # Am9 ShipSignal clarity
    (S_HOW, S_DETECT, [98.0, 146.83, 196.0, 246.94]),       # G6 architectural explanation
    (S_DETECT, S_EXPLAIN, [87.31, 130.81, 174.61, 220.0]),  # Fmaj7 active workspace probe
    (S_EXPLAIN, 132.0, [98.0, 146.83, 196.0, 220.0]),       # Gsus2 evidence inspection
    (132.0, 150.0, [110.0, 164.81, 220.0, 293.66]),         # Am11 recovery sequence
    (150.0, S_CONCL, [87.31, 130.81, 196.0, 246.94]),       # Fadd9 simulation tension
    (S_CONCL, DUR, [130.81, 164.81, 196.0, 293.66]),        # Cmaj9 serene resolution
]

import numpy as np

score_wav = MUSIC_DIR / "master_180s_score.wav"
print("Synthesizing 180s score + subtle SFX (vectorized)...", flush=True)

t = np.arange(N_SAMPLES, dtype=np.float64) / SR
master_env = np.minimum(1.0, t / 1.2)
fade_out_mask = t > (DUR - 2.6)
master_env[fade_out_mask] *= np.maximum(0.0, (DUR - t[fade_out_mask]) / 2.6)
pulse = 0.89 + 0.11 * np.sin(2.0 * np.pi * 0.75 * t)

vl = np.zeros(N_SAMPLES, dtype=np.float64)
vr = np.zeros(N_SAMPLES, dtype=np.float64)

for cs, ce, freqs in CHORDS:
    i0 = max(0, int(cs * SR))
    i1 = min(N_SAMPLES, int(ce * SR))
    if i1 <= i0:
        continue
    ts = t[i0:i1]
    ce_env = np.minimum(1.0, (ts - cs) / 0.85) * np.minimum(1.0, (ce - ts) / 0.85)
    lift = 1.22 if (S_REVEAL <= cs < S_HOW or cs >= S_CONCL) else 1.0
    pad = np.zeros_like(ts)
    for k, f in enumerate(freqs):
        osc = (
            0.55 * np.sin(2.0 * np.pi * f * ts)
            + 0.30 * np.sin(2.0 * np.pi * (f * 1.0022) * ts)
            + 0.15 * np.sin(2.0 * np.pi * (f * 0.9978) * ts)
        ) * (0.21 / (k + 1)) * lift
        pan_l = 1.0 - 0.14 * (k % 2)
        pan_r = 0.86 + 0.14 * (k % 2)
        vl[i0:i1] += osc * ce_env * pan_l
        vr[i0:i1] += osc * ce_env * pan_r

# Restrained pre-reveal swell (48.0s -> S_REVEAL)
s0 = max(0, int((S_REVEAL - 2.4) * SR))
s1 = min(N_SAMPLES, int((S_REVEAL + 0.08) * SR))
if s1 > s0:
    ts = t[s0:s1]
    p = np.maximum(0.0, (ts - (S_REVEAL - 2.4)) / 2.4)
    rf = 140.0 + 300.0 * (p ** 2.0)
    re = 0.085 * (p ** 1.6) * np.minimum(1.0, (S_REVEAL + 0.08 - ts) / 0.08)
    sw = np.sin(2.0 * np.pi * rf * ts) * re
    vl[s0:s1] += sw
    vr[s0:s1] += sw

# Soft bass impacts
for imp_t in SOFT_IMPACTS:
    i0 = max(0, int(imp_t * SR))
    i1 = min(N_SAMPLES, int((imp_t + 0.90) * SR))
    if i1 <= i0:
        continue
    dt = t[i0:i1] - imp_t
    fd = 38.0 + 44.0 * np.exp(-dt * 9.0)
    ie = np.exp(-dt * 4.2) * (1.0 - np.exp(-dt * 85.0))
    sub = np.sin(2.0 * np.pi * fd * dt) * ie * 0.36
    vl[i0:i1] += sub
    vr[i0:i1] += sub

# Subtle keyboard workstation clicks in Part 1
for kt_t, kf, kamp in KEY_TAPS:
    i0 = max(0, int(kt_t * SR))
    i1 = min(N_SAMPLES, int((kt_t + 0.025) * SR))
    if i1 <= i0:
        continue
    dt = t[i0:i1] - kt_t
    ke = np.exp(-dt * 180.0)
    tap = np.sin(2.0 * np.pi * kf * dt) * ke * kamp
    vl[i0:i1] += tap * 0.85
    vr[i0:i1] += tap

# Crisp analytical UI & node interaction ticks synced to aligned words
for tk_t, tk_f, tk_amp in TICKS:
    i0 = max(0, int(tk_t * SR))
    i1 = min(N_SAMPLES, int((tk_t + 0.14) * SR))
    if i1 <= i0:
        continue
    dt = t[i0:i1] - tk_t
    te = np.exp(-dt * 34.0)
    tk = (np.sin(2.0 * np.pi * tk_f * dt) + 0.35 * np.sin(2.0 * np.pi * tk_f * 1.5 * dt)) * te * tk_amp
    vl[i0:i1] += tk * 0.9
    vr[i0:i1] += tk

sl = np.clip((vl * master_env * pulse) * 14500.0, -32767, 32767).astype("<i2")
sr_arr = np.clip((vr * master_env * pulse) * 14500.0, -32767, 32767).astype("<i2")
stereo = np.column_stack((sl, sr_arr)).tobytes()

with wave.open(str(score_wav), "wb") as wf:
    wf.setnchannels(2)
    wf.setsampwidth(2)
    wf.setframerate(SR)
    wf.writeframes(stereo)

# Sidechain duck music smoothly beneath voiceover + two-pass loudnorm to -14.5 LUFS, -1.5 dBTP
duck_tmp = MUSIC_DIR / "_duck_180s.wav"
subprocess.run(
    [
        "ffmpeg", "-y", "-i", str(NARRATION_WAV), "-i", str(score_wav),
        "-filter_complex", "[0:a]asplit=2[vo][sc];[1:a]volume=0.34[m];[m][sc]sidechaincompress=threshold=0.018:ratio=5.5:attack=20:release=400[duck];[vo][duck]amix=inputs=2:duration=first:normalize=0[a]",
        "-map", "[a]", "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(duck_tmp),
    ],
    check=True,
    stdout=subprocess.DEVNULL,
    stderr=subprocess.DEVNULL,
)
subprocess.run(
    [
        "ffmpeg", "-y", "-i", str(duck_tmp),
        "-af", "loudnorm=I=-14.5:TP=-1.5:LRA=9",
        "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(OUT_MASTER),
    ],
    check=True,
    stdout=subprocess.DEVNULL,
    stderr=subprocess.DEVNULL,
)
duck_tmp.unlink(missing_ok=True)
print("MASTER_180S_MIX_READY:", OUT_MASTER)
