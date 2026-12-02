import puppeteer from 'puppeteer-core';
import { join } from 'node:path';
import { mkdirSync } from 'node:fs';
import { chromePath } from '../../tools/lib.mjs';
import { startServer, ROOT } from '../../tools/serve.mjs';
const server = await startServer(0);
const browser = await puppeteer.launch({ executablePath: chromePath() });
const page = await browser.newPage(); await page.setViewport({ width: 1340, height: 900 });
const out = join(ROOT, 'planning/prototypes/r5'); mkdirSync(out, { recursive: true });
await page.goto(`http://127.0.0.1:${server.address().port}/planning/prototypes/round5.html`, { waitUntil: 'networkidle0' });
await new Promise((r) => setTimeout(r, 4500));
const stages = await page.$$('.stage');
for (let i = 0; i < stages.length; i++) { await stages[i].scrollIntoView(); await stages[i].screenshot({ path: join(out, `s${i + 1}.png`) }); }
await browser.close(); server.close(); console.log(stages.length);
