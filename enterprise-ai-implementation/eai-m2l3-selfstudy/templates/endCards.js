// end, with the home practice in the cards file (EAI M2 L3; Noy, 30 Nov 2026, after the student review: one home
// practice place). The kit's end screen as it is; when the content says homework { action: "cards" }, its home
// practice button downloads the learner's cards file (cards 11 to 15 and the two AI checks are in it) instead of
// opening a page, and says so. Overrides the kit's `end` by name (a lesson template wins over the kit's).
import { h } from '../src/util.js?v=80375ccd';
import { glyph } from '../src/icons.js?v=80375ccd';
import { end as kitEnd } from '../src/templates/end.js?v=80375ccd';
import { downloadCards } from './cardsPdf.js?v=80375ccd';

export const end = {
  scene: kitEnd.scene,
  mount(ctx) {
    const { screen, content } = ctx;
    const cards = screen.homework?.action === 'cards';
    const r = kitEnd.mount(cards ? { ...ctx, screen: { ...screen, homework: null } } : ctx);
    if (cards) {
      const btn = h('button', { class: 'w-btn w-btn-ghost w-end-link', type: 'button', dataset: { action: 'homework' } },
        h('span', {}, screen.homework.label), glyph('g-arrow', { size: 19.2 }));
      btn.addEventListener('click', () => { downloadCards(ctx); ctx.flags.set('dl', 1); });
      ctx.zones.main.querySelector('.w-end-next')?.append(btn);
    }
    return r;
  },
};
