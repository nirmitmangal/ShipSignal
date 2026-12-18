import difflib
import json
import re
import subprocess
import time
from pathlib import Path
import kokoro_onnx
import numpy as np
import soundfile as sf
from faster_whisper import WhisperModel

PARTS = [
    {
        "id": "part01_hook",
        "targetSec": 0.6,
        "tts": "A release can look ready while the work behind it is quietly stuck. One unresolved dependency can hold up testing, coordination, and everything that needs to happen next.",
        "display": "A release can look ready while the work behind it is quietly stuck. One unresolved dependency can hold up testing, coordination, and everything that needs to happen next.",
    },
    {
        "id": "part02_problem",
        "targetSec": 14.2,
        "tts": "Here is the chain. K A N 5, Prepare deployment configuration, is high priority, still To Do, and unassigned. It blocks K A N 4, ShipSignal Live Integration Test. K A N 4 then blocks K A N 6, Release smoke testing. Three work items, connected by two blocking relationships, and one upstream task sits at the center.",
        "display": "Here is the chain. KAN-5, Prepare deployment configuration, is high priority, still To Do, and unassigned. It blocks KAN-4, ShipSignal Live Integration Test. KAN-4 then blocks KAN-6, Release smoke testing. Three work items, connected by two blocking relationships — and one upstream task sits at the center.",
    },
    {
        "id": "part03_why",
        "targetSec": 38.2,
        "tts": "When each ticket is viewed alone, the wider impact is easy to miss. Teams must manually trace links, identify ownership gaps, and work out what else is waiting.",
        "display": "When each ticket is viewed alone, the wider impact is easy to miss. Teams must manually trace links, identify ownership gaps, and work out what else is waiting.",
    },
    {
        "id": "part04_reveal",
        "targetSec": 50.4,
        "tts": "ShipSignal makes that investigation visible. It is an Engineering Risk Command Center for Jira, built to help teams detect risk, understand dependencies, and choose a practical next step.",
        "display": "ShipSignal makes that investigation visible. It is an Engineering Risk Command Center for Jira, built to help teams detect risk, understand dependencies, and choose a practical next step.",
    },
    {
        "id": "part05_how",
        "targetSec": 64.6,
        "tts": "ShipSignal brings together available Jira issue and relationship data, normalizes it into a dependency graph, and evaluates explicit risk rules. It traces downstream exposure, keeps evidence and source provenance visible, and generates ranked, read-only recovery recommendations.",
        "display": "ShipSignal brings together available Jira issue and relationship data, normalizes it into a dependency graph, and evaluates explicit risk rules. It traces downstream exposure, keeps evidence and source provenance visible, and generates ranked, read-only recovery recommendations.",
    },
    {
        "id": "part06_detect",
        "targetSec": 85.4,
        "tts": "Now let's see it in the product. First, check the data source shown on screen. This walkthrough uses recorded Replay data, clearly labeled on screen. Then open K A N 4 and inspect its risk assessment.",
        "display": "Now let's see it in the product. First, check the data source shown on screen. This walkthrough uses recorded Replay data, clearly labeled on screen. Then open KAN-4 and inspect its risk assessment.",
    },
    {
        "id": "part07_trace",
        "targetSec": 100.2,
        "tts": "Select the upstream blocker. K A N 5 is still To Do, High priority, and unassigned. Follow its Blocks link into K A N 4, then follow the next edge to K A N 6. The chain is now visible, not buried across separate tickets.",
        "display": "Select the upstream blocker. KAN-5 is still To Do, High priority, and unassigned. Follow its Blocks link into KAN-4, then follow the next edge to KAN-6. The chain is now visible, not buried across separate tickets.",
    },
    {
        "id": "part08_explain",
        "targetSec": 118.2,
        "tts": "Open Risk and Evidence. Here, the assessment is not just a red label. You can inspect the rules that fired, the linked records behind them, and the missing context that still needs attention.",
        "display": "Open Risk and Evidence. Here, the assessment is not just a red label. You can inspect the rules that fired, the linked records behind them, and the missing context that still needs attention.",
    },
    {
        "id": "part09_recover",
        "targetSec": 132.0,
        "tts": "Next, Recovery turns the analysis into four ranked actions: resolve the central blocker, assign ownership, recheck downstream work, and confirm the missing dependency context. The plan is read-only. ShipSignal does not change Jira issues.",
        "display": "Next, Recovery turns the analysis into four ranked actions: resolve the central blocker, assign ownership, recheck downstream work, and confirm the missing dependency context. The plan is read-only. ShipSignal does not change Jira issues.",
    },
    {
        "id": "part10_simulate",
        "targetSec": 150.2,
        "tts": "Finally, run the five-day exposure simulation for K A N 5. The baseline shows two exposed items; the hypothetical shows two as well. K A N 4 is one hop away and K A N 6 is two. No release date is invented.",
        "display": "Finally, run the five-day exposure simulation for KAN-5. The baseline shows two exposed items; the hypothetical shows two as well. KAN-4 is one hop away and KAN-6 is two. No release date is invented.",
    },
    {
        "id": "part11_conclusion",
        "targetSec": 167.8,
        "tts": "ShipSignal turns scattered signals into a clearer path: detect, trace, simulate, recommend, and explain. See the risk before it becomes your release surprise.",
        "display": "ShipSignal turns scattered signals into a clearer path: detect, trace, simulate, recommend, and explain. See the risk before it becomes your release surprise.",
    },
]

