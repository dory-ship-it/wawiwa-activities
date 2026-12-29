// DM M8 L8: the states of every screen (the kit's tools/test-fit.mjs, check-overflow.mjs and shots.mjs read this list through
// tools/states.mjs). STATES: [screen id, state name, async (page) => {}], each from a fresh ?reset=1&screen=ID load. The
// first state of a screen is its arrival. Helpers: tools/state-helpers.mjs.
import { click, sleep, shift, pick, pick2, deck } from '../tools/state-helpers.mjs';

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
export const judge = async (p, vs) => { for (const [i, v] of vs.entries()) if (v) { await click(p, `.l8-tf-tab[data-n="${i + 1}"]`); await sleep(60); await click(p, `.l8-tf-chip[data-v="${v}"]:not([disabled])`); await sleep(60); } await sleep(700); };
const seven = async (p) => { for (let n = 1; n <= 7; n++) { await click(p, `.l8-ob-item[data-n="${n}"]`); await sleep(60); } await click(p, '[data-action="ask"]'); await sleep(200); };
const drafts = async (p, fix) => { for (let i = 0; i < 7; i++) { await click(p, `[data-got="${fix.includes(i) ? 'fix' : 'yes'}"]`); await sleep(60); } await sleep(400); };
const budget = async (p, ...ids) => { for (const id of ids) await click(p, `.l8-bp-opt[data-id="${id}"]`); await sleep(600); };
const by = (id) => async (p) => { await click(p, `.l8-bd-tab[data-id="${id}"]`); await sleep(500); };
const G = 'good', B = 'pushy';

