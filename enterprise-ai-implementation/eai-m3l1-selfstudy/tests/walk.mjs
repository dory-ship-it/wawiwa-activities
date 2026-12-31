// EAI M3 L1: the walk of the lesson (npm run walk; npm run test:scorm = the same path against the mock SCORM 1.2 API).
// Starter written 13 Dec 2026 (format from EAI M2 L5's walk, TST-09): every screen built so far, arrive, then the move
// that unlocks Next. The path answers every scored question right on the first try. Grows with each chapter; the
// score and finish checks come with the knowledge check (stage 7). The game (D3) is not played: Play unlocks Next.
import { SCORM, S, expect, open, act, arrive, goNext, finishRun, band, fast } from '../tools/walk-lib.mjs';
import { click, sleep, pick, deck } from '../tools/state-helpers.mjs';

console.log(SCORM ? '\nmain path in an LMS (mock SCORM 1.2 API)' : '\nmain path');
const page = await open('?reset=1&live=0', { lms: SCORM ? {} : null });
const locked = () => page.evaluate(() => document.querySelector('.w-next').dataset.locked === 'true');
const unlockedBy = async (id, what) => {
  await page.waitForFunction(() => document.querySelector('.w-next').dataset.locked === 'false', { timeout: 8000 }).catch(() => {});
  expect(!(await locked()), `${id}: ${what}, Next unlocks`);
};
const present = async (id, wait = 0) => { await arrive(page, id); if (wait) await sleep(wait); await unlockedBy(id, 'presentation'); await goNext(page); };
const check = () => click(page, '[data-action="check"]:not([disabled])');
const fillCard = async (id, values, what) => {
  await arrive(page, id);
  await sleep(2800);
  await page.evaluate((v) => document.querySelectorAll('.w-oc-input').forEach((el, i) => { el.value = v[i] || 'A few words'; el.dispatchEvent(new Event('input')); }), values);
  await click(page, '[data-action="save"]');
  await unlockedBy(id, what);
  await goNext(page);
};

/* Opening */
await arrive(page, 'O1');
await act(page, '[data-action="start"]');
await present('O2', 1800);
await arrive(page, 'O3');
await sleep(3000);
await click(page, '.m-bl-opt[data-id="b"]');
await unlockedBy('O3', 'a pick (not scored)');
await goNext(page);
await present('O4', 1500);
await arrive(page, 'O5');
await page.type('.w-input[data-store="M3L1_CASE"]', 'HR answers the same questions; an assistant answers from the policies');
await click(page, '[data-action="save"]:not([disabled])');
await unlockedBy('O5', 'the case saved');
await goNext(page);

/* Reachable, not allowed */
await present('W1', 1500);
await arrive(page, 'A1');
await click(page, '.w-guess[data-id="b"]');
await unlockedBy('A1', 'a guess (not scored)');
await goNext(page);
await arrive(page, 'A2');
for (const id of ['leave', 'pension', 'question', 'record', 'log', 'faq']) { await click(page, `.m-torch-file[data-id="${id}"]`); await sleep(150); }
await unlockedBy('A2', 'all six files lit');
await goNext(page);
await arrive(page, 'A3');
for (let n = 1; n <= 3; n++) { await click(page, `.w-tile[data-n="${n}"]`); await sleep(250); }
await unlockedBy('A3', 'the three myths flipped');
await goNext(page);

