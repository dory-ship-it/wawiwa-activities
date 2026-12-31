// The four special screens played with a real mouse and with the motion on, as a learner does; a coming back; the keyboard.
// Run: node tests/play.mjs [--shots]. The game's moving moments are kept in planning/shots-build/motion-*.png with --shots.
import { createRequire } from 'node:module';
import { chromePath } from '../tools/lib.mjs';
import { startServer } from '../tools/serve.mjs';
const pp = createRequire(import.meta.url)('puppeteer-core'), shots = process.argv.includes('--shots');
const server = await startServer(0), base = `http://127.0.0.1:${server.address().port}/index.html`, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await (pp.default || pp).launch({ executablePath: chromePath(), headless: true, args: ['--mute-audio'] });
const out = [], bad = [];
const ok = (v, t) => { out.push(`${v ? 'ok  ' : 'FAIL'} ${t}`); if (!v) bad.push(t); };
const open = async (id) => {
  const c = await b.createBrowserContext(), p = await c.newPage(); p.on('pageerror', (e) => ok(false, `${id}: ${e.message}`)); p.on('console', (m) => m.type() === 'error' && ok(false, `${id}: ${m.text().slice(0, 140)}`));
  await p.setViewport({ width: 1280, height: 720 }); await p.goto(`${base}?reset=1&live=0&screen=${id}`, { waitUntil: 'networkidle0' }); await p.waitForFunction(() => window.__l4); return p;
};
// a real press in the middle of the button: fails when something lies over it
const press = async (p, sel, timeout = 20000) => {
  const s = `${sel}:not([aria-disabled="true"])`; await p.waitForSelector(s, { visible: true, timeout }); await sleep(350);
  const r = await p.evaluate((q) => { const e = document.querySelector(q), x = e.getBoundingClientRect(), cx = x.left + x.width / 2, cy = x.top + x.height / 2, hit = document.elementFromPoint(cx, cy); return { cx, cy, free: e.contains(hit), what: hit?.className }; }, s);
  if (!r.free) ok(false, `something lies over ${sel}: ${r.what}`); await p.mouse.click(r.cx, r.cy);
};
const next = (p) => p.evaluate(() => document.querySelector('.w-next').dataset.locked !== 'true'), text = (p, s) => p.evaluate((x) => document.querySelector(x)?.textContent || '', s);
const shot = async (p, n) => { if (shots) await p.screenshot({ path: `planning/shots-build/motion-${n}.png` }); };
const done = (p) => p.waitForFunction(() => document.querySelector('.w-next').dataset.locked !== 'true', { timeout: 20000 }).then(() => true, () => false);
const again = async (p, id, other, sel, want) => { await p.evaluate((x) => window.__l4.go(x), other); await sleep(300); await p.evaluate((x) => window.__l4.go(x), id); await sleep(700); ok((await text(p, sel)).includes(want) && await next(p), `${id}: coming back shows the finished screen`); };
const ON = '.u-res [data-do="on"]';

