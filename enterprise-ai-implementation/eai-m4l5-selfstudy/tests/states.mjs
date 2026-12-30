// EAI M4 L5: the states of every screen (tools/test-fit.mjs, check-overflow.mjs and shots.mjs read this list).
import { readFileSync } from 'node:fs';
import { shift, click, sleep } from '../tools/state-helpers.mjs';
const LIVE = new Set(JSON.parse(readFileSync(new URL('../content/m4l5.json', import.meta.url), 'utf8')).lesson.slice); // a film's screen joins when its film is in
const arrive = async (p) => { await shift(p); await sleep(300); };
const clicks = (...sels) => async (p) => { await arrive(p); for (const s of sels) { await click(p, s); await sleep(140); } await sleep(500); };
const type = async (p, sel, t) => { await p.waitForSelector(sel); await p.evaluate((s, v) => { const e = document.querySelector(s); e.value = v; e.dispatchEvent(new Event('input')); }, sel, t); };
const a = (x) => `[data-action="${x}"]`, CHECK = `${a('check')}:not([disabled])`, ON = '.u-res button';
const d = (x, v) => `[data-do="${x}"]${v == null ? '' : `[data-v="${v}"]`}:not([aria-disabled="true"])`, line = (i) => `.lc-line[data-i="${i}"]`;
const times = (n, f) => Array.from({ length: n }, (_, i) => f(i)).flat();
const S2 = [d('save')], S3 = [...S2, d('pick', 'due'), ON], S4 = [...S3, d('pick', 'new'), ON], S5 = [...S4, '.sy-ticket', '.sy-table[data-id="orders"]', ON], S6 = [...S5, d('pick', 'saved'), ON];
const task = (n) => [d('do'), ...times(n, (i) => [d('do'), ...(i < n - 1 ? [ON] : [])])]; // the first task takes two presses
const LONG = 'The log says an order status update failed at 10:02:17, and I could not find which order it';
const own = (n, t) => async (p) => { await arrive(p); for (let i = 0; i < n; i++) { if (t && (await p.$('.ow-ask textarea'))) await type(p, '.ow-ask textarea', t); else await click(p, a('example')); await click(p, a('add')); await sleep(120); } await sleep(300); };
const only = async (p) => { await own(2)(p); await click(p, '[data-q="Only one thing"]'); await click(p, a('add')); await sleep(300); };
// a learner who did everything: the longest answers this lesson offers
const FILLED = { M4L5_S1: 'Customers', M4L5_S2: 'Name: Text; Amount: Number; Due date: Date; Status: Text; Approved: Yes or no; Document: File', M4L5_S3: 'Comments', M4L5_S4: 'Many to many', M4L5_S6: 'A colour tag on every order', M4L5_D3: 'Delivery becomes free above 50. I never wrote that.', M4L5_D2: '10:02:17 order status update, failed', M4L5_R1: 'A status goes back to New when I refresh' };
const filled = (o = {}) => async (p) => { await p.evaluate((f) => { Object.assign(window.__l4.state.f, f); }, { ...FILLED, ...o }); await p.evaluate(() => window.__l4.go(window.__l4.current)); await arrive(p); };
const PINS = [line(1), line(3), line(4), CHECK];
const TIES = [[[0, 1], [1, 0]], [[0, 0], [1, 0], [2, 1]], [[0, 0], [0, 1], [1, 0], [1, 1]]];
const ties = (n) => TIES.slice(0, n).flatMap((t, i) => [...(i ? [ON] : []), ...t.flatMap(([c, x]) => [`.ti-d[data-i="${c}"]`, `.ti-x [data-x="${x}"]`])]);
const TYPES = ['link', 'number', 'date', 'yesno', 'file', 'text'].map((t) => d('t', t)), WAKE = [4, 4, 2, 3];
const wake = (n) => WAKE.slice(0, n).flatMap((k, i) => [...(i ? [ON] : []), ...times(k, () => d('up'))]);
const DASH = ['Data', 'Logs', 'Functions', 'Files', 'Import and export', 'Backups', 'Run output', 'Usage', 'Deploy'], dash = (n) => DASH.slice(0, n).flatMap((m, i) => [...(i ? [ON] : []), d('p', m)]);
const cards = (n) => times(n, () => ['.ca-c', '.ca-d']), page = (id, list) => list.map(([s, f]) => [id, s, f]);
export const STATES = [
  ...['O1', 'O2'].map((id) => [id, 'arrival', arrive]),
  ...page('O4', [['arrival', arrive]]),
  ...page('O3', [['arrival', arrive], ['all', clicks(d('a', '0|yes'), d('a', '1|no'), d('a', '2|no'), d('a', '3|no'))]]),
  ['W1', 'arrival', arrive],
  ...page('A1', [['arrival', arrive], ['step 2', clicks(...S2)], ['step 2 wrong', clicks(...S2, d('pick', 'amount'))], ['step 2 right', clicks(...S2, d('pick', 'due'))], ['step 3', clicks(...S3)], ['step 4', clicks(...S4)], ['step 4 right', clicks(...S4, '.sy-ticket', '.sy-table[data-id="orders"]')], ['step 5', clicks(...S5)], ['step 6', clicks(...S6)], ['end', clicks(...S6, d('refresh'))]]),
  ...page('A2', [['arrival', arrive], ['two marked', clicks(d('m', 's2'), d('m', 's4'))], ['retry', clicks(d('m', 's2'), d('m', 's4'), CHECK)], ['right', clicks(d('m', 's4'), d('m', 's6'), CHECK)], ['shown', clicks(d('m', 's2'), d('m', 's4'), CHECK, d('m', 's3'), CHECK)]]),
  ...page('A3', [['arrival', arrive], ['one', clicks(d('d', 1))], ['both', clicks(d('d', 1), d('d', 1))], ['run', clicks(d('d', 1), d('d', 2), ON)]]),
  ['F1V', 'arrival', arrive],
  ...page('A5', [['arrival', arrive], ['right', clicks(d('p', 'logic'))], ['wrong', clicks(d('p', 'ui'))], ['report 2', clicks(d('p', 'logic'), ON)], ['end', clicks(d('p', 'logic'), ON, d('p', 'files'), ON, d('p', 'users'))]]),
  ['W2', 'arrival', arrive],
  ...page('B1', [['arrival', arrive], ['one', clicks(...cards(1))], ['full', clicks(...cards(3))], ['record', clicks(...cards(3), d('w', 'entity'), d('w', 'record'))], ['end', clicks(...cards(3), d('w', 'entity'), d('w', 'record'), d('w', 'field'))]]),
  ...page('B2', [['arrival', arrive], ['three', clicks(...TYPES.slice(0, 3))], ['all', clicks(...TYPES)], ['retry', clicks(TYPES[1], TYPES[0], ...TYPES.slice(2), CHECK)], ['right', clicks(...TYPES, CHECK)]]),
  ...page('B3', [['arrival', arrive], ['wrong', clicks('.ti-d[data-i="0"]', '.ti-x [data-x="0"]')], ['pair 1', clicks(...ties(1))], ['pair 2 opens', clicks(...ties(1), ON)], ['pair 2', clicks(...ties(2))], ['pair 3 opens', clicks(...ties(2), ON)], ['end', clicks(...ties(3))]]),
  ...page('B4', [['arrival', arrive], ['renamed', clicks(d('save'))], ['searched', clicks(d('save'), ON)]]),
  ...page('B5', [['arrival', arrive], ...[1, 2, 3, 4].map((n) => [`step ${n}`, clicks(...times(n, () => d('op')))])]),
  ...page('B6', [['arrival', arrive], ['details', own(1)], ['connection', own(3)], ['all but one', own(5)], ['only one thing', only], ['only one, end', async (p) => { await only(p); await click(p, a('example')); await click(p, a('add')); await sleep(300); }], ['end', own(6)]]),
  ['W3', 'arrival', arrive],
  ...page('C1', [['arrival', arrive], ['app 1', clicks(...wake(1))], ['app 2', clicks(...wake(2))], ['app 3', clicks(...wake(3))], ['end', clicks(...wake(4))]]),
  ...page('C2', [['arrival', arrive], ['stopped', clicks('.gt-card')], ['went around', clicks('.gt-card', '.gt-card')], ['rule moved', clicks('.gt-card', '.gt-card', '.gt-plate')], ['refused', clicks('.gt-card', '.gt-card', '.gt-plate', '.gt-card')]]),
  ...page('C3', [['arrival', arrive], ['pressed once', clicks(d('do'))], ...[1, 2, 3, 4, 5, 6].map((n) => [`task ${n}`, clicks(...task(n))]), ['report', clicks(...task(6), ON)]]),
  ...page('C4', [['arrival', arrive], ['three', clicks(d('m', 'r1202'), d('m', 'r1204'), d('m', 'r1206'))], ['retry', clicks(d('m', 'r1202'), d('m', 'r1204'), d('m', 'r1206'), CHECK)], ['shown', clicks(d('m', 'r1201'), d('m', 'r1204'), d('m', 'r1206'), CHECK, d('m', 'r1205'), CHECK)], ['right', clicks(d('m', 'r1203'), d('m', 'r1204'), d('m', 'r1206'), CHECK)]]),
  ['W4', 'arrival', arrive],
  ...page('D1', [['arrival', arrive], ['right', clicks(...dash(1))], ['wrong', clicks(d('p', 'Files'))], ['six', clicks(...dash(6))], ['second tool', clicks(...dash(6), ON)], ['second tool right', clicks(...dash(7))], ['end', clicks(...dash(9))]]),
  ...page('D2', [['arrival', arrive], ['email', clicks(d('f', 0), d('f', 1))], ['phone', clicks(d('f', 0), d('f', 1), d('f', 2))], ['end', clicks(d('f', 0), d('f', 1), d('f', 2), d('f', 3))]]),
  ...page('D3', [['arrival', arrive], ['right', clicks(d('w', 6))], ['wrong', clicks(d('w', 3))]]),
  ...page('D4', [['arrival', arrive], ['two lines', own(2)], ['long lines', own(4, LONG)], ['all five', own(5)]]),
  ['W5', 'arrival', arrive], ['F2V', 'arrival', arrive],
  ...page('E2', [['arrival', arrive], ['two pinned', clicks(line(1), line(3))], ['retry', clicks(line(1), line(4), line(3), CHECK)], ['shown', clicks(line(0), line(2), line(5), CHECK, line(2), line(5), CHECK)], ['right', clicks(...PINS)], ['one more check', clicks(...PINS, ON)], ['data open', clicks(...PINS, ON, '.lc-tabs [data-i="1"]')], ['wrong', clicks(...PINS, ON, '.lc-tabs [data-i="1"]', '.lc-o[data-id="yes"]')], ['done', clicks(...PINS, ON, '.lc-tabs [data-i="1"]', '.lc-o[data-id="no"]')]]),
  ...page('E3', [['arrival', arrive], ['right', clicks(d('s', 'b'))], ['wrong', clicks(d('s', 'a'))]]),
  ...page('E4', [['arrival', arrive], ['three', clicks(...times(3, () => d('i')))], ['refuse', clicks(...times(5, () => d('i')))], ['end', clicks(...times(6, () => d('i')))]]),
  ['W6', 'arrival', arrive],
  ...page('F1', [['arrival', arrive], ['one', clicks('.re-f label:nth-child(1) .u-link')], ['end', clicks(...[1, 2, 3].map((n) => `.re-f label:nth-child(${n}) .u-link`))]]),
  ...page('F2', [['arrival', arrive], ['filled', filled()], ['one thing', filled({ M4L5_S3: 'Only one thing', M4L5_S4: 'One thing, no connection' })], ['one', clicks(d('q'))], ['end', clicks(d('q'), d('q'))]]),
  ...page('F3', [['arrival', arrive], ['one', clicks(d('q'), d('send'))], ['end', clicks(d('q'), d('send'), d('q'), d('send'))]]),
  ...page('F4', [['arrival', arrive]]), ...['F5', 'R1', 'END'].map((id) => [id, 'arrival', arrive]),
].filter(([id]) => !/^F[12]V$/.test(id) || LIVE.has(id));
