// DM M8 L1's own screen type dayPlaces (D1; on whoLands, DM M5 L3 C4): one customer's day down the left; a click on a moment puts the
// same advertiser's ad in the phone, as it looks in that place (the deck's captures, slides 27 to 29), and names the place and the
// picture shape it needs. All moments seen: the key line, Next. Not tracked.
// Content: lead, moments [{ id, time, doing, app, place, shape, line, img, alt, bar, ink (the status bar's colours), cut (the picture's own old status bar is hidden) }], keyLine, needLabel. Look: lesson.css, m8-dp.
import { h, reducedMotion } from '../src/util.js?v=76c1da86';
import { spot } from './hand.js?v=76c1da86';
import { iphone } from './iphone.js?v=76c1da86';

export const dayPlaces = {
  mount(ctx) {
    const { screen, ui } = ctx;
    const M = screen.moments, seen = new Set(ctx.revisit ? M.map((m) => m.id) : []);
    const img = h('img', { alt: '' }), ip = iphone(img, { cls: 'm8-dp-phone' }), phone = ip.el;
    const app = h('p', { class: 'm8-dp-app' }), place = h('h2', {}), line = h('p', { class: 'm8-dp-line' }), box = h('i', { 'aria-hidden': 'true' }), shapeT = h('span', {});
    const shape = h('p', { class: 'm8-dp-shape' }, box, shapeT);
    const card = h('section', { class: 'm8-dp-card', 'aria-live': 'polite' }, app, place, line, shape);
    const btns = M.map((m) => {
      const b = h('button', { class: 'm8-dp-when', type: 'button', 'aria-pressed': 'false', dataset: { id: m.id } }, h('b', {}, m.time), h('span', {}, m.doing));
      b.addEventListener('click', () => show(m, true));
      return b;
    });
    const key = h('p', { class: 'm8-key', dataset: { on: String(!!ctx.revisit) } }, screen.keyLine);
    function show(m, user) {
      btns.forEach((b) => { const on = b.dataset.id === m.id; b.setAttribute('aria-pressed', String(on)); if (on && user) b.dataset.seen = 'true'; });
      img.src = m.img; img.alt = m.alt; img.dataset.cut = String(!!m.cut); ip.set({ time: m.time, bar: m.bar, ink: m.ink, foot: m.foot }); app.textContent = m.app; place.textContent = m.place; line.textContent = m.line;
      box.dataset.shape = m.shape.id; shapeT.textContent = m.shape.text;
      if (user && !reducedMotion()) { phone.animate([{ transform: 'translateY(16px)', opacity: 0.4 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'ease-out' }); card.animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 320 }); }
      if (user) seen.add(m.id);
      if (user && seen.size === M.length && key.dataset.on === 'false') { key.dataset.on = 'true'; ctx.complete(); ctx.unlockNext({ focus: false }); }
    }
    const g = !ctx.revisit && !ctx.screen.ghost?.obvious ? ctx.ghost({ type: 'day', steps: () => [spot(btns[1], 0.85, 0.6)] }) : null;
    ctx.shell({ name: 'dayPlaces', head: { action: screen.lead, tools: [g ? g.button : null] },
      body: [h('div', { class: 'm8-dp', dataset: { interaction: '' } }, h('div', { class: 'm8-dp-list', role: 'group', 'aria-labelledby': 'w-instruction' }, btns), phone, h('div', { class: 'm8-dp-side' }, card, key))], feedback: false });
    ctx.zones.setHintVisible?.(false);
    show(M[0], true);
    if (ctx.revisit) btns.forEach((b) => { b.dataset.seen = 'true'; }); else ctx.need(screen.needLabel || ui.footer.need?.default);
    if (ctx.revisit) ctx.unlockNext({ focus: false });
    return { unmount() {} };
  },
  words(screen) { const m = screen.moments[0]; return [['day', [screen.lead, ...screen.moments.flatMap((x) => [x.time, x.doing]), m.app, m.place, m.line, m.shape.text, screen.keyLine]]]; },
};
