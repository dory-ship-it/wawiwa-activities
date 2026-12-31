// DM M2 L2, S17 (the student agent's review, 31 Dec 2026: "the list of what is left out was never taught" before S17C question 2):
// the kit's builder, with one line in the total row once the table is full: what the total leaves out. The four empty cells of that
// row become one cell, so the table keeps its height. Content, over the kit's: total.note.
// It takes the kit type's name on purpose: every other part of the screen, its checks and its test states stay the kit's.
import { builder as kit } from '../src/templates/dm2.js?v=85ede129';
import { h } from '../src/util.js?v=85ede129';

export const builder = {
  words: (s) => [[s.id + ' all filled', [s.eyebrow, ...s.columns.flatMap((c) => [c.label, c.chip]), ...s.rows.flat(), s.total.label, s.total.note, s.total.value]]],
  mount(ctx) {
    const inst = kit.mount(ctx);
    const row = ctx.zones.main.querySelector('.d2-b-total'), note = ctx.screen.total.note;
    if (row && note) {
      const empty = [...row.children].slice(1, -1);
      empty[0].before(h('td', { class: 'm2-b-note', colspan: String(empty.length) }, h('span', {}, note)));
      empty.forEach((td) => td.remove());
    }
    return inst;
  },
};
