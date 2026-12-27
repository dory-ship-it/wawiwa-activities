// DM M8 L1: the states of every screen (the kit's tools/test-fit.mjs, check-overflow.mjs and shots.mjs read this list through
// tools/states.mjs). STATES: [screen id, state name, async (page) => {}], each from a fresh ?reset=1&screen=ID load. The
// first state of a screen is its arrival. Helpers: tools/state-helpers.mjs.
import { click, sleep, shift } from '../tools/state-helpers.mjs';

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

export const STATES = [
  ['A1', 'arrival', shift], ['A1', 'audience', (p) => change(p, ['audience'])], ['A1', 'creative first', (p) => change(p, ['creative'])], ['A1', 'both', (p) => change(p, ['audience', 'creative'])],
  ['C1', 'arrival', shift], ...WRONG.map(([k, o]) => ['C1', `${k} wrong ${o}`, (p) => card(p, KINDS.indexOf(k), o)]), ...KINDS.map((k, i) => ['C1', `${k} right`, (p) => card(p, i + 1, 'answered')]), ['C1', 'end', (p) => card(p, 6)],
  ['G1', 'arrival', async (p) => { await shift(p); await sleep(1300); }], ['G1', 'day 2', (p) => week(p, ['leave'])], ['G1', 'day 3', (p) => week(p, ['leave', 'leave'])], ['G1', 'edited day 1', (p) => week(p, ['edit'])], ['G1', 'edited day 3', (p) => week(p, ['leave', 'leave', 'edit'])],
  ['G1', 'learned', async (p) => { await week(p, ['leave', 'leave', 'leave']); await LEARNED(p); }], ['G1', 'learned after an edit', async (p) => { await week(p, ['edit', 'restart', 'leave', 'leave', 'leave']); await LEARNED(p); }],
];
