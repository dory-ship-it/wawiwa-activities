// DM M8 L8's own screen type breakDown (F2; sketch F2 seen by Noy, 28 Dec 2026, rebuilt after two cold readers): one report, two whole
// bars (who saw the ad, who clicked). Each "Break down by" button splits both; where the bars look alike the button explains
// nothing, and one button shows two different bars. That one opens Next. The deck gives no numbers, so there are none. Not scored.
// Content: card { tag, title }, labels { by, saw, clicked, ask }, views [{ id, label, saw [{ name, w, tone, img }], clicked [same],
// line, answer }], final { instruction }, keyLine, needLabel. A part too narrow for its name is named under the bar.
// Look: lesson.css, l8-bd.
import { h } from '../src/util.js?v=86810be0';
import { spot } from './hand.js?v=86810be0';

export const breakDown = {
  mount(ctx) {
    const { screen } = ctx, L = screen.labels;
    let done = false;
    const bars = { saw: h('div', { class: 'l8-bd-bar' }), clicked: h('div', { class: 'l8-bd-bar' }) }, under = h('p', { class: 'l8-bd-under' });
    const key = h('p', { class: 'l8-key', dataset: { on: 'false' } }, screen.keyLine), live = h('p', { class: 'w-sr-only', 'aria-live': 'polite' });
    const say = (t) => { const s = document.querySelector('.w-main .w-head-action'); if (s) s.textContent = t; live.textContent = t; };
    const draw = (k, parts) => bars[k].replaceChildren(...parts.map((p) => {
      const el = h('div', { class: 'l8-bd-part', dataset: { tone: p.tone } }, ...(p.img && p.w > 25 ? [h('img', { src: p.img, alt: '' })] : []), h('b', {}, p.w >= 12 ? p.name : ''));
      el.style.width = p.w + '%'; return el;
    }));
    const tabs = screen.views.map((v) => { const b = h('button', { class: 'l8-bd-tab', type: 'button', 'aria-pressed': 'false', dataset: { id: v.id } }, v.label); b.addEventListener('click', () => show(v, true)); return b; });
    function show(v, user) {
      tabs.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === v.id)));
      draw('saw', v.saw); draw('clicked', v.clicked);
      under.replaceChildren(...v.clicked.filter((p) => p.w < 12).map((p) => h('span', {}, p.name)));
      ctx.zones.instruction.textContent = v.answer ? screen.final.instruction : screen.instruction;
      say(v.line); key.dataset.on = String(!!v.answer);
      if (v.answer && !done) { done = true; if (user) ctx.complete(); ctx.unlockNext({ focus: false }); }
    }
    const g = !ctx.revisit ? ctx.ghost({ type: 'choice', steps: () => tabs.map((b) => spot(b)) }) : null;
    ctx.shell({ name: 'breakDown', kind: 'stage', head: { action: screen.lead, tools: [g ? g.button : null] }, body: [h('div', { class: 'l8-bdw' }, h('div', { class: 'l8-bd', dataset: { interaction: '' } },
      h('header', {}, h('div', {}, h('small', {}, screen.card.tag), h('h2', {}, screen.card.title)), h('div', { class: 'l8-bd-tabs', role: 'group', 'aria-label': L.by }, h('span', {}, L.by), tabs)),
      h('h3', {}, L.saw), bars.saw, h('h3', {}, L.clicked), bars.clicked, under), key, live)], feedback: false });
    ctx.zones.setHintVisible?.(false);
    if (ctx.revisit) show(screen.views.find((v) => v.answer), false);
    else { ['saw', 'clicked'].forEach((k) => draw(k, [{ name: L.ask, w: 100, tone: 'ask' }])); ctx.need(screen.needLabel); }
    return { unmount() {} };
  },
  words(screen) {
    const L = screen.labels;
    return [['report', [screen.lead, screen.card.tag, screen.card.title, L.by, L.saw, L.clicked, ...screen.views.map((v) => v.label)]],
      ...screen.views.map((v) => [v.id, [v.line, screen.card.title, ...v.saw.map((p) => p.name), ...v.clicked.map((p) => p.name)]])];
  },
};
