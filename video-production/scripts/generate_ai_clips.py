import json
import subprocess
import time
import urllib.error
import urllib.request
from pathlib import Path

SPACE = "https://lightricks-ltx-video-distilled.hf.space"
KF_DIR = Path("video-production/ai/keyframes")
CLIP_DIR = Path("video-production/ai/clips")
PUB_DIR = Path("video-production/remotion/public/ai")
CLIP_DIR.mkdir(parents=True, exist_ok=True)
PUB_DIR.mkdir(parents=True, exist_ok=True)

SHOTS = [
    {
        "id": "ai_01_release_pressure",
        "keyframe": KF_DIR / "kf01_release_pressure.jpg",
        "duration": 4.5,
        "seed": 311,
        "width": 896,
        "height": 512,
        "prompt": (
            "Slow dramatic 35mm dolly push forward through the dark engineering operations room, "
            "red warning indicator lights pulsing urgently on the server racks in the background, "
            "cool cyan monitor reflections flickering across the glass partition walls, dust motes in volumetric light"
        ),
    },
    {
        "id": "ai_02_dependency_disruption",
        "keyframe": KF_DIR / "kf02_dependency_disruption.jpg",
        "duration": 4.5,
        "seed": 419,
        "width": 896,
        "height": 512,
        "prompt": (
            "Smooth macro orbital camera drift around the glowing red central obsidian node, "
            "bright crimson energy shockwaves racing outward along the two connected filaments into adjacent glass nodes, "
            "surrounding cyan fiber links subtly vibrating in dark volumetric haze, sharp glass reflections"
        ),
    },
    {
        "id": "ai_03_team_too_late",
        "keyframe": KF_DIR / "kf03_team_too_late.jpg",
        "duration": 4.5,
        "seed": 527,
        "width": 896,
        "height": 512,
        "prompt": (
            "Subtle tense camera push-in toward the two engineers looking at out-of-focus telemetry monitors, "
            "red and amber warning lights pulsing gently across their faces and dark glass reflections, "
            "slight realistic breathing and head tilt, shallow depth of field 35mm cinema motion"
        ),
    },
    {
        "id": "ai_04_chaos_to_control",
        "keyframe": KF_DIR / "kf04_chaos_to_control.jpg",
        "duration": 4.5,
        "seed": 631,
        "width": 896,
        "height": 512,
        "prompt": (
            "Dynamic camera glide sweeping left to right past the central glass prism planes, "
            "chaotic crimson filaments swirling and resolving smoothly through the glass refraction into crisp parallel luminous cyan beams streaming steadily to the right"
        ),
    },
    {
        "id": "ai_05_closing_environment",
        "keyframe": KF_DIR / "kf05_closing_environment.jpg",
        "duration": 4.5,
        "seed": 743,
        "width": 896,
        "height": 512,
        "prompt": (
            "Serene ultra-smooth steadicam glide moving slowly forward down the dark architectural glass corridor toward the pre-dawn glow, "
            "clean cyan linear ceiling reflections shifting smoothly along dark floor and warm morning amber sunlight shimmering gently on glass walls"
        ),
    },
]

metadata = []

