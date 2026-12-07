// pairPlus: the kit's decision "pair" (situations one at a time, a fork into the answers), with one addition (EAI M2 L3,
// C2 and E2; round 3, 25 Nov 2026, Noy: "the finished questions are not identical boxes, and you don't see that the
// third one is done"). When the last situation is answered, it too becomes a done box like the others, so the row ends
// as identical boxes, all ticked. The rest is the template's own (one try, the feedback card, Next).
// Three answers (C2: process, tool, or both paths) get a three-way fork in CSS (lesson.css, "three-way").
import { h } from '../src/util.js?v=963a8c0a';
import { glyph } from '../src/icons.js?v=963a8c0a';
import { decision } from '../src/templates/decision.js?v=963a8c0a';

export const pairPlus = {
  scene: (screen) => decision.scene(screen),
  mount(ctx) {
    const list = ctx.screen.situations;
    let timer = 0;
    const finish = () => {
      const now = ctx.zones.main.querySelector('.w-situation-now');
      if (!now) return;
      const s = list[list.length - 1], o = s.options.find((x) => x.correct);
      now.replaceWith(h('div', { class: 'w-sit-done m-sit-last', role: 'group', 'aria-label': s.doneLabel },
        h('span', { class: 'w-sit-kicker' }, s.doneLabel),
        h('span', { class: 'w-sit-done-answer' }, h('span', { class: 'w-placed-disc', 'aria-hidden': 'true' }, glyph('g-check-b', { size: 15.36 })), o.label)));
    };
    const c2 = Object.create(ctx);
    c2.complete = () => { ctx.complete(); clearTimeout(timer); timer = setTimeout(finish, ctx.revisit ? 0 : 900); };
    const inner = decision.mount(c2) || { unmount() {} };
    // Noy, 30 Nov 2026 (E2): the words "Open the library" in the heading are a real link to it, in a new tab
    const L = ctx.screen.instructionLink, el = ctx.zones.instruction;
    const at = L ? el.textContent.indexOf(L.text) : -1;
    if (at >= 0) {
      const t = el.textContent;
      el.replaceChildren(t.slice(0, at), h('a', { class: 'm-inline-link', href: ctx.content.links?.[L.link] || L.href, target: '_blank', rel: 'noopener' }, L.text), t.slice(at + L.text.length));
    }
    return { unmount() { clearTimeout(timer); inner.unmount?.(); } };
  },
};
