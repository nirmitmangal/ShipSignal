import json
import sys
import urllib.error
import urllib.request
from pathlib import Path

SPACE = "https://multimodalart-wan2-1-fast.hf.space"
IMG_PATH = Path(r"C:\Users\nirmi\.gemini\antigravity\brain\e337d95c-e97a-474b-9caf-39bb532fb3ae\kf01_release_pressure_v2_1797611183161.jpg")
OUT_MP4 = Path(r"d:\ShipSignal\video-production\ai\test\wan21_i2v_test.mp4")

# Step 1: upload image via Gradio /gradio_api/upload
boundary = "----ShipSignalBoundary7d8e9f"
img_bytes = IMG_PATH.read_bytes()
body = (
    f"--{boundary}\r\n"
    f'Content-Disposition: form-data; name="files"; filename="{IMG_PATH.name}"\r\n'
    f"Content-Type: image/jpeg\r\n\r\n"
).encode("utf-8") + img_bytes + f"\r\n--{boundary}--\r\n".encode("utf-8")

up_req = urllib.request.Request(
    f"{SPACE}/gradio_api/upload",
    data=body,
    headers={
        "Content-Type": f"multipart/form-data; boundary={boundary}",
        "User-Agent": "Mozilla/5.0",
    },
    method="POST",
)
with urllib.request.urlopen(up_req, timeout=30) as r:
    uploaded = json.loads(r.read().decode())
server_path = uploaded[0]
print("UPLOADED:", server_path, flush=True)

payload = {
    "data": [
        {
            "path": server_path,
            "orig_name": IMG_PATH.name,
            "mime_type": "image/jpeg",
            "is_stream": False,
            "meta": {"_type": "gradio.FileData"},
        },
        "Smooth cinematic camera tracking shot moving forward and slightly right through the dark engineering operations room, pulsing warning red beacon lights flashing on the distant server racks, shimmering reflections shifting across the dark glass partitions and desk surface, shallow depth of field, atmospheric volumetric dust motes moving in cyan and red light rays",
        512,
        896,
        "Bright tones, overexposed, static camera, frozen frame, readable text, UI letters, cartoon, blurry, worst quality",
        3.4,
        1.0,
        6,
        42,
        False,
    ]
}

call_req = urllib.request.Request(
    f"{SPACE}/gradio_api/call/generate_video",
    data=json.dumps(payload).encode("utf-8"),
    headers={"Content-Type": "application/json", "User-Agent": "Mozilla/5.0"},
    method="POST",
)
with urllib.request.urlopen(call_req, timeout=30) as r:
    ev = json.loads(r.read().decode())["event_id"]
print("EVENT_ID:", ev, flush=True)

stream_req = urllib.request.Request(
    f"{SPACE}/gradio_api/call/generate_video/{ev}",
    headers={"User-Agent": "Mozilla/5.0"},
)
with urllib.request.urlopen(stream_req, timeout=240) as r:
    for raw in r:
        line = raw.decode("utf-8", errors="replace").rstrip()
        if line:
            print("SSE:", line[:500], flush=True)
            if '"video"' in line and line.startswith("data:"):
                arr = json.loads(line[5:].strip())
                vid_url = arr[0]["video"]["url"]
                urllib.request.urlretrieve(vid_url, OUT_MP4)
                print("SAVED:", OUT_MP4, OUT_MP4.stat().st_size, flush=True)
