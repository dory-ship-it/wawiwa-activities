// DM M5 L3's own screen type factCard (P2; Noy's notes on chapter 2, 21 Dec 2026, sketch4 P2: "the transparency is strange",
// LAY-25): the example business introduced as a solid white card on the photo's calm side, the photo sharp beside it
// (ground full). The card: a pill, the name as the h1, a short note, its facts as a person reads them (an icon each), and the
// line that says what comes next. A presentation screen.
// Near kit types (CRK-03): twoCols lays two glass columns and a key line over a blurred photo (her note); caseCard is the
// learner's own growing case, not a business introduced once.
// Content: pill, instruction (the h1), note, facts [{ icon, text }], keyLine, photo (with place). Look: lesson.css, m5-fc.
import { h } from '../src/util.js?v=a73b54b7';
import { icon } from '../src/icons.js?v=a73b54b7';

export const factCard = {
  mount(ctx) {
    const { screen } = ctx;
    const card = h('section', { class: 'm5-fc' },
      screen.pill ? h('p', { class: 'm5-fc-pill' }, screen.pill) : null,
      ctx.zones.instruction,
      screen.note ? h('p', { class: 'm5-fc-note' }, screen.note) : null,
      h('ul', { class: 'm5-fc-facts' }, screen.facts.map((f) => h('li', {}, h('span', { class: 'm5-fc-ic', 'aria-hidden': 'true' }, icon(f.icon, { size: 20 })), h('span', {}, f.text)))),
      h('p', { class: 'm5-fc-key' }, screen.keyLine));
    ctx.shell({ name: 'factCard', kind: 'focus', head: false, body: [card], feedback: false });
    ctx.zones.main.dataset.photoSide = 'true';
    ctx.zones.setHintVisible?.(false);
    ctx.complete(); ctx.unlockNext({ focus: false });
    return { unmount() {} };
  },
  words(screen) { return [['card', [screen.pill, screen.note, ...screen.facts.map((f) => f.text), screen.keyLine]]]; },
};
