// EAI M3 L1: the states of every screen, driven with the mouse (the kit's tools/test-fit.mjs, check-overflow.mjs
// and shots.mjs read this list through tools/states.mjs).
// STATES: [screen id, state name, async (page) => {}], each from a fresh ?reset=1&screen=ID load.
// Build 1 (10 Dec 2026): the Opening and chapters 1 and 2, without the sketch screens O2, A2, B1.
import { shift, click, sleep, toStop, stop, deck } from '../tools/state-helpers.mjs';

const fillCard = (values) => async (p) => {
  await shift(p); await sleep(2800);
  await p.evaluate((v) => document.querySelectorAll('.w-oc-input').forEach((el, i) => { el.value = v[i] || 'A few words'; el.dispatchEvent(new Event('input')); }), values);
  await click(p, '[data-action="save"]');
  await sleep(900);
};

export const STATES = [
  /* Opening */
  ['O1', 'title', async () => {}],
  ['O2', 'today open', shift],
  ['O2', 'lesson 2 open', async (p) => { await shift(p); await click(p, '.w-map-tab[data-station="l2"]'); }],
  ['O3', 'played', async (p) => { await shift(p); await sleep(3000); }],
  ['O3', 'answered', async (p) => { await shift(p); await sleep(3000); await click(p, '.m-bl-opt[data-id="b"]'); await sleep(300); }],
  ['O4', 'three parts', async (p) => { await shift(p); await sleep(1500); }],
  ['O4', 'details on', async (p) => { await shift(p); await sleep(1500); await click(p, '[data-action="caseToggle"]'); }],
  ['O5', 'coach demo', async () => { await sleep(1800); }],
  ['O5', 'empty', shift],
  ['O5', 'saved', async (p) => { await shift(p); await p.type('.w-input[data-store="M3L1_CASE"]', 'HR answers the same questions; an assistant answers from the policies'); await click(p, '[data-action="save"]:not([disabled])'); await sleep(500); }],
  /* Reachable, not allowed */
  ['W1', 'opener', async (p) => { await shift(p); await sleep(1500); }],
  ['A1', 'arrival', shift],
  ['A1', 'answered', async (p) => { await shift(p); await click(p, '.w-guess[data-id="b"]'); await sleep(600); }],
  ['A2', 'dark', shift],
  ['A2', 'three lit', async (p) => { await shift(p); for (const id of ['leave', 'question', 'faq']) { await click(p, `.m-torch-file[data-id="${id}"]`); await sleep(150); } await sleep(500); }],
  ['A2', 'all lit, the sentence', async (p) => { await shift(p); for (const id of ['leave', 'pension', 'question', 'record', 'log', 'faq']) { await click(p, `.m-torch-file[data-id="${id}"]`); await sleep(120); } await sleep(1400); }],
  ['A3', 'arrival', shift],
  ['A3', 'one flipped', async (p) => { await shift(p); await click(p, '.w-tile[data-n="1"]'); await sleep(600); }],
  ['A3', 'all flipped', async (p) => { await shift(p); for (let n = 1; n <= 3; n++) { await click(p, `.w-tile[data-n="${n}"]`); await sleep(200); } await sleep(600); }],
  /* Every arrow */
  ['W2', 'opener', async (p) => { await shift(p); await sleep(1500); }],
  ['B1', 'the hoops', async (p) => { await shift(p); await sleep(800); }],
  ['B1', 'card 2 open', async (p) => { await shift(p); await sleep(500); await click(p, '.w-rg-key[data-item="read"]'); await sleep(2200); }],
  ['B1', 'two done', async (p) => { await shift(p); await sleep(500); for (const id of ['in', 'read']) { await click(p, `.w-rg-key[data-item="${id}"]`); await sleep(2000); await p.keyboard.press('Escape'); await sleep(400); } await sleep(600); }],
  ['B2', 'empty rows', async (p) => { await shift(p); await sleep(3000); }],
  ['B2', 'saved', fillCard(['A question about leave, sometimes with personal details', 'The leave and pension policies', 'An answer drawn from the policy', 'The chat log; unusual cases go to HR'])],
  ['B3', 'arrival', shift],
  ['B3', 'all six open', async (p) => { await shift(p); for (let n = 1; n <= 6; n++) { await click(p, `.w-tile[data-n="${n}"]`); await sleep(150); } await sleep(700); }],
  ['B4', 'arrival', shift],
  ['B4', 'answered wrong', async (p) => { await shift(p); await click(p, '.w-opt[data-id="a"]'); await click(p, '[data-action="check"]:not([disabled])'); await sleep(700); }],
  ['B4', 'right', async (p) => { await shift(p); await click(p, '.w-opt[data-id="b"]'); await click(p, '[data-action="check"]:not([disabled])'); await sleep(700); }],
  /* Four levels */
  ['W3', 'opener', async (p) => { await shift(p); await sleep(1500); }],
  ['D1', 'closed', async (p) => { await sleep(300); }],
  ['D1', 'one open', async (p) => { await shift(p); await click(p, '.m-door[data-id="internal"] .m-door-btn'); await sleep(1500); }],
  ['D1', 'all open', async (p) => { await shift(p); for (const id of ['public', 'internal', 'confidential', 'restricted']) { await click(p, `.m-door[data-id="${id}"] .m-door-btn`); await sleep(250); } await sleep(1800); }],
  ['D2', 'alone', shift],
  ['D2', 'alone right', async (p) => { await shift(p); await click(p, '.w-opt[data-id="a"]'); await click(p, '[data-action="check"]:not([disabled])'); await sleep(500); }],
  ['D2', 'together wrong', async (p) => { await shift(p); await click(p, '.w-opt[data-id="a"]'); await click(p, '[data-action="check"]:not([disabled])'); await click(p, '[data-action="nextSituation"]'); await click(p, '.w-situation-now .w-opt[data-id="a"]'); await click(p, '[data-action="check"]:not([disabled])'); await sleep(500); }],
  ['D2', 'both right', async (p) => { await shift(p); await click(p, '.w-opt[data-id="a"]'); await click(p, '[data-action="check"]:not([disabled])'); await click(p, '[data-action="nextSituation"]'); await click(p, '.w-situation-now .w-opt[data-id="b"]'); await click(p, '[data-action="check"]:not([disabled])'); await sleep(500); }],
  ['D3', 'poster', shift],
  ['D3', 'playing', async (p) => { await shift(p); await click(p, '.m-gs-play'); await sleep(1500); }],
  ['G1', 'key idea', async (p) => { await shift(p); await sleep(1200); }],
  ['G2', 'start', shift],
  ['G2', 'two placed', async (p) => { await shift(p); for (const n of [3, 4]) { await click(p, `.w-target[data-target="${n}"]`); await sleep(300); } await sleep(500); }],
  ['G2', 'checked, wrong flag back', async (p) => { await shift(p); for (const n of [3, 4, 6, 7]) { await click(p, `.w-target[data-target="${n}"]`); await sleep(200); } await click(p, '[data-action="check"]'); await sleep(900); }],
  ['G2', 'wrong twice, shown', async (p) => { await shift(p); for (const n of [3, 4, 6, 7]) { await click(p, `.w-target[data-target="${n}"]`); await sleep(200); } await click(p, '[data-action="check"]'); await sleep(900); await sleep(600); await click(p, '.w-target[data-target="8"]'); await sleep(400); await click(p, '[data-action="check"]'); await sleep(900); }],
  ['G2', 'all right', async (p) => { await shift(p); for (const n of [3, 4, 5, 7]) { await click(p, `.w-target[data-target="${n}"]`); await sleep(200); } await click(p, '[data-action="check"]'); await sleep(900); }],
  ['D4', 'empty rows', async (p) => { await shift(p); await sleep(3000); }],
  ['D4', 'saved', fillCard(['Leave policy: Internal, never published. Employee questions: Internal with an identifier.'])],
/* Rules by region */
  ['W4', 'opener', async (p) => { await shift(p); await sleep(1500); }],
  ['E1', 'arrival', shift],
  ['E1', 'two turned', async (p) => { await shift(p); await sleep(600); await p.evaluate(async () => { const c = [...document.querySelectorAll('.w-mp-card')]; c.find((x) => x.textContent.includes('Controller')).click(); await new Promise((r) => setTimeout(r, 250)); c.find((x) => x.textContent.includes('Your organization')).click(); }); await sleep(500); }],
  ['E1', 'pair open', async (p) => { await shift(p); await sleep(600); await p.evaluate(async () => { const w = (ms) => new Promise((r) => setTimeout(r, ms)); const cards = [...document.querySelectorAll('.w-mp-card')]; const a = cards[0]; const m = cards.find((x) => x !== a && x.dataset.item === a.dataset.item); a.click(); await w(250); m.click(); }); await sleep(1800); }],
  ['E2', 'arrival', shift],
  ['E2', 'answered wrong', async (p) => { await shift(p); await click(p, '.w-opt[data-id="a"]'); await click(p, '[data-action="check"]:not([disabled])'); await sleep(700); }],
  ['E2', 'right', async (p) => { await shift(p); await click(p, '.w-opt[data-id="b"]'); await click(p, '[data-action="check"]:not([disabled])'); await sleep(700); }],
  ['E3', 'key idea', async (p) => { await shift(p); await sleep(1500); }],
  /* Who approves */
  ['W5', 'opener', async (p) => { await shift(p); await sleep(1500); }],
  ['F1', 'arrival', shift],
  ['F1', 'one open', async (p) => { await shift(p); await click(p, '.m-am-node[data-id="ciso"]'); await sleep(600); }],
  ['F1', 'all open', async (p) => { await shift(p); for (const id of ['process', 'data', 'it', 'ciso', 'dpo', 'legal', 'procurement', 'hrteam', 'cs', 'finance', 'senior']) { await click(p, `.m-am-node[data-id="${id}"]`); await sleep(120); } await sleep(600); }],
  ['F2', 'arrival', shift],
  ['F2', 'answered wrong', async (p) => { await shift(p); await click(p, '.w-opt[data-id="a"]'); await click(p, '[data-action="check"]:not([disabled])'); await sleep(700); }],
  ['F2', 'right', async (p) => { await shift(p); await click(p, '.w-opt[data-id="b"]'); await click(p, '[data-action="check"]:not([disabled])'); await sleep(700); }],
  ['F3', 'arrival', shift],
  ['F3', 'one wrong, checked', async (p) => { await shift(p); await deck(p, ['ciso', 'dpo', 'dpo', 'ciso', 'ciso']); await click(p, '[data-action="check"]:not([disabled])'); await sleep(1200); }],
  ['F3', 'all right', async (p) => { await shift(p); await deck(p, ['ciso', 'dpo', 'dpo', 'ciso', 'dpo']); await click(p, '[data-action="check"]:not([disabled])'); await sleep(1200); }],
  ['F4', 'empty rows', async (p) => { await shift(p); await sleep(3000); }],
  ['F4', 'saved', fillCard(['Leave policy: HR manager. Employee records: HR data owner.', 'InfoSec: is the vendor approved for Internal data?'])],
  /* The HR case */
  ['W6', 'opener', async (p) => { await shift(p); await sleep(1500); }],
  ['G3', 'arrival', shift],
  ['G3', 'the stop', async (p) => { await shift(p); await toStop(p); }],
  ['G3', 'stop answered', async (p) => { await shift(p); await stop(p, 'b'); }],
  ['G4', 'arrival', shift],
  ['G4', 'answered', async (p) => { await shift(p); for (const [r, c] of [['c1', 'yes'], ['c2', 'notYet'], ['c3', 'yes'], ['c4', 'notYet'], ['c5', 'notYet']]) await click(p, `.w-check-row[data-row="${r}"] .w-toggle[data-choice="${c}"]`); await sleep(500); }],
  ['G4b', 'answered', async (p) => { await shift(p); for (const [r, c] of [['c6', 'yes'], ['c7', 'notYet'], ['c8', 'notYet'], ['c9', 'yes'], ['c10', 'yes']]) await click(p, `.w-check-row[data-row="${r}"] .w-toggle[data-choice="${c}"]`); await sleep(500); }],
  ['G5', 'empty rows', async (p) => { await shift(p); await sleep(3000); }],
  ['G5', 'saved', fillCard(['Human escalation: in place (HR). Logging: open, IT.', 'Is the vendor approved for Internal data? Who reads the logs? How long are answers kept?'])],
/* Hand it in */
  ['W7', 'opener', async (p) => { await shift(p); await sleep(1500); }],
  ['H1', 'answered', async (p) => { await shift(p); for (const [r, c] of [['m1', 'notYet'], ['m2', 'yes'], ['m3', 'notYet']]) await click(p, `.w-check-row[data-row="${r}"] .w-toggle[data-choice="${c}"]`); await sleep(500); }],
  ['H2', 'empty row', async (p) => { await shift(p); await sleep(3000); }],
  ['H2', 'filed', async (p) => { await shift(p); await sleep(2800); await p.evaluate(() => { const el = document.querySelector('.w-oc-input'); el.value = 'Is the vendor approved for Internal data? Who reads the logs? How long are answers kept?'; el.dispatchEvent(new Event('input')); }); await click(p, '[data-action="save"]'); await sleep(3600); }],
  ['H3', 'homework', async (p) => { await shift(p); await sleep(800); }],
  ['H4', 'next lesson', shift],
  ['CHK', 'item 1 picked', async (p) => { await shift(p); await click(p, '.w-kc-opt[data-id="b"]'); }],
  ['R1', 'score', shift],
  ['END', 'end', shift],
];
