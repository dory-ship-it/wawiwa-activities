// One-off (round 9 sketch): a photo beside the text on three screens, put into the real screens and shot. Not the lesson.
import puppeteer from 'puppeteer-core';
import { join } from 'node:path';
import { chromePath } from '../../tools/lib.mjs';
import { startServer, ROOT } from '../../tools/serve.mjs';
const server = await startServer(0);
const browser = await puppeteer.launch({ executablePath: chromePath() });
const page = await browser.newPage(); await page.setViewport({ width: 1280, height: 720 });
const base = `http://127.0.0.1:${server.address().port}/index.html?live=0&reset=1&screen=`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const photo = (src, box, pos) => page.evaluate((src, box, pos) => {
  const d = document.createElement('div');
  Object.assign(d.style, { position: 'absolute', left: box[0] + 'px', top: box[1] + 'px', width: box[2] + 'px', height: box[3] + 'px', borderRadius: '16px', backgroundImage: `url(${src})`, backgroundSize: 'cover', backgroundPosition: pos || '50% 50%', boxShadow: '0 20px 44px rgba(15,42,61,.18)', zIndex: 1 });
  document.querySelector('.w-main').append(d);
}, src, box, pos);
// F2: the invoices, right of the 5-Whys chain (main px: the main zone starts under the bar)
await page.goto(base + 'F2'); await sleep(1600); await page.keyboard.press('Escape');
await photo('planning/prototypes/r9/f2-invoices.jpg', [880, 160, 336, 400], '50% 55%');
await sleep(300); await page.screenshot({ path: join(ROOT, 'planning/prototypes/r9/f2.png') });
// E3: all parts open, the list narrower on the left, the sales rep on the right
await page.goto(base + 'E3'); await sleep(1500); await page.keyboard.press('Escape');
for (let i = 0; i < 6; i++) { const b = await page.$('[data-action="part"]'); if (b) { await b.click(); await sleep(250); } const g = await page.$('.m-guess-opt, [data-action="guess"]'); if (g) { await g.click(); await sleep(250); } }
await page.evaluate(() => { const w = document.querySelector('.m-parts-wrap'); Object.assign(w.style, { left: '64px', transform: 'none', width: '740px' }); });
await photo('planning/prototypes/r9/e3-leads.jpg', [856, 190, 360, 360], '50% 40%');
await sleep(300); await page.screenshot({ path: join(ROOT, 'planning/prototypes/r9/e3.png') });
// H3: the cover over the player
await page.goto(base + 'H3'); await sleep(1500); await page.keyboard.press('Escape');
await page.evaluate(() => {
  const pod = document.querySelector('.d2-pod'); const c = document.createElement('div');
  Object.assign(c.style, { height: '170px', borderRadius: '12px', backgroundImage: 'url(planning/prototypes/r9/h3-policy.jpg)', backgroundSize: 'cover', backgroundPosition: '50% 60%' });
  pod.prepend(c);
});
await sleep(300); await page.screenshot({ path: join(ROOT, 'planning/prototypes/r9/h3.png') });
await browser.close(); server.close(); console.log('ok');
