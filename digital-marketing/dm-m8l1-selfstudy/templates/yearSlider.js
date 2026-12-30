// DM M5 L3's own screen type yearSlider (B4; Noy's round 2, 22 Dec 2026: "boring animation, too simple a design"). One search
// page holding the rich result types as tiles; the learner moves a year line (a real range input, three stops) and sees the
// types Google stopped fall out of the page, each stamped with its year. At the last stop: the key line, Next. Not tracked.
// DM M8 L1: a type may carry `since` (the stop it appears at): its place is empty before, and it is stamped labels.fresh then.
// Content: years [{ id, label, say }], types [{ name, icon, gone (index of the stop it is gone from, or none) }],
// labels { slider, url, gone ("Stopped {when}") }, keyLine, needLabel. Look: lesson.css, m5-ys.
import { h, fmt } from '../src/util.js?v=b3d5347e';
import { drag } from './hand.js?v=b3d5347e';
import { icon } from '../src/icons.js?v=b3d5347e';

export const yearSlider = {
  mount(ctx) {
    const { screen, ui } = ctx;
    const S = screen.years, L = screen.labels, last = S.length - 1;
    const range = h('input', { class: 'm5-range', type: 'range', min: '0', max: String(last), step: '1', value: ctx.revisit ? String(last) : '0', 'aria-label': L.slider });
    const labels = S.map((s, i) => { const b = h('button', { class: 'm5-ys-stop', type: 'button', tabindex: '-1', dataset: { i: String(i) } }, s.label); b.addEventListener('click', () => { range.value = String(i); paint(); }); return b; });
    const say = h('p', { class: 'm5-ys-say', 'aria-live': 'polite' });
    const tiles = screen.types.map((t) => {
      const stamp = h('span', { class: 'm5-ys-stamp' });
      return { t, stamp, el: h('li', { class: 'm5-ys-tile' }, icon(t.icon, { size: 26 }), h('b', {}, t.name), stamp) };
    });
    const key = h('p', { class: 'm5-key', hidden: true }, screen.keyLine);
    function paint(demo) { // demo: the hand is pulling the handle; the screen follows, and nothing is counted
      const x = Number(range.value), v = Math.round(x);
      range.style.setProperty('--p', `${(x / last) * 100}%`);
      range.setAttribute('aria-valuetext', S[v].label);
      labels.forEach((b, i) => { b.dataset.on = String(i === v); });
      say.textContent = S[v].say;
      tiles.forEach(({ t, el, stamp }) => { const gone = t.gone !== undefined && v >= t.gone; el.dataset.gone = String(gone); stamp.textContent = gone ? fmt(L.gone, { when: S[t.gone].label }) : t.since !== undefined ? L.fresh : ''; el.dataset.fresh = t.since === undefined ? '' : String(v >= t.since); el.setAttribute('aria-hidden', String(t.since !== undefined && v < t.since)); });
      if (demo === true) return;
      if (v === last && key.hidden) { key.hidden = false; if (!ctx.revisit) ctx.complete(); ctx.unlockNext({ focus: false }); }
    }
    range.addEventListener('input', () => paint());
    const pull = drag(range, last, () => paint(true));
    const g = !ctx.revisit ? ctx.ghost({ type: 'year', steps: pull.steps, restore: pull.restore }) : null;
    ctx.shell({ name: 'yearSlider', head: { context: screen.context || null, action: screen.lead || null, tools: [g ? g.button : null] },
      body: [h('div', { class: 'm5-ys', dataset: { interaction: '' } },
        h('div', { class: 'm5-ys-line' }, range, h('div', { class: 'm5-ys-stops' }, labels)),
        h('section', { class: 'm5-win' }, h('div', { class: 'm5-chrome', 'aria-hidden': 'true' }, h('span', { class: 'm5-dots' }, h('i'), h('i'), h('i')), h('span', { class: 'm5-url' }, L.url)),
          say, h('ul', { class: 'm5-ys-grid' }, tiles.map((x) => x.el))), key)], feedback: false });
    ctx.zones.setHintVisible?.(false);
    if (!ctx.revisit) ctx.need(screen.needLabel || ui.footer.need?.default);
    paint();
    return { unmount() {} };
  },
  words(screen) { return [['last', [screen.context, screen.lead, ...screen.years.map((s) => s.label), screen.years.at(-1).say, ...screen.types.map((t) => t.name), screen.keyLine]]]; },
};
