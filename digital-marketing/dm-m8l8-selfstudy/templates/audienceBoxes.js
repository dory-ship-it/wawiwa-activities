// DM M8 L8's own screen type audienceBoxes (C2; Noy, 28 Dec 2026: the doors were not clear enough). LinkedIn's audience box on the
// left, six people on the right, each always in the same place. A press adds a value inside a box (more people are in) or a new box
// (fewer are); who is in, how many, and which box stopped the others are worked out from the boxes, never written by hand. Not scored.
// Content: boxes [{ name, values }], people [{ img, name, note, has: { box name: value } }], moves [{ id, box, value, add, label }],
// lines { "size": line, "size,software": line } (by the order of presses), labels, keyLine. Look: lesson.css, l8-ab.
import { h, reducedMotion } from '../src/util.js?v=e08dfcf3';
import { stage8, key8 } from './stage8.js?v=e08dfcf3';
import { spot } from './hand.js?v=e08dfcf3';

export const audienceBoxes = {
  mount(ctx) {
    const { screen } = ctx, L = screen.labels, order = [], key = key8(screen.keyLine);
    const boxes = screen.boxes.map((d) => ({ name: d.name, values: [...d.values] }));
    let before = null;
    const stops = (p) => boxes.find((d) => !d.values.includes(p.has[d.name]));
    const adds = Object.fromEntries(screen.moves.map((m) => { const b = h('button', { class: 'l8-ab-add', type: 'button', dataset: { move: m.id } }, h('span', { 'aria-hidden': 'true' }, '+'), m.label); b.addEventListener('click', () => press(m, true)); return [m.id, b]; }));
    const list = h('div', { class: 'l8-ab-boxes' }), num = h('b', {}), trend = h('em', { hidden: true });
    const cards = screen.people.map((p) => { const why = h('small', {}); return { p, why, el: h('li', { class: 'l8-ab-p' }, h('img', { src: p.img, alt: '' }), h('div', {}, h('b', {}, p.name), why)) }; });
    const s = stage8(ctx, 'audienceBoxes', h('div', { class: 'l8-ab' }, h('div', { class: 'l8-ab-row' },
      h('section', { class: 'l8-ab-panel', dataset: { interaction: '' } }, h('h2', {}, L.panel), list),
      h('section', { class: 'l8-ab-out' }, h('header', {}, h('h2', {}, L.people), num, trend), h('ul', {}, cards.map((c) => c.el)))), key), { steps: () => screen.moves.map((m) => spot(adds[m.id], 0.5, 0.5, { sweep: false })) });
    function paint(fresh) {
      const left = screen.moves.filter((m) => !order.includes(m.id));
      list.replaceChildren(...boxes.flatMap((d, i) => {
        const inside = left.find((m) => !m.add && m.box === d.name);
        const el = h('div', { class: 'l8-ab-box', dataset: { fresh: String(!!fresh?.add && fresh.box === d.name) } }, h('small', {}, d.name),
          h('div', {}, d.values.flatMap((v, k) => [...(k ? [h('i', {}, L.or)] : []), h('b', { dataset: { fresh: String(fresh?.value === v && !fresh.add) } }, v)]), inside ? adds[inside.id] : null));
        return i ? [h('span', { class: 'l8-ab-and' }, L.and), el] : [el];
      }), ...left.filter((m) => m.add).map((m) => adds[m.id]));
      const now = cards.map((c) => stops(c.p)), n = now.filter((x) => !x).length, was = before;
      num.textContent = L.count.replace('{n}', n).replace('{all}', cards.length);
      if (was) { const up = n > was.filter((x) => !x).length; trend.hidden = false; trend.dataset.up = String(up); trend.textContent = up ? L.bigger : L.smaller; }
      cards.forEach((c, i) => {
        const moved = !!was && !was[i] !== !now[i];
        c.el.dataset.in = String(!now[i]); c.el.dataset.moved = String(moved); c.why.textContent = now[i] ? L.stopped.replace('{box}', now[i].name.toLowerCase()) : c.p.note;
        if (moved && !reducedMotion()) c.el.animate([{ transform: 'scale(.92)' }, { transform: 'scale(1.04)' }, { transform: 'none' }], { duration: 520, easing: 'ease-out' });
      });
      before = now;
    }
    function press(m, user) {
      if (order.includes(m.id)) return;
      order.push(m.id);
      if (m.add) boxes.push({ name: m.box, values: [m.value] }); else boxes.find((d) => d.name === m.box).values.push(m.value);
      paint(m); s.say(screen.lines[order.join(',')]);
      const next = screen.moves.find((x) => !order.includes(x.id));
      if (next) { if (user) adds[next.id].focus({ preventScroll: true }); return; }
      key.dataset.on = 'true'; s.finish(user, user);
    }
    paint();
    if (ctx.revisit) screen.moves.forEach((m) => press(m, false));
    return { unmount() {} };
  },
  words(screen) { const L = screen.labels; return [['boxes', [screen.lead, L.panel, L.people, ...screen.people.flatMap((p) => [p.name, p.note]), ...screen.boxes.flatMap((d) => [d.name, ...d.values]), ...screen.moves.map((m) => m.label)]]]; },
};
