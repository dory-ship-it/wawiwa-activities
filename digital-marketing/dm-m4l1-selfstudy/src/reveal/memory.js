// The "memory" mechanic of revealGame (kit 0.3.7; DM M4 L1 B0, five pairs of words; sketch approved by Noy, 13 Dec 2026:
// dm-m4l1-selfstudy/planning/sketches, frames mp1 to mp3). The first DOM mechanic: it owns the whole screen (mount), not a
// canvas. revealGame.js hands it the screen when the mechanic has mount(ctx, base).
//
// The screen: the frame's head (context tag, h1, the lead line, "Show me how"), then one panel: "Pairs found", the dots and
// "2 of 5", and the cards face down in rows of five (two cards per item: item.faces [a, b]). The learner turns two cards:
//   a pair   both stay up as found (dimmed, a check), and the item's card opens (a dialog: number, name, the test, the two
//            words side by side, one media piece, the beginner's mistake). A found card reopens its dialog (INT-18).
//   a miss   both faces show with a coral edge and the note "Not a pair. They turn back. Remember where they are.", then
//            they turn back after about a second. No cost, no score.
// After the last pair the dialog's foot offers the summary: the screen's h1 becomes summary.heading and the panel shows
// one column per item (the test on top, tinted; the words; the line) and the keyLine. "Back to the cards" returns.
// Next opens when every pair is found. Keyboard: every card is a button (arrows move, Enter turns); Escape closes the
// dialog. Reduced motion: no flip, the face just shows. The order is shuffled once and kept in the flags ('o'), the found
// ids too ('v', as every reveal game), so a resume shows the same table.
// Content: items [{ id, n, name, faces: [a, b], test, pair: [{ kicker, word, output, example }, x2], media, mistake,
// words, line }], summary { heading, title, top, head, text } (item keys; defaults test, words, line), keyLine, lead,
// context. An item without `pair` shows the reveal game's usual part tiles (screen.parts) in the dialog.
// Strings: ui.revealGame.memory (src/ui-defaults.json), under screen.labels. Look: base.css, the w-mp- block.
import { h, fmt, nextId, reducedMotion } from '../util.js?v=2bcbc8e6';
import { icon, glyph } from '../icons.js?v=2bcbc8e6';
import { frame, arrowNav } from '../templates/stage.js?v=2bcbc8e6';
import { renderMedia } from '../media.js?v=2bcbc8e6';

const fill = (el, kids) => { el.append(...kids); return el; };
const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

