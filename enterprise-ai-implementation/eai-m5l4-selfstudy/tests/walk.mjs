// EAI M5 L4: the walk of the whole lesson (npm run walk; npm run test:scorm = the same path against the mock SCORM 1.2 API).
// Every screen: arrive, Next locked before the task where there is one, the task, Next opens. Every scored question right.
// node tools/walk.mjs --wrong: the same path with a wrong answer wherever one can be given (never stuck; the score is 0).
import { SCORM, S, C, expect, open, act, arrive, goNext, finishRun, fast } from '../tools/walk-lib.mjs';
import { sleep } from '../tools/state-helpers.mjs';
import { STATES } from './states.mjs';

const WRONG = process.argv.includes('--wrong');
console.log(WRONG ? '\nwrong answers all the way' : SCORM ? '\nmain path in an LMS (mock SCORM 1.2 API)' : '\nmain path');
const page = await open('?reset=1&live=0', { lms: SCORM ? {} : null });
const locked = () => page.evaluate(() => document.querySelector('.w-next').dataset.locked === 'true');
const text = (sel) => page.evaluate((x) => document.querySelector(x)?.textContent || '', sel);
const press = async (sel, n = 0) => { await page.waitForFunction((s, i) => [...document.querySelectorAll(s)].filter((x) => x.offsetParent && x.getAttribute('aria-disabled') !== 'true' && !x.disabled).length > i, { timeout: 9000 }, sel, n); await page.evaluate((s, i) => [...document.querySelectorAll(s)].filter((x) => x.offsetParent && x.getAttribute('aria-disabled') !== 'true' && !x.disabled)[i].click(), sel, n); await sleep(250); };
const P = (v) => `[data-do="p"][data-v="${v}"]`, ON = '.u-res button';
const state = (id, name) => STATES.find((x) => x[0] === id && x[1] === name)[2](page);
const RIGHT = { O3: 'end', A1: 'cannot', A2: 'fail', A3: 'end', B1: 'end', B3: 'end', B4: 'end', B5: 'end', C1: 'end all right', C2: 'end', C3: 'end', C4: 'end', D1: 'end', D2: 'end', E2: 'end', E3: async () => { await press('[data-do="f"][data-v="2"]'); await sleep(1200); if (await page.$(ON) && await locked()) { await press(ON); await press('[data-do="f"][data-v="2"]'); } }, F1: 'end', F3: 'end', F4: 'end' };
const wrong = { ...RIGHT, A1: 'passes', A2: 'weak pass', C1: 'end all sent',
  A3: async () => { for (const v of ['ready', 'rewrite', 'ready']) { await press(P(v)); if (await page.$(ON)) await press(ON); } },
  B3: async () => { for (let i = 0; i < 3; i++) { await press(P(0)); if (i < 2) await press(ON); } },
  B5: 'wrong', C3: async () => { await state('C3', 'enough'); while (await locked()) await press(ON); },
  C4: async () => { for (const v of ['not', 'ready', 'ready']) { await press(P(v)); if (await page.$(ON)) await press(ON); } },
  C2: async () => { const order = [1, 0, 1, 0, 1, 0]; for (let t = 0; t < 2; t++) { for (let i = 0; i < 6; i++) { const more = await page.evaluate((k) => { const cards = [...document.querySelectorAll('.w-main button')].filter((x) => x.dataset.armed === undefined && x.offsetParent && x.closest('.w-main') && ['Read another', 'Forgot the', 'Used a rest', 'Sounded', 'Saved before', 'Asked the same'].some((w) => x.textContent.includes(w)) && !x.closest('.w-drop')); if (!cards.length) return false; const w = ['Read another', 'Forgot the', 'Used a rest', 'Sounded', 'Saved before', 'Asked the same'].findIndex((y) => cards[0].textContent.includes(y)); cards[0].click(); return { to: k[w] }; }, order); if (!more) break; await sleep(150); await page.evaluate((c) => [...document.querySelectorAll('.w-main .w-drop')][c].click(), more.to); await sleep(350); } const c = await page.evaluate(() => { const b = [...document.querySelectorAll('.w-main button, .w-foot button, button')].find((x) => x.offsetParent && x.textContent.trim() === 'Check'); if (b) b.click(); return !!b; }); await sleep(900); if (!c) break; } },
  E2: 'shown', F1: 'shown' };
const plan = WRONG ? wrong : RIGHT;
for (const id of C.lesson.slice) {
  if (id === 'R1') { await sleep(900); const sc = await page.evaluate(() => window.__l4.score()); if (WRONG) { console.log(`  info R1 after wrong answers: ${sc.x} of ${sc.n}`); expect(sc.x <= 2 && sc.n === 13, `R1: a low score (${sc.x} of ${sc.n})`); expect((await text('.w-main')).includes('Not passed'), 'R1: says Not passed'); } else { expect((await text('#w-instruction')) === `You got 13 of 13 right`, `R1: the heading says "${await text('#w-instruction')}"`); expect(sc.x === 13 && sc.n === 13, `R1: the score ${sc.x} of ${sc.n}`); } await goNext(page); continue; }
  if (id === 'END') continue;
  await arrive(page, id);
  if (id === 'O1') { await act(page, '[data-action="start"]'); continue; }
  if (S[id].handoff) {
    const links = await page.evaluate(() => { const a = [...document.querySelectorAll('.w-main a[href]')]; a.forEach((x) => x.addEventListener('click', (e) => e.preventDefault(), { capture: true })); return a.map((x) => [x.href, x.target, x.rel]); });
    const to = C.links[S[id].handoff.href.replace('@links.', '')];
    expect(links.length === 1 && links.every(([h, t, r]) => h === to && t === '_blank' && /noopener/.test(r)), `${id}: the link opens ${links[0]?.[0]} in a new tab`);
    expect((await locked()) === !S[id].presentation, `${id}: Next ${S[id].presentation ? 'open on the return visit' : 'locked until the page is opened'}`);
    if (!S[id].presentation) { await page.evaluate(() => document.querySelector('.w-main a[href]').click()); await page.waitForFunction(() => document.querySelector('.w-next').dataset.locked === 'false', { timeout: 8000 }).catch(() => {}); expect(!(await locked()), `${id}: opened, Next opens`); }
    await goNext(page); continue;
  }
  if (S[id].presentation) { await sleep(700); await goNext(page); continue; }
  expect(await locked(), `${id}: Next locked on arrival`);
  if (S[id].template === 'video') { await page.evaluate(() => { document.querySelector('video').muted = true; }); await fast(page, () => document.querySelector('.w-next').dataset.locked === 'false', `${id} to its end`); }
  else if (typeof plan[id] === 'string') await state(id, plan[id]); else await plan[id]();
  await page.waitForFunction(() => document.querySelector('.w-next').dataset.locked === 'false', { timeout: 8000 }).catch(() => {});
  expect(!(await locked()), `${id}: done, Next opens`);
  await goNext(page);
}
if (SCORM) { const d = await page.evaluate(() => { const m = window.__scormMock || window.API?.data || {}; return JSON.stringify(m.data || m).slice(0, 400); }); console.log('  info LMS data', d); }
expect(!page.errors.length, `no page or console errors${page.errors.length ? ': ' + page.errors.slice(0, 3).join(' | ') : ''}`);
await finishRun(WRONG ? 'M5 L4 walk, wrong answers' : 'M5 L4 walk, the whole lesson');
