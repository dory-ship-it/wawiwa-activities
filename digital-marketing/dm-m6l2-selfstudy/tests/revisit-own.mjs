// DM M6 L2: the three own scored types, really answered wrong, left, and opened again (test-revisit cannot write their picks).
// node tests/revisit-own.mjs [--shots=DIR]
import puppeteer from 'puppeteer-core';
import { mkdirSync } from 'node:fs';
import { chromePath } from '../tools/lib.mjs';
import { startServer } from '../tools/serve.mjs';
import { flags, checkBtn, rowPick, nextQ } from './states.mjs';
import { pick, nextRound, sleep } from '../tools/state-helpers.mjs';
const dir = (process.argv.find((a) => a.startsWith('--shots=')) || '').slice(8);
if (dir) mkdirSync(dir, { recursive: true });
const server = await startServer(0), browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--hide-scrollbars', '--mute-audio'] });
const p = await browser.newPage(); let bad = 0;
const ok = (c, t) => { console.log((c ? '  ok   ' : '  FAIL ') + t); if (!c) bad += 1; };
p.on('pageerror', (e) => ok(false, 'page error: ' + e.message));
await p.setViewport({ width: 1280, height: 720 });
await p.goto(`http://127.0.0.1:${server.address().port}/index.html?reset=1&live=0`, { waitUntil: 'load' });
await p.waitForFunction(() => window.__l4 && document.fonts.status === 'loaded');
const go = async (id) => { await p.evaluate((x) => window.__l4.go(x), id); await p.waitForFunction((x) => window.__l4.current === x, {}, id); await sleep(700); };
const see = () => p.evaluate(() => ({ text: [...document.querySelectorAll('.w-main .w-band')].map((e) => e.innerText).join(' '), wrong: document.querySelectorAll('.w-main :is([data-state="wrong"],[data-result="wrong"],[data-state="shown"])').length, locked: document.querySelector('.w-next').dataset.locked }));
const shot = (n) => dir && p.screenshot({ path: `${dir}/${n}.png` });
const check = async (id, n) => { const v = await see(); ok(v.wrong > 0 && !/^\s*Correct/.test(v.text) && v.locked === 'false', `${id} ${n}: ${v.wrong} wrong mark(s), "${v.text.replace(/\s+/g, ' ').slice(0, 70)}", Next ${v.locked === 'false' ? 'open' : 'locked'}`); await shot(id + '-' + n); };

await go('G2'); await flags(p, [[1, 'vegan'], [2, 'online'], [3, 'near'], [4, 'kids']]); await checkBtn(p); await flags(p, [[1, 'vegan'], [3, 'near']]); await checkBtn(p);
await go('W7'); await go('G2'); await check('G2', 'back');
await go('F1'); await rowPick(p, 'b'); await nextRound(p); await rowPick(p, 'b'); await nextRound(p); await rowPick(p, 'a');
await go('F3'); await go('F1'); await check('F1', 'back-1'); await nextRound(p); await sleep(200); await nextRound(p); await sleep(200); await check('F1', 'back-3');
await go('F3'); await pick(p, 'a'); await nextQ(p); await pick(p, 'b');
await go('CL'); await go('F3'); await check('F3', 'back-1'); await nextQ(p); await sleep(200); await check('F3', 'back-2');
await browser.close(); server.close(); console.log(bad ? 'revisit-own FAILED' : 'revisit-own passed'); process.exit(bad ? 1 : 0);