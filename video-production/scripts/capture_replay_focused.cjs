const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const APP_URL = 'http://localhost:5173/';
const RAW_DIR = path.resolve(__dirname, '..', 'recordings', 'replay_focused', 'raw');
const OUT_DIR = path.resolve(__dirname, '..', 'recordings', 'replay_focused');
fs.mkdirSync(RAW_DIR, { recursive: true });
fs.mkdirSync(OUT_DIR, { recursive: true });

function transcodeClip(rawWebm, outMp4, trimStartSec = 1.8) {
  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-ss',
      String(trimStartSec),
      '-i',
      rawWebm,
      '-vf',
      'fps=30,scale=1920:1080:flags=lanczos',
      '-c:v',
      'libx264',
      '-preset',
      'medium',
      '-crf',
      '16',
      '-pix_fmt',
      'yuv420p',
      '-an',
      outMp4,
    ],
    { stdio: 'inherit' }
  );
}

async function openReplayReady(browser, extraZoom = 1.0) {
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1,
    recordVideo: {
      dir: RAW_DIR,
      size: { width: 1920, height: 1080 },
    },
  });
  const page = await context.newPage();
  const video = page.video();
  await page.goto(APP_URL, { waitUntil: 'networkidle' });
  await page.waitForSelector('text=CORE-901', { timeout: 15000 });

  await page.locator('button[aria-label="Data source settings"]').click();
  await page.getByRole('button', { name: /Replay/i }).first().click();
  await page.waitForSelector('text=Replayed Data', { timeout: 10000 });
  await page.waitForSelector('text=KAN-4', { timeout: 10000 });
  await page.keyboard.press('Escape');
  await page.waitForTimeout(250);

  if (extraZoom !== 1.0) {
    await page.evaluate((z) => {
      document.documentElement.style.zoom = String(z);
    }, extraZoom);
    await page.waitForTimeout(300);
  }
  return { context, page, video };
}

async function finalize(context, page, video, name, trimSec) {
  await page.waitForTimeout(350);
  await context.close();
  const rawPath = await video.path();
  const outMp4 = path.join(OUT_DIR, name);
  transcodeClip(rawPath, outMp4, trimSec);
  const rawMeta = JSON.parse(
    execFileSync(
      'ffprobe',
      ['-v', 'error', '-show_entries', 'format=duration,size', '-of', 'json', outMp4],
      { encoding: 'utf8' }
    )
  );
  console.log(`CAPTURED ${name}: duration=${rawMeta.format.duration}s size=${rawMeta.format.size}`);
}

