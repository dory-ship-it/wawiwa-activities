// DM M5 L3: the walk (npm run walk; npm run test:scorm = the same path against the mock SCORM 1.2 API).
// 1. Chapter 1 by keyboard only, with the checks every walk makes (the kit's tools/walk-lib.mjs).
// 2. The whole lesson in one run, first screen to last, every scored answer right: no screen is jumped to, Next opens on
//    every screen, each scored item is sent once, the result says all right, the LMS gets "passed" and 100.
//    (Added 24 Dec 2026: walk-wrong jumps over the lesson's own screen types, so nothing had walked the whole path.)
// The end of each screen comes from tests/states.mjs, so a changed screen is changed in one place.
import { SCORM, S, open, arrive, act, goNext, finishRun, expect, fast, fail, events } from '../tools/walk-lib.mjs';
import { STATES } from './states.mjs';
import { click, sleep, pick, pick2, nextRound, deck, tile, revealAll, openWorkbook } from '../tools/state-helpers.mjs';

console.log(SCORM ? '\nmain path in an LMS (mock SCORM 1.2 API)' : '\nmain path, keyboard only');
{
  const page = await open('?reset=1&live=0', { lms: SCORM ? {} : null });
  await arrive(page, 'O1');
  await act(page, '[data-action="start"]');
  await arrive(page, 'O2');
  await goNext(page);
  await arrive(page, 'O3');
  await page.close();
}

console.log('\nthe whole lesson, every scored answer right');
const p = await open('?reset=1&live=0', { lms: {} });
const state = (id, name) => { const s = STATES.find((x) => x[0] === id && x[1] === name); if (!s) throw new Error(`no state ${id} ${name}`); return s[2]; };
const right = (list) => list.find((o) => o.correct).id;
const film = async (id) => {
  for (const [i, stop] of S[id].stops.entries()) {
    await fast(p, () => !document.querySelector('.w-stop-view').hidden, `${id} stop ${i + 1}`);
    await pick(p, right(stop.options), '.w-stop-view'); await sleep(150); await click(p, '[data-action="resume"]');
  }
  await fast(p, () => document.querySelector('.w-next').dataset.locked === 'false', `${id} end`);
};
const DO = {
  O3: state('O3', 'done, no gap'), O4: state('O4', 'all built'), P1: state('P1', 'all three'), A1: state('A1', 'all open'), A2: state('A2', 'all fixed'),
  A4: state('A4', 'review 2 right, done'), B1: state('B1', 'complete'), B2: revealAll,
  B2P: async () => { for (const [i, c] of S.B2P.cards.entries()) { if (i) { await click(p, '.w-band-actions button'); await sleep(200); } await pick(p, c.column); await sleep(150); } },
  B3a: state('B3a', 'all three'), B3: state('B3', 'right'), V1: () => film('V1'), B4: state('B4', 'May 2026'), B5: state('B5', 'right'),
  C1: state('C1', 'guessed'), V2: () => film('V2'),
  C3: async () => { for (const [i, q] of S.C3.situations.entries()) { if (i) await nextRound(p); await pick2(p, right(q.options)); } },
  C4: state('C4', 'all seen'), G1: state('G1', 'the end'), D1: state('D1', 'finished'), D2: state('D2', 'question 4 answered'), D3: state('D3', 'long tail'), D4: state('D4', 'picked'),
  E1a: state('E1a', 'both answered'),
  E1: async () => { await deck(p, S.E1.cards.map((c) => c.column)); await click(p, '[data-action="check"]:not([disabled])'); },
  E2: async () => { for (const t of S.E2.tiles) await tile(p, t.n, [t.options[0].id]); },
  F1: state('F1', 'all turned'), F2: state('F2', 'repaired'), F3: state('F3', 'done, one gap'),
  WB1: openWorkbook, WB2: openWorkbook, WB3: openWorkbook, WB4: openWorkbook, HS: openWorkbook,
};
const slice = await p.evaluate(() => window.__l4.slice);
const total = Object.values(S).flatMap((s) => [...(s.tracking || []), ...(s.stops || []).map((x) => x.tracking)]).filter((t) => t?.scored).length;
let walked = 0;
for (const [i, id] of slice.entries()) {
  const here = await p.evaluate(() => window.__l4.current);
  if (here !== id) { fail(`expected ${id}, the lesson is on ${here}`); break; }
  try { if (DO[id]) await DO[id](p); } catch (e) { fail(`${id}: ${e.message}`); break; }
  if (i === slice.length - 1) { walked += 1; break; }
  const sel = id === 'O1' ? '[data-action="start"]' : '.w-next';
  const free = await p.waitForFunction((s) => { const n = document.querySelector(s); return n && n.dataset.locked !== 'true' && n.getClientRects().length > 0; }, { timeout: 6000 }, sel).catch(() => null);
  if (!free) { fail(`${id}: Next did not open`); break; }
  if (id === 'R') console.log('  result: ' + await p.evaluate(() => document.querySelector('.w-main').innerText.replace(/\s+/g, ' ').slice(0, 160)));
  await click(p, sel); walked += 1;
  await p.waitForFunction((x) => window.__l4.current !== x, { timeout: 4000 }, id).catch(() => {});
}
expect(walked === slice.length, `${walked} of ${slice.length} screens, each opened by the one before`);
const wrong = (await events(p)).filter((e) => e.result === 'wrong').map((e) => e.trackingId || e.id);
expect(!wrong.length, `no right answer was marked wrong (${wrong.join(', ') || 'none'})`);
await sleep(400);
const lms = await p.evaluate(() => {
  const r = window.__scormMock.report();
  return { status: r.data['cmi.core.lesson_status'], score: r.data['cmi.core.score.raw'], errors: r.errors, ids: Object.entries(r.data).filter(([k]) => /^cmi\.interactions\.\d+\.id$/.test(k)).map(([, v]) => v) };
});
expect(lms.status === 'passed' && String(lms.score) === '100', `the LMS has status "${lms.status}" and score ${lms.score}`);
expect(new Set(lms.ids).size === lms.ids.length && lms.ids.length >= total, `${lms.ids.length} items reported, once each (${total} scored)`);
expect(!lms.errors.length, `no SCORM errors ${JSON.stringify(lms.errors).slice(0, 200)}`);
expect(!p.errors.length, `no console errors ${p.errors.slice(0, 3).join(' | ')}`);
await finishRun('walk');