for shot in SHOTS:
    sid = shot["id"]
    kf = shot["keyframe"]
    raw_mp4 = CLIP_DIR / f"{sid}_raw.mp4"
    out_mp4 = CLIP_DIR / f"{sid}.mp4"
    pub_mp4 = PUB_DIR / f"{sid}.mp4"

    if out_mp4.exists() and out_mp4.stat().st_size > 100_000:
        print(f"SKIP {sid}: already exists", flush=True)
        continue

    boundary = "----ShipSignalBoundaryLTX2026"
    img_bytes = kf.read_bytes()
    body = (
        f"--{boundary}\r\n"
        f'Content-Disposition: form-data; name="files"; filename="{kf.name}"\r\n'
        f"Content-Type: image/jpeg\r\n\r\n"
    ).encode("utf-8") + img_bytes + f"\r\n--{boundary}--\r\n".encode("utf-8")

    up_req = urllib.request.Request(
        f"{SPACE}/gradio_api/upload",
        data=body,
        headers={"Content-Type": f"multipart/form-data; boundary={boundary}", "User-Agent": "Mozilla/5.0"},
        method="POST",
    )
    with urllib.request.urlopen(up_req, timeout=45) as r:
        server_path = json.loads(r.read().decode())[0]

    payload = {
        "data": [
            shot["prompt"],
            "worst quality, inconsistent motion, blurry, jittery, distorted, static frozen camera, readable text, UI letters, bright daylight, watermark",
            {
                "path": server_path,
                "orig_name": kf.name,
                "mime_type": "image/jpeg",
                "is_stream": False,
                "meta": {"_type": "gradio.FileData"},
            },
            None,
            shot["height"],
            shot["width"],
            "image-to-video",
            shot["duration"],
            9,
            shot["seed"],
            False,
            1.6,
            True,
        ]
    }

    call_req = urllib.request.Request(
        f"{SPACE}/gradio_api/call/image_to_video",
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json", "User-Agent": "Mozilla/5.0"},
        method="POST",
    )
    with urllib.request.urlopen(call_req, timeout=45) as r:
        event_id = json.loads(r.read().decode())["event_id"]
    print(f"STARTED {sid}: event={event_id}", flush=True)

    vid_url = None
    used_seed = shot["seed"]
    stream_req = urllib.request.Request(
        f"{SPACE}/gradio_api/call/image_to_video/{event_id}",
        headers={"User-Agent": "Mozilla/5.0"},
    )
    with urllib.request.urlopen(stream_req, timeout=300) as r:
        is_err = False
        for raw in r:
            line = raw.decode("utf-8", errors="replace").rstrip()
            if line:
                print(f"  [{sid}] {line[:300]}", flush=True)
            if line.startswith("event: error"):
                is_err = True
            elif is_err and line.startswith("data:"):
                raise RuntimeError(f"{sid} returned Gradio error: {line}")
            if '"video"' in line and line.startswith("data:"):
                arr = json.loads(line[5:].strip())
                vid_url = arr[0]["video"]["url"]
                used_seed = arr[1] if len(arr) > 1 else shot["seed"]
                break

    if not vid_url:
        raise RuntimeError(f"{sid} produced no video URL")

    urllib.request.urlretrieve(vid_url, raw_mp4)
    # Normalize cleanly to 1920x1080 30fps yuv420p for Remotion consistency without re-encoding glitches
    subprocess.run(
        [
            "ffmpeg", "-y", "-i", str(raw_mp4),
            "-vf", "fps=30,scale=1920:1080:flags=lanczos",
            "-c:v", "libx264", "-preset", "medium", "-crf", "16", "-pix_fmt", "yuv420p", "-an",
            str(out_mp4),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    pub_mp4.write_bytes(out_mp4.read_bytes())

    probe = json.loads(
        subprocess.check_output(
            ["ffprobe", "-v", "error", "-show_entries", "stream=width,height,r_frame_rate,nb_frames", "-show_entries", "format=duration,size", "-of", "json", str(out_mp4)],
            text=True,
        )
    )
    metadata.append({
        "id": sid,
        "provider": "Hugging Face Spaces (lightricks/ltx-video-distilled, zero cost)",
        "mode": "image-to-video",
        "keyframe": str(kf),
        "prompt": shot["prompt"],
        "requestedDurationSec": shot["duration"],
        "sourceDimensions": f"{shot['width']}x{shot['height']}",
        "normalizedClip": str(out_mp4),
        "seed": used_seed,
        "probe": probe,
    })
    print(f"DONE {sid}: dur={probe['format']['duration']}s size={out_mp4.stat().st_size}", flush=True)
    time.sleep(1.0)

meta_path = CLIP_DIR / "ai_generation_metadata.json"
meta_path.write_text(json.dumps(metadata, indent=2), encoding="utf-8")
print("METADATA_SAVED:", meta_path)
