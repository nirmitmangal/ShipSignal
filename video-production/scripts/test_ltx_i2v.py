import json
import sys
import urllib.error
import urllib.request
from pathlib import Path

SPACE = "https://lightricks-ltx-video-distilled.hf.space"
IMG_PATH = Path(r"C:\Users\nirmi\.gemini\antigravity\brain\e337d95c-e97a-474b-9caf-39bb532fb3ae\kf01_release_pressure_v2_1797611183161.jpg")
OUT_MP4 = Path(r"d:\ShipSignal\video-production\ai\test\ltx_i2v_test.mp4")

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
    headers={"Content-Type": f"multipart/form-data; boundary={boundary}", "User-Agent": "Mozilla/5.0"},
    method="POST",
)
with urllib.request.urlopen(up_req, timeout=30) as r:
    server_path = json.loads(r.read().decode())[0]
print("UPLOADED:", server_path, flush=True)

payload = {
    "data": [
        "Smooth cinematic camera dolly pushing forward past the dark ergonomic chair and desk into the operations room while red warning beacons flash rhythmically on the server racks in the background and cyan monitor light flickers across the glass partitions",
        "worst quality, inconsistent motion, blurry, jittery, distorted, static frame, frozen image",
        {
            "path": server_path,
            "orig_name": IMG_PATH.name,
            "mime_type": "image/jpeg",
            "is_stream": False,
            "meta": {"_type": "gradio.FileData"},
        },
        None,
        512,
        896,
        "image-to-video",
        5.0,
        9,
        202,
        False,
        1.5,
        True,
    ]
}

call_req = urllib.request.Request(
    f"{SPACE}/gradio_api/call/image_to_video",
    data=json.dumps(payload).encode("utf-8"),
    headers={"Content-Type": "application/json", "User-Agent": "Mozilla/5.0"},
    method="POST",
)
with urllib.request.urlopen(call_req, timeout=30) as r:
    ev = json.loads(r.read().decode())["event_id"]
print("EVENT_ID:", ev, flush=True)

stream_req = urllib.request.Request(
    f"{SPACE}/gradio_api/call/image_to_video/{ev}",
    headers={"User-Agent": "Mozilla/5.0"},
)
with urllib.request.urlopen(stream_req, timeout=180) as r:
    for raw in r:
        line = raw.decode("utf-8", errors="replace").rstrip()
        if line:
            print("SSE:", line[:500], flush=True)
            if '"video"' in line and line.startswith("data:"):
                arr = json.loads(line[5:].strip())
                vid_url = arr[0]["video"]["url"]
                urllib.request.urlretrieve(vid_url, OUT_MP4)
                print("SAVED:", OUT_MP4, OUT_MP4.stat().st_size, flush=True)
