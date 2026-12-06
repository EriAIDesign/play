// Local check: layout, interactions, console, and screenshots.
// node scripts/verify.mjs
import { chromium, devices } from 'playwright';
import { mkdir } from 'node:fs/promises';

const out = process.argv[2] ?? '/tmp/shots';
const URL = process.env.URL ?? 'http://localhost:8080/';
await mkdir(out, { recursive: true });
const browser = await chromium.launch();
const problems = [];
const EXPECTED = ['でんきの小箱', 'Graphooo', 'Tametoko', 'Calppy', '今だけ壁紙', 'エビカニ', 'SakuSen', 'Copin'];

function watch(page, name) {
  page.on('console', (m) => { if (m.type() === 'error') problems.push(`${name} console: ${m.text()}`); });
  page.on('pageerror', (e) => problems.push(`${name} pageerror: ${e.message}`));
  page.on('response', (r) => {
    const status = r.status();
    if (status >= 400) problems.push(`${name} ${status} ${r.url()}`);
  });
}

async function settle(page) {
  await page.waitForFunction(() => document.querySelectorAll('.jelly').length === 8);
  await page.waitForTimeout(2800);
}

const mobile = await browser.newContext({
  ...devices['iPhone 13'],
  deviceScaleFactor: 2,
  recordVideo: { dir: `${out}/video`, size: { width: 390, height: 844 } },
});
const m = await mobile.newPage();
watch(m, 'mobile');
await m.goto(URL, { waitUntil: 'networkidle' });
await settle(m);

const titleFit = await m.evaluate(() => [...document.querySelectorAll('.hero__title .line')].map((el) => ({
  text: el.textContent,
  overflow: el.scrollWidth - el.clientWidth,
})));
if (titleFit.some((l) => l.overflow > 2)) problems.push(`mobile title overflow ${JSON.stringify(titleFit)}`);

await m.screenshot({ path: `${out}/mobile-hero.png` });

const jelly = m.locator('.jelly').nth(2);
const before = await jelly.boundingBox();
await m.mouse.move(before.x + 30, before.y + 30);
await m.mouse.down();
await m.mouse.move(before.x - 40, before.y - 220, { steps: 10 });
await m.mouse.up();
await m.waitForTimeout(700);
await m.screenshot({ path: `${out}/mobile-fling.png` });

const box = await m.locator('.jelly').first().boundingBox();
await m.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
await m.waitForTimeout(500);
const dialogOpen = await m.locator('#app-dialog').evaluate((d) => d.open);
if (!dialogOpen) problems.push('mobile touch tap did not open the detail sheet');
const sheetName = await m.locator('#sheet-name').textContent();
if (!EXPECTED.includes(sheetName)) problems.push(`unexpected sheet name: ${sheetName}`);
const storeHref = await m.locator('#sheet-link').getAttribute('href');
if (!storeHref?.startsWith('https://apps.apple.com/')) problems.push(`bad store link: ${storeHref}`);
await m.screenshot({ path: `${out}/mobile-sheet.png` });
await m.keyboard.press('Escape');

await m.locator('#apps').scrollIntoViewIfNeeded();
await m.waitForTimeout(400);
await m.screenshot({ path: `${out}/mobile-apps.png` });

await m.locator('#clinic').scrollIntoViewIfNeeded();
await m.evaluate(() => document.getElementById('clinic').scrollIntoView({ block: 'start' }));
await m.waitForTimeout(300);
await m.screenshot({ path: `${out}/mobile-clinic.png` });
await m.locator('#cx-screen [data-issue]').first().click({ force: true });
await m.waitForTimeout(400);
const firstFinding = await m.locator('.chart__problem').first().textContent();
if (!firstFinding || firstFinding.length < 6) problems.push(`manual diagnosis failed: ${firstFinding}`);

await m.locator('#cx-auto').tap();
await m.waitForSelector('#cx-cert:not([hidden])', { timeout: 12000 });
await m.evaluate(() => document.getElementById('cx-cert').scrollIntoView({ block: 'center' }));
await m.waitForTimeout(400);
await m.screenshot({ path: `${out}/mobile-certificate.png` });

