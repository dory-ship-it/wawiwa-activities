// Sort deck (S04, S09, S16), FX5 (Noy, 8 Nov 2026: "look at Rise's sorting"): on the Focus wash, no panel.
// Kit 0.3.0: in the one frame (stage.js frame, kind focus): the shared head, then the body region.
//   head     the instruction (h1) left; "Show me how" right (Check is in the dock)
//   deck     ONE card at a time, centred under the head, the cards still to come behind it, the count under it
//   card     the feedback card, centred between the deck and the piles (its own card, apart from the deck)
//   columns  the piles, on the body region's floor (24 px over the nav row); they light up while a card is picked up
// Drag and drop, click the card then a pile, or the keyboard (src/drag.js).
//
// Two checks (kit 0.2.0, Noy 29 Nov 2026: the default; scored or not). Nothing is judged while the cards go down:
// a placed card is plain (no mark, no tag) and can be picked up again and moved to another pile. Check stays locked
// until every card is placed ("Place every card to continue"). The first Check: the right cards stay (teal, their
// tag, locked), the wrong ones go back to the deck, WITHOUT showing where they belong ("Not quite. Try again." and
// the card's own hint, or ui.feedback.wrongBack; kit 0.2.3, Noy 30 Nov 2026: before, they turned red in their piles and had to be moved by
// hand); Check locks until they are placed again. The second Check: every card goes to its right pile
// Check sits at the bottom, centred under the piles, between Previous and Next (kit 0.2.3, Noy: "at the bottom, in
// the middle, under the categories").
// (a card moved by the lesson is dashed, its tag and "why" on click), and the feedback card says why. All right at
// the first Check: done, with the closing line.
// Tracking: one matching interaction, once, with the FINAL piles ("1.a,2.b,...": the piles at the deciding Check),
// correct only if every card was right then. No retry is sent.
//
// screen.mode "instant" (0.1.0's behaviour, kept for older lessons; tools/check.mjs warns): every drop judged at once,
// a wrong drop red for a moment and back to the deck with its line, a card wrong twice moved to its right pile;
// tracking: each card's FIRST pile, one retry with the final piles when any first drop was wrong.
import { h, fmt, reducedMotion } from '../util.js?v=4cb640cb';
import { glyph, icon } from '../icons.js?v=4cb640cb';
import { frame } from './stage.js?v=4cb640cb';
import { dragDrop } from '../drag.js?v=4cb640cb';
import { checkButton } from './decision.js?v=4cb640cb';

const keyOf = (c) => String(c.id ?? c.n);
const WRONG_MS = 750;

