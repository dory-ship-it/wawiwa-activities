// openTable, "the table that opens", new look (kit 0.3.7; DM M4 L1 O3, D4 and F1; sketch approved by Noy, 13 Dec 2026:
// dm-m4l1-selfstudy/planning/sketches, frames t1 to t3). The merge CRK-09 asked for: bring and revealTable stay as they are
// in the lessons already built (never change what is built); new lessons use this one.
//
// variant 'columns' (default): column cards side by side with a chevron between them. A closed column is a solid pale
//   card (never dashed: LAY-29) with a "+" disc, its name and a count ("6 things"); a click opens it: a teal top edge, its
//   number and name in the header, its lines coming in. `open: true` on a column opens it on arrival (it counts as seen).
//   marks [{ id, column, title, lines: [a, b] }]: an amber "!" badge on that column's header (once it is open); a click
//   opens a callout under the columns, its pointer at the column, the title and the two lines side by side. An opened
//   mark stays reopenable (INT-18).
// variant 'rows': the same family as rows (a worked map): solid row cards, the "+" disc, the name and the count; a
//   click opens the row's lines beside its name.
// Next opens when every column (or row) and every mark has been opened. keyLine: under the table once all are open.
// A line is a string, or { lead, text } (the lead in bold). Flags: 'c' the opened ids, 'm' the opened marks.
// Strings: ui.openTable (src/ui-defaults.json). Look: base.css, the w-ot- block. Works on the light ground and on the
// dark grounds (deep, plain, darkblur).
import { h, fmt, reducedMotion } from '../util.js?v=cb55ef78';
import { icon } from '../icons.js?v=cb55ef78';
import { frame, arrowNav } from './stage.js?v=cb55ef78';

const lineEl = (l) => h('li', {}, typeof l === 'string' ? l : [l.lead ? h('b', {}, l.lead + ' ') : null, l.text]);

