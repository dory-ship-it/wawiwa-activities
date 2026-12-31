// EAI M6 L2: the states of every screen (tools/test-fit.mjs, check-overflow.mjs and shots.mjs read this list).
import { shift, click, sleep, deck, openWorkbook } from '../tools/state-helpers.mjs';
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
const COPIES = [0, 2, 3, 4].map((v) => d('copy', v));

// C2: the cards to their piles; the workbooks; texts typed into fields
const SORT = ['hazard', 'near', 'incident', 'hazard', 'incident'];
const piles = (...tries) => async (p) => { await arrive(p); for (const x of tries) { await deck(p, x); await sleep(300); await click(p, '[data-action="check"]:not([disabled])'); await sleep(900); } };
const open = async (p) => { await arrive(p); await openWorkbook(p); await sleep(500); };
const write = async (p, sel, v) => { await p.waitForSelector(sel); await p.evaluate((q) => { const e = document.querySelector(q); e.focus(); e.select(); }, sel); await p.keyboard.type(v); };
const METRICS = [['Failed runs', 'Out of all runs, every day', 'IT checks what broke'], ['Answers a person corrected', 'Out of 40, every week', 'The process owner checks the last change'], ['Actions without approval', 'All actions, every day', 'The team lead stops it']];
const metrics = (n, last = 3) => async (p) => { await arrive(p); for (let i = 0; i < n; i += 1) { const m = i === n - 1 ? last : 3; for (let k = 0; k < m; k += 1) await write(p, `.ow-i [data-k="${k}"]`, METRICS[i][k]); if (m === 3) { await click(p, d('save')); await sleep(400); } } await sleep(400); };
const PART4 = 'To stop it: open “Travel requests” in the workflow tool and turn off the trigger. The desk team lead may do it.';
const call = (...steps) => async (p) => { await arrive(p); await write(p, '.oc-r textarea', PART4); for (const s of steps) { if (Array.isArray(s)) { await click(p, d('no')); await sleep(200); await write(p, '.oc-r textarea', s[0]); await click(p, d('put')); } else await click(p, s); await sleep(350); } await sleep(500); };
const HAND = d('hand'), YES = d('yes'), LINE = ['Requests go to the paper form. The desk answers by noon'];

