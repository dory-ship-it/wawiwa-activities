import puppeteer from 'puppeteer-core';
import { join } from 'node:path';
import { chromePath } from '../../tools/lib.mjs';
import { startServer, ROOT } from '../../tools/serve.mjs';
const server = await startServer(0);
const browser = await puppeteer.launch({ executablePath: chromePath() });
const page = await browser.newPage(); await page.setViewport({ width: 1280, height: 720 });
await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }]);
const base = `http://127.0.0.1:${server.address().port}/index.html?live=0&reset=1&screen=`;
for (const [id, ms] of [['F3', 4500], ['F5', 1500], ['F4', 1500], ['J2', 1500]]) { await page.goto(base + id); await new Promise((r) => setTimeout(r, ms)); await page.keyboard.press('Escape'); await page.screenshot({ path: join(ROOT, `planning/shots-r7b/m-${id}.png`) }); }
await browser.close(); server.close(); console.log('ok');
