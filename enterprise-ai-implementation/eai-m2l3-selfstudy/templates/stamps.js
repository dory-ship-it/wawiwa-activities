// stamps: sort NorthRiver documents into the four sensitivity tiers by stamping them (EAI M2 L3, H1; deck slide 14).
// Round 4 (26 Nov 2026, Noy approved the sketch: "stamps instead of a drag"). The light ground:
//   left    the pile still to stamp (how many are left)
//   centre  one document, large: where it comes from, what it is, one line on what is in it; under it the four stamps
//   right   four trays, one per tier, where stamped documents land; under them Check and the feedback (in the flow)
// Tries (Noy, 29 Nov 2026, DECISIONS.md: a sort gets two Checks, nothing judged while placing): press a stamp, its mark
// lands, the document goes to that tray, the next one comes. A stamped document in a tray is a button: it goes back to
// the pile to be stamped again. When the pile is empty, Check: the wrong ones turn red (not their tier), the right ones
// stay; Check locks until every red one went back and was stamped again. The second Check (or a first with all right)
// files every document in its tier, the moved ones dashed, with the why. Only the final answer counts: one graded
// matching interaction, sent once ("1.public,2.internal,..."). Motion none with reduced motion.
// Content: label, instruction, from (the pile line, {n}), stampsLabel, traysLabel, tiers [{ id, name }], docs [{ n,
// kind, title, line, tier, feedback: { correct, wrong } }], closing, hint.
import { h, fmt, reducedMotion } from '../src/util.js?v=21c77f7e';
import { glyph } from '../src/icons.js?v=21c77f7e';
import { layout } from '../src/templates/stage.js?v=21c77f7e';
import { checkButton } from '../src/templates/decision.js?v=21c77f7e';

