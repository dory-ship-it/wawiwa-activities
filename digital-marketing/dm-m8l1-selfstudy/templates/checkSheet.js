// DM M5 L3's own screen type checkSheet (O3, later F3; Noy's notes on chapter 1, 21 Dec 2026, sketch4 O3, decided in her
// second round): the course's own SEO checklist sheet, drawn as the learner's work object (LAY-45). Every row says what to
// check (the sheet's own line) and the learner sets its status with one of two chips of one fixed width (Done / Not yet).
// A self-check: never scored, never judged. When every row has a status: the key line, and for the Not yet rows one line
// that names them and where to finish them. The statuses stay (flags) and can be changed at any time (INT-18).
// Near kit types (CRK-03): questionCards shows one card at a time with no "what to check" and no sheet (Noy: "based on what do
// you decide it is not done yet?"); checklist is a list of toggles with one state; decision selfcheck is a choice panel, not
// the learner's own sheet.
// Content: sheet { file, tab, download { href, label } (the same rows as a file to keep), cols: [item, how, status] }, rows [{ n, item, how }], statuses { done, gap }, closing { keyLine,
// ifGap ("{rows}" = the Not yet row numbers) }, context, instruction, lead, needLabel. Look: lesson.css, m5-cs.
import { h, fmt } from '../src/util.js?v=212a853e';

export const checkSheet = {
  mount(ctx) {
    const { screen, ui } = ctx;
    const S = screen.statuses, every = screen.rows, rows = every.filter((r) => !r.later); // a row with `later` waits for another lesson: no status
    const st = {}; rows.forEach((r) => { const v = ctx.flags.get('r' + r.n); if (v) st[r.n] = v; });
    const key = h('p', { class: 'm5-cs-key' }, screen.closing.keyLine);
    const gapLine = h('p', { class: 'm5-cs-gap' });
    const close = h('div', { class: 'm5-cs-close', 'aria-live': 'polite', dataset: { state: 'wait' } }, key, gapLine);

    const chip = (r, id) => {
      const b = h('button', { class: 'm5-cs-chip', type: 'button', role: 'radio', 'aria-checked': 'false', dataset: { v: id } }, S[id]);
      b.addEventListener('click', () => set(r.n, id));
      return b;
    };
    const lines = every.map((r) => {
      if (r.later) return { r, tr: h('tr', { class: 'm5-cs-later' }, h('td', { class: 'm5-cs-n' }, String(r.n)), h('td', { class: 'm5-cs-item' }, r.item), h('td', { class: 'm5-cs-how' }, r.how), h('td', { class: 'm5-cs-wait' }, r.later)), grp: null };
      const grp = h('div', { class: 'm5-cs-st', role: 'radiogroup', 'aria-label': `${r.n}. ${r.item}` }, chip(r, 'done'), chip(r, 'gap'));
      grp.addEventListener('keydown', (e) => {
        if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
        e.preventDefault(); const next = st[r.n] === 'done' ? 'gap' : 'done'; set(r.n, next); grp.querySelector(`[data-v="${next}"]`).focus();
      });
      const tr = h('tr', { dataset: { n: String(r.n) } }, h('td', { class: 'm5-cs-n' }, String(r.n)), h('td', { class: 'm5-cs-item' }, r.item),
        h('td', { class: 'm5-cs-how' }, r.how), h('td', {}, grp));
      return { r, tr, grp };
    });
    const table = h('table', { class: 'm5-cs-table' },
      h('thead', {}, h('tr', {}, h('th', { 'aria-hidden': 'true' }), ...screen.sheet.cols.map((c) => h('th', { scope: 'col' }, c)))),
      h('tbody', {}, lines.map((l) => l.tr)));
    const sheet = h('div', { class: 'm5-cs', dataset: { interaction: '' } },
      h('div', { class: 'm5-cs-rib' }, h('b', {}, screen.sheet.file), h('span', {}, ' · ' + screen.sheet.tab),
        screen.sheet.download ? h('a', { class: 'm5-dl', href: screen.sheet.download.href, download: '', dataset: { action: 'download' } }, screen.sheet.download.label) : null), table);

    let done = false;
    function paint(user) {
      lines.filter((l) => l.grp).forEach(({ r, tr, grp }) => {
        tr.dataset.state = st[r.n] || '';
        grp.querySelectorAll('.m5-cs-chip').forEach((b) => { const on = st[r.n] === b.dataset.v; b.setAttribute('aria-checked', String(on)); b.tabIndex = on || (!st[r.n] && b.dataset.v === 'done') ? 0 : -1; });
      });
      const all = rows.every((r) => st[r.n]);
      const gaps = rows.filter((r) => st[r.n] === 'gap').map((r) => r.n);
      close.dataset.state = all ? 'on' : 'wait';
      gapLine.textContent = all && gaps.length ? fmt(gaps.length > 1 && screen.closing.ifGapMany ? screen.closing.ifGapMany : screen.closing.ifGap, { rows: gaps.join(', ') }) : '';
      gapLine.hidden = !(all && gaps.length);
      key.textContent = all && gaps.length && screen.closing.keyGap ? screen.closing.keyGap : screen.closing.keyLine;
      if (all && !done) {
        done = true; ctx.complete(); ctx.unlockNext({ focus: false });
        // F3 (screen.finishes): the last task after the last scored item. The score goes to the LMS here, passed or failed: the kit's
        // result and end screens do not send it (found by the whole-lesson walk, 24 Dec 2026)
        if (screen.finishes && !ctx.finished()) ctx.finishLesson();
      }
      else if (!all && !done && user) ctx.need(screen.needLabel || ui.footer.need?.default);
    }
    function set(n, v) { st[n] = v; ctx.flags.set('r' + n, v); paint(true); }

    // the hand points to the first row's status chips; it sets nothing (INT-19)
    const g = !ctx.revisit && !ctx.screen.ghost?.obvious ? ctx.ghost({ type: 'sheet', steps: () => [{ el: lines[0].grp, sweep: true }] }) : null;
    ctx.shell({ name: 'checkSheet', head: { context: screen.context || null, action: screen.lead || null, tools: [g ? g.button : null] },
      body: [h('div', { class: 'm5-cs-wrap' }, sheet, close)], feedback: false });
    ctx.zones.setHintVisible?.(false);
    if (ctx.revisit && !rows.every((r) => st[r.n])) { done = true; ctx.unlockNext({ focus: false }); }
    else if (!rows.every((r) => st[r.n])) ctx.need(screen.needLabel || ui.footer.need?.default);
    paint(false);
    return { unmount() {} };
  },
  words(screen) {
    return [['head', [screen.context, screen.lead]], ['rows', screen.rows.flatMap((r) => [r.item, r.how])],
      ['closing', [screen.closing.keyLine, screen.closing.ifGapMany || screen.closing.ifGap]]];
  },
};
