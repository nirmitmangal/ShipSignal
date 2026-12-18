const { chromium } = require('playwright');

async function main() {
  const start = Date.now();
  const browser = await chromium.launch({ headless: true, channel: 'msedge' });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto('http://localhost:5173/', { waitUntil: 'networkidle', timeout: 20000 });

    await page.getByRole('button', { name: /settings/i }).first().click({ timeout: 5000 });
    await page.getByRole('button', { name: /^Replay$/i }).first().click({ timeout: 5000 });
    await page.keyboard.press('Escape');
    await page.waitForTimeout(600);

    await page.locator('[data-issue-key="KAN-4"]').first().click({ timeout: 8000 });
    await page.waitForTimeout(800);

    const headerText = await page.locator('header').first().innerText();
    const canvasText = await page.locator('.react-flow').first().innerText().catch(() => '');
    const riskText = await page.getByRole('tabpanel').first().innerText();

    await page.getByRole('tab', { name: /Recovery/i }).first().click({ timeout: 5000 });
    await page.waitForTimeout(600);
    const recText = await page.getByRole('tabpanel').first().innerText();

    await page.getByRole('tab', { name: /Simulator/i }).first().click({ timeout: 5000 });
    await page.waitForTimeout(600);
    await page.locator('#ss-scenario-blocker').selectOption('KAN-5');
    await page.locator('[data-testid="delay-preset-5"]').click();
    await page.getByRole('button', { name: /Run.*Simulation/i }).first().click({ timeout: 5000 });
    await page.waitForTimeout(600);
    const simText = await page.getByRole('tabpanel').first().innerText();

    console.log(
      JSON.stringify(
        {
          elapsedMs: Date.now() - start,
          headerText,
          canvasText,
          riskText,
          recText,
          simText,
        },
        null,
        2,
      ),
    );
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