export const stamps = {
  scene: () => 'focus',
  mount(ctx) {
    const { screen, ui, zones } = ctx;
    const still = reducedMotion() || ctx.revisit;
    const T = Object.fromEntries(screen.tiers.map((t) => [t.id, t]));
    const at = {};                   // doc n -> the tier it is stamped with now
    const red = new Set();           // docs marked wrong at the first Check, still in their wrong tray
    let queue = screen.docs.slice(); // the pile, in order
    let busy = false, checks = 0, finished = false;

    const pileN = h('b', { class: 'm-st-left' });
    const pile = h('div', { class: 'm-st-pile', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'), pileN);
    const kind = h('span', { class: 'm-st-kind' });
    const title = h('h2', { class: 'm-st-title', id: 'm-st-title' });
    const line = h('p', { class: 'm-st-line' });
    const mark = h('span', { class: 'm-st-mark', 'aria-hidden': 'true', hidden: true });
    const doc = h('article', { class: 'm-st-doc', 'aria-labelledby': 'm-st-title' }, kind, title, line, h('div', { class: 'm-st-rules', 'aria-hidden': 'true' }, h('i'), h('i'), h('i')), mark);
    const btns = screen.tiers.map((t) => h('button', { class: 'm-st-stamp', type: 'button', dataset: { tier: t.id } },
      h('i', { class: 'm-st-handle', 'aria-hidden': 'true' }), h('i', { class: 'm-st-foot', 'aria-hidden': 'true' }), h('span', {}, t.name)));
    const row = h('div', { class: 'm-st-stamps', role: 'group', 'aria-label': screen.stampsLabel }, btns);
    const trays = Object.fromEntries(screen.tiers.map((t) => [t.id, h('ul', { class: 'm-st-in' })]));
    const trayList = h('ul', { class: 'm-st-trays', 'aria-label': screen.traysLabel }, screen.tiers.map((t) => h('li', { class: 'm-st-tray', dataset: { tier: t.id } },
      h('b', {}, t.name), trays[t.id])));
    const live = h('p', { class: 'w-sr-only', 'aria-live': 'polite' });
    const head = h('div', { class: 'w-focus-head' }, h('p', { class: 'w-key-label' }, glyph('sort', { size: 23.04 }), h('span', {}, screen.label)), zones.instruction);
    const check = !ctx.revisit ? checkButton(ui, ui.buttons.check, () => doCheck(), (ui.checkWhy.stamps || ui.checkWhy.place)) : null;
    // kit 0.2.3: Check sits in the footer's row, centred between Previous and Next, as on every two-Check screen
    const checkRow = check ? h('div', { class: 'w-check-dock' }, check) : null;
    const board = h('div', { class: 'm-st' }, pile, h('div', { class: 'm-st-centre' }, doc, row), h('div', { class: 'm-st-right' }, trayList, h('div', { class: 'm-st-act' }, zones.band)));
    layout(ctx, 'stamps', head, board, checkRow, live);
    zones.setHintVisible(false);
    zones.setFeedback({ state: 'hint', text: screen.hint });

    const sync = () => {
      if (!check || finished) return;
      check.disabled = queue.length > 0 || red.size > 0;
      check.setWhy(red.size ? ui.checkWhy.red : (ui.checkWhy.stamps || ui.checkWhy.place));
    };
    const show = () => {
      const empty = !queue.length;
      board.dataset.done = String(empty); // the pile empty: the four trays alone, centred, Check under them
      if (empty) { sync(); check?.focus(); return; }
      const d = queue[0];
      kind.textContent = d.kind; title.textContent = d.title; line.textContent = d.line;
      mark.hidden = true; delete mark.dataset.tier;
      doc.classList.remove('m-st-out');
      if (!still) { doc.classList.remove('m-st-new'); void doc.offsetWidth; doc.classList.add('m-st-new'); }
      const left = queue.length - 1;
      pileN.textContent = left ? fmt(screen.from, { n: left }) : '';
      pile.dataset.left = String(Math.min(left, 3));
      btns.forEach((b) => { b.disabled = false; b.dataset.result = ''; });
      sync();
    };
    // a stamped document in its tray: open (a button back to the pile), wrong (red, a button), correct, moved
    const items = {};
    const file = (d, tier, state) => {
      items[d.n]?.remove();
      const back = state === 'open' || state === 'wrong';
      const li = h('li', { dataset: { result: state } },
        state === 'correct' || state === 'moved' ? glyph('g-check-b', { size: 14 }) : null,
        // kit 0.2.2 (WCAG 2.1.1): a stamped or red document is a button; Enter sends it back; a red one says "Not quite."
        back ? h('button', { class: 'm-st-back', type: 'button', 'aria-label': state === 'wrong' ? `${d.title}. ${ui.feedback.wrongPrefix}` : d.title, onclick: () => takeBack(d) }, d.title) : h('span', {}, d.title));
      trays[tier].append(li);
      items[d.n] = li;
      at[d.n] = tier;
    };
    const takeBack = (d) => {
      if (finished || busy) return;
      items[d.n]?.remove(); delete items[d.n]; delete at[d.n]; red.delete(d.n);
      queue.push(d);
      if (queue.length === 1) { show(); btns[0].focus(); } else { pileN.textContent = fmt(screen.from, { n: queue.length - 1 }); sync(); }
    };
    // the stamp comes down, its mark lands, the document goes to that tray, the next one comes
    const press = (btn) => {
      if (busy || btn.disabled || !queue.length) return;
      const d = queue[0], tier = btn.dataset.tier;
      busy = true;
      btns.forEach((b) => { b.disabled = true; });
      mark.textContent = T[tier].name; mark.dataset.tier = tier; mark.hidden = false;
      live.textContent = T[tier].name;
      if (!still) { btn.classList.remove('m-st-press'); void btn.offsetWidth; btn.classList.add('m-st-press'); }
      const next = () => { file(d, tier, 'open'); queue.shift(); busy = false; show(); if (queue.length) btns[0].focus(); };
      if (still) { setTimeout(next, 500); return; }
      setTimeout(() => doc.classList.add('m-st-out'), 1300); // the stamp stays in view a moment (Noy, 30 Nov 2026)
      setTimeout(next, 1850);
    };
    btns.forEach((b) => b.addEventListener('click', () => press(b)));

    const finish = (focus) => {
      finished = true;
      const response = screen.docs.map((d) => `${d.n}.${at[d.n]}`).join(',');
      const right = screen.docs.every((d) => at[d.n] === d.tier);
      if (!ctx.revisit) ctx.answer({ trackingId: screen.tracking[0].id, response, result: right ? 'correct' : 'wrong' });
      const moved = screen.docs.filter((d) => at[d.n] && at[d.n] !== d.tier);
      screen.docs.forEach((d) => file(d, d.tier, moved.includes(d) ? 'moved' : 'correct'));
      board.dataset.done = 'true';
      if (checkRow) checkRow.hidden = true;
      zones.setFeedback(moved.length
        ? { state: 'neutral', verdict: ui.feedback.revealedPlaces, text: moved[0].feedback.wrong }
        : { state: 'correct', text: screen.closing });
      ctx.complete();
      ctx.unlockNext({ focus });
    };
    function doCheck() {
      checks += 1;
      const wrong = screen.docs.filter((d) => at[d.n] !== d.tier);
      if (!wrong.length || checks >= 2) { finish(true); return; }
      screen.docs.forEach((d) => { if (at[d.n] === d.tier) file(d, d.tier, 'correct'); });
      // Noy, 30 Nov 2026: the right ones stay in their trays, the wrong ones go back to the pile to be stamped again
      wrong.forEach((d) => takeBack(d));
      zones.setFeedback({ state: 'wrong', verdict: ui.feedback.tryAgain, text: ui.feedback.wrongBack });
      sync();
      btns[0].focus(); // the stamps, for the document that came back
    }

    if (ctx.revisit) { screen.docs.forEach((d) => { at[d.n] = d.tier; }); queue = []; finish(false); return { unmount() {} }; }
    show();
    ctx.need(ui.footer.need.stamps);
    // the hand, on arrival: it points at the stamps (it presses nothing)
    ctx.ghost({ type: 'choice', steps: () => [{ el: row, hold: 900 }] });
    return { unmount() {} };
  },
};
