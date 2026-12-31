// Flags template (NL3, built by analogy with S05b: no frame yet), on the Focus wash, no panel. The
// S05b board: a white figure card on the left, the flags in a tray on the right (smaller sort-deck
// cards: grip, flag, name), the off-panel strip under the tray. The flags are dragged onto drop
// targets in the card (src/drag.js: pointer, click, keyboard 1 to n + Enter). Variants:
//   map   (S12)  the full HR map: the eight fields in two columns, each field a drop target. Two
//                identical risk flags, each onto one of the fields that show the handoff risk (any
//                order). A right drop: the field turns solid teal with the flag and a check, that
//                field's line in the strip; a wrong drop: the flag returns, still picked up, with the
//                field's line. Both placed: the closing line, Next.
//   line  (S13)  the process line: five numbered steps joined by arrows, a "Drop here" slot above each.
//                A Start flag and an End flag, each with its own step; a wrong drop returns the flag,
//                still picked up, with that flag's line for that step (or its general line).
// Two checks (kit 0.2.0, Noy 29 Nov 2026: the default; scored or not): a click (or a drop) places the next flag
// as it is (plain, nothing judged); a click on a placed flag sends it back to the tray. Check (at the bottom, centred
// between Previous and Next; kit 0.2.3) stays locked until every flag is placed. The first Check: the right flags stay (locked), the wrong
// ones go back (kit 0.2.3, Noy 30 Nov 2026: before, they turned red where they were), without saying where they
// belong; Check locks until they are placed again. The
// second Check: every flag goes to a right place (dashed when the lesson moved it), and the feedback card says why.
// Tracking: one interaction with the FINAL places, no retry:
//   choice (map)     the fields, in number order ("4,7"), correct only if both were right
//   matching (line)  the flag's one-character code and its step ("s.1,e.5"), SCORM 1.2 matching
// screen.mode "instant" (0.1.0): every drop judged at once, a flag wrong twice moved to a right place; tracking
// each flag's FIRST drop, one retry with the final places.
import { h, fmt, reducedMotion } from '../util.js?v=42efdc9b';
import { glyph, icon } from '../icons.js?v=42efdc9b';
import { frame } from './stage.js?v=42efdc9b';
import { dragDrop } from '../drag.js?v=42efdc9b';
import { checkButton } from './decision.js?v=42efdc9b'; // (kit 0.2.0: Check is back, the two-check flow)