export const sortDeck = {
  mount(ctx) {
    const { screen, ui, zones } = ctx;
    const instant = screen.mode === 'instant';
    const cards = screen.cards;
    const byKey = Object.fromEntries(cards.map((c) => [keyOf(c), c]));
    const trackingId = screen.tracking[0].id;
    const first = {};   // instant: key -> the first pile
    const misses = {};  // instant: key -> wrong drops so far
    const done = new Set(); // instant: keys placed (right, or shown after two misses)
    const at = {};      // two checks: key -> the pile it is in now
    const fixed = new Set(); // two checks: keys judged right at the first Check (locked)
    let checks = 0;
    let queue = cards.map((_, k) => k), qi = 0, over = false;

    /* ---- piles ---- */
    const cols = screen.columns.map((c) => {
      const placed = h('ul', { class: 'w-drop-cards', 'aria-label': c.label });
      // FX8 (the board's S16): a column with an icon (content c.icon) shows it in a disc above its name;
      // c.kind "good" / "poor" tints it (the three good-fit kinds teal, Poor fit grey)
      const el = h('div', { class: 'w-drop', dataset: { column: c.id, ...(c.kind ? { kind: c.kind } : {}) } },
        c.icon ? h('span', { class: 'w-drop-icon', 'aria-hidden': 'true' }, icon(c.icon, { size: 20.48 })) : null,
        h('b', { class: 'w-drop-title' }, c.label), c.sub ? h('span', { class: 'w-drop-sub' }, c.sub) : null, placed);
      return { id: c.id, el, name: c.label, placed };
    });
    const colRow = h('div', { class: 'w-drops', dataset: { count: String(cols.length) } }, cols.map((x) => x.el));
    colRow.style.gridTemplateColumns = screen.columns.map((c) => `minmax(0, ${c.width || 1}fr)`).join(' ');

    /* ---- deck ---- */
    const text = h('span', { class: 'w-deck-text' });
    const helpId = 'w-deck-help';
    const card = h('button', { class: 'w-deck-card', type: 'button', 'aria-pressed': 'false', 'aria-describedby': helpId, dataset: { action: 'card' } },
      glyph('g-grip', { size: 12.8, className: 'w-grip' }), text);
    const under = [h('i', { class: 'w-deck-under w-deck-under-2' }), h('i', { class: 'w-deck-under w-deck-under-1' })];
    const stack = h('div', { class: 'w-deck-stack' }, under, card);
    const counter = h('p', { class: 'w-deck-count', 'aria-hidden': 'true' });
    const live = h('span', { class: 'w-sr-only', 'aria-live': 'polite' });
    const help = h('span', { class: 'w-sr-only', id: helpId }, fmt(ui.drag.help, { n: cols.length }));
    // kit 0.2.2: the help line and the live region sit beside the deck, not in it: once every card is down the empty
    // deck is hidden (base.css), and a placed card that moves still uses both
    const deck = h('div', { class: 'w-sdeck', dataset: { interaction: '' } }, stack, counter);
    // (0.1.0's screen.feedbackBottom, the card between Previous and Next, is gone in 0.2.0: the feedback card sits
    // under the deck, over the piles, on every sort; check.mjs warns on the old option)
    const float = h('div', { class: 'w-float w-float-under' }, zones.band);

    const cur = () => cards[queue[qi]];
    const dd = dragDrop({ ui, live, targets: cols, nameOf: (el) => (el === card ? cur()?.text : byKey[el.dataset.card]?.text), onDrop: (el, col) => (instant ? dropOn(col) : drop2(el, col)) });
    dd.add(card);

    // the hand (on the first sort of the lesson; "Show me how" elsewhere): it grabs the card and drags it down
    // toward the piles, stopping above them (it places nothing and points at no pile)
    const g = !ctx.revisit ? ctx.ghost({ type: screen.ghost?.type || 'drag',
      steps: () => {
        if (stack.dataset.done === 'true') return [];
        const k = zones.main.getBoundingClientRect().height / zones.main.offsetHeight || 1;
        const r = card.getBoundingClientRect(), top = colRow.getBoundingClientRect().top;
        const grab = { x: r.left + 0.854 * r.width, y: r.top + 0.682 * r.height };
        return [{ point: () => grab, carry: card, hold: 120 }, { point: () => ({ x: grab.x, y: grab.y + (top - 8 * k - r.bottom) }), hold: 700 }];
      } }) : null;

    // two checks: the Check button at the bottom, centred under the piles, in the footer's row (locked until every
    // card is placed; kit 0.2.3: it was beside "Show me how")
    const check = !instant && !ctx.revisit ? checkButton(ui, ui.buttons.check, () => doCheck(), ui.checkWhy.place) : null;
    const checkRow = check ? h('div', { class: 'w-check-dock' }, check) : null;

    // kit 0.3.0: the one frame (stage.js frame). The head: the h1, DM S07's explain line under it (screen.band, the action
    // line), "Show me how" in its right slot. The body region: the deck under the head, the feedback card between, the
    // piles on the region's floor, 24 px over the nav row: after a Check they grow upward, never into the nav row.
    frame(ctx, 'sort-deck', { kind: 'stage', work: 'ground',
      head: { context: screen.context || null, action: screen.band || null, tools: g ? g.button : null },
      // kit 0.3.18 (Noy, DM M4 L1, 20 Dec 2026: "the feedback under the categories, not above them; for all our sort screens"):
      // the deck, the piles, then the feedback card under them
      body: [deck, colRow, float],
      extra: [checkRow, help, live],
    });
    // (DM S07's explain line keeps its names: the DM profile's wider deck and the lesson's walk read them)
    if (screen.band) { zones.main.querySelector('.w-head')?.classList.add('d-task-head-band'); zones.main.querySelector('.w-head-action')?.classList.add('d-band-line'); }
    zones.setFeedback({ state: 'hint', text: screen.hint });

    /* ---- the deck keeps the height of its tallest card while sorting (the feedback card and piles stay still) ---- */
    // kit 0.3.4 (Noy: "the before is better than the after"): as in 0.2.10, the place under the deck is kept for the
    // tallest feedback card (stripMin), so the piles stay still when a Check fills it; once every card is down the deck
    // leaves the flow and the feedback card's place, then the piles, start right under the head, attached
    let deckMin = '', stripMin = '';
    function place() {
      const k = zones.main.getBoundingClientRect().height / zones.main.offsetHeight || 1;
      const now = text.textContent;
      deck.style.minHeight = '';
      if (stack.dataset.done === 'true') { relayout(); return; }
      let cardH = 0;
      for (const c of cards) { text.textContent = c.text; cardH = Math.max(cardH, card.getBoundingClientRect().height / k); }
      text.textContent = now;
      deckMin = (deck.getBoundingClientRect().height / k - card.getBoundingClientRect().height / k + cardH) + 'px';
      stripMin = tallestStrip(k);
      relayout();
    }
    // the tallest feedback card this screen can show (every card's lines and the "wrong ones went back" line), measured
    // on a hidden copy of the band (0.2.10's probe)
    function tallestStrip(k) {
      const probe = zones.band.cloneNode(true);
      probe.setAttribute('aria-hidden', 'true');
      probe.querySelectorAll('[aria-live]').forEach((el) => el.removeAttribute('aria-live'));
      probe.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
      Object.assign(probe.style, { position: 'absolute', left: '0', right: '0', top: '0', visibility: 'hidden' });
      probe.dataset.strip = 'on';
      probe.dataset.empty = 'false';
      float.append(probe);
      const verdict = probe.querySelector('.w-band-verdict'), line = probe.querySelector('.w-band-text');
      let hMax = 0;
      if (verdict && line) {
        const lines = [...cards.flatMap((c) => Object.values(c.feedback || {}).map((t) => [ui.feedback.revealedPlaces, t])), ...cards.filter((c) => c.hint).map((c) => [ui.feedback.tryAgain, c.hint]), [ui.feedback.tryAgain, ui.feedback.wrongBack], ['', ui.feedback.allPlaced]];
        for (const [head, t] of lines) {
          verdict.textContent = (head || '') + ' ';
          line.textContent = t || '';
          hMax = Math.max(hMax, probe.getBoundingClientRect().height / k);
        }
      }
      probe.remove();
      return hMax ? hMax + 'px' : '';
    }
    // the deck leaves the flow once every card is down (base.css), so the feedback card and the piles get its room
    function relayout() { fitColumns(); }
    // the feedback card grows after a Check (its line is set after the piles change): fit the piles again then
    let fitting = 0;
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => { cancelAnimationFrame(fitting); fitting = requestAnimationFrame(() => fitColumns()); }) : null;
    ro?.observe(float);
    ro?.observe(zones.band); // (kit 0.3.4: the kept place does not grow when the card fills it, the card itself does)
    place();
    if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(() => { if (!over || ctx.revisit) place(); });

    // a card in its pile: its text and, once judged right, its tag (why). state: 'pending' (placed, not judged: no
    // mark, no tag; two checks: a button that picks it up again), 'right' (teal border, check), 'shown' (moved there
    // by the lesson: dashed, check; a button that explains), 'wrong' (red, cross; two checks: it stays and can be
    // moved; instant: for a moment before the card goes back to the deck)
    const chips = {};
    function chip(c, state) {
      const tag = (state === 'right' || state === 'shown') && c.tag ? h('span', { class: 'w-placed-tag' }, c.tag) : null;
      const label = h('span', { class: 'w-placed-body' }, h('span', { class: 'w-placed-text' }, c.text), tag);
      const disc = h('span', { class: 'w-placed-disc', 'aria-hidden': 'true' },
        state === 'pending' ? glyph('g-grip', { size: 12.8 }) : glyph(state === 'wrong' ? 'g-cross' : 'g-check-b', { size: state === 'wrong' ? 13 : 15.36 }));
      const sr = h('span', { class: 'w-sr-only' }, state === 'pending' ? '' : state === 'wrong' ? ' ' + ui.feedback.wrongPrefix : ' ' + ui.feedback.correctPrefix);
      let body = [disc, label, sr];
      if (state === 'shown') body = h('button', { class: 'w-placed-explain', type: 'button', dataset: { action: 'explain' }, onclick: () => zones.setFeedback({ state: 'neutral', verdict: ui.feedback.revealedPlaces, text: c.feedback.correct }) }, disc, label, sr);
      else if (!instant && !over && (state === 'pending' || state === 'wrong')) {
        // (two checks) the placed card is a card again: drag it, or click it then another pile, or keys 1 to n
        const mv = h('button', { class: 'w-placed-move', type: 'button', 'aria-pressed': 'false', 'aria-describedby': helpId, dataset: { action: 'move', card: keyOf(c) } }, disc, label, sr);
        mv.addEventListener('click', (e) => e.stopPropagation()); // (its pile must not take the click as a drop)
        dd.add(mv);
        body = mv;
      }
      return h('li', { class: 'w-placed', dataset: { state, card: keyOf(c) } }, body);
    }
    function put(c, colId, state) {
      const key = keyOf(c);
      chips[key]?.remove();
      chips[key] = chip(c, state);
      cols.find((x) => x.id === colId).placed.append(chips[key]);
      fitColumns();
      return chips[key];
    }
    // kit 0.3.0: the body region ends 24 px over the nav row; when the deck, the feedback card and the piles together
    // are taller than it, the piles go dense (one line a card), then tight (no tags) until the deck is empty again
    function fitColumns() {
      const r = colRow.parentElement;
      if (!r) return;
      const over = () => r.scrollHeight > r.clientHeight + 1 || colRow.offsetTop + colRow.offsetHeight > r.clientHeight + 1;
      cols.forEach((x) => { delete x.el.dataset.dense; delete x.el.dataset.tight; delete x.el.dataset.packed; delete x.el.dataset.bare; delete x.el.dataset.clip; });
      deck.style.minHeight = deckMin;
      // (kit 0.3.4) the feedback card's kept place, also once the deck is empty (as 0.2.10: the piles do not move when
      // the last card goes down, nor when the Check fills the place)
      float.style.minHeight = stripMin;
      // too tall: first the feedback card's place shrinks to the card it shows now (a word cut off in a pile is worse
      // than the piles moving up a little after a Check), then the piles go dense
      if (over()) float.style.minHeight = '';
      if (over()) cols.forEach((x) => { x.el.dataset.dense = 'true'; });
      // (kit 0.2.3) still too tall (the deck filled again after the first Check, the piles with their right cards):
      // the cards drop their tags until the deck is empty again
      if (over()) cols.forEach((x) => { x.el.dataset.tight = 'true'; });
      // (kit 0.3.0) still too tall: the deck gives back the room it keeps for its tallest card
      if (over()) deck.style.minHeight = '';
      // kit 0.3.12 (DM M4 L1 A2: ten cards, five in one pile, ran 36 to 68 px into the nav row): still too tall, the piles'
      // heads get compact (base.css) so every card keeps its line
      if (over()) cols.forEach((x) => { x.el.dataset.packed = 'true'; });
      // kit 0.3.36 (DM M6 L2): the example line under a pile's name stays, smaller; it goes only when nothing else is left to give
      if (over()) cols.forEach((x) => { x.el.dataset.bare = 'true'; });
      // kit 0.3.43: a card's text is cut to one line only when nothing else is left (it was the first thing to go)
      if (over()) cols.forEach((x) => { x.el.dataset.clip = 'true'; });
    }

    function show() {
      const left = instant ? cards.length - done.size : cards.length - Object.keys(at).length;
      if (!over) ctx.need(left > 0 ? fmt(left === 1 ? ui.footer.needCards1 : ui.footer.needCards, { n: left }) : '');
      if (qi >= queue.length) { const was = stack.dataset.done; stack.dataset.done = 'true'; card.inert = true; counter.textContent = ''; if (was !== 'true') relayout(); return; }
      // (kit 0.2.3) the deck filled again after the first Check: the feedback card and the piles go back under it
      const wasDone = stack.dataset.done === 'true';
      stack.dataset.done = 'false';
      if (wasDone) relayout();
      card.inert = false;
      const c = cur();
      // (two checks: after the first Check the deck holds only the cards that went back, "1 of 2")
      const i = (instant ? done.size : qi) + 1, n = instant ? cards.length : queue.length;
      text.textContent = c.text;
      counter.textContent = fmt(ui.progress.deck, { i, n });
      card.setAttribute('aria-label', fmt(ui.progress.card, { i, n }) + ': ' + c.text);
      const behind = queue.length - qi - 1;
      under.forEach((u, k) => { u.hidden = behind < 2 - k; });
    }

    /* ---- two checks (the default) ---- */
    // kit 0.3.36 (EAI M3 L2 E4, 27 Dec 2026: "I tried again with no clue"): after the first Check the strip says why the card on
    // top came back, changing with the card: its own "hint". Never feedback.wrong: in most lessons that line names the right
    // pile, and it waits for the last Check. A card with no hint keeps the old line (ui.feedback.wrongBack)
    const sayHint = () => zones.setFeedback({ state: 'wrong', verdict: ui.feedback.tryAgain, text: (qi < queue.length && cur().hint) || ui.feedback.wrongBack });
    const allPlaced = () => cards.every((c) => keyOf(c) in at);
    function sync() {
      if (!check) return;
      check.disabled = over || !allPlaced();
    }
    function drop2(el, colId) {
      if (over) return 'returned';
      let c;
      if (el === card) { c = cur(); if (!c) return 'returned'; qi += 1; }
      else {
        c = byKey[el.dataset.card];
        if (!c || fixed.has(keyOf(c)) || at[keyOf(c)] === colId) return 'returned';
      }
      at[keyOf(c)] = colId;
      put(c, colId, 'pending');
      show();
      if (checks === 1 && cards.some((x) => x.hint)) sayHint();
      sync();
      if (qi < queue.length) card.focus({ preventScroll: true });
      else if (check && !check.disabled) check.focus({ preventScroll: true });
      else chips[keyOf(c)].querySelector('button')?.focus({ preventScroll: true });
      return 'placed';
    }
    function doCheck() {
      if (over || !allPlaced()) return;
      checks += 1;
      const wrong = cards.filter((c) => at[keyOf(c)] !== c.column);
      cards.filter((c) => !wrong.includes(c)).forEach((c) => { fixed.add(keyOf(c)); put(c, c.column, 'right'); });
      if (wrong.length && checks < 2) {
        // the first Check (kit 0.2.3): the wrong cards leave their piles and go back to the deck, in their order;
        // nothing says where they belong. Check locks until they are placed again.
        wrong.forEach((c) => { chips[keyOf(c)]?.remove(); delete chips[keyOf(c)]; delete at[keyOf(c)]; });
        queue = wrong.map((c) => cards.indexOf(c));
        qi = 0;
        show();
        fitColumns();
        sync();
        sayHint();
        ctx.secondTry?.();
        card.focus({ preventScroll: true });
        return;
      }
      // the deciding Check: the learner's piles are the answer; then every card shows its right pile and why
      const response = cards.map((x) => `${keyOf(x)}.${at[keyOf(x)]}`).join(',');
      over = true;
      wrong.forEach((c) => put(c, c.column, 'shown'));
      end(!wrong.length, response, wrong[0], true);
    }
    function end(clean, response, firstWrong, focus) {
      over = true;
      stack.dataset.done = 'true';
      card.inert = true;
      colRow.dataset.done = 'true';
      if (checkRow) checkRow.hidden = true;
      if (!ctx.revisit && response) ctx.answer({ trackingId, response, result: clean ? 'correct' : 'wrong' });
      zones.setFeedback(clean ? { state: 'correct', text: ui.feedback.allPlaced } : { state: 'neutral', verdict: ui.feedback.revealedPlaces, text: firstWrong?.feedback.correct || '' });
      ctx.complete();
      ctx.unlockNext({ focus });
    }

    /* ---- instant (0.1.0) ---- */
    function dropOn(colId) {
      if (over) return 'returned';
      const n = queue[qi], c = cards[n], k = keyOf(c);
      if (!(k in first)) first[k] = colId;
      qi += 1;
      if (colId === c.column) {
        done.add(k);
        put(c, colId, 'right');
        zones.setFeedback({ state: 'hint', text: screen.hint });
      } else if ((misses[k] = (misses[k] || 0) + 1) >= 2) {
        // the second miss: the card moves to its right pile, shown, and the card explains it
        done.add(k);
        put(c, c.column, 'shown');
        zones.setFeedback({ state: 'neutral', verdict: ui.feedback.revealedPlaces, text: c.feedback.correct });
      } else {
        // a miss: red in that pile for a moment, then back to the end of the deck; the card says why
        const el = put(c, colId, 'wrong');
        setTimeout(() => { if (chips[k] === el) { el.remove(); delete chips[k]; fitColumns(); } }, reducedMotion() ? 0 : WRONG_MS);
        queue.push(n);
        zones.setFeedback({ state: 'wrong', verdict: ui.feedback.oneMoreTry || ui.feedback.tryAgain, text: c.feedback[colId] || c.feedback.wrong });
      }
      show();
      if (done.size === cards.length) finishInstant(true);
      else card.focus({ preventScroll: true });
      return 'placed';
    }
    function finishInstant(focus) {
      over = true;
      stack.dataset.done = 'true';
      card.inert = true;
      colRow.dataset.done = 'true';
      const clean = cards.every((x) => first[keyOf(x)] === x.column);
      if (!ctx.revisit) {
        ctx.answer({ trackingId, response: cards.map((x) => `${keyOf(x)}.${first[keyOf(x)]}`).join(','), result: clean ? 'correct' : 'wrong' });
        if (!clean) ctx.answer({ trackingId, response: cards.map((x) => `${keyOf(x)}.${x.column}`).join(','), result: 'correct' });
      }
      zones.setFeedback(clean ? { state: 'correct', text: ui.feedback.allPlaced } : { state: 'neutral', verdict: ui.feedback.allPlacedNow, text: '' });
      ctx.complete();
      ctx.unlockNext({ focus });
    }

    show();
    sync();
    if (ctx.revisit) {
      over = true;
      // kit 0.3.33: the learner's own piles ("a.x,b.y"): a card they had wrong is dashed, with its why, as after the last Check
      const a = ctx.firstAnswer?.(trackingId);
      const sent = a?.result === 'wrong' ? Object.fromEntries(String(a.response || '').split(',').map((x) => x.split('.'))) : {};
      const missed = cards.filter((c) => sent[keyOf(c)] && sent[keyOf(c)] !== String(c.column));
      cards.forEach((c) => { done.add(keyOf(c)); put(c, c.column, missed.includes(c) ? 'shown' : 'right'); });
      qi = queue.length;
      show();
      stack.dataset.done = 'true';
      colRow.dataset.done = 'true';
      zones.setFeedback(missed.length ? { state: 'neutral', verdict: ui.feedback.revealedPlaces, text: missed[0].feedback.correct } : { state: 'correct', text: ui.feedback.allPlaced });
      ctx.unlockNext({ focus: false });
    }
    return { unmount() { over = true; ro?.disconnect(); cancelAnimationFrame(fitting); } };
  },
};
