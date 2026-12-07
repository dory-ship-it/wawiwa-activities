// EAI M2 L5: the personal path scenario, run by the kit's tools/test-adapt.mjs (npm run test:adapt). Shaped after
// EAI M1 L4 (eai-m1l4-selfstudy-kit/tests/adapt.mjs), with this lesson's checkpoints and screens:
//   CP1 (key c6) entering ch6: the 7 quantitative items (B2, C2 x3, E0 x3): 6-7 right = stretch, 3-5 core, 0-2 support
//   CP2 (key c7) entering ch7: D2 x2, D3, E2: a stretch learner stays with 3-4, a support learner stays with 0-1
//   adaptive screens: G1 G2 G3 (CP1), H2 H3 (CP2); all unscored, so the score is the same on every path
//  A. the level logic in Node: five personas (one per journey) and the thresholds
//  B. the real engine, local mode: each journey walked O1 to END, the variant on each adaptive screen (read from its
//     hint, which differs per level), the two M2L5_PATH interactions (once each, neutral, unscored), nothing on any
//     screen naming a level, no console errors
//  C. the QA switches: ignored without ?debug=1 or ?review=1; review mode sets no level
// Usage: npm run test:adapt   (add --part=A for the Node part only)
import puppeteer from 'puppeteer-core';
import { readFileSync } from 'node:fs';
import { startServer } from '../tools/serve.mjs';
import { chromePath } from '../tools/lib.mjs';
import { CONTENT_PATH, configureSrc } from '../tools/kit.mjs';
import { LEVELS, JOURNEYS, tally, levelAt, journeyOf, variantOf } from '../src/adapt.js';
await configureSrc();

const PART = (process.argv.find((a) => a.startsWith('--part=')) || '').slice(7);
const C = JSON.parse(readFileSync(CONTENT_PATH, 'utf8'));
const S = Object.fromEntries(C.screens.map((s) => [s.id, s]));
const [CP1, CP2] = C.lesson.adapt.checkpoints;
const fails = [];
const ok = (m) => console.log('  ok   ' + m);
const fail = (m) => { fails.push(m); console.log('  FAIL ' + m); };
const expect = (cond, m) => (cond ? ok(m) : fail(m));

// the two checkpoints count different items
const PERSONAS = {
  1: { name: 'strong all through', c6: 7, c7: 4 },
  2: { name: 'strong on numbers, slips on the qualitative side', c6: 6, c7: 2 },
  3: { name: 'in the middle', c6: 4, c7: 4 },
  4: { name: 'unsure, then catches up', c6: 2, c7: 2 },
  5: { name: 'unsure all through', c6: 1, c7: 1 },
};
// the plan of first answers: CP2's items right as many as c7 says, then CP1's other items right until c6 is reached
function planOf({ c6, c7 }) {
  const plan = {};
  CP1.items.forEach((id, i) => { plan[id] = i < c6 ? 'correct' : 'wrong'; });
  CP2.items.forEach((id, i) => { plan[id] = i < c7 ? 'correct' : 'wrong'; });
  return plan;
}
const firstFrom = (res) => (id) => (res[id] ? { result: res[id] } : null);

/* ---------- A. the level logic ---------- */
console.log('\nA. level logic (src/adapt.js) with this lesson\'s checkpoints');
for (const [j, p] of Object.entries(PERSONAS)) {
  const plan = planOf(p);
  const t1 = tally(CP1.items, firstFrom(plan)), t2 = tally(CP2.items, firstFrom(plan));
  const c6 = levelAt(CP1, t1), c7 = levelAt(CP2, t2, c6);
  expect(t1.correct === p.c6 && t2.correct === p.c7 && c6 === JOURNEYS[j][0] && c7 === JOURNEYS[j][1] && journeyOf({ c4: c6, c5: c7 }) === Number(j),
    `persona ${j} (${p.name}: ${t1.correct}/11, then ${t2.correct}/4) = ${c6} > ${c7}`);
}
const at1 = (a, c) => levelAt(CP1, { answered: a, correct: c });
const at2 = (prev, a, c) => levelAt(CP2, { answered: a, correct: c }, prev);
for (const [what, got, want] of [
  ['CP1 7 of 7 = stretch', at1(7, 7), 'stretch'], ['CP1 6 of 7 = stretch', at1(7, 6), 'stretch'], ['CP1 5 of 7 = core', at1(7, 5), 'core'],
  ['CP1 3 of 7 = core', at1(7, 3), 'core'], ['CP1 2 of 7 = support', at1(7, 2), 'support'], ['CP1 3 answered, all right = core (missing data)', at1(3, 3), 'core'],
  ['CP2 stretch, 3 of 4 = stretch', at2('stretch', 4, 3), 'stretch'], ['CP2 stretch, 2 of 4 = core', at2('stretch', 4, 2), 'core'],
  ['CP2 support, 1 of 4 = support', at2('support', 4, 1), 'support'], ['CP2 support, 2 of 4 = core', at2('support', 4, 2), 'core'],
  ['CP2 core stays core', at2('core', 4, 4), 'core']]) expect(got === want, `${what}${got === want ? '' : ` (got ${got})`}`);
const adaptive = C.screens.filter((s) => s.variants);
expect(adaptive.map((s) => s.id).join() === 'G1,G2,G3,H2,H3' && adaptive.every((s) => !(s.tracking || []).some((t) => t.scored)), 'five adaptive screens, none scored');
expect(adaptive.every((s) => new Set(LEVELS.map((lv) => variantOf(s, lv).hint)).size === 3), 'each adaptive screen has its own hint per level');
if (PART === 'A') finish();

