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
// her sorting board: a class in each row's menu (values: her class names, '' = none), then her button
const sortAs = async (p, values) => {
  await p.waitForSelector('.g-sort-select');
  await p.evaluate((v) => document.querySelectorAll('.g-sort-select').forEach((x, i) => { x.value = v[i]; x.dispatchEvent(new Event('change', { bubbles: true })); }), values);
  await one(p, '[data-action="sort-check"]');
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
  if (s.template === 'gSort') {
    const right = s.sort.rows.map((r) => r.class), other = s.sort.rows.map((r) => s.sort.classes.find((c) => c !== r.class));
    out.push([s.id, 'checked, nothing chosen', (p) => sortAs(p, right.map(() => ''))]);
    out.push([s.id, 'checked, all wrong', (p) => sortAs(p, other)]);
    out.push([s.id, 'checked, half right', (p) => sortAs(p, right.map((c, i) => (i % 2 ? c : other[i])))]);
    out.push([s.id, 'checked, all right', (p) => sortAs(p, right)]);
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
