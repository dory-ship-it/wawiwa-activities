// DM M5 L3's own screen type whoSearches (D3; Noy's round 2, 22 Dec 2026: "the same interaction again? sleepy"). One search box
// and the people behind it. The learner slides from one kind of keyword to the other: the query types itself anew, the crowd
// thins from many people who say little to a few who say exactly what they want, and the three meters move. Both ends seen:
// the key line, Next. Not tracked.
// Content: kinds [{ id, name, query, say, people (how many are lit), meters [3 numbers 0 to 100], words [3] }] (two), meters
// [3 labels], labels { slider }, keyLine, needLabel. Look: lesson.css, m5-ws.
import { h, reducedMotion } from '../src/util.js?v=29cc3d27';
import { slide } from './hand.js?v=29cc3d27';
import { icon } from '../src/icons.js?v=29cc3d27';

const NS = 'http://www.w3.org/2000/svg';
const N = 40;

export const whoSearches = {
  mount(ctx) {
    const { screen, ui } = ctx;
    const K = screen.kinds, seen = new Set();
    let typing = 0;
    const query = h('span', { class: 'm5-ws-q' });
    const say = h('p', { class: 'm5-ws-say' });
    const crowd = document.createElementNS(NS, 'svg');
    crowd.setAttribute('viewBox', '0 0 1040 116'); crowd.setAttribute('class', 'm5-ws-crowd'); crowd.setAttribute('aria-hidden', 'true');
    const people = Array.from({ length: N }, (_, i) => {
      const g = document.createElementNS(NS, 'g');
      g.setAttribute('transform', `translate(${13 + i * 26} 58)`);
      g.innerHTML = '<g class="m5-ws-p"><circle cx="0" cy="-32" r="9"/><path d="M0-20c-8 0-11 5-11 11v16h5l2 24h8l2-24h5v-16c0-6-3-11-11-11z"/></g>';
      crowd.append(g); return g;
    });
    const range = h('input', { class: 'm5-range', type: 'range', min: '0', max: '1', step: '1', value: '0', 'aria-label': screen.labels.slider });
    const ends = K.map((k, i) => { const b = h('button', { class: 'm5-ys-stop', type: 'button', tabindex: '-1', dataset: { i: String(i) } }, k.name); b.addEventListener('click', () => { range.value = String(i); paint(true); }); return b; });
    const meters = screen.meters.map((m) => { const bar = h('i', {}), word = h('b', {}); return { bar, word, el: h('li', {}, h('span', {}, m), h('span', { class: 'm5-ws-bar', 'aria-hidden': 'true' }, bar), word) }; });
    const key = h('p', { class: 'm5-key', hidden: true }, screen.keyLine);
    function type(text, live) {
      clearInterval(typing);
      if (!live || reducedMotion()) { query.textContent = text; return; }
      let i = 0; query.textContent = '';
      typing = setInterval(() => { i += 2; query.textContent = text.slice(0, i); if (i >= text.length) clearInterval(typing); }, 28);
    }
    function paint(live) {
      const i = Number(range.value), k = K[i];
      range.style.setProperty('--p', `${i * 100}%`); range.setAttribute('aria-valuetext', `${k.name}: ${k.query}`);
      ends.forEach((b, j) => { b.dataset.on = String(i === j); });
      type(k.query, live); say.textContent = k.say;
      const step = N / k.people;
      const lit = new Set(Array.from({ length: k.people }, (_, j) => (k.people > 10 ? Math.floor(j * step) : Math.round(N / 2 - k.people + j * 2))));
      people.forEach((g, j) => { g.dataset.lit = String(lit.has(j)); g.dataset.near = String(lit.has(j) && k.people <= 10); });
      meters.forEach((m, j) => { m.bar.style.setProperty('--v', `${k.meters[j]}%`); m.word.textContent = k.words[j]; });
      seen.add(k.id);
      if (seen.size === K.length && key.hidden) { key.hidden = false; if (!ctx.revisit) ctx.complete(); ctx.unlockNext({ focus: false }); }
    }
    range.addEventListener('input', () => paint(true));
    const g = !ctx.revisit && !ctx.screen.ghost?.obvious ? ctx.ghost({ type: 'people', steps: () => slide(range) }) : null;
    ctx.shell({ name: 'whoSearches', head: { context: screen.context || null, action: screen.lead || null, tools: [g ? g.button : null] },
      body: [h('div', { class: 'm5-ws', dataset: { interaction: '' } },
        h('div', { class: 'm5-ws-box' }, icon('search', { size: 26 }), query), say, crowd,
        h('div', { class: 'm5-ys-line' }, range, h('div', { class: 'm5-ys-stops' }, ends)),
        h('ul', { class: 'm5-ws-meters', 'aria-live': 'polite' }, meters.map((m) => m.el)), key)], feedback: false });
    ctx.zones.setHintVisible?.(false);
    if (ctx.revisit) seen.add(K[0].id).add(K[1].id); else ctx.need(screen.needLabel || ui.footer.need?.default);
    paint(false);
    return { unmount() { clearInterval(typing); } };
  },
  words(screen) { return screen.kinds.map((k) => [k.id, [screen.context, screen.lead, k.query, k.say, ...screen.kinds.map((x) => x.name), ...screen.meters, ...k.words, screen.keyLine]]); },
};
