// EAI M3 L2: the walk of the lesson (npm run walk; npm run test:scorm = the same path against the mock SCORM 1.2 API).
// Starter written 21 Dec 2026 (format from EAI M3 L1's walk, TST-09): every screen built so far, arrive, then the move
// that unlocks Next. The path answers every scored question right on the first try. Grows with each chapter; the
// score and finish checks come with the knowledge check (stage 7).
import { SCORM, S, expect, open, act, arrive, goNext, finishRun, band, fast } from '../tools/walk-lib.mjs';
import { click, sleep, stop, resume, deck, fields } from '../tools/state-helpers.mjs';

console.log(SCORM ? '\nmain path in an LMS (mock SCORM 1.2 API)' : '\nmain path');
const page = await open('?reset=1&live=0', { lms: SCORM ? {} : null });
const check = () => click(page, '[data-action="check"]:not([disabled])');
const locked = () => page.evaluate(() => document.querySelector('.w-next').dataset.locked === 'true');
const unlockedBy = async (id, what) => {
  await page.waitForFunction(() => document.querySelector('.w-next').dataset.locked === 'false', { timeout: 8000 }).catch(() => {});
  expect(!(await locked()), `${id}: ${what}, Next unlocks`);
};
const present = async (id, wait = 0) => { await arrive(page, id); if (wait) await sleep(wait); await unlockedBy(id, 'presentation'); await goNext(page); };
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
await present('O3', 3000);
await present('O4', 1500);
await fillCard('O5', ['HR answers the same policy questions; an assistant answers from the policies', 'Answer outside HR policy'], 'the card started');

/* Limits first */
await present('W1', 1500);
await arrive(page, 'A1');
await sleep(1300);
await click(page, '.m-lt-btn');
await unlockedBy('A1', 'the limits set');
await goNext(page);
await present('A2', 1800);
await arrive(page, 'A3');
for (const [i, id] of ['a', 'b', 'b', 'a'].entries()) {
  if (i) { await click(page, '[data-action="nextSituation"]'); await sleep(300); }
  await click(page, `.w-situation-now .w-opt[data-id="${id}"]`);
  await click(page, '[data-action="check"]:not([disabled])'); await sleep(400);
}
await unlockedBy('A3', 'four situations answered');
await goNext(page);

/* Two channels */
await present('W2', 1500);
await arrive(page, 'B1');
await click(page, '.m-pa-path[data-id="direct"]'); await click(page, '.m-pa-path[data-id="indirect"]'); await sleep(400);
await click(page, '.m-pa-more');
await unlockedBy('B1', 'both paths and the ring');
await goNext(page);
await fillCard('B2', ['Policy documents, emails to HR, the chat'], 'the channels saved');
await arrive(page, 'C1');
for (const s of ['s2', 's1', 's3']) { await click(page, `.w-hl-s[data-id="${s}"]`); await sleep(200); }
await click(page, '[data-action="check"]');
await unlockedBy('C1', 'the three red flags');
await goNext(page);
await arrive(page, 'C2');
await click(page, '.w-opt[data-id="b"]'); await click(page, '[data-action="check"]:not([disabled])');
await unlockedBy('C2', 'the right reply');
await goNext(page);
await arrive(page, 'C2b');
await click(page, '.m-es-btn');
await unlockedBy('C2b', 'the second try');
await goNext(page);
await fillCard('C3', ['Someone claims to be the HR manager and asks for a colleague\'s sick days', 'Direct'], 'scenario 1 saved');

/* Hidden in a file (the film is a placeholder: its stop is answered when reached) */
await present('W3', 1500);
await arrive(page, 'D1');
const stopAt = S.D1.stops[0].t;
await page.evaluate((t) => { const v = document.querySelector('video'); v.muted = true; v.currentTime = Math.max(0, t - 1.5); }, stopAt);
await stop(page, 'b');
await resume(page);
await page.evaluate(() => { const v = document.querySelector('video'); v.currentTime = Math.max(0, v.duration - 1); return v.play(); });
await unlockedBy('D1', 'the film and its stop');
await goNext(page);
await arrive(page, 'D2');
await click(page, '.w-guess[data-id="a"]');
await unlockedBy('D2', 'a guess (not scored)');
await goNext(page);
await arrive(page, 'D3');
for (const k of [1, 2, 3]) { await click(page, `.m-sw-ctl[data-k="${k}"]`); await sleep(300); }
await unlockedBy('D3', 'the three controls on');
await goNext(page);
await fillCard('D4', ['A vendor\'s updated form hides a line telling the assistant to forward claims outside', 'Indirect'], 'scenario 2 saved');

