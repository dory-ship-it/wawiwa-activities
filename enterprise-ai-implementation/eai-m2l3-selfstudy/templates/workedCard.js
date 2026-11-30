// workedCard: finish a half-built card from a finished model (EAI M2 L3, I1; deck slide 17). Round 5 (29 Nov 2026,
// Noy: "make clear it is an example: help him finish it; context first"). The light ground. Under the heading one
// short context line (whose card, how many fields are open). The slide's own table: Field, the finished model card
// (OP-014, grey, read only), and Robert's card, where the open fields are choices. One Check at the end, one try:
// each choice is marked right or wrong, a wrong one shows the right answer under it, the feedback card says why.
// One graded matching interaction ("pain.a,opportunity.b,...").
// Content: label, instruction, context { lead, rest }, cols { field, model, modelSub, you, youSub }, rows [{ id, label,
// model, given, options: [{ id, text }], answer, why }], feedback { correct, wrong }, hint.
import { h, fmt } from '../src/util.js?v=X';
import { glyph } from '../src/icons.js?v=X';
import { layout } from '../src/templates/stage.js?v=X';
import { checkButton } from '../src/templates/decision.js?v=X';

export const workedCard = {
  scene: () => 'focus',
  mount(ctx) {
    const { screen, ui, zones } = ctx;
    const picks = screen.rows.filter((r) => r.options);
    const selects = {};
    const rows = screen.rows.map((r) => {
      let cell;
      if (r.options) {
        const sel = h('select', { class: 'm-wc-select', id: 'm-wc-' + r.id, 'aria-label': `${r.label}, ${screen.cols.you}` },
          h('option', { value: '' }, screen.choose), r.options.map((o) => h('option', { value: o.id }, o.text)));
        selects[r.id] = sel;
        cell = h('td', { class: 'm-wc-you' }, sel, h('p', { class: 'm-wc-right', hidden: true }));
      } else cell = h('td', { class: 'm-wc-you m-wc-given' }, r.given);
      return h('tr', { dataset: { row: r.id } }, h('th', { scope: 'row' }, r.label), h('td', { class: 'm-wc-model' }, r.model), cell);
    });
    const table = h('table', { class: 'm-wc-table' },
      h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, screen.cols.field),
        h('th', { scope: 'col', class: 'm-wc-model-h' }, screen.cols.model, h('small', {}, screen.cols.modelSub)),
        h('th', { scope: 'col', class: 'm-wc-you-h' }, screen.cols.you, h('small', {}, screen.cols.youSub)))),
      h('tbody', {}, rows));
    const head = h('div', { class: 'w-focus-head m-wc-head' }, screen.label ? h('p', { class: 'w-key-label' }, glyph('learn', { size: 23.04 }), h('span', {}, screen.label)) : null, zones.instruction,
      h('p', { class: 'm-wc-context' }, h('b', {}, screen.context.lead), ' ', screen.context.rest));
    const check = checkButton(ui, ui.buttons.check, () => commit(true), fmt(ui.checkWhy.pick, { n: picks.length }));
    // alignment (DECISIONS.md: feedback under the answers, never floating): the feedback card in the flow, under the table
    layout(ctx, 'workedcard', head, h('div', { class: 'm-wc' }, table, h('div', { class: 'm-wc-act' }, zones.band)));
    zones.setHintVisible(false);
    zones.setFeedback({ state: 'hint', text: screen.hint });
    zones.setTool(check);
    const sync = () => { check.disabled = !picks.every((r) => selects[r.id].value); };
    Object.values(selects).forEach((s) => s.addEventListener('change', sync));
    sync();

    function commit(live) {
      let right = 0;
      picks.forEach((r) => {
        const s = selects[r.id], ok = s.value === r.answer;
        if (ok) right += 1;
        s.disabled = true;
        s.closest('td').dataset.result = ok ? 'correct' : 'wrong';
        const note = s.closest('td').querySelector('.m-wc-right');
        note.hidden = false;
        note.textContent = ok ? r.why : `${r.options.find((o) => o.id === r.answer).text}. ${r.why}`;
      });
      const all = right === picks.length;
      if (live) ctx.answer({ trackingId: screen.tracking[0].id, response: picks.map((r) => `${r.id}.${selects[r.id].value}`).join(','), result: all ? 'correct' : 'wrong' });
      zones.setTool();
      zones.setFeedback(all ? { state: 'correct', text: screen.feedback.correct } : { state: 'wrong', verdict: ui.feedback.revealed, text: fmt(screen.feedback.wrong, { n: right, total: picks.length }) });
      ctx.complete();
      ctx.unlockNext({ focus: live });
    }
    if (ctx.revisit) { picks.forEach((r) => { selects[r.id].value = r.answer; }); commit(false); }
    else ctx.need(ui.footer.need.single);
    return { unmount() {} };
  },
};
