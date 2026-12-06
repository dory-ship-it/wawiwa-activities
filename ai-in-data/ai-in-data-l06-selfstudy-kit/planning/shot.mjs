// AI in Data L6 and L8 (version B): a picture of a screen, for a look by eye. Usage, from the lesson folder:
//   node planning/shot.mjs <screen id>[:open | :game] ...     (:open = her Reveal parts open, :game = her game open)
// Pictures go to planning/shots/ (not in git).
import puppeteer from 'puppeteer-core';
import { mkdirSync } from 'node:fs';
import { chromePath } from '../tools/lib.mjs';
import { startServer } from '../tools/serve.mjs';
mkdirSync(new URL('./shots/', import.meta.url), { recursive: true });
const server = await startServer(0);
const base = `http://127.0.0.1:${server.address().port}/index.html`;
const browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--no-first-run', '--hide-scrollbars', '--mute-audio'] });
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
for (const spec of process.argv.slice(2)) {
  const [id, open] = spec.split(':');
  await page.goto(`${base}?reset=1&live=0&screen=${id}`, { waitUntil: 'networkidle0' });
  await page.waitForFunction(() => window.__l4 && document.fonts.status === 'loaded');
  if (open === 'open') await page.evaluate(() => document.querySelectorAll('[data-action="reveal"]').forEach((b) => b.click()));
  if (open === 'game') { await page.evaluate(() => document.querySelector('[data-action="game"]').click()); await new Promise((r) => setTimeout(r, 4000)); }
  await new Promise((r) => setTimeout(r, 500));
  await page.screenshot({ path: new URL(`./shots/${id}${open ? '-' + open : ''}.png`, import.meta.url).pathname });
}
await browser.close();
server.close();
