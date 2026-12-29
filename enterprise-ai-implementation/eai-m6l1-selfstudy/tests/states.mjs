// EAI M6 L1: the states of every screen (tools/test-fit.mjs, check-overflow.mjs and shots.mjs read this list).
import { shift, click, sleep, deck, openWorkbook } from '../tools/state-helpers.mjs';
import { readFileSync } from 'node:fs';
const LIVE = new Set(JSON.parse(readFileSync(new URL('../content/m6l1.json', import.meta.url), 'utf8')).lesson.slice); // the film and the podcast join when their files are there
const arrive = async (p) => { await shift(p); await sleep(300); };
const d = (x, v) => `[data-do="${x}"]${v == null ? '' : `[data-v="${v}"]`}:not([aria-disabled="true"])`, ON = '.u-res [data-do="on"]';
const clicks = (...sels) => async (p) => { await arrive(p); for (const s of sels) { await p.waitForSelector(s, { timeout: 15000 }); await click(p, s); await sleep(200); } await sleep(700); };
const then = (f, sel, ms = 500) => async (p) => { await f(p); await p.waitForSelector(sel, { timeout: 25000 }); await sleep(ms); };
const page = (id, list) => list.map(([s, f]) => [id, s, f]);
// a level of the personal path, or the kind of organization, set before the screen opens
const store = (o, f) => async (p) => { await p.evaluate((x) => { Object.assign(window.__l4.state.f, x); const g = window.__l4.state.g; for (const id of ['D2', 'E2', 'E4', 'F1']) if (g[id]) delete g[id].lv; }, o); await p.evaluate(() => window.__l4.go(window.__l4.current)); await f(p); };
const level = (lv, f) => store({ M6L1_PATH: { support: '3', stretch: '10' }[lv] }, f), model = (m, f) => store({ M6L1_MODEL: m }, f);
const fill = async (p, sel, v) => { await p.waitForSelector(sel, { timeout: 5000 }); await p.evaluate(([x, y]) => { const e = document.querySelector(x); e.focus(); e.value = y; e.dispatchEvent(new Event('input', { bubbles: true })); }, [sel, v]); await sleep(80); };
// F1: each step is a click (a selector) or a line to write (an array)
const talk = (...steps) => async (p) => { await arrive(p); for (const s of steps) { if (Array.isArray(s)) await fill(p, '.cm-r textarea', s[0]); else { await p.waitForSelector(s, { timeout: 5000 }); await click(p, s); } await sleep(150); } await sleep(700); };

// A4: a night with two limits, played to its end
const night = (a, b2) => [d('lim', a), d('lim', b2), d('go')], N1 = [...night('min', 'cap'), d('next')], N2 = [...N1, ...night('cap', 'id'), d('next')], N3 = [...N2, ...night('min', 'gate'), d('next')];
const nightEnd = (before, a, b2) => then(clicks(...before, ...night(a, b2)), '.ns-o', 700);
// C3: the evidence of the three questions
const RUN = [ON, ON], lab = (e, n) => [...RUN, ...e.flatMap((k) => [ON, d('ev', k), ON]), ON, ON, ON, ON].slice(0, n), OK = ['log', 'log', 'hist'], NO = ['say', 'say', 'log'];
// E4: the right person for each job
const WHO = [0, 1, 2, 0, 1, 2, 3, 3], jobs = (n) => WHO.slice(0, n).flatMap((w) => [d('who', w), d('next')]);
const START = [['Reads travel requests and recommends a decision'], d('can', 1), d('meet')], SEND = d('send'), NEXT = d('next');
const A1 = [['Average time went from 11 minutes to 4, in 20 requests'], SEND], A2 = [['I tried it. The log says: update rejected, 10:42. The request stayed Waiting'], SEND], A3 = [['The desk team lead turns it off, after one action without approval'], SEND], HOPE = [['I am sure it works well, everyone likes it'], SEND], NONE = [['No evidence yet, I will ask IT to test it with me'], SEND];

