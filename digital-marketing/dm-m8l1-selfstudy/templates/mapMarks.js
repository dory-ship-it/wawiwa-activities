// DM M8 L1's own screen type mapMarks (C2; on pageMarks, DM M4 L1 E3): a drawn city map with the roaster's circle on it. The learner
// marks the areas inside the circle the roaster cannot serve; Check is locked until screen.pick areas are marked. Two checks: the
// first keeps the right marks and takes the wrong ones back; the second (or a clean first) shows every right place with its reason.
// One graded multiple choice (letters in content order; screen.options mirror the spots for the check's key).
// Content: lead, map { src, alt, width, height }, spots [{ id, name, x, y (pin, map units), correct, why }], card { title, lines },
// pick, countLabel, lockedLabel, retry, feedbackCorrect. Look: lesson.css, m8-mm.
import { h, fmt } from '../src/util.js?v=98a0c775';
import { checkButton } from '../src/templates/decision.js?v=98a0c775';
import { groupSteps } from '../src/ghost.js?v=98a0c775';

export const mapMarks = {
  mount(ctx) {
    const { screen, ui, zones } = ctx;
    const M = screen.map, pick = screen.pick, tid = screen.tracking[0].id;
    const letterOf = (id) => String.fromCharCode(97 + screen.spots.findIndex((s) => s.id === id));
    let marked = [], checks = 0, over = false;
    const count = h('b', { class: 'm8-mm-count', 'aria-live': 'polite' });
    const check = checkButton(ui, ui.buttons.check, () => doCheck(), screen.lockedLabel);
    const spots = screen.spots.map((s) => {
      const mark = h('i', { 'aria-hidden': 'true' }), why = h('small', { hidden: true }, s.why || '');
      const b = h('button', { class: 'm8-mm-spot', type: 'button', 'aria-pressed': 'false', dataset: { id: s.id } }, mark, h('span', {}, h('b', {}, s.name), why));
      b.style.left = (s.x / M.width) * 100 + '%'; b.style.top = (s.y / M.height) * 100 + '%';
      b.addEventListener('click', () => toggle(s.id));
      return { s, b, mark, why };
    });
    const map = h('div', { class: 'm8-mm-map', dataset: { interaction: '' } }, h('img', { src: M.src, alt: M.alt }), spots.map((x) => x.b));
    const side = h('aside', { class: 'm8-mm-side' }, h('section', { class: 'm8-mm-card' }, h('h2', {}, screen.card.title), screen.card.lines.map((l) => h('p', {}, l))),
      h('div', { class: 'm8-mm-act' }, count), h('div', { class: 'm8-mm-fb' }, zones.band));
    const g = !ctx.revisit ? ctx.ghost({ type: 'mark', steps: () => groupSteps(spots.map((x) => x.b)) }) : null;
    ctx.shell({ name: 'mapMarks', head: { action: screen.lead, tools: [g ? g.button : null] }, body: [h('div', { class: 'm8-mm' }, map, side)], feedback: false, extra: h('div', { class: 'w-check-dock' }, check) });
    zones.setHintVisible?.(false);
    zones.setFeedback({ state: 'hint', text: screen.hint });
    function paint() {
      spots.forEach((x) => { const on = marked.includes(x.s.id); x.b.setAttribute('aria-pressed', String(on)); if (!over) x.mark.textContent = on ? (x.b.dataset.state === 'right' ? '✓' : '✕') : ''; });
      count.textContent = fmt(screen.countLabel, { n: marked.length, of: pick });
      check.disabled = over || marked.length !== pick;
    }
    function toggle(id) {
      const x = spots.find((y) => y.s.id === id);
      if (over || x.b.dataset.state === 'right') return;
      if (marked.includes(id)) marked = marked.filter((m) => m !== id); else if (marked.length < pick) marked.push(id);
      paint();
    }
    function doCheck() {
      checks += 1;
      const wrong = marked.filter((id) => !screen.spots.find((s) => s.id === id).correct);
      marked.filter((id) => !wrong.includes(id)).forEach((id) => { const x = spots.find((y) => y.s.id === id); x.b.dataset.state = 'right'; });
      if (wrong.length && checks < 2) {
        marked = marked.filter((id) => !wrong.includes(id));
        ctx.secondTry?.();
        zones.setFeedback({ state: 'wrong', verdict: ui.feedback.tryAgain, text: screen.retry });
        paint(); return;
      }
      finish(marked, !wrong.length, true);
    }
    function finish(picked, clean, live) {
      over = true;
      spots.forEach((x) => { const ok = x.s.correct; x.b.dataset.state = ok ? (picked.includes(x.s.id) ? 'right' : 'shown') : 'plain'; const bad = !ok && picked.includes(x.s.id); if (bad) x.b.dataset.state = 'missed'; x.b.disabled = true; x.mark.textContent = ok ? '✓' : bad ? '✕' : ''; x.why.hidden = !ok && !bad; });
      check.hidden = true; count.hidden = true;
      if (live) ctx.answer({ trackingId: tid, response: [...picked].map(letterOf).sort().join(','), result: clean ? 'correct' : 'wrong' });
      zones.setFeedback(clean ? { state: 'correct', text: screen.feedbackCorrect } : { state: 'wrong', verdict: ui.feedback.revealed, text: screen.feedbackCorrect });
      ctx.complete(); ctx.unlockNext({ focus: live });
    }
    paint();
    if (ctx.revisit) { const a = ctx.firstAnswer?.(tid), bad = a?.result === 'wrong'; finish(bad ? screen.spots.filter((s) => String(a.response || '').split(',').includes(letterOf(s.id))).map((s) => s.id) : screen.spots.filter((s) => s.correct).map((s) => s.id), !bad, false); }
    else ctx.need(screen.lockedLabel);
    return { unmount() {} };
  },
  words(screen) { return [['map', [screen.lead, screen.card.title, ...screen.card.lines, ...screen.spots.map((s) => s.name)]]]; },
};
