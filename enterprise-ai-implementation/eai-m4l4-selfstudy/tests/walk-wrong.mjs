// EAI M4 L4: a learner who answers wrong on every question is never stuck (TST-07). The kit's tools/walk-wrong.mjs does not know
// this lesson's own screen types, so this file gives the wrong moves itself. Run: node tests/walk-wrong.mjs
import { S, expect, open, finishRun } from '../tools/walk-lib.mjs';
import { click, sleep, deck, go } from '../tools/state-helpers.mjs';

console.log('\nevery question answered wrong');
const page = await open('?reset=1&live=0', { lms: null });
const CHECK = '[data-action="check"]:not([disabled])', NEXT = '[data-action="nextRound"]:not([hidden])';
const id = (cls, x) => `.${cls}[data-id="${x}"]`;
const clicks = async (list, gap = 220) => { for (const s of list) { await click(page, s); await sleep(gap); } };
const wrongDeck = ['why', 'look', 'path', 'why', 'look', 'path'];
const dress = [['delete', 'primary'], ['draft', 'danger'], ['cancel', 'secondary'], ['send', 'quiet']].flatMap(([b, v]) => [id('ds-v', v), id('ds-slot', b)]);
const pickOpt = (x) => [`.w-opt[data-id="${x}"]`, CHECK];
const MOVES = {
  A2: async () => { await deck(page, wrongDeck); await click(page, CHECK); await sleep(900); if (!(await unlocked())) await page.evaluate((w) => { const c = document.querySelector('[data-action="check"]'); if (c && !c.disabled) { c.click(); return; } for (const col of w) { const d = document.querySelector('.w-deck-card:not([inert])'); if (!d) break; d.click(); document.querySelector(`.w-drop[data-column="${col}"]`).click(); } }, wrongDeck); await sleep(600); if (!(await unlocked())) await click(page, CHECK); }, // two checks
  A4: () => clicks([id('wp-word', 'states'), NEXT, id('wp-word', 'states')], 400),
  B2: () => clicks([id('wn', 'copy'), CHECK]),
  C3: () => clicks([id('sl-strip', 'look'), CHECK, NEXT, id('sl-strip', 'look'), CHECK], 350),
  C4: async () => { const w = ['r4', 'r6', 'r7'].map((r) => id('pk-row', r)); await clicks([...w, CHECK]); await clicks([...w, CHECK]); },
  C6: () => clicks(['.bx-card [data-id="ux"]', '[data-action="nextQ"]', '.bx-card [data-id="system"]', '[data-action="nextQ"]', '.bx-card [data-id="polish"]'], 400),
  D2: async () => { await clicks([...dress, CHECK]); await clicks([...dress, CHECK]); },
  D3: async () => { await clicks(pickOpt('a')); },
  E2: async () => { await clicks([...['logo', 'phone', 'back', 'menu'].map((x) => id('tn-s', x)), CHECK]); await clicks([...['logo', 'phone'].map((x) => id('tn-s', x)), CHECK]); },
  E4: async () => { await clicks(['a', 'b', 'c'].flatMap((x) => [`.fd-o[data-id="${x}"]`, CHECK])); },
};
const unlocked = () => page.evaluate(() => document.querySelector('.w-next').dataset.locked === 'false');
for (const [name, move] of Object.entries(MOVES)) {
  await go(page, name); await sleep(400);
  expect(!(await unlocked()), `${name}: Next locked on arrival`);
  await move();
  // a question that waits for the right answer lets the learner try the others
  for (const o of (S[name].template === 'decision' ? S[name].options.slice(1) : [])) if (!(await unlocked())) { await sleep(400); await page.evaluate(() => document.querySelector('[data-action="retry"], [data-action="tryAgain"]')?.click()); await clicks(pickOpt(o.id), 350); }
  await page.waitForFunction(() => document.querySelector('.w-next').dataset.locked === 'false', { timeout: 6000 }).catch(() => {});
  expect(await unlocked(), `${name}: a way on after wrong answers`);
}
// back on every missed question: the learner's own wrong answer is marked, and nothing says Correct
const dir = (process.argv.find((a) => a.startsWith('--shots=')) || '').split('=')[1]; if (dir) (await import('node:fs')).mkdirSync(dir, { recursive: true });
for (const name of ['A4', 'B2', 'C3', 'C4', 'C6', 'D2', 'E2', 'E4']) {
  await go(page, name); await sleep(600); if (dir) await page.screenshot({ path: `${dir}/${name}.png` });
  const said = await page.evaluate(() => [...document.querySelectorAll('.w-main .u-fb, .w-main .u-fbline, .w-main [class*="-fb"]')].filter((e) => e.checkVisibility({ checkVisibilityCSS: true })).map((e) => e.innerText).join(' | '));
  expect(/Not quite/.test(said) && !/Correct\b/.test(said), `${name}: back again, the miss still shows (${said.slice(0, 60)})`);
}
const sc = await page.evaluate(() => window.__l4.score());
expect(sc.x < sc.n, `score ${sc.x} of ${sc.n}`);
await finishRun('M4 L4, all wrong');