// the screens with known structures: rounds (the answer of every round), dragging by hand (a card, then its place), and the rest
const GO = '.u-res button', rounds = (...a) => clicks(...a.flatMap((v, i) => (i ? [GO, d('p', v)] : [d('p', v)])));
const put = (...pairs) => async (p) => { await arrive(p); for (const x of pairs) { if (typeof x === 'string') { await p.waitForSelector(x, { timeout: 5000 }); await click(p, x); } else { const c = 'button[data-card="' + x[0] + '"]'; await p.waitForSelector(c, { timeout: 5000 }); await click(p, c); await sleep(80); await click(p, '[data-s="' + x[1] + '"]'); } await sleep(160); } await sleep(700); };
const slide = (v) => async (p) => { await arrive(p); await p.evaluate((x) => { const r = document.querySelector('.tc-b input'); r.value = x; r.dispatchEvent(new Event('input', { bubbles: true })); if (x < 20 || x > 90) r.dispatchEvent(new Event('change', { bubbles: true })); }, v); await sleep(700); };
const STAIR = [[0, 2], [1, 4], [2, 0], [3, 1], [4, 3]], MISS = [[0, 3], [1, 4], [2, 0], [3, 1], [4, 2]], DOC = [0, 1, 0, 0, 1, 0], docs = (n, last) => clicks(...DOC.slice(0, n).flatMap((v) => [d('a', v), d('next')]), ...(last == null ? [] : [d('a', last)]));
const piles = (...sets) => async (p) => { await arrive(p); for (const cols of sets) { await deck(p, cols); await sleep(200); await click(p, '[data-action="check"]:not([disabled])'); await sleep(900); } }, SORT = 'evidence control test evidence test control'.split(' '), open = async (p) => { await arrive(p); await openWorkbook(p); await sleep(600); };
const flag = (...v) => v.map((i) => d('f', i)), times = (n) => clicks(...Array(n).fill(GO));
const sets = (names, answers) => answers.flatMap((r, k) => r.map((v, i) => [names[k] + ' ' + (i + 1), rounds(...r.slice(0, i + 1))]));

