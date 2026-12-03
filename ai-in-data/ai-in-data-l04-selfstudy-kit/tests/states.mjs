// AI in Data L4 (version B): every screen in every state, read from the content itself, for the kit's
// tools/test-fit.mjs, check-overflow.mjs and shots.mjs. STATES: [screen id, state name, async (page) => {}], each from
// a fresh ?reset=1&screen=ID load; the first state of a screen is its arrival.
import { readFileSync } from 'node:fs';
import { CONTENT_PATH } from '../tools/kit.mjs';
const CONTENT = JSON.parse(readFileSync(CONTENT_PATH, 'utf8'));
const all = (p, sel) => p.evaluate((s) => document.querySelectorAll(s).forEach((b) => b.click()), sel);
const one = async (p, sel) => { await p.waitForSelector(sel); await p.evaluate((s) => document.querySelector(s).click(), sel); };
const type = (p, values) => p.evaluate((v) => document.querySelectorAll('.g-count input:not([disabled])').forEach((input, i) => {
  input.value = v[i]; input.dispatchEvent(new Event('input', { bubbles: true }));
}), values);
// her question in the kit's look: pick an option, then the kit's Check
const answer = async (p, id) => { await one(p, `.g-quiz .w-ans[data-id="${id}"]`); await one(p, '[data-action="check"]:not(:disabled)'); };
// the kit's sort: the deck's card, then a pile (cols: the pile of each card still on the deck, in the deck's order)
const place = async (p, cols) => {
  for (const col of cols) {
    await p.waitForSelector('.w-deck-card:not([inert])');
    await p.evaluate(() => document.querySelector('.w-deck-card').click());
    await p.evaluate((c) => document.querySelector(`.w-drop[data-column="${c}"]`).click(), col);
    await sleep(60);
  }
};
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export const STATES = CONTENT.screens.flatMap((s) => {
  const out = [[s.id, 'arrival', async () => {}]];
  const blocks = [...(s.blocks || []), ...(s.side || [])];
  const has = (t) => blocks.some((b) => b.type === t);
  if (has('reveal')) out.push([s.id, 'answers open', (p) => all(p, '[data-action="reveal"]')]);
  if (blocks.some((b) => b.copy)) out.push([s.id, 'copied', (p) => one(p, '[data-action="copy"]')]);
  if (has('checks')) out.push([s.id, 'all ticked', (p) => all(p, '.g-check input')]);
  if (has('counts')) {
    const right = blocks.find((b) => b.type === 'counts').rows.filter((r) => r.answer).map((r) => r.answer);
    out.push([s.id, 'counts, some wrong', async (p) => { await type(p, right.map((v, i) => (i % 2 ? v : '1'))); await one(p, '[data-action="counts"]'); }]);
    out.push([s.id, 'counts, all right', async (p) => { await type(p, right); await one(p, '[data-action="counts"]'); }]);
  }
  if (s.template === 'sortDeck') {
    const right = s.cards.map((c) => c.column), other = s.cards.map((c) => s.columns.find((x) => x.id !== c.column).id);
    out.push([s.id, 'all placed', (p) => place(p, right)]);
    out.push([s.id, 'all right', async (p) => { await place(p, right); await one(p, '[data-action="check"]:not(:disabled)'); }]);
    out.push([s.id, 'all wrong, first Check', async (p) => { await place(p, other); await one(p, '[data-action="check"]:not(:disabled)'); }]);
    out.push([s.id, 'all wrong, second Check', async (p) => { await place(p, other); await one(p, '[data-action="check"]:not(:disabled)'); await place(p, other); await one(p, '[data-action="check"]:not(:disabled)'); }]);
  }
  if (blocks.some((b) => b.type === 'files' && b.items.some((f) => f.game))) out.push([s.id, 'game open', async (p) => { await one(p, '[data-action="game"]'); await p.waitForSelector('.g-game-frame'); }]);
  if (s.aside) out.push([s.id, 'help open', (p) => one(p, '[data-action="aside"]')]);
  if (s.template === 'gQuiz') {
    const right = s.options.find((o) => o.correct).id, wrong = s.options.filter((o) => !o.correct).map((o) => o.id);
    out.push([s.id, 'picked', (p) => one(p, `.g-quiz .w-ans[data-id="${wrong[0]}"]`)]);
    out.push([s.id, 'one wrong', (p) => answer(p, wrong[0])]);
    out.push([s.id, 'right', (p) => answer(p, right)]);
    out.push([s.id, 'all wrong, then right', async (p) => { for (const w of wrong) await answer(p, w); await answer(p, right); }]);
  }
  return out;
});
