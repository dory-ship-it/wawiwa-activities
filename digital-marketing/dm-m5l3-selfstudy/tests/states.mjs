// DM M5 L3: the states of every screen (the kit's tools/test-fit.mjs, check-overflow.mjs and shots.mjs read this list
// through tools/states.mjs). STATES: [screen id, state name, async (page) => {}], each from a fresh ?reset=1&screen=ID
// load. The first state of a screen is its arrival. Helpers: tools/state-helpers.mjs. Chapters are added as they are built.
import { shift, click, sleep, reveal, revealAll, openWorkbook, pick, pick2, nextRound, rounds2, toStop } from '../tools/state-helpers.mjs';

const rows = async (p, gaps = []) => { for (let n = 1; n <= 5; n++) { await click(p, `.m5-cs-table tr[data-n="${n}"] [data-v="${gaps.includes(n) ? 'gap' : 'done'}"]`); await sleep(120); } };
const fix = async (p, k) => { for (let i = 0; i < k; i++) { await click(p, '[data-action="fix"]'); await sleep(1900); } };
const spots = async (p, ns) => { for (const n of ns) { await click(p, `.m5-cp-spot[data-n="${n}"]`); await sleep(350); } };

// B2: drag the lens from its rest onto page k and hold it there (the lens builder's helper)
const lensTo = async (p, k) => {
  await p.waitForSelector('.m5-lz-lens'); await sleep(300);
  const [a, b] = await p.evaluate((i) => { const l = document.querySelector('.m5-lz-lens').getBoundingClientRect(), g = document.querySelectorAll('.m5-lz-page')[i].getBoundingClientRect();
    return [{ x: l.left + l.width / 2, y: l.top + l.height / 2 }, { x: g.left + g.width / 2, y: g.top + g.height * 0.5 }]; }, k);
  await p.mouse.move(a.x, a.y); await p.mouse.down();
  for (let s = 1; s <= 12; s++) { await p.mouse.move(a.x + ((b.x - a.x) * s) / 12, a.y + ((b.y - a.y) * s) / 12); await sleep(16); }
  await p.mouse.move(b.x + 3, b.y + 30); await sleep(120); await p.mouse.move(b.x, b.y + 40); await sleep(200); await p.mouse.up();
};

const nextQ = (p) => click(p, '[data-action="nextQuestion"]');

// G1: drag from window a to window b, then choose the link (the game builder's helpers)
const linkDrag = async (p, a, b) => {
  await p.waitForSelector('.m5-lp-win'); await sleep(300);
  const [f, t] = await p.evaluate((i, j) => [i, j].map((k) => { const r = document.querySelectorAll('.m5-lp-win')[k].getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }), a, b);
  await p.mouse.move(f.x, f.y); await p.mouse.down();
  for (let s = 1; s <= 12; s++) { await p.mouse.move(f.x + ((t.x - f.x) * s) / 12, f.y + ((t.y - f.y) * s) / 12); await sleep(16); }
  await p.mouse.up(); await sleep(200);
};
const linkAs = async (p, a, b, kind, codes = []) => { await linkDrag(p, a, b); await click(p, `.m5-lp-pick[data-kind="${kind}"]`); for (const c of codes) { await click(p, `.m5-lp-chip[data-code="${c}"]`); await sleep(80); } await sleep(900); };
const nextLink = async (p) => { await click(p, '[data-action="nextRound"]'); await sleep(200); };

// F2: a click on a fix, then on its problem; Check
const place = async (p, pairs) => { await p.waitForSelector('.m5-df-tile'); for (const [n, col] of pairs) { await click(p, `.m5-df-tile[data-n="${n}"]`); await sleep(60); await click(p, `.m5-df-find[data-col="${col}"]`); await sleep(60); } };
const check2 = async (p) => { await p.evaluate(() => [...document.querySelectorAll('.w-main button')].find((b) => b.textContent.trim() === 'Check')?.click()); await sleep(500); };

