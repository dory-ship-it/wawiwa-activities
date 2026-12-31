// DM M5 L3's own screen type toolCards (F1; Noy's round 2, 22 Dec 2026: "at the fifth an extra row opens... nicer, more
// impressive cards"; then "a picture of the tool instead of an icon"). Five tall cards of one size, each with the tool's
// own logo (Noy, 22 Dec 2026: the real logo of each tool, they all exist); a click turns the card in place, nothing moves.
// Search Console is the one that stands out. All five turned: Next. Not tracked.
// Content: tools [{ id, name, tone, logo (a file), text, key }], labels { turn, mark },
// needLabel. Look: lesson.css, m5-tk.
import { h } from '../src/util.js?v=067b144d';
import { spot } from './hand.js?v=067b144d';

export const toolCards = {
  mount(ctx) {
    const { screen, ui } = ctx;
    const L = screen.labels, seen = new Set(ctx.revisit ? screen.tools.map((t) => t.id) : []);
    const cards = screen.tools.map((t) => {
      const shot = h('span', { class: 'm5-tk-shot', 'aria-hidden': 'true' }, h('img', { src: t.logo, alt: '' }));
      const b = h('button', { class: 'm5-tk-card', type: 'button', 'aria-expanded': String(!!ctx.revisit), dataset: { tool: t.id, tone: t.tone, open: String(!!ctx.revisit) } },
        shot, h('span', { class: 'm5-tk-name' }, t.name), h('span', { class: 'm5-tk-back' }, h('span', {}, t.text), t.key ? h('b', {}, t.key) : null), h('span', { class: 'm5-tk-turn' }, L.turn));
      b.addEventListener('click', () => {
        if (b.dataset.open === 'true') return;
        b.dataset.open = 'true'; b.setAttribute('aria-expanded', 'true'); seen.add(t.id);
        if (seen.size === screen.tools.length) { ctx.complete(); ctx.unlockNext({ focus: false }); }
      });
      return b;
    });
    const g = !ctx.revisit && !ctx.screen.ghost?.obvious ? ctx.ghost({ type: 'turn', steps: () => [spot(cards[0], 0.6, 0.75)] }) : null;
    ctx.shell({ name: 'toolCards', head: { context: screen.context || null, action: screen.lead || null, tools: [g ? g.button : null] }, body: [h('div', { class: 'm5-tk', role: 'group', 'aria-labelledby': 'w-instruction', dataset: { interaction: '' } }, cards), L.mark ? h('p', { class: 'm5-mark' }, L.mark) : null], feedback: false });
    ctx.zones.setHintVisible?.(false);
    if (ctx.revisit) ctx.unlockNext({ focus: false }); else ctx.need(screen.needLabel || ui.footer.need?.default);
    return { unmount() {} };
  },
  words(screen) { return [['all', [screen.context, screen.lead, ...screen.tools.flatMap((t) => [t.name, t.text, t.key])]]]; },
};
