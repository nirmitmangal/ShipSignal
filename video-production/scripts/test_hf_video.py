import json
import sys
import urllib.error
import urllib.request
from pathlib import Path

SPACE = "https://lightricks-ltx-video-distilled.hf.space"
PAYLOAD = {
    "data": [
        "Cinematic dark atmospheric software engineering war room at night, out of focus dark wall monitors casting subtle cool cyan and warning red beacon light across brushed dark graphite desks and glowing optical server racks, shallow depth of field, slow smooth dolly push in, anamorphic bokeh, volumetric haze, film grain, no readable text or letters",
        "worst quality, inconsistent motion, blurry, jittery, distorted, readable text, UI words, bright daylight, cartoon",
        None,
        None,
        512,
        896,
        "text-to-video",
        4.0,
        9,
        101,
        False,
        1.0,
        True,
    ]
}

req = urllib.request.Request(
    f"{SPACE}/gradio_api/call/text_to_video",
    data=json.dumps(PAYLOAD).encode("utf-8"),
    headers={"Content-Type": "application/json", "User-Agent": "Mozilla/5.0"},
    method="POST",
)
try:
    with urllib.request.urlopen(req, timeout=20) as r:
        res = json.loads(r.read().decode())
    event_id = res["event_id"]
    print("EVENT_ID:", event_id, flush=True)
except urllib.error.HTTPError as e:
    print("POST_HTTP_ERROR:", e.code, e.read().decode()[:500], flush=True)
    sys.exit(1)

stream_req = urllib.request.Request(
    f"{SPACE}/gradio_api/call/text_to_video/{event_id}",
    headers={"User-Agent": "Mozilla/5.0"},
)
with urllib.request.urlopen(stream_req, timeout=180) as r:
    for raw in r:
        line = raw.decode("utf-8", errors="replace").rstrip()
        if line:
            print("SSE:", line[:500], flush=True)
