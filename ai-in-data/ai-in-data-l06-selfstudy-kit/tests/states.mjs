// AI in Data L6 and L8 (version B): every screen in every state, read from the content itself, for the kit's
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
  if (blocks.some((b) => b.type === 'reveal')) out.push([s.id, 'answers open', (p) => all(p, '[data-action="reveal"]')]);
  if (blocks.some((b) => b.type === 'files' && b.items.some((f) => f.game))) out.push([s.id, 'game open', async (p) => { await one(p, '[data-action="game"]'); await p.waitForSelector('.g-game-frame'); }]);
  return out;
});
