const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const BASE_URL = 'http://localhost:5173/';
const OUT_ROOT = path.resolve('video-production/recordings/replay');

async function moveAndClick(page, locator, delay = 300) {
  await locator.waitFor({ state: 'visible', timeout: 10000 });
  const box = await locator.boundingBox();
  if (box) {
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 18 });
    await page.waitForTimeout(delay);
  }
  await locator.click();
}

async function switchToReplayAndSelectKan(page, key = 'KAN-4') {
  await moveAndClick(page, page.getByRole('button', { name: /settings/i }).first(), 200);
  await moveAndClick(page, page.getByRole('button', { name: /^Replay$/i }).first(), 200);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(700);
  await moveAndClick(page, page.locator(`[data-issue-key="${key}"]`).first(), 250);
  await page.waitForTimeout(1000);
}

async function recordClip(browser, fileName, setupBeforeVisibleFn, actionFn) {
  const tmpDir = path.resolve('video-production/recordings/_tmp_replay_' + Date.now());
  fs.mkdirSync(tmpDir, { recursive: true });
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    recordVideo: { dir: tmpDir, size: { width: 1920, height: 1080 } },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  const startWall = Date.now();
  await page.goto(BASE_URL, { waitUntil: 'networkidle', timeout: 25000 });
  await page.waitForTimeout(1200);
  await setupBeforeVisibleFn(page);
  const trimSec = Math.max(0.5, (Date.now() - startWall) / 1000);
  await actionFn(page);
  await page.waitForTimeout(1000);
  const video = page.video();
  await context.close();
  const webmPath = await video.path();
  const outMp4 = path.join(OUT_ROOT, fileName);
  fs.mkdirSync(OUT_ROOT, { recursive: true });
  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-ss',
      trimSec.toFixed(2),
      '-i',
      webmPath,
      '-r',
      '30',
      '-fps_mode',
      'cfr',
      '-c:v',
      'libx264',
      '-crf',
      '16',
      '-pix_fmt',
      'yuv420p',
      '-an',
      outMp4,
    ],
    { stdio: 'ignore' },
  );
  fs.rmSync(tmpDir, { recursive: true, force: true });
  const dur = execFileSync(
    'ffprobe',
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', outMp4],
    { encoding: 'utf8' },
  ).trim();
  console.log(`Captured ${fileName} : ${dur}s (trimmed initial ${trimSec.toFixed(2)}s)`);
}

async function main() {
  const browser = await chromium.launch({ headless: true, channel: 'msedge' });
  try {
    // Clip 1: Switch Settings -> Replay + inspect KAN-5 unassigned upstream blocker
    await recordClip(
      browser,
      'replay_01_mode_and_kan5.mp4',
      async (page) => {
        await moveAndClick(page, page.getByRole('button', { name: /settings/i }).first(), 150);
        await moveAndClick(page, page.getByRole('button', { name: /^Replay$/i }).first(), 150);
        await page.keyboard.press('Escape');
        await page.waitForTimeout(700);
      },
      async (page) => {
        await page.waitForTimeout(800);
        await moveAndClick(page, page.locator('[data-issue-key="KAN-5"]').first(), 350);
        await page.waitForTimeout(2400);
        const fitBtn = page.getByRole('button', { name: /fit/i }).first();
        if (await fitBtn.isVisible().catch(() => false)) await moveAndClick(page, fitBtn, 250);
        await page.waitForTimeout(2600);
      },
    );

    // Clip 2: Detect KAN-4 from Work Rail + Risk Radar
    await recordClip(
      browser,
      'replay_02_detect_kan4.mp4',
      async (page) => {
        await switchToReplayAndSelectKan(page, 'CORE-901');
      },
      async (page) => {
        await page.mouse.move(480, 92, { steps: 18 });
        await page.waitForTimeout(1400);
        await moveAndClick(page, page.locator('[data-issue-key="KAN-4"]').first(), 350);
        await page.waitForTimeout(2400);
        await page.mouse.move(900, 92, { steps: 20 });
        await page.waitForTimeout(2400);
      },
    );

    // Clip 3: Trace KAN-5 -> KAN-4 -> KAN-6 dependency chain + edge inspection
    await recordClip(
      browser,
      'replay_03_trace_chain.mp4',
      async (page) => {
        await switchToReplayAndSelectKan(page, 'KAN-4');
        const fitBtn = page.getByRole('button', { name: /fit/i }).first();
        if (await fitBtn.isVisible().catch(() => false)) await fitBtn.click();
        await page.waitForTimeout(600);
      },
      async (page) => {
        await page.waitForTimeout(1400);
        const edgeBtn = page.getByRole('button', { name: /BLOCKED_BY/i }).first();
        if (await edgeBtn.isVisible().catch(() => false)) {
          await moveAndClick(page, edgeBtn, 350);
          await page.waitForTimeout(2600);
        }
        const blocksBtn = page.getByRole('button', { name: /BLOCKS/i }).first();
        if (await blocksBtn.isVisible().catch(() => false)) {
          await moveAndClick(page, blocksBtn, 350);
          await page.waitForTimeout(2600);
        }
        await page.waitForTimeout(1200);
      },
    );

    // Clip 4: Risk & Evidence + Provenance + Recent Context
    await recordClip(
      browser,
      'replay_04_risk_and_evidence.mp4',
      async (page) => {
        await switchToReplayAndSelectKan(page, 'KAN-4');
        await page.getByRole('tab', { name: /Risk & Evidence/i }).first().click();
        await page.waitForTimeout(700);
      },
      async (page) => {
        await page.waitForTimeout(2200);
        await page.mouse.move(1710, 420, { steps: 16 });
        for (let i = 0; i < 7; i++) {
          await page.mouse.wheel(0, 180);
          await page.waitForTimeout(1100);
        }
        await page.waitForTimeout(2200);
      },
    );

    // Clip 5: Recovery tab showing all FOUR recommendations
    await recordClip(
      browser,
      'replay_05_recovery_four_actions.mp4',
      async (page) => {
        await switchToReplayAndSelectKan(page, 'KAN-4');
      },
      async (page) => {
        await moveAndClick(page, page.getByRole('tab', { name: /Recovery/i }).first(), 300);
        await page.waitForTimeout(2800);
        await page.mouse.move(1710, 420, { steps: 16 });
        for (let i = 0; i < 5; i++) {
          await page.mouse.wheel(0, 160);
          await page.waitForTimeout(1500);
        }
        await page.waitForTimeout(2600);
      },
    );

    // Clip 6: 5-Day Exposure Simulation on KAN-5
    await recordClip(
      browser,
      'replay_06_simulator_5day.mp4',
      async (page) => {
        await switchToReplayAndSelectKan(page, 'KAN-4');
      },
      async (page) => {
        await moveAndClick(page, page.getByRole('tab', { name: /Simulator/i }).first(), 300);
        await page.waitForTimeout(1200);
        await page.locator('#ss-scenario-blocker').selectOption('KAN-5');
        await page.waitForTimeout(1000);
        await moveAndClick(page, page.locator('[data-testid="delay-preset-5"]'), 300);
        await page.waitForTimeout(900);
        await moveAndClick(page, page.getByRole('button', { name: /Run.*Simulation/i }).first(), 300);
        await page.waitForTimeout(2400);
        await page.mouse.move(1710, 480, { steps: 16 });
        await page.mouse.wheel(0, 220);
        await page.waitForTimeout(2800);
      },
    );
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