export const STATES = [
  /* Opening */
  ['O1', 'title', async () => {}],
  ['O2', 'today open', shift],
  ['O2', 'lesson 4 open', async (p) => { await shift(p); await click(p, '.w-map-tab[data-station="l4"]'); }],
  ['O3', 'arrival', shift],
  ['O3', 'done, two gaps', async (p) => { await shift(p); await rows(p, [2, 4]); }],
  ['O3', 'done, no gap', async (p) => { await shift(p); await rows(p); }],
  ['O4', 'arrival', shift],
  ['O4', 'all built', async (p) => { await shift(p); await click(p, '[data-stage="adds"]'); await sleep(200); await click(p, '[data-stage="feeds"]'); await sleep(600); }],
  ['O5', 'arrival', shift],
  ['O5', 'goal 4 open', async (p) => { await shift(p); await click(p, '.w-goal[data-goal="g4"]'); }],
  /* Business profile */
  ['W1', 'opener', async () => {}],
  ['P1', 'stage one', async () => {}],
  ['P1', 'all three', async (p) => { for (let i = 0; i < 2; i++) await click(p, '[data-action="more"]'); }],
  ['P2', 'the example clinic', async () => {}],
  ['A1', 'arrival', shift],
  ['A1', 'two open', async (p) => { await shift(p); await spots(p, [1, 3]); }],
  ['A1', 'all open', async (p) => { await shift(p); await spots(p, [1, 2, 3, 4]); }],
  ['A2', 'problem 1', shift],
  ['A2', 'problem 2', async (p) => { await shift(p); await fix(p, 1); }],
  ['A2', 'problem 3', async (p) => { await shift(p); await fix(p, 2); }],
  ['A2', 'problem 4', async (p) => { await shift(p); await fix(p, 3); }],
  ['A2', 'all fixed', async (p) => { await shift(p); await fix(p, 4); }],
  ['WB1', 'before', async () => {}],
  ['WB1', 'opened', openWorkbook],
  /* Structured data */
  ['W2', 'opener', async () => {}],
  ['B1', 'arrival', shift],
  ['B1', 'two marked', async (p) => { await shift(p); for (const [m, s] of [['name', 's1'], ['address', 's3']]) { await click(p, `.w-hl-pen[data-mk="${m}"]`); await click(p, `.w-hl-s[data-id="${s}"]`); await sleep(200); } }],
  ['B1', 'wrong sentence', async (p) => { await shift(p); await click(p, '.w-hl-pen[data-mk="telephone"]'); await click(p, '.w-hl-s[data-id="s3"]'); await sleep(150); }],
  ['B1', 'complete', async (p) => { await shift(p); for (const [m, s] of [['name', 's1'], ['address', 's3'], ['telephone', 's5'], ['hours', 's7']]) { await click(p, `.w-hl-pen[data-mk="${m}"]`); await click(p, `.w-hl-s[data-id="${s}"]`); await sleep(200); } }],
  ['B2', 'arrival', async () => {}],
  ['B2', 'lens over the product', async (p) => { await shift(p); await lensTo(p, 0); }],
  ['B2', 'card open', async (p) => { await shift(p); await reveal(p, 0); }],
  ['B2', 'code card open', async (p) => { await shift(p); await reveal(p, 2); }],
  ['B2', 'summary', async (p) => { await shift(p); await revealAll(p); }],
  ['B2P', 'case 1', async () => {}],
  ['B2P', 'case 1 right', async (p) => pick(p, 'product')],
  ['B2P', 'case 1 wrong', async (p) => pick(p, 'event')],
  ['B3a', 'by hand', async () => { await sleep(3200); }],
  ['B3a', 'generator', async (p) => { await click(p, '[data-way="generator"]'); await sleep(600); }],
  ['B3a', 'all three', async (p) => { await click(p, '[data-way="generator"]'); await sleep(200); await click(p, '[data-way="plugin"]'); await sleep(600); }],
  ['B3', 'arrival', async () => {}],
  ['B3', 'right', async (p) => pick(p, 'g2')],
  ['B3', 'wrong', async (p) => pick(p, 'g3')],
  ['V1', 'closed', async () => {}],
  ['V1', 'stop 1', async (p) => toStop(p)],
  ['B4', 'before', shift],
  ['B4', '2025', async (p) => { await shift(p); await click(p, '.m5-ys-stop[data-i="1"]'); await sleep(700); }],
  ['B4', 'May 2026', async (p) => { await shift(p); await click(p, '.m5-ys-stop[data-i="2"]'); await sleep(700); }],
  ['B5', 'arrival', async () => {}],
  ['B5', 'right', async (p) => pick(p, 'b')],
  ['B5', 'wrong', async (p) => pick(p, 'a')],
  ['WB2', 'before', async () => {}],
  /* One original */
  ['W3', 'opener', async () => {}],
  ['C1', 'arrival', async () => {}],
  ['C1', 'guessed', async (p) => { await click(p, '.w-guess[data-id="b"]'); await sleep(300); }],
  ['V2', 'closed', async () => {}],
  ['C3', 'first', async () => {}],
  ['C3', 'first right', async (p) => pick2(p, 'a')],
  ['C3', 'second wrong', async (p) => { await pick2(p, 'a'); await nextRound(p); await pick2(p, 'c'); }],
  ['C4', 'arrival', shift],
  ['C4', 'mexico', async (p) => { await shift(p); await click(p, '[data-who="mexico"]'); await sleep(1100); }],
  ['C4', 'all seen', async (p) => { await shift(p); for (const w of ['london', 'mexico', 'madrid', 'tokyo']) { await click(p, `[data-who="${w}"]`); await sleep(100); } await sleep(1000); }],
  /* Test first */
  ['W4', 'opener', async () => {}],
  ['D1', 'arrival', async () => {}],
  ['D1', 'finished', async (p) => { await click(p, '[data-action="race"]'); await sleep(4600); }],
  ['D2', 'question 1', async () => {}],
  ['D2', 'question 1 right', async (p) => { await pick(p, 'b'); await sleep(1600); }],
  ['D2', 'question 2 wrong', async (p) => { await pick(p, 'b'); await nextQ(p); await pick(p, 'a'); await sleep(1600); }],
  ['D2', 'question 3 right', async (p) => { await pick(p, 'b'); await nextQ(p); await pick(p, 'c'); await nextQ(p); await pick(p, 'a'); await sleep(2400); }],
  ['D2', 'question 4 answered', async (p) => { for (const [i, id] of ['b', 'c', 'a', 'c'].entries()) { if (i) await nextQ(p); await pick(p, id); } await sleep(2400); }],
  ['D3', 'focused', async () => {}],
  ['D3', 'long tail', async (p) => { await click(p, '.m5-ys-stop[data-i="1"]'); await sleep(1500); }],
  ['D4', 'arrival', shift],
  ['D4', 'picked', async (p) => { await shift(p); await p.type('.m5-pt-input', 'physio for desk workers in east london'); await click(p, '.m5-pt-kind[data-id="long"]'); await sleep(300); }],
  /* AI, checked */
  ['W5', 'opener', async () => {}],
  ['E1a', 'arrival', async () => {}],
  ['E1a', 'both answered', async (p) => { await click(p, '[data-action="send"]'); await sleep(4000); }],
  ['E1', 'arrival', shift],
  ['E2', 'arrival', shift],
  ['E2', 'tile 1 open', async (p) => { await shift(p); await click(p, '.w-qt-tile[data-n="1"], [data-tile="1"]'); await sleep(300); }],
  ['WB3', 'before', async () => {}],
  /* Your site */
  ['W6', 'opener', async () => {}],
  ['F1', 'arrival', shift],
  ['F1', 'all turned', async (p) => { await shift(p); for (const w of ['semrush', 'ahrefs', 'moz', 'rank', 'gsc']) await click(p, `[data-tool="${w}"]`); await sleep(700); }],
  ['F2', 'arrival', async () => {}],
  ['F2', 'placed', async (p) => { await place(p, [[1, 'title'], [2, 'rank'], [3, 'markup']]); }],
  ['F2', 'one wrong', async (p) => { await place(p, [[1, 'title'], [3, 'rank'], [2, 'markup']]); await check2(p); }],
  ['F2', 'repaired', async (p) => { await place(p, [[1, 'title'], [2, 'rank'], [3, 'markup']]); await check2(p); }],
  ['WB4', 'before', async () => {}],
  ['F3', 'arrival', shift],
  ['F3', 'done, one gap', async (p) => { await shift(p); for (let n = 1; n <= 4; n++) { await click(p, `.m5-cs-table tr[data-n="${n}"] [data-v="${n === 3 ? 'gap' : 'done'}"]`); await sleep(120); } }],
  ['F4', 'quote', async () => {}],
  ['HS', 'arrival', async () => {}],
  ['R', 'result', async () => {}],
  ['END', 'end', async () => {}],
  ['G1', 'arrival', async () => {}],
  ['G1', 'link drawn, chooser open', async (p) => { await shift(p); await linkDrag(p, 0, 1); }],
  ['G1', 'round 1 right', async (p) => { await shift(p); await linkAs(p, 1, 0, 'canonical'); }],
  ['G1', 'round 2 wrong', async (p) => { await shift(p); await linkAs(p, 1, 0, 'canonical'); await nextLink(p); await linkAs(p, 0, 1, 'canonical'); }],
  ['G1', 'the end', async (p) => { await shift(p); await linkAs(p, 1, 0, 'canonical'); await nextLink(p); await linkAs(p, 0, 1, 'hreflang', ['en-GB', 'en-US']); await nextLink(p); await linkAs(p, 0, 1, 'hreflang', ['es', 'en']); await nextLink(p); await linkAs(p, 1, 0, 'canonical'); await nextLink(p); await linkAs(p, 1, 0, 'canonical'); }],
  ['A4', 'review 1', async () => {}],
  ['A4', 'review 1 wrong', async (p) => pick2(p, 'a')],
  ['A4', 'review 1 right', async (p) => pick2(p, 'b')],
  ['A4', 'review 2 right, done', async (p) => rounds2(p, ['b', 'c'])],
];
