// EAI M5 L5: the states of every screen (tools/test-fit.mjs, check-overflow.mjs and shots.mjs read this list).
import { shift, click, sleep } from '../tools/state-helpers.mjs';
const arrive = async (p) => { await shift(p); await sleep(300); };
const d = (x, v) => `[data-do="${x}"]${v == null ? '' : `[data-v="${v}"]`}:not([aria-disabled="true"])`, ON = '.u-res [data-do="on"]', CHK = '[data-action="check"]:not([disabled])', ALT = '.u-res [data-do="alt"]';
// the game's light must arrive before the next move: every click waits for its own button
const clicks = (...sels) => async (p) => { await arrive(p); for (const s of sels) { await p.waitForSelector(s, { timeout: 15000 }); await click(p, s); await sleep(200); } await sleep(700); };
const then = (f, sel, ms = 500) => async (p) => { await f(p); await p.waitForSelector(sel, { timeout: 25000 }); await sleep(ms); };
const page = (id, list) => list.map(([s, f]) => [id, s, f]);
const level = (lv, f) => async (p) => { await p.evaluate((x) => { window.__l4.state.f.M5L5_PATH = x; const g = window.__l4.state.g; for (const id of ['C2', 'E1', 'E4']) if (g[id]) delete g[id].lv; }, { support: '3', stretch: '8' }[lv]); await p.evaluate(() => window.__l4.go(window.__l4.current)); await f(p); };
const ORD = [d('step', 'Draft'), d('step', 'Approval'), d('step', 'Save')], RAN = [...ORD, ON], TWO = [...RAN, ON], HR = [...TWO, ON], OK = [...HR, ON], S2 = [...OK, ON];
const Q2 = [...S2, d('need', 'parental'), d('need', 'balance')], S3 = [...Q2, ON], Q3 = [...S3, d('need', 'balance')], S4 = [...Q3, ON], Q4 = [...S4, d('need', 'rep')];
const YES = '.u-res[data-on="true"][data-k="yes"]', NO = '.u-res[data-on="true"][data-k="no"]', AGAIN = '.u-res[data-on="true"][data-k="again"]';
const PANELS = [d('next'), d('next'), d('next')];
const fill = async (p, sel, v) => { await p.evaluate(([x, y]) => { const e = document.querySelector(x); e.focus(); e.value = y; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, [sel, v]); await sleep(80); };
const fills = (list, ...sels) => async (p) => { await arrive(p); for (const [s, v] of list) await fill(p, s, v); for (const s of sels) { await p.waitForSelector(s, { timeout: 5000 }); await click(p, s); await sleep(150); } await sleep(700); };
const lines = (sel, list) => list.map((v, i) => [`${sel} label:nth-of-type(${i + 1}) textarea`, v]);
const picks = (list) => list.flatMap((v, i) => (i < list.length - 1 ? [d('p', v), ON] : [d('p', v)]));
const each = (list, names) => list.map((v, i) => [names?.[i] || `round ${i + 1}`, clicks(...picks(list.slice(0, i + 1)))]);
const sort = (m) => async (p) => { await arrive(p); for (const [card, col] of m) { await p.evaluate((a) => [...document.querySelectorAll('.w-main button')].find((x) => x.textContent.includes(a)).click(), card); await sleep(120); await p.evaluate((b) => [...document.querySelectorAll('.w-main *')].filter((x) => x.dataset.armed !== undefined)[b].click(), col); await sleep(160); } await sleep(400); };
const chk = async (p) => { await click(p, '[data-action="check"]'); await sleep(900); };
const B2 = [['each tool it chose', 1], ['credits for each action', 2], ['One or two model', 0], ['on the save tool', 1], ['People decided every', 0], ['The person who built it', 2]];
const OWN = lines('.ow-l', ['Requests come by email and are logged in the IT service desk', 'The team lead, in the HR system', 'Where the data is stored. I will ask the IT team']), CARD = lines('.ow-l', ['The operations lead', 'Sorts requests. 4 of 5 right the first time', 'The operations budget']), WHY = [['.df-f label:nth-of-type(1) textarea', 'The same flow, without the AI step'], ['.df-f label:nth-of-type(2) textarea', 'Because employees write in their own words, and case R04 failed without it']];
const sel = (r, v) => [`select[data-i="${r}"]`, String(v)], D3 = [sel(0, 3), sel(1, 1), sel(3, 2), sel(4, 0)];
const far = (list) => clicks(...list.map((k, i) => d('m', `${i}.${k}`)));
const MARK = [d('m', 0), d('m', 2), d('m', 3), d('m', 5)], MARK2 = [d('m', 0), d('m', 1), d('m', 3), d('m', 5)], TOOL = [d('run'), d('yes'), ...[2, 3, 4, 5].flatMap(() => [d('next'), d('yes')])];
const slide = (v) => async (p) => { await arrive(p); await fill(p, '.u input[type="range"]', String(v)); await sleep(700); };
const stay = (sel) => async (p) => { await arrive(p); await p.evaluate((s) => { const a = document.querySelector(s); a.addEventListener('click', (e) => e.preventDefault()); }, sel); await click(p, sel); await sleep(500); };
export const STATES = [
  ['O1', 'arrival', arrive], ['O2', 'arrival', arrive],
  ...page('O3', [['arrival', arrive], ['end', then(clicks(ON), '.tb-o li', 3000)]]),
  ['O4', 'arrival', async (p) => { await arrive(p); await sleep(900); }], ['W1', 'arrival', arrive],
  ...page('A1', [['arrival', arrive], ...[0, 1, 2, 3, 4, 5].map((i) => [i === 5 ? 'end' : `place ${i + 1}`, clicks(...Array.from({ length: i + 1 }, (_, k) => d('s', k)))])]),
  ...page('A2', [['arrival', arrive], ['one read', clicks(d('r', 0))], ['five read', clicks(...[0, 1, 2, 3, 4].map((i) => d('r', i)))], ['end', clicks(...[0, 1, 2, 3, 4, 5].map((i) => d('r', i)))]]),
  ...page('A3', [['arrival', arrive], ...each([1, 0, 2, 1], ['r1', 'r2', 'r3', 'end']), ...each([2, 1, 0, 0], ['w1', 'w2', 'w3', 'end wrong']), ...each([0, 2, 1, 2], ['x1', 'x2', 'x3', 'x4'])]),
  ...page('A4', [['arrival', arrive], ['two written', fills(OWN.slice(0, 2))], ['end', then(fills(OWN), YES)]]), ['W2', 'arrival', arrive],
  ...page('B1', [['arrival', arrive], ['stopped', then(clicks(ON), YES)], ['end', then(clicks(ON, `${YES} button`), '.sm-t', 1500)]]),
  ...page('B2', [['arrival', arrive], ['placed', sort(B2)], ['checked once', async (p) => { await sort(B2.map(([a, b], i) => [a, i < 2 ? (b + 1) % 3 : b]))(p); await chk(p); }], ['end', async (p) => { await sort(B2)(p); await chk(p); }]]),
  ...page('B3', [['arrival', arrive], ['two', clicks(ON)], ['three', clicks(ON, ON)], ['end', clicks(ON, ON, ON)]]),
  ...page('B4', [['arrival', arrive], ...each([2, 1, 0, 3], ['r1', 'r2', 'r3', 'end']), ...each([0, 0, 1, 0], ['w1', 'w2', 'w3', 'end wrong']), ...each([1, 2, 2, 1], ['x1', 'x2', 'x3', 'x4']), ...each([3, 3, 3, 2], ['y1', 'y2', 'y3', 'y4'])]),
  ...page('B5', [['arrival', arrive], ...[1, 2, 3, 4, 5].flatMap((n) => [[`stopped ${n}`, then(clicks(...TOOL.slice(0, n * 2 - 1)), d('yes'))], [n === 5 ? 'end' : `went on ${n}`, then(clicks(...TOOL.slice(0, n * 2)), n === 5 ? YES : d('next'))]])]),
  ['W3', 'arrival', arrive],
  ...page('C1', [['arrival', arrive], ['panel 2', clicks(d('next'))], ['question', clicks(...PANELS)], ['end luna', then(clicks(...PANELS, d('guess', 0)), '.co-s', 900)], ['end', then(clicks(...PANELS, d('guess', 1)), '.co-s', 900)]]),
  ...page('C2', [['arrival', arrive], ['one', far([0])], ['end', far([0, 1, 1, 2])], ['all decide', far([0, 0, 0, 0])], ['all recommend', far([1, 1, 1, 1])], ['no touch', far([2, 2, 2, 2])], ['support arrival', level('support', arrive)], ['support end', level('support', clicks(d('m', '1.1'), d('m', '2.1'), d('m', '3.2')))], ['stretch end', level('stretch', far([0, 0, 0, 0, 0]))], ['stretch other', level('stretch', far([0, 1, 1, 1, 1]))]]),
  ...page('C3', [['arrival', arrive], ...each([2, 0], ['r1', 'end']), ...each([0, 1], ['w1', 'end wrong']), ...each([1, 2], ['x1', 'x2'])]),
  ['W4', 'arrival', arrive],
  ...page('D1', [['arrival', arrive], ['one step', clicks(d('step', 'Save'))], ['order ready', clicks(...ORD)], ['order wrong', then(clicks(d('step', 'Draft'), d('step', 'Save'), d('step', 'Approval'), ON), AGAIN)],
    ['order ran', then(clicks(...RAN), YES)], ['three requests', then(clicks(...TWO), `${YES} button`)], ['hr start', clicks(...HR)], ['hr first ok', then(clicks(...OK), YES)],
    ['stuck 2', then(clicks(...S2), NO)], ['stuck 2 extra', clicks(...S2, d('need', 'rep'))], ['stuck 2 more', clicks(...S2, d('need', 'parental'))], ['built 2', then(clicks(...Q2), ON, 2600)], ['stuck 3', then(clicks(...S3), NO)], ['built 3', then(clicks(...Q3), ON, 1800)],
    ['stuck 4', then(clicks(...S4), NO)], ['choice', then(clicks(...Q4), ON, 1800)], ['path 5', then(clicks(...Q4, ALT), ON, 3000)], ['path 6', then(clicks(...Q4, ALT, ALT), ON, 3000)], ['agent chooses', async (p) => { await clicks(...Q4, ON)(p); await sleep(2600); }], ['end', then(clicks(...Q4, ON), '.pg-w', 900)]]),
  ...page('D2', [['arrival', arrive], ...each([1, 1, 0, 1, 0, 0], ['r1', 'r2', 'r3', 'r4', 'r5', 'end']), ...each([0, 0, 1, 0, 1, 1], ['w1', 'w2', 'w3', 'w4', 'w5', 'end wrong'])]),
  ...page('D3', [['arrival', arrive], ['chosen', fills(D3)], ['checked once', fills([D3[0], D3[1], sel(3, 0), sel(4, 2)], CHK)], ['end', fills(D3, CHK)], ['end wrong', async (p) => { await fills([sel(0, 0), sel(1, 0), sel(3, 0), sel(4, 1)], CHK)(p); for (const [s, v] of [sel(0, 0), sel(1, 0), sel(3, 0), sel(4, 1)]) await fill(p, s, v); await click(p, CHK); await sleep(700); }]]),
  ['W5', 'arrival', arrive],
  ...page('E1', [['arrival', arrive], ['a feeling', clicks(d('m', 1))], ['another row', clicks(d('m', 5))], ['one', clicks(...MARK.slice(0, 1))], ['two', clicks(...MARK.slice(0, 2))], ['three', clicks(...MARK.slice(0, 3))], ['end', clicks(...MARK)], ['support arrival', level('support', arrive)], ['support end', level('support', clicks(...MARK.slice(1)))], ['stretch arrival', level('stretch', arrive)], ['stretch no source', level('stretch', clicks(d('m', 2)))], ['stretch end', level('stretch', clicks(...MARK2))]]),
  ['E2V', 'arrival', arrive],
  ...page('E2', [['arrival', arrive], ['end', clicks(d('p', 1))], ['end wrong', clicks(d('p', 0))], ['other', clicks(d('p', 2))]]),
  ...page('E3', [['arrival', arrive], ['end', stay('[data-action="open"]')]]),
  ...page('E4', [['arrival', arrive], ['one down', clicks(ON)], ['two down', clicks(ON, ON)], ['stopped working', clicks(ON, ON, ON)], ['end', clicks(ON, ON, ON, ON)], ['support hint', level('support', clicks(ON, ON))], ['stretch arrival', level('stretch', arrive)], ['stretch other', level('stretch', clicks(d('g', 1), ON, ON, ON))], ['stretch right', level('stretch', clicks(d('g', 3), ON, ON, ON))], ['stretch end', level('stretch', clicks(d('g', 3), ON, ON, ON, ON))]]),
  ...page('E5', [['arrival', arrive], ['chosen', clicks(d('r', 1))], ['one line', async (p) => { await clicks(d('r', 1))(p); await fill(p, ...WHY[0]); await sleep(500); }], ...[0, 1, 2].map((r) => [r === 1 ? 'end' : `end ${r}`, async (p) => { await clicks(d('r', r))(p); for (const [s, v] of WHY) await fill(p, s, v); await p.waitForSelector('.df-c blockquote', { timeout: 6000 }); await sleep(600); }])]),
  ['W6', 'arrival', arrive],
  ...page('F1', [['arrival', arrive], ['1 November', slide(31)], ['30 November', slide(60)], ['end', slide(66)]]),
  ...page('F2', [['arrival', arrive], ['two written', fills(CARD.slice(0, 2))], ['end', then(fills(CARD), YES)]]),
  ...page('F3', [['arrival', arrive], ['end', async (p) => { await clicks(d('g', 0))(p); await sleep(1600); }]]),
  ...page('F4', [['arrival', arrive], ['end', stay('[data-action="open"]')]]),
  ['F5', 'arrival', async (p) => { await arrive(p); await sleep(2600); }], ['R1', 'arrival', async (p) => { await arrive(p); await sleep(900); }],
  ['END', 'arrival', arrive],
];