const all = async (p, sel, ms = 60) => { const n = await p.$$eval(sel, (x) => x.length); for (let i = 0; i < n; i++) { await p.evaluate((s, k) => document.querySelectorAll(s)[k].click(), sel, i); await sleep(ms); } await sleep(600); };
const to = async (p, v) => { await p.evaluate((x) => { const r = document.querySelector('.l8-range'); r.value = x; r.dispatchEvent(new Event('input', { bubbles: true })); }, String(v)); await sleep(500); };
export const WAY = ['currency', 'create', 'group', 'different', 'job'], TRAP = ['page', 'campaigns', 'campaign', 'new', 'company'];
export const walkTo = async (p, n, last) => { for (let k = 0; k < n; k++) { await click(p, `.l8-cw-spot[data-id="${WAY[k]}"]`); await sleep(80); await click(p, '[data-action="nextStep"]'); await sleep(80); } if (last) await click(p, `.l8-cw-spot[data-id="${last}"]`); await sleep(350); };
export const TAGWAY = ['insight', 'gtm', 'pid', 'field', 'on'], TAGTRAP = ['conv', 'self', 'go', 'type', 'off'];
export const tagTo = async (p, n, last) => { for (let k = 0; k < n; k++) { await click(p, `.l8-cw-spot[data-id="${TAGWAY[k]}"]`); await sleep(80); await click(p, '[data-action="nextStep"]'); await sleep(80); } if (last) await click(p, `.l8-cw-spot[data-id="${last}"]`); await sleep(350); };
export const fillForm = async (p, vs) => { for (const [i, v] of vs.entries()) if (v) await click(p, `.l8-fo-row[data-n="${i + 1}"] [data-v="${v}"]:not([disabled])`); await sleep(200); };
const sw = async (p, ids) => { for (const id of ids) await click(p, `.l8-os-sw[data-id="${id}"]`); await click(p, '[data-action="run"]'); await sleep(300); };
const plain = (id) => [id, 'arrival', shift];
const MORE = [plain('O1'), plain('O2'), plain('O3'), ['O3', 'filled', async (p) => { await click(p, '[data-action="fill"]'); await sleep(500); }], ['O3', 'sent', async (p) => { await click(p, '[data-action="fill"]'); await click(p, '[data-action="send"]'); await sleep(500); }], plain('O4'),
  ...['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'V1', 'V2', 'WB1', 'WB2', 'WB3', 'WB4', 'CL', 'HS', 'R', 'END'].map(plain),
  plain('A1'), ...[1, 2, 3, 4].map((n) => ['A1', 'worth ' + n, (p) => to(p, n)]), plain('A2'), ...['a', 'b', 'c'].map((x) => ['A2', 'reply ' + x, async (p) => { await pick2(p, x); await sleep(500); }]), plain('A3'), ['A3', 'both turned', (p) => all(p, '.l8-tp-card .l8-btn')],
  plain('B1'), ['B1', 'split', async (p) => { await click(p, '[data-action="add"]'); await sleep(700); }], plain('B2'), ...[1, 2, 3, 4, 5, 6, 7].map((n) => ['B2', 'objective ' + n, async (p) => { await click(p, `.l8-ob-item[data-n="${n}"]`); await sleep(500); }]), ['B2', 'all seven', async (p) => { await all(p, '.l8-ob-item'); }], ['B2', 'question', seven], ['B2', 'wrong', async (p) => { await seven(p); await click(p, '.l8-ob-item[data-n="5"]'); await chk(p); }], ['B2', 'right', async (p) => { await seven(p); await click(p, '.l8-ob-item[data-n="6"]'); await chk(p); }],
  plain('B3'), ...WAY.flatMap((w, k) => [['B3', `screen ${k + 1} wrong`, (p) => walkTo(p, k, TRAP[k])], ['B3', `screen ${k + 1} right`, (p) => walkTo(p, k, w)]]), plain('B4'), ...['a', 'b', 'c'].map((x) => ['B4', 'answer ' + x, async (p) => { await pick(p, x); await sleep(500); }]),
  plain('C1'), ['C1', 'right', async (p) => { await deck(p, ['demo', 'company', 'edu', 'job', 'int']); await chk(p); }], ['C1', 'second check wrong', async (p) => { await deck(p, ['job', 'int', 'edu', 'job', 'int']); await chk(p); }], plain('C3'), ...[1, 3, 4, 5, 6, 7].map((n) => ['C3', n + ' filters', async (p) => { for (let i = 0; i < n; i++) { await p.evaluate((k) => document.querySelectorAll('.l8-ff-chip')[k].click(), i); await sleep(40); } await sleep(750); }]), plain('C4'), ['C4', 'wrong', async (p) => { await click(p, '.l8-gc-card[data-id="ret"]'); await sleep(300); }], ['C4', 'found', async (p) => { await click(p, '.l8-gc-card[data-id="look"]'); await sleep(700); }], plain('C6'), ...['a', 'b', 'c'].map((x) => ['C6', 'round 1 ' + x, async (p) => { await pick(p, x); await sleep(500); }]),
  plain('C7'), ...[1, 2, 3, 4, 5, 6].map((i) => ['C7', 'brief ' + (i + 1), async (p) => { await click(p, `.l8-dc-tab[data-i="${i}"]`); await sleep(400); }]), ['C7', 'some to fix', (p) => drafts(p, [1, 3, 6])], ['C7', 'all to fix', (p) => drafts(p, [0, 1, 2, 3, 4, 5, 6])], ['C7', 'all', (p) => drafts(p, [])], plain('E0'), ['E0', 'daily', (p) => budget(p, 'daily')], ['E0', 'total and dates', (p) => budget(p, 'total', 'dates')], ['E0', 'both and group', (p) => budget(p, 'both', 'group', 'sent')], ['E0', 'all', (p) => budget(p, 'daily', 'open', 'click')], plain('F0'), ...TAGWAY.flatMap((w, k) => [['F0', `screen ${k + 1} wrong`, (p) => tagTo(p, k, TAGTRAP[k])], ['F0', `screen ${k + 1} right`, (p) => tagTo(p, k, w)]]),
  plain('D2'), ['D2', 'right', async (p) => { await fillForm(p, ['event', 'document', 'message', 'follower']); await chk(p); }], ['D2', 'first check wrong', async (p) => { await fillForm(p, ['event', 'follower', 'message', 'document']); await chk(p); }], ['D2', 'second check wrong', async (p) => { await fillForm(p, ['event', 'follower', 'message', 'document']); await chk(p); await fillForm(p, [null, 'message', null, 'event']); await chk(p); }], plain('E1'), ...['cap', 'man'].map((x) => ['E1', x, async (p) => { await click(p, `.l8-bs-tab[data-id="${x}"]`); await sleep(1300); }]), ['E1', 'all', async (p) => { await all(p, '.l8-bs-tab'); await sleep(900); }], plain('E2'), ...['intro', 'creative', 'cta'].map((x) => ['E2', x, async (p) => { await click(p, `.l8-ap-part[data-id="${x}"]`); await sleep(300); }]), ['E2', 'all', (p) => all(p, '.l8-ap-part')],
  plain('E4'), ['E4', 'one change', (p) => sw(p, ['picture'])], ['E4', 'three changes', (p) => sw(p, ['picture', 'headline', 'button'])], ['E4', 'both runs', async (p) => { await sw(p, ['picture']); await sw(p, ['headline']); }],
  plain('F1'), ['F1', 'first check wrong', async (p) => { await fillForm(p, ['b', 'a', 'a', 'a']); await chk(p); }], ['F1', 'second check wrong', async (p) => { await fillForm(p, ['b', 'a', 'a', 'a']); await chk(p); await fillForm(p, [null, null, 'b', 'b']); await chk(p); }], ['F1', 'right', async (p) => { await fillForm(p, ['b', 'a', 'c', 'b']); await chk(p); }],
  plain('F3'), ...['a', 'b', 'c'].map((x) => ['F3', 'round 1 ' + x, async (p) => { await pick(p, x); await sleep(500); }]), plain('P1'), ...['main', 'no'].map((x) => ['P1', x, async (p) => { await click(p, `[data-id="${x}"]`); await sleep(500); }])];

// the demo hand stops at the learner's first press (pointerdown), as with a real mouse
// STATES_PART=2/5 runs every fifth state from the second: long checks split into parts that run side by side
const [part, of] = (process.env.STATES_PART || '1/1').split('/').map(Number);
const real = (list) => list.filter((_, i) => i % of === part - 1).map(([id, name, act]) => [id, name, name === 'arrival' ? act : async (p) => { await p.evaluate(() => document.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))); await act(p); }]);
export const STATES = real([
  ['C2', 'arrival', shift], ['C2', 'size', (p) => doors(p, ['size'])], ['C2', 'software', (p) => doors(p, ['software'])], ['C2', 'size, software', (p) => doors(p, ['size', 'software'])], ['C2', 'software, size', (p) => doors(p, ['software', 'size'])],
  ...OUT.flatMap((_, k) => [['C5', k ? `round ${k + 1}` : 'arrival', (p) => game(p, k)], ['C5', `round ${k + 1} miss`, (p) => game(p, k, 'miss')], ['C5', `round ${k + 1} who`, (p) => game(p, k, 'who')], ...['a', 'b', 'c'].map((f) => ['C5', `round ${k + 1} fix ${f}${f === FIX[k] ? ' right' : ''}`, (p) => game(p, k, f)])]),
  ['D1', 'arrival', shift], ...[1, 2, 3, 5, 8, 11].map((n) => ['D1', n === 11 ? 'all' : `${n} placed`, (p) => ads(p, n)]),
  ['E3', 'arrival', shift], ['E3', 'half', (p) => judge(p, [B, G])], ['E3', 'first check wrong', async (p) => { await judge(p, [B, B, G, G]); await chk(p); }], ['E3', 'second check wrong', async (p) => { await judge(p, [B, B, G, G]); await chk(p); await judge(p, [null, B, null, G]); await chk(p); }], ['E3', 'right', async (p) => { await judge(p, [B, G, G, B]); await chk(p); }], ['E3', 'right, ad 2', async (p) => { await judge(p, [B, G, G, B]); await chk(p); await click(p, '.l8-tf-tab[data-n="2"]'); await sleep(300); }],
  ['E5', 'arrival', shift], ['E5', 'chosen d', async (p) => { await click(p, '.w-opt[data-id="d"]'); await sleep(300); }], ...['a', 'b', 'c', 'd'].map((x) => ['E5', 'answer ' + x, async (p) => { await pick(p, x); await sleep(500); }]),
  ...MORE,
  ['F2', 'arrival', shift], ['F2', 'size', by('size')], ['F2', 'function', by('fn')], ['F2', 'seniority', by('level')],
]);
