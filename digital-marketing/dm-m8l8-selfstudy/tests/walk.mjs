// DM M8 L8: the walk (npm run walk; npm run test:scorm = the same path against the mock SCORM 1.2 API).
// Copied from DM M8 L1's. 1. The opening by keyboard only. 2. The whole lesson in one run, first screen to last, every
// scored answer right: no screen is jumped to, Next opens on every screen, each scored item is sent once, the LMS gets
// "passed" and 100.
import { SCORM, S, open, arrive, act, goNext, finishRun, expect, fast, fail, events } from '../tools/walk-lib.mjs';
import { STATES } from './states.mjs';
import { click, sleep, pick, pick2, openWorkbook } from '../tools/state-helpers.mjs';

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
const state = (id, name) => { const s = STATES.find((x) => x[0] === id && x[1] === name); if (!s) throw new Error(`no state ${id} ${name}`); return () => s[2](p); };
const right = (list) => list.find((o) => o.correct).id;
const film = (id) => async () => {
  for (const [i, stop] of S[id].stops.entries()) {
    await fast(p, () => !document.querySelector('.w-stop-view').hidden, `${id} stop ${i + 1}`);
    await pick(p, right(stop.options), '.w-stop-view'); await sleep(150); await click(p, '[data-action="resume"]');
  }
  await fast(p, () => document.querySelector('.w-next').dataset.locked === 'false', `${id} end`);
};
const cases = (id, ids, one = pick) => async () => { for (const [i, x] of ids.entries()) { await one(p, x); await sleep(150); if (i < ids.length - 1) { await click(p, '.w-main [data-action^="next"]'); await sleep(250); } } };
const DO = {
  O3: state('O3', 'sent'), V1: film('V1'), A1: state('A1', 'worth 4'), A2: cases('A2', ['b', 'a', 'c'], pick2), A3: state('A3', 'both turned'), B1: state('B1', 'split'), B2: state('B2', 'right'), B3: state('B3', 'screen 5 right'), B4: () => pick(p, 'b'), WB1: () => openWorkbook(p),
  C1: state('C1', 'right'), C2: state('C2', 'software, size'), C3: state('C3', '7 filters'), C4: state('C4', 'found'), WB2: () => openWorkbook(p), C5: state('C5', 'round 5 fix c right'), C6: cases('C6', ['a', 'a', 'b', 'c']), C7: state('C7', 'all'), E0: state('E0', 'all'), F0: state('F0', 'screen 5 right'), D1: state('D1', 'all'), D2: state('D2', 'right'),
  E1: state('E1', 'all'), E2: state('E2', 'all'), E3: state('E3', 'right'), E4: state('E4', 'both runs'), E5: () => pick(p, right(S.E5.options)), WB3: () => openWorkbook(p), V2: film('V2'), F1: state('F1', 'right'),
  F2: async () => { for (const x of ['size', 'fn', 'level']) await click(p, `.l8-bd-tab[data-id="${x}"]`); }, F3: cases('F3', ['a', 'b', 'c']), WB4: () => openWorkbook(p), P1: state('P1', 'main'), HS: () => openWorkbook(p),
};
const slice = await p.evaluate(() => window.__l4.slice);
const total = Object.values(S).flatMap((s) => [...(s.tracking || []), ...(s.stops || []).map((x) => x.tracking)]).filter((t) => t?.scored).length;
let walked = 0;
for (const [i, id] of slice.entries()) {
  const here = await p.evaluate(() => window.__l4.current);
  if (here !== id) { fail(`expected ${id}, the lesson is on ${here}`); break; }
  try { if (DO[id]) await DO[id](); } catch (e) { fail(`${id}: ${e.message}`); break; }
  if (i === slice.length - 1) { walked += 1; break; }
  const sel = id === 'O1' ? '[data-action="start"]' : '.w-next';
  const free = await p.waitForFunction((s) => { const n = document.querySelector(s); return n && n.dataset.locked !== 'true' && n.getClientRects().length > 0; }, { timeout: 8000 }, sel).catch(() => null);
  if (!free) { fail(`${id}: Next did not open`); break; }
  if (id === 'R') console.log('  result: ' + await p.evaluate(() => document.querySelector('.w-main').innerText.replace(/\s+/g, ' ').slice(0, 160)));
  await click(p, sel); walked += 1;
  await p.waitForFunction((x) => window.__l4.current !== x, { timeout: 5000 }, id).catch(() => {});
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
