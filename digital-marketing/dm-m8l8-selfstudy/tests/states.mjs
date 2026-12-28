// DM M8 L8: the states of every screen (the kit's tools/test-fit.mjs, check-overflow.mjs and shots.mjs read this list through
// tools/states.mjs). STATES: [screen id, state name, async (page) => {}], each from a fresh ?reset=1&screen=ID load. The
// first state of a screen is its arrival. Helpers: tools/state-helpers.mjs.
import { click, sleep, shift, pick } from '../tools/state-helpers.mjs';

const chk = async (p) => { await click(p, '[data-action="check"]:not([disabled])'); await sleep(500); };
export const doors = async (p, ids) => { for (const id of ids) { await click(p, `[data-move="${id}"]:not([disabled])`); await sleep(750); } };
export const OUT = [1, 2, 0, 3, 1], FIX = ['b', 'a', 'c', 'b', 'c'];
// the game: n rounds won, then what happens in the next one: '' its arrival, 'who' the person found, 'miss' a person who fits, a letter = that change
export const game = async (p, n, then = '') => {
  for (let k = 0; k < n; k++) { await click(p, `.l8-sl-p[data-i="${OUT[k]}"]`); await sleep(60); await click(p, `[data-fix="${FIX[k]}"]`); await sleep(60); if (k < 4) await click(p, '[data-action="nextRound"]'); await sleep(60); }
  if (then === 'miss') await click(p, `.l8-sl-p[data-i="${(OUT[n] + 1) % 4}"]`);
  else if (then) { await click(p, `.l8-sl-p[data-i="${OUT[n]}"]`); await sleep(60); if (then !== 'who') await click(p, `[data-fix="${then}"]`); }
  await sleep(850);
};
export const ads = async (p, n) => { for (let i = 0; i < n; i++) { await p.evaluate((k) => document.querySelectorAll('.l8-pf-item')[k].click(), i); await sleep(40); } await sleep(750); };
export const judge = async (p, vs) => { for (const [i, v] of vs.entries()) if (v) await click(p, `.l8-tf-post[data-n="${i + 1}"] [data-v="${v}"]:not([disabled])`); await sleep(200); };
const by = (id) => async (p) => { await click(p, `.l8-bd-tab[data-id="${id}"]`); await sleep(500); };
const G = 'good', B = 'pushy';

// the demo hand stops at the learner's first press (pointerdown), as with a real mouse
// STATES_PART=2/5 runs every fifth state from the second: long checks split into parts that run side by side
const [part, of] = (process.env.STATES_PART || '1/1').split('/').map(Number);
const real = (list) => list.filter((_, i) => i % of === part - 1).map(([id, name, act]) => [id, name, name === 'arrival' ? act : async (p) => { await p.evaluate(() => document.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))); await act(p); }]);
export const STATES = real([
  ['C2', 'arrival', shift], ['C2', 'size', (p) => doors(p, ['size'])], ['C2', 'software', (p) => doors(p, ['software'])], ['C2', 'size, software', (p) => doors(p, ['size', 'software'])], ['C2', 'software, size', (p) => doors(p, ['software', 'size'])],
  ...OUT.flatMap((_, k) => [['C5', k ? `round ${k + 1}` : 'arrival', (p) => game(p, k)], ['C5', `round ${k + 1} miss`, (p) => game(p, k, 'miss')], ['C5', `round ${k + 1} who`, (p) => game(p, k, 'who')], ...['a', 'b', 'c'].map((f) => ['C5', `round ${k + 1} fix ${f}${f === FIX[k] ? ' right' : ''}`, (p) => game(p, k, f)])]),
  ['D1', 'arrival', shift], ...[1, 2, 3, 5, 8, 11].map((n) => ['D1', n === 11 ? 'all' : `${n} placed`, (p) => ads(p, n)]),
  ['E3', 'arrival', shift], ['E3', 'half', (p) => judge(p, [B, G])], ['E3', 'first check wrong', async (p) => { await judge(p, [B, B, G, G]); await chk(p); }], ['E3', 'second check wrong', async (p) => { await judge(p, [B, B, G, G]); await chk(p); await judge(p, [null, B, null, G]); await chk(p); }], ['E3', 'right', async (p) => { await judge(p, [B, G, G, B]); await chk(p); }],
  ['E5', 'arrival', shift], ...['a', 'b', 'c', 'd'].map((x) => ['E5', 'answer ' + x, async (p) => { await pick(p, x); await sleep(500); }]),
  ['F2', 'arrival', shift], ['F2', 'size', by('size')], ['F2', 'function', by('fn')], ['F2', 'seniority', by('level')],
]);