/* Every arrow */
await present('W2', 1500);
await arrive(page, 'B1');
await sleep(500);
for (const id of S.B1.items.map((i) => i.id)) {
  await click(page, `.w-rg-key[data-item="${id}"]`); await sleep(2200);
  await page.keyboard.press('Escape'); await sleep(400);
}
expect(await locked(), 'B1: Next stays locked until the summary was opened (kit 0.3.8)');
await click(page, '[data-action="revealSummary"]:not([hidden])');
await sleep(600);
await page.evaluate(() => document.querySelector('[data-action="revealDone"]')?.click());
await unlockedBy('B1', 'every arrow, then See them all');
await goNext(page);
await fillCard('B2', ['A question about leave, sometimes with personal details', 'The leave and pension policies', 'An answer drawn from the policy', 'The chat log; unusual cases go to HR'], 'the four arrows on the card');
await arrive(page, 'B3');
for (let n = 1; n <= 6; n++) { await click(page, `.w-tile[data-n="${n}"]`); await sleep(200); }
await unlockedBy('B3', 'all six principles open');
await goNext(page);
await arrive(page, 'B4');
await click(page, '.w-opt[data-id="b"]');
await check();
await unlockedBy('B4', 'the principle picked');
expect((await band(page)).state === 'correct', 'B4: right at the first Check');
await goNext(page);

/* Four levels */
await present('W3', 1500);
await arrive(page, 'D1');
expect(await locked(), 'D1: Next locked before the doors');
for (const id of S.D1.doors.map((d) => d.id)) { await click(page, `.m-door[data-id="${id}"] .m-door-btn`); await sleep(500); }
await unlockedBy('D1', 'all four doors open');
await goNext(page);
await arrive(page, 'D2');
await click(page, '.w-opt[data-id="a"]'); await check();
await click(page, '[data-action="nextSituation"]');
await click(page, '.w-situation-now .w-opt[data-id="b"]'); await check();
await unlockedBy('D2', 'both situations right');
await goNext(page);
await arrive(page, 'D3');
expect(await locked(), 'D3: Next locked before Play');
await click(page, '.m-gs-play');
await page.waitForSelector('.m-gs-frame');
await unlockedBy('D3', 'Play (the game is not scored)');
{ // the game keeps the keyboard; Esc hands it back to the lesson (as a learner is told)
  await sleep(1500);
  const f = (await page.$('.m-gs-frame')).contentFrame && await (await page.$('.m-gs-frame')).contentFrame();
  if (f) await f.evaluate(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))).catch(() => {});
  await sleep(300);
  expect(await page.evaluate(() => document.activeElement?.classList.contains('w-next')), 'D3: Esc leaves the game for Next');
}
await goNext(page);
await present('G1', 1200);
await arrive(page, 'G2');
await page.keyboard.press('Shift'); // any key stops the ghost hand
await sleep(300);
for (const n of [3, 4, 5, 7]) { await click(page, `.w-target[data-target="${n}"]`); await sleep(200); }
await check();
await unlockedBy('G2', 'the four lines flagged');
expect((await band(page)).state === 'correct', 'G2: right at the first Check');
await goNext(page);
await fillCard('D4', ['Leave policy: Internal, never published. Employee questions: Internal with an identifier.'], 'the levels on the card');

/* Rules by region */
await present('W4', 1500);
await arrive(page, 'E1');
await page.keyboard.press('Shift'); await sleep(500);
for (let k = 0; k < 5; k++) {
  await page.evaluate(async () => { const w = (ms) => new Promise((r) => setTimeout(r, ms)); const back = [...document.querySelectorAll('.w-mp-card[data-state="back"]')]; const a = back[0]; const m = back.find((x) => x !== a && x.dataset.item === a.dataset.item); a.click(); await w(250); m.click(); await w(1500); (document.querySelector('.w-mp-dialog [data-action="revealDone"]') || document.querySelector('.w-mp-x'))?.click(); await w(400); });
}
await page.evaluate(() => document.querySelector('[data-action="revealSummary"]:not([hidden])')?.click()); await sleep(600);
await page.evaluate(() => document.querySelector('[data-action="revealDone"]')?.click());
await unlockedBy('E1', 'all five pairs found');
await goNext(page);
await arrive(page, 'E2');
await click(page, '.w-opt[data-id="b"]'); await check();
await unlockedBy('E2', 'the Processor picked');
expect((await band(page)).state === 'correct', 'E2: right at the first Check');
await goNext(page);
await present('E3', 1500);

