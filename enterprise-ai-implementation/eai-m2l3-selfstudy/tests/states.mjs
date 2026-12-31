// EAI M2 L3: the states of every screen, driven with the mouse (the kit's tools/test-fit.mjs, check-overflow.mjs
// and shots.mjs read this list through tools/states.mjs; the keyboard walk is tests/walk.mjs).
// STATES: [screen id, state name, async (page) => {}], each from a fresh ?reset=1&screen=ID load.
import { shift, click, deck, pick, tile, toEnd, toStop, stop, sleep, go } from '../tools/state-helpers.mjs';
// I1: root s4 and opp s1 wrong at the first Check, then s1 and s4 (both wrong again) at the second
const i1TwoFixed = async (p) => { await shift(p); for (const s of ['s3', 's4', 's1', 's6']) await click(p, `.w-hl-s[data-id="${s}"]`); await click(p, '[data-action="check"]'); await sleep(800); await click(p, '.w-hl-s[data-id="s1"]'); await click(p, '.w-hl-s[data-id="s4"]'); await click(p, '[data-action="check"]'); await sleep(2000); };
// (7 Dec 2026) the podcast stage at t seconds, paused (after the film was heard once: seeking is free)
async function psAt(p, t) {
  await p.evaluate(async (x) => { const v = document.querySelector('.w-video'); v.pause(); v.currentTime = x; await new Promise((r) => v.addEventListener('seeked', r, { once: true })); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); }, t);
  await sleep(300);
}
const voices = (picks) => async (p) => { await shift(p); for (let i = 0; i < picks.length; i++) { await click(p, `.w-vc-role-btn[data-role="${picks[i]}"]`); if (i < picks.length - 1) await click(p, '[data-action="nextVoice"]'); } };

