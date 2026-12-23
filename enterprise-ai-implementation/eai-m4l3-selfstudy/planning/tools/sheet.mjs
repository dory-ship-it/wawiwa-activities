// Contact sheet or page shot for the planning stage.
// node planning/tools/sheet.mjs sheet <folder> <out.jpg> [cols]   : every png of a folder on one sheet
// node planning/tools/sheet.mjs page <file.html> <outPrefix> [width] [selector] : full-page shot, or one png per element matching selector
import { createRequire } from 'node:module';
import { readdirSync, existsSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';

const REF = 'C:/Users/noyam/Desktop/Wawiwa/wawiwa-activities/enterprise-ai-implementation/eai-m2l3-selfstudy/';
const require = createRequire(REF + 'tools/shots.mjs');
const puppeteer = require('puppeteer-core');
const chrome = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find(existsSync);

const [mode, a, b, c, d] = process.argv.slice(2);
const browser = await puppeteer.launch({ executablePath: chrome, headless: true, args: ['--no-first-run', '--hide-scrollbars', '--allow-file-access-from-files'] });
const page = await browser.newPage();
if (mode === 'sheet') {
  const cols = Number(c || 4);
  const files = readdirSync(a).filter((f) => f.endsWith('.png')).sort();
  const w = 480;
  await page.setViewport({ width: cols * (w + 8) + 8, height: 600, deviceScaleFactor: 1 });
  const tmp = join(resolve(a), '_sheet.html');
  writeFileSync(tmp, `<body style="margin:8px;background:#222;display:grid;grid-template-columns:repeat(${cols},${w}px);gap:8px;font:12px sans-serif;color:#fff">${files.map((f) => `<div><img src="${f}" width="${w}"><div>${f}</div></div>`).join('')}</body>`);
  await page.goto(pathToFileURL(tmp).href, { waitUntil: 'load' });
  await page.screenshot({ path: b, fullPage: true, type: 'jpeg', quality: 80 });
} else {
  const width = Number(c || 1280);
  await page.setViewport({ width, height: 720, deviceScaleFactor: 1 });
  await page.goto(pathToFileURL(resolve(a)).href, { waitUntil: 'networkidle0' });
  await page.evaluate(() => document.fonts.ready);
  if (d) {
    const els = await page.$$(d);
    let n = 0;
    for (const el of els) { n += 1; await el.screenshot({ path: `${b}-${String(n).padStart(2, '0')}.png` }); }
    console.log(n, 'shots');
  } else {
    await page.screenshot({ path: b, fullPage: true, type: b.endsWith('.png') ? 'png' : 'jpeg', ...(b.endsWith('.png') ? {} : { quality: 82 }) });
  }
}
await browser.close();
console.log('done');
