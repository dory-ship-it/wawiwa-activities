// EAI M4 L4: the states of every screen, driven with the mouse (tools/test-fit.mjs, check-overflow.mjs and shots.mjs
// read this list through tools/states.mjs). STATES: [screen id, state name, async (page) => {}], each from a fresh load.
import { shift, click, sleep, go } from '../tools/state-helpers.mjs';

const arrive = async (p) => { await shift(p); await sleep(300); };
const clicks = (...sels) => async (p) => { await arrive(p); for (const s of sels) { await click(p, s); await sleep(260); } await sleep(700); };
const type = async (p, sel, t) => { await p.waitForSelector(sel); await p.evaluate((s, v) => { const e = document.querySelector(s); e.value = v; e.dispatchEvent(new Event('input')); }, sel, t); };
const CHECK = '[data-action="check"]:not([disabled])', NEXT = '[data-action="nextRound"]';
const word = (id) => `.wp-word[data-id="${id}"]`, strip = (id) => `.sl-strip[data-id="${id}"]`, row = (n) => `.pk-row[data-id="r${n}"]`, card = (id) => `.bx-card [data-id="${id}"]`, spot = (id) => `.hs-${id}`, part = (id) => `.pr-l[data-id="${id}"]`;
const look = async (p) => { await arrive(p); await click(p, '.lk-go'); await sleep(2300); };
const see = (n) => async (p) => { await look(p); await click(p, '.lk-cover'); await click(p, '.lk-words'); for (let i = 0; i < n; i++) { await click(p, `.lk-row [data-i="${i}"]`); await sleep(120); } await sleep(300); };
const real = (v, after = null) => async (p) => { await arrive(p); for (const x of v) { await click(p, `.re-b[data-v="${x === 'y' ? 'yes' : 'no'}"]`); await sleep(160); } if (after) await click(p, after); await sleep(800); };
const save3 = (n) => async (p) => { await arrive(p); for (let i = 0; i < n; i++) { await sleep(400 + i * 500); await click(p, '.dr-b[data-hit="true"]'); } await sleep(500); };
const rewrite = (id, t) => async (p) => { await arrive(p); await click(p, `.wd-spot[data-id="${id}"] .wd-text`); await type(p, '.wd-spot textarea', t); await click(p, '.wd-go'); await sleep(400); };
const LONG = 'We could not save this request because the connection dropped. Your text is still here, so try again in a minute.';
const REQ = ['When Save works, show "Request saved" in the form, with a link to the request that was just added to the team list.', 'On a phone, keep the Save button at the bottom of the screen.', 'When the due date has passed, show under the field: "Choose today or a later date."'];
const ask = (n) => async (p) => { await arrive(p); for (let i = 0; i < n; i++) { await type(p, '.rq-in textarea', REQ[i]); await click(p, '[data-action="add"]'); await sleep(200); } await sleep(300); };

const dress = (o) => clicks(...Object.entries(o).flatMap(([b, v]) => [`.ds-v[data-id="${v}"]`, `.ds-slot[data-id="${b}"]`]), CHECK), turn = (...x) => clicks(...x.map((i) => `.tn-s[data-id="${i}"]`), CHECK);
const lines2 = (a) => clicks(...a.map((v, i) => `.dt-row:nth-child(${i + 1}) [data-v="${v}"]`)), act = (...a) => clicks(...a.map((x) => `[data-action="${x}"]`));
const tiles = (a) => clicks(...a.map((v, i) => `.dt-tile:nth-child(${i + 1}) [data-v="${v}"]`));
const DRESSED = { send: 'primary', draft: 'secondary', delete: 'danger', cancel: 'quiet' }, WRONG = { send: 'primary', draft: 'danger', delete: 'secondary', cancel: 'quiet' };

