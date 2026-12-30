// DM M8 L8's own screen type bidSettings (E1; follows EAI M2 L3's tiers, approved there: a scale from one end to the other). Three
// settings on one small chart: every dot is a result, its height is what it cost. Pressing a setting changes how the dots fall.
// Content: scale { left, right }, axis, settings [{ id, name, title, line, dots [[x, y]], cap, hands }], capLabel, keyLine, needLabel.
// Look: lesson.css, l8-bs. Not scored.
import { h } from '../src/util.js?v=5df64289';
import { stage8, key8, btn8 } from './stage8.js?v=5df64289';
import { spot } from './hand.js?v=5df64289';

export const bidSettings = {
  mount(ctx) {
    const { screen } = ctx, seen = new Set(), key = key8(screen.keyLine), plot = h('div', { class: 'l8-bs-plot', role: 'img' }), title = h('h2'), line = h('p');
    const tabs = screen.settings.map((x) => { const b = h('button', { class: 'l8-bs-tab', type: 'button', 'aria-pressed': 'false', dataset: { id: x.id } }, x.name); b.addEventListener('click', () => show(x, true)); return b; });
    const s = stage8(ctx, 'bidSettings', h('div', { class: 'l8-bs' }, h('div', { class: 'l8-bs-scale' }, h('span', {}, screen.scale.left), h('i', { 'aria-hidden': 'true' }), h('span', {}, screen.scale.right)), h('div', { class: 'l8-bs-tabs', role: 'group', 'aria-label': screen.instruction, dataset: { interaction: '' } }, tabs),
      h('div', { class: 'l8-bs-panel' }, h('div', { class: 'l8-bs-chart' }, h('small', {}, screen.axis), plot), h('div', { class: 'l8-bs-say', 'aria-live': 'polite' }, title, line)), key), { steps: () => tabs.map((b) => spot(b)) });
    function show(x, user) {
      seen.add(x.id); tabs.forEach((b) => { b.setAttribute('aria-pressed', String(b.dataset.id === x.id)); b.dataset.seen = String(seen.has(b.dataset.id)); });
      title.textContent = x.title; line.textContent = x.line; plot.setAttribute('aria-label', x.alt);
      plot.replaceChildren(...x.dots.map(([a, b], i) => { const d = h('i', { class: 'l8-bs-dot', dataset: { hand: String(!!x.hands) } }); d.style.left = a + '%'; d.style.bottom = b + '%'; d.style.setProperty('--i', i); return d; }), ...(x.cap ? [(() => { const c = h('span', { class: 'l8-bs-cap' }, screen.capLabel); c.style.bottom = x.cap + '%'; return c; })()] : []));
      if (seen.size === screen.settings.length) { key.dataset.on = 'true'; s.finish(user); }
    }
    if (ctx.revisit) [...screen.settings].reverse().forEach((x) => show(x, false));
    else show(screen.settings[0], false);
    return { unmount() {} };
  },
  words(screen) { const x = screen.settings[0]; return [['setting', [screen.lead, screen.scale.left, screen.scale.right, screen.axis, ...screen.settings.map((y) => y.name), x.title, x.line, screen.keyLine]]]; },
};
