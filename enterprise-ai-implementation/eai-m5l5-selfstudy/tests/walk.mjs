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
const RIGHT = Object.fromEntries('O3 A1 A2 A3 A4 B1 B2 B3 B4 B5 C1 C2 C3 D1 D2 D3 E1 E2 E3 E4 E5 F1 F2 F3 F4'.split(' ').map((x) => [x, 'end']));
Object.assign(RIGHT, { C2: 'stretch end', E1: 'stretch end', E4: 'stretch end' }); // eight right answers in Chapters 1 and 2
const WRONG_WAY = { ...RIGHT, C1: 'end luna', C2: 'support end', E1: 'support end', E4: 'end', ...Object.fromEntries('A3 B4 C3 D2 D3 E2'.split(' ').map((x) => [x, 'end wrong'])) };
const plan = WRONG ? WRONG_WAY : RIGHT;
for (const id of C.lesson.slice) {
  if (id === 'END') continue;
  if (id === 'R1') { await page.waitForFunction(() => window.__l4.current === 'R1', { timeout: 5000 }); await sleep(900); expect(/^You got \d+ of 22 right$/.test(await page.evaluate(() => document.activeElement?.textContent || '')), 'R1: focus on the heading with the score'); } else await arrive(page, id);
  if (id === 'O1') { await act(page, '[data-action="start"]'); continue; }
  if (id === 'R1') { await sleep(900); const sc = await page.evaluate(() => window.__l4.score()); expect(sc.n === 22, `R1: 22 points (${sc.n})`); if (WRONG) console.log(`  info R1 after wrong answers: ${sc.x} of ${sc.n}`); else expect(sc.x === 22, `R1: all right (${sc.x})`); await goNext(page); continue; }
  if (S[id].template === 'video') { await page.evaluate(() => { const v = document.querySelector('video'); v.muted = true; v.play(); setInterval(() => { if (v.playbackRate !== 6) v.playbackRate = 6; }, 300); /* the player sets the speed back when a remote film loads */ }); /* the player never lets a learner skip ahead, so the film is played through, fast */ await page.waitForFunction(() => document.querySelector('.w-next').dataset.locked === 'false', { timeout: 60000 }).catch(() => {}); expect(!(await locked()), `${id}: film watched, Next opens`); await goNext(page); continue; }
  if (S[id].presentation) { await sleep(700); await goNext(page); continue; }
  expect(await locked(), `${id}: Next locked on arrival`);
  await state(id, plan[id]);
  await page.waitForFunction(() => document.querySelector('.w-next').dataset.locked === 'false', { timeout: 20000 }).catch(() => {});
  expect(!(await locked()), `${id}: done, Next opens`);
  if (id === 'B4') expect(await page.evaluate(() => window.__l4.state.f.M5L5_PATH) === (WRONG ? '0' : '8'), 'the personal path is set after B4');
  await goNext(page);
}
expect(!page.errors.length, `no page or console errors${page.errors.length ? ': ' + page.errors.slice(0, 3).join(' | ') : ''}`);
await finishRun(WRONG ? 'M5 L5 walk, the other answers' : 'M5 L5 walk, main path');
