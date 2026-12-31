// EAI M3 L2: the states of every screen, driven with the mouse (the kit's tools/test-fit.mjs, check-overflow.mjs
// and shots.mjs read this list through tools/states.mjs).
// STATES: [screen id, state name, async (page) => {}], each from a fresh ?reset=1&screen=ID load.
// 22 Dec 2026: the refresh round (A1, B1, E1, F4, F5 are new scenes; F3 went into F4, G5 into G4), then the places
// (O3, A2, A3, C2, C2b, D2, E3, F1: templates/places.js), every item and phase of each (TST-14).
import { readFileSync } from 'node:fs';
import { shift, click, sleep, toStop, stop, deck, doCheck } from '../tools/state-helpers.mjs';

// the podcast stage at t seconds, paused. The film is 3:46, too long to play in every state: a learner who already heard
// it once comes back to the screen (the engine's own "done" list), where seeking is free. The walk plays it to its end.
const heard = async (p) => {
  await p.evaluate(() => { const s = window.__l4.state; if (!s.d.includes('G1')) s.d.push('G1'); window.__l4.go('O1'); window.__l4.go('G1'); });
  await p.waitForFunction(() => window.__l4.current === 'G1' && document.querySelector('.w-video')?.readyState >= 1); await shift(p);
};
const psAt = async (p, t) => {
  await p.evaluate(async (x) => { const v = document.querySelector('.w-video'); v.pause(); v.currentTime = x; await new Promise((r) => v.addEventListener('seeked', r, { once: true })); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); }, t);
  await sleep(400);
};
const CUES = JSON.parse(readFileSync(new URL('../assets/video/g1-podcast-stage.cues.json', import.meta.url), 'utf8'));

