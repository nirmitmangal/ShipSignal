import json
import subprocess
import time
from pathlib import Path
import soundfile as sf
import kokoro_onnx

AUD_DIR = Path("video-production/audio/audition")
AUD_DIR.mkdir(parents=True, exist_ok=True)

PASSAGE = (
    "A release can look ready while the work behind it is quietly stuck. "
    "KAN 5, Prepare deployment configuration, blocks KAN 4 and KAN 6. "
    "ShipSignal makes that chain visible, using recorded replay provenance and ranked next actions."
)

WORD_COUNT = len(PASSAGE.split())

KOKORO = kokoro_onnx.Kokoro(
    str(Path.home() / "AppData/Local/Temp/kokoro/kokoro-v1.0.int8.onnx"),
    str(Path.home() / "AppData/Local/Temp/kokoro/voices-v1.0.bin"),
)

CANDIDATES = [
    ("kokoro_am_michael", "kokoro", "am_michael"),
    ("kokoro_bm_george", "kokoro", "bm_george"),
    ("kokoro_af_bella", "kokoro", "af_bella"),
    ("edge_brian_multi", "edge", "en-US-BrianMultilingualNeural"),
]

results = []

from faster_whisper import WhisperModel
print("Loading faster-whisper base.en...", flush=True)
wmodel = WhisperModel("base.en", device="cpu", compute_type="int8")

for cid, engine, voice in CANDIDATES:
    wav_path = AUD_DIR / f"{cid}.wav"
    t0 = time.monotonic()
    if engine == "kokoro":
        samples, sr = KOKORO.create(PASSAGE, voice=voice, speed=0.96, lang="en-us" if not voice.startswith("b") else "en-gb")
        sf.write(str(wav_path), samples, sr)
        raw_sr = sr
    else:
        mp3_path = AUD_DIR / f"{cid}.mp3"
        subprocess.run(
            ["edge-tts", "--voice", voice, "--rate=+0%", "--text", PASSAGE, "--write-media", str(mp3_path)],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        subprocess.run(
            ["ffmpeg", "-y", "-i", str(mp3_path), "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", str(wav_path)],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        raw_sr = 48000
    gen_sec = round(time.monotonic() - t0, 2)
    dur = float(
        subprocess.check_output(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(wav_path)],
            text=True,
        ).strip()
    )
    wpm = round((WORD_COUNT / dur) * 60, 1)

    # Bypass PyAV metadata_errors mismatch by decoding 16kHz f32le mono via ffmpeg directly into numpy
    import numpy as np
    pcm = subprocess.check_output(
        ["ffmpeg", "-y", "-i", str(wav_path), "-ar", "16000", "-ac", "1", "-f", "f32le", "pipe:1"],
        stderr=subprocess.DEVNULL,
    )
    audio_np = np.frombuffer(pcm, dtype=np.float32)
    segs, _ = wmodel.transcribe(audio_np, word_timestamps=True, vad_filter=True)
    transcript_words = []
    for s in segs:
        for w in s.words:
            transcript_words.append(w.word.strip())
    transcribed = " ".join(transcript_words)

    eb = subprocess.run(
        ["ffmpeg", "-i", str(wav_path), "-af", "ebur128=peak=true", "-f", "null", "-"],
        capture_output=True,
        text=True,
    ).stderr
    print(f"{cid}: dur={dur:.2f}s wpm={wpm} gen={gen_sec}s text={transcribed!r}", flush=True)
    results.append({
        "id": cid,
        "engine": engine,
        "voice": voice,
        "durationSec": dur,
        "wpm": wpm,
        "genTimeSec": gen_sec,
        "sampleRate": raw_sr,
        "whisperTranscript": transcribed,
        "wav": str(wav_path),
    })

(AUD_DIR / "audition_report.json").write_text(json.dumps(results, indent=2), encoding="utf-8")
print("AUDITION_COMPLETE")
