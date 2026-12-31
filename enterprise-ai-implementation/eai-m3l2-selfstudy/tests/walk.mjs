// EAI M3 L2: the walk of the lesson (npm run walk; npm run test:scorm = the same path against the mock SCORM 1.2 API).
// Starter written 21 Dec 2026 (format from EAI M3 L1's walk, TST-09): every screen built so far, arrive, then the move
// that unlocks Next. The path answers every scored question right on the first try. Grows with each chapter; the
// score and finish checks come with the knowledge check (stage 7).
import { SCORM, S, expect, open, act, arrive, goNext, finishRun, band, fast } from '../tools/walk-lib.mjs';
import { click, sleep, stop, resume, deck } from '../tools/state-helpers.mjs';

console.log(SCORM ? '\nmain path in an LMS (mock SCORM 1.2 API)' : '\nmain path');
const page = await open('?reset=1&live=0', { lms: SCORM ? {} : null });
const check = () => click(page, '[data-action="check"]:not([disabled])');
const locked = () => page.evaluate(() => document.querySelector('.w-next').dataset.locked === 'true');
const unlockedBy = async (id, what) => {
  await page.waitForFunction(() => document.querySelector('.w-next').dataset.locked === 'false', { timeout: 8000 }).catch(() => {});
  expect(!(await locked()), `${id}: ${what}, Next unlocks`);
};
const present = async (id, wait = 0) => { await arrive(page, id); if (wait) await sleep(wait); await unlockedBy(id, 'presentation'); await goNext(page); };
// a step of the scenario table: every lit cell filled (a select takes its first answer), saved, and kept in the store
const fillTable = async (id, what) => {
  await arrive(page, id);
  expect(await locked(), `${id}: Next locked before the cells are saved`);
  await sleep(300);
  if (S[id].say) { // C3, D4: the sentence is written in the chat (or in the file) first, and lands in its cell
    const words = `What they write, ${id}`;
    expect(await page.evaluate(() => document.querySelector('[data-action="sayIt"]').disabled && !document.querySelector('.m-st-sheet').getClientRects().length), `${id}: an empty message cannot be sent, the table waits`);
    await page.focus('.m-sy-in'); await page.keyboard.type(words); await page.keyboard.press('Enter');
    await page.waitForFunction(() => !document.querySelector('.m-st').dataset.phase, { timeout: 5000 });
    const at = await page.evaluate((c) => ({ v: document.querySelector(`.m-st-in[data-cell="${c}"]`).value, focus: document.activeElement.tagName }), S[id].say.cell);
    expect(at.v === words && at.focus === 'SELECT', `${id}: the sentence is in its cell, the focus on the risk type`);
  }
  const cells = await page.evaluate(() => [...document.querySelectorAll('.m-st-in')].map((el) => { el.value = el.tagName === 'SELECT' ? el.options[1].value : 'A few words of ' + el.dataset.cell; el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input')); return el.dataset.cell; }));
  expect(cells.length === S[id].fill.length, `${id}: ${cells.length} cells to fill`);
  await click(page, '[data-action="save"]:not([disabled])');
  await unlockedBy(id, what);
  await goNext(page);
};

/* Opening */
await arrive(page, 'O1');
await act(page, '[data-action="start"]');
await present('O2', 1800);
await arrive(page, 'O3');
expect(await locked(), 'O3: Next locked before the folder is open');
await sleep(900); await click(page, '.m-fo-front');
await unlockedBy('O3', 'the folder opened');
await goNext(page);
await arrive(page, 'O4');
await page.evaluate(() => { document.querySelector('video').muted = true; });
await fast(page, () => document.querySelector('.w-next').dataset.locked === 'false', 'O4 to its end');
await unlockedBy('O4', 'the recap film');
await goNext(page);
await fillTable('O5', 'the table started');

/* Limits first */
await present('W1', 1500);
await arrive(page, 'A1');
expect(await locked(), 'A1: Next locked before the letter is read');
for (const c of ['do', 'read', 'do']) { await sleep(600); await click(page, '.m-as-' + c); }
await sleep(900);
expect(await locked(), 'A1: Next locked before the limit is set');
await click(page, '.m-sc-main:not([hidden])');
await unlockedBy('A1', 'the letter, then the limit');
await goNext(page);
await arrive(page, 'A2');
await click(page, '.m-tc-name[data-side="0"]'); await sleep(500);
expect(await locked(), 'A2: Next locked after one side');
await page.focus('.m-tc-line'); for (const k of ['ArrowLeft', 'ArrowLeft']) { await page.keyboard.press(k); await sleep(400); }
await unlockedBy('A2', 'both sides seen (the second with the arrow keys)');
await goNext(page);
await arrive(page, 'A3');
for (const [i, id] of ['a', 'b', 'b', 'a'].entries()) {
  if (i) { await click(page, '[data-action="nextSituation"]'); await sleep(300); }
  await click(page, `.m-si-stamp[data-id="${id}"]`);
  await click(page, '[data-action="check"]:not([disabled])'); await sleep(400);
}
await unlockedBy('A3', 'four situations answered');
await goNext(page);

/* Two channels */
await present('W2', 1500);
await arrive(page, 'B1');
for (const d of ['front', 'service']) { await click(page, `.m-dr-door[data-id="${d}"]`); await sleep(500); }
expect(await locked(), 'B1: Next locked before the channels');
await click(page, '.m-dr-more');
await unlockedBy('B1', 'both doors and what comes in');
await goNext(page);
await fillTable('B2', 'the channels saved');
await arrive(page, 'C1');
for (const s of ['s2', 's1', 's3']) { await click(page, `.w-hl-s[data-id="${s}"]`); await sleep(200); }
await click(page, '[data-action="check"]');
await unlockedBy('C1', 'the three red flags');
await goNext(page);
await arrive(page, 'C2');
await click(page, '.m-lc-draft[data-id="b"]'); await click(page, '[data-action="check"]:not([disabled])');
await unlockedBy('C2', 'the right reply');
await goNext(page);
await arrive(page, 'C2b');
await click(page, '.m-mo-btn');
await unlockedBy('C2b', 'the second try');
await goNext(page);
await fillTable('C3', 'scenario 1 saved');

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
await click(page, '.m-vh-ver[data-id="a"]'); await sleep(400);
expect(await locked(), 'D2: Next locked before all the versions');
for (const id of ['b', 'c']) { await click(page, `.m-vh-ver[data-id="${id}"]`); await sleep(400); }
await unlockedBy('D2', 'the three versions (not scored)');
await goNext(page);
await arrive(page, 'D3');
for (const k of [1, 2, 3]) { await click(page, `.m-sw-ctl[data-k="${k}"]`); await sleep(300); }
await unlockedBy('D3', 'the three controls on');
await goNext(page);
await fillTable('D4', 'scenario 2 saved');

/* How much it can do */
await present('W4', 1500);
await arrive(page, 'E1');
await click(page, '.m-ni-name[data-id="LLM03"]'); await sleep(300);
expect(await locked(), 'E1: a wrong name keeps the card open');
for (const m of S.E1.moments) { await click(page, `.m-ni-name[data-id="${m.answer}"]`); await sleep(900); }
await unlockedBy('E1', 'the three names');
await goNext(page);
await arrive(page, 'E2');
await click(page, '.w-opt[data-id="b"]'); await check();
await unlockedBy('E2', 'disclosure, no attacker');
expect((await band(page)).state === 'correct', 'E2: right at the first Check');
await goNext(page);
await arrive(page, 'E3');
expect(await locked(), 'E3: Next locked before the four keys');
await click(page, '.m-kr-hook[data-n="3"]'); await sleep(200);
expect(await page.evaluate(() => document.querySelector('.m-kr-win').dataset.lv === '0'), 'E3: the keys come in order');
for (const n of [1, 2, 3, 4]) { await click(page, `.m-kr-hook[data-n="${n}"]`); await sleep(300); }
await unlockedBy('E3', 'all four keys given');
await goNext(page);
await arrive(page, 'E4');
await deck(page, S.E4.cards.map((c) => c.column));
await check();
await unlockedBy('E4', 'ten actions on their piles');
await goNext(page);
await fillTable('E5', 'the limits in the table');

/* Guardrails and who (the path so far answered everything right: chapter 5 on the stretch level) */
await present('W5', 1500);
await arrive(page, 'F1');
expect(await locked(), 'F1: Next locked before a try to sign');
await click(page, '.m-sf-row[data-id="live"] .m-sf-line');
await unlockedBy('F1', 'one line signed, the form on hold');
await goNext(page);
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
await arrive(page, 'F4');
{
  const level = await page.evaluate(() => window.__l4?.state?.p?.c5);
  expect(level === 'stretch', `F4: chapter 5 on the stretch level after 7 of 7 right (got ${level})`);
  const cards = (S.F4.variants[level]?.cards || S.F4.cards);
  const rounds = [...S.F4.hr.cases.map((c) => c.gate), ...cards.map((c) => c.column)];
  for (const [i, g] of rounds.entries()) {
    if (i === 1) { await click(page, '.m-gt-gate[data-id="out"]'); await page.waitForSelector('.m-gt-fb[data-state="wrong"]', { timeout: 6000 }); }
    await click(page, `.m-gt-gate[data-id="${g}"]`);
    await page.waitForSelector('.m-gt-fb[data-state="right"]', { timeout: 6000 });
    if (i < rounds.length - 1) { await sleep(200); await click(page, '[data-action="nextAttempt"]'); await sleep(200); }
  }
}
await unlockedBy('F4', 'every case answered');
await goNext(page);
await arrive(page, 'F6');
expect(await locked(), 'F6: Next locked before the three places');
for (const p of S.F6.places) { await click(page, `.m-rc-btn[data-id="${p.id}"]`); await sleep(150); expect(await page.evaluate(() => document.querySelectorAll('.m-rc-sheet').length) === p.sheets, `F6: ${p.label}, ${p.sheets} record(s) in the pile`); }
await unlockedBy('F6', 'all three places');
await goNext(page);
await arrive(page, 'F5');
{
  const V = { ...S.F5, ...S.F5.variants.stretch };
  for (const [i, c] of V.cards.entries()) {
    if (i) { await click(page, '[data-action="nextLine"]'); await sleep(300); }
    await click(page, `.m-rm-face[data-id="${c.who}"]`); await sleep(500);
  }
}
await unlockedBy('F5', 'every sentence with its person');
await goNext(page);
await fillTable('F7', 'the guardrails in the table');

/* Hand it in */
await present('W6', 1500);
if (S.G1) { // the podcast: only once it is in the lesson
  await arrive(page, 'G1');
  const head = await page.evaluate(() => ({ label: document.querySelector('.w-video').getAttribute('aria-label'), mode: document.querySelector('.w-ps').dataset.mode }));
  expect(head.label === S.G1.title && head.mode === 'big', `G1: the film is named "${head.label}" for screen readers, the stage opens big`);
  await page.waitForFunction(() => document.querySelector('.w-video').readyState >= 2 && document.querySelectorAll('.w-ps-tile').length === 5);
  await click(page, '[data-action="bigplay"]');
  await fast(page, () => document.querySelector('.w-next').dataset.locked === 'false', 'G1 to its end');
  const end = await page.evaluate(() => ({ mode: document.querySelector('.w-ps').dataset.mode, lit: document.querySelectorAll('.w-ps-tile:not([aria-disabled])').length }));
  expect(end.mode === 'big' && end.lit === 5, `G1: the film ran to its end, the stage big again, all ${end.lit} cards heard`);
  await unlockedBy('G1', 'the podcast watched to its end');
  await goNext(page);
}
await fillTable('G2', 'scenario 3 saved');
await arrive(page, 'G3');
expect(await locked(), 'G3: Next locked before the review');
{ // "Not yet" on the first question: to scenario 3 and back to the review
  await click(page, '.m-cr-row[data-row="q1"] .m-cr-tog[data-choice="notYet"]'); await click(page, '.m-cr-fix[data-fix="G2"]');
  await page.waitForFunction(() => window.__l4.current === 'G2', { timeout: 5000 }); await sleep(600);
  expect(await page.evaluate(() => document.querySelector('.w-backchip:not([hidden]) span')?.textContent) === S.G3.back, 'G3: the screen to fix offers the way back to the review');
  await click(page, '[data-action="backToCheck"]'); await page.waitForFunction(() => window.__l4.current === 'G3', { timeout: 5000 }); await sleep(600);
}
for (const r of S.G3.rows) await click(page, `.m-cr-row[data-row="${r.id}"] .m-cr-tog[data-choice="yes"]`);
await unlockedBy('G3', 'the four review questions answered');
await goNext(page);
await arrive(page, 'G4');
expect(await page.evaluate(() => document.querySelectorAll('.m-st-table td[data-filled="true"]').length) === 18, 'G4: all 18 cells of the table are filled');
await click(page, '[data-action="save"]');
await sleep(600);
await click(page, '[data-action="download"]');
await unlockedBy('G4', 'the table filed and downloaded');
await goNext(page);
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
