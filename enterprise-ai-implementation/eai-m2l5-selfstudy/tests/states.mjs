// EAI M2 L5: the states of every screen, driven with the mouse (the kit's tools/test-fit.mjs, check-overflow.mjs
// and shots.mjs read this list through tools/states.mjs).
// STATES: [screen id, state name, async (page) => {}], each from a fresh ?reset=1&screen=ID load.
import { shift, click, sleep, deck, go } from '../tools/state-helpers.mjs';
const range = (p, id, v) => p.evaluate((s, x) => { const e = document.querySelector(s); e.value = String(x); e.dispatchEvent(new Event('input', { bubbles: true })); }, '#m-be-' + id, v);
const typeIn = async (p, vals) => { for (const [id, v] of Object.entries(vals)) { await p.evaluate((s, x) => { const e = document.querySelector(s); e.value = String(x); e.dispatchEvent(new Event('input', { bubbles: true })); }, '#m-rb-' + id, v); } };
const atLevel = async (p, lv, at) => { const u = new URL(p.url()); u.searchParams.set('debug', '1'); u.searchParams.set('level', lv); if (at) u.searchParams.set('screen', at); await p.goto(u.href, { waitUntil: 'load' }); await p.waitForFunction(() => window.__l4 && window.__l4.current); await sleep(500); };
const baseline = async (p) => { await shift(p); await typeIn(p, { hours: 3, items: 800, rate: 80, rework: 11 }); await click(p, '[data-action="save"]:not([disabled])'); };

