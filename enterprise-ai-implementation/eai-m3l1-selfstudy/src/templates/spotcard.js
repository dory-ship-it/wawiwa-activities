// spotCard: find the one card whose field is wrong (first built for EAI M2 L3 H1, kit 0.2.9; Dor, 1 Dec 2026: sorting
// items into levels repeated a game the course has elsewhere). Choose it when the lesson's point is that one field
// drives what happens next and a wrong value is found late: the learner audits a few finished cards instead of sorting.
// The light ground. Under the heading one lead line; two to four cards in a row, each with its rows (rowLabels) and a
// tag (tags: the tag's name by id). Click a card, then Check: one try (a choice question); the right card is marked
// and its fix shows on its tag row, a wrong pick keeps its cross and its own feedback says why it is not it; the
// `after` line points on (where the topic is taught). One graded choice interaction (the card's letter, "b").
// Content: label, instruction, lead { bold, rest }, rowLabels { data, flag, run }, options [{ id, who, label, data, flag,
// run, fix, correct, feedback }] (flag: a key of tags; fix: what it should carry, shown on the right card once
// answered), tags { <flag>: name }, after (the line under the feedback), hint.
import { h } from '../util.js?v=cce5ebf2';
import { glyph } from '../icons.js?v=cce5ebf2';
import { frame, paintAnswer } from '../templates/stage.js?v=cce5ebf2';
import { checkButton } from '../templates/decision.js?v=cce5ebf2';

const letter = (i) => String.fromCharCode(97 + i);

export const spotCard = {
  scene: () => 'focus',
  mount(ctx) {
    const { screen, ui, zones } = ctx;
    const row = (k, v, cls = '') => h('div', { class: 'w-spot-row ' + cls }, h('span', { class: 'w-spot-k' }, k), h('span', { class: 'w-spot-v' }, v));
    const fixes = [];
    const btns = screen.options.map((o) => {
      const fix = o.fix ? h('span', { class: 'w-spot-fix', hidden: true }, o.fix) : null;
      if (fix) fixes.push(fix);
      // the kit's answer card (w-opt w-ans): the same picked, right and wrong states as every choice screen
      return h('button', { class: 'w-opt w-ans w-spot-card', type: 'button', 'aria-pressed': 'false', dataset: { id: o.id } },
        h('span', { class: 'w-opt-mark w-ans-mark w-spot-mark' }),
        h('span', { class: 'w-spot-who' }, o.who),
        h('span', { class: 'w-spot-title' }, o.label),
        row(screen.rowLabels.data, o.data),
        row(screen.rowLabels.flag, [h('span', { class: 'w-spot-flag', dataset: { flag: o.flag } }, screen.tags[o.flag]), fix]),
        row(screen.rowLabels.run, o.run));
    });
    const group = h('div', { class: 'w-spot-cards', role: 'group', 'aria-labelledby': 'w-instruction', dataset: { interaction: '' } }, btns);
    const after = h('p', { class: 'w-spot-after', hidden: true }, glyph('g-arrow', { size: 19.2 }), h('span', {}, screen.after));
    // kit 0.3.0: the one frame (stage.js frame): the key pill, the h1, the lead as the action line; the cards in the body
    frame(ctx, 'spotcard', { kind: 'stage', work: 'ground',
      head: { eyebrow: screen.label, eyebrowClass: 'w-key-label', icon: 'decide', action: [h('b', {}, screen.lead.bold), ' ', screen.lead.rest] },
      body: h('div', { class: 'w-spot' }, group, h('div', { class: 'w-spot-act' }, zones.band, after)),
    });
    zones.setHintVisible(false);
    zones.setFeedback({ state: 'hint', text: screen.hint });

    let pick = -1, done = false;
    const k = screen.options.findIndex((o) => o.correct);
    const check = checkButton(ui, ui.buttons.check, () => { if (pick >= 0) commit(pick, true); }, ui.checkWhy.spotCard || ui.checkWhy.one);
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
    else { zones.setTool(check); ctx.need(ui.footer.need.spotCard || ui.footer.need.single); }
    return { unmount() {} };
  },
};
