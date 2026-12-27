// DM M6 L2's bringLeave (O3), copied from EAI M3 L1 O3 (templates/m3l1.js): what you bring (left), the moment (middle),
// what you leave with (right), then one neutral question. Its gate is replaced by this lesson's object: the learner's own
// keyword sheet, whose two new columns, Category and Context, fill in on arrival; then the outputs come out at the right.
// Content: bring { title, items [{ label, tag, lit }] }, sheet { title, cols [3], rows [[keyword, category, context]] },
// leave { title, items }, question { trackingId, text, options }. Motion stops with prefers-reduced-motion and on a
// revisit. Look: lesson.css, m6-bl.
import { h, reducedMotion } from '../src/util.js?v=621bcbc8';
import { icon } from '../src/icons.js?v=621bcbc8';
import { frame } from '../src/templates/stage.js?v=621bcbc8';

export const bringLeave = {
  mount(ctx) {
    const S = ctx.screen;
    const still = reducedMotion() || ctx.revisit;
    const col = (side, part) => h('section', { class: 'm6-bl-col', dataset: { side } }, h('h2', { class: 'm6-bl-title' }, part.title),
      h('ul', { class: 'm6-bl-list' }, part.items.map((x) => h('li', { class: 'm6-bl-item', dataset: { lit: String(!!x.lit) } }, h('b', {}, x.label), h('span', {}, x.tag)))));
    const sheet = h('table', { class: 'm6-bl-sheet' }, h('caption', {}, S.sheet.title),
      h('thead', {}, h('tr', {}, S.sheet.cols.map((c, i) => h('th', { scope: 'col', dataset: { new: String(i > 0) } }, c)))),
      h('tbody', {}, S.sheet.rows.map((r) => h('tr', {}, r.map((t, i) => h('td', { dataset: { new: String(i > 0) } }, h('span', {}, t)))))));
    const arrow = () => h('span', { class: 'm6-bl-arrow', 'aria-hidden': 'true' }, icon('arrow-right', { size: 28 }));
    const picked = ctx.flags.get('pick');
    const opts = S.question.options.map((o) => h('button', { class: 'm6-bl-opt', type: 'button', role: 'radio', 'aria-checked': String(picked === o.id), dataset: { id: o.id } }, o.label));
    opts.forEach((b) => b.addEventListener('click', () => {
      opts.forEach((x) => x.setAttribute('aria-checked', String(x === b)));
      ctx.flags.set('pick', b.dataset.id); say(b.dataset.id);
      ctx.answer({ trackingId: S.question.trackingId, response: b.dataset.id, result: 'neutral' });
    }));
    const reply = h('span', { class: 'm6-bl-reply', 'aria-live': 'polite' });
    const say = (id) => { reply.textContent = S.question.options.find((o) => o.id === id)?.reply || ''; };
    if (picked) say(picked);
    const ask = h('div', { class: 'm6-bl-ask' }, h('p', { id: 'm6-bl-q' }, S.question.text, reply), h('div', { class: 'm6-bl-opts', role: 'radiogroup', 'aria-labelledby': 'm6-bl-q' }, opts));
    frame(ctx, 'bringLeave', { kind: 'stage', head: {}, body: h('div', { class: 'm6-bl', dataset: { still: String(still) } },
      h('div', { class: 'm6-bl-row' }, col('bring', S.bring), arrow(), sheet, arrow(), col('leave', S.leave)), ask) });
    ctx.zones.setHintVisible?.(false);
    setTimeout(() => { ctx.complete(); ctx.unlockNext({ focus: false }); }, still ? 0 : 2600);
    return { unmount() {} };
  },
  words(S, { opt = (l) => l } = {}) {
    return [['all', [S.bring.title, ...S.bring.items.flatMap((x) => [x.label, x.tag]), S.leave.title, ...S.leave.items.flatMap((x) => [x.label, x.tag]), S.question.text, ...opt(S.question.options.map((o) => o.label))]]];
  },
};
