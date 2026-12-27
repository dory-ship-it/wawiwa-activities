// DM M7 L3: the states of every screen (the kit's tools/test-fit.mjs, check-overflow.mjs and shots.mjs read this list through
// tools/states.mjs). STATES: [screen id, state name, async (page) => {}], each from a fresh ?reset=1&screen=ID load. The
// first state of a screen is its arrival. Helpers: tools/state-helpers.mjs.
import { click, sleep, shift, pick, nextRound, fields, tile, dimension, openWorkbook } from '../tools/state-helpers.mjs';

// B4: play to the next weak moment
const toWeak = async (p) => { await p.waitForSelector('.m7-rg-opt', { timeout: 12000 }); await sleep(600); };
const REPAIRS = ['cake', 'top', 'own', 'key'];
// play(p, n, last): repair the first n moments, then stop at the next one; last 'fixed' = before playing again
export const play = async (p, n, last = '') => {
  await click(p, '[data-action="playReel"]');
  for (let i = 0; i < n; i++) {
    await toWeak(p); await click(p, `.m7-rg-opt[data-id="${REPAIRS[i]}"]`); await sleep(150);
    if (last === 'fixed' && i === n - 1) return;
    await click(p, '[data-action="again"]');
  }
  if (n === 4) { await p.waitForSelector('.m7-rg-line', { timeout: 14000 }); await sleep(600); } else await toWeak(p);
};
export const look = async (p, ids) => { for (const id of ids) { await click(p, `.m7-look[data-id="${id}"]`); await sleep(120); } await sleep(700); };
export const LOOKS = ['filter', 'columns', 'checker', 'diagonals', 'rows', 'highlights'];
export const post = async (p, n) => { for (let i = 0; i < n; i++) { await click(p, '[data-action="post"]'); await sleep(560); } };
export const place = async (p, pairs) => { for (const [c, s] of pairs) { await click(p, `.m7-sf-chip[data-id="${c}"]`); await sleep(60); await click(p, `.m7-sf-slot[data-id="${s}"]`); await sleep(60); } };
export const check = async (p) => { await click(p, '[data-action="check"]:not([disabled])'); await sleep(400); };
export const RIGHT = [['c3', 'name'], ['c5', 'bio'], ['c1', 'caption']];

const none = async () => {};
export const seq = async (p, sels, ms = 150) => { await sleep(300); await shift(p); for (const q of sels) { await click(p, q); await sleep(ms); } await sleep(400); };
export const PLACES = ['home', 'reels', 'messages', 'search', 'profile', 'plus'];
// A1: the + is only on Home, so the walk goes back there for it
export const tour = async (p, ids) => { await sleep(300); await shift(p); for (const id of ids) { if (id === 'plus') await click(p, '.m7-pt-tab[data-id="home"]'); await click(p, `[data-tour] button[data-id="${id}"]`); await sleep(120); } await sleep(400); };
export const STICKERS = ['location', 'mention', 'hashtag', 'poll', 'question', 'addyours', 'countdown', 'link'];
export const SIX = ['first', 'clear', 'keywords', 'emojis', 'cta', 'contact'];
export const turn = async (p, ids) => { await sleep(300); await shift(p); for (const id of ids) { await click(p, `.m7-tc-card[data-id="${id}"] .m7-tc-front`); await sleep(120); } await sleep(600); };
export const REELS4 = ['fun', 'how', 'dawn', 'ugc'], THREE = ['watch', 'gym', 'cook'];
export const rounds = async (p, ids) => { for (const [i, id] of ids.entries()) { if (i) await nextRound(p); await pick(p, id); await sleep(200); } };
export const mark = async (p, pairs) => { await sleep(300); await shift(p); for (const [m, t] of pairs) { await click(p, `.w-hl-pen[data-mk="${m}"]`); await click(p, `.w-hl-s[data-id="${t}"]`); await sleep(200); } };
export const BIO = [['what', 's2'], ['diff', 's3'], ['cta', 's4']];
export const tags = async (p, ids) => { await sleep(300); await shift(p); for (const id of ids) { await click(p, `.m7-tp-chip[data-id="${id}"]`); await sleep(60); } };
export const nextQ = (p) => click(p, '[data-action="nextQuestion"]');
export const questions = async (p, ids) => { for (const [i, id] of ids.entries()) { if (i) await nextQ(p); await pick(p, id); await sleep(300); } };
export const map = async (p, n) => { await sleep(300); await shift(p); for (let i = 0; i < n; i++) { await dimension(p, i); await sleep(200); if (i < n - 1) await click(p, '[data-action="allDimensions"]'); } await sleep(400); };
export const rowsOpen = (p, n) => p.evaluate((k) => [...document.querySelectorAll('.w-ot [aria-expanded="false"]')].slice(0, k).forEach((b) => b.click()), n).then(() => sleep(500));
export const yes = async (p, n) => { await sleep(300); await shift(p); for (let i = 1; i <= n; i++) { await tile(p, i, ['y']); await sleep(150); } };
export const STICK = { orders: 3, flavour: 4, photos: 1, near: 2 };

