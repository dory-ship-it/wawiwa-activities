// EAI M5 L5: the walk of the whole lesson (npm run walk; npm run test:scorm = the same path against the mock SCORM 1.2 API).
// Every screen: arrive, Next locked before the task where there is one, the task, Next opens.
// Starter for the first screens; every new chapter adds its screens to RIGHT and WRONG_WAY.
import { SCORM, S, C, expect, open, act, arrive, goNext, finishRun } from '../tools/walk-lib.mjs';
import { sleep } from '../tools/state-helpers.mjs';
import { STATES } from './states.mjs';

const WRONG = process.argv.includes('--wrong');
console.log(WRONG ? '\nwrong answers all the way' : SCORM ? '\nmain path in an LMS (mock SCORM 1.2 API)' : '\nmain path');
const page = await open('?reset=1&live=0', { lms: SCORM ? {} : null });
const locked = () => page.evaluate(() => document.querySelector('.w-next').dataset.locked === 'true');
const state = (id, name) => STATES.find((x) => x[0] === id && x[1] === name)[2](page);
const RIGHT = { O3: 'end', C1: 'end', D1: 'end', E4: 'end' };
const WRONG_WAY = { ...RIGHT, C1: 'end luna' };
const plan = WRONG ? WRONG_WAY : RIGHT;
for (const id of C.lesson.slice) {
  if (id === 'END') continue;
  await arrive(page, id);
  if (id === 'O1') { await act(page, '[data-action="start"]'); continue; }
  if (S[id].presentation) { await sleep(700); await goNext(page); continue; }
  expect(await locked(), `${id}: Next locked on arrival`);
  await state(id, plan[id]);
  await page.waitForFunction(() => document.querySelector('.w-next').dataset.locked === 'false', { timeout: 20000 }).catch(() => {});
  expect(!(await locked()), `${id}: done, Next opens`);
  await goNext(page);
}
expect(!page.errors.length, `no page or console errors${page.errors.length ? ': ' + page.errors.slice(0, 3).join(' | ') : ''}`);
await finishRun(WRONG ? 'M5 L5 walk, the other answers' : 'M5 L5 walk, the screens built so far');
