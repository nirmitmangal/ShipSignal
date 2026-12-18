import re
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    b = p.chromium.launch(channel="msedge", headless=True)
    pg = b.new_page(viewport={"width": 1920, "height": 1080})
    pg.goto("http://localhost:5173/", wait_until="networkidle")
    pg.get_by_role("button", name=re.compile("settings", re.I)).first.click()
    pg.get_by_role("button", name=re.compile("^Replay$", re.I)).first.click()
    pg.keyboard.press("Escape")
    pg.locator('[data-issue-key="KAN-5"]').first.wait_for(state="visible", timeout=10000)

    pg.locator('[data-issue-key="KAN-5"]').first.click()
    pg.wait_for_timeout(800)
    print("KAN5_HEADER:", pg.locator("header").first.inner_text().replace("\n", " | "))
    print("KAN5_NODES:", pg.locator(".react-flow__node").all_inner_texts())
    print("KAN5_EDGES:", pg.locator(".react-flow__edge").all_inner_texts())

    pg.locator('[data-issue-key="KAN-4"]').first.click()
    pg.wait_for_timeout(800)
    print("KAN4_NODES:", pg.locator(".react-flow__node").all_inner_texts())
    print("KAN4_EDGES:", pg.locator(".react-flow__edge").all_inner_texts())
    print("KAN4_EVIDENCE_TAB:", pg.get_by_role("tabpanel").first.inner_text().replace("\n", " | "))

    pg.get_by_role("tab", name=re.compile("Recovery", re.I)).first.click()
    pg.wait_for_timeout(500)
    print("KAN4_RECOVERY_TAB:", pg.get_by_role("tabpanel").first.inner_text().replace("\n", " | "))

    pg.get_by_role("tab", name=re.compile("Simulator", re.I)).first.click()
    pg.locator("#ss-scenario-blocker").wait_for(state="visible", timeout=8000)
    pg.locator("#ss-scenario-blocker").select_option("KAN-5")
    pg.locator('[data-testid="delay-preset-5"]').click()
    pg.get_by_role("button", name=re.compile("Run.*Simulation", re.I)).first.click()
    pg.locator("text=BASELINE (0D)").first.wait_for(state="visible", timeout=8000)
    print("KAN5_SIM_PANEL:", pg.get_by_role("tabpanel").first.inner_text().replace("\n", " | "))
    b.close()
