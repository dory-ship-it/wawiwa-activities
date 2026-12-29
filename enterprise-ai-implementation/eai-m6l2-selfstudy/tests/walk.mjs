// EAI M6 L2: the walk of the whole lesson (npm run walk; npm run test:scorm = the same path against the mock SCORM 1.2 API).
// Every screen: arrive, Next locked before the task where there is one, the task, Next opens. --wrong: wrong answers all the way.
import { SCORM, S, C, expect, open, act, arrive, goNext, finishRun } from '../tools/walk-lib.mjs';
import { sleep } from '../tools/state-helpers.mjs';
import { STATES } from './states.mjs';

const WRONG = process.argv.includes('--wrong'), POINTS = C.screens.flatMap((s) => s.tracking || []).filter((t) => t.scored).length;
console.log(WRONG ? '\nwrong answers all the way' : SCORM ? '\nmain path in an LMS (mock SCORM 1.2 API)' : '\nmain path');
const page = await open('?reset=1&live=0', { lms: SCORM ? {} : null });
const locked = () => page.evaluate(() => document.querySelector('.w-next').dataset.locked === 'true');
const state = (id, name) => STATES.find((x) => x[0] === id && x[1] === name)[2](page);
const RIGHT = { D3: 'stretch end a', E3: 'stretch end', F3: 'stretch end', A4: 'right 3', B4: 'right 5', D2: 'right 5', E5: 'right 4', F1: 'right 4' }, WRONG_WAY = { D3: 'end', E3: 'support end', F3: 'end', A3: 'wrong', A4: 'wrong a 3', B4: 'wrong b 5', C2: 'end wrong', D2: 'wrong a 5', D5: 'end wrong', E5: 'wrong a 4', F1: 'wrong a 4' }, plan = { ...RIGHT, ...(WRONG ? WRONG_WAY : {}) };
for (const id of C.lesson.slice) {
  if (id === 'END') continue;
  if (id === 'R1') { await page.waitForFunction(() => window.__l4.current === 'R1', { timeout: 5000 }); await sleep(900); expect(new RegExp(`^You got \\d+ of ${POINTS} right$`).test(await page.evaluate(() => document.activeElement?.textContent || '')), 'R1: focus on the heading with the score'); } else await arrive(page, id);
  if (id === 'O1') { await act(page, '[data-action="start"]'); continue; }
  if (id === 'R1') { const sc = await page.evaluate(() => window.__l4.score()); expect(sc.n === POINTS, `R1: ${POINTS} points (${sc.n})`); if (WRONG) expect(sc.x < POINTS * 0.7, `R1: wrong answers do not pass (${sc.x} of ${sc.n})`); else expect(sc.x === POINTS, `R1: all right (${sc.x})`); await goNext(page); continue; }
  if (S[id].template === 'video') { await page.evaluate(() => { const v = document.querySelector('video'); v.muted = true; v.playbackRate = 12; v.play(); setInterval(() => { if (v.paused && !v.ended) v.play().catch(() => {}); }, 500); }); await page.waitForFunction(() => document.querySelector('.w-next').dataset.locked === 'false', { timeout: 90000 }).catch(() => {}); expect(!(await locked()), `${id}: watched, Next opens`); await goNext(page); continue; }
  if (S[id].presentation) { await sleep(700); await goNext(page); continue; }
  if (id === 'WB2') { expect(!(await locked()), 'WB2: the page is open already, Next waits for nothing'); await goNext(page); continue; }
  expect(await locked(), `${id}: Next locked on arrival`);
  await state(id, plan[id] || 'end');
  await page.waitForFunction(() => document.querySelector('.w-next').dataset.locked === 'false', { timeout: 20000 }).catch(() => {});
  expect(!(await locked()), `${id}: done, Next opens`);
  if (id === 'B4') { const v = await page.evaluate(() => window.__l4.state.f.M6L2_PATH); expect(String(v) === (WRONG ? '0' : '9'), `B4: the path is kept (${v} of 9)`); }
  if (id !== C.lesson.slice.at(-1)) await goNext(page);
}
expect(!page.errors.length, `no page or console errors${page.errors.length ? ': ' + page.errors.slice(0, 3).join(' | ') : ''}`);
await finishRun(WRONG ? 'M6 L2 walk, the other answers' : 'M6 L2 walk, main path');