const runs = {
  O3: async () => { const p = await open('O3'); ok(!(await next(p)), 'O3: Next locked on arrival'); await press(p, ON); await sleep(900); await shot(p, 'O3-1'); await sleep(2600); await shot(p, 'O3-2'); ok(await done(p), 'O3: done'); await again(p, 'O3', 'O2', '.tb-c', 'need an owner'); },
  C1: async () => { const p = await open('C1'); for (let i = 0; i < 3; i += 1) await press(p, '[data-do="next"]'); ok(!(await next(p)), 'C1: Next waits for the guess'); await press(p, '[data-do="guess"][data-v="0"]'); ok(await done(p), 'C1: done'); await again(p, 'C1', 'O2', '.co-m', 'You guessed Luna'); },
  // the hand plays only where the move is not obvious (30 Dec 2026)
  A2: async () => { const p = await open('A2'); await p.waitForSelector('.w-ghost', { timeout: 6000 }); await sleep(620); await shot(p, 'hand-1'); await p.waitForFunction(() => !document.querySelector('.w-ghost'), { timeout: 8000 }); await sleep(200); await shot(p, 'hand-2'); ok(!(await next(p)), 'A2: the hand shows the move and goes, nothing opened'); await press(p, '.w-showme'); await p.waitForSelector('.w-ghost', { timeout: 3000 }); ok(true, 'A2: Show me how plays it again'); },
  E4: async () => { const p = await open('E4'); await sleep(1500); ok(!(await p.$('.w-ghost, .w-showme')), 'E4: one named button, no hand'); for (let i = 0; i < 4; i += 1) { ok(!(await next(p)), `E4: Next locked at step ${i}`); await press(p, ON); await sleep(500); } ok(await done(p), 'E4: done'); ok(!(await p.$('.w-showme')), 'E4: no Show me how at the end'); await again(p, 'E4', 'O2', '.le-o', 'Simplest'); },
  D1: async () => {
    const p = await open('D1'); for (const s of ['Save', 'Draft', 'Approval']) await press(p, `[data-v="${s}"]`); await press(p, ON); await p.waitForSelector('.u-res[data-k="again"]'); ok((await text(p, '.u-res')).includes('no draft to save'), 'D1: a wrong order stops and says why'); await press(p, ON);
    for (const s of ['Draft', 'Approval', 'Save']) await press(p, `[data-v="${s}"]`); await press(p, ON); await sleep(800); await shot(p, 'D1-1'); await p.waitForSelector('.u-res[data-k="yes"]', { timeout: 20000 }); await press(p, ON); await sleep(1500);
    await p.waitForSelector('.u-res[data-k="yes"] button', { timeout: 20000 }); await press(p, ON); await press(p, ON); await p.waitForSelector('.u-res[data-k="yes"]', { timeout: 20000 }); await press(p, ON);
    await press(p, '[data-v="parental"]'); await press(p, '[data-v="balance"]'); await sleep(900); await shot(p, 'D1-2'); await press(p, ON); await press(p, '[data-v="balance"]'); await press(p, ON); await press(p, '[data-v="rep"]'); await sleep(2200); await shot(p, 'D1-3');
    ok(!(await next(p)), 'D1: Next locked before the agent'); await press(p, '.u-res [data-do="alt"]'); await sleep(1600); await press(p, ON); await sleep(4200); await shot(p, 'D1-4'); await sleep(3500); await shot(p, 'D1-5'); ok(await done(p), 'D1: done'); await again(p, 'D1', 'O2', '.pg-c', 'This justifies an agent');
  },
  // leaving in the middle keeps the place; the whole game with the keyboard alone
  D1keys: async () => {
    const p = await open('D1'); const key = async (sel) => { await p.waitForSelector(`${sel}:not([aria-disabled="true"])`, { timeout: 20000 }); await sleep(250); await p.focus(`${sel}:not([aria-disabled="true"])`); await p.keyboard.press('Enter'); };
    for (const s of ['Draft', 'Approval', 'Save']) await key(`[data-v="${s}"]`); await key(ON); await p.waitForSelector('.u-res[data-k="yes"]', { timeout: 20000 });
    await p.evaluate(() => window.__l4.go('O2')); await sleep(300); await p.evaluate(() => window.__l4.go('D1')); await sleep(500); ok((await text(p, '.u-res')).includes('Two more'), 'D1: leaving in the middle keeps the place'); await key(ON); ok(true, 'D1: the keyboard plays it');
  },
};
await Promise.all(Object.entries(runs).map(([k, f]) => f().catch((e) => ok(false, `${k}: ${e.message}`))));
await b.close(); server.close(); console.log(out.join('\n')); console.log(bad.length ? `${bad.length} FAILED` : 'all passed'); process.exit(bad.length ? 1 : 0);
