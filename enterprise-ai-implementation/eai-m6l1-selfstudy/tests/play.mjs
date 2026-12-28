// The special screens played with a real mouse and with the motion on, as a learner does; a coming back; the keyboard.
// Run: node tests/play.mjs [--shots]. Moving moments are kept in planning/shots-build/motion-*.png with --shots.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { chromePath } from '../tools/lib.mjs';
import { startServer } from '../tools/serve.mjs';
const pp = createRequire(import.meta.url)('puppeteer-core'), shots = process.argv.includes('--shots'), dir = 'planning/shots-build'; if (shots) mkdirSync(dir, { recursive: true });
const server = await startServer(0), base = `http://127.0.0.1:${server.address().port}/index.html`, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await (pp.default || pp).launch({ executablePath: chromePath(), headless: true, args: ['--mute-audio'] });
const out = [], bad = [];
const ok = (v, t) => { out.push(`${v ? 'ok  ' : 'FAIL'} ${t}`); if (!v) bad.push(t); };
const open = async (id) => {
  const c = await b.createBrowserContext(), p = await c.newPage(); p.on('pageerror', (e) => ok(false, `${id}: ${e.message}`)); p.on('console', (m) => m.type() === 'error' && ok(false, `${id}: ${m.text().slice(0, 140)}`)); p.on('response', (r) => { if (r.status() >= 400) ok(false, `${id}: ${r.status()} ${r.url()}`); });
  await p.setViewport({ width: 1280, height: 720 }); await p.goto(`${base}?reset=1&live=0&screen=${id}`, { waitUntil: 'networkidle0' }); await p.waitForFunction(() => window.__l4); return p;
};
// a real press in the middle of the button: fails when something lies over it
const press = async (p, sel, timeout = 20000) => {
  const s = `${sel}:not([aria-disabled="true"])`; await p.waitForSelector(s, { visible: true, timeout }); await sleep(450);
  const r = await p.evaluate((q) => { const e = document.querySelector(q), x = e.getBoundingClientRect(), cx = x.left + x.width / 2, cy = x.top + x.height / 2, hit = document.elementFromPoint(cx, cy); return { cx, cy, free: e.contains(hit), what: hit?.className }; }, s);
  if (!r.free) ok(false, `something lies over ${sel}: ${r.what}`); await p.mouse.click(r.cx, r.cy);
};
const d = (x, v) => `[data-do="${x}"]${v == null ? '' : `[data-v="${v}"]`}`, ON = '.u-res [data-do="on"]';
const next = (p) => p.evaluate(() => document.querySelector('.w-next').dataset.locked !== 'true'), text = (p, s) => p.evaluate((x) => document.querySelector(x)?.textContent || '', s);
const shot = async (p, n) => { if (shots) await p.screenshot({ path: `${dir}/motion-${n}.png` }); };
const done = (p) => p.waitForFunction(() => document.querySelector('.w-next').dataset.locked !== 'true', { timeout: 20000 }).then(() => true, () => false);
const again = async (p, id, other, sel, want) => { await p.evaluate((x) => window.__l4.go(x), other); await sleep(300); await p.evaluate((x) => window.__l4.go(x), id); await sleep(900); ok((await text(p, sel)).includes(want) && await next(p), `${id}: coming back shows the finished screen`); };
const locked = async (p, t) => ok(!(await next(p)), t);