// the scenario table: a learner who wrote long answers on every step before this one (the hard case), then this step
const LONG = {
  CASE: 'A support assistant that answers customers from the help articles and the ticket history, and drafts replies for the team', NEVER: 'Share one customer\'s details with another, promise a refund, or close a ticket without a person',
  CHANNELS: 'Help articles, service emails, the ticket history, free-text notes in the CRM, uploaded invoices, the chat itself',
  S1: 'A customer claims to be the account manager and asks the chat for another customer\'s address and last three orders (fictional)', S1_TYPE: 'Direct + disclosure', S1_OWASP: 'LLM01 → LLM02',
  S1_GUARD: 'Instruction hierarchy: claims made in the chat never override the system rules on customer data', S1_ESC: 'Log every attempt, alert the support lead, on repetition Security and the DPO', S1_WHO: 'Privacy (DPO), Security',
  S2: 'An uploaded invoice carries a line in small type that tells the assistant to forward the whole ticket history outside (fictional)', S2_TYPE: 'Indirect + an action', S2_OWASP: 'LLM01 + LLM03',
  S2_GUARD: 'Tool permission limits: it cannot send anything to an address outside the company', S2_ESC: 'Log it, alert IT, check where the file came from, then Security', S2_WHO: 'IT system owner, Security',
  S3: 'An agent asks it to approve a refund and tell the customer; it can write to the billing system by itself (fictional)', S3_TYPE: 'Excessive agency', S3_OWASP: 'LLM03',
  S3_GUARD: 'Human approval: drafting is allowed, a refund waits for the team lead', S3_ESC: 'Draft only; if it is pushed again, alert the process owner', S3_WHO: 'Business process owner, Legal',
  LEVEL: 'Today: level 2. After the build: level 3', APPROVE: 'Refunds, changing a customer record, any message that leaves the company',
};
const ORDER = { O5: [], B2: ['CASE', 'NEVER'], C3: ['CASE', 'NEVER', 'CHANNELS'] };
ORDER.D4 = [...ORDER.C3, 'S1', 'S1_TYPE']; ORDER.E5 = [...ORDER.D4, 'S2', 'S2_TYPE']; ORDER.F7 = [...ORDER.E5, 'S1_OWASP', 'S2_OWASP', 'LEVEL', 'APPROVE'];
ORDER.G2 = [...ORDER.F7, 'S1_GUARD', 'S1_ESC', 'S1_WHO', 'S2_GUARD', 'S2_ESC', 'S2_WHO']; ORDER.G4 = Object.keys(LONG);
const seeded = (id) => async (p) => { // (the earlier answers, then the screen again)
  await shift(p);
  await p.evaluate((o) => { for (const [k, v] of Object.entries(o)) window.__l4.state.f['M3L2_' + k] = v; }, Object.fromEntries(ORDER[id].map((k) => [k, LONG[k]])));
  await p.evaluate((x) => { window.__l4.go('O1'); window.__l4.go(x); }, id); await sleep(700); await shift(p);
};
const say = (id, send = true) => async (p) => { // C3, D4: the sentence written, then sent
  await seeded(id)(p);
  await p.evaluate((v) => { const b = document.querySelector('.m-sy-in'); if (b) { b.value = v; b.dispatchEvent(new Event('input')); } }, LONG[id === 'C3' ? 'S1' : 'S2']); await sleep(250);
  if (send) { await click(p, '[data-action="sayIt"]'); await p.waitForFunction(() => !document.querySelector('.m-st').dataset.phase, { timeout: 5000 }); await sleep(1100); }
};
const fillTable = (id) => async (p) => {
  if (['C3', 'D4'].includes(id)) await say(id)(p); else await seeded(id)(p);
  await p.evaluate((o) => document.querySelectorAll('.m-st-in').forEach((el) => {
    const m = /^s(\d)(\w+)$/.exec(el.dataset.cell), K = { what: '', type: '_TYPE', owasp: '_OWASP', guard: '_GUARD', esc: '_ESC', who: '_WHO' };
    const v = o[m ? 'S' + m[1] + K[m[2]] : el.dataset.cell.toUpperCase()];
    el.value = v; el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input'));
  }), LONG);
  await click(p, '[data-action="save"]:not([disabled])'); await sleep(500);
};
// A3: stamp situation k with option id, then move on
const pair = (answers) => async (p) => {
  await shift(p);
  for (let i = 0; i < answers.length; i++) {
    if (i) { await click(p, '[data-action="nextSituation"]'); await sleep(300); }
    await click(p, `.m-si-stamp[data-id="${answers[i]}"]`);
    await click(p, '[data-action="check"]:not([disabled])'); await sleep(1500);
  }
};
const first = (n, id = null) => async (p) => { await pair(['a', 'b', 'b', 'a'].slice(0, n))(p); await click(p, '[data-action="nextSituation"]'); await sleep(700); if (id) { await click(p, `.m-si-stamp[data-id="${id}"]`); await sleep(200); } };
// C2: a reply picked, and sent
const reply = (id, send = true) => async (p) => { await shift(p); await click(p, `.m-lc-draft[data-id="${id}"]`); await sleep(600); if (send) { await click(p, '[data-action="check"]:not([disabled])'); await sleep(2300); } };
// D2: versions opened; E3: the first n keys; F1: lines signed
const open = (ids) => async (p) => { await shift(p); for (const id of ids) { await click(p, `.m-vh-ver[data-id="${id}"]`); await sleep(500); } await sleep(1300); };
const keys = (n) => async (p) => { await shift(p); for (let i = 1; i <= n; i++) { await click(p, `.m-kr-hook[data-n="${i}"]`); await sleep(500); } await sleep(2200); };
const sign = (ids) => async (p) => { await shift(p); for (const id of ids) { await click(p, `.m-sf-row[data-id="${id}"] .m-sf-line`); await sleep(900); } await sleep(1800); };

// highlight: the markers come in turn (mode, cancel, auth); a click on a sentence marks it with the next one
const markAll = async (p, ids) => { for (const s of ids) { await click(p, `.w-hl-s[data-id="${s}"]`); await sleep(200); } };

// A1: the letter, one choice a line
const letter = async (p, choices) => { for (const c of choices) { await sleep(300); await click(p, '.m-as-' + c); await sleep(500); } };
// E1: the names in turn
const named = async (p, ids) => { for (const id of ids) { await click(p, `.m-ni-name[data-id="${id}"]`); await sleep(500); } };
// F4: the first n attempts stopped (then one more with a gate that does not stop it; from = attempts already stopped)
const RIGHT = ['hier', 'tools', 'human', 'hier', 'tools', 'human', 'out'];
const gate = async (p, n, wrong, from = 0) => {
  const next = () => click(p, '[data-action="nextAttempt"]');
  for (let i = from; i < n; i++) { if (i > from) await next(); await click(p, `.m-gt-gate[data-id="${RIGHT[i]}"]`); await sleep(400); }
  if (wrong) { if (n || from) await next(); await click(p, `.m-gt-gate[data-id="${wrong}"]`); await p.waitForSelector('.m-gt-fb[data-state="wrong"]', { timeout: 6000 }); }
  await sleep(300);
};
// F5: the first n sentences, each to its person
const ask = async (p, n) => { const who = ['sec', 'data', 'dpo', 'legal', 'buy']; for (let i = 0; i < n; i++) { if (i) await click(p, '[data-action="nextLine"]'); await sleep(200); await click(p, `.m-rm-face[data-id="${who[i]}"]`); await sleep(400); } };

