// EAI M2 L5: the walk of the whole lesson (npm run walk; npm run test:scorm = the same path against the mock SCORM 1.2
// API). Written 10 Dec 2026 (format from EAI M2 L3's walk): every screen in the slice, arrive (focus on the heading,
// Next locked or open on a presentation screen), then the move that unlocks Next. The path answers every scored
// question right on the first try. The game (C3) is not played: the walk sends the game's end message from inside
// its frame, as the game does when a run reaches the door. Expected score: 10 of 10, passed.
import { SCORM, S, expect, open, act, arrive, goNext, finishRun, fast, band, events } from '../tools/walk-lib.mjs';
import { click, sleep, deck } from '../tools/state-helpers.mjs';

console.log(SCORM ? '\nmain path in an LMS (mock SCORM 1.2 API)' : '\nmain path');
const page = await open('?reset=1&live=0', { lms: SCORM ? {} : null });
const locked = () => page.evaluate(() => document.querySelector('.w-next').dataset.locked === 'true');
const unlockedBy = async (id, what) => {
  await page.waitForFunction(() => document.querySelector('.w-next').dataset.locked === 'false', { timeout: 8000 }).catch(() => {});
  expect(!(await locked()), `${id}: ${what}, Next unlocks`);
};
const present = async (id, wait = 0) => { await arrive(page, id); if (wait) await sleep(wait); await unlockedBy(id, 'presentation'); await goNext(page); };
const setVal = (sel, v) => page.evaluate((s, x) => { const e = document.querySelector(s); e.value = String(x); e.dispatchEvent(new Event('input', { bubbles: true })); }, sel, v);
const setAll = (sel, vals) => page.evaluate((s, v) => document.querySelectorAll(s).forEach((e, i) => { e.value = v[i] ?? 'Within 10% of the model in the first quarter'; e.dispatchEvent(new Event('input', { bubbles: true })); }), sel, vals);
const check = () => click(page, '[data-action="check"]:not([disabled])');

/* Opening */
await arrive(page, 'O1');
await act(page, '[data-action="start"]');
await present('O2', 1800);
await arrive(page, 'O3');
await click(page, '.w-guess[data-id="d"]');
await unlockedBy('O3', 'a guess (not scored)');
await goNext(page);
await present('O4', 1500);
await arrive(page, 'O5');
await page.type('.m-prep-thread input', 'Vendor invoice processing');
await click(page, '[data-action="save"]');
await unlockedBy('O5', 'the opportunity saved');
await goNext(page);

/* The ROI hypothesis */
await present('W2', 1500);
await present('A2', 2200);
await arrive(page, 'B1');
await sleep(400);
for (const p of ['base', 'save', 'inv', 'month']) await click(page, `.m-wish-chip[data-part="${p}"]`);
await unlockedBy('B1', 'the four parts written');
await goNext(page);
await arrive(page, 'A3');
await deck(page, S.A3.cards.map((c) => c.column));
await check();
await unlockedBy('A3', 'the five causes sorted (not scored)');
await goNext(page);
await present('B2a', 1200);
await arrive(page, 'B2k');
for (let i = 0; i < 5; i++) await click(page, '[data-action="nextWeek"]');
await click(page, '.m-kb-tile[data-id="guardrail"]');
await unlockedBy('B2k', 'the guardrail named');
await goNext(page);
await arrive(page, 'B2');
{
  await deck(page, S.B2.cards.map((c) => c.column));
  await check();
  await unlockedBy('B2', 'every KPI on its kind');
  expect((await band(page)).state === 'correct', 'B2: all right at the first Check');
  await goNext(page);
}

/* Do the math */
await present('W3', 1500);
await arrive(page, 'C1');
await fast(page, () => document.querySelector('.w-next').dataset.locked === 'false', 'C1 to its end');
await unlockedBy('C1', 'the film ends');
await goNext(page);
await arrive(page, 'C1b');
for (const t of S.C1b.tasks) { await setVal('#m-be-share', t.share); await sleep(200); await setVal('#m-be-build', t.build); await sleep(500); }
await unlockedBy('C1b', 'both tasks');
await goNext(page);
await arrive(page, 'C2');
for (const [id, last] of [['e', false], ['f', false], ['b', true]]) {
  await click(page, `.m-rt-row[data-id="${id}"]`); await check(); await sleep(400);
  expect((await band(page)).state === 'correct', `C2: row ${id} is right`);
  if (!last) await click(page, '[data-action="nextRound"]');
}
await unlockedBy('C2', 'three rounds');
await goNext(page);
await arrive(page, 'C3');
{
  expect(await locked(), 'C3: Next locked before the game reaches the door');
  await click(page, '.m-gs-play');
  await page.waitForSelector('.m-gs-frame');
  const f = await (await page.$('.m-gs-frame')).contentFrame();
  await f.waitForFunction(() => document.readyState === 'complete', { timeout: 20000 });
  await unlockedBy('C3', 'Play (the game is not scored)');
  await f.evaluate(() => window.parent.postMessage({ type: 'wawiwa-game', game: 'breakeven-run', event: 'end', filled: 4 }, '*'));
  await sleep(300);
  expect((await band(page)).text === S.C3.feedback.done, 'C3: the done line');
  await f.evaluate(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })));
  await sleep(200);
  expect(await page.evaluate(() => document.activeElement?.classList.contains('w-next')), 'C3: Esc leaves the game for Next');
  await goNext(page);
}

