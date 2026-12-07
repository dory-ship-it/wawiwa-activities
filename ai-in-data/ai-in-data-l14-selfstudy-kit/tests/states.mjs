// AI in Data L10, L12 and L14 (version B): every screen in every state, read from the content itself, for the kit's
// tools/test-fit.mjs, check-overflow.mjs and shots.mjs. STATES: [screen id, state name, async (page) => {}], each from
// a fresh ?reset=1&screen=ID load; the first state of a screen is its arrival.
import { readFileSync } from 'node:fs';
import { CONTENT_PATH } from '../tools/kit.mjs';
const CONTENT = JSON.parse(readFileSync(CONTENT_PATH, 'utf8'));
const all = (p, sel) => p.evaluate((s) => document.querySelectorAll(s).forEach((b) => b.click()), sel);
const one = async (p, sel) => { await p.waitForSelector(sel); await p.evaluate((s) => document.querySelector(s).click(), sel); };
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export const STATES = CONTENT.screens.flatMap((s) => {
  const out = [[s.id, 'arrival', async () => {}]];
  const blocks = s.blocks || [];
  if (JSON.stringify(blocks).includes('"type":"reveal"')) out.push([s.id, 'answers open', (p) => all(p, '[data-action="reveal"]')]);
  if (blocks.some((b) => b.type === 'files' && b.items.some((f) => f.game))) out.push([s.id, 'game open', async (p) => { await one(p, '[data-action="game"]'); await p.waitForSelector('.g-game-frame'); }]);
  blocks.filter((b) => b.type === 'prompt').forEach((b, i) => out.push([s.id, `prompt ${i + 1} open`, async (p) => {
    await p.waitForSelector('[data-action="prompt"]'); await p.evaluate((i) => document.querySelectorAll('[data-action="prompt"]')[i].click(), i); await p.waitForSelector('.g-prompt-text'); }]));
  // a CHECK question: each option answered (a wrong one shows the right one too, and her longest feedback line)
  (s.options || []).forEach((o) => out.push([s.id, `answered ${o.letter}`, async (p) => {
    await one(p, `.g-quiz .w-ans[data-id="${o.id}"]`); await one(p, '[data-action="check"]'); await sleep(50); }]));
  return out;
});