/* ---------- B. the five journeys on the real engine ---------- */
const server = await startServer(0);
const BASE = `http://127.0.0.1:${server.address().port}/index.html`;
const browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--no-first-run', '--disable-extensions', '--hide-scrollbars', '--autoplay-policy=no-user-gesture-required'] });
async function open(query) {
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  page.ctx = ctx; page.errors = [];
  page.on('console', (msg) => { if (msg.type() === 'error') page.errors.push(msg.text()); });
  page.on('pageerror', (e) => page.errors.push('pageerror: ' + e.message));
  await page.setViewport({ width: 1280, height: 720 });
  await page.goto(BASE + query, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__l4 && window.__l4.current);
  return page;
}
const go = async (p, id) => { await p.evaluate((x) => window.__l4.go(x), id); await p.waitForFunction((x) => window.__l4.current === x, {}, id); };
const pathEvents = (p) => p.evaluate(() => window.__l4.tracking.events.filter((e) => e.kind === 'answer' && /^M2L5_PATH_/.test(e.trackingId)).map((e) => ({ id: e.trackingId, type: e.type, response: e.response, result: e.result, scored: e.scored })));
const HINTS = Object.fromEntries(adaptive.map((s) => [s.id, Object.fromEntries(LEVELS.map((lv) => [lv, variantOf(s, lv).hint]))]));
const shownLevel = (p, id) => p.evaluate((hints) => { const t = document.querySelector('.w-stage').textContent; return Object.entries(hints).filter(([, h]) => t.includes(h)).map(([lv]) => lv).join('+') || 'none'; }, HINTS[id]);
// no level is ever named (the word "support" alone is content: "support tickets")
const LEAK = /\bjourney\b|M2L5_PATH|data-level|personal path|\b(stretch|support|core) (level|path)\b/i;
const leakOf = (p) => p.evaluate((src) => { const m = new RegExp(src, 'i').exec(document.querySelector('.w-stage').outerHTML); return m ? m[0] : null; }, LEAK.source);
const screenOf = Object.fromEntries(C.screens.flatMap((s) => (s.tracking || []).map((x) => [x.id, s.id])));

console.log('\nB. the five journeys, O1 to END, local mode');
for (const [j, persona] of Object.entries(PERSONAS)) {
  const [l6, l7] = JOURNEYS[j];
  const plan = planOf(persona);
  const p = await open('?reset=1&debug=1');
  const shown = {}, leaks = [];
  for (const id of C.lesson.slice) {
    await go(p, id);
    const leak = await leakOf(p);
    if (leak) leaks.push(`${id}: "${leak}"`);
    if (S[id].variants) shown[id] = await shownLevel(p, id);
    for (const tid of Object.keys(plan).filter((x) => screenOf[x] === id)) await p.evaluate((a, b, c) => window.__l4.answer(a, { trackingId: b, response: 'x', result: c }), id, tid, plan[tid]);
  }
  const ev = await pathEvents(p);
  const state = await p.evaluate(() => window.__l4.state.p);
  const want = Object.fromEntries(adaptive.map((s) => [s.id, s.chapter === CP1.chapter ? l6 : l7]));
  const wrong = Object.entries(want).filter(([id, lv]) => shown[id] !== lv).map(([id, lv]) => `${id} shows ${shown[id]}, want ${lv}`);
  console.log(`  journey ${j} (${persona.name}): ${l6} > ${l7}`);
  expect(!wrong.length, `journey ${j}: ${Object.entries(shown).map(([id, lv]) => id + ' ' + lv).join(', ')}${wrong.length ? ' (' + wrong.join('; ') + ')' : ''}`);
  expect(ev.length === 2 && ev[0].id === 'M2L5_PATH_C6' && ev[0].response === l6 && ev[1].id === 'M2L5_PATH_C7' && ev[1].response === l7 && ev.every((e) => e.type === 'fill-in' && e.result === 'neutral' && !e.scored),
    `journey ${j}: M2L5_PATH_C6 = ${ev[0]?.response}, M2L5_PATH_C7 = ${ev[1]?.response}, once each, neutral, unscored (${ev.length} sent)`);
  expect(state && state.c6 === l6 && state.c7 === l7, `journey ${j}: state.p = ${JSON.stringify(state)}`);
  expect(!leaks.length, `journey ${j}: no screen names a level${leaks.length ? ': ' + leaks.join('; ') : ''}`);
  expect(!p.errors.length, `journey ${j}: no console errors${p.errors.length ? ': ' + p.errors.slice(0, 3).join(' | ') : ''}`);
  await p.ctx.close();
}

/* ---------- C. the QA switches ---------- */
console.log('\nC. QA switches');
{
  let p = await open('?reset=1&level=stretch&screen=G1');
  expect((await shownLevel(p, 'G1')) === 'core', `?level=stretch without debug or review: G1 shows ${await shownLevel(p, 'G1')}`);
  await p.ctx.close();
  p = await open('?reset=1&debug=1&path=4&screen=G2');
  const a = await shownLevel(p, 'G2');
  await go(p, 'H3');
  const b = await shownLevel(p, 'H3');
  expect(a === 'support' && b === 'core', `?debug=1&path=4: G2 ${a}, H3 ${b}`);
  await p.ctx.close();
  p = await open('?review=1&level=stretch&screen=H2');
  const r = await shownLevel(p, 'H2');
  const st = await p.evaluate(() => window.__l4.state.p);
  expect(r === 'stretch' && !st, `?review=1&level=stretch: H2 ${r}; review mode sets no level`);
  await p.ctx.close();
}
await browser.close();
server.close();
finish();

function finish() {
  console.log(fails.length ? `\ntest:adapt FAILED (${fails.length})` : '\ntest:adapt passed');
  process.exit(fails.length ? 1 : 0);
}