export const memory = {
  dom: true,
  mount(ctx, { ui, list, parts }) {
    const { screen, zones } = ctx;
    const reduce = reducedMotion();
    const found = new Set(ctx.revisit ? list.map((d) => d.id) : ctx.flags.get('v') || []);
    const byId = Object.fromEntries(list.map((d) => [d.id, d]));

    // the order of the cards: kept in the flags, so a resume shows the same table (a new or changed item list shuffles anew)
    const tokens = list.flatMap((d) => [d.id + ':0', d.id + ':1']);
    let order = ctx.flags.get('o');
    if (!Array.isArray(order) || order.length !== tokens.length || !tokens.every((t) => order.includes(t))) {
      order = shuffle(tokens);
      if (!ctx.revisit) ctx.flags.set('o', order);
    }

    /* ---- the cards ---- */
    let first = null, busy = false, timer = 0;
    const cards = order.map((tok, i) => {
      const [id, side] = tok.split(':');
      const it = byId[id];
      const word = (it.faces || [it.name, it.name])[Number(side)];
      const face = h('span', { class: 'w-mp-face' }, h('b', {}, word));
      const back = h('span', { class: 'w-mp-back', 'aria-hidden': 'true' }, h('i'));
      const tick = h('span', { class: 'w-mp-tick', 'aria-hidden': 'true' }, glyph('g-check-b', { size: 13 }));
      const btn = h('button', { class: 'w-mp-card', type: 'button', dataset: { item: id, side, state: 'back' } }, h('span', { class: 'w-mp-flip' }, back, face), tick);
      const c = { i, it, word, btn, state: 'back' };
      c.paint = (state) => {
        c.state = state;
        btn.dataset.state = state;
        btn.setAttribute('aria-label', state === 'back' ? fmt(ui.cardBack, { i: i + 1 }) : state === 'found' ? fmt(ui.cardFound, { word }) : word);
      };
      c.paint(found.has(id) ? 'found' : 'back');
      btn.addEventListener('click', () => turn(c));
      return c;
    });
    const grid = h('div', { class: 'w-mp-grid', role: 'group', 'aria-labelledby': 'w-instruction', dataset: { interaction: '' } }, cards.map((c) => c.btn));
    grid.style.setProperty('--mp-cols', String(Math.min(5, Math.ceil(cards.length / 2))));
    arrowNav(grid, { selector: '.w-mp-card', cols: Math.min(5, Math.ceil(cards.length / 2)) });

    const dots = list.map(() => h('i'));
    const count = h('span', { class: 'w-mp-count' });
    const sumBtn = h('button', { class: 'w-mp-sumbtn', type: 'button', hidden: true, dataset: { action: 'revealSummary' } }, icon('file-text', { size: 16 }), h('span', {}, ui.seeAll));
    const note = h('p', { class: 'w-mp-note', 'aria-live': 'polite' });
    const top = h('div', { class: 'w-mp-top' }, h('span', { class: 'w-mp-label' }, ui.found),
      h('div', { class: 'w-mp-progress' }, sumBtn, h('span', { class: 'w-mp-dots', 'aria-hidden': 'true' }, dots), count));
    const board = h('div', { class: 'w-mp-board' }, top, grid, note);
    const sumView = h('div', { class: 'w-mp-sum', hidden: true });
    const panel = h('section', { class: 'w-mp-panel', dataset: { view: 'board' } }, board, sumView);

    /* ---- the dialog ---- */
    const titleId = nextId('w-mp-title');
    const card = h('div', { class: 'w-mp-dialog', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': titleId, tabindex: '-1' });
    const scrim = h('div', { class: 'w-mp-scrim', hidden: true }, card);

    // the ghost hand turns the first card face down and back (the demo never finds a pair)
    const g = !ctx.revisit ? ctx.ghost({ type: screen.ghost?.type || 'pairs',
      steps: () => { const c = cards.find((x) => x.state === 'back'); return c ? [{ el: c.btn, tap: () => show(c, true), hold: 1000 }] : []; },
      restore: () => cards.forEach((x) => { if (x.state === 'face' && x !== first) x.paint('back'); }) }) : null;

    const { head: headEl } = frame(ctx, 'memory-pairs', { kind: 'stage',
      head: { context: screen.context || screen.eyebrow || null, action: screen.lead || null, tools: g ? g.button : null },
      body: [panel], extra: [scrim] });
    void headEl;
    zones.setHintVisible?.(false);
    if (screen.hint) zones.setFeedback({ state: 'hint', text: screen.hint });

    const left = () => list.length - found.size;
    let seenSum = ctx.revisit || !!ctx.flags.get('s');
    const progress = () => {
      count.textContent = fmt(ui.count, { i: found.size, n: list.length });
      dots.forEach((d, i) => (d.dataset.on = String(i < found.size)));
      sumBtn.hidden = left() > 0;
      if (!left() && !ctx.revisit && !sumBtn.dataset.used) sumBtn.dataset.pulse = 'true'; // (INT-17: noticed until used)
      if (!left() && seenSum) { ctx.complete(); ctx.unlockNext({ focus: false }); } // (kit 0.3.8: after the summary was seen once)
      else if (!left()) ctx.need(fmt(ui.needSummary, { label: ui.seeAll }));
      else ctx.need(fmt(left() === 1 ? ctx.ui.footer.needLeft1 : ctx.ui.footer.needLeft, { n: left() }));
    };
    const show = (c) => { c.paint('face'); };

    function turn(c) {
      if (!scrim.hidden) return;
      if (c.state === 'found') { openCard(c.it, c.btn); return; }
      if (busy || c.state === 'face') return;
      note.textContent = '';
      show(c);
      if (!first) { first = c; return; }
      const a = first; first = null;
      if (a.it.id === c.it.id) {
        busy = true;
        found.add(c.it.id);
        if (!ctx.revisit) ctx.flags.set('v', [...found]);
        timer = setTimeout(() => {
          a.paint('found'); c.paint('found'); busy = false;
          note.textContent = fmt(ui.pair, { name: c.it.name });
          progress();
          openCard(c.it, c.btn);
        }, reduce ? 150 : 450);
        return;
      }
      // a miss: both faces with the coral edge and the note, then they turn back (no cost)
      busy = true;
      a.btn.dataset.miss = 'true'; c.btn.dataset.miss = 'true';
      note.textContent = ui.miss;
      timer = setTimeout(() => {
        [a, c].forEach((x) => { delete x.btn.dataset.miss; x.paint('back'); });
        busy = false;
      }, reduce ? 1400 : 1100);
    }

    let lastFocus = null;
    const close = () => {
      current?.stop?.(); current = null;
      scrim.hidden = true; delete zones.main.dataset.card;
      (lastFocus && document.contains(lastFocus) ? lastFocus : cards.find((x) => x.state === 'back')?.btn || cards[0].btn).focus({ preventScroll: true });
      lastFocus = null;
    };
    let current = null;
    function openCard(it, from) {
      lastFocus = from || document.activeElement;
      current?.stop?.();
      const m = it.media ? renderMedia(it.media, ui) : null; current = m;
      const x = h('button', { class: 'w-mp-x', type: 'button', 'aria-label': ui.close, title: ui.close, dataset: { action: 'revealBack' } }, icon('x', { size: 20 }));
      x.addEventListener('click', close);
      const col = (p) => h('div', { class: 'w-mp-col' }, p.kicker ? h('p', { class: 'w-mp-kicker' }, p.kicker) : null, h('h3', {}, p.word),
        p.output ? h('p', { class: 'w-mp-out' }, p.output) : null, p.example ? h('p', {}, p.example) : null);
      const shownParts = parts.filter((p) => it[p.key] != null && it[p.key] !== '');
      const middle = it.pair
        ? h('div', { class: 'w-mp-cols', dataset: { media: m ? 'yes' : 'none' } }, it.pair.map(col), m ? h('div', { class: 'w-mp-media' }, m) : null)
        : h('div', { class: 'w-mp-cols', dataset: { media: m ? 'yes' : 'none' } }, shownParts.map((p) => h('div', { class: 'w-mp-col' }, p.label ? h('p', { class: 'w-mp-kicker' }, p.label) : null, h('p', {}, [].concat(it[p.key]).join(', ')))), m ? h('div', { class: 'w-mp-media' }, m) : null);
      const all = !left();
      let foot = null;
      if (all) {
        const go = h('button', { class: 'w-btn w-mp-go', type: 'button', dataset: { action: 'revealDone' } }, h('span', {}, ui.seeAll), icon('arrow-right', { size: 18 }));
        go.addEventListener('click', () => { close(); openSummary(); });
        foot = h('div', { class: 'w-mp-foot' }, go);
      }
      card.replaceChildren(...[
        h('div', { class: 'w-mp-dtop' }, it.n ? h('span', { class: 'w-mp-n', 'aria-hidden': 'true' }, String(it.n)) : null, h('h2', { id: titleId }, it.name), x),
        it.test ? h('p', { class: 'w-mp-test' }, h('small', {}, ui.test), h('span', {}, it.test)) : null,
        middle,
        it.mistake ? h('p', { class: 'w-mp-mistake' }, h('b', {}, ui.mistake + ' '), it.mistake) : null,
        foot].filter(Boolean));
      scrim.hidden = false; zones.main.dataset.card = 'open';
      m?.start?.();
      (foot ? foot.firstChild : x).focus({ preventScroll: true });
    }

    /* ---- the summary: one column per item ---- */
    const sum = screen.summary || {};
    const keys = { top: sum.top || 'test', head: sum.head || 'words', text: sum.text || 'line' };
    const h1Text = zones.instruction.textContent;
    function openSummary() {
      sumBtn.dataset.used = 'true'; delete sumBtn.dataset.pulse;
      if (!seenSum) { seenSum = true; if (!ctx.revisit) ctx.flags.set('s', 1); progress(); }
      const back = h('button', { class: 'w-mp-backbtn', type: 'button', dataset: { action: 'revealCards' } }, icon('chevron-left', { size: 16 }), h('span', {}, ui.backToCards));
      back.addEventListener('click', closeSummary);
      // (the column count through the CSSOM: a style attribute is blocked by the lesson's CSP)
      const colsEl = h('div', { class: 'w-mp-sumcols' });
      colsEl.style.setProperty('--mp-n', String(list.length));
      sumView.replaceChildren(...[
        h('div', { class: 'w-mp-sumtop' }, sum.title ? h('h2', {}, sum.title) : h('span'), back),
        fill(colsEl, list.map((it) => h('div', { class: 'w-mp-sumc' },
          it[keys.top] ? h('p', { class: 'w-mp-sq' }, it[keys.top]) : null,
          h('p', { class: 'w-mp-sw' }, it[keys.head] || it.name),
          it[keys.text] ? h('p', { class: 'w-mp-sd' }, it[keys.text]) : null))),
        screen.keyLine ? h('p', { class: 'w-mp-keyline' }, screen.keyLine) : null].filter(Boolean));
      board.hidden = true; sumView.hidden = false; panel.dataset.view = 'summary';
      if (sum.heading) zones.instruction.textContent = sum.heading;
      zones.main.dataset.view = 'summary'; // (sketch mp3: no lead line under the summary's h1)
      if (g) g.button.hidden = true;
      back.focus({ preventScroll: true });
    }
    function closeSummary() {
      sumView.hidden = true; board.hidden = false; panel.dataset.view = 'board';
      zones.instruction.textContent = h1Text;
      delete zones.main.dataset.view;
      if (g) g.button.hidden = false;
      (cards[0]?.btn)?.focus({ preventScroll: true });
    }
    sumBtn.addEventListener('click', () => { sumBtn.dataset.used = 'true'; delete sumBtn.dataset.pulse; openSummary(); });
    // (the last card's "See all" goes to the summary too: the top button stops pulsing)
    card.addEventListener('click', (e) => { if (e.target.closest('[data-action="revealDone"]')) { sumBtn.dataset.used = 'true'; delete sumBtn.dataset.pulse; } });
    const onKey = (e) => { if (e.key === 'Escape' && !scrim.hidden) { e.preventDefault(); close(); } };
    document.addEventListener('keydown', onKey);

    progress();
    return { unmount() { clearTimeout(timer); current?.stop?.(); document.removeEventListener('keydown', onKey); delete zones.main.dataset.view; delete zones.main.dataset.card; } };
  },
};
