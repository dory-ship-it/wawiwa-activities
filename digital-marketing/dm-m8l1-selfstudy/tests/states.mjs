// DM M8 L1: the states of every screen (the kit's tools/test-fit.mjs, check-overflow.mjs and shots.mjs read this list through
// tools/states.mjs). STATES: [screen id, state name, async (page) => {}], each from a fresh ?reset=1&screen=ID load. The
// first state of a screen is its arrival. Helpers: tools/state-helpers.mjs.
import { click, sleep, shift, openWorkbook, deck, nextRound, stop, resume, toEnd, toStop, clickAll, pick } from '../tools/state-helpers.mjs';

// A1: play one change and wait for its result
export const change = async (p, ids) => { for (const id of ids) { await click(p, `.m8-fs-test[data-id="${id}"]:not([disabled])`); await p.waitForSelector(`.m8-fs-test[data-id="${id}"][data-state]:not([disabled])`, { timeout: 9000 }); await sleep(300); } await sleep(600); };
// C1: n kinds answered right, then the next one open; wrong = an option tried on it
export const KINDS = ['demo', 'place', 'int', 'beh', 'page', 'lists'];
const opt = (p, id) => click(p, `.m8-cc-opt[data-id="${id}"]`);
export const card = async (p, n, more = '') => {
  for (let i = 0; i < n; i++) { await opt(p, 'b'); await sleep(80); if (more === 'answered' && i === n - 1) break; await click(p, '[data-action="nextKind"]'); await sleep(80); }
  if (more && more !== 'answered') await opt(p, more);
  await sleep(750);
};
const WRONG = [['demo', 'a'], ['demo', 'c'], ['place', 'a'], ['int', 'a'], ['int', 'c'], ['beh', 'a'], ['page', 'a'], ['lists', 'a']];
// G1: press the listed buttons, one after another
export const week = async (p, acts) => { for (const a of acts) { await click(p, `[data-action="${a}"]`); await sleep(150); } await sleep(1300); };
const LEARNED = async (p) => { await p.waitForSelector('[data-action="other"]', { timeout: 12000 }); await sleep(1300); };

export const rounds = async (p, ids) => { for (const [i, id] of ids.entries()) { if (i) await nextRound(p); await pick(p, id); await sleep(200); } };
// the other own types
export const fix = async (p, n, only = '') => { for (let i = 0; i < n; i++) { await click(p, '[data-action="fix"]:not([hidden])'); await sleep(only === 'fresh' && i === n - 1 ? 400 : 1400); } };
export const marks = async (p, ids) => { for (const id of ids) await click(p, `.m8-mm-spot[data-id="${id}"]`); };
const chk = (p) => click(p, '[data-action="check"]:not([disabled])');
const RIGHT = ['river', 'mill', 'ind'];
export const each = (sel, wait = 60) => async (p) => { const n = await p.evaluate((q) => document.querySelectorAll(q).length, sel); for (let i = 0; i < n; i++) { await p.evaluate((q, k) => document.querySelectorAll(q)[k].click(), sel, i); await sleep(wait); } await sleep(450); };
const nth = (sel, i) => async (p) => { await p.evaluate((q, k) => document.querySelectorAll(q)[k].click(), sel, i); await sleep(500); };
export const slideTo = async (p, sel, v) => { await p.evaluate((q, x) => { const r = document.querySelector(q); r.value = String(x); r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true })); }, sel, v); await sleep(500); };
export const cells = async (p, ks) => { await click(p, '.m8-rf-gap'); for (const k of ks) await click(p, `.m8-rf-opt[data-k="${k}"]`); };
const steps = async (p, n) => { for (let i = 0; i < n; i++) await click(p, '.m4-sp-next'); await sleep(450); };
const race = async (p, id = 'fast') => { await click(p, `[data-action="race"][data-id="${id}"]`); await p.waitForFunction(() => document.querySelector('.w-next').dataset.locked === 'false', { timeout: 9000 }); await sleep(500); };
export const answers = async (p, ids) => { for (let i = 0; i < ids.length; i++) { await pick(p, ids[i]); await sleep(300); if (i < ids.length - 1) { const n = await p.$('[data-action="nextRound"], [data-action="nextQuestion"]'); if (n) { await p.evaluate((e) => e.click(), n); await sleep(200); } } } await sleep(700); };
// E4: one guess for each client in turn
const guess = async (p, vs) => { for (const [i, v] of vs.entries()) { if (i) await click(p, '[data-action="nextClient"]'); await slideTo(p, '.m5-range', v); await click(p, '[data-action="check"]:not([disabled])'); await sleep(700); } };
const sheet = async (p, v) => { await clickAll(p, `.m5-cs-chip[data-v="${v}"]`); await sleep(400); };
const A2OK = ['meta', 'search', 'linkedin', 'meta', 'search'];
const vid = (id, n, right, wrongs) => [[id, 'poster', shift], [id, 'stop 1', toStop], ...wrongs.map((w) => [id, 'stop 1 ' + w, (p) => stop(p, w)]), [id, 'stop 2', async (p) => { await stop(p, right); await resume(p); await toStop(p); }]];

