// EAI M3 L2: the scenario table, the learner's own object along the lesson (Noy, 22 Dec 2026: the same sequence, learn and
// then write that part for your own system, but in the form the course's deck gives, slide 30's table, instead of the card
// of M2 L3 and M3 L1; LRN-OBJ). Three scenarios (rows) x six columns; the cells fill in along the lesson.
//   screen.mode  (none)     a writing step: the cells this step fills are lit and hold the fields, the earlier ones show what
//                           the learner wrote, the later ones are still empty. Your system stands over the table.
//                'file'     the whole table read back (G4), filed; then the Word file it became (its picture, a stamp), one
//                           download button and what is left to do at home (Noy, 22 Dec 2026: one screen, not two).
//   screen.fill  [{ row, kind: 'long' | 'text' | 'select', options, placeholder, maxLength, trackingId }]: row = a row id of
//                content.card.rows (its store key and label); a table cell's id is s<scenario><column>, others sit in the
//                system strip (over the table) or under it (screen.under: the ids shown there). screen.lines: how many lines an
//                earlier answer shows on this step (default 5).
// Words: content.table (columns, rows, system, labels) and the screen. The coach and the Word file read the same stores.
import { h, reducedMotion } from '../src/util.js?v=7a1bf5f8';
import { icon } from '../src/icons.js?v=7a1bf5f8';
import { frame } from '../src/templates/stage.js?v=7a1bf5f8';
import { downloadCard } from './m3l2.js?v=7a1bf5f8';