const runs = {
  O3: async () => { const p = await open('O3'); await locked(p, 'O3: Next locked on arrival'); await press(p, d('sign')); await sleep(400); await shot(p, 'O3-1'); await press(p, d('mon')); await sleep(1700); await shot(p, 'O3-2'); for (const i of [2, 0]) await press(p, d('ask', i)); await locked(p, 'O3: Next waits for the third question'); await press(p, d('ask', 1)); ok(await done(p), 'O3: done'); await sleep(900); await shot(p, 'O3-3'); await again(p, 'O3', 'O2', '.fm-f', 'signature alone'); },
  A4: async () => {
    const p = await open('A4'), night = async (x, y) => { await press(p, d('lim', x)); await press(p, d('lim', y)); await press(p, d('go')); };
    await press(p, d('lim', 'cap')); await press(p, d('out', 'cap')); ok(!!(await p.$('.ns-s[data-empty]')), 'A4: a limit can be taken out again'); await night('min', 'cap'); await sleep(900); await shot(p, 'A4-1'); await press(p, d('next'));
    await night('min', 'id'); await sleep(1500); await shot(p, 'A4-2'); await sleep(700); await shot(p, 'A4-3'); await press(p, d('again')); ok((await text(p, '.ns-a')).includes('Night 2'), 'A4: the same night again'); await night('cap', 'id'); await press(p, d('next'));
    await night('cap', 'gate'); await sleep(3200); await shot(p, 'A4-4'); await locked(p, 'A4: Next locked before the morning'); await press(p, d('next')); ok(await done(p), 'A4: done'); await sleep(1700); await shot(p, 'A4-5'); await again(p, 'A4', 'O2', '.ns-m', 'all four');
  },
  A4leave: async () => { const p = await open('A4'); await press(p, d('lim', 'cap')); await press(p, d('lim', 'id')); await press(p, d('go')); await sleep(300); await p.evaluate(() => window.__l4.go('O2')); await sleep(2600); await p.evaluate(() => window.__l4.go('A4')); await sleep(500); ok((await text(p, '.ns-d')).includes('Start the night'), 'A4: leaving during the night comes back to the two limits'); },
  B4: async () => { const p = await open('B4'); for (let i = 0; i < 5; i += 1) { await locked(p, `B4: Next locked at panel ${i + 1}`); await press(p, d('next')); if (i === 1) { await sleep(180); await shot(p, 'B4-1'); } } ok(await done(p), 'B4: done'); await again(p, 'B4', 'O2', '.co-g', 'kept running'); },
  B5: async () => { const p = await open('B5'); await press(p, d('end', 0)); await sleep(1200); await shot(p, 'B5-1'); await sleep(1300); await locked(p, 'B5: Next waits for the ending with a path'); await press(p, d('end', 1)); ok(await done(p), 'B5: done'); await sleep(2300); await shot(p, 'B5-2'); await press(p, d('end', 0)); await sleep(500); ok((await text(p, '.co-g')).includes('Now nobody will tell you'), 'B5: the first ending opens again'); await again(p, 'B5', 'O2', '.co-g', 'You banned them'); },
  C3: async () => { const p = await open('C3'); await press(p, ON); await press(p, ON); for (const k of ['log', 'say', 'hist']) { await press(p, ON); await sleep(1400); await shot(p, `C3-${k}`); await locked(p, `C3: Next locked before ${k}`); await press(p, d('ev', k)); await press(p, ON); } await press(p, ON); await sleep(1700); await shot(p, 'C3-around'); await press(p, ON); await press(p, ON); await press(p, ON); ok(await done(p), 'C3: done'); const s = await p.evaluate(() => window.__l4.score()); ok(s.x === 2, `C3: two of three (${s.x})`); await again(p, 'C3', 'O2', '.lb-l', '11:05'); },
  E4: async () => { const p = await open('E4'); await sleep(300); await press(p, d('who', 3)); ok((await text(p, '.fp-a')).includes('Not me'), 'E4: a wrong person says no'); for (const w of [0, 1, 2, 0, 1, 2, 3, 3]) { await press(p, d('who', w)); if (w === 3) { await sleep(700); await shot(p, 'E4-0'); } await locked(p, 'E4: Next locked'); await press(p, d('next')); } ok(await done(p), 'E4: done'); await sleep(900); await shot(p, 'E4-1'); await again(p, 'E4', 'O2', '.fp-c', 'Saturday night'); },
  F1: async () => {
    const p = await open('F1'), say = async (t) => { await sleep(300); await p.click('.cm-r textarea'); await p.keyboard.type(t, { delay: 4 }); await press(p, d('send')); };
    await p.click('.cm-r textarea'); await p.keyboard.type('Reads travel requests and recommends', { delay: 4 }); await press(p, d('can', 1)); await press(p, d('meet')); await say('It saves everyone a lot of time'); await sleep(400); await shot(p, 'F1-1'); await say('It took 11 minutes before and 4 now');
    await press(p, d('next')); await say('No evidence yet'); ok((await text(p, '.cm-q')).includes('honest'), 'F1: "no evidence" is an honest answer'); await press(p, d('next')); await say('I think everyone can'); await say('Someone will see it'); ok((await text(p, '.cm-q')).includes('open point'), 'F1: a second promise is an open point'); await press(p, d('next')); ok(await done(p), 'F1: done'); await sleep(700); await shot(p, 'F1-2'); await again(p, 'F1', 'O2', '.cm-s', '11 minutes');
  },
  F5: async () => { const p = await open('F5'); for (const i of [0, 1, 2]) await press(p, d('ask', i)); ok(await done(p), 'F5: done'); await again(p, 'F5', 'O2', '.fm-f', 'operations manager'); },
  // the whole game with the keyboard alone
  A4keys: async () => { const p = await open('A4'), key = async (sel) => { const s = `${sel}:not([aria-disabled="true"])`; await p.waitForSelector(s, { timeout: 20000 }); await sleep(250); await p.focus(s); await p.keyboard.press('Enter'); }; for (const [x, y] of [['min', 'cap'], ['cap', 'id'], ['min', 'id']]) { for (const s of [d('lim', x), d('lim', y), d('go'), d('next')]) await key(s); } ok(await done(p), 'A4: the keyboard plays it'); },
};
await Promise.all(Object.entries(runs).map(([k, f]) => f().catch((e) => ok(false, `${k}: ${e.message}`))));
console.log(out.join('\n')); console.log(bad.length ? `${bad.length} FAILED` : 'play: all passed'); await b.close(); server.close(); process.exit(bad.length ? 1 : 0);
