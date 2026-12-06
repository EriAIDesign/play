// Dev-only: screenshots for review. Usage: node scripts/shots.mjs [outDir]
import { chromium, devices } from 'playwright';
import { mkdir } from 'node:fs/promises';

const out = process.argv[2] ?? '/tmp/shots';
const URL = process.env.URL ?? 'http://localhost:8080/';
await mkdir(out, { recursive: true });
const browser = await chromium.launch();
const errors = [];

async function run(name, ctxOpts) {
  const ctx = await browser.newContext(ctxOpts);
  const page = await ctx.newPage();
  page.on('console', (m) => m.type() === 'error' && errors.push(`${name}: ${m.text()}`));
  page.on('pageerror', (e) => errors.push(`${name}: ${e.message}`));
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.waitForTimeout(2600);
  await page.screenshot({ path: `${out}/${name}-hero.png` });
  await page.screenshot({ path: `${out}/${name}-full.png`, fullPage: true });

  await page.locator('.jelly').first().click();
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${out}/${name}-sheet.png` });
  await page.keyboard.press('Escape');

  await page.locator('#clinic').scrollIntoViewIfNeeded();
  await page.evaluate(() => document.getElementById('clinic').scrollIntoView());
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${out}/${name}-clinic-before.png` });
  await page.click('#cx-auto');
  await page.waitForTimeout(7500);
  await page.evaluate(() => document.getElementById('clinic').scrollIntoView());
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${out}/${name}-clinic-after.png` });
  await ctx.close();
}

await run('mobile', { ...devices['iPhone 13'], deviceScaleFactor: 2 });
await run('desktop', { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
await run('mobile-reduced', { ...devices['iPhone 13'], deviceScaleFactor: 2, reducedMotion: 'reduce' });
await browser.close();
console.log(errors.length ? errors.join('\n') : 'no console errors');