export const STATES = [
  ['O1', 'title', arrive], ['O2', 'today open', arrive],
  ['O3', 'arrival', arrive],
  ['O3', 'pressed', async (p) => { await arrive(p); await click(p, '[data-action="save"]'); await sleep(1300); }],
  ['O3', 'answered', async (p) => { await arrive(p); await click(p, '[data-action="save"]'); await sleep(1300); await click(p, '[data-action="say"][data-id="unsure"]'); await sleep(400); }],
  ['O4', 'arrival', arrive], ['O5', 'arrival', arrive], ['O5', 'example', act('example')], ['O5', 'own', act('openOwn')],
  ['W1', 'arrival', arrive],
  ['A1', 'arrival', arrive],
  ['A1', 'apart', async (p) => { await arrive(p); await click(p, '.ly-handle'); await sleep(1300); }],
  ['A2', 'arrival', arrive],
  ['A3', 'arrival', arrive],
  ['A3', 'gone', look],
  ['A3', 'marked', async (p) => { await look(p); await click(p, '.lk-cover'); await sleep(400); }],
  ['A3', 'one word', see(2)], ['A3', 'five words', see(5)],
  ['A4', 'arrival', arrive],
  ['A4', 'wrong', clicks(word('load'))],
  ['A4', 'both right', clicks(word('primary'), NEXT, word('load'))],
  ['W2', 'arrival', arrive],
  ['B1', 'arrival', arrive],
  ['B2', 'arrival', arrive],
  ['B2', 'wrong', clicks('.wn[data-id="copy"]', CHECK)], ['B2', 'right', clicks('.wn[data-id="move"]', CHECK)],
  ['B3', 'arrival', arrive], ['B3', 'example', async (p) => { await go(p, 'O5'); await act('example')(p); await go(p, 'B3'); await sleep(700); }],
  ['B4', 'arrival', arrive], ['B4', 'tracker shown, three found', real('ynnn', '[data-action="peek"]')], ['B4', 'all six found', real('nnnnnn')],
  ['W3', 'arrival', arrive],
  ['C1', 'arrival', arrive], ['C1', 'three found', clicks(spot('place'), spot('colour'), spot('order'))],
  ['C1', 'all found', clicks(spot('place'), spot('colour'), spot('order'), spot('rows'), spot('name'), spot('date'))],
  ['C2', 'arrival', arrive], ['C2', 'code', clicks(part('code'))], ['C2', 'table', clicks(part('table'))], ['C2', 'severity', clicks(part('severity'))],
  ['C2', 'smallest change', clicks(part('minimal'))], ['C2', 'scope', clicks(part('scope'))], ['C2', 'stop, three tried', clicks(part('code'), part('severity'), part('stop'))],
  ['C3', 'arrival', arrive], ['C3', 'strip placed', clicks(strip('easy'))], ['C3', 'wrong', clicks(strip('easy'), CHECK)],
  ['C3', 'both right', clicks(strip('scope'), CHECK, NEXT, strip('stop'), CHECK)],
  ['C4', 'arrival', arrive], ['C4', 'first check, two right', clicks(row(1), row(2), row(5), CHECK)],
  ['C4', 'shown', clicks(row(1), row(2), row(5), CHECK, row(4), CHECK)], ['C4', 'right', clicks(row(1), row(2), row(3), CHECK)],
  ['C5', 'arrival', arrive], ['C5', 'example report', async (p) => { await go(p, 'O5'); await act('example')(p); await go(p, 'C5'); await sleep(700); }], ['C5', 'rows', async (p) => { await arrive(p); await type(p, 'textarea', '1. Send has no confirmation. Form. Blocking.'); await click(p, '[data-action="rows"]'); await sleep(400); }], ['C5', 'rows filled', act('example')],
  ['C6', 'arrival', arrive], ['C6', 'wrong card', clicks(card('states'))], ['C6', 'right card', clicks(card('ux'))],
  ['C6', 'scored wrong', clicks(card('ux'), '[data-action="nextQ"]', card('system'), '[data-action="nextQ"]', card('polish'))],
  ['C6', 'scored right, polish open', clicks(card('ux'), '[data-action="nextQ"]', card('system'), '[data-action="nextQ"]', card('language'), '[data-action="library"]', '.bx-tabs [data-id="polish"]')],
  ['W4', 'arrival', arrive],
  ['D1', 'arrival', arrive], ['D1', 'wrong button', clicks('.dr-b[data-hit="false"]')], ['D1', 'second', save3(1)], ['D1', 'third', save3(2)], ['D1', 'one button', save3(3)],
  ['D2', 'arrival', arrive], ['D2', 'first check', dress(WRONG)], ['D2', 'right', dress(DRESSED)], ['D3', 'arrival', arrive],
  ['W5', 'arrival', arrive],
  ['E1', 'arrival', arrive], ['E1', 'cut', async (p) => { await arrive(p); await p.focus('.rz-h'); await p.keyboard.press('Enter'); await sleep(500); }],
  ['E1', 'restructured', async (p) => { await arrive(p); await p.focus('.rz-h'); await p.keyboard.press('Enter'); await click(p, '[data-action="restructure"]'); await sleep(500); }],
  ['E2', 'arrival', arrive], ['E2', 'first check', turn('menu', 'back', 'cols', 'phone')], ['E2', 'right', turn('menu', 'back', 'cols', 'steps')], ['E3', 'arrival', arrive], ['E4', 'arrival', arrive], ['E4', 'words placed', clicks('.fd-o[data-id="b"]')], ['E4', 'wrong, they are lost', clicks('.fd-o[data-id="b"]', CHECK)], ['E4', 'right', clicks('.fd-o[data-id="c"]', CHECK)], ['E4', 'first request', async (p) => { await clicks('.fd-o[data-id="c"]', CHECK)(p); await sleep(1800); }],
  ['E5', 'arrival', arrive], ['E5', 'typing', clicks('.is-err .wd-text')], ['E5', 'typing the date error', clicks('.is-inv .wd-text')], ['E5', 'compare, long text', rewrite('err', LONG)], ['E5', 'compare empty list', rewrite('non', LONG)],
  ['E6', 'arrival', arrive], ['E6', 'all answered', tiles(['yes', 'no', 'no', 'yes', 'yes', 'no', 'yes', 'yes'])],
  ['W6', 'arrival', arrive],
  ['F1', 'choose three of six', async (p) => { await go(p, 'B4'); await real('nnnnnn')(p); await go(p, 'F1'); await sleep(500); for (const n of [1, 2, 6]) await click(p, `.rq-pick:nth-child(${n})`); await sleep(300); }],
  ['F1', 'arrival', arrive], ['F1', 'example', clicks('[data-action="example"]')],
  ['F1', 'vague', async (p) => { await arrive(p); await type(p, '.rq-in textarea', 'Make the form better and more modern please'); await click(p, '[data-action="add"]'); await sleep(300); }],
  ['F1', 'one added, long', ask(1)], ['F1', 'all three', ask(3)],
  ['F2', 'arrival', arrive], ['F2', 'example', async (p) => { await go(p, 'O5'); await act('example')(p); await go(p, 'F2'); await sleep(700); }], ['F3', 'arrival', arrive], ['F3', 'all answered', lines2(['yes', 'yes', 'no', 'yes'])], ['F4', 'arrival', arrive], ['F5', 'arrival', arrive], ['F5', 'my own page, long', async (p) => { await go(p, 'B4'); await real('nnnnnn')(p); await go(p, 'F1'); await sleep(500); for (const n of [1, 2, 6]) await click(p, `.rq-pick:nth-child(${n})`); await click(p, '[data-action="choose"]'); await sleep(300); for (let i = 0; i < 3; i++) { await type(p, '.rq-in textarea', LONG + ' Then show what was kept, and one thing to do.'); await click(p, '[data-action="add"]'); await sleep(200); } await go(p, 'F2'); await sleep(400); await type(p, '[data-key="M4L4_L1"]', 'It happens rarely. It goes in the next round.'); await sleep(200); await go(p, 'F5'); await sleep(1800); }], ['R1', 'arrival', arrive], ['END', 'arrival', arrive],
];
