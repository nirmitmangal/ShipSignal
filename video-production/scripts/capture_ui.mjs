import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const BASE_URL = 'http://localhost:5173/';
const OUT_ROOT = path.resolve('video-production/recordings');

async function moveAndClick(page, locator, delay = 250) {
  await locator.waitFor({ state: 'visible', timeout: 10000 });
  const box = await locator.boundingBox();
  if (box) {
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 18 });
    await page.waitForTimeout(delay);
  }
  await locator.click();
}

async function recordSegment(browser, relOutMp4, fn) {
  const tmpDir = path.resolve('video-production/recordings/_tmp_' + Date.now());
  fs.mkdirSync(tmpDir, { recursive: true });
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    recordVideo: { dir: tmpDir, size: { width: 1920, height: 1080 } },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  const consoleErrors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  await page.goto(BASE_URL, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);
  await fn(page);
  await page.waitForTimeout(800);
  const video = page.video();
  await context.close();
  const webmPath = await video.path();
  const outMp4 = path.join(OUT_ROOT, relOutMp4);
  fs.mkdirSync(path.dirname(outMp4), { recursive: true });
  execFileSync(
    'ffmpeg',
    ['-y', '-i', webmPath, '-r', '30', '-fps_mode', 'cfr', '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', '-an', outMp4],
    { stdio: 'ignore' },
  );
  fs.rmSync(tmpDir, { recursive: true, force: true });
  console.log(`Captured ${relOutMp4} (consoleErrors=${consoleErrors.length})`);
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  try {
    await recordSegment(browser, 'dashboard/dashboard_overview.mp4', async (page) => {
      await page.waitForTimeout(1800);
      await page.mouse.move(460, 88, { steps: 20 });
      await page.waitForTimeout(1400);
      await page.mouse.move(820, 88, { steps: 20 });
      await page.waitForTimeout(1400);
      const pay31 = page.getByRole('button', { name: /PAY-31/i }).first();
      await moveAndClick(page, pay31, 400);
      await page.waitForTimeout(3000);
    });

    await recordSegment(browser, 'dependency/dependency_graph.mp4', async (page) => {
      const pay31 = page.getByRole('button', { name: /PAY-31/i }).first();
      await moveAndClick(page, pay31, 300);
      await page.waitForTimeout(1500);
      const fitBtn = page.getByRole('button', { name: /fit/i }).first();
      if (await fitBtn.isVisible().catch(() => false)) {
        await moveAndClick(page, fitBtn, 300);
      }
      await page.waitForTimeout(1800);
      await page.mouse.move(780, 420, { steps: 24 });
      await page.waitForTimeout(1800);
      await page.mouse.move(780, 560, { steps: 24 });
      await page.waitForTimeout(2500);
    });

    await recordSegment(browser, 'risk-evidence/risk_evidence.mp4', async (page) => {
      const pay31 = page.getByRole('button', { name: /PAY-31/i }).first();
      await moveAndClick(page, pay31, 300);
      await page.waitForTimeout(1200);
      const riskTab = page.getByRole('tab', { name: /Risk & Evidence/i }).first();
      await moveAndClick(page, riskTab, 300);
      await page.waitForTimeout(2000);
      await page.mouse.move(1720, 420, { steps: 18 });
      for (let i = 0; i < 6; i++) {
        await page.mouse.wheel(0, 140);
        await page.waitForTimeout(900);
      }
      await page.waitForTimeout(2000);
    });

    await recordSegment(browser, 'recovery/recovery_plan.mp4', async (page) => {
      const pay31 = page.getByRole('button', { name: /PAY-31/i }).first();
      await moveAndClick(page, pay31, 300);
      await page.waitForTimeout(1000);
      const recTab = page.getByRole('tab', { name: /Recovery/i }).first();
      await moveAndClick(page, recTab, 350);
      await page.waitForTimeout(2500);
      await page.mouse.move(1720, 420, { steps: 18 });
      for (let i = 0; i < 4; i++) {
        await page.mouse.wheel(0, 130);
        await page.waitForTimeout(1200);
      }
      await page.waitForTimeout(2200);
    });

    await recordSegment(browser, 'simulator/simulator_5day.mp4', async (page) => {
      const pay31 = page.getByRole('button', { name: /PAY-31/i }).first();
      await moveAndClick(page, pay31, 300);
      await page.waitForTimeout(800);
      const simTab = page.getByRole('tab', { name: /Simulator/i }).first();
      await moveAndClick(page, simTab, 350);
      await page.waitForTimeout(1400);
      const day5Btn = page.getByRole('button', { name: /^5d$/i }).first();
      if (await day5Btn.isVisible().catch(() => false)) {
        await moveAndClick(page, day5Btn, 300);
      }
      await page.waitForTimeout(900);
      const runBtn = page.getByRole('button', { name: /Run.*Simulation/i }).first();
      if (await runBtn.isVisible().catch(() => false)) {
        await moveAndClick(page, runBtn, 350);
      }
      await page.waitForTimeout(3500);
    });
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
