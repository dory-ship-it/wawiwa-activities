// DM M6 L2: the walk (npm run walk; npm run test:scorm = the same path against the mock SCORM 1.2 API).
// Copied from DM M5 L3's. 1. The opening by keyboard only. 2. The whole lesson in one run, first screen to last, every
// scored answer right (so the last three chapters show their stretch level): no screen is jumped to, Next opens on every
// screen, each scored item is sent once, the LMS gets "passed" and 100.
import { SCORM, S, open, arrive, act, goNext, finishRun, expect, fast, fail, events } from '../tools/walk-lib.mjs';
import { STATES, flags, checkBtn, rowPick, nextQ } from './states.mjs';
import { click, sleep, pick, pick2, nextRound, deck, openWorkbook } from '../tools/state-helpers.mjs';
import { variantOf } from '../src/adapt.js';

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
const X = (id) => variantOf(S[id], 'stretch'); // all seven right = stretch
const right = (list) => list.find((o) => o.correct).id;
const film = (id) => async () => {
  for (const [i, stop] of S[id].stops.entries()) {
    await fast(p, () => !document.querySelector('.w-stop-view').hidden, `${id} stop ${i + 1}`);
    await pick(p, right(stop.options), '.w-stop-view'); await sleep(150); await click(p, '[data-action="resume"]');
  }
  await fast(p, () => document.querySelector('.w-next').dataset.locked === 'false', `${id} end`);
};
const rounds = (id, answer) => async () => { for (const [i, r] of X(id).rounds.entries()) { if (i) await nextRound(p); await answer(p, r.correct); await sleep(120); } };
const DO = {
  O3: state('O3', 'answered'), O4: state('O4', 'all open'), A1: state('A1', 'last stage'), A2: state('A2', 'finished'), A3: state('A3', 'all open'),
  B1: state('B1', 'all open'), B2: rounds('B2', pick), V1: film('V1'), V2: film('V2'), V3: film('V3'),
  C1: async () => { for (const [i, q] of S.C1.situations.entries()) { if (i) await nextRound(p); await pick2(p, right(q.options)); } },
  // Play opens Next (unlockOnPlay); while the engine starts, the page may stand still for some seconds in a headless run
  D1: async () => { await click(p, '.m-gs-play'); await p.waitForSelector('.m-gs-frame'); await sleep(400); },
  D2: state('D2', 'guessed'), E4: state('E4', 'tab 6'),
  E2: async () => { await deck(p, X('E2').cards.map((c) => c.column)); await checkBtn(p); }, E3: rounds('E3', pick),
  G2: async () => { await flags(p, X('G2').cards.map((c) => [c.n, c.column])); await checkBtn(p); },
  F1: rounds('F1', rowPick), F2: state('F2', 'all open'),
  F3: async () => { for (const [i, q] of S.F3.situations.entries()) { if (i) await nextQ(p); await pick(p, right(q.options)); await sleep(200); } },
  WB1: () => openWorkbook(p), WB2: () => openWorkbook(p), WB3: () => openWorkbook(p), WB4: () => openWorkbook(p), HS: () => openWorkbook(p),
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
  const free = await p.waitForFunction((s) => { const n = document.querySelector(s); return n && n.dataset.locked !== 'true' && n.getClientRects().length > 0; }, { timeout: id === 'D1' ? 45000 : 6000 }, sel).catch(() => null);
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
