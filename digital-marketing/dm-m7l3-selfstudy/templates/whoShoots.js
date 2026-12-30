// DM M7 L3's own screen type whoShoots (D3; Noy, 28 Dec 2026, on the poll it replaces: "not understood at all"): the class
// discussion "hire a photographer?" as four real posts of the bakery, one big photo at a time. The learner presses who takes
// it, the photo drops into that side and one line says why; at the end both sides hold photos, which is the slide's own
// answer: most small businesses need both (slides 48, 49). Each choice gets a clear reply: "Good choice" or who fits better,
// and why (Noy, 28 Dec 2026: "I did not understand if there is feedback"). Not scored, not tracked.
// Content: instruction, lead, sides [two: { id, pic (iphone.js svg), name, line, like, fits }], photos [{ id, src, position, title,
// replies { side id: line } }], labels { good, next, last, count ({i} of {n}) }, keyLine, needLabel. Look: lesson.css, m7-ws.
import { h, fmt, reducedMotion } from '../src/util.js?v=7f12b552';
import { glyph, icon } from '../src/icons.js?v=7f12b552';
import { img } from './phoneViews.js?v=7f12b552';
import { svg } from './iphone.js?v=7f12b552';

export const whoShoots = {
  mount(ctx) {
    const { screen } = ctx;
    const S = screen.sides, P = screen.photos, L = screen.labels;
    let i = 0, open = true;
    const shot = h('figure', { class: 'm7-ws-shot' });
    const say = h('p', { class: 'm7-ws-say', 'aria-live': 'polite' });
    const next = h('button', { class: 'w-btn w-btn-primary m7-ws-next', type: 'button', hidden: true, dataset: { action: 'nextPhoto' } });
    const sides = S.map((s) => {
      const held = h('span', { class: 'm7-ws-held', 'aria-hidden': 'true' });
      const el = h('button', { class: 'm7-ws-side', type: 'button', dataset: { id: s.id } }, h('span', { class: 'm7-ws-ic', 'aria-hidden': 'true' }, svg(s.pic, 40)), h('b', {}, s.name), h('span', { class: 'm7-ws-line' }, s.line), held);
      el.addEventListener('click', () => choose(s, el));
      return { s, el, held };
    });
    const foot = h('div', { class: 'm7-ws-foot' }, say, next);
    const lock = (on) => sides.forEach(({ el }) => { el.setAttribute('aria-disabled', String(on)); });
    function show() {
      const p = P[i];
      open = true; lock(false);
      sides.forEach(({ el }) => { el.dataset.on = 'false'; });
      shot.replaceChildren(img(p.src, p.position), h('figcaption', {}, h('small', {}, fmt(L.count, { i: i + 1, n: P.length })), h('b', {}, p.title)));
      if (!reducedMotion()) shot.animate([{ opacity: 0, transform: 'translateX(-26px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'ease-out' });
      delete foot.dataset.reply; say.textContent = ''; next.hidden = true;
      ctx.need(screen.needLabel);
    }
    function choose(s, el) {
      if (!open) return;
      open = false; lock(true); el.dataset.on = 'true';
      const p = P[i], a = shot.getBoundingClientRect(), good = s.id === p.best, fit = sides.find((x) => x.s.id === p.best);
      if (!good) fit.el.dataset.on = 'fits'; // the photo lands on the side it fits, so the picture says what the reply says
      const t = img(p.src, p.position); fit.held.append(t);
      if (!reducedMotion()) { const b = t.getBoundingClientRect(), k = b.width / t.offsetWidth || 1; t.animate([{ transform: `translate(${(a.left - b.left) / k}px, ${(a.top - b.top) / k}px) scale(3)`, opacity: 0.4 }, { transform: 'none', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)' }); }
      foot.dataset.reply = good ? 'good' : 'other';
      say.replaceChildren(h('b', {}, good ? glyph('g-check', { size: 20 }) : icon('lightbulb', { size: 22 }), good ? L.good : fit.s.fits), p.replies[s.id]);
      next.hidden = false; next.textContent = i < P.length - 1 ? L.next : L.last; next.focus({ preventScroll: true });
    }
    function end(live) {
      open = false; lock(true);
      sides.forEach(({ s, el }) => { el.dataset.on = 'end'; el.querySelector('.m7-ws-line').textContent = s.like; });
      box.dataset.end = 'true';
      delete foot.dataset.reply; next.hidden = true; say.textContent = screen.keyLine; say.dataset.key = 'true';
      if (live) ctx.complete();
      ctx.unlockNext({ focus: live });
    }
    next.addEventListener('click', () => { i += 1; if (i < P.length) { show(); sides[0].el.focus({ preventScroll: true }); } else end(true); });
    const g = !ctx.revisit ? ctx.ghost({ type: 'choice', steps: () => [{ el: sides[0].el, sweep: true }, { el: sides[1].el, sweep: true }] }) : null;
    const box = h('div', { class: 'm7-ws', dataset: { interaction: '' } }, shot, h('div', { class: 'm7-ws-side-by' }, sides.map((x) => x.el)), foot);
    ctx.shell({ name: 'whoShoots', kind: 'stage', head: { action: screen.lead || null, tools: [g ? g.button : null] }, body: [box], feedback: false });
    ctx.zones.setHintVisible?.(false);
    if (ctx.revisit) { P.forEach((p) => { const best = sides.find((x) => x.s.id === p.best) || sides[0]; best.held.append(img(p.src, p.position)); }); i = P.length; end(false); }
    else show();
  },
  words(screen) { const all = [screen.lead, ...screen.sides.flatMap((s) => [s.name, s.line])]; return [...screen.photos.map((p) => [p.id, [...all, p.title, screen.labels.good, Object.values(p.replies)[0]]]), ['end', [screen.lead, ...screen.sides.flatMap((s) => [s.name, s.like]), screen.keyLine]]]; },
};