const ALL = [
  ['O1', 'arrival', shift], ['O2', 'arrival', shift], ['O2', 'other platforms', async (p) => { await clickAll(p, '[data-station="l7"]'); await sleep(400); }],
  ['O3', 'arrival', shift], ['O3', 'all open', async (p) => { for (let i = 0; i < 2; i++) { await click(p, '.w-main button[aria-expanded="false"]'); await sleep(300); } await sleep(400); }], ['O4', 'arrival', shift], ['O4', 'all', async (p) => { await clickAll(p, '.w-goal'); await sleep(400); }],
  ...['W1', 'W2', 'W3', 'W4', 'W5', 'W6'].map((id) => [id, 'arrival', async (p) => { await shift(p); await sleep(900); }]),
  ...vid('V1', 1, 'b', ['a', 'b', 'c']), ...vid('V2', 2, 'b', ['a', 'b', 'c']),
  ['A2', 'arrival', shift], ['A2', 'placed', (p) => deck(p, A2OK)], ['A2', 'right', async (p) => { await deck(p, A2OK); await chk(p); await sleep(500); }], ['A2', 'wrong once', async (p) => { await deck(p, ['meta', 'meta', 'linkedin', 'meta', 'meta']); await chk(p); await sleep(500); }], ['A2', 'one wrong', async (p) => { await deck(p, ['meta', 'search', 'linkedin', 'meta', 'meta']); await chk(p); await sleep(500); }], ['A2', 'wrong twice', async (p) => { await deck(p, ['meta', 'meta', 'linkedin', 'meta', 'meta']); await chk(p); await deck(p, ['meta', 'meta']); await chk(p); await sleep(500); }],
  ['A3', 'arrival', async (p) => { await shift(p); await sleep(1600); }], ['A3', 'cases', async (p) => { await click(p, '[data-action="caseToggle"]'); await sleep(1600); }],
  ['A4', 'arrival', shift], ['A4', 'step 3', (p) => steps(p, 2)], ['A4', 'last', (p) => steps(p, 4)],
  ...['WB1', 'WB2', 'WB3', 'WB4', 'HS'].flatMap((id) => [[id, 'arrival', shift], [id, 'opened', async (p) => { await openWorkbook(p); await sleep(300); }]]),
  ['B1', 'arrival', shift], ['B1', 'fixed 1 fresh', (p) => fix(p, 1, 'fresh')], ['B1', 'fixed 2', (p) => fix(p, 2)], ['B1', 'fixed 3', (p) => fix(p, 3)], ['B1', 'done', (p) => fix(p, 4)],
  ['B2', 'arrival', shift], ...['a', 'b', 'c'].map((o) => ['B2', 'answer ' + o, async (p) => { await pick(p, o); await sleep(400); }]),
  ['C2', 'arrival', shift], ['C2', 'marked', (p) => marks(p, RIGHT)], ['C2', 'right', async (p) => { await marks(p, RIGHT); await chk(p); await sleep(400); }], ['C2', 'wrong once', async (p) => { await marks(p, ['river', 'centre', 'uni']); await chk(p); await sleep(400); }], ['C2', 'wrong twice', async (p) => { await marks(p, ['river', 'centre', 'uni']); await chk(p); await marks(p, ['centre', 'uni']); await chk(p); await sleep(400); }],
  ['C3', 'arrival', shift], ...['a', 'b', 'c'].map((o) => ['C3', 'answer ' + o, async (p) => { await clickAll(p, `.w-main [data-id="${o}"]`); await chk(p); await sleep(500); }]),
  ['D1', 'arrival', shift], ...[1, 2, 3, 4].map((i) => ['D1', 'moment ' + (i + 1), nth('.m8-dp-when', i)]), ['D1', 'all', each('.m8-dp-when')],
  ['D2', 'arrival', shift], ['D2', 'today', (p) => slideTo(p, '.m5-range', 1)],
  ['D3', 'arrival', shift], ...['a', 'b', 'c'].map((o) => ['D3', 'round 1 ' + o, async (p) => { await rounds(p, [o]); await sleep(300); }]), ...['a', 'b', 'c'].map((o) => ['D3', 'round 2 ' + o, async (p) => { await rounds(p, ['b', o]); await sleep(300); }]), ...['a', 'b', 'c'].map((o) => ['D3', 'round 3 ' + o, async (p) => { await rounds(p, ['b', 'c', o]); await sleep(300); }]),
  ['E1', 'arrival', shift], ['E1', 'end', (p) => race(p)], ['E1', 'end wrong', (p) => race(p, 'slow')],
  ['E2', 'arrival', shift], ['E2', 'one', nth('.m8-py-front', 0)], ['E2', 'all', each('.m8-py-front')],
  ['E3', 'arrival', shift], ...[0, 1, 2, 3].map((i) => ['E3', 'point ' + (i + 1), nth('.m5-cp-spot', i)]), ['E3', 'all', each('.m5-cp-spot')],
  ['E4', 'arrival', shift], ['E4', 'low', (p) => guess(p, [10])], ['E4', 'high', (p) => guess(p, [150])], ['E4', 'near', (p) => guess(p, [55])], ['E4', 'client 2', async (p) => { await guess(p, [55]); await click(p, '[data-action="nextClient"]'); await sleep(300); }], ['E4', 'end low', (p) => guess(p, [55, 30])], ['E4', 'end', (p) => guess(p, [55, 145])],
  ['E5', 'arrival', shift], ...['bacb'].flatMap((k) => [0, 1, 2, 3].flatMap((i) => ['a', 'b', 'c'].map((o) => ['E5', `question ${i + 1} ${o}`, (p) => answers(p, [...k.slice(0, i), o])]))),
  ['F1', 'arrival', shift], ['F1', 'vertical', nth('.m8-sc-btn', 1)], ['F1', 'full', each('.m8-sc-btn')],
  ['F2', 'arrival', shift], ['F2', 'cell open', async (p) => { await click(p, '.m8-rf-gap'); await sleep(300); }], ['F2', 'last cell', async (p) => { await cells(p, [1, 0, 2]); await sleep(300); }], ['F2', 'filled', (p) => cells(p, [1, 0, 2, 1])], ['F2', 'right', async (p) => { await cells(p, [1, 0, 2, 1]); await chk(p); await sleep(400); }], ...[[0, 0, 2, 1], [1, 1, 2, 1], [1, 0, 0, 1], [1, 0, 2, 0]].map((k, i) => ['F2', 'wrong ' + (i + 1), async (p) => { await cells(p, k); await chk(p); await sleep(400); }]), ['F2', 'wrong twice', async (p) => { await cells(p, [0, 1, 0, 0]); await chk(p); await cells(p, [0, 1, 0, 0]); await chk(p); await sleep(400); }],
  ['F3', 'arrival', shift], ...['a', 'b', 'c'].map((o) => ['F3', 'answer ' + o, async (p) => { await pick(p, o); await sleep(400); }]),
  ['F4', 'arrival', shift], ...[1, 2, 3].map((i) => ['F4', 'style ' + (i + 1), nth('.m8-as-opt', i)]), ['F4', 'all', each('.m8-as-opt')],
  ['F5', 'arrival', shift], ['F5', 'done', (p) => sheet(p, 'done')], ['F5', 'gaps', (p) => sheet(p, 'gap')],
  ['CL', 'arrival', async (p) => { await shift(p); await sleep(900); }], ['R', 'arrival', async (p) => { await shift(p); await sleep(900); }], ['END', 'arrival', async (p) => { await shift(p); await sleep(900); }],
  ['A1', 'arrival', shift], ['A1', 'audience', (p) => change(p, ['audience'])], ['A1', 'creative first', (p) => change(p, ['creative'])], ['A1', 'both', (p) => change(p, ['audience', 'creative'])],
  ['C1', 'arrival', shift], ...WRONG.map(([k, o]) => ['C1', `${k} wrong ${o}`, (p) => card(p, KINDS.indexOf(k), o)]), ...KINDS.map((k, i) => ['C1', `${k} right`, (p) => card(p, i + 1, 'answered')]), ['C1', 'end', (p) => card(p, 6)],
  ['G1', 'arrival', async (p) => { await shift(p); await sleep(1300); }], ['G1', 'day 2', (p) => week(p, ['leave'])], ['G1', 'day 3', (p) => week(p, ['leave', 'leave'])], ['G1', 'edited day 1', (p) => week(p, ['edit'])], ['G1', 'edited day 3', (p) => week(p, ['leave', 'leave', 'edit'])],
  ['G1', 'learned', async (p) => { await week(p, ['leave', 'leave', 'leave']); await LEARNED(p); }], ['G1', 'learned after an edit', async (p) => { await week(p, ['edit', 'restart', 'leave', 'leave', 'leave']); await LEARNED(p); }],
];
// a learner's first key or click stops the demo hand: every state starts with one
export const STATES = ALL.map(([id, name, act]) => [id, name, async (p) => { await shift(p); await act(p); }]);
