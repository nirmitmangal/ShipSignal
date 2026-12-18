import json
import shutil
import subprocess
from pathlib import Path
from gradio_client import Client, handle_file

CLIP_DIR = Path("video-production/ai/clips")
PUB_DIR = Path("video-production/remotion/public/ai")
PUB_DIR.mkdir(parents=True, exist_ok=True)

TARGETS = [
    (
        "ai_03_team_too_late",
        "video-production/ai/keyframes/kf03_team_too_late.jpg",
        "Subtle tense cinema push-in toward the two engineering leads watching out-of-focus telemetry monitors, pulsing warning red and amber reflections across their faces and dark glass wall, gentle realistic breathing and glance",
        527,
    ),
    (
        "ai_04_chaos_to_control",
        "video-production/ai/keyframes/kf04_chaos_to_control.jpg",
        "Dynamic smooth horizontal glide passing central optical glass planes as chaotic swirling red warning threads transform and straighten into luminous parallel cyan beams streaming cleanly rightward",
        631,
    ),
    (
        "ai_05_closing_environment",
        "video-production/ai/keyframes/kf05_closing_environment.jpg",
        "Serene ultra-smooth steadicam camera gliding slowly forward down the dark glass engineering corridor, cool cyan linear reflections moving smoothly along the floor beside warm morning light",
        743,
    ),
]

client = Client("Saravutw/WAN2.2_I2V_LIGHTNING_4-8step_custom")
results = []

for sid, kf_path, prompt, seed in TARGETS:
    raw_mp4 = CLIP_DIR / f"{sid}_raw.mp4"
    out_mp4 = CLIP_DIR / f"{sid}.mp4"
    pub_mp4 = PUB_DIR / f"{sid}.mp4"
    try:
        res = client.predict(
            input_image=handle_file(kf_path),
            last_image=None,
            prompt=prompt,
            steps=4,
            negative_prompt="blurry, low quality, chaotic, deformed, watermark, bad anatomy, static frozen frame",
            duration_seconds=3.5,
            guidance_scale=1.0,
            guidance_scale_2=1.0,
            seed=seed,
            randomize_seed=False,
            quality=5,
            scheduler="UniPCMultistep",
            flow_shift=3.0,
            frame_multiplier=16,
            safe_mode=False,
            video_component=True,
            api_name="/generate_video",
        )
        src = Path(res[0] if isinstance(res[0], str) else res[0]["video"])
        shutil.copyfile(src, raw_mp4)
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
        shutil.copyfile(out_mp4, pub_mp4)
        print("SUCCESS", sid, out_mp4.stat().st_size, flush=True)
        results.append({"id": sid, "status": "generated", "provider": "Hugging Face Spaces (Saravutw/WAN2.2_I2V_LIGHTNING_4-8step_custom)", "keyframe": kf_path, "seed": seed})
    except Exception as e:
        print("STOPPED", sid, type(e).__name__, str(e), flush=True)
        results.append({"id": sid, "status": "quota_or_error", "error": str(e)})
        break

(CLIP_DIR / "wan22_batch_log.json").write_text(json.dumps(results, indent=2), encoding="utf-8")
