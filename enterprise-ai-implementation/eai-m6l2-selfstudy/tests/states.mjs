// EAI M6 L2: the states of every screen (tools/test-fit.mjs, check-overflow.mjs and shots.mjs read this list).
import { shift, click, sleep } from '../tools/state-helpers.mjs';
import { readFileSync } from 'node:fs';
const slow = (p) => p.evaluate(() => !matchMedia('(prefers-reduced-motion: reduce)').matches); // with the motion on, the clock takes its time
const PART = process.env.STATE_PART?.split('/').map(Number);
const LIVE = new Set(JSON.parse(readFileSync(new URL('../content/m6l2.json', import.meta.url), 'utf8')).lesson.slice); // the film joins when its file is there
const arrive = async (p) => { await shift(p); await sleep(300); };
const d = (x, v) => `[data-do="${x}"]${v == null ? '' : `[data-v="${v}"]`}:not([aria-disabled="true"])`, ON = '.u-res [data-do="on"]', GO = '.u-res button';
const clicks = (...sels) => async (p) => { await arrive(p); for (const s of sels) { await p.waitForSelector(s, { timeout: 15000 }); await click(p, s); await sleep(200); } await sleep(700); };
const then = (f, sel, ms = 500) => async (p) => { await f(p); await p.waitForSelector(sel, { timeout: 25000 }); await sleep(ms); };
const page = (id, list) => list.map(([s, f]) => [id, s, f]);
// a level of the personal path, set before the screen opens
const level = (lv, f) => async (p) => { await p.evaluate((x) => { window.__l4.state.f.M6L2_PATH = x; const g = window.__l4.state.g; for (const id of ['C3', 'D3', 'E3', 'F3']) if (g[id]) delete g[id].lv; }, { support: '3', stretch: '9' }[lv]); await p.evaluate(() => window.__l4.go(window.__l4.current)); await f(p); };
const rounds = (...a) => clicks(...a.flatMap((v, i) => (i ? [GO, d('p', v)] : [d('p', v)])));
const sets = (names, answers) => answers.flatMap((r, k) => r.map((v, i) => [`${names[k]} ${i + 1}`, rounds(...r.slice(0, i + 1))]));

// O3: time passes twice, then the inbox
const TIME = then(clicks(d('go')), '.se-g button', 400), WINTER = then(async (p) => { await TIME(p); await click(p, d('go')); }, 'button.se-i', 700);
// C3: the right move of every step; a step's own moves after the steps before it
const OKAY = [1, 2, 0, 2, 1], NOT = [[0, 2], [0, 1], [1, 2], [0, 1], [0, 2]], steps = (n) => OKAY.slice(0, n).map((v) => d('pick', v)), STEP = ['contain', 'log', 'fix', 'test', 'record'];
const desk = (...sels) => async (p) => { await arrive(p); for (const s of sels) { await p.waitForSelector(s, { timeout: 15000 }); await sleep(250); await click(p, s); await sleep(await slow(p) ? 1900 : 150); } await sleep(await slow(p) ? 1200 : 300); };
// B3: the two lines at given places, by the keyboard
const lines = (a, s, ...sels) => async (p) => {
  await arrive(p); for (const [i, v] of [[0, a], [1, s]]) { if (v == null) continue; await p.focus(`button[data-l="${i}"]`); for (let k = 0; k < 20 - v; k += 1) await p.keyboard.press('ArrowDown'); }
  for (const x of sels) { await p.waitForSelector(x, { timeout: 15000 }); await click(p, x); await sleep(300); await p.waitForSelector(`${GO}, .tl-o:not([hidden])`, { timeout: 15000 }); await sleep(500); } await sleep(700);
};
const KEYS = [1, 2, 4, 5].map((v) => d('take', v)), SWITCHES = [0, 1, 2, 3, 4, 5, 6].map((v) => d('sw', v)), STAGES = [4, 3, 2, 1, 0].map((v) => d('go', v));
const day = (...sels) => async (p) => { await arrive(p); for (const s of sels) { await p.waitForSelector(s, { timeout: 15000 }); await click(p, s); await sleep(await slow(p) ? 2300 : 150); } await sleep(500); };

