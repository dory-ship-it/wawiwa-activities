// EAI M4 L3: the states of every screen, driven with the mouse (the kit's tools/test-fit.mjs, check-overflow.mjs
// and shots.mjs read this list through tools/states.mjs).
// STATES: [screen id, state name, async (page) => {}], each from a fresh ?reset=1&screen=ID load.
import { shift, click, sleep, deck } from '../tools/state-helpers.mjs';

const arrive = async (p) => { await shift(p); };
const clicks = (...sels) => async (p) => { await shift(p); for (const s of sels) { await click(p, s); await sleep(350); } await sleep(1900); };
const type = async (p, sel, text) => { await p.evaluate((s, t) => { const el = document.querySelector(s); el.value = t; el.dispatchEvent(new Event('input')); }, sel, text); };
const LONG1 = 'A shift manager who gets leave requests by message, on paper and in the corridor, and approves them between other tasks while the roster for next week is still open.';
const LONG2 = 'Leave requests get lost or approved twice because there is no single place that shows who asked, for which dates, and what was already decided for the same shift.';
const by = (...labels) => async (p) => { await shift(p); for (const t of labels) { await p.evaluate((x) => { const e = [...document.querySelectorAll('.w-main button')].find((y) => y.textContent.includes(x) && !y.disabled && y.checkVisibility()); if (!e) throw new Error('no button ' + x); e.click(); }, t); await sleep(500); } await sleep(1600); };
const four = (qs) => async (p) => { await p.evaluate(([a, b]) => { ['IDEA', 'Q1', 'Q2', 'Q3', 'Q4'].forEach((k, i) => { window.__l4.state.f['M4L3_' + k] = i ? (i % 2 ? a : b) : 'Leave requests in one place'; }); window.__l4.go('W4'); }, [LONG1, LONG2]); await sleep(300); await p.evaluate((id) => window.__l4.go(id), qs[0] === 1 ? 'C4' : 'D5'); await arrive(p); for (const q of qs) await type(p, '#w-oc-in-q' + q, q % 2 ? LONG1 : LONG2); await click(p, '.w-oc-save'); await sleep(900); };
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

const markAll = async (p, ids) => { for (const x of ids) { await click(p, `.w-hl-s[data-id="${x}"]`); await sleep(200); } };
const pick = (id) => async (p) => { await shift(p); await click(p, `.w-opt[data-id="${id}"]`); await click(p, '[data-action="check"]:not([disabled])'); await sleep(900); };
const CHECK = '[data-action="check"]:not([disabled])';
const save = (...pairs) => async (p) => { await shift(p); for (const [sel, t] of pairs) await type(p, sel, t); await click(p, '[data-action="save"]:not([disabled])'); await sleep(900); };
const S1 = 'A shift manager who gets leave requests by message';

