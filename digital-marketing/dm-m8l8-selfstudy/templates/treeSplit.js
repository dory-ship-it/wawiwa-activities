// DM M8 L8's own screen type treeSplit (B1; follows DM M5 L3's twoRoutes, approved there: two sides, one press). LinkedIn's tree and
// Meta's tree, each with one audience tag. "Add a second audience" splits each at the level that holds the tag.
// Content: trees [{ id, name, levels [{ name, tag? }], split (index), line }], audiences [2], add, keyLine, sayDone, needLabel.
// Look: lesson.css, l8-ts.
import { h } from '../src/util.js?v=e6908a2f';
import { stage8, key8, btn8 } from './stage8.js?v=e6908a2f';
import { spot } from './hand.js?v=e6908a2f';

export const treeSplit = {
  mount(ctx) {
    const { screen } = ctx, key = key8(screen.keyLine), add = btn8(screen.add, 'l8-go', { action: 'add' });
    const trees = screen.trees.map((t) => {
      const box = h('div', { class: 'l8-ts-tree' }), line = h('p', { class: 'l8-ts-line', dataset: { on: 'false' } }, t.line);
      const node = (l, k, fresh) => h('div', { class: 'l8-ts-node', dataset: { tag: String(!!l.tag), fresh: String(fresh) } }, h('b', {}, l.name), l.tag ? h('span', {}, screen.audiences[k]) : null);
      const draw = (two) => box.replaceChildren(...t.levels.map((l, i) => h('div', { class: 'l8-ts-level', dataset: { n: two && i >= t.split ? '2' : '1', fork: String(two && i === t.split), first: String(!i) } }, ...(two && i >= t.split ? [0, 1] : [0]).map((k) => node(l, k, two && k === 1)))));
      return { el: h('section', { class: 'l8-ts-side', dataset: { id: t.id } }, h('h2', {}, t.name), box, line), draw, line };
    });
    const s = stage8(ctx, 'treeSplit', h('div', { class: 'l8-ts' }, h('div', { class: 'l8-ts-row' }, trees.map((x) => x.el)), h('div', { class: 'l8-foot', dataset: { interaction: '' } }, add, key)), { steps: () => [spot(add)] });
    const split = (u) => { trees.forEach((x) => { x.draw(true); x.line.dataset.on = 'true'; }); add.hidden = true; key.dataset.on = 'true'; s.say(screen.sayDone); s.finish(u, u); };
    trees.forEach((x) => x.draw(false));
    add.addEventListener('click', () => split(true));
    if (ctx.revisit) split(false);
    return { unmount() {} };
  },
  words(screen) { return [['split', [screen.lead, ...screen.trees.flatMap((t) => [t.name, ...t.levels.map((l) => l.name), t.line]), ...screen.audiences, screen.keyLine]]]; },
};
