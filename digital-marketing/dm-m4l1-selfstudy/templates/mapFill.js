// DM M4 L1's own screen type mapFill (F1; sketch s8 option 1 approved by Noy, 21 Dec 2026, in place of seven rows opened one
// by one: "I didn't connect to the screen, a lot of text"). Clearview's map in the look of the Excel the learner downloads:
// every row misses one cell (yellow); a click opens the sheet's own list of three; the right pick fills the cell (green) and
// ticks the row; a wrong pick shows one line saying where the lesson taught it, and the cell stays open. Every blank is
// something an earlier screen taught (CRK-05). Next when every row is complete; then the key line. Not tracked.
// Content: file, sheetName, head [], rows [{ n, cells [], blank (index), options [3], why }], instruction, lead, keyLine,
// countLabel ('{i} of {n}'). Look: lesson.css, m4-mf.
import { h, fmt } from '../src/util.js?v=798d7930';
import { glyph } from '../src/icons.js?v=798d7930';

export const mapFill = {
  mount(ctx) {
    const { screen, ui } = ctx;
    const saved = new Set((ctx.flags.get('f') || '').split(',').filter(Boolean));
    const note = h('p', { class: 'm4-mf-note', 'aria-live': 'polite' });
    const count = h('span', { class: 'm4-mf-count' });
    const key = screen.keyLine ? h('p', { class: 'm4-mf-key', hidden: true }, screen.keyLine) : null;
    let menu = null, done = false;
    // (the choices open in a strip under the sheet, never over other cells)
    const tray = h('div', { class: 'm4-mf-tray' });
    const close = () => { if (menu) { menu.el.remove(); menu.cell.setAttribute('aria-expanded', 'false'); delete menu.cell.dataset.open; menu = null; } };
    const rows = screen.rows.map((r) => {
      const tr = h('tr', { dataset: { n: String(r.n) } });
      const tds = r.cells.map((c, k) => {
        if (k !== r.blank) return h('td', {}, c);
        const cell = h('button', { class: 'm4-mf-gap', type: 'button', 'aria-haspopup': 'listbox', 'aria-expanded': 'false', 'aria-label': `${screen.head[k]}, row ${r.n}: choose` });
        cell.addEventListener('click', (e) => { e.stopPropagation(); if (menu?.cell === cell) { close(); return; } open(r, cell); });
        return h('td', { class: 'm4-mf-td' }, cell);
      });
      const mark = h('td', { class: 'm4-mf-mark', 'aria-hidden': 'true' });
      tr.append(h('td', { class: 'm4-mf-n' }, String(r.n)), ...tds, mark);
      return { r, tr, mark, cell: tr.querySelector('.m4-mf-gap') };
    });
    function fill(x) {
      const td = x.cell.parentElement;
      td.className = 'm4-mf-ok'; td.textContent = x.r.cells[x.r.blank];
      x.mark.replaceChildren(glyph('g-check', { size: 16 }));
      saved.add(String(x.r.n));
    }
    function open(r, cell) {
      close();
      const opts = r.options.map((o) => {
        const b = h('button', { class: 'm4-mf-opt', type: 'button', role: 'option' }, o);
        b.addEventListener('click', (e) => { e.stopPropagation(); choose(r, o); });
        return b;
      });
      const el = h('div', { class: 'm4-mf-menu', role: 'listbox', 'aria-label': cell.getAttribute('aria-label') }, h('span', { class: 'm4-mf-for' }, fmt(screen.forLabel || 'Row {n}, {col}:', { n: r.n, col: screen.head[r.blank] })), opts);
      el.addEventListener('keydown', (e) => { if (e.key === 'Escape') { close(); cell.focus(); } });
      note.textContent = ''; tray.append(el); cell.setAttribute('aria-expanded', 'true'); cell.dataset.open = 'true';
      menu = { el, cell };
      opts[0].focus({ preventScroll: true });
    }
    function choose(r, o) {
      const x = rows.find((y) => y.r === r);
      close();
      if (o === r.cells[r.blank]) {
        fill(x); note.textContent = '';
        ctx.flags.set('f', [...saved].join(','));
        paint();
        const next = rows.find((y) => !saved.has(String(y.r.n)));
        if (next) next.cell.focus({ preventScroll: true });
      } else {
        x.cell.dataset.wrong = 'true'; setTimeout(() => { delete x.cell.dataset.wrong; }, 700);
        note.textContent = r.why; x.cell.focus({ preventScroll: true });
      }
    }
    function paint() {
      count.textContent = fmt(screen.countLabel || '{i} of {n}', { i: saved.size, n: rows.length });
      if (saved.size === rows.length && !done) {
        done = true; if (key) key.hidden = false; note.textContent = '';
        ctx.complete(); ctx.unlockNext({ focus: false });
      } else if (!done) ctx.need(screen.needLabel || ui.footer.need?.default);
    }
    const table = h('table', { class: 'm4-mf-table' },
      h('thead', {}, h('tr', {}, h('th', { class: 'm4-mf-n' }), screen.head.map((c) => h('th', {}, c)), h('th', { class: 'm4-mf-mark' }))),
      h('tbody', {}, rows.map((x) => x.tr)));
    const sheet = h('div', { class: 'm4-mf-sheet', dataset: { interaction: '' } },
      h('div', { class: 'm4-mf-ribbon' }, h('b', {}, screen.file), h('span', {}, screen.sheetName), count), table);
    ctx.shell({ name: 'mapFill', head: { context: screen.context || null, action: screen.lead || null }, body: [sheet, tray, note, key], feedback: false });
    ctx.zones.setHintVisible?.(false);
    document.addEventListener('click', close);
    if (ctx.revisit) rows.forEach((x) => saved.add(String(x.r.n)));
    rows.forEach((x) => { if (saved.has(String(x.r.n))) fill(x); });
    paint();
    return { unmount() { document.removeEventListener('click', close); close(); } };
  },
};