export const STATES = [
  ['O1', 'arrival', none],
  ['O2', 'today', shift], ['O2', 'lesson 4 open', async (p) => { await shift(p); await click(p, '.w-map-tab[data-station="l4"]'); }],
  ['O3', 'arrival', shift], ['O3', 'all filled', (p) => seq(p, ['[data-stage="adds"]', '[data-stage="feeds"]'], 700)],
  ['O4', 'arrival', shift], ['O4', 'goal 7 open', async (p) => { await shift(p); await click(p, '.w-goal[data-goal="g7"]'); }],
  ...['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'B0', 'CL', 'HS', 'R', 'END'].map((id) => [id, 'arrival', none]),
  ...['WB1', 'WB2', 'WB3', 'WB4'].flatMap((id) => [[id, 'before', none], [id, 'opened', openWorkbook]]),
  ['A1', 'home', shift], ...PLACES.slice(1).map((id) => ['A1', id, (p) => tour(p, [id])]), ['A1', 'all seen', (p) => tour(p, PLACES)],
  ['V1', 'closed', none], ['V2', 'closed', none],
  ['A2', 'arrival', none], ['A2', 'right', (p) => pick(p, 'c')], ['A2', 'wrong', (p) => pick(p, 'b')],
  ['B1', 'arrival', shift], ...STICKERS.map((id) => ['B1', id, (p) => tour(p, [id])]), ['B1', 'all seen', (p) => tour(p, STICKERS)],
  ['B2', 'arrival', shift], ['B2', 'one wrong', (p) => fields(p, { orders: 1, flavour: 4, photos: 3, near: 2 })], ['B2', 'right', (p) => fields(p, STICK)],
  ['B3', 'arrival', shift], ['B3', 'one turned', (p) => turn(p, ['fun'])], ['B3', 'all turned', (p) => turn(p, REELS4)], ['B3', 'one kept', async (p) => { await turn(p, REELS4); await click(p, '.m7-tc-card[data-id="dawn"] .m7-tc-keep'); }],
  ['B5', 'arrival', shift], ['B5', 'first right', (p) => rounds(p, ['b'])], ['B5', 'second wrong', (p) => rounds(p, ['b', 'b'])], ['B5', 'all answered', (p) => rounds(p, ['b', 'a', 'c'])],
  ['C1', 'arrival', none], ['C1', 'answered', async (p) => { await click(p, '.w-opt[data-id="a"]'); await sleep(300); }],
  ['C2', 'arrival', shift], ...SIX.map((id) => ['C2', id, (p) => tour(p, [id])]), ['C2', 'all seen', (p) => tour(p, SIX)],
  ['C3', 'arrival', shift], ['C3', 'all marked', (p) => mark(p, BIO)], ['C3', 'one wrong', async (p) => { await mark(p, [['what', 's1'], ['diff', 's3'], ['cta', 's4']]); await check(p); await sleep(900); }], ['C3', 'right', async (p) => { await mark(p, BIO); await check(p); }],
  ['D3', 'arrival', none], ['D3', 'phone', (p) => seq(p, ['.w-main [data-id="phone"]'])], ['D3', 'photographer', (p) => seq(p, ['.w-main [data-id="pro"]'])],
  ['E3', 'arrival', shift], ['E3', 'three chosen', (p) => tags(p, ['t1', 't2', 't4'])], ['E3', 'first check wrong', async (p) => { await tags(p, ['t1', 't2', 't4']); await check(p); }], ['E3', 'right', async (p) => { await tags(p, ['t1', 't3', 't5']); await check(p); }], ['E3', 'none', async (p) => { await tags(p, ['t8']); await check(p); }], ['E3', 'shown', async (p) => { await tags(p, ['t1', 't2', 't4']); await check(p); await tags(p, ['t6']); await check(p); }],
  ['F1', 'arrival', shift], ['F1', 'one turned', (p) => turn(p, ['watch'])], ['F1', 'all turned', (p) => turn(p, THREE)],
  ['F2', 'arrival', none], ['F2', 'right', (p) => pick(p, 'a')], ['F2', 'wrong', (p) => pick(p, 'b')],
  ['F3', 'arrival', none], ['F3', 'right', (p) => pick(p, 'c')], ['F3', 'wrong', (p) => pick(p, 'a')],
  ['G1', 'arrival', shift], ['G1', 'one open', (p) => map(p, 1)], ['G1', 'all open', async (p) => { await map(p, 4); await click(p, '[data-action="allDimensions"]'); }],
  ['G2', 'question 1', none], ['G2', 'question 1 right', (p) => questions(p, ['c'])], ['G2', 'question 2 wrong', (p) => questions(p, ['c', 'b'])], ['G2', 'question 3 right', (p) => questions(p, ['c', 'a', 'b'])],
  ['G3', 'arrival', shift], ['G3', 'all open', (p) => rowsOpen(p, 6)],
  ['G4', 'arrival', shift], ['G4', 'tile 1 open', (p) => seq(p, ['.d-tile-head[data-tile="1"]'])], ['G4', 'all answered', (p) => yes(p, 5)],
  ['B4', 'arrival', shift],
  ...[0, 1, 2, 3].map((n) => ['B4', `leaves ${n + 1}`, (p) => play(p, n)]),
  ['B4', 'wrong repair', async (p) => { await play(p, 0); await click(p, '.m7-rg-opt[data-id="logo"]'); await sleep(200); }],
  ...[1, 2, 3, 4].map((n) => ['B4', `repaired ${n}`, (p) => play(p, n, 'fixed')]),
  ['B4', 'end', (p) => play(p, 4)],
  ['D1', 'arrival', shift],
  ...LOOKS.map((id, i) => ['D1', id, (p) => look(p, LOOKS.slice(0, i + 1))]),
  ['D2', 'arrival', shift],
  ...[1, 2, 3, 4].map((n) => ['D2', `post ${n}`, (p) => post(p, n)]),
  ['E2', 'arrival', shift],
  ['E2', 'all placed', (p) => place(p, RIGHT)],
  ['E2', 'first check wrong', async (p) => { await place(p, [['c6', 'name'], ['c5', 'bio'], ['c2', 'caption']]); await check(p); }],
  ['E2', 'right', async (p) => { await place(p, RIGHT); await check(p); await sleep(2200); }],
  ['E2', 'shown', async (p) => { await place(p, [['c6', 'name'], ['c5', 'bio'], ['c2', 'caption']]); await check(p); await place(p, [['c4', 'name'], ['c2', 'caption']]); await check(p); await sleep(2200); }],
];
