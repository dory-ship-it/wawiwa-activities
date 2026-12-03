// AI in Data L4 (version B): how tall every page is, measured in the browser at 1280 x 720 with every answer open.
// planning/build-content.py splits a long part over screens by a rough estimate; this report is the measure it is
// tuned against (the panel may be 550 px high). Usage: node tests/fit-report.mjs [--blocks] [--write]   (--write: planning/heights.json, each block's height, for the builder)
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
const MAX = 550;
const HEIGHTS = {};
let over = 0;
for (const s of C.screens.filter((x) => x.template === 'gPage' || x.template === 'gQuiz')) {
  await page.goto(`${base}?reset=1&live=0&screen=${s.id}`, { waitUntil: 'networkidle0' });
  await page.waitForFunction(() => window.__l4 && document.fonts.status === 'loaded');
  const r = await page.evaluate(() => {
    document.querySelectorAll('[data-action="reveal"]').forEach((b) => b.click());
    const wrong = [...document.querySelectorAll('.g-opt')];
    document.querySelectorAll('.g-sortrow select').forEach((x) => { x.selectedIndex = 1; });
    document.querySelectorAll('[data-action="sort"], [data-action="counts"]').forEach((b) => b.click());
    const panel = document.querySelector('.g-panel');
    const kids = [...document.querySelectorAll('.g-main > *, .g-side > *')].map((e) => [e.className.split(' ').pop(), Math.ceil(e.getBoundingClientRect().height), e.dataset.k]);
    return { h: Math.max(panel.scrollHeight, Math.round(panel.getBoundingClientRect().height)), head: Math.round(document.querySelector('.g-head').getBoundingClientRect().height), kids, quiz: wrong.length };
  });
  let aside = 0;
  if (s.aside) {
    await page.evaluate(() => document.querySelector('[data-action="aside"]').click());
    aside = await page.evaluate(() => document.querySelector('.g-panel').scrollHeight);
  }
  if (!s.side) for (const [, h, k] of r.kids) if (k) HEIGHTS[k] = h;
  const tall = Math.max(r.h, aside);
  if (tall > MAX) over++;
  console.log(`${tall > MAX ? 'OVER ' : '     '}${s.id.padEnd(6)} ${String(r.h).padStart(4)}${aside ? ' aside ' + aside : ''}  head ${r.head}  ${process.argv.includes('--blocks') ? r.kids.map(([c, h]) => c + ' ' + h).join(', ') : ''}  ${s.instruction.slice(0, 40)}`);
}
console.log(over ? `\n${over} page(s) over ${MAX} px` : `\nevery page fits in ${MAX} px`);
if (process.argv.includes('--write')) {
  const { writeFileSync, existsSync, readFileSync } = await import('node:fs');
  const file = new URL('../planning/heights.json', import.meta.url);
  const old = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
  writeFileSync(file, JSON.stringify({ ...old, ...HEIGHTS }, null, 0) + '\n');
  console.log(`planning/heights.json: ${Object.keys(HEIGHTS).length} blocks measured`);
}
await browser.close();
server.close();
process.exit(over ? 1 : 0);