OUT_DIR = Path("video-production/audio/stems_180s")
OUT_DIR.mkdir(parents=True, exist_ok=True)
AUDIO_ROOT = Path("video-production/audio")
FPS = 30
TARGET_TOTAL_SEC = 180.0

kdir = Path.home() / "AppData/Local/Temp/kokoro"
kokoro = kokoro_onnx.Kokoro(str(kdir / "kokoro-v1.0.onnx"), str(kdir / "voices-v1.0.bin"))
whisper = WhisperModel("base.en", device="cpu", compute_type="int8")

def norm_token(t: str) -> str:
    return re.sub(r"[^a-z0-9]", "", t.lower())

def expand_display_for_align(display_words):
    # Expand "KAN-5," -> ["k", "a", "n", "5"] for forced mapping while preserving display index!
    expanded = []
    for idx, w in enumerate(display_words):
        clean = re.sub(r"[^a-zA-Z0-9-]", "", w)
        if re.match(r"^KAN-\d+$", clean):
            num = clean.split("-")[1]
            for ch in ["k", "a", "n", num]:
                expanded.append((ch, idx))
        else:
            expanded.append((norm_token(w), idx))
    return expanded

def format_srt_time(ms: int) -> str:
    h = ms // 3_600_000
    m = (ms % 3_600_000) // 60_000
    s = (ms % 60_000) // 1000
    rem = ms % 1000
    return f"{h:02d}:{m:02d}:{s:02d},{rem:03d}"

stem_records = []
cursor_sec = 0.6