export const STATES = [
  /* Opening */
  ['O1', 'title', async () => {}],
  ['O2', 'coach demo', async () => { await sleep(1800); }],
  ['O2', 'today open', shift],
  ['O2', 'lesson 3 open', async (p) => { await shift(p); await click(p, '.w-map-tab[data-station="l3"]'); }],
  ['O3', 'arrival', shift],
  ['O3', 'guessed', async (p) => { await shift(p); await click(p, '.w-guess[data-id="b"]'); await sleep(600); }],
  ['O4', 'two cards', async (p) => { await shift(p); await sleep(1500); }],
  ['O5', 'empty', shift],
  ['O5', 'saved', async (p) => { await shift(p); await p.type('.m-prep-thread input', 'Vendor invoice processing'); await click(p, '[data-action="save"]'); }],
  /* Why ROI work matters */
  ['W2', 'opener', async (p) => { await shift(p); await sleep(1500); }],
  ['A2', 'five cards', async (p) => { await shift(p); await sleep(1800); }],
  ['B1', 'the hand', async () => { await sleep(1500); }],
  ['B1', 'the hand taps', async () => { await sleep(2300); }],
  ['B1', 'the wish', async (p) => { await shift(p); await sleep(400); }],
  ['B1', 'two parts', async (p) => { await shift(p); await click(p, '.m-wish-chip[data-part="base"]'); await click(p, '.m-wish-chip[data-part="inv"]'); await sleep(600); }],
  ['B1', 'come true', async (p) => { await shift(p); for (const id of ['base', 'save', 'inv', 'month']) await click(p, '.m-wish-chip[data-part="' + id + '"]'); await sleep(900); }],
  ['B2a', 'three KPIs', async (p) => { await shift(p); await sleep(800); }],
  ['B2k', 'week 1', shift],
  ['B2k', 'week 4 alert', async (p) => { await shift(p); for (let i = 0; i < 3; i++) await click(p, '[data-action="nextWeek"]'); await sleep(400); }],
  ['B2k', 'answered', async (p) => { await shift(p); for (let i = 0; i < 5; i++) await click(p, '[data-action="nextWeek"]'); await click(p, '.m-kb-tile[data-id="guardrail"]'); await sleep(400); }],
  ['B2', 'arrival', shift],
  ['B2', 'first check, two wrong', async (p) => { await shift(p); await deck(p, ['lead', 'lag', 'lead', 'lead', 'guard', 'guard']); await click(p, '[data-action="check"]:not([disabled])'); await sleep(900); }],
  ['B2', 'all right', async (p) => { await shift(p); await deck(p, ['lead', 'lag', 'guard', 'lead', 'lag', 'guard']); await click(p, '[data-action="check"]:not([disabled])'); await sleep(1200); }],
  /* Do the math */
  ['W3', 'opener', async (p) => { await shift(p); await sleep(1500); }],
  ['C1', 'arrival', shift],
  ['C1b', 'arrival', shift],
  ['C1b', 'half', async (p) => { await shift(p); await range(p, 'share', 50); await sleep(400); }],
  ['C1b', 'done', async (p) => { await shift(p); await range(p, 'share', 50); await sleep(200); await range(p, 'build', 2); await sleep(500); }],
  ['C2', 'round 1', shift],
  ['C2', 'round 1 wrong', async (p) => { await shift(p); await click(p, '.m-rt-row[data-id="b"]'); await click(p, '[data-action="check"]:not([disabled])'); await sleep(500); }],
  ['C3', 'poster', shift],
  ['C2', 'all done', async (p) => { await shift(p); for (const [id, last] of [['e', false], ['f', false], ['b', true]]) { await click(p, '.m-rt-row[data-id="' + id + '"]'); await click(p, '[data-action="check"]:not([disabled])'); await sleep(300); if (!last) await click(p, '[data-action="nextRound"]'); } await sleep(600); }],
  /* When value is not dollars */
  ['W4', 'opener', async (p) => { await shift(p); await sleep(1500); }],
  ['D1', 'arrival', shift],
  ['D1', 'chart card open', async (p) => { await shift(p); await click(p, '.m-vc-card[data-id="risk"] .m-vc-flip'); await sleep(800); }],
  ['D1', 'voice card open', async (p) => { await shift(p); await click(p, '.m-vc-card[data-id="experience"] .m-vc-flip'); await sleep(800); }],
  ['D1', 'all turned, drawing open', async (p) => { await shift(p); for (const id of ['risk', 'experience', 'burnout', 'brand', 'optionality', 'innovation', 'error', 'learning']) { await click(p, '.m-vc-card[data-id="' + id + '"] .m-vc-flip'); await sleep(120); } await sleep(800); }],
  ['D2b', 'four parts', async (p) => { await shift(p); await sleep(1600); }],
  ['D2b', 'the risk example', async (p) => { await shift(p); await sleep(1600); await click(p, '[data-action="caseToggle"]'); }],
  ['D3', 'the sentence', shift],
  ['D3', 'first check, one wiped', async (p) => { await shift(p); for (const s of ['s1', 's3', 's2', 's5']) await click(p, '.w-hl-s[data-id="' + s + '"]'); await click(p, '[data-action="check"]'); await sleep(600); }],
  ['D3', 'final check, one still wrong', async (p) => { await shift(p); for (const s of ['s1', 's3', 's2', 's5']) await click(p, '.w-hl-s[data-id="' + s + '"]'); await click(p, '[data-action="check"]'); await sleep(1400); await click(p, '.w-hl-s[data-id="s2"]'); await click(p, '[data-action="check"]:not([disabled])'); await sleep(1200); }],
  ['D3', 'all right', async (p) => { await shift(p); for (const s of ['s1', 's3', 's4', 's5']) await click(p, '.w-hl-s[data-id="' + s + '"]'); await click(p, '[data-action="check"]'); await sleep(800); }],
  ['D2', 'first voice', async (p) => { await shift(p); await sleep(900); }],
  ['D2', 'all four', async (p) => { await shift(p); const picks = ['learning', 'risk', 'burnout', 'error']; for (let i = 0; i < 4; i++) { await click(p, '.w-vc-role-btn[data-role="' + picks[i] + '"]'); await sleep(300); if (i < 3) await click(p, '[data-action="nextVoice"]'); } await sleep(600); }],
  /* Before the room */
  ['W5', 'opener', async (p) => { await shift(p); await sleep(1500); }],
  ['V2', 'arrival', shift],
  ['E1', 'the prompt', shift],
  ['E1', 'one note', async (p) => { await shift(p); await click(p, '.m-pn-part[data-id="labor"]'); await sleep(400); }],
  ['E0', 'question 1', shift],
  ['E0', 'answered wrong', async (p) => { await shift(p); await click(p, '.m-cr-opt[data-id="b"]'); await click(p, '[data-action="check"]:not([disabled])'); await sleep(700); }],
  ['E0', 'all three', async (p) => { await shift(p); for (let i = 0; i < 3; i++) { await click(p, '.m-cr-opt[data-id="a"]'); await click(p, '[data-action="check"]:not([disabled])'); await sleep(300); if (i < 2) await click(p, '[data-action="nextRound"]'); } await sleep(900); }],
  ['E2', 'arrival', shift],
  /* Your ROI */
  ['W6', 'opener', async (p) => { await shift(p); await sleep(1500); }],
  ['G1', 'empty', shift],
  ['G1', 'filled', async (p) => { await baseline(p); await sleep(400); }],
  ['G2', 'no baseline', shift],
  ['G2', 'filled', async (p) => { await go(p, 'G1'); await sleep(600); await baseline(p); await go(p, 'G2'); await sleep(800); await shift(p); await typeIn(p, { after: 0.5, build: 20000, lic: 60000, change: 40000, months: 1 }); await sleep(500); }],
  ['G2', 'no change budget', async (p) => { await go(p, 'G1'); await sleep(600); await baseline(p); await go(p, 'G2'); await sleep(800); await shift(p); await typeIn(p, { after: 0.5, build: 20000, lic: 60000, change: 0, months: 1 }); await sleep(500); }],
  ['G3', 'empty', shift],
  ['G3', 'saved', async (p) => { await shift(p); await p.evaluate(() => document.querySelectorAll('.m-kt-tile').forEach((t) => t.querySelector('.m-kt-chip').click())); await click(p, '[data-action="save"]:not([disabled])'); await sleep(900); }],
  ['G3', 'chips used', async (p) => { await shift(p); await p.evaluate(() => document.querySelectorAll('.m-kt-tile').forEach((t) => t.querySelector('.m-kt-chip').click())); await sleep(300); }],
  /* personal path: each adaptive screen on its other two levels (?debug=1&level=, never seen by a learner) */
  ...['support', 'stretch'].flatMap((lv) => [
    ['G1', lv + ' filled', async (p) => { await atLevel(p, lv); await shift(p); await typeIn(p, { hours: 3, items: 800, rate: 80, rework: 11, ...(lv === 'stretch' ? { tools: 15000 } : {}) }); await sleep(400); }],
    ['G2', lv + ' filled', async (p) => { await atLevel(p, lv, 'G1'); await baseline(p); await go(p, 'G2'); await sleep(800); await shift(p); await typeIn(p, { after: 0.5, build: 20000, lic: 60000, change: 40000, months: 1 }); await sleep(500); }],
    ['G3', lv, async (p) => { await atLevel(p, lv); await shift(p); }],
    ['H2', lv, async (p) => { await atLevel(p, lv); await shift(p); }],
    ['H3', lv, async (p) => { await atLevel(p, lv); await shift(p); }],
  ]),
  /* Your memo */
  ['W7', 'opener', async (p) => { await shift(p); await sleep(1500); }],
  ['H2', 'empty', shift],
  ['H2', 'filled', async (p) => { await shift(p); await p.evaluate(() => { const set = (el, v) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); }; set(document.querySelector('.m-mp-re'), 'Contract renewal reminders'); document.querySelectorAll('.m-mp-chip')[1].click(); ['22% turnover a year, $30K per replacement', 'The tool takes the routine renewals off the team', 'Turnover down 4 to 6 points in 18 months'].forEach((v, i) => set(document.querySelectorAll('.m-mp-line')[i], v)); }); await sleep(300); }],
  ['H2', 'saved', async (p) => { await shift(p); await p.evaluate(() => { const set = (el, v) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); }; set(document.querySelector('.m-mp-re'), 'Contract renewal reminders'); document.querySelectorAll('.m-mp-chip')[1].click(); document.querySelectorAll('.m-mp-line').forEach((el, i) => set(el, ['22% turnover a year', 'The tool takes the routine renewals', 'Turnover down 4 to 6 points', 'Within 10%'][i])); }); await click(p, '[data-action="save"]:not([disabled])'); await sleep(900); }],
  ['A3', 'sorted', async (p) => { await shift(p); await deck(p, ['cm', 'cm', 'cm', 'roi', 'roi']); await click(p, '[data-action="check"]:not([disabled])'); await sleep(1200); }],
  ['H3', 'empty', shift],
  ['F3', 'arrival', shift],
  ['F4', 'close', async (p) => { await shift(p); await sleep(1500); }],
  ['R1', 'result', shift],
  ['END', 'end', async (p) => { await shift(p); await sleep(800); }],
];
