// The top of the two practice pages, and the file part, as they are in the repo. Run: node planning/tools/pages.mjs
import puppeteer from 'puppeteer-core';
import { fileURLToPath } from 'node:url';
import { chromePath } from '../../tools/lib.mjs';
const b = await puppeteer.launch({ executablePath: chromePath(), headless: true });
for (const [d, f, at] of [['eai-m6l2-class', 'class-practice-page'], ['eai-m6l2-class', 'class-practice-file', '#t9'], ['eai-m6l2-home', 'home-practice-page']]) {
  const p = await b.newPage(); await p.setViewport({ width: 562, height: 352, deviceScaleFactor: 2 }); await p.goto(new URL(`../../../${d}/index.html`, import.meta.url).href, { waitUntil: 'load' }); await new Promise((r) => setTimeout(r, 1500));
  if (at) await p.evaluate((s) => { const e = [...document.querySelectorAll('.stage')].filter((x) => x.compareDocumentPosition(document.querySelector(s)) & 4).pop(); window.scrollTo(0, e.getBoundingClientRect().top + scrollY - 20); }, at);
  await p.screenshot({ path: fileURLToPath(new URL(`../../assets/img/${f}.png`, import.meta.url)) });
}
await b.close();
