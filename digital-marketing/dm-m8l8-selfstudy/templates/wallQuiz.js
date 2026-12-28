// DM M8 L8's own screen type wallQuiz (E5; sketch E5 seen by Noy, 28 Dec 2026, and checked by two cold readers): a thousand messages
// drawn as a wall (sent, opened, clicked) beside one scored choice, one try. Drawn here because the kit's figure card has people
// and pictures only (CRK-03).
// Content: wall { cols, rows, open [cols, rows], click [cols, rows], alt, legend [{ kind, text }] }, options [{ id, label, correct,
// feedback }], verdictWrong, keyLine, hint, needLabel. Look: lesson.css, l8-wq.
import { h } from '../src/util.js?v=e80c63b7';
import { letter } from '../src/tracking/index.js?v=e80c63b7';
import { arrowNav, paintAnswer } from '../src/templates/stage.js?v=e80c63b7';
import { checkButton } from '../src/templates/decision.js?v=e80c63b7';

export const wallQuiz = {
  mount(ctx) {
    const { screen, ui, zones } = ctx, W = screen.wall, O = screen.options, tid = screen.tracking[0].id;
    const kind = (i) => { const c = i % W.cols, r = Math.floor(i / W.cols); return c < W.click[0] && r < W.click[1] ? 'click' : c < W.open[0] && r < W.open[1] ? 'open' : 'sent'; };
    const wall = h('div', { class: 'l8-wq-wall', role: 'img', 'aria-label': W.alt }, Array.from({ length: W.cols * W.rows }, (_, i) => h('i', { dataset: { k: kind(i) } })));
    const btns = O.map((o, i) => h('button', { class: 'w-opt w-ans', type: 'button', dataset: { id: o.id, letter: letter(i) } }, h('span', { class: 'w-opt-mark w-ans-mark' }), h('span', { class: 'w-opt-label' }, o.label)));
    const group = h('div', { class: 'w-options w-ans-list w-ans-cols-1', role: 'group', 'aria-label': screen.lead }, btns);
    arrowNav(group);
    const key = h('p', { class: 'l8-key', dataset: { on: 'false' } }, screen.keyLine);
    let pick = -1, over = false;
    const check = checkButton(ui, ui.buttons.check, () => {
      if (pick < 0 || over) return;
      ctx.answer({ trackingId: tid, response: letter(pick), result: O[pick].correct ? 'correct' : 'wrong' });
      settle(pick, true);
    }, screen.needLabel);
    btns.forEach((b, i) => b.addEventListener('click', () => { if (over) return; pick = i; btns.forEach((x, j) => x.setAttribute('aria-pressed', String(j === i))); check.disabled = false; }));
    function settle(i, live) {
      over = true; const r = O.findIndex((o) => o.correct);
      btns.forEach((b, j) => { b.removeAttribute('aria-pressed'); paintAnswer(b, j === r ? 'correct' : j === i ? 'wrong' : '', ui); b.setAttribute('aria-disabled', 'true'); });
      zones.setTool();
      zones.setFeedback(i === r ? { state: 'correct', text: O[i].feedback } : { state: 'wrong', verdict: screen.verdictWrong, text: O[i].feedback });
      key.dataset.on = 'true'; ctx.complete(); ctx.unlockNext({ focus: live });
    }
    ctx.shell({ name: 'wallQuiz', head: { action: screen.lead }, body: [h('div', { class: 'l8-wq' },
      h('figure', { class: 'l8-wq-fig' }, h('div', { class: 'l8-wq-box' }, wall, h('b', { 'aria-hidden': 'true' })), h('figcaption', {}, W.legend.map((x) => h('span', { dataset: { k: x.kind } }, x.text)))),
      h('div', { class: 'l8-wq-ask', dataset: { interaction: '' } }, group, zones.band), key)], feedback: false });
    zones.setHintVisible?.(false); zones.setFeedback({ state: 'hint', text: screen.hint });
    if (ctx.revisit) { const a = ctx.firstAnswer?.(tid), i = a ? O.findIndex((_, j) => letter(j) === a.response) : -1; settle(i < 0 ? O.findIndex((o) => o.correct) : i, false); }
    else { zones.setTool(check); check.disabled = true; ctx.need(screen.needLabel); }
    return { unmount() {} };
  },
  words(screen) { return [['wall', [screen.lead, ...screen.wall.legend.map((x) => x.text), ...screen.options.map((o) => o.label)]]]; },
};