export const scenarioTable = {
  scene: () => 'focus',
  ground: () => ({ kind: 'darkblur' }),
  // the column names and the learner's own fields are the work itself (answer options), as a sort's cards
  words: (screen, { opt }) => [screen.context, screen.lead, screen.note, 
    ...opt([...(screen.home ? [screen.home.title, ...screen.home.steps] : []), ...(screen.fill || []).map((f) => f.placeholder)])].filter(Boolean),
  mount(ctx) {
    const S = ctx.screen, T = ctx.content.table, B = ctx.ui.buttons;
    const R = Object.fromEntries(ctx.content.card.rows.map((r) => [r.id, r]));
    const val = (id) => ctx.store.get(R[id].store) || '';
    const still = reducedMotion() || ctx.revisit;
    const file = S.mode === 'file';
    const fill = Object.fromEntries((S.fill || []).map((f) => [f.row, f]));
    const controls = [];

    function field(id, label) {
      const f = fill[id];
      const attrs = { class: 'm-st-in', 'aria-label': label, dataset: { cell: id } };
      const input = f.kind === 'select'
        ? h('select', attrs, h('option', { value: '' }, f.placeholder), f.options.map((o) => h('option', { value: o }, o)))
        : f.kind === 'long' ? h('textarea', { ...attrs, rows: '3', maxlength: String(f.maxLength), placeholder: f.placeholder })
          : h('input', { ...attrs, type: 'text', maxlength: String(f.maxLength), placeholder: f.placeholder, autocomplete: 'off' });
      input.value = val(id);
      input.addEventListener('blur', () => { input.scrollTop = 0; }); // (a long answer reads from its first line)
      controls.push({ id, f, input });
      return input;
    }

    /* the learner's system, over the table (its fields on the first steps, one line each later) */
    const sys = (id, open) => (fill[id]
      ? h('label', { class: 'm-st-sys', dataset: { on: 'true' } }, h('b', {}, R[id].label), field(id, R[id].label))
      : h('p', { class: 'm-st-sys', dataset: { empty: String(!val(id)) }, title: val(id) || null }, h('b', {}, R[id].label), h('span', {}, val(id) || T.notYet)));
    const strip = !S.system?.length ? null : h('div', { class: 'm-st-strip', dataset: { n: String(S.system.length) } }, S.system.map((id) => sys(id)));

    /* the table */
    const cell = (i, c) => {
      const id = `s${i + 1}${c.id}`, label = `${T.rows[i]}, ${c.label}`;
      if (fill[id]) return h('td', { dataset: { col: c.id, on: 'true' } }, field(id, label));
      const v = val(id);
      return h('td', { dataset: { col: c.id, filled: String(!!v) } }, v ? h('span', { class: 'm-st-txt', title: v }, v) : h('span', { class: 'w-sr-only' }, T.notYet));
    };
    const rows = T.rows.map((name, i) => {
      const on = T.columns.some((c) => fill[`s${i + 1}${c.id}`]);
      const th = h('th', { scope: 'row' }, h('b', { 'aria-hidden': 'true' }, String(i + 1)), h('span', {}, name));
      return h('tr', { dataset: { row: String(i + 1), on: String(on) } }, th, T.columns.map((c) => cell(i, c)));
    });
    const table = h('table', { class: 'm-st-table' }, h('caption', { class: 'w-sr-only' }, T.title),
      h('colgroup', {}, h('col', { class: 'm-st-c-row' }), T.columns.map((c) => h('col', { class: 'm-st-c-' + c.id }))),
      h('thead', {}, h('tr', {}, h('td', { class: 'm-st-corner' }, ''), T.columns.map((c) => h('th', { scope: 'col' }, c.label)))),
      h('tbody', {}, rows));
    const sheet = h('div', { class: 'm-st-sheet' }, table);

    /* under the table: the two "write it down" lines of chapter 4 (level, approval) */
    const under = (S.under || []).length ? h('div', { class: 'm-st-strip', dataset: { n: String(S.under.length), under: 'true' } }, S.under.map((id) => sys(id))) : null;
    const status = h('p', { class: 'm-st-status', 'aria-live': 'polite' });
    const foot = h('div', { class: 'm-st-foot' }, h('p', { class: 'm-st-note' }, S.note || ''), status);
    const root = h('div', { class: 'm-st', dataset: { mode: S.mode || 'write', still: String(still) } }, strip, sheet, under, foot);
    if (S.lines) root.style.setProperty('--m-st-lines', String(S.lines));
    frame(ctx, 'scenario-table', { kind: 'stage', head: { context: S.context, action: S.lead || null }, body: root });
    ctx.zones.setHintVisible?.(false);

    /* the whole table read back, filed, downloaded */
    if (file) {
      const got = h('p', { class: 'm-st-got', 'aria-live': 'polite' }, ctx.flags.get('dl') ? S.done.got : '');
      const get = h('button', { class: 'm-st-main m-st-get', type: 'button', dataset: { action: 'download' } }, icon('file-check', { size: 22 }), h('span', {}, S.done.button));
      const home = h('div', { class: 'm-st-home' },
        h('figure', { class: 'm-st-shot' }, h('img', { src: S.image.src, alt: S.image.alt }), h('span', { class: 'm-st-stamp', 'aria-hidden': 'true' }, h('small', {}, S.done.stamp.small), S.done.stamp.big), S.image.caption ? h('figcaption', {}, S.image.caption) : null),
        h('section', { class: 'm-st-todo' }, h('div', { class: 'm-st-getrow' }, get, got), h('h2', {}, S.home.title), h('ol', {}, S.home.steps.map((x, i) => h('li', {}, h('b', { 'aria-hidden': 'true' }, String(i + 1)), h('span', {}, x)))), S.home.note ? h('p', { class: 'm-st-homenote' }, S.home.note) : null));
      const filed = (user) => { root.dataset.filed = 'true'; root.dataset.play = user ? 'filed' : ''; sheet.replaceWith(home); foot.remove(); const lead = root.closest('.w-main')?.querySelector('.w-head-action'); if (lead && S.home.lead) lead.textContent = S.home.lead; };
      get.addEventListener('click', () => { downloadCard(ctx); got.textContent = S.done.got; if (!ctx.revisit) ctx.flags.set('dl', 1); ctx.complete(); ctx.unlockNext({ focus: false }); });
      if (ctx.revisit || ctx.flags.get('filed')) {
        filed(false);
        if (ctx.revisit || ctx.flags.get('dl')) { ctx.complete(); ctx.unlockNext({ focus: false }); } else ctx.need(S.needGet);
        return {};
      }
      const go = h('button', { class: 'm-st-main', type: 'button', dataset: { action: 'save' } }, B[S.save]);
      foot.append(go);
      ctx.need(S.need);
      go.addEventListener('click', () => { ctx.flags.set('filed', 1); filed(!still); ctx.need(S.needGet); get.focus({ preventScroll: true }); });
      return {};
    }

    /* a writing step */
    const save = h('button', { class: 'm-st-main', type: 'button', dataset: { action: 'save' } }, B[S.save] || B.save);
    foot.append(save);
    const full = () => controls.every((c) => c.input.value.trim());
    const paint = () => { save.disabled = !full(); controls.forEach((c) => { c.input.dataset.has = String(!!c.input.value.trim()); }); };
    controls.forEach((c) => c.input.addEventListener(c.f.kind === 'select' ? 'change' : 'input', () => { root.dataset.saved = 'false'; paint(); }));
    save.addEventListener('click', () => {
      controls.forEach((c) => {
        const v = c.input.value.trim();
        ctx.store.set(c.f.store || R[c.id].store, v);
        ctx.answer({ trackingId: c.f.trackingId, response: v, result: 'neutral' });
      });
      root.dataset.saved = 'true';
      status.replaceChildren(icon('check-circle', { size: 20 }), h('span', {}, S.feedback.saved));
      ctx.complete();
      ctx.unlockNext({ focus: true });
    });
    paint();
    if (ctx.revisit) { ctx.complete(); ctx.unlockNext({ focus: false }); } else ctx.need(S.need);
    return {};
  },
};
