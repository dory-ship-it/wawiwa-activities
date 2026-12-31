// DM M8 L8's own screen type turnPair (A3; follows DM M4 L1's photo cards, approved there): the same business, another buyer. A press
// turns the photo and the offer; it can be turned back. Next when each card was turned.
// Content: cards [{ id, name, before { img, alt, text, note }, after { ... } }], turn, back, keyLine, needLabel. Look: lesson.css, l8-tp.
import { h } from '../src/util.js?v=94a85a0a';
import { stage8, key8, btn8 } from './stage8.js?v=94a85a0a';
import { spot } from './hand.js?v=94a85a0a';

export const turnPair = {
  mount(ctx) {
    const { screen } = ctx, seen = new Set(), key = key8(screen.keyLine);
    const cards = screen.cards.map((c) => {
      const img = h('img', { alt: '' }), text = h('b'), note = h('span'), b = btn8(screen.turn, 'l8-go', { id: c.id });
      let on = false;
      const paint = () => { const x = on ? c.after : c.before; img.src = x.img; img.alt = x.alt; text.textContent = x.text; note.textContent = x.note; b.textContent = on ? screen.back : screen.turn; b.classList.toggle('l8-go', !on); el.dataset.on = String(on); };
      const el = h('section', { class: 'l8-tp-card' }, img, h('div', {}, h('h2', {}, c.name), h('p', { 'aria-live': 'polite' }, text, note), b));
      const set = (v, u) => { on = v; if (on) seen.add(c.id); paint(); if (seen.size === screen.cards.length) { key.dataset.on = 'true'; s.finish(u); } };
      b.addEventListener('click', () => set(!on, true));
      return { el, b, set, paint };
    });
    const s = stage8(ctx, 'turnPair', h('div', { class: 'l8-tp' }, h('div', { class: 'l8-tp-row', dataset: { interaction: '' } }, cards.map((x) => x.el)), key), { steps: () => [spot(cards[0].b)] });
    cards.forEach((x) => (ctx.revisit ? x.set(true, false) : x.paint()));
    return { unmount() {} };
  },
  words(screen) { return [['cards', [screen.lead, ...screen.cards.flatMap((c) => [c.name, c.after.text, c.after.note]), screen.keyLine]]]; },
};
