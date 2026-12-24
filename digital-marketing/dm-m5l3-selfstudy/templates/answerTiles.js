// DM M5 L3, E2 (the student agent's review, 24 Dec 2026: "a wrong pick ends with a green tick beside it"): the kit's questionTiles,
// with the lesson's answer in the closed tile's line instead of the learner's pick. A different pick is named beside it, so nothing
// is judged (E2 is not scored). Content, over the kit's: tiles[].answer (an option id), picked ("you: {pick}").
// It takes the kit type's name on purpose: every other part of the screen, its checks and its test states stay the kit's.
import { questionTiles as kit } from '../src/templates/dm.js?v=d8cca791';
import { fmt } from '../src/util.js?v=d8cca791';

export const questionTiles = {
  mount(ctx) {
    const { screen } = ctx;
    const inst = kit.mount(ctx);
    const grid = ctx.zones.main.querySelector('.d-qt');
    const byN = Object.fromEntries(screen.tiles.map((t) => [String(t.n), t]));
    const paint = () => grid.querySelectorAll('.d-tile').forEach((el) => {
      const t = byN[el.querySelector('.d-tile-head').dataset.tile], sum = el.querySelector('.d-tile-sum');
      if (!t.answer || el.dataset.done !== 'true' || !sum.textContent) return;
      const right = t.options.find((o) => o.id === t.answer).label;
      const pick = (ctx.flags.get('a') || {})[t.n] || [];
      const other = t.options.filter((o) => pick.includes(o.id) && o.id !== t.answer).map((o) => o.label).join(', ');
      const text = other ? `${right} (${fmt(screen.picked, { pick: other })})` : right;
      if (sum.textContent !== text) sum.textContent = text;
    });
    const mo = new MutationObserver(paint);
    mo.observe(grid, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['data-done'] });
    paint();
    return { unmount() { mo.disconnect(); inst?.unmount?.(); } };
  },
};