export const STATES = [
  ['O1', 'arrival', arrive], ['O2', 'arrival', arrive],
  ...page('O3', [['arrival', arrive], ['october', TIME], ['december', WINTER], ['end', then(async (p) => { await WINTER(p); await click(p, 'button.se-i'); }, '.se-w', 1300)]]),
  ['O4', 'arrival', arrive], ['W1', 'arrival', arrive], ['W2', 'arrival', arrive],
  ...page('B3', [['arrival', arrive], ['one line', lines(8, null)], ['two lines', lines(8, 15)], ['good', lines(8, 15, GO)], ['early', lines(2, 12, GO)], ['late', lines(12, 14, GO)], ['never', lines(17, 18, GO)], ['soon', lines(5, 7, GO)], ['open', lines(5, 18, GO)], ['company', lines(6, 12, GO, GO)], ['end', lines(6, 12, GO, GO, GO)]]),
  ...page('B5', [['arrival', arrive], ['not this one', clicks(d('take', 0))], ['two', clicks(...KEYS.slice(0, 2))], ['end', clicks(...KEYS)]]),
  ['W3', 'arrival', arrive],
  ...page('C3', [['arrival', arrive], ...STEP.flatMap((n, i) => [...(i ? [[n, desk(...steps(i))]] : []), [`${n} wrong a`, desk(...steps(i), d('pick', NOT[i][0]))], [`${n} wrong c`, desk(...steps(i), d('pick', NOT[i][1]))]]), ['end', desk(...steps(5))],
    ['support arrival', level('support', arrive)], ['support test', level('support', desk(...steps(3)))], ['stretch arrival', level('stretch', arrive)], ...STEP.slice(0, 4).map((n, i) => [`stretch ${n} early`, level('stretch', desk(...steps(i), d('pick', 3)))])]),
  ...page('C4', [['arrival', arrive], ['all talk', clicks(d('join'))], ...[0, 2, 3, 4, 5].map((i) => [`no ${i}`, clicks(d('join'), d('who', i))]), ['end', then(clicks(d('join'), d('who', 1)), '.vc-t em:not(:empty)', 1200)]]),
  ['W4', 'arrival', arrive],
  ...page('D1', [['arrival', arrive], ...SWITCHES.slice(0, 6).map((s, i) => [`switch ${i + 1}`, clicks(s)]), ['end', clicks(...SWITCHES)]]),
  ...page('D2', [['arrival', arrive], ...sets(['right', 'wrong a', 'wrong b'], [[4, 5, 1, 3, 6], [0, 0, 0, 0, 0], [5, 4, 6, 1, 3]])]),
  ...page('D4', [['arrival', arrive], ['noticed', day(GO)], ['stopped early', day(GO, d('stop'))], ['server up', day(GO, d('run'))], ['stopped at the server', day(GO, d('run'), d('stop'))], ['people work', day(GO, d('run'), d('run'))], ['end', day(GO, d('run'), d('run'), d('stop'))]]),
  ...page('D6', [['arrival', arrive], ...[1, 2, 3, 4, 5].map((n) => [`message ${n + 1}`, clicks(...Array(n).fill(GO))]), ['back', clicks(GO, GO, d('go', 0))], ['end', clicks(...Array(6).fill(GO))]]),
  ['W5', 'arrival', arrive],
  ...page('E3', [['arrival', arrive], ['everyone', clicks(d('go', 4))], ['one team', clicks(d('go', 3))], ['shadow', clicks(d('go', 2))], ['end', clicks(...STAGES)], ['support arrival', level('support', arrive)], ['support two', level('support', clicks(d('go', 0), d('go', 1)))], ['stretch guess', level('stretch', clicks(d('go', 3)))], ['stretch guessed', level('stretch', clicks(d('go', 3), d('guess', 400)))]]),
  ['W6', 'arrival', arrive],
].filter(([id]) => LIVE.has(id)).filter((_, i) => !PART || i % PART[1] === PART[0]); // STATE_PART=0/3: every third state, so a slow test can run in parts side by side
