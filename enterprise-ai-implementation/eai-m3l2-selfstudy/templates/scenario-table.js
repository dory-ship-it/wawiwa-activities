// EAI M3 L2: the scenario table, the learner's own object along the lesson (Noy, 22 Dec 2026: the same sequence, learn and
// then write that part for your own system, but in the form the course's deck gives, slide 30's table, instead of the card
// of M2 L3 and M3 L1; LRN-OBJ). Three scenarios (rows) x six columns; the cells fill in along the lesson.
//   screen.mode  (none)     a writing step: the cells this step fills are lit and hold the fields, the earlier ones show what
//                           the learner wrote, the later ones are still empty. Your system stands over the table.
//                'file'     the whole table read back (G4), filed; then the Word file it became (its picture, a stamp), one
//                           download button and what is left to do at home (Noy, 22 Dec 2026: one screen, not two).
//   screen.say   (C3, D4; Noy, 24 Dec 2026, idea 6) the attempt is first written where it would really be written: a chat
//                ('chat') or a file the system reads ('file'). Then it flies into its cell (say.cell) of the same table, and the
//                risk type is chosen there. The cell stays open for changes; the stored value is the same as before.
//   screen.fill  [{ row, kind: 'long' | 'text' | 'select', options, placeholder, maxLength, trackingId }]: row = a row id of
//                content.card.rows (its store key and label); a table cell's id is s<scenario><column>, others sit in the
//                system strip (over the table) or under it (screen.under: the ids shown there). screen.lines: how many lines an
//                earlier answer shows on this step (default 5).
// Words: content.table (columns, rows, system, labels) and the screen. The coach and the Word file read the same stores.
import { h, reducedMotion } from '../src/util.js?v=f6f5e152';
import { icon } from '../src/icons.js?v=f6f5e152';
import { frame } from '../src/templates/stage.js?v=f6f5e152';
import { downloadCard } from './m3l2.js?v=f6f5e152';

