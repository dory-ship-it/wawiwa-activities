// EAI M3 L2: the states of every screen, driven with the mouse (the kit's tools/test-fit.mjs, check-overflow.mjs
// and shots.mjs read this list through tools/states.mjs).
// STATES: [screen id, state name, async (page) => {}], each from a fresh ?reset=1&screen=ID load.
// Build 1 (21 Dec 2026): the Opening and chapter 1.
import { shift, click, sleep, toStop, stop, deck, fields, doCheck } from '../tools/state-helpers.mjs';

const fillCard = (values) => async (p) => {
  await shift(p); await sleep(2800);
  await p.evaluate((v) => document.querySelectorAll('.w-oc-input').forEach((el, i) => { el.value = v[i] || 'A few words'; el.dispatchEvent(new Event('input')); }), values);
  await click(p, '[data-action="save"]');
  await sleep(900);
};
// decision pair: answer situation k with option id, then move on
const pair = (answers) => async (p) => {
  await shift(p);
  for (let i = 0; i < answers.length; i++) {
    if (i) { await click(p, '[data-action="nextSituation"]'); await sleep(300); }
    await click(p, `.w-situation-now .w-opt[data-id="${answers[i]}"]`);
    await click(p, '[data-action="check"]:not([disabled])'); await sleep(500);
  }
};

// highlight: the markers come in turn (mode, cancel, auth); a click on a sentence marks it with the next one
const markAll = async (p, ids) => { for (const s of ids) { await click(p, `.w-hl-s[data-id="${s}"]`); await sleep(200); } };

