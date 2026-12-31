// rowTable: a slide's number table, rounds of questions answered by clicking a row (EAI M2 L5 C2, slide 7's invoice
// model with slide 8's worst case). The kit's dataTable does this, but its look lives in the DM profile only (on the
// Implementor profile it draws unstyled, pilot log G22), so this is the same interaction in the Implementor look: the
// table on dark glass at the left, the round's question on the light panel at the right with Check and the feedback card
// under it. A round may light one column (situation.column). One try per round (choice rule): a wrong pick shows the
// right row and why. After the last round the key line shows and Next unlocks. Each round is one graded choice (the
// row's letter), scored as the content says.
// DM M6 L2 (F1): drawn through ctx.shell on the light ground, a white table; the head carries context and lead.
// Content: label, instruction, head [names], rows [[name, ...cells]], rounds [{ id, text, column, trackingId,
// correct (the row's option id; options [{ id, label }], one per row, variant "rounds"), feedback: { correct, wrong } }], keyLine, progress ("Question {i} of {n}").
import { h, fmt } from '../src/util.js?v=0d37469f';
import { letter } from '../src/tracking/index.js?v=0d37469f';
import { arrowNav } from '../src/templates/stage.js?v=0d37469f';
import { checkButton } from '../src/templates/decision.js?v=0d37469f';

export const rowTable = {
  scene: () => 'focus',
  mount(ctx) {
    const { screen, ui, zones } = ctx;
    const S = screen.rounds.map((r) => ({ ...r, correct: screen.options.findIndex((o) => o.id === r.correct) }));
    // the picks are kept (flags 'a'): a revisit walks every round with the learner's own answer, from round 1
    const saved = { ...(ctx.flags.get('a') || {}) };
    const pickOf = (i) => saved[S[i].id] ?? S[i].correct;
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
    const nextRound = () => ({ id: 'nextRound', label: ui.buttons.nextQuestion || 'Next question', onClick: () => { round += 1; showRound(true); if (ctx.revisit) { pick = pickOf(round); settle(false); } } });
    const tag = (k, text) => rowBtns[k].append(h('small', { class: 'm-rt-tag' }, text)); // the answer in words, not only in colour
    const check = checkButton(ui, ui.buttons.check, () => commit(), ui.checkWhy?.one);
    const panel = h('section', { class: 'm-rt-panel' }, prog, q, h('div', { class: 'm-rt-actions' }, check), key, zones.band);

    ctx.shell({ name: 'rowTable', kind: 'stage', head: { context: screen.context || null, action: screen.lead || null }, body: [h('div', { class: 'm-rt-wrap' }, h('div', { class: 'm-rt-glass' }, table), panel)], feedback: false });
    zones.setHintVisible(false);

    const paint = () => {
      rowBtns.forEach((b, k) => { b.setAttribute('aria-checked', String(k === pick)); trs[k].dataset.picked = String(k === pick); });
      check.disabled = pick < 0 || answered;
    };
    rowBtns.forEach((b, k) => b.addEventListener('click', () => { if (answered || round >= S.length) return; pick = k; paint(); }));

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
      saved[s.id] = pick; ctx.flags.set('a', saved);
      ctx.answer({ trackingId: s.trackingId, response: letter(pick), result: pick === s.correct ? 'correct' : 'wrong' });
      settle(true);
    }
    function settle(live) {
      const s = S[round], right = pick === s.correct;
      answered = true;
      trs[s.correct].dataset.state = 'correct'; tag(s.correct, ui.marks.right);
      if (!right) { trs[pick].dataset.state = 'wrong'; tag(pick, ui.marks.yours); }
      const more = round < S.length - 1;
      const next = zones.setFeedback({ state: right ? 'correct' : 'wrong', ...(right ? {} : { verdict: ui.feedback.revealed }), text: right ? s.feedback.correct : s.feedback.wrong, actions: more ? [nextRound()] : [] });
      check.hidden = true;
      paint();
      if (more) { if (live) next?.focus({ preventScroll: true }); }
      else finish(live);
    }
    function finish(focus) {
      key.hidden = false;
      table.dataset.col = String(screen.finalColumn || '');
      ctx.complete();
      ctx.unlockNext({ focus });
    }
    if (ctx.revisit) {
      showRound(false); pick = pickOf(0); settle(false);
      ctx.complete(); ctx.unlockNext({ focus: false });
    } else showRound(false);
    return { unmount() {} };
  },
  words(screen) { return screen.rounds.map((r) => [r.id, [screen.context, screen.lead, ...screen.head, ...screen.rows.flat(), fmt(screen.progress, { i: r.id, n: screen.rounds.length }), r.text]]); },
};