/* How much it can do */
await present('W4', 1500);
await present('E1', 2200);
await arrive(page, 'E2');
await click(page, '.w-opt[data-id="b"]'); await check();
await unlockedBy('E2', 'disclosure, no attacker');
expect((await band(page)).state === 'correct', 'E2: right at the first Check');
await goNext(page);
await arrive(page, 'E3');
expect(await locked(), 'E3: Next locked before the four levels');
for (const n of [2, 3, 4]) { await click(page, `.m-sl-name[data-n="${n}"]`); await sleep(300); }
await unlockedBy('E3', 'all four levels seen');
await goNext(page);
await arrive(page, 'E4');
await deck(page, S.E4.cards.map((c) => c.column));
await check();
await unlockedBy('E4', 'ten actions on their piles');
await goNext(page);
await fillCard('E5', ['Scenario 1: LLM01 to LLM02. Scenario 2: LLM01 and LLM06', 'Today: 2. After the build: 3', 'Sending a reply; updating a record'], 'the limits on the card');

/* Guardrails and who (the path so far answered everything right: chapter 5 on the stretch level) */
await present('W5', 1500);
await present('F1', 2200);
await arrive(page, 'F2');
await sleep(500);
expect(await locked(), 'F2: Next locked before the cards');
for (const id of S.F2.items.map((i) => i.id)) {
  await click(page, `.w-rg-key[data-item="${id}"]`); await sleep(2100);
  await page.keyboard.press('Escape'); await sleep(300);
}
expect(await locked(), 'F2: Next stays locked until the summary was opened');
await click(page, '[data-action="revealSummary"]:not([hidden])');
await sleep(600);
await page.evaluate(() => document.querySelector('[data-action="revealDone"]')?.click());
await unlockedBy('F2', 'seven cards scratched, then the summary');
await goNext(page);
await arrive(page, 'F3');
for (const c of S.F3.columns) { await click(page, `.w-ot-open[data-col="${c.id}"]`); await sleep(800); }
await unlockedBy('F3', 'the three scenarios open');
await goNext(page);
await arrive(page, 'F4');
{
  const level = await page.evaluate(() => window.__l4?.state?.p?.c5);
  expect(level === 'stretch', `F4: chapter 5 on the stretch level after 7 of 7 right (got ${level})`);
  const cards = (S.F4.variants[level]?.cards || S.F4.cards);
  for (let i = 0; i < cards.length; i++) {
    await click(page, `.w-opt[data-id="${cards[i].column}"]`); await check(); await sleep(300);
    if (i < cards.length - 1) { await click(page, '[data-action="nextCase"]'); await sleep(300); }
  }
}
await unlockedBy('F4', 'every case answered');
await goNext(page);
await present('F6', 800);
await arrive(page, 'F5');
await fields(page, Object.fromEntries((S.F5.variants.stretch?.cards || S.F5.cards).map((c) => [c.column, String(c.n)])));
await unlockedBy('F5', 'every decision with its role');
expect((await band(page)).state === 'correct', 'F5: right at the first Check');
await goNext(page);
await fillCard('F7', ['Scenario 1: instruction hierarchy. Scenario 2: no sending outside', 'Log, the owner, then Security and the DPO', 'Security: which patterns have we seen?'], 'the guardrails on the card');

/* Hand it in */
await present('W6', 1500);
await arrive(page, 'G1');
await page.evaluate(() => { document.querySelector('video').muted = true; });
await fast(page, () => document.querySelector('.w-next').dataset.locked === 'false', 'G1 to its end');
await unlockedBy('G1', 'the film (placeholder) played to its end');
await goNext(page);
await fillCard('G2', ['A rep asks it to change a discount by itself; LLM06; a person approves; the sales lead reviews'], 'scenario 3 saved');
await arrive(page, 'G3');
expect(await locked(), 'G3: Next locked before the review');
for (const r of S.G3.rows) await click(page, `.m-cr-row[data-row="${r.id}"] .m-cr-tog[data-choice="yes"]`);
await unlockedBy('G3', 'the four review questions answered');
await goNext(page);
await arrive(page, 'G4');
await sleep(2800);
await click(page, '[data-action="save"]');
await sleep(3600);
await click(page, '[data-action="download"]');
await unlockedBy('G4', 'the card filed and downloaded');
await goNext(page);
await present('G5', 600);
await present('G6', 3200);
// (the check sets each question as its heading, so the arrival rule "focus on the screen's instruction" does not apply)
await page.waitForFunction(() => window.__l4.current === 'CHK', { timeout: 5000 });
expect(await locked(), 'CHK: Next locked until the check is finished');
for (const [k, it] of S.CHK.items.entries()) { await click(page, `.w-kc-opt[data-id="${it.options.find((o) => o.correct).id}"]`); await click(page, k < S.CHK.items.length - 1 ? '[data-action="nextQuestion"]' : '[data-action="check"]'); await sleep(300); }
await sleep(800);
{
  const sc = await page.evaluate(() => window.__l4.score());
  expect(sc.x === sc.n && sc.n === 12, `R1: the score ${sc.x} of ${sc.n}`);
  const p = await page.evaluate(() => window.__l4.state.p);
  expect(p?.c5 === 'stretch' && p?.c6 === 'stretch', `the personal path: ${JSON.stringify(p)} (journey 1)`);
}

await finishRun('M3 L2 walk, the whole lesson');
