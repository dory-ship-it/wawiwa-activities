// DM M8 L8's own screen type shareQuiz (E5; Noy, 28 Dec 2026: the wall of squares was not clear, make the picture follow the learner's
// answer). Three steps with their numbers, and the people who opened the message drawn one by one. Choosing an answer lights that
// share of them; after Check the picture says how many people that is. One scored choice, one try.
// Content: steps [{ icon, n, text }], wall { n, title, alt, start, tryLine, doneLine }, options [{ id, label, share, correct, feedback, count }],
// verdictWrong, keyLine, hint, needLabel. Look: lesson.css, l8-wq.
import { h } from '../src/util.js?v=94a85a0a';
import { icon } from '../src/icons.js?v=94a85a0a';
import { letter } from '../src/tracking/index.js?v=94a85a0a';
import { arrowNav, paintAnswer } from '../src/templates/stage.js?v=94a85a0a';
import { checkButton } from '../src/templates/decision.js?v=94a85a0a';
import { stage8, key8 } from './stage8.js?v=94a85a0a';

export const shareQuiz = {
  mount(ctx) {
    const { screen, ui, zones } = ctx, W = screen.wall, O = screen.options, tid = screen.tracking[0].id, key = key8(screen.keyLine);
    const people = Array.from({ length: W.n }, () => h('i', {}, h('b')));
    const wall = h('div', { class: 'l8-wq-wall', role: 'img', 'aria-label': W.alt }, people), cap = h('p', { class: 'l8-wq-cap', 'aria-live': 'polite' }, W.start);
    const btns = O.map((o, i) => h('button', { class: 'w-opt w-ans', type: 'button', dataset: { id: o.id, letter: letter(i) } }, h('span', { class: 'w-opt-mark w-ans-mark' }), h('span', { class: 'w-opt-label' }, o.label)));
    const group = h('div', { class: 'w-options w-ans-list w-ans-cols-1', role: 'group', 'aria-label': screen.lead }, btns);
    arrowNav(group);
    let pick = -1, over = false;
    const check = checkButton(ui, ui.buttons.check, () => { if (pick < 0 || over) return; ctx.answer({ trackingId: tid, response: letter(pick), result: O[pick].correct ? 'correct' : 'wrong' }); settle(pick, true); }, screen.needLabel);
    const s = stage8(ctx, 'shareQuiz', h('div', { class: 'l8-wq' }, h('div', { class: 'l8-wq-fig' }, h('ol', {}, screen.steps.map((x) => h('li', {}, h('span', { 'aria-hidden': 'true' }, icon(x.icon, { size: 28 })), h('b', {}, x.n), x.text))), h('h2', {}, W.title), wall, cap), h('div', { class: 'l8-wq-ask', dataset: { interaction: '' } }, group, zones.band), key));
    const light = (n, k) => people.forEach((p, i) => { p.dataset.on = String(i < n); p.dataset.k = k; });
    btns.forEach((b, i) => b.addEventListener('click', () => { if (over) return; pick = i; btns.forEach((x, j) => x.setAttribute('aria-pressed', String(j === i))); light(Math.round(W.n * O[i].share), 'try'); cap.textContent = W.tryLine.replace('{x}', O[i].label); check.disabled = false; }));
    function settle(i, live) {
      over = true; const r = O.findIndex((o) => o.correct);
      btns.forEach((b, j) => { b.removeAttribute('aria-pressed'); paintAnswer(b, j === r ? 'correct' : j === i ? 'wrong' : '', ui); b.setAttribute('aria-disabled', 'true'); });
      light(Math.round(W.n * O[r].share), 'right'); cap.textContent = i === r ? W.doneLine : `${O[i].count} ${W.doneLine}`; cap.dataset.done = 'true';
      zones.setTool(); zones.setFeedback(i === r ? { state: 'correct', text: O[i].feedback } : { state: 'wrong', verdict: screen.verdictWrong, text: O[i].feedback });
      key.dataset.on = 'true'; s.finish(live, live);
    }
    zones.setFeedback({ state: 'hint', text: screen.hint });
    if (ctx.revisit) settle(O.findIndex((o) => o.correct), false); else zones.setTool(check);
    return { unmount() {} };
  },
  words(screen, { opt = (l) => l } = {}) { return [['question', [screen.lead, ...screen.steps.flatMap((x) => [x.n, x.text]), screen.wall.title, ...opt(screen.options.map((o) => o.label))]]]; },
};
