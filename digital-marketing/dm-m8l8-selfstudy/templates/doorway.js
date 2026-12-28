// DM M8 L8's own screen type doorway (C2; sketch C2 seen by Noy, 28 Dec 2026, and checked by two cold readers): every box of
// LinkedIn's audience step is a door. A press adds a value to a door (more people get in) or adds a door (fewer do); who stands
// inside is worked out from the doors, never written by hand. Not scored.
// Content: doors [{ name, values }], people [{ img, name, note, has: { door name: value } }], moves [{ id, label, done, door,
// value, add }], lines { "size": line, "size,software": line } (by the order of presses), labels { out, in, or, and }, keyLine.
// Look: lesson.css, l8-dw.
import { h, reducedMotion } from '../src/util.js?v=9acb0f6f';
import { spot } from './hand.js?v=9acb0f6f';

export const doorway = {
  mount(ctx) {
    const { screen } = ctx, L = screen.labels, order = [];
    const doors = screen.doors.map((d) => ({ name: d.name, values: [...d.values] }));
    let inside = null;
    const passes = (p) => doors.every((d) => d.values.includes(p.has[d.name]));
    const cards = screen.people.map((p) => h('li', { class: 'l8-dw-p' }, h('img', { src: p.img, alt: '' }), h('div', {}, h('b', {}, p.name), h('small', {}, p.note))));
    const out = h('ul', { class: 'l8-dw-list' }), inn = h('ul', { class: 'l8-dw-list' }), wall = h('div', { class: 'l8-dw-wall' });
    const key = h('p', { class: 'l8-key', dataset: { on: 'false' } }, screen.keyLine);
    const live = h('p', { class: 'w-sr-only', 'aria-live': 'polite' });
    const acts = screen.moves.map((m) => { const b = h('button', { class: 'l8-btn', type: 'button', dataset: { move: m.id } }, m.label); b.addEventListener('click', () => press(m, b)); return b; });
    const actRow = h('div', { class: 'l8-dw-acts' }, acts);
    const say = (t) => { const s = document.querySelector('.w-main .w-head-action'); if (s) s.textContent = t; live.textContent = t; };
    function paint(fresh) {
      wall.replaceChildren(...doors.flatMap((d, i) => {
        const isNew = (v) => String(fresh?.door === d.name && (!fresh.value || fresh.value === v));
        const el = h('div', { class: 'l8-dw-door' }, h('small', {}, d.name), h('div', {}, d.values.flatMap((v, k) => [...(k ? [h('em', {}, L.or)] : []), h('b', { dataset: { fresh: isNew(v) } }, v)])));
        return i ? [h('span', { class: 'l8-dw-and' }, L.and), el] : [el];
      }));
      wall.dataset.n = String(doors.length);
      const now = screen.people.map(passes), was = inside;
      cards.forEach((c, i) => {
        const moved = !!was && was[i] !== now[i];
        c.dataset.in = String(now[i]); c.dataset.moved = String(moved); (now[i] ? inn : out).append(c);
        if (moved && !reducedMotion()) c.animate([{ opacity: 0, transform: `translateX(${now[i] ? -90 : 90}px)` }, { opacity: 1, transform: 'none' }], { duration: 650, easing: 'cubic-bezier(.2,.8,.2,1)' });
      });
      inside = now;
    }
    function press(m, b) {
      if (order.includes(m.id)) return;
      order.push(m.id); b.disabled = true; b.textContent = m.done;
      if (m.add) doors.push({ name: m.door, values: [m.value] }); else doors.find((d) => d.name === m.door).values.push(m.value);
      paint({ door: m.door, value: m.add ? null : m.value }); say(screen.lines[order.join(',')]);
      if (order.length === screen.moves.length) { actRow.hidden = true; key.dataset.on = 'true'; ctx.complete(); ctx.unlockNext({ focus: false }); }
    }
    const g = !ctx.revisit ? ctx.ghost({ type: 'choice', steps: () => [spot(acts[0])] }) : null;
    ctx.shell({ name: 'doorway', head: { action: screen.lead, tools: [g ? g.button : null] }, body: [h('div', { class: 'l8-dw', dataset: { interaction: '' } },
      h('section', { class: 'l8-dw-side' }, h('h2', {}, L.out), out), wall, h('section', { class: 'l8-dw-side' }, h('h2', {}, L.in), inn),
      h('div', { class: 'l8-dw-foot' }, actRow, key), live)], feedback: false });
    ctx.zones.setHintVisible?.(false);
    paint();
    if (ctx.revisit) screen.moves.forEach((m, i) => press(m, acts[i])); else ctx.need(screen.needLabel);
    return { unmount() {} };
  },
  words(screen) {
    const L = screen.labels;
    return [['doors', [screen.lead, L.out, L.in, ...screen.people.flatMap((p) => [p.name, p.note]), ...screen.doors.flatMap((d) => [d.name, ...d.values])]]];
  },
};
