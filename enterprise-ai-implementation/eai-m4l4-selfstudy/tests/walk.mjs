// EAI M4 L4: the walk of the whole lesson (npm run walk; npm run test:scorm = the same path against the mock SCORM 1.2 API).
// Every screen: arrive, Next locked before the move where there is one, the move, Next opens. Every scored question right.
import { SCORM, S, expect, open, act, arrive, goNext, finishRun, band, fast } from '../tools/walk-lib.mjs';
import { click, sleep, deck, pick } from '../tools/state-helpers.mjs';

console.log(SCORM ? '\nmain path in an LMS (mock SCORM 1.2 API)' : '\nmain path');
const page = await open('?reset=1&live=0', { lms: SCORM ? {} : null });
const CHECK = '[data-action="check"]:not([disabled])', NEXT = '[data-action="nextRound"]:not([hidden])';
const locked = () => page.evaluate(() => document.querySelector('.w-next').dataset.locked === 'true');
const a = (x) => `[data-action="${x}"]`, id = (cls, x) => `.${cls}[data-id="${x}"]`;
async function unlockedBy(name, what) {
  await page.waitForFunction(() => document.querySelector('.w-next').dataset.locked === 'false', { timeout: 8000 }).catch(() => {});
  expect(!(await locked()), `${name}: ${what}, Next unlocks`);
}
const present = async (name, wait = 0) => { await arrive(page, name); if (wait) await sleep(wait); await unlockedBy(name, 'presentation'); await goNext(page); };
const type = (sel, t) => page.evaluate((s, v) => { const e = document.querySelector(s); e.value = v; e.dispatchEvent(new Event(e.tagName === 'SELECT' ? 'change' : 'input')); }, sel, t);
const clicks = async (list, gap = 160) => { for (const s of list) { await click(page, s); await sleep(gap); } };
// one screen: locked on arrival, the move, open, then Next
async function task(name, what, move, { right = false } = {}) {
  await arrive(page, name);
  expect(await locked(), `${name}: Next locked on arrival`);
  await move();
  await unlockedBy(name, what);
  if (right) expect((await band(page)).state === 'correct', `${name}: judged right`);
  await goNext(page);
}
const film = (name) => task(name, 'the film to its end', async () => {
  await page.evaluate(() => { document.querySelector('video').muted = true; });
  await fast(page, () => document.querySelector('.w-next').dataset.locked === 'false', `${name} to its end`);
});
const stored = (key) => page.evaluate((k) => JSON.stringify(window.__l4.state).includes(k) || !!window.__l4.store?.get?.(k), key);

/* Opening */
await arrive(page, 'O1');
await act(page, a('start'));
await present('O2', 1800);
await task('O3', 'saved, then the list opened', async () => { await clicks([a('save')]); await sleep(1400); await clicks(['.u-open']); });
await present('O4', 400);
await task('O5', 'an own tool named', async () => {
  await click(page, a('openOwn'));
  await type('[data-key="M4L4_TOOL"]', 'Leave planner'); await type('[data-key="M4L4_FLOW"]', 'A colleague asks for a day off and sees the answer.');
  await click(page, `${a('own')}:not([disabled])`);
});

/* 1 Name the fault */
await present('W1', 900);
await task('A1', 'the screen pulled apart', async () => { await click(page, '.ly-handle'); });
await task('A2', 'six complaints sorted', async () => { await deck(page, S.A2.cards.map((c) => c.column)); await click(page, CHECK); });
await task('A3', 'looked, clicked, five words', async () => {
  await click(page, '.lk-go'); await sleep(2400); await clicks(['.lk-cover', '.lk-words', ...[0, 1, 2, 3, 4].map((i) => `.lk-row [data-i="${i}"]`)], 200);
});
await task('A4', 'both complaints named', async () => { await clicks([id('wp-word', 'primary'), NEXT, id('wp-word', 'load')], 400); }, { right: true });

/* 2 Three paths */
await present('W2', 900);
await film('B1');
await task('B2', 'the window that keeps the work', async () => { await clicks([id('wn', 'move'), CHECK], 300); }, { right: true });
await task('B3', 'four questions answered', async () => { for (const f of S.B3.fields) await type(`[data-key="${f.store}"]`, `A short line about ${f.label}`); });
await task('B4', 'six situations judged', async () => { for (const v of ['yes', 'no', 'no', 'yes', 'no', 'no']) { await click(page, `.re-b[data-v="${v}"]`); await sleep(200); } });

