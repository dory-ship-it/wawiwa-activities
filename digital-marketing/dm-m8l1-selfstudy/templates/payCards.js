// DM M8 L1's own screen type payCards (E2; on valueCards, EAI M2 L5 D1): three cards that turn over, one for each way Facebook
// charges. The back draws what one payment buys (a thousand eyes, one click, fifteen seconds of a video) with its one use line.
// A turned card stays turned; all three: the key line, Next. Not tracked.
// Content: lead, cards [{ id, ask, img (the front's photo, Noy, 28 Dec 2026: "the fronts are boring"), icon, name, short, draw (eyes | click | time), big, line }], turn, keyLine. Look: lesson.css, m8-py.
import { h } from '../src/util.js?v=98a0c775';
import { icon, glyph } from '../src/icons.js?v=98a0c775';
import { spot } from './hand.js?v=98a0c775';

const DRAW = {
  eyes: () => h('span', { class: 'm8-py-eyes', 'aria-hidden': 'true' }),
  click: () => h('span', { class: 'm8-py-click', 'aria-hidden': 'true' }, icon('pointer', { size: 74 })),
  time: () => h('span', { class: 'm8-py-time', 'aria-hidden': 'true' }, icon('play', { size: 40 }), h('i')),
};

export const payCards = {
  mount(ctx) {
    const { screen, ui } = ctx;
    const seen = new Set();
    const key = h('p', { class: 'm8-key', dataset: { on: 'false' } }, screen.keyLine);
    const cards = screen.cards.map((c) => {
      const back = h('div', { class: 'm8-py-back', hidden: true }, DRAW[c.draw](), h('b', { class: 'm8-py-big' }, c.big), h('p', { class: 'm8-py-name' }, h('b', {}, c.short), ' ', c.name), h('p', { class: 'm8-py-line' }, c.line));
      const front = h('button', { class: 'm8-py-front', type: 'button', dataset: { id: c.id }, 'aria-label': `${c.ask}. ${screen.turn}` }, h('img', { src: c.img, alt: '' }), h('span', { class: 'm8-py-ic', 'aria-hidden': 'true' }, icon(c.icon, { size: 34 })), h('b', {}, c.ask), h('span', { class: 'm8-py-turn' }, screen.turn, ' ', glyph('g-arrow', { size: 16 })));
      const el = h('div', { class: 'm8-py-card', dataset: { id: c.id, open: 'false' } }, front, back);
      const open = (user) => { if (seen.has(c.id)) return; seen.add(c.id); el.dataset.open = 'true'; front.hidden = true; back.hidden = false;
        if (seen.size === screen.cards.length) { key.dataset.on = 'true'; ctx.complete(); ctx.unlockNext({ focus: false }); }
        else if (user) (cards.find((x) => x.el.dataset.open === 'false')?.front)?.focus({ preventScroll: true }); };
      front.addEventListener('click', () => open(true));
      return { el, front, open };
    });
    const g = !ctx.revisit && !ctx.screen.ghost?.obvious ? ctx.ghost({ type: 'open', steps: () => [spot(cards[0].front, 0.5, 0.75)] }) : null;
    ctx.shell({ name: 'payCards', head: { action: screen.lead, tools: [g ? g.button : null] }, body: [h('div', { class: 'm8-py', dataset: { interaction: '' } }, cards.map((c) => c.el)), key], feedback: false });
    ctx.zones.setHintVisible?.(false);
    if (ctx.revisit) cards.forEach((c) => c.open(false)); else ctx.need(screen.needLabel || ui.footer.need?.default);
    return { unmount() {} };
  },
  words(screen) { return [['cards', [screen.lead, ...screen.cards.flatMap((c) => [c.big, c.short, c.name, c.line]), screen.keyLine]]]; },
};