export const openTable = {
  mount(ctx) {
    const { screen, zones } = ctx;
    const ui = { ...(ctx.ui.openTable || {}), ...(screen.labels || {}) };
    const rows = screen.variant === 'rows';
    const list = (rows ? screen.rows : screen.columns) || [];
    const marks = screen.marks || [];
    const opened = new Set(ctx.revisit ? list.map((c) => c.id) : ctx.flags.get('c') || []);
    const seenMarks = new Set(ctx.revisit ? marks.map((m) => m.id) : ctx.flags.get('m') || []);
    list.filter((c) => c.open).forEach((c) => opened.add(c.id));
    const reduce = reducedMotion();

    const callout = h('div', { class: 'w-ot-callout', hidden: true, 'aria-live': 'polite' });
    const key = screen.keyLine ? h('p', { class: 'w-ot-keyline', hidden: true }, screen.keyLine) : null;
    const save = () => { if (ctx.revisit) return; ctx.flags.set('c', [...opened]); ctx.flags.set('m', [...seenMarks]); };
    const done = () => opened.size >= list.length && seenMarks.size >= marks.length;
    const update = (focus) => {
      if (key) key.hidden = opened.size < list.length;
      if (done()) { ctx.complete(); ctx.unlockNext({ focus }); return; }
      const n = list.length - opened.size + marks.length - seenMarks.size;
      ctx.need(fmt(n === 1 ? ctx.ui.footer.needLeft1 : ctx.ui.footer.needLeft, { n }));
    };

    /* ---- the columns (or rows) ---- */
    let fresh = null;
    const cells = list.map((c, i) => {
      const linesId = 'w-ot-lines-' + c.id;
      const ul = h('ul', { class: 'w-ot-lines', id: linesId });
      const mk = marks.filter((m) => m.column === c.id).map((m) => {
        const b = h('button', { class: 'w-ot-mark', type: 'button', 'aria-label': fmt(ui.mark, { title: m.title }), title: m.title, dataset: { mark: m.id, seen: String(seenMarks.has(m.id)) } }, h('span', { 'aria-hidden': 'true' }, '!'));
        b.addEventListener('click', () => openMark(m, b, i));
        return b;
      });
      const btn = h('button', { class: 'w-ot-open', type: 'button', 'aria-expanded': 'false', 'aria-controls': linesId, dataset: { col: c.id } },
        h('span', { class: 'w-ot-plus', 'aria-hidden': 'true' }, icon('plus', { size: 26 })),
        h('span', { class: 'w-ot-name' }, c.name),
        c.count || c.lines?.length ? h('small', { class: 'w-ot-count' }, c.count || fmt(ui.count, { n: c.lines.length })) : null);
      const hd = h('div', { class: 'w-ot-head' }, h('span', { class: 'w-ot-n', 'aria-hidden': 'true' }, String(c.n ?? i + 1)), h('h3', { class: 'w-ot-title' }, c.name), mk);
      const el = h('section', { class: 'w-ot-cell', dataset: { open: 'false', col: c.id } }, btn, hd, ul);
      const x = { c, i, el, btn, ul, hd };
      x.open = (byLearner) => {
        if (el.dataset.open === 'true') return;
        el.dataset.open = 'true';
        btn.setAttribute('aria-expanded', 'true');
        ul.replaceChildren(...(c.lines || []).map(lineEl));
        // the column just opened carries the teal top edge (sketch t1, t2); the one before loses it
        if (fresh) delete fresh.dataset.fresh;
        fresh = el; el.dataset.fresh = 'true';
        if (!reduce && byLearner) [...ul.children].forEach((li, k) => { li.style.animationDelay = k * 0.07 + 's'; li.classList.add('w-ot-in'); });
        if (!byLearner) return;
        opened.add(c.id); save(); update(false);
        (mk[0] || hd.querySelector('.w-ot-title')).focus?.({ preventScroll: true });
      };
      btn.addEventListener('click', () => x.open(true));
      if (opened.has(c.id)) x.open(false);
      return x;
    });
    const parts = [];
    cells.forEach((x, i) => { if (i && !rows) parts.push(h('span', { class: 'w-ot-arrow', 'aria-hidden': 'true' }, icon('chevron-right', { size: 34 }))); parts.push(x.el); });
    const table = h('div', { class: 'w-ot', role: 'group', 'aria-labelledby': 'w-instruction', dataset: { interaction: '', variant: rows ? 'rows' : 'columns', n: String(list.length) } }, parts);
    arrowNav(table, { selector: '.w-ot-open, .w-ot-mark', cols: rows ? 1 : list.length });

    function openMark(m, b, col) {
      seenMarks.add(m.id); b.dataset.seen = 'true';
      table.querySelectorAll('.w-ot-mark').forEach((y) => y.setAttribute('aria-pressed', String(y === b)));
      callout.replaceChildren(h('p', { class: 'w-ot-ctitle' }, m.title), h('div', { class: 'w-ot-clines' }, (m.lines || []).map((l) => h('p', {}, typeof l === 'string' ? l : [l.text, l.lead ? h('b', {}, ' ' + l.lead) : null]))));
      callout.hidden = false;
      // (sketch t3) the callout starts under the mark's column (under the last two when it is the last one) and runs to
      // the table's right edge; its pointer under the column's centre
      if (!rows) {
        const start = cells[Math.min(col, Math.max(0, cells.length - 2))].el;
        callout.style.marginLeft = Math.max(0, start.offsetLeft - table.offsetLeft) + 'px';
      }
      requestAnimationFrame(() => {
        const cb = cells[col].el.getBoundingClientRect(), ob = callout.getBoundingClientRect(), k = ob.width / callout.offsetWidth || 1;
        callout.style.setProperty('--ot-caret', Math.max(24, Math.min(callout.offsetWidth - 24, (cb.left + cb.width / 2 - ob.left) / k)) + 'px');
      });
      save(); update(false);
    }

    const g = !ctx.revisit ? ctx.ghost({ type: screen.ghost?.type || 'columns',
      steps: () => { const x = cells.find((y) => y.el.dataset.open === 'false'); return x ? [{ el: x.btn, hold: 1100 }] : []; } }) : null;
    frame(ctx, rows ? 'open-rows' : 'open-columns', { kind: 'stage',
      head: { context: screen.context || screen.eyebrow || null, action: screen.lead || null, tools: g ? g.button : null },
      body: [table, callout, key, h('div', { class: 'w-float w-frame-fb' }, zones.band)] });
    zones.setHintVisible?.(false);
    if (screen.hint) zones.setFeedback({ state: 'hint', text: screen.hint });
    update(false);
    return { unmount() {} };
  },
};