// F5, J1: two Checks (kit 0.2.0, Noy 29 Nov 2026): place everything, then Check (H1's stamps replaced 2 Dec 2026)
const flagAll = (fields) => async (p) => { await shift(p); await sleep(3800); for (const f of fields) { await click(p, '.m-af-flag:not([hidden])'); await click(p, `.m-af-row[data-field="${f}"]`); } };
const whys = (n) => async (p) => { await shift(p); for (let i = 0; i < n; i++) await click(p, '[data-action="why"]'); };
const nextSit = (p) => click(p, '[data-action="nextSituation"]');
const pairs = (ids) => async (p) => { await shift(p); for (let i = 0; i < ids.length; i++) { await pick(p, ids[i]); if (i < ids.length - 1) await nextSit(p); } };
const parts = (n) => async (p) => { await shift(p); for (let i = 0; i < n; i++) await click(p, '[data-action="part"]'); };
const practice = (ids) => async (p) => { await shift(p); for (const id of ids) await click(p, `.m-why-choice[data-id="${id}"]`); await sleep(300); };
const fish = (pairsList) => async (p) => { await shift(p); for (const [n, bone] of pairsList) { await click(p, `.m-fish-card[data-n="${n}"]`); await click(p, `.m-fish-target[data-bone="${bone}"]`); } };
const fillCard = (values) => async (p) => {
  await shift(p); await sleep(2800);
  await p.evaluate((v) => document.querySelectorAll('.m-card-input').forEach((el, i) => { el.value = el.tagName === 'SELECT' ? el.options[1].value : v[i] || 'Month-end close takes 14 days, three systems to reconcile'; el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input')); }), values);
  await click(p, '[data-action="save"]');
};

// 31 Dec 2026 (student agent, the I2 blocker): the learner's card with every field at the full length its screen allows.
// Each own-card screen is tested so, before and after Save (Save has to stay on the stage, or Next never opens)
const LONG = 'Regional managers approve every repair invoice by hand and wait for one another, so vendors are paid three weeks late and the month-end close slips in all regions again and again until someone calls';
const cut = (n) => LONG.slice(0, n);
const FULL = { ownPain: cut(160), ownCategory: 'AI Agents & Copilots', ownTools: cut(140), ownRoot: cut(140), ownPainOwner: cut(80), ownSponsor: cut(80), ownSensitivity: 'Confidential', ownOpportunity: cut(160), ownEffort: 'M', ownValue: 'Medium' };
const BEFORE = { B3: ['ownPain'], E4: ['ownPain'], G2: ['ownPain', 'ownCategory', 'ownTools'], H5: ['ownPain', 'ownCategory', 'ownTools', 'ownRoot', 'ownPainOwner', 'ownSponsor'], I2: Object.keys(FULL).slice(0, 7), K4: ['ownPain'] };
const full = (id, save) => async (p) => {
  await p.evaluate((v) => Object.assign(window.__l4.state.f, v), Object.fromEntries(BEFORE[id].map((k) => [k, FULL[k]])));
  await go(p, 'O1'); await go(p, id); await shift(p); await sleep(3000);
  if (save === undefined) return;
  await p.evaluate((text) => document.querySelectorAll('.m-card-input').forEach((el) => { if (el.tagName === 'SELECT') el.selectedIndex = 2; else el.value = text.slice(0, el.maxLength); el.dispatchEvent(new Event('input')); el.dispatchEvent(new Event('change')); }), LONG);
  const b = await p.evaluate(() => { const r = document.querySelector('[data-action="save"]').getBoundingClientRect(), n = document.querySelector('.w-next').getBoundingClientRect(); return { bottom: r.bottom, right: r.right, top: n.top, left: n.left, h: innerHeight }; });
  if (b.bottom > b.h || (b.right > b.left && b.bottom > b.top)) throw new Error(`${id}: Save ends at ${Math.round(b.bottom)}, the stage at ${b.h}`);
  if (save) { await click(p, '[data-action="save"]'); await sleep(id === 'I2' ? 3200 : 400); }
};

export const STATES = [
  /* Opening */
  ['O1', 'title', async () => {}],
  ['O2', 'today open', shift],
  ['O2', 'lesson 1 open', async (p) => { await shift(p); await click(p, '.w-map-tab[data-station="l1"]'); }],
  ['O2', 'lesson 6 open', async (p) => { await shift(p); await click(p, '.w-map-tab[data-station="l6"]'); }],
  ['O3', 'empty', shift],
  ['O3', 'saved', async (p) => { await shift(p); await p.type('.m-prep-thread input', 'Month-end close takes 14 days'); await click(p, '[data-action="save"]'); }],
  ['O4', 'arrival', shift],
  ['O4', 'another goal open', async (p) => { await shift(p); await click(p, '.w-goal[data-goal="root"]'); await sleep(500); }],
  /* Every pain becomes a card */
  ['W2', 'opener', shift],
  ['B1', 'arrival', shift],
  ['B1', 'the stop', async (p) => { await shift(p); await toStop(p); }],
  ['B1', 'stop answered', async (p) => { await shift(p); await stop(p, 'a'); }],
  ['B1', 'stop answered right', async (p) => { await shift(p); await stop(p, 'b'); }],


  ['B3', 'the list', shift],
  ['B3', 'the card', async (p) => { await shift(p); await click(p, '[data-action="cards"]'); await sleep(2800); }],
  ['B3', 'the card, full length', async (p) => { await full('B3')(p); await click(p, '[data-action="cards"]'); await sleep(2800); }],
  /* Process before tool */
  ['W3', 'opener', shift],
  ['C0', 'first idea', shift],
  ['C0', 'all ideas', async (p) => { await shift(p); await click(p, '[data-action="idea"]'); await click(p, '[data-action="idea"]'); await sleep(600); }],
  ['C1', 'two lanes', shift],
  ['C1', 'agent added', async (p) => { await shift(p); await click(p, '[data-action="add"]'); await sleep(900); }],
  ['C2', 'situation 1', shift],
  ['C2', 'situation 1 wrong', async (p) => { await shift(p); await pick(p, 'b'); }],
  ['C2', 'all three', async (p) => { await pairs(['a', 'b', 'c'])(p); await sleep(1300); }],
  /* The four categories */

  ['W4', 'opener', shift],
  ['D1', 'the board', async (p) => { await shift(p); await sleep(1800); }],
  ['D2', 'arrival', shift],
  ['D2', 'one wrong drop', async (p) => { await shift(p); await deck(p, ['agent']); }],
  ['D2', 'all placed', async (p) => { await shift(p); await deck(p, ['doc', 'pr', 'agent', 'auto', 'agent', 'bi']); }],
  /* The use-case library */

  ['W5', 'opener', shift],
  ['E1', 'points', async (p) => { await shift(p); await sleep(3800); }],
  ['E2', 'situation 1', shift],
  ['E2', 'all three', async (p) => { await pairs(['a', 'b', 'b'])(p); await sleep(1300); }],
  ['E3', 'first part', shift],
  ['E3', 'the guess', parts(3)],
  ['E3', 'all parts', async (p) => { await parts(3)(p); await click(p, '.m-why-choice[data-id="b"]'); await click(p, '[data-action="part"]'); }],
  ['E4', 'intro', async (p) => { await shift(p); await sleep(700); }],
  ['E4', 'empty rows', async (p) => { await shift(p); await sleep(3000); }],
  ['E4', 'saved', fillCard(['', 'Month-end close acceleration: RPA plus Power BI'])],
  ['E4', 'process redesign, no tool', async (p) => { await shift(p); await sleep(3000); await p.select('#m-card-category', 'Process Redesign'); await click(p, '[data-action="save"]:not([disabled])'); }],
  ['E4', 'full length', full('E4', false)],
  ['E4', 'full length, saved', full('E4', true)],
  /* Find the root cause */
  ['W6', 'opener', shift],
  ['F0', 'parts', shift],
  ['F1', 'the pain only', shift],
  ['F1', 'two whys', whys(2)],
  ['F1', 'the root', whys(5)],
  ['F2', 'level 1', shift],
  ['F2', 'one wrong', practice(['b'])],
  ['F2', 'the root', practice(['a', 'b', 'a', 'b'])],
  ['F3', 'the fish', async (p) => { await shift(p); await sleep(3500); }],
  ['F4', 'arrival', shift],
  ['F5', 'arrival', shift],
  ['F5', 'all placed, unchecked', fish([[1, 'tools'], [2, 'process'], [3, 'tools'], [4, 'data'], [5, 'process'], [6, 'data']])],
  ['F5', 'first check, one back', async (p) => { await fish([[1, 'tools'], [2, 'process'], [3, 'tools'], [4, 'data'], [5, 'process'], [6, 'data']])(p); await click(p, '[data-action="check"]'); }],
  ['F5', 'first check, five back', async (p) => { await fish([[1, 'tools'], [2, 'people'], [3, 'data'], [4, 'tools'], [5, 'policy'], [6, 'data']])(p); await click(p, '[data-action="check"]'); await sleep(400); }],
  ['F5', 'second check', async (p) => { await fish([[1, 'tools'], [2, 'process'], [3, 'tools'], [4, 'data'], [5, 'process'], [6, 'data']])(p); await click(p, '[data-action="check"]'); await click(p, '.m-fish-card[data-n="1"]'); await click(p, '.m-fish-target[data-bone="people"]'); await click(p, '[data-action="check"]'); }],
  ['F5', 'all right', async (p) => { await fish([[1, 'people'], [2, 'process'], [3, 'tools'], [4, 'data'], [5, 'process'], [6, 'data']])(p); await click(p, '[data-action="check"]'); }],
  ['F6', 'arrival', shift],
  ['F6', 'wrong', async (p) => { await shift(p); await pick(p, 'a'); }],
  ['F6', 'right', async (p) => { await shift(p); await pick(p, 'b'); }],
  /* Who hurts? */

  ['W7', 'opener', shift],
  ['G1', 'first voice', shift],
  ['G1', 'one answered', voices(['pain'])],
  ['G1', 'the sentence', async (p) => { await voices(['pain', 'funds', 'pain', 'funds', 'pain', 'pain'])(p); await click(p, '[data-action="nextVoice"]'); }],
  ['G2', 'empty rows', async (p) => { await shift(p); await sleep(3000); }],
  ['G2', 'saved', fillCard(['Ownership of the close was never formalized', '', 'Henrik, finance analyst', 'Sarah Chen, CFO'])],
  ['G2', 'full length', full('G2', false)],
  ['G2', 'full length, category changed', full('G2', true)],
  /* Can it ship? */
  ['W8', 'opener', shift],
  ['H0', 'four levels', shift],
  // H1 "Click the card with the wrong flag" (2 Dec 2026, Dor's note 3): one try
  ['H1', 'three cards', shift],
  ['H1', 'a card picked', async (p) => { await shift(p); await click(p, '.w-main .w-opt[data-id="routing"]'); }],
  ['H1', 'right', async (p) => { await shift(p); await pick(p, 'routing'); }],
  ['H1', 'wrong, the right card shown', async (p) => { await shift(p); await pick(p, 'listing'); }],
  // (7 Dec 2026) H3 is the podcast stage: the film big, then in the corner beside the four corners, then big again
  ['H3', 'ready', shift],
  ['H3', 'transcript open', async (p) => { await shift(p); await click(p, '.w-ps-trbtn'); }],
  ['H3', 'ended', async (p) => { await shift(p); await toEnd(p); }],
  // (10 Dec 2026, v2 film: corner 1 from 42 s, between corners 1 and 2 at 59.5 s, corner 3 at 90 s)
  ['H3', 'corner, a card open', async (p) => { await shift(p); await toEnd(p); await psAt(p, 48); }],
  ['H3', 'corner, between points', async (p) => { await shift(p); await toEnd(p); await psAt(p, 59.5); }],
  ['H3', 'corner, transcript open', async (p) => { await shift(p); await toEnd(p); await psAt(p, 90); await click(p, '.w-ps-trbtn'); }],
  ['H4', 'no scores', shift],
  ['H5', 'empty row', async (p) => { await shift(p); await sleep(3000); }],
  ['H5', 'saved', fillCard([])],
  ['H5', 'full length', full('H5', false)],
  ['H5', 'full length, saved', full('H5', true)],
  /* The card */
  ['W9', 'opener', shift],
  // I1 (2 Dec 2026, Noy): mark Robert's words with highlighters; two Checks
  ['I1', 'the notes', shift],
  ['I1', 'two marked', async (p) => { await shift(p); await click(p, '.w-hl-s[data-id="s3"]'); await click(p, '.w-hl-s[data-id="s2"]'); await sleep(600); }],
  ['I1', 'Henrik\'s card open', async (p) => { await shift(p); await click(p, '.w-hl-modelbtn'); }],
  ['I1', 'first check, one wiped', async (p) => { await shift(p); for (const s of ['s3', 's2', 's4', 's6']) await click(p, `.w-hl-s[data-id="${s}"]`); await click(p, '[data-action="check"]'); await sleep(600); }],
  ['I1', 'second check, revealed', async (p) => { await shift(p); for (const s of ['s3', 's2', 's4', 's6']) await click(p, `.w-hl-s[data-id="${s}"]`); await click(p, '[data-action="check"]'); await click(p, '.w-hl-s[data-id="s1"]'); await click(p, '[data-action="check"]'); await sleep(600); }],
  // kit 0.2.12 (Noy, 6 Dec 2026): what each Check kept and changed. Two wrong (root s4, opp s1): the red flash, the
  // "Mark again" rows, then both wrong again: struck through beside the right words; coming back, the same, still
  ['I1', 'first check, red flash', async (p) => { await shift(p); for (const s of ['s3', 's4', 's1', 's6']) await click(p, `.w-hl-s[data-id="${s}"]`); await click(p, '[data-action="check"]'); }],
  ['I1', 'first check, two wiped', async (p) => { await shift(p); for (const s of ['s3', 's4', 's1', 's6']) await click(p, `.w-hl-s[data-id="${s}"]`); await click(p, '[data-action="check"]'); await sleep(900); }],
  ['I1', 'second check, two fixed', i1TwoFixed],
  ['I1', 'second check, all four fixed', async (p) => { await shift(p); for (let k = 0; k < 2; k++) { for (const s of ['s1', 's4', 's2', 's5']) await click(p, `.w-hl-s[data-id="${s}"]`); await click(p, '[data-action="check"]'); await sleep(800); } await sleep(1200); }],
  ['I1', 'coming back, two fixed', async (p) => { await i1TwoFixed(p); await go(p, 'I2'); await go(p, 'I1'); await sleep(300); }],
  ['I2', 'last step', async (p) => { await shift(p); await sleep(3000); }],
  ['I2', 'card done', async (p) => { await fillCard(['One close checklist with owners and automatic hand-offs'])(p); await sleep(3200); }],
  ['I2', 'full length', full('I2', false)],
  ['I2', 'full length, card done', full('I2', true)],
  /* AI Spots */
  ['W10', 'opener', shift],
  ['J1', 'the draft', async (p) => { await shift(p); await sleep(3800); }],
  ['J1', 'first check, one back', async (p) => { await flagAll(['pain', 'owner', 'sensitivity'])(p); await click(p, '[data-action="check"]'); }],
  ['J1', 'all right', async (p) => { await flagAll(['opportunity', 'owner', 'sensitivity'])(p); await click(p, '[data-action="check"]'); await sleep(900); }],
  ['J2', 'arrival', shift],
  ['J2', 'stop answered', async (p) => { await shift(p); await stop(p, 'b'); }],
  /* Your cards */
  ['W11', 'opener', shift],
  ['K1', 'the file', shift],
  ['K1', 'downloaded', async (p) => { await shift(p); await click(p, '[data-action="download"]'); }],
  ['K2', 'empty', shift],
  ['K2', 'answered', async (p) => { await shift(p); const b = await p.$$('.m-sc-item'); for (let i = 0; i < b.length; i++) await click(p, `.m-sc-item:nth-child(${i + 1}) .m-sc-btn[data-v="${i === 1 ? 'no' : 'yes'}"]`); }],
  ['K3', 'home practice', shift],
  ['K4', 'the map', async (p) => { await shift(p); await sleep(2800); }],
  ['K4', 'the map, full length', full('K4')],
  ['R1', 'score', shift],
  ['END', 'end', shift],
  ['H4', 'guessed everywhere', async (p) => { await shift(p); for (const r of ['api', 'bulk', 'sso', 'deploy']) await click(p, `.w-ga-row:has(#w-ga-${r}) .w-ga-opt[data-v="2"]`); await sleep(900); }],
  ['H4', 'all rows', async (p) => { await shift(p); for (const [r, v] of [['api', 'ask'], ['bulk', 'ask'], ['sso', '0'], ['deploy', 'ask']]) await click(p, `.w-ga-row:has(#w-ga-${r}) .w-ga-opt[data-v="${v}"]`); await sleep(900); }],
];
