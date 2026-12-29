// one-off: the first page of the class and home practice pages, for the workbook and home screens (as DM M8 L1)
import puppeteer from 'puppeteer-core';
import { chromePath } from '../tools/lib.mjs';
import { pathToFileURL } from 'node:url';
const b = await puppeteer.launch({ executablePath: chromePath(), headless: true });
for (const [dir, out] of [['dm-m8l8-class', 'class-practice-page'], ['dm-m8l8-home', 'home-practice-page']]) {
  const p = await b.newPage(); await p.setViewport({ width: 1000, height: 760, deviceScaleFactor: 1.4 });
  await p.goto(pathToFileURL(`C:/Users/noyam/Desktop/Wawiwa/wawiwa-activities/digital-marketing/${dir}/index.html`).href, { waitUntil: 'load' });
  await new Promise((r) => setTimeout(r, 1500));
  await p.screenshot({ path: `assets/img/m8l8/${out}.png` });
  if (dir.endsWith('class')) console.log(await p.evaluate(() => [...document.querySelectorAll('h1,h2,h3')].map((x) => x.innerText.trim()).filter(Boolean).join(' | ')));
  await p.close();
}
await b.close();
