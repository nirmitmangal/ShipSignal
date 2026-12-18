import json
import re
import subprocess
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

APP_URL = "http://localhost:5173/"
OUT_DIR = Path("video-production/assets/product-capture")
RAW_DIR = OUT_DIR / "raw"
PUB_DIR = Path("video-production/remotion/public/product")
RAW_DIR.mkdir(parents=True, exist_ok=True)
OUT_DIR.mkdir(parents=True, exist_ok=True)
PUB_DIR.mkdir(parents=True, exist_ok=True)

CURSOR_INJECT_JS = """
(() => {
  if (window.__ssCursorInit) return;
  window.__ssCursorInit = true;
  const cursor = document.createElement('div');
  cursor.id = '__ss_cursor';
  cursor.style.cssText = 'position:fixed;left:-100px;top:-100px;width:24px;height:24px;pointer-events:none;z-index:2147483647;transition:transform 60ms linear;';
  cursor.innerHTML = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <path d="M4 2L20 12L12.5 14L9 21L4 2Z" fill="#0f172a" stroke="#ffffff" stroke-width="1.8" stroke-linejoin="round"/>
  </svg>`;
  document.body.appendChild(cursor);

  const ring = document.createElement('div');
  ring.id = '__ss_ring';
  ring.style.cssText = 'position:fixed;left:-100px;top:-100px;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:999px;border:2px solid #0c66e4;opacity:0;pointer-events:none;z-index:2147483646;transform:scale(0.4);transition:transform 260ms ease-out,opacity 260ms ease-out;';
  document.body.appendChild(ring);

  window.addEventListener('mousemove', (e) => {
    cursor.style.left = e.clientX + 'px';
    cursor.style.top = e.clientY + 'px';
  }, { passive: true });
  window.addEventListener('mousedown', (e) => {
    ring.style.left = e.clientX + 'px';
    ring.style.top = e.clientY + 'px';
    ring.style.opacity = '0.9';
    ring.style.transform = 'scale(1.1)';
    cursor.style.transform = 'scale(0.88)';
    setTimeout(() => {
      ring.style.opacity = '0';
      ring.style.transform = 'scale(0.4)';
      cursor.style.transform = 'scale(1)';
    }, 240);
  }, { passive: true });
})();
"""


def move_cursor(page, locator, steps: int = 24, pause_ms: int = 250, click: bool = False):
    locator.wait_for(state="visible", timeout=10000)
    box = locator.bounding_box()
    if box:
        cx = box["x"] + box["width"] / 2
        cy = box["y"] + box["height"] / 2
        page.mouse.move(cx, cy, steps=steps)
        page.wait_for_timeout(pause_ms)
        if click:
            page.mouse.click(cx, cy)
            return
    if click:
        locator.click()


def move_point(page, cx: float, cy: float, steps: int = 28, pause_ms: int = 400, click: bool = False):
    page.mouse.move(cx, cy, steps=steps)
    page.wait_for_timeout(pause_ms)
    if click:
        page.mouse.click(cx, cy)


def open_clean_replay(browser, width: int = 1920, height: int = 1080):
    ctx = browser.new_context(
        viewport={"width": width, "height": height},
        device_scale_factor=1,
        record_video_dir=str(RAW_DIR),
        record_video_size={"width": width, "height": height},
    )
    t0 = time.monotonic()
    page = ctx.new_page()
    video = page.video
    page.goto(APP_URL, wait_until="networkidle")
    page.get_by_role("button", name=re.compile(r"settings", re.I)).first.wait_for(state="visible", timeout=15000)
    page.get_by_role("button", name=re.compile(r"settings", re.I)).first.click()
    page.get_by_role("button", name=re.compile(r"^Replay$", re.I)).first.click()
    page.keyboard.press("Escape")
    page.locator('[data-issue-key="KAN-4"]').first.wait_for(state="visible", timeout=15000)
    # Force canvas out of any leftover Mock PLAT-440 node into verified Replay data before recording trim
    page.locator('[data-issue-key="KAN-6"]').first.click()
    page.locator(".react-flow__node").filter(has_text="KAN-6").first.wait_for(state="visible", timeout=8000)
    page.wait_for_timeout(1200)
    page.evaluate(CURSOR_INJECT_JS)
    page.wait_for_timeout(150)
    return ctx, page, video, t0


