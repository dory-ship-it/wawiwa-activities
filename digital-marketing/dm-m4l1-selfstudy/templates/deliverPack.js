// DM M4 L1's own screen type deliverPack (F0; sketch f0m approved by Noy, 20 Dec 2026: "what do they open? give them some
// product to open", CRK-24; solid light cards in the brand's navy, nothing see-through): the deliverable as two cards to act
// on. Card 1 names the files the learner opens, each a chip; card 2 shows the template's first rows and its download button.
// A presentation screen (Next at once). Not tracked.
// Content: label, instruction, lead, files { title, text, items [] }, sheet { title, head [], example [], blank, href,
// download, button }. Look: lesson.css, m4-dp.
import { h } from '../src/util.js?v=e598f449';
import { icon } from '../src/icons.js?v=e598f449';

export const deliverPack = {
  mount(ctx) {
    const { screen } = ctx;
    const F = screen.files, T = screen.sheet;
    const files = h('section', { class: 'm4-dp-card' }, h('h2', {}, F.title), h('p', {}, F.text),
      h('ul', { class: 'm4-dp-files' }, F.items.map((x) => h('li', {}, icon('document', { size: 20 }), x))));
    const table = h('table', { class: 'm4-dp-table' },
      h('thead', {}, h('tr', {}, T.head.map((c) => h('th', { scope: 'col' }, c)))),
      h('tbody', {}, h('tr', { class: 'm4-dp-ex' }, T.example.map((c) => h('td', {}, c))), h('tr', {}, T.head.map((_, i) => h('td', { class: 'm4-dp-blank' }, i ? '' : T.blank)))));
    const dl = h('a', { class: 'm4-dp-dl', href: T.href, download: T.download }, icon('file-text', { size: 20 }), T.button);
    const tpl = h('section', { class: 'm4-dp-card' }, h('h2', {}, T.title), table, dl);
    ctx.shell({ name: 'deliverPack', head: { context: screen.label || null, action: screen.lead || null }, body: [h('div', { class: 'm4-dp' }, files, tpl)], feedback: false });
    ctx.zones.setHintVisible?.(false);
    ctx.complete();
    ctx.unlockNext({ focus: false });
    return { unmount() {} };
  },
};
