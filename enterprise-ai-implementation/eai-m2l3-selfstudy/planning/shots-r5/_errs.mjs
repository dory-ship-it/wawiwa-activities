import puppeteer from 'puppeteer-core';
import { chromePath } from '../../tools/lib.mjs';
import { startServer } from '../../tools/serve.mjs';
const server = await startServer(0);
const browser = await puppeteer.launch({ executablePath: chromePath() });
const page = await browser.newPage(); await page.setViewport({ width: 1280, height: 720 });
const errs = []; page.on('pageerror', (e) => errs.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
const base = `http://127.0.0.1:${server.address().port}/index.html?live=0&screen=`;
for (const id of ['H5', 'I1', 'I2', 'J1', 'J2', 'K1', 'K2', 'K3', 'END']) { await page.goto(base + id + (id === 'H5' ? '&reset=1' : '')); await new Promise((r) => setTimeout(r, 1200)); }
console.log(errs.length ? errs.join('\n') : 'no errors');
await browser.close(); server.close();
