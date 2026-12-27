// EAI M4 L5: the walk of the whole lesson (npm run walk; npm run test:scorm = the same path against the mock SCORM 1.2 API).
// Every screen: arrive, Next locked before the task where there is one, the task, Next opens. Every scored question right.
import { SCORM, S, C, expect, open, act, arrive, goNext, finishRun, fast } from '../tools/walk-lib.mjs';
import { click, sleep } from '../tools/state-helpers.mjs';
import { STATES } from './states.mjs';

console.log(SCORM ? '\nmain path in an LMS (mock SCORM 1.2 API)' : '\nmain path');
const page = await open('?reset=1&live=0', { lms: SCORM ? {} : null });
const locked = () => page.evaluate(() => document.querySelector('.w-next').dataset.locked === 'true');
const text = (sel) => page.evaluate((x) => document.querySelector(x)?.textContent || '', sel);
const FULL = { O3: 'all', A1: 'end', A2: 'right', A3: 'run', A5: 'end', B1: 'end', B2: 'right', B3: 'end', B4: 'searched', B5: 'step 4', B6: 'end', C1: 'end', C2: 'refused', C3: 'report', C4: 'right', D1: 'end', D2: 'end', D3: 'right', D4: 'all five', E2: 'done', E3: 'right', E4: 'end', F1: 'end', F2: 'end', F3: 'end' };
for (const id of C.lesson.slice) {
  if (id === 'R1') { const sc = await page.evaluate(() => window.__l4.score()); await sleep(900); expect((await text('#w-instruction')) === 'You got 11 of 11 right', 'R1: the heading says 11 of 11'); expect(sc.x === sc.n && sc.n === 11, `R1: the score ${sc.x} of ${sc.n}`); await goNext(page); continue; }
  if (id === 'END') continue;
  await arrive(page, id);
  if (id === 'O1') { await act(page, '[data-action="start"]'); continue; }
  if (S[id].presentation) { await sleep(900); await goNext(page); continue; }
  expect(await locked(), `${id}: Next locked on arrival`);
  if (S[id].template === 'video') { await page.evaluate(() => { document.querySelector('video').muted = true; }); await fast(page, () => document.querySelector('.w-next').dataset.locked === 'false', `${id} to its end`); } else if (id === 'F4') {
    expect((await text('.ho-r')).includes('not written yet') === false, 'F4: all four parts carry the learner\'s own lines');
    await page.evaluate(() => document.querySelector('.ho-l a').addEventListener('click', (e) => e.preventDefault(), { capture: true })); await click(page, '.ho-l a');
  } else {
    if (id === 'F1') { expect((await page.evaluate(() => document.querySelectorAll('.re-f textarea')[1].value)).includes('10:02:17'), 'F1: the line from the log is already there'); await click(page, '.re-f label:nth-child(1) .u-link'); await sleep(300); } else {
      if (id === 'F2') expect(!(await text('.pg-s')).includes('Not written yet'), 'F2: the sheet is filled from the lesson');
      await STATES.find((x) => x[0] === id && x[1] === FULL[id])[2](page);
    }
  }
  await page.waitForFunction(() => document.querySelector('.w-next').dataset.locked === 'false', { timeout: 8000 }).catch(() => {});
  expect(!(await locked()), `${id}: done, Next opens`);
  await goNext(page);
}
await finishRun('M4 L5 walk, the whole lesson');