await m.locator('#contact').scrollIntoViewIfNeeded();
await m.waitForTimeout(300);
await m.screenshot({ path: `${out}/mobile-contact.png` });

const names = await m.locator('.app-card__name').allTextContents();
for (const app of EXPECTED) {
  if (!names.some((n) => n.includes(app))) problems.push(`missing app card: ${app}`);
}
const forbidden = await m.evaluate(() => document.body.innerText);
if (/support@|info@|mailto:|武|粘土|粘土|sculpt/i.test(forbidden)) problems.push('forbidden content on the page');
const video = m.video();
await mobile.close();
await video.saveAs(`${out}/mobile-interactions.webm`);

const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const d = await desktop.newPage();
watch(d, 'desktop');
await d.goto(URL, { waitUntil: 'networkidle' });
await settle(d);
const deskFit = await d.evaluate(() => [...document.querySelectorAll('.hero__title .line')].map((el) => el.scrollWidth - el.clientWidth));
if (deskFit.some((n) => n > 2)) problems.push(`desktop title overflow ${deskFit}`);
const tiltHidden = await d.locator('#pg-tilt').evaluate((el) => getComputedStyle(el).display === 'none');
if (!tiltHidden) problems.push('tilt button visible on desktop');
await d.screenshot({ path: `${out}/desktop-hero.png` });
await d.locator('#apps').scrollIntoViewIfNeeded();
await d.waitForTimeout(400);
await d.screenshot({ path: `${out}/desktop-apps.png` });
await d.locator('#cx-auto').click();
await d.waitForSelector('#cx-cert:not([hidden])', { timeout: 12000 });
await d.evaluate(() => document.getElementById('clinic').scrollIntoView({ block: 'start' }));
await d.waitForTimeout(1600);
await d.screenshot({ path: `${out}/desktop-clinic.png` });
await d.locator('#skills').scrollIntoViewIfNeeded();
await d.waitForTimeout(300);
await d.screenshot({ path: `${out}/desktop-skills.png` });
await d.keyboard.press('Tab');
await desktop.close();

const reduced = await browser.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 2, reducedMotion: 'reduce' });
const r = await reduced.newPage();
watch(r, 'reduced');
await r.goto(URL, { waitUntil: 'networkidle' });
await r.waitForTimeout(400);
const staticLayout = await r.evaluate(() => {
  const els = [...document.querySelectorAll('.jelly')];
  const boxes = els.map((el) => el.getBoundingClientRect());
  const overlap = boxes.some((a, i) => boxes.slice(i + 1).some((b) =>
    a.left < b.right - 4 && a.right > b.left + 4 && a.top < b.bottom - 4 && a.bottom > b.top + 4));
  return {
    count: els.length,
    overlap,
    shakeHidden: getComputedStyle(document.getElementById('pg-shake')).display === 'none',
  };
});
if (staticLayout.count !== 8 || staticLayout.overlap || !staticLayout.shakeHidden) {
  problems.push(`reduced-motion layout ${JSON.stringify(staticLayout)}`);
}
await r.locator('.jelly').first().click();
const reducedOpen = await r.locator('#app-dialog').evaluate((el) => el.open);
if (!reducedOpen) problems.push('reduced-motion click did not open the sheet');
await r.keyboard.press('Escape');
await r.screenshot({ path: `${out}/mobile-reduced.png` });
await reduced.close();

const dark = await browser.newContext({ viewport: { width: 1280, height: 800 }, colorScheme: 'dark' });
const k = await dark.newPage();
watch(k, 'dark');
await k.goto(URL, { waitUntil: 'networkidle' });
await settle(k);
await k.screenshot({ path: `${out}/desktop-dark.png` });
await dark.close();

await browser.close();
if (problems.length) {
  console.log('PROBLEMS\n' + problems.join('\n'));
  process.exit(1);
}
console.log('ok');