for part in PARTS:
    pid = part["id"]
    raw_wav = OUT_DIR / f"{pid}_raw.wav"
    clean_wav = OUT_DIR / f"{pid}.wav"

    t0 = time.monotonic()
    if not clean_wav.exists() or clean_wav.stat().st_size < 10_000:
        samples, sr = kokoro.create(part["tts"], voice="am_michael", speed=1.07, lang="en-us")
        sf.write(str(raw_wav), samples, sr)

        # Trim edge silence, resample to crisp 48kHz stereo, subtle clarity EQ + gentle leveling
        subprocess.run(
            [
                "ffmpeg", "-y", "-i", str(raw_wav),
                "-af", "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,highpass=f=75,acompressor=threshold=-18dB:ratio=2.2:attack=8:release=90,loudnorm=I=-16:TP=-2.0:LRA=11",
                "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(clean_wav),
            ],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )

    dur = float(
        subprocess.check_output(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(clean_wav)],
            text=True,
        ).strip()
    )
    start_sec = round(max(cursor_sec, part["targetSec"]), 3)
    end_sec = round(start_sec + dur, 3)
    wpm = round((len(part["display"].split()) / dur) * 60, 1)
    print(f"{pid}: start={start_sec:.2f}s dur={dur:.2f}s end={end_sec:.2f}s wpm={wpm} gen={time.monotonic()-t0:.1f}s", flush=True)

    # Forced alignment via Whisper word timestamps mapped cleanly onto canonical display words
    pcm = subprocess.check_output(
        ["ffmpeg", "-y", "-i", str(clean_wav), "-ar", "16000", "-ac", "1", "-f", "f32le", "pipe:1"],
        stderr=subprocess.DEVNULL,
    )
    segs, _ = whisper.transcribe(np.frombuffer(pcm, dtype=np.float32), word_timestamps=True, vad_filter=False)
    wh_words = []
    for seg in segs:
        for wd in seg.words:
            wh_words.append((norm_token(wd.word), float(wd.start), float(wd.end)))

    disp_words = [w for w in part["display"].split() if w != "—"]
    exp = expand_display_for_align(disp_words)
    exp_keys = [e[0] for e in exp]
    wh_keys = [w[0] for w in wh_words]

    # Map expanded canonical tokens to whisper word spans, falling back to proportional span if unmatched
    sm = difflib.SequenceMatcher(None, exp_keys, wh_keys)
    token_spans = [None] * len(exp)
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == "equal":
            for k in range(i2 - i1):
                token_spans[i1 + k] = (wh_words[j1 + k][1], wh_words[j1 + k][2])
        elif tag == "replace" and (i2 - i1) > 0 and (j2 - j1) > 0:
            t_start = wh_words[j1][1]
            t_end = wh_words[j2 - 1][2]
            step = (t_end - t_start) / (i2 - i1)
            for k in range(i2 - i1):
                token_spans[i1 + k] = (t_start + k * step, t_start + (k + 1) * step)

    # Interpolate any missing token spans monotonically
    for i in range(len(token_spans)):
        if token_spans[i] is None:
            prev_t = 0.0
            for p in range(i - 1, -1, -1):
                if token_spans[p] is not None:
                    prev_t = token_spans[p][1]
                    break
            next_t = dur
            next_idx = len(token_spans)
            for nx in range(i + 1, len(token_spans)):
                if token_spans[nx] is not None:
                    next_t = token_spans[nx][0]
                    next_idx = nx
                    break
            span_count = next_idx - i
            slot = max(0.05, (next_t - prev_t) / span_count)
            token_spans[i] = (prev_t, min(dur, prev_t + slot))

    # Group expanded spans back per display word
    word_times = []
    for d_idx, word in enumerate(disp_words):
        spans = [token_spans[ei] for ei, (_, parent_idx) in enumerate(exp) if parent_idx == d_idx]
        w_start = max(0.0, min(s[0] for s in spans))
        w_end = min(dur, max(s[1] for s in spans))
        word_times.append((word, start_sec + w_start, start_sec + max(w_start + 0.06, w_end)))

    cursor_sec = end_sec + 0.55
    stem_records.append({
        "id": pid,
        "targetSec": part["targetSec"],
        "spokenStartSec": start_sec,
        "spokenEndSec": end_sec,
        "spokenDurSec": dur,
        "wpm": wpm,
        "displayText": part["display"],
        "wav": str(clean_wav),
        "wordTimes": word_times,
    })

last_end = stem_records[-1]["spokenEndSec"]
total_sec = round(max(TARGET_TOTAL_SEC, last_end + 0.9), 3)
print(f"LAST_SPOKEN_END={last_end:.2f}s FINAL_TIMELINE_DUR={total_sec:.2f}s", flush=True)

# Assign contiguous non-overlapping scene boundaries synced around actual speech
scenes = []
for idx, st in enumerate(stem_records):
    if idx == 0:
        sc_start = 0.0
    else:
        prev_end = scenes[idx - 1]["endSec"]
        sc_start = prev_end
    if idx < len(stem_records) - 1:
        next_spoken = stem_records[idx + 1]["spokenStartSec"]
        gap = next_spoken - st["spokenEndSec"]
        sc_end = round(st["spokenEndSec"] + min(0.80, max(0.20, gap * 0.55)), 3)
    else:
        sc_end = total_sec
    start_f = int(round(sc_start * FPS))
    end_f = int(round(sc_end * FPS))
    scenes.append({
        "id": st["id"],
        "startSec": round(start_f / FPS, 3),
        "endSec": round(end_f / FPS, 3),
        "startFrame": start_f,
        "endFrame": end_f,
        "durationFrames": end_f - start_f,
        "spokenStartSec": st["spokenStartSec"],
        "spokenEndSec": st["spokenEndSec"],
        "wpm": st["wpm"],
        "displayText": st["displayText"],
    })

# Assemble continuous narration_master.wav
n_stems = len(stem_records)
inputs = []
filter_parts = []
mix_labels = []
for i, st in enumerate(stem_records):
    inputs.extend(["-i", st["wav"]])
    delay_ms = int(round(st["spokenStartSec"] * 1000))
    filter_parts.append(f"[{i}:a]adelay={delay_ms}|{delay_ms}[s{i}]")
    mix_labels.append(f"[s{i}]")