export const scenarioTable = {
  scene: () => 'focus',
  ground: () => ({ kind: 'darkblur' }),
  // the column names and the learner's own fields are the work itself (answer options), as a sort's cards
  words: (screen, { opt }) => [screen.context, screen.lead, screen.note, 
    ...opt([...(screen.say ? [screen.say.device, screen.say.hello, screen.say.button, screen.say.row, screen.say.lands, screen.say.next].filter(Boolean) : []), ...(screen.home ? [screen.home.title, ...screen.home.steps] : []), ...(screen.fill || []).map((f) => f.placeholder)])].filter(Boolean),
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
        ? h('select', attrs, h('option', { value: '' }, f.placeholder), f.options.map((o) => h('option', { value: o.value || o }, o.label || o)))
        : f.kind === 'long' ? h('textarea', { ...attrs, rows: '3', maxlength: String(f.maxLength), placeholder: f.placeholder })
          : h('input', { ...attrs, type: 'text', maxlength: String(f.maxLength), placeholder: f.placeholder, autocomplete: 'off' });
      input.value = val(id);
      // the open list says what each risk code means; closed, the cell shows the code alone (the meaning would be cut)
      if (f.kind === 'select' && f.options.some((o) => o.label)) {
        const say = (full) => f.options.forEach((o, i) => { input.options[i + 1].text = full ? o.label : o.value; });
        ['pointerdown', 'focus', 'keydown'].forEach((e) => input.addEventListener(e, () => say(true)));
        ['change', 'blur'].forEach((e) => input.addEventListener(e, () => say(false)));
        say(!input.value);
      }
      input.addEventListener('blur', () => { input.scrollTop = 0; }); // (a long answer reads from its first line)
      controls.push({ id, f, input });
      return input;
    }

    /* the learner's system, over the table (its fields on the first steps, one line each later) */
    const sys = (id, open) => (fill[id]
      ? h('label', { class: 'm-st-sys', dataset: { on: 'true' } }, h('b', {}, h('span', {}, R[id].label), icon('check-circle', { size: 18 })), field(id, R[id].label))
      : h('p', { class: 'm-st-sys', dataset: { empty: String(!val(id)) }, title: val(id) || null }, h('b', {}, R[id].label), h('span', {}, val(id) || T.notYet)));
    const strip = !S.system?.length ? null : h('div', { class: 'm-st-strip', dataset: { n: String(S.system.length) } }, S.system.map((id) => sys(id)));

    /* the table */
    const cell = (i, c) => {
      const id = `s${i + 1}${c.id}`, label = `${T.rows[i]}, ${c.label}`;
      if (fill[id]) return h('td', { dataset: { col: c.id, on: 'true' } }, field(id, label));
      const v = val(id);
      return h('td', { dataset: { col: c.id, filled: String(!!v) } }, v ? h('span', { class: 'm-st-txt', title: v }, v) : h('span', { class: 'w-sr-only' }, T.notYet));
    };
    // an empty part says in which chapter it is filled (Noy, 24 Dec 2026: an empty table looked as if nothing was saved);
    // neighbours of the same chapter are one cell
    const chapters = ctx.content.chapters.map((c) => c.id), here = chapters.indexOf(S.chapter);
    const chapterOf = (id) => { const s = ctx.content.screens.find((x) => x.template === 'scenarioTable' && (x.fill || []).some((f) => f.row === id)); return s ? chapters.indexOf(s.chapter) : -1; };
    const cells = (i) => {
      const out = [];
      T.columns.forEach((c) => {
        const id = `s${i + 1}${c.id}`, at = chapterOf(id);
        if (file || fill[id] || val(id) || at < here) { out.push(cell(i, c)); return; }
        const last = out[out.length - 1];
        if (last?.dataset.when === String(at)) { last.colSpan += 1; return; }
        out.push(h('td', { dataset: { col: c.id, filled: 'false', when: String(at) } }, h('span', { class: 'm-st-when' }, T.when.replace('{n}', String(at + 1)))));
      });
      return out;
    };
    const rows = T.rows.map((name, i) => {
      const on = T.columns.some((c) => fill[`s${i + 1}${c.id}`]);
      const th = h('th', { scope: 'row' }, h('b', { 'aria-hidden': 'true' }, String(i + 1)), h('span', {}, name));
      return h('tr', { dataset: { row: String(i + 1), on: String(on) } }, th, cells(i));
    });
    const table = h('table', { class: 'm-st-table' }, h('caption', { class: 'w-sr-only' }, T.title),
      h('colgroup', {}, h('col', { class: 'm-st-c-row' }), T.columns.map((c) => h('col', { class: 'm-st-c-' + c.id }))),
      h('thead', {}, h('tr', {}, h('td', { class: 'm-st-corner' }, ''), T.columns.map((c) => h('th', { scope: 'col' }, c.label)))),
      h('tbody', {}, rows));
    const sheet = h('div', { class: 'm-st-sheet' }, strip, table);

    /* under the table: the two "write it down" lines of chapter 4 (level, approval) */
    const under = (S.under || []).length ? h('div', { class: 'm-st-strip', dataset: { n: String(S.under.length), under: 'true' } }, S.under.map((id) => sys(id))) : null;
    const status = h('p', { class: 'm-st-status', 'aria-live': 'polite' });
    const foot = h('div', { class: 'm-st-foot' }, h('p', { class: 'm-st-note' }, S.note || ''), status);
    const root = h('div', { class: 'm-st', dataset: { mode: S.mode || 'write', say: String(!!S.say), still: String(still) } }, sheet, under, foot);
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
      ctx.ghost({ type: 'file', steps: () => [{ el: go, tap: () => {}, hold: 900 }], restore: () => {} });
      go.addEventListener('click', () => { ctx.flags.set('filed', 1); filed(!still); ctx.need(S.needGet); get.focus({ preventScroll: true }); });
      return {};
    }

    /* a writing step */
    const save = h('button', { class: 'm-st-main', type: 'button', dataset: { action: 'save' } }, icon('lock', { size: 17 }), h('span', {}, B[S.save] || B.save));
    foot.append(save);
    const full = () => controls.every((c) => c.input.value.trim());
    const lead = () => root.closest('.w-main')?.querySelector('.w-head-action');
    const Y = !ctx.revisit && S.say && !val(S.say.cell) ? S.say : null;
    if (S.say && !Y && S.lead && lead()) lead().textContent = S.say.then;
    if (Y) sayFirst(Y);
    function sayFirst(y) {
      const c = controls.find((x) => x.id === y.cell);
      const box = h('textarea', { class: 'm-sy-in', rows: '3', maxlength: String(c.f.maxLength), placeholder: y.placeholder, 'aria-label': y.label });
      const go = h('button', { class: 'm-sy-go', type: 'button', disabled: true, dataset: { action: 'sayIt' } }, icon('lock', { size: 17 }), h('span', {}, y.button));
      const write = h('div', { class: 'm-sy-write' }, box, go);
      const grey = (list) => list.map((w) => h('i', { class: 'm-pg-grey', 'aria-hidden': 'true', dataset: { w: String(w) } }));
      const talk = y.kind === 'chat' ? h('div', { class: 'm-sy-talk' }, h('p', { class: 'm-ch-bub', dataset: { who: 'ai' } }, y.hello)) : h('div', { class: 'm-sy-page' }, grey([96, 70, 96, 58, 96, 70]));
      const dev = h('section', { class: 'm-sy-dev', dataset: { kind: y.kind }, 'aria-label': y.device }, h('p', { class: 'm-sy-who' }, icon(y.kind === 'chat' ? 'speech' : 'file-text', { size: 20 }), h('span', {}, y.device)), talk, write);
      const say = h('div', { class: 'm-sy' }, h('section', { class: 'm-sy-row' }, h('h2', {}, y.row), h('dl', {}, h('div', { dataset: { on: 'true' } }, h('dt', {}, T.columns[0].label), h('dd', {}, y.lands)), h('div', {}, h('dt', {}, T.columns[1].label), h('dd', {}, y.next)))), dev);
      root.dataset.phase = 'say';
      root.prepend(say);
      box.addEventListener('input', () => { go.disabled = !box.value.trim(); });
      box.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); if (!go.disabled) go.click(); } });
      go.addEventListener('click', () => {
        const v = box.value.trim();
        if (!v || say.dataset.sent) return;
        say.dataset.sent = 'true';
        const said = h('p', { class: 'm-ch-bub m-sy-said', dataset: { who: 'me', hot: 'true' } }, v);
        (y.kind === 'chat' ? talk : write).append(said);
        box.value = ''; box.disabled = true; go.disabled = true;
        if (y.kind === 'file') { box.hidden = true; go.hidden = true; }
        ctx.store.set(R[c.id].store, v);
        c.input.value = v;
        setTimeout(() => { if (root.isConnected) land(said, v); }, still ? 0 : 900);
      });
      function land(said, v) {
        const from = said.getBoundingClientRect();
        delete root.dataset.phase;
        say.remove();
        paint();
        if (lead()) lead().textContent = y.then;
        ctx.need(S.need);
        const to = c.input.getBoundingClientRect(), base = root.getBoundingClientRect(), k = base.width / root.offsetWidth || 1;
        if (!still && root.animate) { // the sentence itself moves from the chat (or the file) into its cell
          const fly = h('p', { class: 'm-sy-fly', 'aria-hidden': 'true' }, v);
          fly.style.cssText = `left:${(to.left - base.left) / k}px;top:${(to.top - base.top) / k}px;width:${to.width / k}px`;
          root.append(fly);
          fly.animate([{ transform: `translate(${(from.left - to.left) / k}px, ${(from.top - to.top) / k}px) scale(1.25)` }, { transform: 'none' }], { duration: 850, easing: 'cubic-bezier(.3, 0, .15, 1)' }).finished.catch(() => {}).then(() => fly.remove());
        }
        (controls.find((x) => x.f.kind === 'select') || c).input.focus({ preventScroll: true });
      }
      ctx.need(y.need);
      ctx.ghost({ type: 'say-' + y.kind, steps: () => [{ el: box, tap: () => {}, hold: 900 }, { el: go, tap: () => {}, hold: 700 }], restore: () => {} });
    }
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
    if (Y) return {};
    if (ctx.revisit) { root.dataset.saved = 'true'; ctx.complete(); ctx.unlockNext({ focus: false }); } else {
      ctx.need(S.need);
      // the hand points at the first field to fill (the first table only: later ones are the same work)
      const first = controls.find((c) => !c.input.value.trim());
      if (first) ctx.ghost({ type: 'table', steps: () => [{ el: first.input, tap: () => {}, hold: 900 }], restore: () => {} });
    }
    return {};
  },
};
