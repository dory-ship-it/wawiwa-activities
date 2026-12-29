// Plays the six new screens as a learner, with a real mouse: node tests/new-screens.mjs [C2 …]. Fails on a console error, on a
// press that lands on something else (covered button), on Next open too early or still locked at the end.
import puppeteer from 'puppeteer-core';
import { chromePath } from '../tools/lib.mjs';
import { startServer } from '../tools/serve.mjs';
import { sleep } from '../tools/state-helpers.mjs';
import { OUT, FIX, WAY, TRAP, TAGWAY, TAGTRAP } from './states.mjs';

const server = await startServer(0), base = `http://127.0.0.1:${server.address().port}/index.html`;
const browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--no-first-run', '--mute-audio'] });
const only = process.argv.slice(2), bad = [];
const nextOpen = (p) => p.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === 'Next'); return !!b && !b.disabled && b.getAttribute('aria-disabled') !== 'true'; });
const lead = (p) => p.evaluate(() => [document.querySelector('.w-main h1')?.textContent, document.querySelector('.w-main .w-head-action')?.textContent].join(' | '));
const plays = {
  C2: [async (t) => { await t('[data-move="software"]'); await t('[data-move="size"]'); }],
  C5: [async (t) => { for (const k of OUT.keys()) { await t(`.l8-sl-p[data-i="${(OUT[k] + 1) % 4}"]`); await t(`.l8-sl-p[data-i="${OUT[k]}"]`); await t(`[data-fix="${'abc'.split('').find((x) => x !== FIX[k])}"]`); await t(`[data-fix="${FIX[k]}"]`); if (k < 4) await t('[data-action="nextRound"]'); } }],
  D1: [async (t) => { for (let i = 1; i <= 11; i++) await t(`.l8-pf-item:nth-child(${i})`); }],
  B2: [async (t) => { for (let n = 1; n <= 7; n++) await t(`.l8-ob-item[data-n="${n}"]`); await t('[data-action="ask"]'); await t('.l8-ob-item[data-n="2"]'); await t('[data-action="check"]'); }],
  B4: [async (t, p) => { for (const [x, n] of [['a', 40], ['c', 60], ['b', 2]]) { await t(`.w-opt[data-id="${x}"]`); const got = await p.evaluate(() => document.querySelectorAll('.w-dfig-p[data-reach="true"]').length); if (got !== n) bad.push(`B4: ${x} lights ${got}`); } await t('[data-action="check"]'); }],
  E3: [async (t) => { for (const v of ['pushy', 'good', 'good', 'pushy']) await t(`.l8-tf-chip[data-v="${v}"]`); await t('[data-action="check"]'); },
    async (t) => { for (let i = 0; i < 4; i++) await t('.l8-tf-chip[data-v="good"]'); await t('[data-action="check"]'); await t('.l8-tf-chip[data-v="pushy"]'); await t('.l8-tf-chip[data-v="good"]'); await t('[data-action="check"]'); }],
  E5: [async (t) => { await t('.w-opt[data-id="c"]'); await t('[data-action="check"]'); }, async (t) => { await t('.w-opt[data-id="a"]'); await t('[data-action="check"]'); }],
  O3: [async (t) => { await t('[data-action="fill"]'); await t('[data-action="send"]'); }],
  A1: [async (t, p) => { await t('.l8-range'); await p.keyboard.press('Home'); for (let i = 0; i < 4; i++) { await p.keyboard.press('ArrowRight'); await sleep(150); } }],
  A3: [async (t) => { await t('.l8-tp-card:nth-child(1) .l8-btn'); await t('.l8-tp-card:nth-child(2) .l8-btn'); }],
  B1: [async (t) => { await t('[data-action="add"]'); }],
  B3: [async (t) => { for (const [k, w] of WAY.entries()) { await t(`.l8-cw-spot[data-id="${TRAP[k]}"]`); await t(`.l8-cw-spot[data-id="${w}"]`); if (k < 4) await t('[data-action="nextStep"]'); } }],
  F0: [async (t) => { for (const [k, w] of TAGWAY.entries()) { await t(`.l8-cw-spot[data-id="${TAGTRAP[k]}"]`); await t(`.l8-cw-spot[data-id="${w}"]`); if (k < 4) await t('[data-action="nextStep"]'); } }],
  E0: [async (t) => { for (const x of ['total', 'dates', 'views']) await t(`.l8-bp-opt[data-id="${x}"]`); }],
  C7: [async (t) => { for (let n = 1; n <= 7; n++) await t(`[data-got="${n % 3 ? 'yes' : 'fix'}"]`); }],
  C3: [async (t) => { for (let i = 1; i <= 7; i++) await t(`.l8-ff-chip:nth-child(${i})`); }],
  C4: [async (t) => { await t('.l8-gc-card[data-id="list"]'); await t('.l8-gc-card[data-id="look"]'); }],
  E1: [async (t) => { for (const x of ['cap', 'man']) await t(`.l8-bs-tab[data-id="${x}"]`); }],
  E2: [async (t) => { for (const x of ['intro', 'creative', 'headline', 'description', 'cta']) await t(`.l8-ap-part[data-id="${x}"]`); }],
  E4: [async (t) => { await t('.l8-os-sw[data-id="button"]'); await t('[data-action="run"]'); await t('.l8-os-sw[data-id="headline"]'); await t('[data-action="run"]'); }],
  D2: [async (t) => { for (const [n, v] of [[1, 'event'], [2, 'follower'], [3, 'message'], [4, 'document']]) await t(`.l8-fo-row[data-n="${n}"] [data-v="${v}"]`); await t('[data-action="check"]'); await t('.l8-fo-row[data-n="2"] [data-v="document"]'); await t('.l8-fo-row[data-n="4"] [data-v="follower"]'); await t('[data-action="check"]'); }, async (t) => { for (const [n, v] of [[1, 'event'], [2, 'document'], [3, 'message'], [4, 'follower']]) await t(`.l8-fo-row[data-n="${n}"] [data-v="${v}"]`); await t('[data-action="check"]'); }],
  F1: [async (t) => { for (const [n, v] of [[1, 'b'], [2, 'a'], [3, 'c'], [4, 'b']]) await t(`.l8-fo-row[data-n="${n}"] [data-v="${v}"]`); await t('[data-action="check"]'); },
    async (t) => { for (const n of [1, 2, 3, 4]) await t(`.l8-fo-row[data-n="${n}"] [data-v="a"]`); await t('[data-action="check"]'); for (const n of [1, 3, 4]) await t(`.l8-fo-row[data-n="${n}"] [data-v="c"]`); await t('[data-action="check"]'); }],
  F2: [async (t) => { await t('.l8-bd-tab[data-id="size"]'); await t('.l8-bd-tab[data-id="fn"]'); await t('.l8-bd-tab[data-id="level"]'); }],
};
await Promise.all(Object.entries(plays).filter(([id]) => !only.length || only.includes(id)).flatMap(([id, ways]) => ways.map(async (play, w) => {
  const ctx = await browser.createBrowserContext(), p = await ctx.newPage(), name = `${id}.${w + 1}`;
  p.on('pageerror', (e) => bad.push(`${name}: ${e.message} ${(e.stack || '').split('\n')[1] || ''}`));
  p.on('console', (m) => { if (m.type() === 'error') bad.push(`${name}: console ${m.text()}`); });
  await p.setViewport({ width: 1280, height: 720 });
  await p.goto(`${base}?reset=1&screen=${id}`, { waitUntil: 'load' }); await sleep(1500);
  if (await nextOpen(p)) bad.push(`${name}: Next is open on arrival`);
  const press = async (sel) => {
    const at = await p.evaluate((s) => { const e = document.querySelector(s); if (!e) return 'not there'; if (e.disabled) return 'disabled'; const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, top = document.elementFromPoint(x, y); return e.contains(top) ? [x, y] : 'covered by ' + (top?.className || top?.tagName); }, sel);
    if (typeof at === 'string') { bad.push(`${name}: ${sel} ${at}`); return; }
    await p.mouse.click(...at); await sleep(700);
  };
  await play(press, p); await sleep(700);
  if (!(await nextOpen(p))) bad.push(`${name}: Next is still locked at the end`);
  console.log(name, 'ends with:', await lead(p));
})));
await browser.close(); server.close();
console.log(bad.length ? 'FAILED\n' + bad.join('\n') : 'all played, no error');
process.exit(bad.length ? 1 : 0);
