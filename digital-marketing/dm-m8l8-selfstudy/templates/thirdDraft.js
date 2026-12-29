// DM M8 L8's own screen type thirdDraft (O3; follows DM M5 L3's siteGrow, approved there): three campaign drafts on a desk. Two are
// filled, LinkedIn is an outline; one press fills it with what the learner already has, the next shows where all three go.
// Content: drafts [{ id, name, lesson, lines [] }], fill, send, plan, sayFilled, saySent, needLabel. Look: lesson.css, l8-td.
import { h } from '../src/util.js?v=e6908a2f';
import { stage8, key8, btn8 } from './stage8.js?v=e6908a2f';
import { spot } from './hand.js?v=e6908a2f';

export const thirdDraft = {
  mount(ctx) {
    const { screen } = ctx;
    const last = screen.drafts.length - 1;
    const go = btn8(screen.fill, 'l8-go', { action: 'fill' }), send = btn8(screen.send, 'l8-go', { action: 'send' });
    const cards = screen.drafts.map((d, i) => h('section', { class: 'l8-td-card', dataset: { id: d.id, on: String(i < last) } },
      h('header', {}, h('span', { class: 'l8-td-logo', dataset: { id: d.id }, 'aria-hidden': 'true' }), h('div', {}, h('small', {}, d.lesson), h('h2', {}, d.name))), h('ul', {}, d.lines.map((l) => h('li', {}, l)))));
    cards[last].append(go);
    const plan = h('p', { class: 'l8-td-plan', dataset: { on: 'false' } }, screen.plan);
    const s = stage8(ctx, 'thirdDraft', h('div', { class: 'l8-td', dataset: { interaction: '' } }, h('div', { class: 'l8-td-row' }, cards), h('div', { class: 'l8-td-foot' }, send, plan)), { steps: () => [spot(go)] });
    send.hidden = true;
    const fill = (u) => { cards[last].dataset.on = 'true'; go.hidden = true; send.hidden = false; s.title(screen.titleDone); if (u) { s.say(screen.sayFilled); send.focus({ preventScroll: true }); } };
    const end = (u) => { send.hidden = true; plan.dataset.on = 'true'; s.say(screen.saySent); s.finish(u, u); };
    go.addEventListener('click', () => fill(true)); send.addEventListener('click', () => end(true));
    if (ctx.revisit) { fill(false); end(false); }
    return { unmount() {} };
  },
  words(screen) { return [['drafts', [screen.lead, ...screen.drafts.flatMap((d) => [d.name, d.lesson, ...d.lines]), screen.plan]]]; },
};