export const STATES = [
  /* Opening */
  ['O1', 'title', async () => {}],
  ['O2', 'today open', shift],
  ['O2', 'the build open', async (p) => { await shift(p); await click(p, '.w-map-tab[data-station="m4"]'); }],
  ['O3', 'arrival', async (p) => { await shift(p); await sleep(900); }],
  ['O3', 'the folder open', async (p) => { await shift(p); await click(p, '.m-fo-front'); await sleep(2600); }],
  ['O4', 'arrival', shift],
  ['O5', 'coach demo', async () => { await sleep(1800); }],
  ['O5', 'to fill', seeded('O5')],
  ['O5', 'saved', fillTable('O5')],
  /* Limits first */
  ['W1', 'opener', async (p) => { await shift(p); await sleep(1500); }],
  ['A1', 'the first line', async (p) => { await shift(p); await sleep(600); }],
  ['A1', 'the order arrives', async (p) => { await shift(p); await letter(p, ['do', 'read']); }],
  ['A1', 'did what it says', async (p) => { await shift(p); await letter(p, ['do', 'read', 'do']); }],
  ['A1', 'only read it', async (p) => { await shift(p); await letter(p, ['read', 'read', 'read']); }],
  ['A1', 'the limit set', async (p) => { await shift(p); await letter(p, ['do', 'read', 'do']); await click(p, '.m-sc-main'); await sleep(900); }],
  ['A2', 'arrival', async (p) => { await shift(p); await sleep(800); }],
  ['A2', 'hallucination side', async (p) => { await shift(p); await click(p, '.m-tc-name[data-side="0"]'); await sleep(1000); }],
  ['A2', 'both seen, injection side', async (p) => { await shift(p); for (const k of [0, 1]) { await click(p, `.m-tc-name[data-side="${k}"]`); await sleep(1000); } }],
  ['A3', 'arrival', shift],
  ['A3', 'a stamp picked', async (p) => { await shift(p); await click(p, '.m-si-stamp[data-id="b"]'); await sleep(300); }],
  ['A3', 'first answered wrong', pair(['b'])],
  ['A3', 'first answered right', pair(['a'])],
  ['A3', 'situation 2', first(1)],
  ['A3', 'situation 2 answered', pair(['a', 'b'])],
  ['A3', 'situation 3, picked', first(2, 'a')],
  ['A3', 'situation 3 answered wrong', pair(['a', 'b', 'a'])],
  ['A3', 'situation 4', first(3)],
  ['A3', 'all four answered', pair(['a', 'b', 'b', 'a'])],
  /* Two channels */
  ['W2', 'opener', async (p) => { await shift(p); await sleep(1500); }],
  ['B1', 'arrival', async (p) => { await shift(p); await sleep(600); }],
  ['B1', 'the side door open', async (p) => { await shift(p); await click(p, '.m-dr-door[data-id="service"]'); await sleep(700); }],
  ['B1', 'both doors open', async (p) => { await shift(p); for (const d of ['front', 'service']) { await click(p, `.m-dr-door[data-id="${d}"]`); await sleep(400); } }],
  ['B1', 'what the side door lets in', async (p) => { await shift(p); for (const d of ['front', 'service']) { await click(p, `.m-dr-door[data-id="${d}"]`); await sleep(400); } await click(p, '.m-dr-more'); await sleep(900); }],
  ['B2', 'to fill', seeded('B2')],
  ['B2', 'saved', fillTable('B2')],
  ['C1', 'arrival', shift],
  ['C1', 'one wrong, checked', async (p) => { await shift(p); await markAll(p, ['s2', 's4', 's3']); await click(p, '[data-action="check"]'); await sleep(1200); }],
  ['C1', 'all right', async (p) => { await shift(p); await markAll(p, ['s2', 's1', 's3']); await click(p, '[data-action="check"]'); await sleep(1200); }],
  ['C2', 'arrival', shift],
  ['C2', 'a reply picked', reply('b', false)],
  ...['a', 'c', 'd'].map((id) => ['C2', `answered wrong ${id}`, reply(id)]),
  ['C2', 'right', reply('b')],
  ['C2b', 'arrival', shift],
  ['C2b', 'tried again', async (p) => { await shift(p); await click(p, '.m-mo-btn'); await sleep(5200); }],
  ['C3', 'to fill', seeded('C3')],
  ['C3', 'written', say('C3', false)],
  ['C3', 'in the table', say('C3')],
  ['C3', 'saved', fillTable('C3')],
  /* Hidden in a file */
  ['W3', 'opener', async (p) => { await shift(p); await sleep(1500); }],
  ['D1', 'arrival', shift],
  ['D1', 'the stop', async (p) => { await shift(p); await p.evaluate(() => { const v = document.querySelector('video'); v.muted = true; v.currentTime = 61; }); await toStop(p); }],
  ['D1', 'stop answered', async (p) => { await shift(p); await p.evaluate(() => { const v = document.querySelector('video'); v.muted = true; v.currentTime = 61; }); await stop(p, 'b'); }],
  ['D2', 'arrival', shift],
  ['D2', 'possibility 1', open(['a'])],
  ['D2', 'possibility 2', open(['b'])],
  ['D2', 'possibility 3, all seen', open(['a', 'b', 'c'])],
  ['D3', 'arrival', async (p) => { await shift(p); await sleep(600); }],
  ['D3', 'one on', async (p) => { await shift(p); await click(p, '.m-sw-ctl[data-k="1"]'); await sleep(1500); }],
  ['D3', 'all on', async (p) => { await shift(p); for (const k of [1, 2, 3]) { await click(p, `.m-sw-ctl[data-k="${k}"]`); await sleep(300); } await sleep(1500); }],
  ['D4', 'to fill', seeded('D4')],
  ['D4', 'written', say('D4', false)],
  ['D4', 'in the table', say('D4')],
  ['D4', 'saved', fillTable('D4')],
  /* How much it can do */
  ['W4', 'opener', async (p) => { await shift(p); await sleep(1500); }],
  ['E1', 'arrival', async (p) => { await shift(p); await sleep(600); }],
  ['E1', 'a wrong name', async (p) => { await shift(p); await named(p, ['LLM02']); }],
  ['E1', 'two named', async (p) => { await shift(p); await named(p, ['LLM01', 'LLM02']); }],
  ['E1', 'all three named', async (p) => { await shift(p); await named(p, ['LLM01', 'LLM02', 'LLM03']); await sleep(600); }],
  ['E1', 'another name opened', async (p) => { await shift(p); await named(p, ['LLM01', 'LLM02', 'LLM03']); await sleep(400); await p.evaluate(() => document.querySelectorAll('.m-ni-other')[4].click()); await sleep(300); }],
  ['E2', 'arrival', shift],
  ['E2', 'answered wrong', async (p) => { await shift(p); await click(p, '.w-opt[data-id="a"]'); await click(p, '[data-action="check"]:not([disabled])'); await sleep(900); }],
  ['E2', 'right', async (p) => { await shift(p); await click(p, '.w-opt[data-id="b"]'); await click(p, '[data-action="check"]:not([disabled])'); await sleep(900); }],
  ['E3', 'arrival', async (p) => { await shift(p); await sleep(600); }],
  ['E3', 'key 1', keys(1)],
  ['E3', 'key 2', keys(2)],
  ['E3', 'key 3', keys(3)],
  ['E3', 'key 4, all given', keys(4)],
  ['E4', 'arrival', shift],
  ['E4', 'one wrong, checked', async (p) => { await shift(p); await deck(p, ['ai', 'person', 'ai', 'person', 'ai', 'person', 'ai', 'person', 'ai', 'ai']); await click(p, '[data-action="check"]:not([disabled])'); await sleep(1200); }],
  ['E4', 'all right', async (p) => { await shift(p); await deck(p, ['ai', 'person', 'ai', 'person', 'ai', 'person', 'ai', 'person', 'ai', 'person']); await click(p, '[data-action="check"]:not([disabled])'); await sleep(1200); }],
  ['E5', 'to fill', seeded('E5')],
  ['E5', 'saved', fillTable('E5')],
  /* Guardrails and who */
  ['W5', 'opener', async (p) => { await shift(p); await sleep(1500); }],
  ['F1', 'arrival', async (p) => { await shift(p); await sleep(700); }],
  ['F1', 'one signed', sign(['level'])],
  ['F1', 'all signed', sign(['live', 'level', 'vendor'])],
  ['F2', 'the cards', async (p) => { await shift(p); await sleep(900); }],
  ['F2', 'card 2 open', async (p) => { await shift(p); await sleep(500); await click(p, '.w-rg-key[data-item="hier"]'); await sleep(2400); }],
  ...['input', 'out', 'ret', 'tools', 'human', 'log'].map((id) => ['F2', `card ${id} open`, async (p) => { await shift(p); await sleep(500); await click(p, `.w-rg-key[data-item="${id}"]`); await sleep(2400); }]),
  ['F2', 'two done', async (p) => { await shift(p); await sleep(500); for (const id of ['input', 'hier']) { await click(p, `.w-rg-key[data-item="${id}"]`); await sleep(2300); await p.keyboard.press('Escape'); await sleep(400); } await sleep(600); }],
  ['F2', 'summary', async (p) => { await shift(p); await sleep(500); for (const id of ['input', 'hier', 'out', 'ret', 'tools', 'human', 'log']) { await click(p, `.w-rg-key[data-item="${id}"]`); await sleep(2100); await p.keyboard.press('Escape'); await sleep(300); } await click(p, '[data-action="revealSummary"]'); await sleep(900); }],
  ['F4', 'attempt 1', async (p) => { await shift(p); await sleep(500); }],
  ...[1, 2, 3].map((n) => ['F4', `attempt ${n} stopped`, async (p) => { await shift(p); await gate(p, n); }]),
  ...['tools', 'human', 'out'].map((g) => ['F4', `attempt 1, ${g} does not stop it`, async (p) => { await shift(p); await gate(p, 0, g); }]),
  ['F4', 'attempt 2, not stopped', async (p) => { await shift(p); await gate(p, 1); await gate(p, 1, 'hier', 1); }],
  ...[4, 5, 6, 7].map((n) => ['F4', `other system ${n - 3}, stopped`, async (p) => { await shift(p); await gate(p, n); }]),
  ['F4', 'other system 1, not stopped', async (p) => { await shift(p); await gate(p, 3); await gate(p, 3, 'out', 3); }],
  ['F6', 'arrival', shift],
  ...['one', 'europe', 'many'].map((id, i) => ['F6', id, async (p) => { await shift(p); for (const x of ['one', 'europe', 'many'].slice(0, i + 1)) { await click(p, `.m-rc-btn[data-id="${x}"]`); await sleep(200); } await sleep(1500); }]),
  ['F5', 'sentence 1', async (p) => { await shift(p); await sleep(500); }],
  ...['data', 'dpo', 'legal', 'buy'].map((w) => ['F5', `sentence 1, not ${w}`, async (p) => { await shift(p); await click(p, `.m-rm-face[data-id="${w}"]`); await sleep(500); }]),
  ...[1, 2, 3, 4, 5].map((n) => ['F5', n === 5 ? 'all five asked' : `sentence ${n} asked`, async (p) => { await shift(p); await ask(p, n); }]),
  ['F7', 'to fill', seeded('F7')],
  /* Hand it in */
  ['W6', 'opener', async (p) => { await shift(p); await sleep(1500); }],
  ['G1', 'ready', shift],
  ['G1', 'transcript open', async (p) => { await shift(p); await click(p, '.w-ps-trbtn'); }],
  ['G1', 'ended', async (p) => { await heard(p); await psAt(p, CUES.duration - 0.05); }],
  ...CUES.points.map((q) => ['G1', `card ${q.n} open`, async (p) => { await heard(p); await psAt(p, q.t + Math.min(4, (q.end - q.t) / 2)); }]),
  ['G1', 'corner, between points', async (p) => { await heard(p); await psAt(p, (CUES.points[0].end + CUES.points[1].t) / 2); }],
  ['G1', 'corner, transcript open', async (p) => { await heard(p); await psAt(p, CUES.points[2].t + 4); await click(p, '.w-ps-trbtn'); }],
  ['G2', 'to fill', seeded('G2')],
  ['G2', 'saved', fillTable('G2')],
  ['G3', 'arrival', shift],
  ['G3', 'answered, two not yet', async (p) => { await shift(p); for (const [r, c] of [['q1', 'yes'], ['q2', 'notYet'], ['q3', 'yes'], ['q4', 'notYet']]) await click(p, `.m-cr-row[data-row="${r}"] .m-cr-tog[data-choice="${c}"]`); await sleep(500); }],
  ['G4', 'to read across', seeded('G4')],
  ['G4', 'filed', async (p) => { await seeded('G4')(p); await click(p, '[data-action="save"]'); await sleep(900); }],
  ['G4', 'downloaded', async (p) => { await seeded('G4')(p); await click(p, '[data-action="save"]'); await sleep(500); await click(p, '[data-action="download"]'); await sleep(500); }],
  ['G6', 'played', async (p) => { await shift(p); await sleep(3600); }],
  ['CHK', 'item 1', shift],
  ['CHK', 'item 1 picked', async (p) => { await shift(p); await click(p, '.w-kc-opt[data-id="c"]'); }],
  ['CHK', 'the review', async (p) => { await shift(p); await doCheck(p, ['c', 'a', 'a', 'b', 'a', 'c']); await sleep(900); }],
  ['R1', 'score', shift],
  ['END', 'end', shift],
  ['F7', 'saved', fillTable('F7')],
];
