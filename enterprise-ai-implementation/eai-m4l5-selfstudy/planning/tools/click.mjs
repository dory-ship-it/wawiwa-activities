// Clicks through plan-he.html: Next to the end, every table link, every thumbnail, back. Run: node click.mjs [outDir for pictures]
import { createRequire } from 'node:module';
const require = createRequire(new URL('../../../eai-m4l4-selfstudy/package.json', import.meta.url));
const pp = require('puppeteer-core');
const b = await pp.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const p = await b.newPage(); const err = []; p.on('pageerror', (e) => err.push(e.message));
await p.setViewport({ width: 1280, height: 900 });
await p.goto(new URL('../plan-he.html', import.meta.url).href);
const r = await p.evaluate(() => {
  const q = (s) => document.querySelector(s), id = () => D[i].id; let n = 0;
  while (!q('#next').disabled && n < 200) { q('#next').click(); n++; if (i === D.length - 1 && k === D[i].st.length - 1) break; }
  const end = id(); while (!(i === 0 && k === 0) && n < 400) { q('#prev').click(); n++; }
  const bad = [...document.querySelectorAll('.go')].filter((x) => { x.click(); return id() !== x.dataset.id; }).length;
  const badT = [...document.querySelectorAll('.th')].filter((x) => { x.click(); return i !== +x.dataset.n; }).length;
  return { clicks: n, end, links: document.querySelectorAll('.go').length, bad, thumbs: document.querySelectorAll('.th').length, badT };
});
console.log(r, 'errors', err);
if (process.argv[2]) for (const w of [1280, 700]) {
  await p.setViewport({ width: w, height: 1000 }); await p.evaluate(() => { go(D.findIndex((s) => s.id === 'C3'), 1); scrollTo(0, 0); });
  console.log(w, 'sideways', await p.evaluate(() => document.documentElement.scrollWidth - innerWidth));
  await p.screenshot({ path: `${process.argv[2]}/page-${w}.png` });
  await p.evaluate(() => document.querySelector('#table').scrollIntoView()); await p.screenshot({ path: `${process.argv[2]}/table-${w}.png` });
  await p.evaluate(() => document.querySelector('#films').scrollIntoView()); await p.screenshot({ path: `${process.argv[2]}/films-${w}.png` });
}
await b.close();