export const STATES = [
  ['O1', 'arrival', arrive], ['O2', 'arrival', arrive],
  ...page('O3', [['arrival', arrive], ['signed', then(clicks(d('sign')), '.fm-go', 1300)], ['monday', then(clicks(d('sign'), d('mon')), '.fm-b', 1600)], ['one asked', clicks(d('sign'), d('mon'), d('ask', 0))], ['end', then(clicks(d('sign'), d('mon'), d('ask', 0), d('ask', 1), d('ask', 2)), '.fm-f p', 1100)]]),
  ['O4', 'arrival', arrive], ['W1', 'arrival', arrive],
  ...page('A1', [['arrival', arrive], ['end', slide(4)]]), ['A2V', 'arrival', arrive],
  ...page('A3', [['arrival', arrive], ['wrong', rounds(0)], ['wrong 2', rounds(2)], ['end', rounds(1)]]),
  ...page('A4', [['arrival', arrive], ['one limit', clicks(d('lim', 'cap'))], ['two limits', clicks(d('lim', 'cap'), d('lim', 'id'))], ['night 1', nightEnd([], 'min', 'cap')], ['night 2 arrival', clicks(...N1)], ['night 2 cap', nightEnd(N1, 'cap', 'id')], ['night 2 min id', nightEnd(N1, 'min', 'id')], ['night 2 gate id', nightEnd(N1, 'gate', 'id')], ['night 2 min gate', nightEnd(N1, 'min', 'gate')],
    ['night 3 arrival', clicks(...N2)], ['night 3 min', nightEnd(N2, 'min', 'gate')], ['night 3 cap id', nightEnd(N2, 'cap', 'id')], ['night 3 gate id', nightEnd(N2, 'gate', 'id')], ['night 3 cap gate', nightEnd(N2, 'cap', 'gate')], ['again', clicks(...N2, ...night('cap', 'gate'), d('again'))], ['end', then(clicks(...N3), '.ns-m', 1300)]]),
  ...page('A5', [['arrival', arrive], ...sets(['right', 'wrong a', 'wrong b', 'wrong c'], [[1, 0, 2, 3], [0, 1, 0, 0], [2, 2, 1, 1], [3, 3, 3, 2]])]),
  ['W2', 'arrival', arrive],
  ...page('B1', [['arrival', arrive], ...[1, 2, 3].map((n) => ['level ' + (n + 1), times(n)]), ['end', times(4)]]),
  ...page('B2', [['arrival', arrive], ['two placed', put(...STAIR.slice(0, 2))], ['ready', put(...STAIR)], ['first check', put(...MISS, GO)], ['none right', put([0, 0], [1, 1], [2, 2], [3, 3], [4, 4], GO)], ['end right', put(...STAIR, GO)], ['end wrong', put(...MISS, GO, [0, 3], [4, 2], GO)]]),
  ...page('B3', [['arrival', arrive], ['wrong', clicks(d('g', 0))], ['end', clicks(d('g', 2))]]), ['BP', 'arrival', arrive],
  ...page('B4', [['arrival', arrive], ...[1, 2, 3, 4].map((n) => [`panel ${n + 1}`, clicks(...Array(n).fill(d('next')))]), ['end', clicks(...Array(5).fill(d('next')))]]),
  ...page('B5', [['arrival', arrive], ['ban', then(clicks(d('end', 0)), '.co-c[data-k]', 1900)], ['end', then(clicks(d('end', 1)), '.co-c[data-k]', 1900)], ['both', then(clicks(d('end', 0), d('end', 1)), '.co-c[data-k]', 1900)]]),
  ['W3', 'arrival', arrive],
  ...page('C1', [['arrival', arrive], ['one', clicks(d('del', 0))], ['key first', clicks(d('del', 3))], ['end', clicks(d('del', 0), d('del', 1), d('del', 2), d('del', 3))]]), ...page('C2', [['arrival', arrive], ['placed', async (p) => { await arrive(p); await deck(p, SORT); await sleep(300); }], ['checked once', piles(['test', 'test', ...SORT.slice(2)])], ['end', piles(SORT)], ['end wrong', piles(['test', 'test', ...SORT.slice(2)], ['test', 'evidence'])]]),
  ...page('C3', [['arrival', arrive], ['read', clicks(ON)], ...[['change', 2], ['change asked', 3], ['change right', 4], ['delete', 5], ['delete asked', 6], ['delete right', 7], ['check', 8], ['check asked', 9], ['check right', 10], ['around', 11], ['around found', 12], ['around closed', 13], ['revoke', 14], ['end', 15]].map(([n, k]) => [n, clicks(...lab(OK, k))]), ...[['change wrong', 4], ['delete wrong', 7], ['check wrong', 10], ['end wrong', 15]].map(([n, k]) => [n, clicks(...lab(NO, k))]), ['change setting', clicks(...lab(['mode'], 4))], ['delete setting', clicks(...lab(['log', 'mode'], 7))], ['check said', clicks(...lab(['log', 'log', 'say'], 10))]]),
  ['W4', 'arrival', arrive],
  ...page('D0', [['arrival', arrive], ['guess wrong', clicks(d('g', 0))], ['guess right', clicks(d('g', 2))], ['door 1', clicks(d('g', 0), GO)], ['door 2', clicks(d('g', 0), GO, GO)], ['end', clicks(d('g', 0), GO, GO, GO)]]),
  ...page('D1', [['arrival', arrive], ...DOC.flatMap((v, i) => [['doc ' + (i + 1), docs(i)], ['right ' + (i + 1), docs(i, v)], ['wrong ' + (i + 1), docs(i, 1 - v)]]), ['end', docs(6)]]),
  ...page('D2', [['arrival', arrive], ['wrong place', put([2, 0])], ['one', put([0, 0])], ['two', put([0, 0], [1, 1])], ['end', put([0, 0], [1, 1], [2, 2])], ['support arrival', level('support', arrive)], ['support end', level('support', put([1, 1], [2, 2]))], ['stretch arrival', level('stretch', arrive)], ['stretch extra', level('stretch', put([3, 0]))], ['stretch end', level('stretch', put([0, 0], [1, 1], [2, 2]))]]),
  ...page('D3', [['arrival', arrive], ...sets(['right', 'wrong a', 'wrong b'], [[0, 2, 1, 1], [1, 0, 0, 0], [2, 1, 2, 2]])]),
  ['W5', 'arrival', arrive],
  ...page('E2', [['arrival', arrive], ['decision', clicks(d('p', 0))], ['prompt', then(clicks(d('p', 1)), '.u-loop .u-res:not([hidden])', 600)], ['both', then(clicks(d('p', 0), d('p', 1)), '.lo-b small', 3600)], ['end', then(clicks(d('p', 2)), '.lo-q p', 700)], ['support arrival', level('support', arrive)], ['support end', level('support', then(clicks(d('p', 0), d('p', 1), d('p', 2)), '.lo-q p', 700))], ['stretch fixed', level('stretch', then(clicks(d('p', 2)), GO, 600))], ['stretch round 2', level('stretch', clicks(d('p', 2), GO))], ['stretch tried', level('stretch', clicks(d('p', 2), GO, d('p', 0), d('p', 1)))], ['stretch end', level('stretch', then(clicks(d('p', 2), GO, d('p', 2)), '.lo-q p', 700))]]),
  ...page('E3', [['arrival', arrive], ...sets(['right', 'wrong a', 'wrong b'], [[1, 2, 0, 2], [0, 0, 1, 0], [2, 1, 2, 1]])]),
  ...page('E4', [['arrival', arrive], ...[0, 1, 2, 3].map((k) => [`not ${k}`, clicks(...jobs(k === 0 ? 1 : 0), d('who', k))]), ...WHO.map((w, i) => [`job ${i + 1}`, clicks(...jobs(i), d('who', w))]), ['end', clicks(...jobs(8))], ['support arrival', level('support', arrive)], ['stretch arrival', level('stretch', arrive)], ['stretch none', level('stretch', clicks(d('who', 4)))], ['stretch extra', level('stretch', clicks(...jobs(8), d('who', 4)))], ['stretch end', level('stretch', clicks(...jobs(8), d('who', 4), d('next')))]]),
  ...page('E5', [['arrival', arrive], ['sent', clicks(d('send'))], ...[0, 1, 2].map((v) => ['own ' + (v + 1), clicks(d('send'), d('own', v))])]),
  ...page('E6', [['arrival', arrive], ['one flag', clicks(...flag(2))], ['four flags', clicks(...flag(2, 3, 4, 5))], ['fifth', clicks(...flag(2, 3, 4, 5, 6))], ['first check', clicks(...flag(2, 3, 4, 5), GO)], ['none right', clicks(...flag(0, 1, 4, 6), GO)], ['end right', clicks(...flag(2, 3, 5, 7), GO)], ['end wrong', clicks(...flag(2, 3, 4, 5), GO, ...flag(6), GO)]]),
  ['W6', 'arrival', arrive], ['WB1', 'arrival', arrive], ['WB1', 'end', open],
  ...page('F1', [['arrival', arrive], ['agent written', talk(...START.slice(0, 2))], ['first question', talk(...START)], ['promise', talk(...START, ...HOPE)], ['evidence after promise', talk(...START, ...HOPE, ...A1)], ['two promises', talk(...START, ...HOPE, ...HOPE)], ['evidence', talk(...START, ...A1)], ['honest', talk(...START, ...NONE)], ['second question', talk(...START, ...A1, NEXT)], ['second promise', talk(...START, ...A1, NEXT, ...HOPE)], ['second evidence', talk(...START, ...A1, NEXT, ...A2)], ['third question', talk(...START, ...A1, NEXT, ...A2, NEXT)], ['third promise', talk(...START, ...A1, NEXT, ...A2, NEXT, ...HOPE)], ['end', talk(...START, ...A1, NEXT, ...A2, NEXT, ...A3, NEXT)], ['end open', talk(...START, ...HOPE, ...HOPE, NEXT, ...NONE, NEXT, ...A3, NEXT)],
    ['center', model('center', talk(...START, ...A1, NEXT))], ['units', model('units', talk(...START, ...A1, NEXT))], ['support', level('support', talk(...START))], ['stretch', level('stretch', talk(...START, ...A1, NEXT))]]),
  ['WB2', 'arrival', arrive], ['HS', 'arrival', arrive], ['HS', 'end', open],
  ...page('F5', [['arrival', arrive], ['one asked', clicks(d('ask', 0))], ['end', then(clicks(d('ask', 0), d('ask', 1), d('ask', 2)), '.fm-f p', 1100)]]),
  ['R1', 'arrival', arrive], ['END', 'arrival', arrive],
].filter(([id]) => LIVE.has(id));