/* Who approves */
await present('W5', 1500);
await arrive(page, 'F1');
for (const r of S.F1.roles) { await click(page, `.m-am-node[data-id="${r.id}"]`); await sleep(150); }
await unlockedBy('F1', 'all eleven roles opened');
await goNext(page);
await arrive(page, 'F2');
await click(page, '.w-opt[data-id="b"]'); await check();
await unlockedBy('F2', 'not yet: find the data owner');
expect((await band(page)).state === 'correct', 'F2: right at the first Check');
await goNext(page);
await arrive(page, 'F3');
await deck(page, S.F3.cards.map((c) => c.column));
await check();
await unlockedBy('F3', 'every question on its desk');
expect((await band(page)).state === 'correct', 'F3: right at the first Check');
await goNext(page);
await fillCard('F4', ['Leave policy: HR manager. Employee records: HR data owner.', 'InfoSec: is the vendor approved for Internal data?'], 'the approvers on the card');

/* The HR case */
await present('W6', 1500);
await arrive(page, 'G3');
{
  await fast(page, () => !document.querySelector('.w-stop-view').hidden, 'G3 to its first stop');
  await pick(page, 'a', '.w-stop-view');
  expect((await band(page)).state === 'correct', 'G3 stop 1: the right row');
  await click(page, '[data-action="resume"]');
  await fast(page, () => !document.querySelector('.w-stop-view').hidden, 'G3 to its second stop');
  await pick(page, 'a', '.w-stop-view');
  expect((await band(page)).state === 'correct', 'G3 stop 2: the three who join');
  await click(page, '[data-action="resume"]');
  await fast(page, () => document.querySelector('.w-next').dataset.locked === 'false', 'G3 to its end');
  expect(!(await locked()), 'G3: the film ends, Next unlocks');
  await goNext(page);
}
for (const [id, rows] of [['G4', ['c1', 'c2', 'c3', 'c4', 'c5']], ['G4b', ['c6', 'c7', 'c8', 'c9', 'c10']]]) {
  await arrive(page, id);
  for (const r of rows) await click(page, `.w-check-row[data-row="${r}"] .w-toggle[data-choice="${r === 'c5' || r === 'c7' ? 'notYet' : 'yes'}"]`);
  await unlockedBy(id, 'every control answered');
  await goNext(page);
}
await fillCard('G5', ['Human escalation: in place (HR). Logging: open, IT.'], 'the controls on the card');

/* Hand it in */
await present('W7', 1500);
await arrive(page, 'H2');
await sleep(2800);
await page.evaluate(() => { const el = document.querySelector('.w-oc-input'); el.value = 'Is the vendor approved for Internal data? Who reads the logs? How long are answers kept?'; el.dispatchEvent(new Event('input')); });
await click(page, '[data-action="save"]');
await sleep(3600);
await click(page, '[data-action="download"]');
await unlockedBy('H2', 'the card filed and opened');
await goNext(page);
await arrive(page, 'H1');
for (const r of ['m1', 'm2', 'm3']) await click(page, `.w-check-row[data-row="${r}"] .w-toggle[data-choice="yes"]`);
await unlockedBy('H1', 'the three mistakes checked');
await goNext(page);
await present('H3', 600);
await present('H4', 600);
S.CHK.instruction = S.CHK.items[0].stem; // (the knowledge check's heading is the question itself)
  await arrive(page, 'CHK');
for (const [k, it] of S.CHK.items.entries()) { await click(page, `.w-kc-opt[data-id="${it.options.find((o) => o.correct).id}"]`); await click(page, k < S.CHK.items.length - 1 ? '[data-action="nextQuestion"]' : '[data-action="check"]'); await sleep(300); }
await sleep(800);
{
  const sc = await page.evaluate(() => window.__l4.score());
  expect(sc.x === sc.n && sc.n === 12, `R1: the score ${sc.x} of ${sc.n}`);
}
await finishRun('M3 L1 walk, chapters built so far');
