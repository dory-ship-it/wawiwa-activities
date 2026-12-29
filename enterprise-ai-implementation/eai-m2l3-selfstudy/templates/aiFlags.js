// aiFlags: review a card an AI drafted (EAI M2 L3, J1; deck slide 18, the AI Spot). Round 5 (29 Nov 2026, Noy: "say it
// plainly: we chose a pain and let the AI fill the card, you find what needs fixing; the line about draft and
// calibration later, and stronger"). The dark plain ground. Under the heading one context line. Left: the prompt we
// gave the AI, then three flags. Right: the AI's draft, typed in field by field. Drag a flag onto a field that needs a
// fix (or click the flag, then the field; or keys: the kit's dragDrop). Two Checks, nothing judged while placing (Noy,
// 29 Nov 2026): place the three flags (a click on a flagged row sends its flag back), Check; the wrong ones turn red;
// move them, Check again; then every field that needs a fix carries its flag and its why. Then the slide's line takes
// the flags' place, large: "AI is fast at draft, slower at calibration", with the slide's next sentence.
// One graded matching interaction, the final flags; correct only when exactly the three fields are flagged.
// Content: label, instruction, context { lead, rest }, promptLabel, prompt, draftLabel, flag, flagsLabel, draft [{ id,
// label, value, fix (why it needs a fix) | ok (why it is fine) }], conclusion { big, small }, hint.
import { h, reducedMotion } from '../src/util.js?v=f96fb1e0';
import { glyph } from '../src/icons.js?v=f96fb1e0';
import { layout } from '../src/templates/stage.js?v=f96fb1e0';
import { dragDrop } from '../src/drag.js?v=f96fb1e0';
import { checkButton } from '../src/templates/decision.js?v=f96fb1e0';

