// DM M4 L1: the states of every screen (the kit's tools/test-fit.mjs, check-overflow.mjs and shots.mjs read this list
// through tools/states.mjs). STATES: [screen id, state name, async (page) => {}], each from a fresh ?reset=1&screen=ID
// load. The first state of a screen is its arrival. Helpers: tools/state-helpers.mjs. Chapters are added as they are built.
import { shift, click, clickAll, toEnd, deck, pick2, nextRound, sleep, fields, toStop, stop } from '../tools/state-helpers.mjs';

// A2: the right piles in card order (1 to 10); one wrong (card 4 to person) for the first-Check state
const A2_RIGHT = ['person', 'assistant', 'system', 'system', 'person', 'person', 'system', 'person', 'system', 'person'];
const A2_ONE_WRONG = ['person', 'assistant', 'system', 'person', 'person', 'person', 'system', 'person', 'system', 'person'];
const check = (p) => click(p, '[data-action="check"]:not([disabled])');
// B0, memory pairs: turn both faces of pair k
async function pair(p, id) { await click(p, `.w-mp-card[data-item="${id}"][data-side="0"]`); await click(p, `.w-mp-card[data-item="${id}"][data-side="1"]`); await sleep(1400); }
const back = (p) => click(p, '[data-action="revealBack"]');
// B1: the six right answers
const B1 = ['b', 'a', 'c', 'c', 'b', 'a'];

// E3: the places on the page
const spots = async (p, ids) => { for (const id of ids) await click(p, `.m4-pm-spot[data-id="${id}"]`); };
const E3_RIGHT = ['headline', 'guarantee', 'form', 'footer'], E3_WRONG = ['headline', 'guarantee', 'intro', 'photo'];

