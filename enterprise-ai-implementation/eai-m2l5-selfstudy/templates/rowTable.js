// rowTable: a slide's number table, rounds of questions answered by clicking a row (EAI M2 L5 C2, slide 7's invoice
// model with slide 8's worst case). The kit's dataTable does this, but its look lives in the DM profile only (on the
// Implementor profile it draws unstyled, pilot log G22), so this is the same interaction in the Implementor look: the
// table on dark glass at the left, the round's question on the light panel at the right with Check and the feedback card
// under it. A round may light one column (situation.column). One try per round (choice rule): a wrong pick shows the
// right row and why. After the last round the key line shows and Next unlocks. Each round is one graded choice (the
// row's letter), scored as the content says.
// Content: label, instruction, head [names], rows [[name, ...cells]], rounds [{ id, text, column, trackingId,
// correct (row index), feedback: { correct, wrong } }], keyLine, progress ("Question {i} of {n}").
import { h, fmt } from '../src/util.js?v=69cce039';
import { glyph } from '../src/icons.js?v=69cce039';
import { letter } from '../src/tracking/index.js?v=69cce039';
import { layout, arrowNav } from '../src/templates/stage.js?v=69cce039';
import { checkButton } from '../src/templates/decision.js?v=69cce039';

export const rowTable = {
  scene: () => 'focus',
  mount(ctx) {
    const { screen, ui, zones } = ctx;
    const S = screen.rounds;
    let round = 0, pick = -1, answered = false;

    const rowBtns = [], trs = [];
    const body = screen.rows.map((r, k) => {
      const b = h('button', { class: 'm-rt-row', type: 'button', role: 'radio', 'aria-checked': 'false', dataset: { id: letter(k) } },
        h('span', { class: 'm-rt-radio', 'aria-hidden': 'true' }), h('span', {}, r[0]));
      rowBtns.push(b);
      const tr = h('tr', { dataset: { row: String(k) } }, h('th', { scope: 'row' }, b), r.slice(1).map((t, i) => h('td', { dataset: { col: String(i + 1) } }, t)));
      tr.addEventListener('click', (e) => { if (!e.target.closest('button')) b.click(); });
      trs.push(tr);
      return tr;
    });
    const table = h('table', { class: 'm-rt' }, h('caption', { class: 'w-sr-only' }, screen.label),
      h('thead', {}, h('tr', {}, screen.head.map((t, i) => h('th', { scope: 'col', dataset: { col: String(i) } }, t)))),
      h('tbody', { role: 'radiogroup', 'aria-labelledby': 'm-rt-q' }, body));
    arrowNav(table, { selector: '.m-rt-row' });

    const prog = h('p', { class: 'm-rt-prog' });
    const q = h('h2', { class: 'm-rt-q', id: 'm-rt-q', tabindex: '-1' });
    const key = h('p', { class: 'm-rt-key', hidden: true }, screen.keyLine);
    // Next question stands inside the feedback, at the card's foot (one feedback look for all, 30 Dec 2026)
    const nextRound = () => ({ id: 'nextRound', label: ui.buttons.nextQuestion || 'Next question', onClick: () => { round += 1; if (ctx.revisit) replay(true); else showRound(true); } });
    const nextBtn = () => zones.band.querySelector('[data-action="nextRound"]');
    const check = checkButton(ui, ui.buttons.check, () => commit(), ui.checkWhy?.one);
    const panel = h('section', { class: 'm-rt-panel' }, prog, q, h('div', { class: 'm-rt-actions' }, check), key, zones.band);

    layout(ctx, 'rowTable',
      h('div', { class: 'w-focus-head' }, zones.instruction, screen.context ? h('p', { class: 'w-head-action' }, screen.context) : null),
      h('div', { class: 'm-rt-wrap' }, h('div', { class: 'w-glass m-rt-glass' }, table), panel));
    zones.setHintVisible(false);

    const paint = () => {
      rowBtns.forEach((b, k) => { b.setAttribute('aria-checked', String(k === pick)); trs[k].dataset.picked = String(k === pick); });
      check.disabled = pick < 0 || answered;
    };
    rowBtns.forEach((b, k) => b.addEventListener('click', () => { if (answered || round >= S.length) return; pick = k; paint(); }));

    const tag = (k, text) => rowBtns[k].append(h('small', { class: 'm-rt-tag' }, text)); // the answer in words, not only in colour
    const showRound = (focus) => {
      const s = S[round];
      answered = false; pick = -1;
      trs.forEach((tr) => { delete tr.dataset.state; tr.querySelector('.m-rt-tag')?.remove(); });
      table.dataset.col = s.column ? String(s.column) : '';
      prog.textContent = fmt(screen.progress, { i: round + 1, n: S.length });
      q.textContent = s.text;
      check.hidden = false;
      zones.setFeedback({ state: 'hint', text: screen.hint });
      paint();
      if (focus) q.focus({ preventScroll: true });
    };
    function commit() {
      if (pick < 0 || answered) return;
      const s = S[round];
      ctx.answer({ trackingId: s.trackingId, response: letter(pick), result: pick === s.correct ? 'correct' : 'wrong' });
      settle(true);
    }
    function settle(live) {
      const s = S[round], right = pick === s.correct;
      answered = true;
      trs[s.correct].dataset.state = 'correct'; tag(s.correct, ui.answerTags?.right || 'Right answer');
      if (!right) { trs[pick].dataset.state = 'wrong'; tag(pick, ui.answerTags?.yours || 'Your answer'); }
      zones.setFeedback({ state: right ? 'correct' : 'wrong', ...(right ? {} : { verdict: ui.feedback.revealed }), text: right ? s.feedback.correct : s.feedback.wrong, actions: round < S.length - 1 ? [nextRound()] : [] });
      check.hidden = true;
      paint();
      if (round < S.length - 1) { if (live) nextBtn()?.focus({ preventScroll: true }); }
      else finish(live);
    }
    // coming back: from the first question, each with the learner's own first answer
    function replay(focus) {
      showRound(false);
      const a = ctx.firstAnswer?.(S[round].trackingId), k = rowBtns.findIndex((b) => b.dataset.id === a?.response);
      pick = k >= 0 ? k : S[round].correct;
      settle(false);
      if (focus) (nextBtn() || q).focus({ preventScroll: true });
    }
    function finish(focus) {
      key.hidden = false;
      table.dataset.col = String(screen.finalColumn || '');
      ctx.complete();
      ctx.unlockNext({ focus });
    }
    if (ctx.revisit) { replay(false); ctx.unlockNext({ focus: false }); } else showRound(false);
    return { unmount() {} };
  },
};