export const aiFlags = {
  scene: () => 'focus',
  mount(ctx) {
    const { screen, ui, zones } = ctx;
    const still = reducedMotion() || ctx.revisit;
    const live = h('p', { class: 'w-sr-only', 'aria-live': 'polite' });
    const order = [];
    let placed = 0;
    const need = screen.draft.filter((f) => f.fix).length;
    const rows = screen.draft.map((f, i) => {
      const why = h('em', { class: 'm-af-why', hidden: true });
      const val = h('span', { class: 'm-af-val' }, f.value);
      const el = h('button', { class: 'm-af-row', type: 'button', dataset: { field: f.id } }, h('b', {}, f.label), h('span', { class: 'm-af-cell' }, val, why), h('i', { class: 'm-af-pin', hidden: true }, screen.flag));
      return { f, el, why, id: f.id };
    });
    const flags = Array.from({ length: need }, () => h('button', { class: 'm-af-flag', type: 'button' }, h('i', { 'aria-hidden': 'true' }), h('span', {}, screen.flag)));
    const tray = h('div', { class: 'm-af-flags', role: 'group', 'aria-label': screen.flagsLabel }, flags);
    const conclusion = h('div', { class: 'm-af-conclusion', hidden: true }, h('b', {}, screen.conclusion.big), h('span', {}, screen.conclusion.small));
    const head = h('div', { class: 'w-focus-head m-af-head' }, h('p', { class: 'w-key-label' }, glyph('sort', { size: 23.04 }), h('span', {}, screen.label)), zones.instruction,
      h('p', { class: 'm-af-context' }, h('b', {}, screen.context.lead), ' ', screen.context.rest));
    // tries (Noy, 29 Nov 2026, DECISIONS.md: flags get two Checks, nothing judged while placing): Check and the feedback
    // sit under the flags in the left column, in the flow (no floating card)
    const check = !ctx.revisit ? checkButton(ui, ui.buttons.check, () => doCheck(), (ui.checkWhy.aiFlags || ui.checkWhy.place)) : null;
    // kit 0.2.3: Check sits in the footer's row, centred between Previous and Next, as on every two-Check screen
    const checkRow = check ? h('div', { class: 'w-check-dock' }, check) : null;
    const act = h('div', { class: 'm-af-act' }, zones.band);
    layout(ctx, 'aiflags', head,
      h('div', { class: 'm-af' },
        h('div', { class: 'm-af-left' }, h('div', { class: 'm-af-prompt' }, h('p', {}, screen.promptLabel), h('q', {}, screen.prompt)), h('p', { class: 'm-af-traylabel' }, screen.flagsLabel), tray, act, conclusion),
        h('section', { class: 'm-af-draft', 'aria-label': screen.draftLabel }, h('p', { class: 'm-af-draft-h' }, glyph('learn', { size: 18 }), h('span', {}, screen.draftLabel)), rows.map((r) => r.el))),
      checkRow, live);
    zones.setHintVisible(false);
    zones.setFeedback({ state: 'hint', text: screen.hint });

    // a row's flag: state open (placed, a click on the row sends it back), wrong (red after the first Check), correct
    // (right, with the why), moved (a field that needed a fix and got no flag: the lesson flags it, dashed, with the why)
    const flagOf = new Map(); // row id -> the flag element on it
    const red = new Set();
    let checks = 0, finished = false;
    const setRow = (r, state) => {
      r.el.dataset.flagged = state || '';
      r.el.querySelector('.m-af-pin').hidden = !state;
      const why = state === 'correct' || state === 'moved';
      r.why.hidden = !why; r.why.textContent = why ? r.f.fix : '';
      // kit 0.2.2 (WCAG 2.1.1): a flagged row is a button (Enter sends its flag back); a red one says "Not quite."
      if (state === 'wrong') r.el.setAttribute('aria-label', `${r.f.label}: ${r.f.value}. ${screen.flag}. ${ui.feedback.wrongPrefix}`);
      else r.el.removeAttribute('aria-label');
    };
    const sync = () => {
      if (!check || finished) return;
      const left = flags.some((f) => !f.hidden);
      tray.hidden = !left; tray.previousElementSibling.hidden = !left;
      check.disabled = flagOf.size < need || red.size > 0;
      check.setWhy(red.size ? ui.checkWhy.red : (ui.checkWhy.aiFlags || ui.checkWhy.place));
    };
    const unflag = (r) => {
      if (finished || !flagOf.has(r.id) || r.el.dataset.flagged === 'correct') return;
      flagOf.get(r.id).hidden = false; flagOf.delete(r.id); red.delete(r.id); setRow(r, null);
      sync();
    };
    rows.forEach((r) => r.el.addEventListener('click', () => {
      // a click on a flagged row with no flag picked sends its flag back (a picked flag drops through the drag module)
      if (!tray.querySelector('[aria-pressed="true"]')) unflag(r);
    }));
    const finish = (focus) => {
      finished = true;
      const flagged = rows.filter((r) => flagOf.has(r.id)).map((r) => r.id);
      const right = flagged.length === need && rows.every((r) => !!r.f.fix === flagOf.has(r.id));
      if (!ctx.revisit) ctx.answer({ trackingId: screen.tracking[0].id, response: flagged.join(','), result: right ? 'correct' : 'wrong' });
      rows.forEach((r) => setRow(r, r.f.fix ? (flagOf.has(r.id) ? 'correct' : 'moved') : null));
      tray.hidden = true; tray.previousElementSibling.hidden = true;
      if (checkRow) checkRow.hidden = true;
      const missed = rows.filter((r) => r.f.fix && !flagOf.has(r.id));
      zones.setFeedback(missed.length ? { state: 'neutral', verdict: ui.feedback.revealedPlaces, text: missed[0].f.fix } : { state: 'hint', text: '' });
      conclusion.hidden = false; // the slide's line takes the flags' place, large: the end of the task
      ctx.complete();
      ctx.unlockNext({ focus });
    };
    function doCheck() {
      checks += 1;
      const wrong = rows.filter((r) => flagOf.has(r.id) && !r.f.fix);
      if (!wrong.length || checks >= 2) { finish(true); return; }
      rows.forEach((r) => { if (flagOf.has(r.id) && r.f.fix) setRow(r, 'correct'); });
      // Noy, 30 Nov 2026: the right flags stay, the wrong ones go back to the tray
      wrong.forEach((r) => unflag(r));
      // the prompt has been read: it steps aside for the second try, so the feedback has room above Previous
      tray.closest('.m-af-left')?.querySelector('.m-af-prompt')?.setAttribute('hidden', '');
      zones.setFeedback({ state: 'wrong', verdict: ui.feedback.tryAgain, text: ui.feedback.wrongBack });
      ctx.secondTry();
      sync();
      tray.querySelector('button:not([hidden])')?.focus(); // a flag that came back, for the keyboard
    }
    const drop = (flagEl, id) => {
      const r = rows.find((x) => x.id === id);
      if (finished || flagOf.has(id)) return 'returned';
      flagOf.set(id, flagEl); setRow(r, 'open');
      flagEl.hidden = true; // the row's pin shows the flag; unflag shows it in the tray again
      live.textContent = r.f.label;
      tray.querySelector('button:not([hidden])')?.focus();
      sync();
      return 'placed';
    };
    if (ctx.revisit) { // coming back: the learner's own sent flags ("who,pain,..."); a field they missed is dashed, as after the last Check
      const a = ctx.firstAnswer?.(screen.tracking[0].id);
      const sent = a?.result === 'wrong' ? String(a.response || '').split(',') : null;
      rows.filter((r) => (sent ? sent.includes(r.id) : r.f.fix)).forEach((r) => flagOf.set(r.id, null));
      if (sent) tray.closest('.m-af-left')?.querySelector('.m-af-prompt')?.setAttribute('hidden', ''); // (room for the feedback, as on the second try)
      finished = false; finish(false); return { unmount() {} };
    }
    const dd = dragDrop({ ui, live, targets: rows, nameOf: (el) => el.querySelector('b')?.textContent || el.textContent, onDrop: drop, picked: ui.drag.pickedPlace || ui.drag.picked });
    flags.forEach((f) => dd.add(f));
    sync();
    ctx.need(ui.footer.need.aiFlags);
    // the hand, on arrival (round 6, Noy: "show exactly where to drag"): it carries the first flag onto a field row,
    // where its pin would sit; the first row, whose field is fine, so the hand shows the move, never the answer
    const g = ctx.ghost({ type: 'drag', steps: () => {
      const f = tray.querySelector('button'); if (!f) return [];
      const a = f.getBoundingClientRect(), d = rows[0].el.getBoundingClientRect();
      return [{ point: () => ({ x: a.left + a.width * 0.7, y: a.top + a.height * 0.6 }), carry: f, hold: 120 }, { point: () => ({ x: d.right - 70, y: d.top + d.height * 0.5 }), hold: 900 }];
    } });
    if (g) head.append(h('span', { class: 'w-head-tools m-af-tools' }, g.button));
    return { unmount() {} };
  },
};
