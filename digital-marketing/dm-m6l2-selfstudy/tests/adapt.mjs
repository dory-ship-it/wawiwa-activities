// DM M6 L2: the personal path (npm run test:adapt; tools/test-adapt.mjs). Modelled on EAI M1 L4's.
// A. the level from the seven answers of chapters 3 and 4, for every number right, and with answers missing.
// B. the real engine: for 7, 5, 2 and 0 right, the level each adaptive screen shows, the same one in all three chapters;
//    the path is sent once per checkpoint, neutral; nothing on screen names a level.
// C. each adaptive screen at each level, answered right and answered wrong: the response the LMS gets fits its key.
import puppeteer from 'puppeteer-core';
import { readFileSync } from 'node:fs';
import { startServer } from '../tools/serve.mjs';
import { chromePath } from '../tools/lib.mjs';
import { CONTENT_PATH, configureSrc } from '../tools/kit.mjs';
import { tally, levelAt, variantOf } from '../src/adapt.js';
import { click, sleep, pick, nextRound, deck } from '../tools/state-helpers.mjs';
import { flags, checkBtn, rowPick } from './states.mjs';
await configureSrc();

const C = JSON.parse(readFileSync(CONTENT_PATH, 'utf8'));
const S = Object.fromEntries(C.screens.map((s) => [s.id, s]));
const CPS = C.lesson.adapt.checkpoints, ITEMS = CPS[0].items;
const ADAPT = C.screens.filter((s) => s.variants).map((s) => s.id);
let fails = 0;
const expect = (ok, m) => { if (!ok) fails++; console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${m}`); };
const first = (res) => (id) => (res[id] ? { result: res[id] } : null);
const results = (right, answered = ITEMS.length) => Object.fromEntries(ITEMS.slice(0, answered).map((id, i) => [id, i < right ? 'correct' : 'wrong']));
const levels = (res) => { let prev; return CPS.map((cp) => (prev = levelAt(cp, tally(cp.items, first(res)), prev))); };

console.log('\nA. the level from the seven answers');
for (let n = 0; n <= 7; n++) {
  const got = levels(results(n)), want = n >= 6 ? 'stretch' : n >= 3 ? 'core' : 'support';
  // two right of seven: support in chapter 6, then the engine lets a support learner back to core
  expect(got[0] === want, `${n} of 7 right: ${got.join(' > ')}`);
}
expect(levels(results(4, 4)).every((l) => l === 'core'), 'four answered only: core (not enough to tell)');

const server = await startServer(0);
const BASE = `http://127.0.0.1:${server.address().port}/index.html`;
const browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--no-first-run', '--hide-scrollbars'] });
const openPage = async (q) => {
  const ctx = await browser.createBrowserContext(), page = await ctx.newPage();
  page.errors = []; page.on('pageerror', (e) => page.errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') page.errors.push(m.text()); });
  await page.setViewport({ width: 1280, height: 720 }); await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.goto(BASE + q, { waitUntil: 'load' }); await page.waitForFunction(() => window.__l4?.current);
  return page;
};
const sentKey = { };
const screenOf = Object.fromEntries(C.screens.flatMap((s) => [...(s.tracking || []).map((x) => [x.id, s.id]), ...(s.stops || []).map((x) => [x.tracking.id, s.id])]));
// what tells the levels of a screen apart: text only one level shows
const MARK = {
  E2: { support: 'Like: gym membership', core: 'Not for this campaign', stretch: 'trail running shoes' }, E3: { support: 'Like: baking oven prices', core: 'A buying or price search', stretch: 'oven thermostat' },
  G2: { support: null, core: 'baking workshop Madrid', stretch: 'steak cooking workshop' }, F1: { support: null, core: null, stretch: 'coming back' },
};
const shown = (page, id) => page.evaluate((m) => { const t = document.querySelector('.w-main').textContent; return ['stretch', 'support', 'core'].find((l) => m[l] && t.includes(m[l])) || 'other'; }, MARK[id]);

console.log('\nB. four learners on the real lesson');
const LEAK = /\b(stretch|support|journey)\b|_PATH_|data-level|personal path/i;
await Promise.all([[7, 'stretch'], [5, 'core'], [2, 'support'], [0, 'support']].map(async ([n, want]) => {
  const page = await openPage('?reset=1&debug=1&live=0');
  const res = results(n), leaks = [], seen = {};
  for (const id of C.lesson.slice) {
    await page.evaluate((x) => window.__l4.go(x), id);
    for (const t of ITEMS.filter((x) => screenOf[x] === id)) await page.evaluate((a, b, r) => window.__l4.answer(a, { trackingId: b, response: 'a', result: r }), id, t, res[t]);
    if (ADAPT.includes(id)) seen[id] = await shown(page, id);
    const html = await page.evaluate(() => document.querySelector('.w-stage').outerHTML); const m = LEAK.exec(html); if (m) leaks.push(`${id}: ${m[0]}`);
  }
  const path = await page.evaluate(() => window.__l4.tracking.events.filter((e) => e.kind === 'answer' && /_PATH_/.test(e.trackingId)).map((e) => ({ id: e.trackingId, r: e.response, s: e.scored, q: e.result })));
  expect(seen.E2 === want && seen.E3 === want, `${n} right: chapter 6 shows ${seen.E2}, ${seen.E3}`);
  expect(path.length === 3 && path.every((e) => !e.s && e.q === 'neutral'), `${n} right: the path is sent once a chapter, unscored: ${path.map((e) => e.r).join(' > ')}`);
  expect(path.map((e) => e.r).join() === levels(res).join(), `${n} right: the engine and the rule agree`);
  expect(!leaks.length, `${n} right: no screen names a level ${leaks.join('; ')}`);
  expect(!page.errors.length, `${n} right: no console errors ${page.errors.slice(0, 2).join(' | ')}`);
}));

console.log('\nC. every adaptive screen at every level');
const other = (list, not) => list.find((x) => x !== not);
const RUN = {
  E2: async (pg, x, ok) => { const cols = x.columns.map((c) => c.id); const list = x.cards.map((c) => (ok ? c.column : other(cols, c.column))); await deck(pg, list); await checkBtn(pg); if (!ok) { await deck(pg, list); await checkBtn(pg); } },
  E3: async (pg, x, ok) => { for (const [i, r] of x.rounds.entries()) { if (i) await nextRound(pg); await pick(pg, ok ? r.correct : other(x.options.map((o) => o.id), r.correct)); await sleep(100); } },
  G2: async (pg, x, ok) => { const put = x.cards.map((c) => [c.n, ok ? c.column : other(x.targets.map((t) => t.id), c.column)]); await flags(pg, put); await checkBtn(pg); if (!ok) { await flags(pg, put); await checkBtn(pg); } },
  F1: async (pg, x, ok) => { for (const [i, r] of x.rounds.entries()) { if (i) await nextRound(pg); await rowPick(pg, ok ? r.correct : other(['a', 'b', 'c'], r.correct)); } },
};
await Promise.all(ADAPT.map(async (id) => {
  for (const lv of ['support', 'core', 'stretch']) for (const ok of [true, false]) {
    const page = await openPage(`?review=1&debug=1&level=${lv}&screen=${id}`);
    const x = variantOf(S[id], lv);
    try { await page.keyboard.press('Shift'); await RUN[id](page, x, ok); } catch (e) { expect(false, `${id} ${lv} ${ok ? 'right' : 'wrong'}: ${e.message}`); await page.close(); continue; }
    const ev = await page.evaluate(() => window.__l4.tracking.events.filter((e) => e.kind === 'answer').map((e) => ({ id: e.trackingId, r: e.response, q: e.result, k: e.correctResponse })));
    const good = ev.length === x.tracking.length && ev.every((e, i) => e.k === x.tracking[i].correctResponse && e.q === (ok ? 'correct' : 'wrong') && (e.r === e.k) === ok);
    const free = await page.evaluate(() => document.querySelector('.w-next').dataset.locked !== 'true');
    expect(good && free && !page.errors.length, `${id} ${lv}, answered ${ok ? 'right' : 'wrong'}: ${ev.length} of ${x.tracking.length} sent, Next ${free ? 'open' : 'LOCKED'} ${good ? '' : JSON.stringify(ev)} ${page.errors[0] || ''}`);
    await page.close();
  }
}));
await browser.close(); server.close();
console.log(fails ? `\ntest:adapt FAILED (${fails})` : '\ntest:adapt passed');
process.exit(fails ? 1 : 0);