export const STATES = [
  /* Opening */
  ['O1', 'title', async () => {}],
  ['O2', 'today open', shift],
  ['O2', 'lesson 2 open', async (p) => { await shift(p); await click(p, '.w-map-tab[data-station="l2"]'); }],
  ['O1F', 'before play', async () => {}],
  ['O1F', 'ended', toEnd],
  ['O3', 'arrival', shift],
  ['O3', 'all open', async (p) => { await shift(p); await click(p, '.w-ot-open[data-col="adds"]'); await click(p, '.w-ot-open[data-col="feeds"]'); }],
  ['O4', 'arrival', shift],
  ['O4', 'goal 5 open', async (p) => { await shift(p); await click(p, '.w-goal[data-goal="g5"]'); }],
  /* Who decides */
  ['W1', 'opener', async () => {}],
  ['A1', 'arrival', shift],
  ['A1', 'marketer then platform', async (p) => { await shift(p); await click(p, '.m4-dec[data-id="marketer"]'); await click(p, '.m4-dec[data-id="platform"]'); await sleep(400); }],
  ['A1', 'all three, assistant on', async (p) => { await shift(p); for (const id of ['marketer', 'platform', 'assistant']) await click(p, `.m4-dec[data-id="${id}"]`); await sleep(400); }],
  ['A2', 'arrival', shift],
  ['A2', 'all placed', async (p) => { await shift(p); await deck(p, A2_ONE_WRONG); }],
  ['A2', 'after first Check', async (p) => { await shift(p); await deck(p, A2_ONE_WRONG); await check(p); }],
  ['A2', 'final', async (p) => { await shift(p); await deck(p, A2_ONE_WRONG); await check(p); await deck(p, ['system']); await check(p); }],
  ['A2', 'all right', async (p) => { await shift(p); await deck(p, A2_RIGHT); await check(p); }],
  ['A3', 'arrival', shift],
  ['A3', 'step 2', async (p) => { await shift(p); await click(p, '.m4-sp-next'); await sleep(500); }],
  ['A3', 'last step', async (p) => { await shift(p); for (let i = 0; i < 5; i++) { await click(p, '.m4-sp-next'); await sleep(250); } await sleep(400); }],
  /* The words */
  ['W2', 'opener', async () => {}],
  ['B0', 'arrival', shift],
  ['B0', 'a miss', async (p) => { await shift(p); await click(p, '.w-mp-card[data-item="p1"][data-side="0"]'); await click(p, '.w-mp-card[data-item="p5"][data-side="1"]'); await sleep(200); }],
  ['B0', 'pair 2 open', async (p) => { await shift(p); await pair(p, 'p2'); }],
  ['B0', 'pair 3 open', async (p) => { await shift(p); await pair(p, 'p3'); }],
  ['B0', 'pair 3 source opened', async (p) => { await shift(p); await pair(p, 'p3'); await click(p, '.m4-sd-hot'); }],
  ['B0', 'pair 5 open', async (p) => { await shift(p); await pair(p, 'p5'); }],
  ['B0', 'summary', async (p) => { await shift(p); for (const id of ['p1', 'p2', 'p3', 'p4', 'p5']) { await pair(p, id); if (id !== 'p5') await back(p); } await click(p, '[data-action="revealDone"]'); await sleep(600); }],
  ['B1', 'arrival', shift],
  ['B1', 'round 1 right', async (p) => { await shift(p); await pick2(p, 'b'); }],
  ['B1', 'round 5 wrong', async (p) => { await shift(p); for (let i = 0; i < 4; i++) { await pick2(p, B1[i]); await nextRound(p); } await pick2(p, 'a'); }],

  /* The tools */
  ['W3', 'opener', async () => {}],
  ['C1', 'arrival', shift],
  ['C1', 'data tab', async (p) => { await shift(p); for (let n = 2; n <= 7; n++) await click(p, `.m4-tt-tab[data-n="${n}"]`); }],
  ['C2', 'arrival', shift],
  ['C2', 'picked by hand', async (p) => { await shift(p); await click(p, '.w-opt[data-id="a"]'); await sleep(300); }],
  ['C2', 'picked notebook', async (p) => { await shift(p); await click(p, '.w-opt[data-id="c"]'); await sleep(300); }],
  ['C3', 'arrival', shift],
  ['C3', 'after first Check', async (p) => { await shift(p); await fields(p, { brisa: 1, luma: 3, clearview: 2, brightpath: 4, casaverde: 5 }); }],
  ['C3', 'all right', async (p) => { await shift(p); await fields(p, { brisa: 1, luma: 2, clearview: 3, brightpath: 4, casaverde: 5 }); }],
  ['C4', 'all open', async (p) => { await shift(p); await clickAll(p, '.w-ot-open'); await sleep(400); }],
  /* Inside the systems */
  ['W4', 'opener', async () => {}],
  ['D0', 'arrival', shift],
  ['D0', 'picked Anna', async (p) => { await shift(p); await click(p, '.m4-pg-opt[data-id="a"]'); await sleep(500); }],
  ['D1', 'before play', async () => {}],
  ['D2', 'arrival', shift],
  ['D2', 'after first Check', async (p) => { await shift(p); await click(p, '.m4-st-table tr[data-n="3"]'); await click(p, '.m4-st-table tr[data-n="4"]'); await check(p); }],
  ['D2', 'both right', async (p) => { await shift(p); await click(p, '.m4-st-table tr[data-n="4"]'); await click(p, '.m4-st-table tr[data-n="5"]'); await check(p); }],
  ['D3', 'arrival', shift],
  ['D3', 'picked yes', async (p) => { await shift(p); await click(p, '.w-opt[data-id="a"]'); await sleep(400); }],
  ['D4', 'arrival', shift],
  ['D4', 'control mark', async (p) => { await shift(p); await clickAll(p, '.w-ot-open'); await click(p, '.w-ot-mark[data-mark="control"]'); await sleep(300); }],
  ['D5', 'arrival', shift],
  ['D5', 'round 4 wrong', async (p) => { await shift(p); for (const id of ['a', 'b', 'b']) { await round(p, id); await nextRound(p); } await round(p, 'a'); }],
/* Role gallery */
  ['W5', 'opener', async () => {}],
  ['G1', 'arrival', shift],
  ['G1', 'desk open', async (p) => { await shift(p); await click(p, '.m4-fl-pin[data-n="0"]'); await sleep(300); }],
  ['G1', 'one placed', async (p) => { await shift(p); await click(p, '.m4-fl-pin[data-n="0"]'); await desk(p, [['r1a', 'ai']]); }],
  ['G1', 'after first Check', async (p) => { await shift(p); await click(p, '.m4-fl-pin[data-n="0"]'); await desk(p, [['r1a', 'check'], ['r1c', 'ai'], ['r1k', 'keep']]); await check(p); }],
  ['G1', 'desk revealed', async (p) => { await shift(p); await click(p, '.m4-fl-pin[data-n="0"]'); await desk(p, [['r1a', 'ai'], ['r1c', 'check'], ['r1k', 'keep']]); await check(p); await sleep(400); }],
  ['G1', 'floor after one', async (p) => { await shift(p); await click(p, '.m4-fl-pin[data-n="0"]'); await desk(p, [['r1a', 'ai'], ['r1c', 'check'], ['r1k', 'keep']]); await check(p); await click(p, '.m4-gal-back'); await sleep(900); }],
  ['G1', 'two images revealed', async (p) => { await shift(p); await click(p, '.m4-fl-pin[data-n="3"]'); await desk(p, [['r4a', 'ai'], ['r4c', 'check'], ['r4k', 'keep']]); await check(p); await sleep(400); }],
  ['G1', 'cards revealed', async (p) => { await shift(p); await click(p, '.m4-fl-pin[data-n="7"]'); await desk(p, [['r8a', 'ai'], ['r8c', 'check'], ['r8k', 'keep']]); await check(p); await sleep(400); }],
  ['G1', 'desk 1', async (p) => { await shift(p); await click(p, '.m4-fl-pin[data-n="0"]'); await sleep(250); }],
  ['G1', 'reveal 1', async (p) => { await shift(p); await click(p, '.m4-fl-pin[data-n="0"]'); await desk(p, [['r1a', 'ai'], ['r1c', 'check'], ['r1k', 'keep']]); await check(p); await sleep(400); }],
  ['G1', 'desk 2', async (p) => { await shift(p); await click(p, '.m4-fl-pin[data-n="1"]'); await sleep(250); }],
  ['G1', 'reveal 2', async (p) => { await shift(p); await click(p, '.m4-fl-pin[data-n="1"]'); await desk(p, [['r2a', 'ai'], ['r2c', 'check'], ['r2k', 'keep']]); await check(p); await sleep(400); }],
  ['G1', 'desk 3', async (p) => { await shift(p); await click(p, '.m4-fl-pin[data-n="2"]'); await sleep(250); }],
  ['G1', 'reveal 3', async (p) => { await shift(p); await click(p, '.m4-fl-pin[data-n="2"]'); await desk(p, [['r3a', 'ai'], ['r3c', 'check'], ['r3k', 'keep']]); await check(p); await sleep(400); }],
  ['G1', 'desk 4', async (p) => { await shift(p); await click(p, '.m4-fl-pin[data-n="3"]'); await sleep(250); }],
  ['G1', 'reveal 4', async (p) => { await shift(p); await click(p, '.m4-fl-pin[data-n="3"]'); await desk(p, [['r4a', 'ai'], ['r4c', 'check'], ['r4k', 'keep']]); await check(p); await sleep(400); }],
  ['G1', 'desk 5', async (p) => { await shift(p); await click(p, '.m4-fl-pin[data-n="4"]'); await sleep(250); }],
  ['G1', 'reveal 5', async (p) => { await shift(p); await click(p, '.m4-fl-pin[data-n="4"]'); await desk(p, [['r5a', 'ai'], ['r5c', 'check'], ['r5k', 'keep']]); await check(p); await sleep(400); }],
  ['G1', 'desk 6', async (p) => { await shift(p); await click(p, '.m4-fl-pin[data-n="5"]'); await sleep(250); }],
  ['G1', 'reveal 6', async (p) => { await shift(p); await click(p, '.m4-fl-pin[data-n="5"]'); await desk(p, [['r6a', 'ai'], ['r6c', 'check'], ['r6k', 'keep']]); await check(p); await sleep(400); }],
  ['G1', 'desk 7', async (p) => { await shift(p); await click(p, '.m4-fl-pin[data-n="6"]'); await sleep(250); }],
  ['G1', 'reveal 7', async (p) => { await shift(p); await click(p, '.m4-fl-pin[data-n="6"]'); await desk(p, [['r7a', 'ai'], ['r7c', 'check'], ['r7k', 'keep']]); await check(p); await sleep(400); }],
  ['G1', 'desk 8', async (p) => { await shift(p); await click(p, '.m4-fl-pin[data-n="7"]'); await sleep(250); }],
  ['G1', 'reveal 8', async (p) => { await shift(p); await click(p, '.m4-fl-pin[data-n="7"]'); await desk(p, [['r8a', 'ai'], ['r8c', 'check'], ['r8k', 'keep']]); await check(p); await sleep(400); }],
  ['G1', 'desk 9', async (p) => { await shift(p); await click(p, '.m4-fl-pin[data-n="8"]'); await sleep(250); }],
  ['G1', 'reveal 9', async (p) => { await shift(p); await click(p, '.m4-fl-pin[data-n="8"]'); await desk(p, [['r9a', 'ai'], ['r9c', 'check'], ['r9k', 'keep']]); await check(p); await sleep(400); }],
  ['G1', 'call page open', async (p) => { await shift(p); await click(p, '.m4-fl-pin[data-n="8"]'); await click(p, '.m4-dk-callopen'); await sleep(700); }],
  ['G1', 'call page line on', async (p) => { await shift(p); await click(p, '.m4-fl-pin[data-n="8"]'); await click(p, '.m4-dk-callopen'); await sleep(500); await p.evaluate(() => { const li = document.querySelectorAll('.m4-dk-calllist li')[4]; if (li) li.dataset.on = 'true'; }); await sleep(200); }],
  ['G1', 'capture enlarged', async (p) => { await shift(p); await click(p, '.m4-fl-pin[data-n="5"]'); await desk(p, [['r6a', 'ai'], ['r6c', 'check'], ['r6k', 'keep']]); await check(p); await sleep(300); await click(p, '.m4-dk-zoomable'); await sleep(300); }],
  ['G1', 'floor all nine', async (p) => { await shift(p); for (let n = 0; n < 9; n++) { const r = 'r' + (n + 1); await click(p, `.m4-fl-pin[data-n="${n}"]`); await desk(p, [[r + 'a', 'ai'], [r + 'c', 'check'], [r + 'k', 'keep']]); await check(p); await sleep(300); await click(p, '.m4-gal-back'); await sleep(400); } }],
  ['G4', 'arrival', async () => {}],
  ['G4', 'limit picked', async (p) => { await shift(p); await click(p, '.m4-g4-pick:nth-child(2)'); await sleep(300); }],
  /* Your map */
  ['W6', 'opener', async () => {}],
  /* E3: mark four places on the page */
  ['E3', 'arrival', shift],
  ['E3', 'four marked', async (p) => { await shift(p); await spots(p, E3_WRONG); }],
  ['E3', 'first Check, two wrong', async (p) => { await shift(p); await spots(p, E3_WRONG); await check(p); await sleep(400); }],
  ['E3', 'right', async (p) => { await shift(p); await spots(p, E3_RIGHT); await check(p); await sleep(400); }],
  ['E3', 'second Check, shown', async (p) => { await shift(p); await spots(p, E3_WRONG); await check(p); await sleep(400); await spots(p, ['why', 'pack']); await check(p); await sleep(400); }],
  ['F0', 'brief', async () => {}],
  ['WB1', 'arrival', async () => {}],
  ['F1', 'arrival', shift],
  ['F1', 'menu open', async (p) => { await shift(p); await click(p, '.m4-mf-gap'); await sleep(200); }],
  ['F1', 'wrong pick', async (p) => { await shift(p); await click(p, '.m4-mf-gap'); await click(p, '.m4-mf-opt:nth-child(2)'); await sleep(300); }],
  ['F1', 'all done', async (p) => { await shift(p); for (const want of ['Read 20 yourself', 'Assistant', 'A tracked booking', 'Totals match', 'Assistant', 'Automation', 'Not AI']) { await click(p, '.m4-mf-gap'); await sleep(80); await p.evaluate((w) => [...document.querySelectorAll('.m4-mf-opt')].find((b) => b.textContent === w).click(), want); await sleep(120); } await sleep(300); }],
  ['F2', 'two answered', async (p) => { await shift(p); await click(p, '.w-check-row[data-row="d1"] .w-toggle[data-choice="yes"]'); await click(p, '.w-check-row[data-row="d2"] .w-toggle[data-choice="notYet"]'); await sleep(300); }],
  ['F2', 'one not yet', async (p) => { await shift(p); await clickAll(p, '.w-toggle[data-choice="yes"]'); await click(p, '.w-check-row[data-row="d5"] .w-toggle[data-choice="notYet"]'); await sleep(300); }],
  ['F3', 'close', async () => {}],
  ['HS', 'arrival', async () => {}],
  ['R', 'arrival', async () => {}],
  ['END', 'arrival', async () => {}],
];
async function desk(p, pairs) { for (const [id, q] of pairs) { await click(p, `.m4-dk-row[data-id="${id}"] .m4-dk-opt[data-q="${q}"]`); await sleep(80); } }
async function gal(p, pairs) { for (const [id, q] of pairs) { await click(p, `.m4-gal-tray .m4-gal-chip[data-id="${id}"]`); await click(p, `.m4-gal-wl[data-q="${q}"]`); await sleep(120); } }
async function round(p, id) { await click(p, `.w-opt[data-id="${id}"]`); await p.evaluate(() => document.querySelector('[data-action="check"]:not([disabled])')?.click()); await sleep(250); }