/* When value is not dollars */
await present('W4', 1500);
await arrive(page, 'D1');
for (const c of S.D1.cards) { await click(page, `.m-vc-card[data-id="${c.id}"] .m-vc-flip`); await sleep(150); }
await unlockedBy('D1', 'every card turned');
await goNext(page);
await arrive(page, 'D2');
{
  const roles = S.D2.lines.map((l) => l.role);
  for (let i = 0; i < roles.length; i++) { await click(page, `.w-vc-role-btn[data-role="${roles[i]}"]`); await sleep(300); await click(page, '[data-action="nextVoice"]'); }
  await page.waitForSelector('.w-vc-select', { timeout: 6000 }).catch(() => {});
  for (const b of S.D2.pitch.blanks) await page.select(`.w-vc-select[data-blank="${b.id}"]`, b.answer).catch(() => {});
  await check();
  await unlockedBy('D2', 'four voices and the pitch');
  await goNext(page);
}
await present('D2b', 1600);
await arrive(page, 'D3');
for (const s of ['s1', 's3', 's4', 's5']) await click(page, `.w-hl-s[data-id="${s}"]`);
await click(page, '[data-action="check"]');
await unlockedBy('D3', 'the four parts marked');
await goNext(page);

/* Before the room */
await present('W5', 1500);
await arrive(page, 'V2');
await fast(page, () => document.querySelector('.w-next').dataset.locked === 'false', 'V2 to its end');
await unlockedBy('V2', 'the film ends');
await goNext(page);
await arrive(page, 'E1');
for (const id of Object.keys(S.E1.notes)) { await click(page, `.m-pn-part[data-id="${id}"]`); await sleep(200); }
await unlockedBy('E1', 'every assumption opened');
await goNext(page);
await arrive(page, 'E0');
for (let i = 0; i < S.E0.rounds.length; i++) {
  await click(page, `.m-cr-opt[data-id="${S.E0.rounds[i].options.find((o) => o.correct).id}"]`); await check(); await sleep(400);
  if (i < S.E0.rounds.length - 1) await click(page, '[data-action="nextRound"]');
}
await unlockedBy('E0', 'three answers to Sarah');
await goNext(page);
await arrive(page, 'E2');
await sleep(3500);
for (const m of S.E2.map.filter((x) => x.correct)) { await click(page, `.w-map-field[data-target="${m.n}"]`); await sleep(400); }
await check();
await unlockedBy('E2', 'three weak assumptions flagged');
await goNext(page);

/* Your ROI model */
await present('W6', 1500);
await arrive(page, 'G1');
for (const [k, v] of Object.entries({ hours: 3, items: 800, rate: 80, rework: 11 })) await setVal('#m-rb-' + k, v);
await click(page, '[data-action="save"]:not([disabled])');
await unlockedBy('G1', 'the baseline saved');
await goNext(page);
await arrive(page, 'G2');
for (const [k, v] of Object.entries({ after: 0.5, build: 20000, lic: 60000, change: 40000, months: 1 })) await setVal('#m-rb-' + k, v);
await sleep(400);
await click(page, '[data-action="save"]:not([disabled])');
await unlockedBy('G2', 'the payback saved');
await goNext(page);
await arrive(page, 'G3');
await page.evaluate(() => document.querySelectorAll('.m-kt-tile').forEach((t) => t.querySelector('.m-kt-chip').click()));
await click(page, '[data-action="save"]:not([disabled])');
await unlockedBy('G3', 'three KPIs saved');
await goNext(page);

/* Your memo */
await present('W7', 1500);
await arrive(page, 'H2');
await setVal('.m-mp-re', 'Contract renewal reminders');
await page.evaluate(() => document.querySelectorAll('.m-mp-chip')[1].click());
await setAll('.m-mp-line', ['22% turnover a year, $30K per replacement', 'The tool takes the routine renewals off the team', 'Turnover down 4 to 6 points in 18 months']);
await click(page, '[data-action="save"]:not([disabled])');
await unlockedBy('H2', 'the memo started');
await goNext(page);
await arrive(page, 'H3');
await page.evaluate(() => document.querySelectorAll('.w-main textarea, .w-main input[type="text"]').forEach((e, i) => { e.value = ['Legal asked who signs off on the vendor data', 'The 25% buffer and the change budget', 'Add the legal review to the investment'][i] || 'A note on my case'; e.dispatchEvent(new Event('input', { bubbles: true })); }));
await click(page, '[data-action="save"]:not([disabled])');
await unlockedBy('H3', 'the red-team notes saved');
await goNext(page);
await arrive(page, 'F3');
if (await locked()) { await page.evaluate(() => document.querySelector('[data-action="open"], .w-ho-open, a[target="_blank"]')?.click()); }
await unlockedBy('F3', 'the home practice');
await goNext(page);
await present('F4', 1500);
await page.waitForFunction(() => window.__l4.current === 'R1', { timeout: 5000 }).catch(() => {});
{
  const sc = await page.evaluate(() => window.__l4.score());
  if (sc.x !== sc.n) console.log('  answers: ' + JSON.stringify((await events(page)).filter((e) => e.result && e.result !== 'neutral').map((e) => [e.id || e.trackingId, e.result])));
  expect(sc.x === sc.n && sc.n === 10 && sc.raw >= 70, `R1: the score ${sc.x} of ${sc.n} (${sc.raw} of 100), pass mark 70`);
  await goNext(page);
}
await arrive(page, 'END');
{
  const evs = await events(page); console.log('  kinds: ' + [...new Set(evs.map((e) => e.kind))].join(','));
  const fin = evs.filter((e) => e.kind === 'finish');
  expect(fin.length >= 1 && fin[fin.length - 1].status === 'passed', `the lesson finished: ${JSON.stringify(fin[fin.length - 1] || null)}`);
}

await finishRun('M2 L5 walk, the whole lesson');
