// DM M5 L3's own screen type dragFix (F2; Noy's round 2, 22 Dec 2026: "another way for the fix interaction"). The clinic's three
// findings stand on its own search page; the learner drags each fix onto its problem (or clicks the fix, then the problem;
// the same with the keyboard). With all three placed, Check: the right ones repair the page in plain sight, a wrong one goes
// back for one more try, then the right fix is shown (two tries, as the kit's fields).
// Tracking: the same one matching interaction as before ("1.title,2.rank,3.markup"), sent once at the deciding Check.
// Content: cards [{ n, text, column, feedback { correct, wrong } }], columns [{ id, n, label }], finds { id: { kind (title |
// rank | code), before, after, note, noteAfter } }, strings { url, fixes, drop, placed, slot }, hint, needLabel. Look: lesson.css, m5-df.
import { h, fmt } from '../src/util.js?v=067b144d';
import { spot } from './hand.js?v=067b144d';
import { checkButton } from '../src/templates/decision.js?v=067b144d';

export const dragFix = {
  mount(ctx) {
    const { screen, ui, zones } = ctx;
    const L = screen.strings, max = 2, trackingId = screen.tracking[0].id;
    const placed = {}; // column id -> card n
    let held = null, tries = 0, done = false;
    const cardOf = (n) => screen.cards.find((c) => c.n === n);
    const order = [2, 0, 1].map((i) => screen.cards[i]).filter(Boolean); // (the fixes are not in the findings' order)

    const finds = screen.columns.map((col) => {
      const F = screen.finds[col.id];
      const big = h('span', { class: 'm5-df-big' }), note = h('span', { class: 'm5-df-note' }), slot = h('span', { class: 'm5-df-slot' });
      const el = h('button', { class: 'm5-df-find', type: 'button', dataset: { col: col.id, kind: F.kind, state: '' } }, big, h('span', { class: 'm5-df-label' }, h('b', {}, col.label), note), slot);
      el.addEventListener('click', () => { if (done || eat) return; if (held !== null) put(col.id, held); else if (placed[col.id]) { delete placed[col.id]; paint(); } });
      return { col, F, el, big, note, slot };
    });
    const tiles = order.map((c) => {
      const el = h('button', { class: 'm5-df-tile', type: 'button', 'aria-pressed': 'false', dataset: { n: String(c.n) } }, c.text);
      return { c, el };
    });
    const tray = h('section', { class: 'm5-df-tray' }, h('h2', {}, L.fixes), tiles.map((t) => t.el), h('div', { class: 'm5-df-fb' }, zones.band));
    const live = h('p', { class: 'w-sr-only', 'aria-live': 'polite' });
    const scene = h('div', { class: 'm5-df', dataset: { interaction: '' } },
      h('section', { class: 'm5-win' }, h('div', { class: 'm5-chrome', 'aria-hidden': 'true' }, h('span', { class: 'm5-dots' }, h('i'), h('i'), h('i')), h('span', { class: 'm5-url' }, L.url)), h('div', { class: 'm5-df-list' }, finds.map((f) => f.el))), tray, live);
    const check = checkButton(ui, ui.buttons.check, doCheck, ui.checkWhy?.fields || '');

    function put(col, n) {
      Object.keys(placed).forEach((k) => { if (placed[k] === n) delete placed[k]; });
      placed[col] = n; held = null; live.textContent = fmt(L.placed, { fix: cardOf(n).text }); paint();
    }
    function paint() {
      finds.forEach(({ col, F, el, big, note, slot }) => {
        const n = placed[col.id], ok = el.dataset.state === 'ok';
        big.textContent = ok ? F.after : F.before; note.textContent = ok ? F.noteAfter : F.note;
        slot.textContent = n ? cardOf(n).text : L.drop; slot.dataset.full = String(!!n);
        el.dataset.open = String(held !== null && !ok);
      });
      tiles.forEach(({ c, el }) => { const used = Object.values(placed).includes(c.n); el.hidden = done; el.dataset.used = String(used); el.setAttribute('aria-disabled', String(used)); el.setAttribute('aria-pressed', String(held === c.n)); });
      check.disabled = done || Object.keys(placed).length < screen.columns.length; check.hidden = done;
    }
    function finish(sent) { done = true; paint(); if (sent) ctx.complete(); ctx.unlockNext({ focus: !!sent }); }
    function doCheck() {
      if (done) return;
      tries += 1;
      const wrong = finds.filter((f) => cardOf(placed[f.col.id]).column !== f.col.id);
      const response = screen.cards.map((c) => `${c.n}.${Object.keys(placed).find((k) => placed[k] === c.n)}`).join(',');
      finds.forEach((f) => { if (!wrong.includes(f)) f.el.dataset.state = 'ok'; });
      if (!wrong.length || tries >= max) ctx.answer({ trackingId, response, result: wrong.length ? 'wrong' : 'correct' });
      if (!wrong.length) { zones.setFeedback({ state: 'correct', text: ui.feedback.allPlaced }); finish(true); return; }
      const first = screen.cards.find((c) => c.column === wrong[0].col.id);
      if (tries >= max) {
        wrong.forEach((f) => { placed[f.col.id] = screen.cards.find((c) => c.column === f.col.id).n; f.el.dataset.state = 'ok'; });
        zones.setFeedback({ state: 'wrong', verdict: ui.feedback.revealed, text: first.feedback.correct }); finish(true); return;
      }
      wrong.forEach((f) => { delete placed[f.col.id]; });
      zones.setFeedback({ state: 'wrong', verdict: ui.feedback.tryAgain, text: first.feedback.wrong }); paint(); ctx.secondTry();
    }

    // the tiles: a click holds one (the next click on a problem places it), or a drag
    let eat = false;
    tiles.forEach(({ c, el }) => {
      let d = null;
      const free = () => !done && el.dataset.used !== 'true';
      el.addEventListener('click', () => { if (eat || !free()) return; held = held === c.n ? null : c.n; paint(); if (held !== null) finds.find((f) => !placed[f.col.id])?.el.focus(); });
      el.addEventListener('pointerdown', (e) => { if (!free() || e.button !== 0) return; d = { x: e.clientX, y: e.clientY, k: el.getBoundingClientRect().width / el.offsetWidth || 1, moved: false }; el.setPointerCapture?.(e.pointerId); });
      const over = (e) => finds.find((f) => { const r = f.el.getBoundingClientRect(); return f.el.dataset.state !== 'ok' && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; });
      el.addEventListener('pointermove', (e) => {
        if (!d) return;
        const dx = e.clientX - d.x, dy = e.clientY - d.y;
        if (!d.moved && Math.hypot(dx, dy) < 6) return;
        if (!d.moved) { d.moved = true; held = c.n; paint(); el.dataset.drag = 'true'; }
        el.style.transform = `translate(${dx / d.k}px, ${dy / d.k}px) rotate(-2deg)`;
        const o = over(e); finds.forEach((f) => { f.el.dataset.over = String(f === o); });
      });
      const up = (e, cancel) => {
        if (!d) return;
        const m = d.moved; d = null; if (!m) return;
        eat = true; setTimeout(() => { eat = false; }, 0);
        const o = cancel ? null : over(e);
        el.style.transform = ''; delete el.dataset.drag; finds.forEach((f) => { f.el.dataset.over = 'false'; });
        held = null; if (o) put(o.col.id, c.n); else paint();
      };
      el.addEventListener('pointerup', (e) => up(e, false)); el.addEventListener('pointercancel', (e) => up(e, true));
    });

    const g = !ctx.revisit && !ctx.screen.ghost?.obvious ? ctx.ghost({ type: 'fix', steps: () => [spot(tiles[0].el, 0.3, 0.5, { hold: 500 }), spot(finds.find((f) => f.col.id !== tiles[0].c.column).slot, 0.85, 0.6, { slow: true })] }) : null;
    ctx.shell({ name: 'dragFix', kind: 'stage', head: { context: screen.context || null, action: screen.lead || null, tools: [g ? g.button : null] }, body: [scene], feedback: false, extra: h('div', { class: 'w-check-dock' }, check) });
    zones.setHintVisible?.(false);
    if (ctx.revisit) { screen.cards.forEach((c) => { placed[c.column] = c.n; }); finds.forEach((f) => { f.el.dataset.state = 'ok'; }); finish(false);
      // coming back after a wrong last Check ("1.title,2.rank,..."): the same feedback as then
      const a = ctx.firstAnswer?.(trackingId), sent = a?.result === 'wrong' ? String(a.response || '').split(',').map((x) => x.split('.')) : [];
      const own = finds.map((f) => screen.cards.find((c) => c.column === f.col.id)).find((c) => sent.some(([n, col]) => n === String(c.n) && col !== c.column));
      if (own) zones.setFeedback({ state: 'wrong', verdict: ui.feedback.revealed, text: own.feedback.correct }); }
    else { ctx.need(screen.needLabel || ui.footer.need?.default); paint(); }
    return { unmount() {} };
  },
  words(screen, { opt = (l) => l } = {}) { return [['all', [screen.context, screen.lead, ...screen.columns.map((c) => c.label), ...opt(screen.cards.map((c) => c.text))]]]; },
};