/* 3 Report first */
await present('W3', 900);
await task('C1', 'the six changes found', async () => { await clicks(['place', 'colour', 'order', 'rows', 'name', 'date'].map((x) => `.hs-${x}`), 250); });
await task('C2', 'three parts crossed out', async () => { await clicks(['code', 'severity', 'stop'].map((x) => id('pr-l', x)), 250); });
await task('C3', 'both missing parts put back', async () => { await clicks([id('sl-strip', 'scope'), CHECK, NEXT, id('sl-strip', 'stop'), CHECK], 350); }, { right: true });
await task('C4', 'the three worst picked', async () => { await clicks([1, 2, 3].map((n) => id('pk-row', `r${n}`)).concat(CHECK), 200); }, { right: true });
await task('C5', 'a report pasted and one row written', async () => {
  await type('[data-key="M4L4_REPORT"]', '1. Send has no confirmation. Form. Blocking.'); await click(page, `${a('rows')}:not([disabled])`); await sleep(300);
  await type('.au-w', 'Send gives no confirmation'); await type('.au-p', 'Leave form'); await type('.au-s', 'Blocking');
});
await task('C6', 'the right card, three times', async () => { await clicks(['.bx-card [data-id="ux"]', a('nextQ'), '.bx-card [data-id="system"]', a('nextQ'), '.bx-card [data-id="language"]'], 400); });

/* 4 One button */
await present('W4', 900);
await task('D1', 'saved on three screens', async () => { for (let i = 0; i < 3; i++) { await sleep(600); await click(page, '.dr-b[data-hit="true"]'); } });
await task('D2', 'four buttons dressed', async () => { for (const c of S.D2.cards) await clicks([id('ds-v', c.column), id('ds-slot', c.id)]); await click(page, CHECK); }, { right: true });
await task('D3', 'the licence first', async () => { await pick(page, 'b'); });

/* 5 Off the happy path */
await present('W5', 900);
await task('E1', 'dragged down, then a new structure', async () => { await page.focus('.rz-h'); await page.keyboard.press('Enter'); await sleep(500); await click(page, a('restructure')); });
await task('E2', 'four parts marked', async () => { await clicks(['menu', 'back', 'cols', 'steps'].map((x) => id('tn-s', x)).concat(CHECK)); }, { right: true });
await film('E3');
await task('E4', 'what the empty list owes', async () => { await clicks(['.fd-o[data-id="c"]', CHECK]); });
await task('E5', 'two texts rewritten', async () => {
  for (const [x, t] of [['err', 'We could not save this. Your text is here, try again in a minute.'], ['inv', 'This date has passed. Choose today or later.']]) {
    await click(page, `.wd-spot[data-id="${x}"] .wd-text`); await sleep(200); await type('.wd-spot textarea', t); await click(page, '.wd-go'); await sleep(400);
    await page.evaluate(() => [...document.querySelectorAll('.wd-ours button')].forEach((b) => b.click())); await sleep(300);
  }
});
await task('E6', 'eight details answered', async () => { for (let i = 1; i <= 8; i++) await click(page, `.dt-tile:nth-child(${i}) [data-v="${i % 3 ? 'yes' : 'no'}"]`); });

/* 6 Your handover note */
await present('W6', 900);
await arrive(page, 'F1');
expect(await locked(), 'F1: Next locked before three are chosen');
await clicks([1, 2, 3].map((n) => `.rq-pick:nth-child(${n})`).concat(`${a('choose')}:not([disabled])`), 250);
expect((await page.evaluate(() => document.querySelector('.rq-cards').textContent)).includes('Send gives no confirmation'), 'F1: the learner\'s own finding from the audit stands first');
for (let i = 0; i < 3; i++) { await type('.rq-in textarea', `When the form is sent, show "Sent" beside the button, case ${i + 1}.`); await click(page, `${a('add')}:not([disabled])`); await sleep(250); }
await unlockedBy('F1', 'three requests written');
await goNext(page);
await task('F2', 'a reason and four sentences', async () => { for (const k of ['M4L4_L1', 'M4L4_Q1', 'M4L4_Q2', 'M4L4_Q3', 'M4L4_Q4']) await type(`[data-key="${k}"]`, 'A reason that fits on one line.'); });
await task('F3', 'four questions answered', async () => { for (let i = 1; i <= 4; i++) await click(page, `.dt-row:nth-child(${i}) [data-v="yes"]`); });
await task('F4', 'the home practice opened', async () => {
  await click(page, a('copyNote'));
  await page.evaluate(() => document.querySelector('[data-action="open"]').addEventListener('click', (e) => e.preventDefault(), { capture: true })); await click(page, a('open'));
});
await present('F5', 900);
{
  const sc = await page.evaluate(() => window.__l4.score());
  expect(sc.x === sc.n && sc.n === 11, `R1: the score ${sc.x} of ${sc.n}`);
  expect(await stored('M4L4_Q1'), 'the learner\'s lines are kept');
}
await finishRun('M4 L4 walk, the whole lesson');
