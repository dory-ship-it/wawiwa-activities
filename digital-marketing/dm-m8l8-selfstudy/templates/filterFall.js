// DM M8 L8's own screen type filterFall (C3; follows EAI M2 L5's wishCard, approved there: a press adds a part). Every filter lowers
// the audience past three marked lines; only the lines carry numbers. Next when nothing is left to run.
// Content: filters [{ id, name }], levels [100, ...] (height in percent after each press), marks [{ at, value, text }], states [{ from
// (presses), say, light: steady | slow | off, text }], startOver, keyLine, needLabel. Look: lesson.css, l8-ff.
import { h } from '../src/util.js?v=86810be0';
import { stage8, key8, btn8 } from './stage8.js?v=86810be0';
import { spot } from './hand.js?v=86810be0';

export const filterFall = {
  mount(ctx) {
    const { screen } = ctx, F = screen.filters, on = new Set(ctx.revisit ? F.map((f) => f.id) : []), key = key8(screen.keyLine);
    const bar = h('i', { class: 'l8-ff-bar' }), light = h('p', { class: 'l8-ff-light', 'aria-live': 'polite' }), again = btn8(screen.startOver, '', { action: 'again' });
    const chips = F.map((f) => { const b = h('button', { class: 'l8-ff-chip', type: 'button', 'aria-pressed': 'false', dataset: { id: f.id } }, h('b', {}, f.name), h('span', {}, f.value));
      b.addEventListener('click', () => { if (on.has(f.id)) return; on.add(f.id); paint(true); }); return b; });
    const gauge = h('div', { class: 'l8-ff-gauge' }, h('div', { class: 'l8-ff-well' }, bar), screen.marks.map((m) => { const x = h('p', { class: 'l8-ff-mark' }, h('b', {}, m.value), h('span', {}, m.text)); x.style.bottom = m.at + '%'; return x; }));
    const s = stage8(ctx, 'filterFall', h('div', { class: 'l8-ff' }, h('section', { class: 'l8-ff-left', dataset: { interaction: '' } }, h('h2', {}, screen.filtersTitle), h('div', { class: 'l8-ff-chips' }, chips), again), h('section', { class: 'l8-ff-right' }, h('h2', {}, screen.gaugeTitle), h('div', { class: 'l8-ff-body' }, gauge, light)), key), { steps: () => [spot(chips[0]), spot(chips[1])] });
    function paint(user) {
      const n = on.size, st = [...screen.states].reverse().find((x) => n >= x.from);
      chips.forEach((b) => { b.setAttribute('aria-pressed', String(on.has(b.dataset.id))); });
      bar.style.height = screen.levels[n] + '%'; bar.dataset.light = light.dataset.light = st.light;
      light.replaceChildren(h('b', {}, st.text), h('span', {}, st.say)); again.hidden = !n;
      if (n === F.length) { key.dataset.on = 'true'; s.finish(user); }
    }
    again.addEventListener('click', () => { on.clear(); paint(false); chips[0].focus({ preventScroll: true }); });
    paint(false);
    return { unmount() {} };
  },
  words(screen) { return [['gauge', [screen.lead, screen.filtersTitle, screen.gaugeTitle, ...screen.filters.flatMap((f) => [f.name, f.value]), ...screen.marks.map((m) => m.value + ' ' + m.text), screen.states[0].text, screen.states[0].say]]]; },
};
