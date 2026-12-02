// How the fixed 16:9 stage sits in the frame Rise gives it (Rise keeps only the iframe and shows it in its own 16:9 box).
import puppeteer from 'puppeteer-core';
import { startServer } from '../tools/serve.mjs';
import { chromePath } from '../tools/lib.mjs';
const server = await startServer(0);
const base = `http://127.0.0.1:${server.address().port}/index.html?reset=1&live=0&screen=M1S05`;
const browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--hide-scrollbars'] });
for (const [w, h] of [[1000, 560], [1000, 563], [889, 500], [760, 428], [760, 560]]) {
  const p = await browser.newPage();
  await p.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
  await p.goto(base, { waitUntil: 'load' });
  await p.waitForFunction(() => window.__l4 && document.fonts.status === 'loaded');
  const r = await p.evaluate(() => { const s = document.querySelector('.w-stage').getBoundingClientRect(); const d = document.documentElement; return { stage: [s.left, s.top, s.width, s.height].map((x) => Math.round(x * 10) / 10), scrollW: d.scrollWidth, scrollH: d.scrollHeight, font: document.fonts.check('16px Assistant') }; });
  const px = await p.evaluate(() => { const e = document.querySelector('.g-p'); return e ? Math.round(parseFloat(getComputedStyle(e).fontSize) * e.getBoundingClientRect().width / e.offsetWidth * 10) / 10 : null; });
  const note = await p.evaluate(() => { const n = document.querySelector('.w-small-note'); return n && !n.hidden ? n.textContent : ''; });
  if (w === 889) await p.screenshot({ path: new URL('./shots/rise-889x500.png', import.meta.url).pathname });
  console.log(`  body text on screen ${px} px${note ? '; note above the stage: "' + note + '"' : ''}`);
  console.log(`${w} x ${h}: stage at ${r.stage[0]},${r.stage[1]} size ${r.stage[2]} x ${r.stage[3]}; page ${r.scrollW} x ${r.scrollH}; Assistant ${r.font}`);
  await p.close();
}
await browser.close(); server.close();
