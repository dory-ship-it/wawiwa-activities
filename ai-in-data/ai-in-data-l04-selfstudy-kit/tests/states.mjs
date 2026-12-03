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
const choose = (p, values) => p.evaluate((v) => document.querySelectorAll('.g-sortrow select').forEach((s, i) => {
  s.value = v[i]; s.dispatchEvent(new Event('change', { bubbles: true }));
}), values);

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
  if (has('sort')) {
    const b = blocks.find((x) => x.type === 'sort');
    out.push([s.id, 'sort, all wrong', async (p) => { await choose(p, b.rows.map((r) => b.classes.find((c) => c !== r.class))); await one(p, '[data-action="sort"]'); }]);
    out.push([s.id, 'sort, all right', async (p) => { await choose(p, b.rows.map((r) => r.class)); await one(p, '[data-action="sort"]'); }]);
  }
  if (blocks.some((b) => b.type === 'files' && b.items.some((f) => f.game))) out.push([s.id, 'game open', async (p) => { await one(p, '[data-action="game"]'); await p.waitForSelector('.g-game-frame'); }]);
  if (s.aside) out.push([s.id, 'help open', (p) => one(p, '[data-action="aside"]')]);
  if (s.template === 'gQuiz') {
    const right = s.options.find((o) => o.correct).id, wrong = s.options.filter((o) => !o.correct).map((o) => o.id);
    out.push([s.id, 'one wrong', (p) => one(p, `.g-opt[data-id="${wrong[0]}"]`)]);
    out.push([s.id, 'right', (p) => one(p, `.g-opt[data-id="${right}"]`)]);
    out.push([s.id, 'all wrong, then right', async (p) => { for (const w of wrong) await one(p, `.g-opt[data-id="${w}"]`); await one(p, `.g-opt[data-id="${right}"]`); }]);
  }
  return out;
});
