// The pictures of the two practice pages (their top), for WB1, WB2 and HS. Run: node planning/tools/page-shots.mjs
import puppeteer from 'puppeteer-core';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromePath } from '../../tools/lib.mjs';
import { ROOT } from '../../tools/serve.mjs';
const b = await puppeteer.launch({ executablePath: chromePath(), headless: true });
for (const [dir, name] of [['eai-m6l1-class', 'class-practice-page'], ['eai-m6l1-home', 'home-practice-page']]) {
  const p = await b.newPage(); await p.setViewport({ width: 1280, height: 900 });
  await p.goto(pathToFileURL(join(ROOT, '..', dir, 'index.html')).href, { waitUntil: 'load', timeout: 20000 }); await new Promise((r) => setTimeout(r, 1200));
  await p.screenshot({ path: join(ROOT, 'assets/img', `${name}.png`) });
}
await b.close();