export const STATES = [
  ['O1', 'title', arrive],
  ['O2', 'today open', arrive],
  ['O3', 'arrival', arrive],
  ['O3', 'sent', clicks('.m-bb-send')],
  ['O3', 'all tags open', clicks('.m-bb-send', tag(1), tag(2), tag(3), tag(4))],
  ['O4', 'arrival', arrive],
  ['O4', 'saved', save(['#w-field-2, .w-input', 'The list order'])],
  ['A1', 'arrival', arrive],
  ['A1', 'first house', by('Order a house', 'Build it')],
  ['A1', 'the five parts', by('Order a house', 'Build it', 'Ask again', 'Ask again', 'Why did')],
  ['A2', 'arrival', arrive],
  ['A2', 'one open', clicks('.w-tile:nth-child(1)')],
  ['A2', 'all open', async (p) => { await shift(p); for (let i = 1; i <= 4; i++) { await click(p, '.w-tile:nth-child(' + i + ')'); await sleep(450); } await sleep(600); }],
  ['A3', 'arrival', arrive],
  ['A4', 'arrival', arrive],
  ['A4', 'round 1 right', pick('a')],
  ['A5', 'arrival', arrive],
  ['A5', 'the wall', by('Move it in')],
  ['A5', 'three reasons', by('Move it on', 'What does this')],
  ['A6', 'arrival', arrive],
  ['A6', 'eight standing', by('Put down', 'Add two', 'Add two', 'Add the last')],
  ['A6', 'fallen', by('Put down', 'Add two', 'Add two', 'Add the last', 'Which problem')],
  ['A6', 'back', by('Put down', 'Add two', 'Add two', 'Add the last', 'Which problem', 'Answer it again')],
  ['W2', 'arrival', arrive],
  ['B3', 'arrival', arrive],
  ['B3', 'team leads', by('The team leads')],
  ['B3', 'one person', by('One person')],
  ['B1', 'arrival', arrive],
  ['B1', 'half way', by('Answer Maya', 'What should')],
  ['B1', 'the longest chat', by('Answer Maya', 'What should', 'Which colours', 'What happened', 'Should we', 'Where do')],
  ['B4', 'arrival', arrive],
  ['B4', 'voice 1 sorted', clicks('.w-vc-role-btn[data-role="product"]')],
  ...[1, 2, 3].map((n) => ['B4', `voice ${n + 1}`, async (p) => { await shift(p); for (let i = 0; i < n; i++) { await click(p, '.w-vc-role-btn[data-role="product"]'); await sleep(500); await p.evaluate((t) => [...document.querySelectorAll('.w-vc-panel button')].find((b) => b.textContent.includes(t))?.click(), 'Next voice'); await sleep(600); } }]),
  ['B5', 'arrival', arrive],
  ['B5', 'saved', save(['.w-input', 'Leave requests in one place'])],
  ['W3', 'arrival', arrive],
  ['C1', 'arrival', arrive],
  ['C3', 'arrival', arrive],
  ['C3', 'right', pick('c')],
  ['C4', 'arrival', arrive],
  ['C4', 'long answers saved', four([1, 2, 3, 4])],
  ['C2', 'round 1', arrive],
  ['C2', 'round 1 wrong', clicks('.m-tn-opt[data-id="component"]')],
  ['C2', 'round 3 right', clicks('.m-tn-opt[data-id="view"]', '.m-side > .m-btn-main', '.m-tn-opt[data-id="component"]', '.m-side > .m-btn-main', '.m-tn-opt[data-id="action"]')],
  ['C5', 'arrival', arrive],
  ['C5', 'eight sacks', by('See the balloon')],
  ['C5', 'half way', by('See the balloon', 'Filters', 'Create a request', 'Notifications')],
  ['C5', 'it flies', by('See the balloon', 'Filters', 'Calendar', 'Notifications', 'Edit a', 'Sharing', 'Status')],
  ['W4', 'arrival', arrive],
  ['D1', 'arrival', arrive],
  ['D1', 'as text', clicks('.m-tf-type:nth-child(1)')],
  ['D1', 'both tried', clicks('.m-tf-type:nth-child(1)', '.m-tf-type:nth-child(2)')],
  ['D2', 'arrival', arrive],
  ['D2', 'status shown', clicks('[data-action="caseToggle"]')],
  ['D3', 'arrival', arrive],
  ['D3', 'three ways', by('Go to the machine')],
  ['D3', 'empty', by('Go to the machine', 'Come when')],
  ['D3', 'end', by('Go to the machine', 'Come when', 'Go on', 'Use a card', 'Go on', 'Press OK', 'Go on')],
  ['D6', 'arrival', arrive],
  ['D6', 'one flagged', clicks('.w-map-field[data-target="2"]')],
  ['D5', 'arrival', arrive],
  ['D5', 'page full', four([5, 6, 7, 8])],
  ['W5', 'arrival', arrive],
  ['E1', 'arrival', arrive],
  ['E1', 'one mark', async (p) => { await shift(p); await markAll(p, ['s1']); await sleep(600); }],
  ['E1', 'one wrong, checked', async (p) => { await shift(p); await markAll(p, ['s1', 's2', 's4']); await click(p, CHECK); await sleep(1200); }],
  ['E1', 'second check, fixed', async (p) => { await shift(p); await markAll(p, ['s1', 's2', 's4']); await click(p, CHECK); await sleep(1200); await markAll(p, ['s5']); await click(p, CHECK); await sleep(1500); }],
  ['E1', 'all right', async (p) => { await shift(p); await markAll(p, ['s1', 's3', 's4']); await click(p, CHECK); await sleep(1200); }],
  ['E2', 'arrival', arrive],
  ['E6', 'arrival', arrive],
  ['E6', 'three left', by('Add one')],
  ['E6', 'end', by('Add one', 'Lemon', 'And in my app')],
  ['E4', 'arrival', arrive],
  ['E4', 'answered wrong', pick('a')],
  ['E4', 'right', pick('b')],
  ['E3', 'check 1', arrive],
  ['E3', 'check 1 tried', run(0, tryIt)],
  ['E3', 'check 2 tried', run(1, tryIt)],
  ['E3', 'check 3', run(2)],
  ['E3', 'check 5 tried', run(4, tryIt)],
  ['E3', 'choose a gap', run(5)],
  ['E3', 'change sent', run(5, async (p) => { await click(p, '.m-tr-foot .m-btn:nth-child(1)'); })],
  ['E3', 'retested', run(5, async (p) => { await click(p, '.m-tr-foot .m-btn:nth-child(1)'); await sleep(300); await click(p, '.m-tr-foot .m-btn-main'); })],
  ['E5', 'arrival', arrive],
  ['E5', 'one placed', async (p) => { await shift(p); await deck(p, ['problem']); await sleep(500); }],
  ['E5', 'one wrong, checked', async (p) => { await shift(p); await deck(p, ['problem', 'core', 'later', 'core', 'core', 'problem']); await click(p, CHECK); await sleep(1200); }],
  ['E5', 'all right', async (p) => { await shift(p); await deck(p, ['problem', 'core', 'later', 'core', 'later', 'problem']); await click(p, CHECK); await sleep(1200); }],
  ['F1', 'arrival', arrive],
  ['F1', 'copied', clicks('[data-action="copyPrompt"]')],
  ['F1', 'page full', async (p) => { await p.evaluate(([a, b]) => { ['IDEA', 'Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q6', 'Q7', 'Q8'].forEach((k, i) => { window.__l4.state.f['M4L3_' + k] = i ? (i % 2 ? a : b) : 'Leave requests in one place'; }); window.__l4.go('W5'); }, [LONG1, LONG2]); await sleep(300); await p.evaluate(() => window.__l4.go('F1')); await arrive(p); }],
  ['F2', 'arrival', arrive],
  ['F2', 'one not yet', clicks('.m-cr-row:nth-child(1) [data-choice="notYet"]')],
  ['F4', 'arrival', arrive],
  ['F4', 'copied', clicks('[data-action="copyPage"]')],
  ['F4', 'page full', async (p) => { await p.evaluate(([a, b]) => { ['IDEA', 'Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q6', 'Q7', 'Q8'].forEach((k, i) => { window.__l4.state.f['M4L3_' + k] = i ? (i % 2 ? a : b) : 'Leave requests in one place'; }); window.__l4.go('W5'); }, [LONG1, LONG2]); await sleep(300); await p.evaluate(() => window.__l4.go('F4')); await arrive(p); }],
  ['F5', 'arrival', arrive],
  ['F5', 'cycle', clicks('[data-action="caseToggle"]')],
  ['R1', 'arrival', arrive],
  ['END', 'arrival', arrive],
];
