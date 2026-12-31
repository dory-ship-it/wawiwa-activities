// DM M5 L3's own screen type siteGrow (O4; Noy's round 2, 22 Dec 2026: "a bit boring, no life"). The learner's site grows
// along the course: what they bring (a small site, built), what today adds (the same site, large and complete) and where it
// goes next (the places that show it). Each stage still to come is a dashed outline with its name: a click builds it.
// Content: stages [{ id, title, kind (site | shop | feeds), url, name, photo { src, alt }, lines [{ lead, text } | text] }],
// needLabel. Look: lesson.css, m5-sg. Not tracked.
import { h } from '../src/util.js?v=29cc3d27';
import { spot } from './hand.js?v=29cc3d27';
import { icon } from '../src/icons.js?v=29cc3d27';

const line = (l) => (typeof l === 'string' ? h('li', {}, l) : h('li', {}, h('b', {}, l.lead + ' '), l.text));

export const siteGrow = {
  mount(ctx) {
    const { screen, ui } = ctx;
    const built = new Set(ctx.revisit ? screen.stages.map((s) => s.id) : [screen.stages[0].id]);
    const chrome = (url) => h('div', { class: 'm5-chrome', 'aria-hidden': 'true' }, h('span', { class: 'm5-dots' }, h('i'), h('i'), h('i')), h('span', { class: 'm5-url' }, url));
    const art = (s) => {
      if (s.kind === 'feeds') return h('ul', { class: 'm5-sg-feeds' }, s.lines.map((l) => h('li', { class: 'm5-sg-card' }, h('b', {}, l.lead), h('span', {}, l.text))));
      return h('div', { class: 'm5-win' }, chrome(s.url),
        s.photo ? h('img', { class: 'm5-sg-photo', src: s.photo.src, alt: s.photo.alt }) : null,
        h('div', { class: 'm5-sg-body' }, s.name ? h('p', { class: 'm5-sg-name' }, s.name) : null,
          h('ul', { class: 'm5-sg-list' }, s.lines.map(line))));
    };
    const cols = screen.stages.map((s, i) => {
      const slot = h('div', { class: 'm5-sg-slot' });
      const el = h('section', { class: 'm5-sg-col', dataset: { kind: s.kind } }, h('h2', { class: 'm5-sg-title' }, s.title), slot);
      const paint = (fresh) => {
        const on = built.has(s.id);
        el.dataset.built = String(on);
        if (on) { slot.replaceChildren(art(s)); if (fresh) slot.firstChild.classList.add('m5-in'); return; }
        const b = h('button', { class: 'm5-sg-open', type: 'button', dataset: { stage: s.id } }, icon('plus', { size: 30 }), h('span', {}, s.open));
        b.addEventListener('click', () => {
          built.add(s.id); paint(true);
          if (built.size === screen.stages.length) { ctx.complete(); ctx.unlockNext({ focus: true }); }
          else cols[i + 1]?.el.querySelector('button')?.focus();
        });
        slot.replaceChildren(b);
      };
      return { el, paint };
    });
    const g = !ctx.revisit && !ctx.screen.ghost?.obvious ? ctx.ghost({ type: 'grow', steps: () => [spot(cols.map((c) => c.el.querySelector('button')).find(Boolean) || cols[0].el, 0.5, 0.72)] }) : null;
    ctx.shell({ name: 'siteGrow', head: { context: screen.context || null, action: screen.lead || null, tools: [g ? g.button : null] }, body: [h('div', { class: 'm5-sg', dataset: { interaction: '' }, 'aria-live': 'polite' }, cols.map((c) => c.el))], feedback: false });
    ctx.zones.setHintVisible?.(false);
    cols.forEach((c) => c.paint(false));
    if (ctx.revisit) ctx.unlockNext({ focus: false }); else ctx.need(screen.needLabel || ui.footer.need?.default);
    return { unmount() {} };
  },
  words(screen) {
    return [['all built', [screen.context, screen.lead, ...screen.stages.flatMap((s) => [s.title, s.name, ...s.lines.flatMap((l) => (typeof l === 'string' ? [l] : [l.lead, l.text]))])]]];
  },
};