export const STATES = [
  ['O1', 'arrival', arrive], ['O2', 'arrival', arrive],
  ...page('O3', [['arrival', arrive], ['october', TIME], ['december', WINTER], ['end', then(async (p) => { await WINTER(p); await click(p, 'button.se-i'); }, '.se-w', 1300)]]),
  ['O4', 'arrival', arrive], ['O4', 'goal 2', clicks('[role="tab"]:nth-of-type(2)')], ['O4', 'goal 5', clicks('[role="tab"]:nth-of-type(5)')], ['W1', 'arrival', arrive],
  ...page('A1', [['arrival', arrive], ['ring', clicks(d('g', 0))], ['missed', clicks(d('g', 1))], ['second', clicks(d('g', 0), GO)], ['second rings', clicks(d('g', 0), GO, d('g', 0))], ['third', clicks(d('g', 0), GO, d('g', 0), GO)], ['silence', clicks(d('g', 0), GO, d('g', 0), GO, d('g', 1))], ['end', clicks(d('g', 0), GO, d('g', 0), GO, d('g', 0), GO)]]),
  ['A2V', 'arrival', arrive],
  ...page('A3', [['arrival', arrive], ['wrong', rounds(0)], ['wrong 2', rounds(2)], ['end', rounds(1)]]),
  ...page('A4', [['arrival', arrive], ...sets(['right', 'wrong a', 'wrong b'], [[1, 0, 2], [0, 1, 0], [2, 2, 1]])]),
  ...page('A5', [['arrival', arrive], ['one', clicks(d('ask'))], ['three', clicks(d('ask'), d('ask'), d('ask'))], ['end', clicks(d('ask'), d('ask'), d('ask'), d('ask'))]]),
  ['W2', 'arrival', arrive],
  ...page('B1', [['arrival', arrive], ['two layers', clicks(d('on', 1))], ['all on', clicks(d('on', 1), d('on', 2))], ...['0.0', '0.1', '0.2', '1.1', '2.0', '2.1', '2.2'].map((v) => [`not ${v}`, clicks(d('on', 1), d('on', 2), d('n', v))]), ['end', clicks(d('on', 1), d('on', 2), d('n', '1.0'))]]),
  ...page('B2', [['arrival', arrive], ['one', clicks(d('q', 0))], ['last first', clicks(d('q', 3))], ['two', clicks(d('q', 3), d('q', 1))], ['three', clicks(d('q', 0), d('q', 1), d('q', 2))], ['end', clicks(d('q', 0), d('q', 1), d('q', 2), d('q', 3))]]),
  ...page('B3', [['arrival', arrive], ['one line', lines(8, null)], ['two lines', lines(8, 15)], ['good', lines(8, 15, GO)], ['early', lines(2, 12, GO)], ['late', lines(12, 14, GO)], ['never', lines(17, 18, GO)], ['soon', lines(5, 7, GO)], ['open', lines(5, 18, GO)], ['company', lines(6, 12, GO, GO)], ['end', lines(6, 12, GO, GO, GO)]]),
  ...page('B4', [['arrival', arrive], ...sets(['right', 'wrong a', 'wrong b'], [[1, 0, 2, 0, 2], [0, 1, 0, 1, 0], [2, 2, 1, 2, 1]])]),
  ...page('B5', [['arrival', arrive], ['not this one', clicks(d('take', 0))], ['two', clicks(...KEYS.slice(0, 2))], ['end', clicks(...KEYS)]]),
  ...page('B6', [['arrival', arrive], ['two fields', metrics(1, 2)], ['second', metrics(1)], ['third', metrics(2)], ['end', metrics(3)]]),
  ['W3', 'arrival', arrive],
  ...page('C1', [['arrival', arrive], ['hazard', clicks(d('stop', 0))], ['near', clicks(d('stop', 1))], ['incident first', clicks(d('stop', 2))], ['two', clicks(d('stop', 2), d('stop', 0))], ['end', clicks(d('stop', 0), d('stop', 1), d('stop', 2))]]),
  ...page('C2', [['arrival', arrive], ['placed', async (p) => { await arrive(p); await deck(p, SORT); await sleep(300); }], ['checked once', piles(['incident', 'incident', ...SORT.slice(2)])], ['end', piles(SORT)], ['end wrong', piles(['incident', 'incident', ...SORT.slice(2)], ['incident', 'hazard'])]]),
  ...page('C3', [['arrival', arrive], ...STEP.flatMap((n, i) => [...(i ? [[n, desk(...steps(i))]] : []), [`${n} wrong a`, desk(...steps(i), d('pick', NOT[i][0]))], [`${n} wrong c`, desk(...steps(i), d('pick', NOT[i][1]))]]), ['end', desk(...steps(5))],
    ['support arrival', level('support', arrive)], ['support test', level('support', desk(...steps(3)))], ['stretch arrival', level('stretch', arrive)], ...STEP.slice(0, 4).map((n, i) => [`stretch ${n} early`, level('stretch', desk(...steps(i), d('pick', 3)))])]),
  ...page('C4', [['arrival', arrive], ['all talk', clicks(d('join'))], ...[0, 2, 3, 4, 5].map((i) => [`no ${i}`, clicks(d('join'), d('who', i))]), ['end', then(clicks(d('join'), d('who', 1)), '.vc-t em:not(:empty)', 1200)]]),
  ['W4', 'arrival', arrive],
  ...page('D1', [['arrival', arrive], ...SWITCHES.slice(0, 6).map((s, i) => [`switch ${i + 1}`, clicks(s)]), ['end', clicks(...SWITCHES)]]),
  ...page('D2', [['arrival', arrive], ...sets(['right', 'wrong a', 'wrong b'], [[4, 5, 1, 3, 6], [0, 0, 0, 0, 0], [5, 4, 6, 1, 3]])]),
  ...page('D3', [['arrival', arrive], ['guess wrong', clicks(d('g', 0))], ['guess right', clicks(d('g', 1))], ['end', clicks(d('g', 1), d('do', 'back'))], ['support arrival', level('support', arrive)], ['stretch arrival', level('stretch', arrive)], ['stretch roll', level('stretch', clicks(d('do', 'roll')))], ['stretch restore', level('stretch', clicks(d('do', 'back')))], ['stretch end a', level('stretch', clicks(d('do', 'roll'), d('do', 'back')))], ['stretch end b', level('stretch', clicks(d('do', 'back'), d('do', 'roll')))]]),
  ...page('D4', [['arrival', arrive], ['someone notices', clicks(d('at', 2))], ['the server', clicks(d('at', 3))], ['people work', clicks(d('at', 4))], ['the work', clicks(d('at', 4), GO)], ['no copy', clicks(d('at', 4), GO, d('at', 1))], ['last backup', clicks(d('at', 4), GO, d('at', 0))], ['end', clicks(d('at', 4), GO, d('at', 0), GO)]]),
  ...page('D5', [['arrival', arrive], ['right 1', rounds(1)], ['wrong 1', rounds(0)], ['second', clicks(d('p', 1), GO)], ['end', rounds(1, 0)], ['end wrong', rounds(0, 1)]]),
  ['WB1', 'arrival', arrive], ['WB1', 'end', open],
  ...page('D6', [['arrival', arrive], ...[1, 2, 3, 4, 5].map((n) => [`message ${n + 1}`, clicks(...Array(n).fill(GO))]), ['back', clicks(GO, GO, d('go', 0))], ['end', clicks(...Array(6).fill(GO))]]),
  ['W5', 'arrival', arrive],
  ...page('E1', [['arrival', arrive], ...[0, 1, 2, 3, 4].flatMap((i) => [[`door ${i + 1} a`, clicks(...[0, 1, 0, 1].slice(0, i).flatMap((v) => [d('a', v), GO]), d('a', 0))], [`door ${i + 1} b`, clicks(...[0, 1, 0, 1].slice(0, i).flatMap((v) => [d('a', v), GO]), d('a', 1))]]), ['end', clicks(...[0, 1, 0, 1, 1].flatMap((v) => [d('a', v), GO]))]]),
  ...page('E2', [['arrival', arrive], ['one', clicks(d('copy', 0))], ['not needed', clicks(d('copy', 1))], ['four', clicks(...COPIES)], ['test', clicks(...COPIES, GO)], ['switch today', clicks(...COPIES, GO, d('a', 0))], ['stay', clicks(...COPIES, GO, d('a', 2))], ['fix first', clicks(...COPIES, GO, d('a', 1))], ['the file', clicks(...COPIES, GO, d('a', 1), GO)], ['the latest', clicks(...COPIES, GO, d('a', 1), GO, d('a', 1))], ['the vendor', clicks(...COPIES, GO, d('a', 1), GO, d('a', 2))], ['end', clicks(...COPIES, GO, d('a', 1), GO, d('a', 0))]]),
  ...page('E3', [['arrival', arrive], ['everyone', clicks(d('go', 4))], ['one team', clicks(d('go', 3))], ['shadow', clicks(d('go', 2))], ['end', clicks(...STAGES)], ['support arrival', level('support', arrive)], ['support two', level('support', clicks(d('go', 0), d('go', 1)))], ['stretch guess', level('stretch', clicks(d('go', 3)))], ['stretch guessed', level('stretch', clicks(d('go', 3), d('guess', 400)))], ['support end', level('support', clicks(...[0, 1, 2, 3, 4].map((v) => d('go', v))))], ['stretch end', level('stretch', clicks(...[0, 1, 2, 3, 4].flatMap((v) => [d('go', v), d('guess', 12)])))]]),
  ...page('E4', [['arrival', arrive], ...[0, 1, 2, 3, 4].map((n) => [`message ${n + 1}`, clicks(...[0, 1, 2, 3, 4].slice(0, n + 1).map((v) => d('go', v)))]), ['end', clicks(...[0, 1, 2, 3, 4, 5].map((v) => d('go', v)))], ['end long', clicks(...[0, 1, 5, 3, 4, 2].map((v) => d('go', v)))]]),
  ...page('E5', [['arrival', arrive], ...sets(['right', 'wrong a', 'wrong b'], [[0, 1, 1, 0], [1, 0, 0, 1], [2, 2, 2, 2]])]),
  ...page('E6', [['arrival', arrive], ['before', clicks(d('d', '0.3'))], ['one late', clicks(d('d', '0.9'))], ['late', clicks(d('d', '1.7'))], ['quarter', clicks(d('d', '2.30'))], ['end', clicks(d('d', '2.30'), d('d', '0.8'))]]),
  ['W6', 'arrival', arrive],
  ...page('F1', [['arrival', arrive], ...sets(['right', 'wrong a', 'wrong b'], [[0, 2, 3, 4], [6, 1, 0, 7], [1, 3, 4, 2]]), ['whole file', clicks(...[0, 2, 3, 4].flatMap((v) => [d('p', v), GO]))]]),
  ['WB2', 'arrival', arrive],
  ...page('F3', [['arrival', arrive], ['first question', call(HAND)], ['adding', call(HAND, d('no'))], ['third question', call(HAND, YES, YES)], ['end', call(HAND, YES, YES, YES)], ['end added', call(HAND, YES, YES, LINE)], ['end three', call(HAND, ['“Travel requests, version 1.3”, the switch is at the top right of the page'], ['The desk team lead may, and the deputy is the on-call IT manager'], LINE)], ['support arrival', level('support', arrive)], ['support question', level('support', call(HAND))], ['stretch extra', level('stretch', call(HAND, YES, YES, LINE))], ['stretch end', level('stretch', call(HAND, YES, YES, LINE, YES))]]),
  ['TK', 'arrival', arrive], ['TK', 'with texts', async (p) => { await p.evaluate(() => { window.__l4.state.f.M6L2_METRICS = 'The service\nWhat do you count? Failed runs'; window.__l4.state.f.M6L2_STOP = 'Turn off the trigger.'; window.__l4.go('TK'); }); await arrive(p); }],
  ['HS', 'arrival', arrive], ['HS', 'end', open], ['R1', 'arrival', arrive], ['END', 'arrival', arrive],
].filter(([id]) => LIVE.has(id)).filter((_, i) => !PART || i % PART[1] === PART[0]); // STATE_PART=0/3: every third state, so a slow test can run in parts side by side
