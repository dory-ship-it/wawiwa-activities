// DM M4 L1's own screen type stepper (A3; sketch a3m approved by Noy, 20 Dec 2026, in place of the dimension map: "not a
// good screen, there are other solutions for a lot of text"; LAY-42): one step at a time, big. On top, the track of all the
// steps (it ends where the steps end); in the middle, the step's icon in a large ring, its name, what the machine does and,
// in one pill, what it left for you; under it, a meter of who pulls the levers that moves toward the machine with each step.
// "Next step" moves on; a click on the track opens any step already reached. Next when the last step was opened; then the
// key line. Not tracked.
// DM M6 L2 (A1): the meter only when labels.machine names it; a node with today: true says labels.today over its name.
// Content: nodes [{ id, n, name, short, icon, question (what the machine does), insight (what it left for you) }], instruction,
// keyLine, labels { left, you, machine, next }. Look: lesson.css, m4-sp.
import { h } from '../src/util.js?v=0d37469f';
import { icon } from '../src/icons.js?v=0d37469f';
import { glyph } from '../src/icons.js?v=0d37469f';

export const stepper = {
  mount(ctx) {
    const { screen, ui } = ctx;
    const L = screen.labels || {};
    const nodes = screen.nodes;
    let cur = 0, reached = 0;
    const segs = nodes.map((nd, i) => {
      const b = h('button', { class: 'm4-sp-seg', type: 'button', dataset: { i: String(i) }, 'aria-label': `${nd.n} ${nd.short || nd.name}${nd.today ? ' ' + L.today : ''}` }, h('i', { 'aria-hidden': 'true' }), h('span', {}, nd.short || nd.name, nd.today ? ' ' : null, nd.today ? h('em', {}, L.today) : null));
      b.addEventListener('click', () => { if (i <= reached) show(i); });
      return b;
    });
    const ring = h('span', { class: 'm4-sp-ring', 'aria-hidden': 'true' });
    const num = h('span', { class: 'm4-sp-n' }), name = h('h2', { class: 'm4-sp-name' }), does = h('p', { class: 'm4-sp-does' }), left = h('b', {});
    const card = h('div', { class: 'm4-sp-step', 'aria-live': 'polite' }, ring,
      h('div', { class: 'm4-sp-txt' }, num, name, does, h('p', { class: 'm4-sp-left' }, h('small', {}, L.left), left)));
    const knob = h('i', { class: 'm4-sp-knob', 'aria-hidden': 'true' });
    const meter = !L.machine ? null : h('div', { class: 'm4-sp-meter', 'aria-hidden': 'true' }, h('span', {}, L.you), h('div', { class: 'm4-sp-bar' }, knob), h('span', {}, L.machine));
    const nextBtn = h('button', { class: 'm4-sp-next', type: 'button' }, h('span', {}, L.next), glyph('g-arrow', { size: 18 }));
    nextBtn.addEventListener('click', () => { if (cur < nodes.length - 1) show(cur + 1); });
    const key = screen.keyLine ? h('p', { class: 'm4-sp-key', hidden: true }, screen.keyLine) : null;
    let done = false;
    function show(i) {
      cur = i; reached = Math.max(reached, i);
      const nd = nodes[i];
      segs.forEach((s, k) => { s.dataset.state = k === i ? 'now' : k <= reached ? 'done' : 'next'; s.disabled = k > reached; if (k === i) s.setAttribute('aria-current', 'step'); else s.removeAttribute('aria-current'); });
      ring.replaceChildren(icon(nd.icon, { size: 52 }));
      num.textContent = (L.step || '{n}').replace('{n}', nd.n); card.dataset.today = String(!!nd.today); name.textContent = nd.name; does.textContent = nd.question; left.textContent = nd.insight;
      const p = nodes.length > 1 ? 8 + (84 * i) / (nodes.length - 1) : 50;
      meter?.style.setProperty('--p', p + '%');
      nextBtn.hidden = i === nodes.length - 1; nextBtn.parentElement.hidden = !meter && nextBtn.hidden;
      if (reached === nodes.length - 1 && !done) {
        done = true;
        if (key) key.hidden = false;
        ctx.complete(); ctx.unlockNext({ focus: false });
      } else if (!done) ctx.need(screen.needLabel || ui.footer.need?.default);
    }
    // (Noy, 20 Dec 2026: one place for the eye) the step, the meter and Next step in one card; the track small above it;
    // the key line under the card once the last step is open
    const panel = h('div', { class: 'm4-sp-panel' }, card, h('div', { class: 'm4-sp-low' }, meter, nextBtn));
    const track = h('nav', { class: 'm4-sp-track', 'aria-label': screen.instruction }, segs);
    track.style.setProperty('--n', nodes.length);
    ctx.shell({ name: 'stepper', head: { context: screen.context || null, action: screen.lead || null }, body: [h('div', { class: 'm4-sp' }, track, panel, key)], feedback: false });
    ctx.zones.setHintVisible?.(false);
    if (ctx.revisit) { reached = nodes.length - 1; done = true; if (key) key.hidden = false; ctx.unlockNext({ focus: false }); }
    show(0);
    return { unmount() {} };
  },
  words(screen) { const L = screen.labels || {}; return screen.nodes.map((n) => [n.name, [screen.context, screen.lead, ...screen.nodes.map((x) => x.short || x.name), n.today ? L.today : (L.step || '').replace('{n}', n.n), n.name, n.question, L.left, n.insight, L.next, screen.keyLine]]); },
};
