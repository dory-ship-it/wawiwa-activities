// DM M6 L2: the states of every screen (the kit's tools/test-fit.mjs, check-overflow.mjs and shots.mjs read this list
// through tools/states.mjs). STATES: [screen id, state name, async (page) => {}], each from a fresh ?reset=1&screen=ID
// load. The first state of a screen is its arrival. Helpers: tools/state-helpers.mjs.
import { shift, click, clickAll, sleep, openWorkbook, pick, pick2, nextRound, toStop, stop, resume, deck } from '../tools/state-helpers.mjs';

// A2: decide for the first k people with their right answers (or the opposite), then go on
export const decide = async (p, acts, goOn = acts.length) => { for (const [i, a] of acts.entries()) { await click(p, `[data-action="${a}"]`); await sleep(120); if (i < goOn) { await click(p, '[data-action="nextPerson"]'); await sleep(120); } } };
export const RIGHT = ['pass', 'pay', 'pass', 'pay'];
// B1: open tab n (1 to 8)
export const tabN = async (p, n) => { await click(p, `.m6-st-tab:nth-of-type(${n})`); await sleep(400); };
export const checkBtn = async (p) => { await click(p, '[data-action="check"]:not([disabled])'); await sleep(400); };
// G2: each fact (card n) on its keyword
export const flags = async (p, pairs) => { for (const [n, id] of pairs) { await click(p, `.m6-ff-fact[data-n="${n}"]`); await sleep(60); await click(p, `.m6-ff-row[data-id="${id}"]`); await sleep(60); } };
export const FACTS = [[1, 'meat'], [2, 'online'], [3, 'barcelona'], [4, 'kids']];
export const rowPick = async (p, id) => { await click(p, `.m-rt-row[data-id="${id}"]`); await checkBtn(p); };
export const nextQ = (p) => click(p, '[data-action="nextQuestion"]');
const round = async (p, id) => { await pick(p, id); await sleep(200); };

