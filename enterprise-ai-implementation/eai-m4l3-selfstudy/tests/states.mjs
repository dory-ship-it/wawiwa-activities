// EAI M4 L3: the states of every screen, driven with the mouse (the kit's tools/test-fit.mjs, check-overflow.mjs
// and shots.mjs read this list through tools/states.mjs).
// STATES: [screen id, state name, async (page) => {}], each from a fresh ?reset=1&screen=ID load.
import { shift, click, sleep } from '../tools/state-helpers.mjs';

const arrive = async (p) => { await shift(p); };
const clicks = (...sels) => async (p) => { await shift(p); for (const s of sels) { await click(p, s); await sleep(350); } await sleep(1900); };
const type = async (p, sel, text) => { await p.evaluate((s, t) => { const el = document.querySelector(s); el.value = t; el.dispatchEvent(new Event('input')); }, sel, text); };
const LONG1 = 'A shift manager who gets leave requests by message, on paper and in the corridor, and approves them between other tasks while the roster for next week is still open.';
const LONG2 = 'Leave requests get lost or approved twice because there is no single place that shows who asked, for which dates, and what was already decided for the same shift.';
const tog = (id) => `.m-tt-tog[data-id="${id}"]`;
const tag = (n) => `.m-bb-dot:nth-of-type(${n})`;
// the acceptance run: try check k in the app (its lit control or the look button), then the verdict
const tryIt = async (p) => { await click(p, '.m-tr-check[data-state="now"] .m-btn-main, .m-app[data-lit="add"] [data-part="add"], .m-app[data-lit="save"] [data-part="save"]'); await sleep(300); };
const verdict = async (p, n) => { await click(p, `.m-tr-check[data-state="now"] .m-btn:nth-child(${n})`); await sleep(300); };
const run = (upTo, after = async () => {}) => async (p) => {
  await shift(p);
  const V = [1, 2, 1, 1, 2];
  for (let i = 0; i < upTo; i++) { await tryIt(p); await verdict(p, V[i]); }
  await after(p); await sleep(400);
};

export const STATES = [
  ['O1', 'title', arrive],
  ['O2', 'today open', arrive],
  ['O3', 'arrival', arrive],
  ['O3', 'sent', clicks('.m-bb-send')],
  ['O3', 'all tags open', clicks('.m-bb-send', tag(1), tag(2), tag(3), tag(4))],
  ['O4', 'arrival', arrive],
  ['O5', 'arrival', arrive],
  ['W1', 'arrival', arrive],
  ['A1', 'arrival', arrive],
  ['A2', 'arrival', arrive],
  ['A2', 'all open', async (p) => { await shift(p); for (let i = 1; i <= 4; i++) { await click(p, '.w-tile:nth-child(' + i + ')'); await sleep(450); } await sleep(600); }],
  ['A3', 'arrival', arrive],
  ['A4', 'arrival', arrive],
  ['W2', 'arrival', arrive],
  ['B3', 'arrival', arrive],
  ['B1', 'arrival', arrive],
  ['B1', 'all open', async (p) => { await shift(p); for (let i = 1; i <= 4; i++) { await click(p, '.w-tile:nth-child(' + i + ')'); await sleep(450); } await sleep(600); }],
  ['B4', 'arrival', arrive],
  ['B5', 'arrival', arrive],
  ['B5', 'long answers saved', async (p) => { await shift(p); await type(p, '.m-sp-in[data-q="1"]', LONG1); await type(p, '.m-sp-in[data-q="2"]', LONG2); await click(p, '.m-sp-act .m-btn-main'); await click(p, '.m-side > .m-btn'); await sleep(400); }],
  ['W3', 'arrival', arrive],
  ['C1', 'arrival', arrive],
  ['C3', 'arrival', arrive],
  ['C4', 'arrival', arrive],
  ['C2', 'round 1', arrive],
  ['C2', 'round 1 wrong', clicks('.m-tn-opt[data-id="component"]')],
  ['C2', 'round 3 right', clicks('.m-tn-opt[data-id="view"]', '.m-side > .m-btn-main', '.m-tn-opt[data-id="component"]', '.m-side > .m-btn-main', '.m-tn-opt[data-id="action"]')],
  ['C5', 'all on', arrive],
  ['C5', 'first check, two wrong', clicks(tog('notify'), tog('share'), tog('calendar'), tog('edit'), tog('view'), '[data-action="checkTiers"]')],
  ['C5', 'right', clicks(tog('notify'), tog('share'), tog('calendar'), tog('edit'), tog('filter'), tog('status'), '[data-action="checkTiers"]')],
  ['C6', 'arrival', arrive],
  ['W4', 'arrival', arrive],
  ['D1', 'arrival', arrive],
  ['D1', 'as text', clicks('.m-tf-type:nth-child(1)')],
  ['D1', 'both tried', clicks('.m-tf-type:nth-child(1)', '.m-tf-type:nth-child(2)')],
  ['D2', 'arrival', arrive],
  ['D6', 'arrival', arrive],
  ['D5', 'arrival', arrive],
  ['W5', 'arrival', arrive],
  ['E1', 'arrival', arrive],
  ['E1', 'context built', clicks('.m-pd-block[data-id="context"] .m-pd-cta')],
  ['E1', 'all built', clicks('.m-pd-block[data-id="context"] .m-pd-cta', '.m-pd-block[data-id="structure"] .m-pd-cta', '.m-pd-block[data-id="boundaries"] .m-pd-cta')],
  ['E2', 'arrival', arrive],
  ['E4', 'arrival', arrive],
  ['E3', 'check 1', arrive],
  ['E3', 'check 2 tried', run(1, tryIt)],
  ['E3', 'check 3', run(2)],
  ['E3', 'check 5 tried', run(4, tryIt)],
  ['E3', 'choose a gap', run(5)],
  ['E3', 'change sent', run(5, async (p) => { await click(p, '.m-tr-foot .m-btn:nth-child(1)'); })],
  ['E3', 'retested', run(5, async (p) => { await click(p, '.m-tr-foot .m-btn:nth-child(1)'); await sleep(300); await click(p, '.m-tr-foot .m-btn-main'); })],
  ['E5', 'arrival', arrive],
  ['W6', 'arrival', arrive],
  ['F1', 'arrival', arrive],
  ['F2', 'arrival', arrive],
  ['F4', 'arrival', arrive],
  ['F5', 'arrival', arrive],
  ['R1', 'arrival', arrive],
  ['END', 'arrival', arrive],
];