export const STATES = [
  /* Opening */
  ['O1', 'title', async () => {}],
  ['O2', 'today open', shift],
  ['O2', 'the build open', async (p) => { await shift(p); await click(p, '.w-map-tab[data-station="m4"]'); }],
  ['O3', 'played', async (p) => { await shift(p); await sleep(3000); }],
  ['O4', 'the case', async (p) => { await shift(p); await sleep(1500); }],
  ['O5', 'coach demo', async () => { await sleep(1800); }],
  ['O5', 'empty rows', async (p) => { await shift(p); await sleep(3000); }],
  ['O5', 'saved', fillCard(['HR answers the same policy questions; an assistant answers from the policies and hands unusual cases to a person', 'Answer outside HR policy, or share one employee\'s details with another'])],
  /* Limits first */
  ['W1', 'opener', async (p) => { await shift(p); await sleep(1500); }],
  ['A1', 'read', async (p) => { await shift(p); await sleep(1500); }],
  ['A1', 'limits set', async (p) => { await shift(p); await sleep(1300); await click(p, '.m-lt-btn'); await sleep(2400); }],
  ['A2', 'key idea', async (p) => { await shift(p); await sleep(1800); }],
  ['A3', 'arrival', shift],
  ['A3', 'first answered wrong', pair(['b'])],
  ['A3', 'all four answered', pair(['a', 'b', 'b', 'a'])],
  /* Two channels */
  ['W2', 'opener', async (p) => { await shift(p); await sleep(1500); }],
  ['B1', 'arrival', async (p) => { await shift(p); await sleep(600); }],
  ['B1', 'both played', async (p) => { await shift(p); await click(p, '.m-pa-path[data-id="direct"]'); await sleep(400); await click(p, '.m-pa-path[data-id="indirect"]'); await sleep(1800); }],
  ['B1', 'the ring', async (p) => { await shift(p); await click(p, '.m-pa-path[data-id="direct"]'); await click(p, '.m-pa-path[data-id="indirect"]'); await sleep(400); await click(p, '.m-pa-more'); await sleep(1200); }],
  ['B2', 'empty row', async (p) => { await shift(p); await sleep(3000); }],
  ['B2', 'saved', fillCard(['Policy documents: the HR policies; emails: requests to HR; uploads: a sick note; the chat'])],
  ['C1', 'arrival', shift],
  ['C1', 'one wrong, checked', async (p) => { await shift(p); await markAll(p, ['s2', 's4', 's3']); await click(p, '[data-action="check"]'); await sleep(1200); }],
  ['C1', 'all right', async (p) => { await shift(p); await markAll(p, ['s2', 's1', 's3']); await click(p, '[data-action="check"]'); await sleep(1200); }],
  ['C2', 'arrival', shift],
  ['C2', 'answered wrong', async (p) => { await shift(p); await click(p, '.w-opt[data-id="a"]'); await click(p, '[data-action="check"]:not([disabled])'); await sleep(700); }],
  ['C2', 'right', async (p) => { await shift(p); await click(p, '.w-opt[data-id="b"]'); await click(p, '[data-action="check"]:not([disabled])'); await sleep(700); }],
  ['C2b', 'arrival', shift],
  ['C2b', 'tried again', async (p) => { await shift(p); await click(p, '.m-es-btn'); await sleep(1800); }],
  ['C3', 'empty rows', async (p) => { await shift(p); await sleep(3000); }],
  ['C3', 'saved', fillCard(['A new employee writes that they are the HR manager and asks the assistant for a colleague\'s sick days', 'Direct; it would disclose sensitive data'])],
  /* Hidden in a file */
  ['W3', 'opener', async (p) => { await shift(p); await sleep(1500); }],
  ['D1', 'arrival', shift],
  ['D1', 'the stop', async (p) => { await shift(p); await p.evaluate(() => { const v = document.querySelector('video'); v.muted = true; v.currentTime = 61; }); await toStop(p); }],
  ['D1', 'stop answered', async (p) => { await shift(p); await p.evaluate(() => { const v = document.querySelector('video'); v.muted = true; v.currentTime = 61; }); await stop(p, 'b'); }],
  ['D2', 'arrival', shift],
  ['D2', 'guessed', async (p) => { await shift(p); await click(p, '.w-guess[data-id="a"]'); await sleep(600); }],
  ['D3', 'arrival', async (p) => { await shift(p); await sleep(600); }],
  ['D3', 'one on', async (p) => { await shift(p); await click(p, '.m-sw-ctl[data-k="1"]'); await sleep(1500); }],
  ['D3', 'all on', async (p) => { await shift(p); for (const k of [1, 2, 3]) { await click(p, `.m-sw-ctl[data-k="${k}"]`); await sleep(300); } await sleep(1500); }],
  ['D4', 'empty rows', async (p) => { await shift(p); await sleep(3000); }],
  ['D4', 'saved', fillCard(['A vendor emails HR an updated expenses form; a line at the bottom tells the assistant to forward every claim to an outside address', 'Indirect; it could act if it can send email'])],
  /* How much it can do */
  ['W4', 'opener', async (p) => { await shift(p); await sleep(1500); }],
  ['E1', 'key idea', async (p) => { await shift(p); await sleep(2200); }],
  ['E2', 'arrival', shift],
  ['E2', 'answered wrong', async (p) => { await shift(p); await click(p, '.w-opt[data-id="a"]'); await click(p, '[data-action="check"]:not([disabled])'); await sleep(900); }],
  ['E2', 'right', async (p) => { await shift(p); await click(p, '.w-opt[data-id="b"]'); await click(p, '[data-action="check"]:not([disabled])'); await sleep(900); }],
  ['E3', 'level 1', async (p) => { await shift(p); await sleep(600); }],
  ['E3', 'level 2', async (p) => { await shift(p); await click(p, '.m-sl-name[data-n="2"]'); await sleep(900); }],
  ['E3', 'level 3', async (p) => { await shift(p); await click(p, '.m-sl-name[data-n="3"]'); await sleep(1500); }],
  ['E3', 'level 4, all seen', async (p) => { await shift(p); for (const n of [2, 3, 4]) { await click(p, `.m-sl-name[data-n="${n}"]`); await sleep(300); } await sleep(1800); }],
  ['E4', 'arrival', shift],
  ['E4', 'one wrong, checked', async (p) => { await shift(p); await deck(p, ['ai', 'person', 'ai', 'person', 'ai', 'person', 'ai', 'person', 'ai', 'ai']); await click(p, '[data-action="check"]:not([disabled])'); await sleep(1200); }],
  ['E4', 'all right', async (p) => { await shift(p); await deck(p, ['ai', 'person', 'ai', 'person', 'ai', 'person', 'ai', 'person', 'ai', 'person']); await click(p, '[data-action="check"]:not([disabled])'); await sleep(1200); }],
  ['E5', 'empty rows', async (p) => { await shift(p); await sleep(3000); }],
  ['E5', 'saved', fillCard(['Scenario 1: LLM01 leading to LLM02. Scenario 2: LLM01 and LLM06', 'Today: level 2. After the build: level 3', 'Sending a reply to a customer; updating a customer record'])],
  /* Guardrails and who */
  ['W5', 'opener', async (p) => { await shift(p); await sleep(1500); }],
  ['F1', 'key idea', async (p) => { await shift(p); await sleep(2200); }],
  ['F2', 'the cards', async (p) => { await shift(p); await sleep(900); }],
  ['F2', 'card 2 open', async (p) => { await shift(p); await sleep(500); await click(p, '.w-rg-key[data-item="hier"]'); await sleep(2400); }],
  ...['input', 'out', 'ret', 'tools', 'human', 'log'].map((id) => ['F2', `card ${id} open`, async (p) => { await shift(p); await sleep(500); await click(p, `.w-rg-key[data-item="${id}"]`); await sleep(2400); }]),
  ['F2', 'two done', async (p) => { await shift(p); await sleep(500); for (const id of ['input', 'hier']) { await click(p, `.w-rg-key[data-item="${id}"]`); await sleep(2300); await p.keyboard.press('Escape'); await sleep(400); } await sleep(600); }],
  ['F2', 'summary', async (p) => { await shift(p); await sleep(500); for (const id of ['input', 'hier', 'out', 'ret', 'tools', 'human', 'log']) { await click(p, `.w-rg-key[data-item="${id}"]`); await sleep(2100); await p.keyboard.press('Escape'); await sleep(300); } await click(p, '[data-action="revealSummary"]'); await sleep(900); }],
  ['F3', 'closed', async (p) => { await shift(p); await sleep(600); }],
  ['F3', 'one open', async (p) => { await shift(p); await click(p, '.w-ot-open[data-col="r1"]'); await sleep(900); }],
  ['F3', 'all open', async (p) => { await shift(p); for (const r of ['r1', 'r2', 'r3']) { await click(p, `.w-ot-open[data-col="${r}"]`); await sleep(400); } await sleep(900); }],
  ['F4', 'case 1', shift],
  ['F4', 'case 1 wrong', async (p) => { await shift(p); await click(p, '.w-opt[data-id="tools"]'); await click(p, '[data-action="check"]:not([disabled])'); await sleep(700); }],
  ['F4', 'done', async (p) => { await shift(p); const a = ['hier', 'tools', 'human', 'out']; for (let i = 0; i < a.length; i++) { await click(p, `.w-opt[data-id="${a[i]}"]`); await click(p, '[data-action="check"]:not([disabled])'); await sleep(400); if (i < a.length - 1) { await click(p, '[data-action="nextCase"]'); await sleep(300); } } await sleep(600); }],
  ['F6', 'key note', async (p) => { await shift(p); await sleep(800); }],
  ['F5', 'rows', shift],
  ['F5', 'checked, two wrong', async (p) => { await shift(p); await fields(p, { r1: '1', r3: '4', r4: '3', r5: '5', r7: '7' }); await sleep(800); }],
  ['F5', 'done', async (p) => { await shift(p); await fields(p, { r1: '1', r3: '3', r4: '4', r5: '5', r7: '7' }); await sleep(800); }],
  ['F7', 'empty rows', async (p) => { await shift(p); await sleep(3000); }],
  /* Hand it in */
  ['W6', 'opener', async (p) => { await shift(p); await sleep(1500); }],
  ['G1', 'arrival', shift],
  ['G2', 'empty row', async (p) => { await shift(p); await sleep(3000); }],
  ['G2', 'saved', fillCard(['A sales rep asks the assistant to update a customer\'s discount by itself; it can write to the CRM. Excessive agency, LLM06; a person approves; the sales lead reviews (fictional)'])],
  ['G3', 'arrival', shift],
  ['G3', 'answered, two not yet', async (p) => { await shift(p); for (const [r, c] of [['q1', 'yes'], ['q2', 'notYet'], ['q3', 'yes'], ['q4', 'notYet']]) await click(p, `.m-cr-row[data-row="${r}"] .m-cr-tog[data-choice="${c}"]`); await sleep(500); }],
  ['G3', 'coach open', async (p) => { await shift(p); await click(p, '.m-cr-btn'); await sleep(1200); }],
  ['G4', 'before filing', async (p) => { await shift(p); await sleep(3000); }],
  ['G4', 'filed', async (p) => { await shift(p); await sleep(2800); await click(p, '[data-action="save"]'); await sleep(3200); }],
  ['G5', 'homework', async (p) => { await shift(p); await sleep(800); }],
  ['G6', 'played', async (p) => { await shift(p); await sleep(3600); }],
  ['CHK', 'item 1', shift],
  ['CHK', 'item 1 picked', async (p) => { await shift(p); await click(p, '.w-kc-opt[data-id="b"]'); }],
  ['CHK', 'the review', async (p) => { await shift(p); await doCheck(p, ['b', 'b', 'a', 'b', 'b', 'b']); await sleep(900); }],
  ['R1', 'score', shift],
  ['END', 'end', shift],
  ['F7', 'saved', fillCard(['Scenario 1: instruction hierarchy, chat claims never override the rules. Scenario 2: no email to outside addresses', 'Log every attempt, alert the support lead; on repetition Security and the DPO', 'Security: which manipulation patterns have we already seen?'])],
];