async function main() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });

  // Shot UI-01: Detect — Header (Replayed Data), Risk Radar sweep & KAN-4 Work Rail selection
  {
    const { context, page, video } = await openReplayReady(browser, 1.0);
    await page.waitForTimeout(1600);
    const t0 = Date.now();
    // Open Risk Radar if toggle exists, else show Risk Radar banner + click KAN-4
    const radarBtn = page.getByRole('button', { name: /Risk Radar|Scanned/i }).first();
    if (await radarBtn.isVisible().catch(() => false)) {
      await radarBtn.click().catch(() => {});
      await page.waitForTimeout(900);
    }
    await page.locator('text=KAN-4').first().click();
    await page.waitForSelector('text=SELECTED ISSUE', { timeout: 8000 });
    await page.waitForTimeout(1200);
    const kan5 = page.locator('aside').first().locator('text=KAN-5').first();
    await kan5.hover().catch(() => {});
    await page.waitForTimeout(1400);
    await page.locator('aside').first().locator('text=KAN-4').first().click();
    await page.waitForTimeout(1800);
    await finalize(context, page, video, 'ui_01_detect_radar.mp4', 2.2);
    void t0;
  }

  // Shot UI-02: Trace — Full canvas center close-up on KAN-5 -> KAN-4 -> KAN-6 (clean edge interactions)
  {
    const { context, page, video } = await openReplayReady(browser, 1.0);
    await page.locator('text=KAN-4').first().click();
    await page.waitForSelector('text=KAN-5', { timeout: 8000 });
    await page.waitForSelector('text=KAN-6', { timeout: 8000 });
    // Gently collapse or de-emphasize rails in DOM ONLY inside Playwright test harness? NO — keep authentic UI, use React Flow fitView + crisp camera!
    // Wait: let's keep all 3 panes authentic and use fitView + click edges so React Flow highlights edge cleanly
    await page.waitForTimeout(2000);
    await page.locator('button[title="fit view"], button[aria-label="fit view"]').first().click().catch(() => {});
    await page.waitForTimeout(800);
    const blockedEdge = page.locator('.react-flow__edge').first();
    await blockedEdge.click({ force: true }).catch(() => {});
    await page.waitForTimeout(1700);
    const secondEdge = page.locator('.react-flow__edge').nth(1);
    await secondEdge.click({ force: true }).catch(() => {});
    await page.waitForTimeout(1900);
    await finalize(context, page, video, 'ui_02_trace_canvas.mp4', 2.4);
  }

  // Shot UI-03: Explain — Crisp high-DPI right panel Risk & Evidence + recorded_replay provenance
  {
    const { context, page, video } = await openReplayReady(browser, 1.5);
    await page.locator('text=KAN-4').first().click();
    await page.waitForSelector('text=Risk & Evidence', { timeout: 8000 });
    await page.getByRole('tab', { name: /Risk & Evidence/i }).click().catch(() => {});
    await page.waitForTimeout(2200);
    const panel = page.locator('[role="tabpanel"]').first();
    await panel.evaluate((el) => el.scrollTo({ top: 0, behavior: 'instant' })).catch(() => {});
    await page.waitForTimeout(1100);
    await panel.evaluate((el) => el.scrollTo({ top: 240, behavior: 'smooth' })).catch(() => {});
    await page.waitForTimeout(1500);
    await panel.evaluate((el) => el.scrollTo({ top: 520, behavior: 'smooth' })).catch(() => {});
    await page.waitForTimeout(1600);
    await finalize(context, page, video, 'ui_03_explain_evidence.mp4', 2.4);
  }

  // Shot UI-04: Recover — High-DPI Recovery tab stepping dynamically across all 4 ranked actions
  {
    const { context, page, video } = await openReplayReady(browser, 1.5);
    await page.locator('text=KAN-4').first().click();
    await page.getByRole('tab', { name: /Recovery/i }).click();
    await page.waitForSelector('text=Read-only recovery plan', { timeout: 8000 });
    await page.waitForTimeout(2200);
    const panel = page.locator('[role="tabpanel"]').first();
    await panel.evaluate((el) => el.scrollTo({ top: 0, behavior: 'instant' })).catch(() => {});
    await page.waitForTimeout(1300);
    await panel.evaluate((el) => el.scrollTo({ top: 260, behavior: 'smooth' })).catch(() => {});
    await page.waitForTimeout(1600);
    await panel.evaluate((el) => el.scrollTo({ top: 540, behavior: 'smooth' })).catch(() => {});
    await page.waitForTimeout(1800);
    await finalize(context, page, video, 'ui_04_recover_actions.mp4', 2.4);
  }

  // Shot UI-05: Simulate — High-DPI 5-Day Exposure Simulator on KAN-5
  {
    const { context, page, video } = await openReplayReady(browser, 1.45);
    await page.locator('text=KAN-4').first().click();
    await page.getByRole('tab', { name: /Simulator/i }).click();
    await page.waitForSelector('#ss-scenario-blocker', { timeout: 8000 });
    await page.waitForTimeout(2200);
    await page.locator('#ss-scenario-blocker').selectOption('KAN-5');
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: '5d', exact: true }).click();
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: /Run 5-Day Exposure Simulation/i }).click();
    await page.waitForSelector('text=BASELINE (0D)', { timeout: 8000 });
    await page.waitForTimeout(1400);
    const panel = page.locator('[role="tabpanel"]').first();
    await panel.evaluate((el) => el.scrollTo({ top: 260, behavior: 'smooth' })).catch(() => {});
    await page.waitForTimeout(2000);
    await finalize(context, page, video, 'ui_05_simulate_5day.mp4', 2.4);
  }

  await browser.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