export const flags = {
  mount(ctx) {
    const { screen, ui, zones } = ctx;
    const map = screen.variant === 'map';
    const instant = screen.mode === 'instant';
    let checks = 0;
    const trackingId = screen.tracking[0].id;
    const type = screen.tracking[0].type;
    const first = {};

    /* ---- the figure card and its drop targets ---- */
    let card, targets;
    if (map) {
      const rows = screen.map.map((f) => {
        const el = h('div', { class: 'w-target w-map-field', dataset: { target: String(f.n) } },
          h('span', { class: 'w-step-n', 'aria-hidden': 'true' }, String(f.n)),
          h('div', { class: 'w-map-text' }, h('b', {}, f.title), h('span', {}, f.text)));
        return { id: String(f.n), el, chip: null, name: fmt(ui.drag.fieldName, { n: f.n, title: f.title }), f };
      });
      // two columns: Fields 1 to 4, then 5 to 8 (the reading order follows the numbers)
      const half = Math.ceil(rows.length / 2);
      card = h('div', { class: 'w-map-card' }, h('div', { class: 'w-map-col' }, rows.slice(0, half).map((r) => r.el)), h('div', { class: 'w-map-col' }, rows.slice(half).map((r) => r.el)));
      targets = rows;
    } else {
      // FX4 (Dor): no separate "Drop here" slots; the whole step (its flag place above the box, and the
      // box) is one large drop target. An empty, invisible placeholder keeps the flag's place.
      const steps = screen.line.map((s) => {
        const chip = h('span', { class: 'w-target-chip w-target-empty', 'aria-hidden': 'true' });
        const box = h('div', { class: 'w-line-step' }, h('span', { class: 'w-step-n', 'aria-hidden': 'true' }, String(s.n)), h('span', {}, s.text));
        // FX8 (the board's S13): the step's icon in a disc on the process line, between its flag place and its box
        const disc = s.icon ? h('span', { class: 'w-line-disc', 'aria-hidden': 'true' }, icon(s.icon, { size: 36 })) : null;
        const el = h('div', { class: 'w-target w-line-cell', dataset: { target: String(s.n) } }, h('div', { class: 'w-line-slot' }, chip), disc, box);
        return { id: String(s.n), el, chip, box, name: fmt(ui.drag.stepName, { n: s.n, text: s.text }) };
      });
      const row = [];
      steps.forEach((s, i) => row.push(i ? h('span', { class: 'w-line-arrow', 'aria-hidden': 'true' }, glyph('g-arrow', { size: 23.04 })) : null, s.el));
      card = h('div', { class: 'w-line-card' }, h('div', { class: 'w-line' }, row.filter(Boolean)));
      targets = steps;
    }
    card.setAttribute('role', 'group');
    card.setAttribute('aria-labelledby', 'w-instruction');
    // FX8 (Noy, 8 Nov 2026: "Risk flag: unclear what to do there"): no tray of flags to drag. A click on a
    // field or a step places the next flag there; each target is a button for the keyboard (Enter, Space).
    // S12 shows how many flags are placed ("1 of 2 flags"); S13's heading moves on to the end once the
    // start is marked (screen.instructionEnd). The flag cards stay, hidden, as the drag module's items.
    // the button's name says what is written on it (WCAG 2.5.3): its number, its words, and the flag once it is there
    const said = (e) => (e.nodeType === 3 ? e.textContent.trim() : [...e.childNodes].map(said).filter(Boolean).join(' '));
    targets.forEach((t) => {
      t.el.tabIndex = 0;
      t.el.setAttribute('role', 'button');
      t.el.setAttribute('aria-label', said(t.el));
      t.el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); t.el.click(); } });
    });

    /* ---- the flags ---- */
    const live = h('span', { class: 'w-sr-only', 'aria-live': 'polite' });
    const helpId = 'w-flags-help';
    const flagName = (f, i) => f.text || fmt(ui.drag.flagName, { item: screen.flagLabel, i: i + 1, n: screen.flags.length });
    const cards = screen.flags.map((f, i) => h('button', { class: 'w-label-card w-flag-card', type: 'button', 'aria-pressed': 'false', 'aria-describedby': helpId, 'aria-label': flagName(f, i), dataset: { flag: f.id } },
      glyph('g-grip', { size: 12.8, className: 'w-grip' }), glyph('start', { size: 25.6, className: 'w-flag-icon' }), h('span', {}, f.text || screen.flagLabel)));
    const byCard = new Map(cards.map((c, i) => [c, screen.flags[i]]));
    const tray = h('div', { class: 'w-label-tray w-flag-tray', role: 'group', 'aria-labelledby': 'w-instruction' }, cards);
    const dd = dragDrop({ ui, live, targets, nameOf: (c) => c.getAttribute('aria-label'), onDrop: (c, tid) => dropOn(c, tid), picked: ui.drag.pickedPlace });
    cards.forEach((c) => dd.add(c));

    // FX8: the ghost hand moves over the targets and taps none (it places nothing, points at no answer):
    // it rests on a target that is not a right one; "Show me how" replays it
    const notAnswer = targets.find((t) => (map ? !screen.map.find((x) => String(x.n) === t.id)?.correct : !screen.flags.some((f) => f.target === t.id))) || targets[0];
    const g = !ctx.revisit ? ctx.ghost({ type: screen.ghost?.type || 'flag',
      steps: () => {
        const r = notAnswer.el.getBoundingClientRect();
        return [{ point: () => ({ x: r.left + 0.55 * r.width, y: r.top + 0.6 * r.height }), hold: 900 }];
      } }) : null;

    // kit 0.3.1 (KIT-FIX-PLAN A7): no flag counter in the head (S12's discs and "x of n flags" are gone): the tray shows what
    // is left and the locked Check says "Place every flag first"
    const count = null;
    const paintCount = () => {
      if (!map && screen.instructionEnd) zones.instruction.textContent = at[screen.flags[0].id] && tgState(screen.flags[0]) !== 'wrong' ? screen.instructionEnd : screen.instruction;
    };

    // v2 (S13, the deck's slide 21): the idea as a pair of cards above the heading (screen.pair)
    const pair = screen.pair ? h('div', { class: 'w-pair' }, screen.pair.map((p) => h('p', { class: 'w-pair-card', dataset: { tone: p.tone || '' } }, h('b', {}, p.label), h('span', {}, p.text)))) : null;
    // v2 (Noy: "the feedback under it looks odd"): on the process line the feedback sits right under the
    // step that was clicked, its notch pointing at it (aim())
    const float = h('div', { class: 'w-float w-float-side' }, zones.band);
    const check = !instant && !ctx.revisit ? checkButton(ui, ui.buttons.check, () => doCheck(), ui.flags?.placeAll || ui.checkWhy.place) : null;
    // (kit 0.2.3) Check at the bottom, centred between Previous and Next, in both variants (it was in the head, or
    // beside the map's feedback)
    const checkRow = check ? h('div', { class: 'w-check-dock' }, check) : null;
    // kit 0.3.0: the one frame (stage.js frame): the shared head (context tag, h1, the lead as the action line; the count
    // and "Show me how" right), the pair (S13) and the board in the body region
    frame(ctx, 'flags', { kind: 'stage', work: 'ground',
      head: { context: screen.context || null, action: screen.lead || null, tools: [count, g ? g.button : null] },
      body: [pair, h('div', { class: 'w-board w-board-flags', dataset: { interaction: '', variant: screen.variant } },
        card,
        h('div', { class: 'w-flag-side' }, tray, map ? float : null),
        h('span', { class: 'w-sr-only', id: helpId }, fmt(ui.drag[screen.dragHelp], { n: targets.length })), live)],
      extra: [checkRow],
    });
    if (!map) card.append(float);
    const aim = (tid) => {
      if (map) return;
      const t = targets.find((x) => x.id === tid);
      if (!t) return;
      const w = float.offsetWidth || 480, W = card.offsetWidth;
      const x = t.el.offsetLeft + t.el.offsetWidth / 2;
      const left = Math.max(0, Math.min(W - w, x - w / 2));
      float.style.left = left + 'px';
      float.style.setProperty('--notch-x', (x - left) + 'px');
      float.dataset.aimed = 'true';
    };
    zones.setHintVisible(false); // as on S05b: the hint stays for screen readers
    zones.setFeedback({ state: 'hint', text: screen.hint });

    const isRight = (f, tid) => (map ? !!screen.map.find((x) => String(x.n) === tid)?.correct : f.target === tid);
    const lineFor = (f, tid) => (map ? screen.map.find((x) => String(x.n) === tid).feedback : f.feedback[tid] || f.feedback.other);
    // FX5 (Noy, 8 Nov 2026): every drop is judged at once, as the sort; no Check. A right drop: the
    // target turns solid teal with the flag and a check, and its line; a wrong one: red with a cross for
    // a moment, then the flag goes back to the tray, and the line says why. A flag dropped wrong twice
    // moves to a right place (dashed). A click on a field or a step places the next flag in the tray (no
    // need to pick it up first; dragging works as before).
    const at = {}, misses = {};
    let over = false;
    function place(f, t, state) {
      t.el.dataset.placed = state;
      // (two checks: a pending or red flag stays clickable, to send it back; right and shown ones are locked)
      t.el.inert = instant || state === 'right' || state === 'shown';
      const chip = h('span', { class: 'w-target-placed', dataset: { state } }, h('span', { class: 'w-placed-disc w-placed-disc-s' },
        state === 'pending' ? glyph('g-grip', { size: 11 }) : glyph(state === 'wrong' ? 'g-cross' : 'g-check-b', { size: 12.8 })), f.text || screen.flagLabel);
      if (t.chip) t.chip.replaceWith(chip); else t.el.append(chip);
      t.home = t.home || (t.chip && t.chip.classList.contains('w-target-chip') ? t.chip : null);
      t.chip = chip;
      // (kit 0.2.2) the button's name says which flag is there, and when it is red (the name hid both before)
      t.el.setAttribute('aria-label', said(t.el) + (state === 'wrong' ? '. ' + ui.feedback.wrongPrefix : ''));
      cards[screen.flags.indexOf(f)].hidden = true;
      at[f.id] = t.id;
      markActive();
    }
    function unplace(f) {
      const t = targets.find((x) => x.id === at[f.id]);
      delete t.el.dataset.placed;
      t.el.inert = false;
      if (t.home) { t.chip.replaceWith(t.home); t.chip = t.home; } else { t.chip.remove(); t.chip = null; }
      t.el.setAttribute('aria-label', said(t.el));
      cards[screen.flags.indexOf(f)].hidden = false;
      delete at[f.id];
      markActive();
    }
    const inTray = () => cards.filter((c) => !c.hidden);
    // the next flag a click places is marked in the tray, and the targets show they can take it
    function markActive() {
      const next = over ? null : inTray()[0];
      cards.forEach((c) => { c.dataset.active = String(c === next); });
      targets.forEach((x) => { x.el.dataset.ready = String(!!next && !x.el.inert); });
      paintCount();
    }
    let lastDrop = 0; // (the click that ends a drag's or a picked flag's drop must not place a second flag)
    targets.forEach((x) => x.el.addEventListener('click', () => {
      if (over || x.el.inert || dd.picked() || performance.now() - lastDrop < 120) return;
      // (two checks) a click on a placed flag sends it back to the tray
      // (kit 0.2.2: the flag tray is not shown, so focus stays on this place, now free, and the live line says the
      // flag was taken back; Enter on a place puts it down again)
      if (!instant && x.el.dataset.placed) { const f = screen.flags.find((y) => at[y.id] === x.id); if (f) { unplace(f); sync(); x.el.focus({ preventScroll: true }); dd.say(fmt(ui.drag.takenBack || '', { item: f.text || screen.flagLabel })); } return; }
      const next = inTray()[0];
      if (next) dropOn(next, x.id);
    }));
    // a free right place for a flag moved there after two misses (map: a key field nobody holds)
    const freeFor = (fl) => (map ? String(screen.map.find((x) => x.correct && !Object.values(at).includes(String(x.n))).n) : fl.target);
    /* ---- two checks (the default) ---- */
    function sync() {
      if (!check) return;
      check.disabled = over || inTray().length > 0;
    }
    function drop2(c, tid) {
      if (over) return 'returned';
      lastDrop = performance.now();
      const fl = byCard.get(c);
      const there = screen.flags.find((x) => x !== fl && at[x.id] === tid);
      if (there) unplace(there); // the flag that was there goes back to the tray
      place(fl, targets.find((x) => x.id === tid), 'pending');
      zones.setFeedback({ state: 'hint', text: screen.hint });
      sync();
      const next = inTray()[0];
      // (the flag tray is hidden: with flags still to place focus stays on this place, as before 0.2.2's red flags)
      if (!next && check) check.focus({ preventScroll: true });
      return 'placed';
    }
    function doCheck() {
      if (over || inTray().length) return;
      checks += 1;
      const pick = { ...at };
      const wrong = screen.flags.filter((x) => !isRight(x, pick[x.id]));
      screen.flags.filter((x) => !wrong.includes(x)).forEach((x) => place(x, targets.find((t) => t.id === pick[x.id]), 'right'));
      if (wrong.length && checks < 2) {
        // (kit 0.2.3) the wrong flags go back; their places are free again; nothing says where they belong.
        // Focus on the first free place (the feedback strip, a live region, says what to do)
        wrong.forEach((x) => unplace(x));
        aim(pick[wrong[0].id]);
        // (kit 0.3.36: on the map a card is clicked, nothing "goes back": the screen says it in its own wrongBack)
        zones.setFeedback({ state: 'wrong', verdict: ui.feedback.tryAgain, text: screen.wrongBack || ui.feedback.wrongBack });
        ctx.secondTry?.();
        sync();
        targets.find((t) => !t.el.inert && !t.el.dataset.placed)?.el.focus({ preventScroll: true });
        return;
      }
      // the deciding Check: the learner's places are the answer; then every flag goes to a right place
      over = true;
      wrong.forEach((x) => unplace(x));
      wrong.forEach((x) => place(x, targets.find((t) => t.id === freeFor(x)), 'shown'));
      if (checkRow) checkRow.hidden = true;
      done(true, { response: responseOf(pick), clean: !wrong.length });
    }

    function dropOn(c, tid) {
      if (!instant) return drop2(c, tid);
      if (over) return 'returned';
      lastDrop = performance.now();
      aim(tid);
      const fl = byCard.get(c);
      if (!(fl.id in first)) first[fl.id] = tid;
      const tg = targets.find((x) => x.id === tid);
      if (isRight(fl, tid)) {
        place(fl, tg, 'right');
        zones.setFeedback({ state: 'correct', text: lineFor(fl, tid) });
      } else if ((misses[fl.id] = (misses[fl.id] || 0) + 1) >= 2) {
        // (a flag still flashing red on that place goes back to the tray first)
        const to = freeFor(fl);
        const occ = screen.flags.find((x) => x !== fl && at[x.id] === to);
        if (occ) unplace(occ);
        place(fl, targets.find((x) => x.id === to), 'shown');
        zones.setFeedback({ state: 'neutral', verdict: ui.feedback.revealedPlaces, text: screen.feedbackCorrect });
      } else {
        place(fl, tg, 'wrong');
        zones.setFeedback({ state: 'wrong', text: lineFor(fl, tid) });
        setTimeout(() => { if (at[fl.id] === tid && tg.chip?.dataset.state === 'wrong') unplace(fl); }, reducedMotion() ? 0 : 750);
        return 'placed';
      }
      if (screen.flags.every((x) => at[x.id] && tgState(x) !== 'wrong')) done(true);
      else inTray()[0]?.focus({ preventScroll: true });
      return 'placed';
    }
    const tgState = (x) => targets.find((y) => y.id === at[x.id])?.el.dataset.placed;
    const responseOf = (pick) => (type === 'matching' ? screen.flags.map((x) => `${x.code}.${pick[x.id]}`).join(',')
      : screen.flags.map((x) => Number(pick[x.id])).sort((p, q) => p - q).join(','));
    const allRight = (pick) => screen.flags.every((x) => isRight(x, pick[x.id])) && new Set(screen.flags.map((x) => pick[x.id])).size === screen.flags.length;
    function done(focus, final = null) {
      over = true;
      markActive();
      // v2: on the process line, the steps between the Start and End flags light up as the process
      if (!map) {
        const ids = targets.map((t) => t.id);
        const a = ids.indexOf(at[screen.flags[0].id]), b = ids.indexOf(at[screen.flags[1]?.id]);
        targets.forEach((t, i) => { t.el.dataset.inside = String(a >= 0 && b >= 0 && i >= Math.min(a, b) && i <= Math.max(a, b)); });
        card.dataset.span = 'true';
        aim(ids[Math.round((a + b) / 2)]);
      }
      if (!ctx.revisit && final) {
        // (two checks) one answer: the final places
        ctx.answer({ trackingId, response: final.response, result: final.clean ? 'correct' : 'wrong' });
        zones.setFeedback(final.clean ? { state: 'correct', verdict: '', text: screen.feedbackCorrect } : { state: 'neutral', verdict: ui.feedback.revealedPlaces, text: screen.feedbackCorrect });
      } else if (!ctx.revisit) {
        const clean = allRight(first);
        ctx.answer({ trackingId, response: responseOf(first), result: clean ? 'correct' : 'wrong' });
        if (!clean) ctx.answer({ trackingId, response: responseOf(at), result: 'correct' });
        zones.setFeedback(clean ? { state: 'correct', verdict: '', text: screen.feedbackCorrect } : { state: 'neutral', verdict: ui.feedback.revealedPlaces, text: screen.feedbackCorrect });
      } else zones.setFeedback(final?.clean === false ? { state: 'neutral', verdict: ui.feedback.revealedPlaces, text: screen.feedbackCorrect } : { state: 'correct', verdict: '', text: screen.feedbackCorrect });
      ctx.complete();
      ctx.unlockNext({ focus });
    }
    markActive();
    sync();

    if (ctx.revisit) {
      const keys = map ? screen.map.filter((x) => x.correct).map((x) => String(x.n)) : screen.flags.map((f) => f.target);
      // kit 0.3.33: a place the learner did not flag right is dashed, as after the last Check ("1,4,7", or "a.3,b.5" with codes)
      const a = ctx.firstAnswer?.(trackingId);
      const sent = a?.result === 'wrong' ? String(a.response || '').split(',').filter(Boolean) : null;
      const had = (f, id) => !sent || (type === 'matching' ? sent.includes(`${f.code}.${id}`) : sent.includes(String(id)));
      screen.flags.forEach((f, i) => place(f, targets.find((t) => t.id === keys[i]), had(f, keys[i]) ? 'right' : 'shown'));
      done(false, sent ? { clean: false } : null);
    }
    return { unmount() {} };
  },
};
