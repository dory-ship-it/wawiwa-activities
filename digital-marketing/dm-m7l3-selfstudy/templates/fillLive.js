// DM M7 L3's own screen type fillLive (F3): the kit's decision, variant fill, with one thing added (Noy, 28 Dec 2026): the chosen
// answer is written into the form's empty line at once, before the Check. Everything else, the Check, the marks, the
// feedback and what is sent, is the kit's own.
import { decision } from '../src/templates/decision.js?v=34a369fe';

export const fillLive = {
  mount(ctx) {
    const made = decision.mount(ctx);
    const main = ctx.zones.main, slot = main.querySelector('.w-field-slot');
    main.querySelectorAll('.w-options .w-opt').forEach((b) => b.addEventListener('click', () => {
      if (b.getAttribute('aria-pressed') !== 'true' || slot.dataset.result) return;
      slot.textContent = ctx.screen.options.find((o) => o.id === b.dataset.id).label; slot.dataset.draft = 'true';
    }));
    return made;
  },
  words(s) { return [['start', [s.situation.text, ...s.options.map((o) => o.label), ...s.fieldRows.flatMap((r) => [r.label, r.value])]]]; },
};
