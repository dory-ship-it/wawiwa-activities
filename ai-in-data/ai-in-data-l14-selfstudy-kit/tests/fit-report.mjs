// AI in Data L6 and L8 (version B): how tall every page is, measured in the browser at 1280 x 720 with every answer open.
// planning/build-content.py splits a long part over screens by a rough estimate; this report is the measure it is
// tuned against (a page may be 536 px high: from 26 px under the bar to the Previous / Next row).
// Usage: node tests/fit-report.mjs [--blocks] [--write] [--fresh]   (--write: planning/heights.json, each block's height, for the builder)
import puppeteer from 'puppeteer-core';
import { chromePath } from '../tools/lib.mjs';
import { startServer } from '../tools/serve.mjs';
import { readContent } from '../tools/kit.mjs';
const C = readContent();
const server = await startServer(0);
const base = `http://127.0.0.1:${server.address().port}/index.html`;
const browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--no-first-run', '--hide-scrollbars', '--mute-audio'] });
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
const MAX = 536; // (stage px inside the main zone; the Previous / Next row starts at 575)
const HEIGHTS = {};
let over = 0;
for (const s of C.screens.filter((x) => x.template === 'gPage')) {
  await page.goto(`${base}?reset=1&live=0&screen=${s.id}`, { waitUntil: 'networkidle0' });
  await page.waitForFunction(() => window.__l4 && document.fonts.status === 'loaded');
  const r = await page.evaluate(() => {
    document.querySelectorAll('[data-action="reveal"]').forEach((b) => b.click());
    const k = document.querySelector('.w-main').getBoundingClientRect().height / document.querySelector('.w-main').offsetHeight || 1;
    const panel = document.querySelector('.g-page');
    const kids = [...document.querySelectorAll('.g-body > *')].map((e) => [e.className.split(' ').pop(), Math.ceil(e.getBoundingClientRect().height / k), e.dataset.k]);
    return { h: Math.max(panel.scrollHeight, Math.round(panel.getBoundingClientRect().height / k)), head: Math.round(document.querySelector('.g-head').getBoundingClientRect().height / k), kids };
  });
  for (const [, h, k] of r.kids) if (k) HEIGHTS[k] = h;
  if (r.h > MAX) over++;
  console.log(`${r.h > MAX ? 'OVER ' : '     '}${s.id.padEnd(7)} ${String(r.h).padStart(4)}  head ${r.head}  ${process.argv.includes('--blocks') ? r.kids.map(([c, h]) => c + ' ' + h).join(', ') : ''}  ${s.instruction.slice(0, 40)}`);
}
console.log(over ? `\n${over} page(s) too tall` : `\nevery page fits in ${MAX} px`);
if (process.argv.includes('--write')) {
  const { writeFileSync, existsSync, readFileSync } = await import('node:fs');
  const file = new URL('../planning/heights.json', import.meta.url);
  const old = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
  writeFileSync(file, JSON.stringify(process.argv.includes('--fresh') ? HEIGHTS : { ...old, ...HEIGHTS }, null, 0) + '\n');
  console.log(`planning/heights.json: ${Object.keys(HEIGHTS).length} blocks measured`);
}
await browser.close();
server.close();
process.exit(over ? 1 : 0);
