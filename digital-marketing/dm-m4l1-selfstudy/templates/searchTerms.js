// DM M4 L1's own screen type searchTerms (D2; sketch d2a approved by Noy, 14 Dec 2026, in place of the flags map: "a flag
// again? boring", CRK-20): the ad platform's own Search terms report in a browser window. The learner ticks the rows to stop
// paying for; the report's blue "Add as negative keyword" is the Check (locked until screen.pick rows are ticked).
// Two checks (the kit's default): the first keeps the right ticks (locked) and unticks the wrong ones, saying nothing of
// where the answer is; the second (or an all-right first) is the answer: every right row is marked, the wrong ticks
// cleared. Tracking: one choice interaction with the FINAL ticks as row letters ("d,e", the content's options mirror the
// rows for the check's key), correct only if they are exactly the right rows.
// Content: report { tab, crumb, title, menu [], on, columns [] }, rows [{ n, term, match, clicks, booked, cost, correct,
// feedback }], pick, checkLabel, lockedLabel, retry, feedbackCorrect, excludedLabel, note. Look: lesson.css, m4-st.
import { h, fmt } from '../src/util.js?v=c168f41a';
import { checkButton } from '../src/templates/decision.js?v=c168f41a';

export const searchTerms = {
  mount(ctx) {
    const { screen, ui, zones } = ctx;
    const r = screen.report;
    const trackingId = screen.tracking[0].id;
    const pick = screen.pick || 2;
    let checks = 0, over = false;
    const live = h('span', { class: 'w-sr-only', 'aria-live': 'polite' });
    const selCount = h('b', { class: 'm4-st-count' });
    const check = checkButton(ui, screen.checkLabel, () => doCheck(), screen.lockedLabel);
    check.classList.add('m4-st-apply');
    const rows = screen.rows.map((x) => {
      const box = h('input', { type: 'checkbox', class: 'm4-st-cb', 'aria-label': x.term });
      const tag = h('span', { class: 'm4-st-tag', hidden: true }, screen.excludedLabel);
      const tr = h('tr', { dataset: { n: String(x.n) } },
        h('td', {}, box), h('td', { class: 'm4-st-term' }, x.term, tag), h('td', {}, x.match),
        h('td', { class: 'm4-st-r' }, String(x.clicks)), h('td', { class: 'm4-st-r' }, String(x.booked)), h('td', { class: 'm4-st-r' }, x.cost));
      box.addEventListener('change', () => { if (box.dataset.locked) { box.checked = tr.dataset.ticked === 'true'; return; } tr.dataset.ticked = String(box.checked); sync(); });
      tr.addEventListener('click', (e) => { if (e.target !== box && !box.disabled && !box.dataset.locked && !over) { box.checked = !box.checked; box.dispatchEvent(new Event('change')); } });
      return { x, tr, box, tag };
    });
    const ticked = () => rows.filter((q) => q.box.checked);
    function sync() {
      const n = ticked().length;
      selCount.textContent = fmt(screen.selected || '{n} selected', { n });
      check.disabled = over || n !== pick;
      rows.forEach((q) => { if (!q.box.dataset.locked) q.box.disabled = over || (n >= pick && !q.box.checked); });
    }
    const table = h('table', { class: 'm4-st-table', 'aria-labelledby': 'w-instruction' },
      h('thead', {}, h('tr', {}, h('th', { 'aria-hidden': 'true' }), r.columns.map((c, i) => h('th', { class: i >= 2 ? 'm4-st-r' : '' }, c)))),
      h('tbody', {}, rows.map((q) => q.tr)));
    const win = h('div', { class: 'm4-st-win', dataset: { interaction: '' } },
      h('div', { class: 'm4-st-chrome', 'aria-hidden': 'true' }, h('span', { class: 'm4-st-dots' }, h('i'), h('i'), h('i')), h('span', { class: 'm4-st-tab' }, h('i'), r.tab)),
      h('div', { class: 'm4-st-app' },
        h('nav', { class: 'm4-st-side', 'aria-hidden': 'true' }, r.menu.map((m) => h('span', { class: m === r.on ? 'on' : '' }, m))),
        h('div', { class: 'm4-st-main' },
          h('p', { class: 'm4-st-crumb' }, r.crumb), h('p', { class: 'm4-st-title' }, r.title, screen.note ? h('span', { class: 'm4-st-note' }, screen.note) : null),
          h('div', { class: 'm4-st-selbar' }, selCount, check), table)));
    ctx.shell({ name: 'searchTerms', head: { context: screen.context || null }, body: [win], extra: [live] });
    zones.setHintVisible?.(false);
    zones.setFeedback({ state: 'hint', text: screen.hint });

    // (a locked row keeps its box enabled but fixed: a disabled native box turns grey, and a right tick must stay blue)
    const lock = (q, state) => { q.box.disabled = false; q.box.dataset.locked = 'true'; q.box.setAttribute('aria-disabled', 'true'); q.tr.dataset.state = state; };
    function doCheck() {
      if (over || ticked().length !== pick) return;
      checks += 1;
      const chosen = ticked();
      const wrong = chosen.filter((q) => !q.x.correct);
      chosen.filter((q) => q.x.correct).forEach((q) => lock(q, 'right'));
      if (wrong.length && checks < 2) {
        wrong.forEach((q) => { q.box.checked = false; q.tr.dataset.ticked = 'false'; });
        zones.setFeedback({ state: 'wrong', verdict: ui.feedback.tryAgain, text: screen.retry });
        ctx.secondTry();
        live.textContent = screen.retry;
        sync();
        rows.find((q) => !q.box.disabled)?.box.focus({ preventScroll: true });
        return;
      }
      finish(chosen.map((q) => q.x.n), !wrong.length);
    }
    function finish(picked, clean) {
      over = true;
      rows.forEach((q) => {
        if (q.x.correct) { q.box.checked = true; lock(q, picked.includes(q.x.n) ? 'right' : 'shown'); q.tag.hidden = false; }
        else { q.box.checked = false; lock(q, 'plain'); }
        q.tr.dataset.ticked = String(q.box.checked);
      });
      check.hidden = true;
      selCount.textContent = screen.doneLabel || '';
      if (!ctx.revisit && picked) ctx.answer({ trackingId, response: [...picked].sort((a, b) => a - b).map((n) => String.fromCharCode(96 + screen.rows.findIndex((x) => x.n === n) + 1)).join(','), result: clean ? 'correct' : 'wrong' });
      zones.setFeedback(clean ? { state: 'correct', verdict: '', text: screen.feedbackCorrect } : { state: 'neutral', verdict: screen.shownLabel || ui.feedback.revealedPlaces, text: screen.feedbackCorrect });
      ctx.complete();
      ctx.unlockNext({ focus: !ctx.revisit });
    }
    sync();
    if (ctx.revisit) { // coming back: the learner's own sent rows ("d,e"); a right row they missed is marked as shown
      const a = ctx.firstAnswer?.(trackingId), sent = a?.result === 'wrong' ? String(a.response || '').split(',') : null;
      finish(rows.filter((q, i) => (sent ? sent.includes(String.fromCharCode(97 + i)) : q.x.correct)).map((q) => q.x.n), !sent);
    }
    return { unmount() {} };
  },
};
