// flagCheck: "Week 6", find the card legal will stop (EAI M2 L3, H1; deck slide 14, its note "legal will kill it in
// week 6"). Dor, 1 Dec 2026: the old H1 (stamp six documents into the four levels) was the same activity as The Archive
// game in M3 L1, the lesson that teaches data classification. Noy approved the sketch on 2 Dec 2026: this lesson keeps
// slide 14's job, the flag on the opportunity card drives the tool and the timeline. The light ground. Under the heading
// one lead line; three NorthRiver cards in a row, each with its data, its flag and where it runs. Click a card, then
// Check: one try, then the right card is marked, the wrong pick keeps its cross, the feedback card says why the pick is
// or is not it; a line under it points to Module 3. One graded choice interaction (the card's letter, "b").
// Content: label, instruction, lead { bold, rest }, rowLabels { data, flag, run }, options [{ id, who, label, data, flag,
// run, fix, correct, feedback }] (fix: the flag it should carry, shown on the right card once answered), tiers
// { <flag>: name }, after (the line under the feedback), hint.
import { h } from '../src/util.js?v=71d5620b';
import { glyph } from '../src/icons.js?v=71d5620b';
import { layout, paintAnswer } from '../src/templates/stage.js?v=71d5620b';
import { checkButton } from '../src/templates/decision.js?v=71d5620b';

const letter = (i) => String.fromCharCode(97 + i);

export const flagCheck = {
  scene: () => 'focus',
  mount(ctx) {
    const { screen, ui, zones } = ctx;
    const row = (k, v, cls = '') => h('div', { class: 'm-fc-row ' + cls }, h('span', { class: 'm-fc-k' }, k), h('span', { class: 'm-fc-v' }, v));
    const fixes = [];
    const btns = screen.options.map((o) => {
      const fix = o.fix ? h('span', { class: 'm-fc-fix', hidden: true }, o.fix) : null;
      if (fix) fixes.push(fix);
      // the kit's answer card (w-opt w-ans): the same picked, right and wrong states as every choice screen
      return h('button', { class: 'w-opt w-ans m-fc-card', type: 'button', 'aria-pressed': 'false', dataset: { id: o.id } },
        h('span', { class: 'w-opt-mark w-ans-mark m-fc-mark' }),
        h('span', { class: 'm-fc-who' }, o.who),
        h('span', { class: 'm-fc-title' }, o.label),
        row(screen.rowLabels.data, o.data),
        row(screen.rowLabels.flag, [h('span', { class: 'm-fc-flag', dataset: { flag: o.flag } }, screen.tiers[o.flag]), fix]),
        row(screen.rowLabels.run, o.run));
    });
    const group = h('div', { class: 'm-fc-cards', role: 'group', 'aria-labelledby': 'w-instruction', dataset: { interaction: '' } }, btns);
    const after = h('p', { class: 'm-fc-after', hidden: true }, glyph('g-arrow', { size: 19.2 }), h('span', {}, screen.after));
    const head = h('div', { class: 'w-focus-head' }, h('p', { class: 'w-key-label' }, glyph('decide', { size: 23.04 }), h('span', {}, screen.label)), zones.instruction,
      h('p', { class: 'm-fc-lead' }, h('b', {}, screen.lead.bold), ' ', screen.lead.rest));
    layout(ctx, 'flagcheck', head, h('div', { class: 'm-fc' }, group, h('div', { class: 'm-fc-act' }, zones.band, after)));
    zones.setHintVisible(false);
    zones.setFeedback({ state: 'hint', text: screen.hint });

    let pick = -1, done = false;
    const k = screen.options.findIndex((o) => o.correct);
    const check = checkButton(ui, ui.buttons.check, () => { if (pick >= 0) commit(pick, true); }, ui.checkWhy.card || ui.checkWhy.one);
    btns.forEach((b, i) => b.addEventListener('click', () => {
      if (done) return;
      pick = i;
      btns.forEach((x, j) => x.setAttribute('aria-pressed', String(j === i)));
      check.disabled = false;
    }));

    function commit(i, live) {
      done = true;
      const right = i === k;
      if (live) ctx.answer({ trackingId: screen.tracking[0].id, response: letter(i), result: right ? 'correct' : 'wrong' });
      btns.forEach((b, j) => {
        b.removeAttribute('aria-pressed');
        b.setAttribute('aria-disabled', 'true');
        paintAnswer(b, j === k ? 'correct' : j === i ? 'wrong' : '', ui);
        b.dataset.after = j === k || j === i ? 'marked' : 'other'; // the third card steps back
      });
      fixes.forEach((f) => { f.hidden = false; });
      zones.setTool();
      zones.setFeedback(right ? { state: 'correct', text: screen.options[k].feedback }
        : { state: 'wrong', verdict: ui.feedback.revealed, text: screen.options[i].feedback });
      after.hidden = false;
      ctx.complete();
      ctx.unlockNext({ focus: live });
    }

    if (ctx.revisit) commit(k, false);
    else { zones.setTool(check); ctx.need(ui.footer.need.flagCheck || ui.footer.need.single); }
    return { unmount() {} };
  },
};