export const STATES = [
  /* Opening */
  ['O1', 'title', async () => {}],
  ['O2', 'today open', shift],
  ['O2', 'lesson 5 open', async (p) => { await shift(p); await click(p, '.w-map-tab[data-station="l5"]'); }],
  ['O3', 'arrival', shift],
  ['O3', 'answered', async (p) => { await shift(p); await click(p, '.m6-bl-opt'); await sleep(200); }],
  ['O4', 'arrival', shift],
  ['O4', 'all open', async (p) => { await shift(p); await clickAll(p, '.w-goal'); await sleep(300); }],
  /* 1. Every click costs */
  ['W1', 'opener', async () => {}],
  ['A1', 'arrival', shift],
  ['A1', 'research, today', async (p) => { await shift(p); await click(p, '.m4-sp-next'); await sleep(500); }],
  ['A1', 'last stage', async (p) => { await shift(p); for (let i = 0; i < 4; i++) { await click(p, '.m4-sp-next'); await sleep(250); } await sleep(400); }],
  ['O3', 'no sheet', async (p) => { await shift(p); await click(p, '.m6-bl-opt:last-of-type'); await sleep(200); }],
  ['A2', 'arrival', shift],
  ['A2', 'wrong ending', async (p) => { await shift(p); await decide(p, RIGHT); await click(p, '.m6-cs-card [data-id="b"]'); await sleep(300); }],
  ['A2', 'person 1 passed', async (p) => { await shift(p); await decide(p, ['pass'], 0); }],
  ['A2', 'person 2 let go', async (p) => { await shift(p); await decide(p, ['pass', 'pass'], 1); }],
  ['A2', 'person 3 paid', async (p) => { await shift(p); await decide(p, ['pass', 'pay', 'pay'], 2); }],
  ['A2', 'person 4 paid', async (p) => { await shift(p); await decide(p, RIGHT, 3); }],
  ['A2', 'finished', async (p) => { await shift(p); await decide(p, RIGHT); await click(p, '.m6-cs-card [data-id="a"]'); await sleep(300); }],
  ['A3', 'arrival', shift],
  ['A3', 'all open', async (p) => { await shift(p); await clickAll(p, '.w-ot-open'); await sleep(400); }],
  /* 2. Eight sources */
  ['W2', 'opener', async () => {}],
  ...['Product', 'Place', 'Transactional', 'Your brand', 'Competitor', 'Jargon', 'Problem', 'Question'].map((name, i) => ['B1', i ? name : 'arrival', async (p) => { await shift(p); if (i) await tabN(p, i + 1); else await sleep(400); }]),
  ['B1', 'all open', async (p) => { await shift(p); for (let n = 1; n <= 8; n++) await tabN(p, n); }],
  ['B2', 'arrival', shift],
  ['B2', 'round 1 wrong', async (p) => { await shift(p); await round(p, 'a'); }],
  ['B2', 'round 3 right', async (p) => { await shift(p); for (const id of ['b', 'c']) { await round(p, id); await nextRound(p); } await round(p, 'd'); }],
  /* 3. Buying intent */
  ['W3', 'opener', async () => {}],
  ['V1', 'closed', async () => {}],
  ['V1', 'stop 1', toStop],
  ['V1', 'stop 1 right', async (p) => stop(p, 'b')],
  ['V1', 'stop 2', async (p) => { await stop(p, 'b'); await resume(p); await sleep(300); await toStop(p); }],
  ['C1', 'first', async () => {}],
  ['C1', 'first right', async (p) => pick2(p, 'b')],
  ['C1', 'second wrong', async (p) => { await pick2(p, 'b'); await nextRound(p); await pick2(p, 'a'); }],
  ['WB1', 'before', async () => {}],
  ['WB1', 'opened', openWorkbook],
  /* 4. One ad test */
  ['W4', 'opener', async () => {}],
  ['V2', 'closed', async () => {}],
  ['D1', 'cover', async () => {}],
  ['D2', 'arrival', async () => {}],
  ['D2', 'guessed', async (p) => { await click(p, '.w-guess[data-id="b"]'); await sleep(300); }],
  ['WB2', 'before', async () => {}],
  ['WB2', 'opened', openWorkbook],
  /* 5. In or out */
  ['W5', 'opener', async () => {}],
  ['E1', 'three answers', async (p) => { await shift(p); await sleep(1500); }],
  ...[1, 2, 3, 4, 5, 6].map((n) => ['E4', 'tab ' + n, async (p) => { await shift(p); await tabN(p, n); }]),
  ['E2', 'arrival', shift],
  ['E2', 'all placed', async (p) => { await shift(p); await deck(p, ['fits', 'other', 'out', 'fits', 'other', 'out', 'fits', 'fits']); }],
  ['E2', 'first check, two wrong', async (p) => { await shift(p); await deck(p, ['fits', 'fits', 'out', 'fits', 'out', 'out', 'fits', 'fits']); await checkBtn(p); }],
  ['E2', 'right', async (p) => { await shift(p); await deck(p, ['fits', 'other', 'out', 'fits', 'other', 'out', 'fits', 'fits']); await checkBtn(p); }],
  ['E3', 'arrival', shift],
  ['E3', 'round 3 wrong', async (p) => { await shift(p); for (const id of ['a', 'b']) { await round(p, id); await nextRound(p); } await round(p, 'a'); }],
  ['E3', 'round 4 right', async (p) => { await shift(p); for (const id of ['a', 'b', 'c']) { await round(p, id); await nextRound(p); } await round(p, 'a'); }],
  ['WB3', 'before', async () => {}],
  ['WB3', 'opened', openWorkbook],
  /* 6. Meet Sam */
  ['W6', 'opener', async () => {}],
  ['G1', 'the case', shift],
  ['G2', 'arrival', shift],
  ['G2', 'all placed', async (p) => { await shift(p); await flags(p, FACTS); }],
  ['G2', 'first check, two back', async (p) => { await shift(p); await flags(p, [[1, 'vegan'], [2, 'online'], [3, 'near'], [4, 'kids']]); await checkBtn(p); }],
  ['G2', 'second check, shown', async (p) => { await shift(p); await flags(p, [[1, 'vegan'], [2, 'online'], [3, 'near'], [4, 'kids']]); await checkBtn(p); await flags(p, [[1, 'vegan'], [3, 'near']]); await checkBtn(p); }],
  ['G2', 'right', async (p) => { await shift(p); await flags(p, FACTS); await checkBtn(p); }],
  /* 7. The planner */
  ['W7', 'opener', async () => {}],
  ['V3', 'closed', async () => {}],
  ['F1', 'arrival', shift],
  ['F1', 'question 1 wrong', async (p) => { await shift(p); await rowPick(p, 'b'); }],
  ['F1', 'question 3 right', async (p) => { await shift(p); for (const id of ['a', 'b']) { await rowPick(p, id); await nextRound(p); } await rowPick(p, 'c'); }],
  ['F2', 'arrival', shift],
  ['F2', 'all open', async (p) => { await shift(p); await clickAll(p, '.w-ot-open'); await sleep(400); }],
  ['F3', 'question 1', async () => {}],
  ['F3', 'question 1 right', async (p) => { await pick(p, 'b'); await sleep(1200); }],
  ['F3', 'question 2 wrong', async (p) => { await pick(p, 'b'); await nextQ(p); await pick(p, 'b'); await sleep(1200); }],
  ['WB4', 'before', async () => {}],
  ['WB4', 'opened', openWorkbook],
  ['CL', 'closing', async () => {}],
  ['HS', 'arrival', async () => {}],
  ['HS', 'opened', openWorkbook],
  ['R', 'result', async () => {}],
  ['END', 'end', async () => {}],
];
