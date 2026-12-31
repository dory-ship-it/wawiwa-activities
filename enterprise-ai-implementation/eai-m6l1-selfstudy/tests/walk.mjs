// EAI M6 L1: the walk of the whole lesson (npm run walk; npm run test:scorm = the same path against the mock SCORM 1.2 API).
// Every screen: arrive, Next locked before the task where there is one, the task, Next opens. --wrong: wrong answers all the way.
import { SCORM, S, C, expect, open, act, arrive, goNext, finishRun } from '../tools/walk-lib.mjs';
import { sleep } from '../tools/state-helpers.mjs';
import { STATES } from './states.mjs';

const WRONG = process.argv.includes('--wrong'), POINTS = 26;
console.log(WRONG ? '\nwrong answers all the way' : SCORM ? '\nmain path in an LMS (mock SCORM 1.2 API)' : '\nmain path');
const page = await open('?reset=1&live=0', { lms: SCORM ? {} : null });
const locked = () => page.evaluate(() => document.querySelector('.w-next').dataset.locked === 'true');
const state = (id, name) => STATES.find((x) => x[0] === id && x[1] === name)[2](page);
const RIGHT = Object.fromEntries('O3 A1 A3 A4 B1 B2 B3 B4 B5 C1 C2 C3 D0 D1 E5 E6 F1 F5 WB1 HS'.split(' ').map((x) => [x, 'end']));
Object.assign(RIGHT, { A5: 'right 4', B2: 'end right', D2: 'stretch end', D3: 'right 4', E2: 'stretch end', E3: 'right 4', E4: 'stretch end', E5: 'own 1', E6: 'end right' });
const WRONG_WAY = { ...RIGHT, A3: 'wrong', A5: 'wrong a 4', B2: 'end wrong', B3: 'wrong', C2: 'end wrong', C3: 'end wrong', D2: 'support end', D3: 'wrong a 4', E2: 'support end', E3: 'wrong a 4', E4: 'end', E5: 'own 3', E6: 'end wrong', F1: 'end open' };
const plan = WRONG ? WRONG_WAY : RIGHT;
for (const id of C.lesson.slice) {
  if (id === 'END') continue;
  if (id === 'R1') { await page.waitForFunction(() => window.__l4.current === 'R1', { timeout: 5000 }); await sleep(900); expect(new RegExp(`^You got \\d+ of ${POINTS} right$`).test(await page.evaluate(() => document.activeElement?.textContent || '')), 'R1: focus on the heading with the score'); } else await arrive(page, id);
  if (id === 'O1') { await act(page, '[data-action="start"]'); continue; }
  if (id === 'R1') { const sc = await page.evaluate(() => window.__l4.score()); expect(sc.n === POINTS, `R1: ${POINTS} points (${sc.n})`); if (WRONG) expect(sc.x < POINTS * 0.7, `R1: wrong answers do not pass (${sc.x} of ${sc.n})`); else expect(sc.x === POINTS, `R1: all right (${sc.x})`); await goNext(page); continue; }
  if (S[id].template === 'video' || S[id].template === 'podcastStage') { await page.evaluate(() => { const v = document.querySelector('video'); v.muted = true; v.play(); setInterval(() => { if (v.playbackRate !== 6) v.playbackRate = 6; }, 300); /* the player sets the speed back when a remote film loads */ }); /* no skipping ahead, so it is played through, fast */ await page.waitForFunction(() => document.querySelector('.w-next').dataset.locked === 'false', { timeout: 60000 }).catch(() => {}); expect(!(await locked()), `${id}: watched, Next opens`); await goNext(page); continue; }
  if (S[id].presentation) { await sleep(700); await goNext(page); continue; }
  expect(await locked(), `${id}: Next locked on arrival`);
  await state(id, plan[id]);
  await page.waitForFunction(() => document.querySelector('.w-next').dataset.locked === 'false', { timeout: 20000 }).catch(() => {});
  expect(!(await locked()), `${id}: done, Next opens`);
  if (id === 'B2') { const v = await page.evaluate(() => window.__l4.state.f.M6L1_PATH); expect(v === (WRONG ? '3' : '10'), `the personal path is set after B2 (${v})`); }
  await goNext(page);
}
expect(!page.errors.length, `no page or console errors${page.errors.length ? ': ' + page.errors.slice(0, 3).join(' | ') : ''}`);
await finishRun(WRONG ? 'M6 L1 walk, the other answers' : 'M6 L1 walk, main path');
