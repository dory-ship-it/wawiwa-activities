// EAI M5 L5: the states of every screen (tools/test-fit.mjs, check-overflow.mjs and shots.mjs read this list).
import { shift, click, sleep } from '../tools/state-helpers.mjs';
const arrive = async (p) => { await shift(p); await sleep(300); };
const d = (x, v) => `[data-do="${x}"]${v == null ? '' : `[data-v="${v}"]`}:not([aria-disabled="true"])`, ON = '.u-res [data-do="on"]', ALT = '.u-res [data-do="alt"]';
// the game's light must arrive before the next move: every click waits for its own button
const clicks = (...sels) => async (p) => { await arrive(p); for (const s of sels) { await p.waitForSelector(s, { timeout: 15000 }); await click(p, s); await sleep(200); } await sleep(700); };
const then = (f, sel, ms = 500) => async (p) => { await f(p); await p.waitForSelector(sel, { timeout: 25000 }); await sleep(ms); };
const page = (id, list) => list.map(([s, f]) => [id, s, f]);
const level = (lv, f) => async (p) => { await p.evaluate((x) => { window.__l4.state.f.M5L5_PATH = x; const g = window.__l4.state.g; if (g.E4) delete g.E4.lv; }, { support: '3', stretch: '8' }[lv]); await p.evaluate(() => window.__l4.go(window.__l4.current)); await f(p); };
const ORD = [d('step', 'Draft'), d('step', 'Approval'), d('step', 'Save')], RAN = [...ORD, ON], TWO = [...RAN, ON], HR = [...TWO, ON], OK = [...HR, ON], S2 = [...OK, ON];
const Q2 = [...S2, d('need', 'parental'), d('need', 'balance')], S3 = [...Q2, ON], Q3 = [...S3, d('need', 'balance')], S4 = [...Q3, ON], Q4 = [...S4, d('need', 'rep')];
const YES = '.u-res[data-on="true"][data-k="yes"]', NO = '.u-res[data-on="true"][data-k="no"]';
const TAKE = d('take'), BACK = d('back');
const PANELS = [d('next'), d('next'), d('next')];
export const STATES = [
  ['O1', 'arrival', arrive], ['O2', 'arrival', arrive],
  ...page('O3', [['arrival', arrive], ['end', then(clicks(ON), '.tb-o li', 3000)]]),
  ['W3', 'arrival', arrive],
  ...page('C1', [['arrival', arrive], ['panel 2', clicks(d('next'))], ['question', clicks(...PANELS)], ['end luna', then(clicks(...PANELS, d('guess', 0)), '.co-s', 900)], ['end', then(clicks(...PANELS, d('guess', 1)), '.co-s', 900)]]),
  ['W4', 'arrival', arrive],
  ...page('D1', [['arrival', arrive], ['one step', clicks(d('step', 'Save'))], ['order ready', clicks(...ORD)], ['order wrong', then(clicks(d('step', 'Draft'), d('step', 'Save'), d('step', 'Approval'), ON), NO)],
    ['order ran', then(clicks(...RAN), YES)], ['three requests', then(clicks(...TWO), `${YES} button`)], ['hr start', clicks(...HR)], ['hr first ok', then(clicks(...OK), YES)],
    ['stuck 2', then(clicks(...S2), NO)], ['stuck 2 extra', clicks(...S2, d('need', 'rep'))], ['stuck 2 more', clicks(...S2, d('need', 'parental'))], ['built 2', then(clicks(...Q2), ON, 2600)], ['stuck 3', then(clicks(...S3), NO)], ['built 3', then(clicks(...Q3), ON, 1800)],
    ['stuck 4', then(clicks(...S4), NO)], ['choice', then(clicks(...Q4), ON, 1800)], ['path 5', then(clicks(...Q4, ALT), ON, 3000)], ['path 6', then(clicks(...Q4, ALT, ALT), ON, 3000)], ['agent chooses', async (p) => { await clicks(...Q4, ON)(p); await sleep(2600); }], ['end', then(clicks(...Q4, ON), '.pg-w', 900)]]),
  ['W5', 'arrival', arrive],
  ...page('E4', [['arrival', arrive], ['one off', clicks(TAKE)], ['two off', clicks(TAKE, TAKE)], ['too simple', clicks(TAKE, TAKE, TAKE)], ['end', clicks(TAKE, TAKE, TAKE, BACK)], ['support hint', level('support', clicks(TAKE, TAKE))], ['stretch arrival', level('stretch', arrive)], ['stretch other', level('stretch', clicks(d('g', 0), TAKE, TAKE, TAKE))], ['stretch right', level('stretch', clicks(d('g', 2), TAKE, TAKE, TAKE))]]),
  ['END', 'arrival', arrive],
];
