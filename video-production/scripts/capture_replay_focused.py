import json
import re
import subprocess
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

APP_URL = "http://localhost:5173/"
OUT_DIR = Path("video-production/recordings/replay_focused")
RAW_DIR = OUT_DIR / "raw"
PUB_DIR = Path("video-production/remotion/public/recordings/replay_focused")
RAW_DIR.mkdir(parents=True, exist_ok=True)
OUT_DIR.mkdir(parents=True, exist_ok=True)
PUB_DIR.mkdir(parents=True, exist_ok=True)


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
            ["ffprobe", "-v", "error", "-show_entries", "format=duration,size", "-of", "json", str(out_mp4)],
            text=True,
        )
    )
    print(f"CAPTURED {out_mp4.name}: trim={trim_sec:.2f}s dur={float(meta['format']['duration']):.2f}s size={out_mp4.stat().st_size}", flush=True)


def open_replay_kan4(browser, zoom=1.0, select_kan4=True):
    ctx = browser.new_context(
        viewport={"width": 1920, "height": 1080},
        device_scale_factor=1,
        record_video_dir=str(RAW_DIR),
        record_video_size={"width": 1920, "height": 1080},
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
    if zoom != 1.0:
        page.evaluate(f"document.documentElement.style.zoom = '{zoom}'")
        page.wait_for_timeout(200)
    if select_kan4:
        page.locator('[data-issue-key="KAN-4"]').first.click()
        page.locator("text=SELECTED ISSUE").first.wait_for(state="visible", timeout=10000)
        page.wait_for_timeout(250)
    return ctx, page, video, t0


def main():
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="msedge", headless=True)

        # UI-01: Detect — Header (Replayed Data), Risk Radar sweep & KAN-4 selection
        ctx, page, vid, t0 = open_replay_kan4(browser, zoom=1.0, select_kan4=False)
        trim_sec = time.monotonic() - t0 + 0.15
        page.wait_for_timeout(600)
        radar_btn = page.get_by_role("button", name=re.compile(r"Risk Radar|Scanned", re.I)).first
        if radar_btn.is_visible():
            radar_btn.click()
            page.wait_for_timeout(900)
        page.locator('[data-issue-key="KAN-4"]').first.click()
        page.locator("text=SELECTED ISSUE").first.wait_for(state="visible", timeout=8000)
        page.wait_for_timeout(1400)
        page.locator('[data-issue-key="KAN-5"]').first.hover()
        page.wait_for_timeout(900)
        page.locator('[data-issue-key="KAN-4"]').first.click()
        page.wait_for_timeout(1200)
        ctx.close()
        transcode(Path(vid.path()), OUT_DIR / "ui_01_detect_radar.mp4", PUB_DIR / "ui_01_detect_radar.mp4", trim_sec=trim_sec)

        # UI-02: Trace — Full canvas close-up clicking BLOCKED_BY and BLOCKS edges on KAN-5 -> KAN-4 -> KAN-6
        ctx, page, vid, t0 = open_replay_kan4(browser, zoom=1.0, select_kan4=True)
        page.locator(".react-flow__node").filter(has_text="KAN-5").first.wait_for(state="visible", timeout=8000)
        fit_btn = page.locator("button[title='fit view'], button[aria-label='fit view']").first
        if fit_btn.is_visible():
            fit_btn.click()
            page.wait_for_timeout(400)
        trim_sec = time.monotonic() - t0 + 0.15
        page.wait_for_timeout(1100)
        edges = page.locator(".react-flow__edge")
        if edges.count() >= 1:
            edges.nth(0).click(force=True)
            page.wait_for_timeout(1700)
        if edges.count() >= 2:
            edges.nth(1).click(force=True)
            page.wait_for_timeout(1800)
        ctx.close()
        transcode(Path(vid.path()), OUT_DIR / "ui_02_trace_canvas.mp4", PUB_DIR / "ui_02_trace_canvas.mp4", trim_sec=trim_sec)

        # UI-03: Explain — High-DPI crisp right panel Risk & Evidence + recorded_replay provenance
        ctx, page, vid, t0 = open_replay_kan4(browser, zoom=1.45, select_kan4=True)
        page.get_by_role("tab", name=re.compile(r"Risk & Evidence", re.I)).first.click()
        panel = page.locator('[role="tabpanel"]').first
        panel.evaluate("el => el.scrollTo({ top: 0, behavior: 'instant' })")
        page.wait_for_timeout(300)
        trim_sec = time.monotonic() - t0 + 0.15
        page.wait_for_timeout(1200)
        panel.evaluate("el => el.scrollTo({ top: 240, behavior: 'smooth' })")
        page.wait_for_timeout(1400)
        panel.evaluate("el => el.scrollTo({ top: 520, behavior: 'smooth' })")
        page.wait_for_timeout(1600)
        ctx.close()
        transcode(Path(vid.path()), OUT_DIR / "ui_03_explain_evidence.mp4", PUB_DIR / "ui_03_explain_evidence.mp4", trim_sec=trim_sec)

        # UI-04: Recover — High-DPI Recovery tab stepping dynamically through all 4 actions
        ctx, page, vid, t0 = open_replay_kan4(browser, zoom=1.45, select_kan4=True)
        page.get_by_role("tab", name=re.compile(r"Recovery", re.I)).first.click()
        page.locator("text=Read-only recovery plan").first.wait_for(state="visible", timeout=8000)
        panel = page.locator('[role="tabpanel"]').first
        panel.evaluate("el => el.scrollTo({ top: 0, behavior: 'instant' })")
        page.wait_for_timeout(300)
        trim_sec = time.monotonic() - t0 + 0.15
        page.wait_for_timeout(1400)
        panel.evaluate("el => el.scrollTo({ top: 280, behavior: 'smooth' })")
        page.wait_for_timeout(1600)
        panel.evaluate("el => el.scrollTo({ top: 580, behavior: 'smooth' })")
        page.wait_for_timeout(1800)
        ctx.close()
        transcode(Path(vid.path()), OUT_DIR / "ui_04_recover_actions.mp4", PUB_DIR / "ui_04_recover_actions.mp4", trim_sec=trim_sec)

        # UI-05: Simulate — High-DPI 5-Day Exposure Simulator on KAN-5
        ctx, page, vid, t0 = open_replay_kan4(browser, zoom=1.4, select_kan4=True)
        page.get_by_role("tab", name=re.compile(r"Simulator", re.I)).first.click()
        page.locator("#ss-scenario-blocker").wait_for(state="visible", timeout=8000)
        page.wait_for_timeout(250)
        trim_sec = time.monotonic() - t0 + 0.15
        page.wait_for_timeout(700)
        page.locator("#ss-scenario-blocker").select_option("KAN-5")
        page.wait_for_timeout(500)
        page.locator('[data-testid="delay-preset-5"]').click()
        page.wait_for_timeout(500)
        page.get_by_role("button", name=re.compile(r"Run.*Simulation", re.I)).first.click()
        page.locator("text=BASELINE (0D)").first.wait_for(state="visible", timeout=8000)
        page.wait_for_timeout(1300)
        panel = page.locator('[role="tabpanel"]').first
        panel.evaluate("el => el.scrollTo({ top: 260, behavior: 'smooth' })")
        page.wait_for_timeout(1900)
        ctx.close()
        transcode(Path(vid.path()), OUT_DIR / "ui_05_simulate_5day.mp4", PUB_DIR / "ui_05_simulate_5day.mp4", trim_sec=trim_sec)

        browser.close()


if __name__ == "__main__":
    main()