def transcode(raw_webm: Path, out_mp4: Path, pub_mp4: Path, trim_sec: float):
    subprocess.run(
        [
            "ffmpeg", "-y", "-ss", f"{trim_sec:.2f}", "-i", str(raw_webm),
            "-vf", "fps=30,scale=1920:1080:flags=lanczos",
            "-c:v", "libx264", "-preset", "medium", "-crf", "16", "-pix_fmt", "yuv420p", "-an",
            str(out_mp4),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    pub_mp4.write_bytes(out_mp4.read_bytes())
    meta = json.loads(
        subprocess.check_output(
            ["ffprobe", "-v", "error", "-show_entries", "stream=width,height,r_frame_rate,nb_frames", "-show_entries", "format=duration,size", "-of", "json", str(out_mp4)],
            text=True,
        )
    )
    dur = float(meta["format"]["duration"])
    print(f"CAPTURED {out_mp4.name}: trim={trim_sec:.2f}s dur={dur:.2f}s frames={meta['streams'][0]['nb_frames']}", flush=True)
    return {"file": str(out_mp4), "durationSec": dur, "frames": int(meta["streams"][0]["nb_frames"]), "trimSec": round(trim_sec, 2)}


def main():
    manifest = {}
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="msedge", headless=True)

        # PART 6 (14.97s scene = 449f; speech @ +0.8s..14.3s; "Replay" @ +7.5s, "KAN-4" @ +11.3s)
        ctx, page, vid, t0 = open_clean_replay(browser, 1920, 1080)
        page.mouse.move(960, 420, steps=6)
        trim_sec = time.monotonic() - t0 + 0.12
        # 0s..5.5s: settle on ShipSignal workspace + Risk Radar summary
        page.wait_for_timeout(3100)
        radar = page.get_by_role("button", name=re.compile(r"Risk Radar|Scanned", re.I)).first
        if radar.is_visible():
            move_cursor(page, radar, steps=30, pause_ms=500, click=True)
            page.wait_for_timeout(2000)
        # ~6.0s..10.2s: move explicitly onto Replayed Data provenance header
        badge = page.locator("header").get_by_text(re.compile(r"Replayed Data", re.I)).first
        move_cursor(page, badge, steps=32, pause_ms=3400, click=False)
        # ~10.4s..12.4s: sweep cleanly to KAN-4 in My Assigned Work and click right near +11.3s
        kan4_card = page.locator('[data-issue-key="KAN-4"]').first
        move_cursor(page, kan4_card, steps=34, pause_ms=400, click=True)
        page.locator("text=SELECTED ISSUE").first.wait_for(state="visible", timeout=8000)
        page.wait_for_timeout(2900)
        high_el = page.locator("text=INTELLIGENCE ASSESSMENT").first
        if high_el.is_visible():
            move_cursor(page, high_el, steps=26, pause_ms=1700, click=False)
        page.wait_for_timeout(1600)
        ctx.close()
        manifest["part06_detect"] = transcode(Path(vid.path()), OUT_DIR / "part06_detect.mp4", PUB_DIR / "part06_detect.mp4", trim_sec)

        # PART 7 (17.93s scene = 538f; "KAN-5" @ +2.7s, "Blocks" @ +7.8s, "KAN-4" @ +8.7s, "KAN-6" @ +11.7s)
        ctx, page, vid, t0 = open_clean_replay(browser, 1920, 1080)
        page.locator('[data-issue-key="KAN-4"]').first.click()
        page.locator("text=SELECTED ISSUE").first.wait_for(state="visible", timeout=8000)
        page.wait_for_timeout(300)
        page.mouse.move(190, 290, steps=6)
        trim_sec = time.monotonic() - t0 + 0.12
        page.wait_for_timeout(1400)
        # Click KAN-5 in Work Rail around +2.2s
        kan5_card = page.locator('[data-issue-key="KAN-5"]').first
        move_cursor(page, kan5_card, steps=24, pause_ms=400, click=True)
        page.locator(".react-flow__node").filter(has_text="KAN-6").first.wait_for(state="visible", timeout=8000)
        fit_btn = page.locator("button[title='fit view'], button[aria-label='fit view']").first
        if fit_btn.is_visible():
            fit_btn.click()
            page.wait_for_timeout(500)
        node5 = page.locator(".react-flow__node").filter(has_text="KAN-5").first
        node4 = page.locator(".react-flow__node").filter(has_text="KAN-4").first
        node6 = page.locator(".react-flow__node").filter(has_text="KAN-6").first
        node5.wait_for(state="visible", timeout=8000)
        node4.wait_for(state="visible", timeout=8000)
        node6.wait_for(state="visible", timeout=8000)
        b5 = node5.bounding_box()
        b4 = node4.bounding_box()
        b6 = node6.bounding_box()
        # Hold over KAN-5 node ("To Do, High priority, and unassigned") ~3.5s..7.0s
        move_cursor(page, node5, steps=28, pause_ms=3100, click=False)
        # Sweep smoothly across first BLOCKS edge into KAN-4 (~7.5s..10.5s)
        if b5 and b4:
            move_point(page, (b5["x"] + b5["width"] / 2 + b4["x"] + b4["width"] / 2) / 2, (b5["y"] + b5["height"] / 2 + b4["y"] + b4["height"] / 2) / 2, steps=28, pause_ms=900, click=False)
        move_cursor(page, node4, steps=24, pause_ms=2100, click=False)
        # Sweep smoothly across second BLOCKS edge into KAN-6 (~11.0s..15.5s)
        if b4 and b6:
            move_point(page, (b4["x"] + b4["width"] / 2 + b6["x"] + b6["width"] / 2) / 2, (b4["y"] + b4["height"] / 2 + b6["y"] + b6["height"] / 2) / 2, steps=28, pause_ms=900, click=False)
        move_cursor(page, node6, steps=24, pause_ms=3600, click=False)
        ctx.close()
        manifest["part07_trace"] = transcode(Path(vid.path()), OUT_DIR / "part07_trace.mp4", PUB_DIR / "part07_trace.mp4", trim_sec)

        # PART 8 (13.67s scene = 410f; 1440x810 clean responsive layout = crisp readable Right Inspector with zero horizontal clipping)
        ctx, page, vid, t0 = open_clean_replay(browser, 1440, 810)
        page.locator('[data-issue-key="KAN-4"]').first.click()
        page.locator("text=SELECTED ISSUE").first.wait_for(state="visible", timeout=8000)
        ev_tab = page.get_by_role("tab", name=re.compile(r"Risk & Evidence", re.I)).first
        ev_tab.click()
        panel = page.locator('[role="tabpanel"]').first
        panel.evaluate("el => el.scrollTo({ top: 0, behavior: 'instant' })")
        page.wait_for_timeout(300)
        page.mouse.move(1120, 110, steps=6)
        trim_sec = time.monotonic() - t0 + 0.12
        move_cursor(page, ev_tab, steps=22, pause_ms=350, click=True)
        page.wait_for_timeout(2400)
        panel.evaluate("el => el.scrollTo({ top: 190, behavior: 'smooth' })")
        page.wait_for_timeout(2700)
        panel.evaluate("el => el.scrollTo({ top: 520, behavior: 'smooth' })")
        page.wait_for_timeout(2900)
        panel.evaluate("el => el.scrollTo({ top: 820, behavior: 'smooth' })")
        page.wait_for_timeout(3000)
        panel.evaluate("el => el.scrollTo({ top: 1060, behavior: 'smooth' })")
        page.wait_for_timeout(3000)
        ctx.close()
        manifest["part08_explain"] = transcode(Path(vid.path()), OUT_DIR / "part08_explain.mp4", PUB_DIR / "part08_explain.mp4", trim_sec)

        # PART 9 (18.23s scene = 547f; 1440x810 responsive layout)
        ctx, page, vid, t0 = open_clean_replay(browser, 1440, 810)
        page.locator('[data-issue-key="KAN-4"]').first.click()
        page.locator("text=SELECTED ISSUE").first.wait_for(state="visible", timeout=8000)
        rec_tab = page.get_by_role("tab", name=re.compile(r"Recovery", re.I)).first
        rec_tab.click()
        page.locator("text=Read-only recovery plan").first.wait_for(state="visible", timeout=8000)
        panel = page.locator('[role="tabpanel"]').first
        panel.evaluate("el => el.scrollTo({ top: 0, behavior: 'instant' })")
        page.wait_for_timeout(300)
        page.mouse.move(1220, 110, steps=6)
        trim_sec = time.monotonic() - t0 + 0.12
        move_cursor(page, rec_tab, steps=24, pause_ms=400, click=True)
        page.wait_for_timeout(3800)
        panel.evaluate("el => el.scrollTo({ top: 150, behavior: 'smooth' })")
        page.wait_for_timeout(3900)
        panel.evaluate("el => el.scrollTo({ top: 470, behavior: 'smooth' })")
        page.wait_for_timeout(4200)
        panel.evaluate("el => el.scrollTo({ top: 720, behavior: 'smooth' })")
        page.wait_for_timeout(5200)
        ctx.close()
        manifest["part09_recover"] = transcode(Path(vid.path()), OUT_DIR / "part09_recover.mp4", PUB_DIR / "part09_recover.mp4", trim_sec)

        # PART 10 (17.63s scene = 529f; 1440x810 responsive layout)
        ctx, page, vid, t0 = open_clean_replay(browser, 1440, 810)
        page.locator('[data-issue-key="KAN-4"]').first.click()
        page.locator("text=SELECTED ISSUE").first.wait_for(state="visible", timeout=8000)
        sim_tab = page.get_by_role("tab", name=re.compile(r"Simulator", re.I)).first
        sim_tab.click()
        page.locator("#ss-scenario-blocker").wait_for(state="visible", timeout=8000)
        page.wait_for_timeout(300)
        page.mouse.move(1180, 110, steps=6)
        trim_sec = time.monotonic() - t0 + 0.12
        move_cursor(page, sim_tab, steps=18, pause_ms=250, click=True)
        page.wait_for_timeout(700)
        d5 = page.locator('[data-testid="delay-preset-5"]')
        move_cursor(page, d5, steps=22, pause_ms=300, click=True)
        page.wait_for_timeout(800)
        sel = page.locator("#ss-scenario-blocker")
        move_cursor(page, sel, steps=22, pause_ms=300, click=False)
        sel.select_option("KAN-5")
        page.wait_for_timeout(600)
        run_btn = page.get_by_role("button", name=re.compile(r"Run.*Simulation", re.I)).first
        move_cursor(page, run_btn, steps=22, pause_ms=350, click=True)
        page.locator("text=BASELINE (0D)").first.wait_for(state="visible", timeout=8000)
        page.wait_for_timeout(5600)
        panel = page.locator('[role="tabpanel"]').first
        panel.evaluate("el => el.scrollTo({ top: 260, behavior: 'smooth' })")
        page.wait_for_timeout(7600)
        ctx.close()
        manifest["part10_simulate"] = transcode(Path(vid.path()), OUT_DIR / "part10_simulate.mp4", PUB_DIR / "part10_simulate.mp4", trim_sec)

        browser.close()

    (OUT_DIR / "product_capture_meta.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print("PRODUCT_CAPTURES_COMPLETE")


if __name__ == "__main__":
    main()