fc = ";".join(filter_parts) + f";{''.join(mix_labels)}amix=inputs={n_stems}:duration=longest:normalize=0,apad=whole_dur={total_sec}[out]"
narration_master = AUDIO_ROOT / "narration_master.wav"
subprocess.run(
    ["ffmpeg", "-y", *inputs, "-filter_complex", fc, "-map", "[out]", "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(narration_master)],
    check=True,
    stdout=subprocess.DEVNULL,
    stderr=subprocess.DEVNULL,
)

# Build word timeline + @remotion/captions format + SRT cues
all_words = []
captions = []
srt_cues = []
cue_idx = 1

for st in stem_records:
    wt = st["wordTimes"]
    for idx, (word, ws, we) in enumerate(wt):
        s_ms = int(round(ws * 1000))
        e_ms = int(round(we * 1000))
        all_words.append({
            "sectionId": st["id"],
            "word": word,
            "startMs": s_ms,
            "endMs": e_ms,
            "startFrame": int(round(ws * FPS)),
            "endFrame": int(round(we * FPS)),
        })
        captions.append({
            "text": word if idx == 0 else f" {word}",
            "startMs": s_ms,
            "endMs": e_ms,
            "timestampMs": (s_ms + e_ms) // 2,
            "confidence": 1.0,
        })

    # Phrase-broken readable SRT cues (max 2 lines x 42 chars, min 1.0s, zero overlap)
    buf = []
    char_count = 0
    for idx, (word, ws, we) in enumerate(wt):
        buf.append((word, ws, we))
        char_count += len(word) + 1
        ends_sentence = word.endswith((".", "?", "!", ":", ";", ","))
        is_last = idx == len(wt) - 1
        dur_so_far = we - buf[0][1]
        if is_last or (ends_sentence and dur_so_far >= 1.2 and char_count >= 28) or char_count >= 72:
            raw_text = " ".join(x[0] for x in buf)
            # Wrap neatly into <=2 balanced lines of <=42 chars
            if len(raw_text) > 42:
                words_list = raw_text.split()
                half = len(raw_text) // 2
                split_i = 1
                acc = len(words_list[0])
                for j in range(1, len(words_list)):
                    if abs((acc + 1 + len(words_list[j])) - half) <= abs(acc - half):
                        acc += 1 + len(words_list[j])
                        split_i = j + 1
                    else:
                        break
                line1 = " ".join(words_list[:split_i])
                line2 = " ".join(words_list[split_i:])
                cue_text = f"{line1}\n{line2}" if line2 else line1
            else:
                cue_text = raw_text
            c_start_ms = int(round(buf[0][1] * 1000))
            c_end_ms = max(c_start_ms + 1000, int(round(buf[-1][2] * 1000)))
            srt_cues.append((c_start_ms, c_end_ms, cue_text))
            buf = []
            char_count = 0

# Enforce zero cue overlap (min 2-frame ~67ms gap)
for i in range(len(srt_cues) - 1):
    s_ms, e_ms, txt = srt_cues[i]
    next_s = srt_cues[i + 1][0]
    if e_ms > next_s - 67:
        srt_cues[i] = (s_ms, max(s_ms + 800, next_s - 67), txt)

srt_lines = []
for idx, (s_ms, e_ms, txt) in enumerate(srt_cues, 1):
    srt_lines.append(f"{idx}\n{format_srt_time(s_ms)} --> {format_srt_time(e_ms)}\n{txt}\n")

(AUDIO_ROOT / "narration.srt").write_text("\n".join(srt_lines), encoding="utf-8")
(AUDIO_ROOT / "narration_transcript.txt").write_text(
    "\n\n".join(f"[{s['id']}] ({s['spokenStartSec']:.2f}s - {s['spokenEndSec']:.2f}s)\n{s['displayText']}" for s in stem_records),
    encoding="utf-8",
)
alignment = {
    "voice": "Kokoro v1.0 FP32 (am_michael, speed=1.07)",
    "fps": FPS,
    "durationSec": round(scenes[-1]["endSec"], 3),
    "totalFrames": scenes[-1]["endFrame"],
    "sections": scenes,
    "words": all_words,
    "captions": captions,
}
(AUDIO_ROOT / "narration_alignment.json").write_text(json.dumps(alignment, indent=2), encoding="utf-8")
print("VOICEOVER_PIPELINE_READY:", scenes[-1]["endSec"], "s", scenes[-1]["endFrame"], "frames")
