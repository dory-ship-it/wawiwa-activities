// DM M4 L1's own screen type peopleGuess (D0; sketch d0a/d0b approved by Noy, 14 Dec 2026): two people in their own
// moment (a photo each, the same search on it, three facts as chips), the guess under them, and after the pick each
// photo shows what the system does for that person (screen.people[].after). A guess: not scored, changeable (the kit's
// guessFlow, its feedback in the kit's band). No "Illustration" mark: a scene of people is not a screen (LAY-41).
// Content: people [{ name, photo { src, position, alt }, query, facts [], after { kicker, text, tone 'hi'|'lo' } }],
// options [{ id, label }], question, instruction (h1), lead, feedback { verdict, text }. Look: lesson.css, m4-pg.
import { h } from '../src/util.js?v=0be1c0c5';
import { icon } from '../src/icons.js?v=0be1c0c5';
import { guessFlow } from '../src/templates/decision.js?v=0be1c0c5';

export const peopleGuess = {
  mount(ctx) {
    const { screen } = ctx;
    const tags = [];
    const cards = screen.people.map((p) => {
      const tag = p.after ? h('span', { class: 'm4-pg-bid', dataset: { tone: p.after.tone || 'hi' } }, h('small', {}, p.after.kicker || ''), p.after.text) : null;
      if (tag) tags.push(tag);
      const card = h('figure', { class: 'm4-pg-person', role: 'img', 'aria-label': p.photo.alt || p.name },
        h('span', { class: 'm4-pg-q', 'aria-hidden': 'true' }, icon('search', { size: 17 }), p.query),
        tag,
        h('figcaption', { class: 'm4-pg-who' }, h('b', {}, p.name), h('span', { class: 'm4-pg-chips' }, p.facts.map((f) => h('span', {}, f)))));
      card.style.backgroundImage = `url(${p.photo.src})`;
      if (p.photo.position) card.style.backgroundPosition = p.photo.position;
      return card;
    });
    const btns = screen.options.map((o) => h('button', { class: 'm4-pg-opt', type: 'button', dataset: { id: o.id } }, h('span', { class: 'm4-pg-ring', 'aria-hidden': 'true' }), o.label));
    const q = h('p', { class: 'm4-pg-ask', id: 'm4-pg-ask' }, screen.question);
    const group = h('div', { class: 'm4-pg-opts', role: 'radiogroup', 'aria-labelledby': 'm4-pg-ask', dataset: { interaction: '' } }, btns);
    ctx.shell({ name: 'peopleGuess', head: { context: screen.context || null, action: screen.lead || null },
      body: [h('div', { class: 'm4-pg-people' }, cards), h('div', { class: 'm4-pg-row' }, q, group)] });
    ctx.zones.setHintVisible?.(false);
    guessFlow(ctx, btns, { onPick: () => tags.forEach((t) => { t.dataset.on = 'true'; }) });
    return { unmount() {} };
  },
};
