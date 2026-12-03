// tenCards: "Every pain becomes a card. No exceptions." (EAI M2 L3, B3; deck slide 4, the card format of slide 17).
// Redesign 24 Nov 2026 (Noy: crack the idea with a graphic, not a form). A learn screen on the dark ground.
// Beat 1: the learner's top ten pains from Lesson 2 as a list (their own pain from "Before you start" on line 1, the
// other nine as lines they hold in their notes). One button turns the list into cards: each line leaves the list and
// a card lands in a fan, ten in all. Beat 2: card 1 comes forward and opens: the Opportunity Card, the learner's pain
// already on it, its four parts still empty; the other nine stay as a stack beside it ("in the workbook").
// The motion is the idea itself (a pain becomes a card), once; reduced motion and a revisit show the end state.
// Content: list { title, mine, others }, button, cardTitle, cardId, painLabel, parts [{ art, title }], stack, line,
// fallback (when the learner wrote no pain).
import { h, reducedMotion } from '../src/util.js?v=60fb76c2';
import { icon } from '../src/icons.js?v=60fb76c2';
import { layout } from '../src/templates/stage.js?v=60fb76c2';
import { art } from './art.js?v=60fb76c2';
import { cardDoc } from './card.js?v=60fb76c2';

// a custom property set through the CSSOM (the page's CSP allows no style attribute)
const prop = (el, name, value) => { el.style.setProperty(name, value); return el; };

export const tenCards = {
  scene: () => 'focus',
  mount(ctx) {
    const { screen, ui, zones } = ctx;
    const still = reducedMotion() || ctx.revisit;
    const pain = ctx.store.get('ownPain') || screen.fallback;

    // beat 1: the list
    const rows = Array.from({ length: 10 }, (_, i) => h('li', { class: 'm-tc-row', dataset: { mine: String(i === 0) } },
      h('span', { class: 'm-tc-n' }, String(i + 1).padStart(2, '0')),
      i === 0 ? h('span', { class: 'm-tc-text' }, pain) : prop(h('span', { class: 'm-tc-bar', 'aria-hidden': 'true' }), '--w', [72, 58, 80, 64, 50, 76, 60, 68, 54][i - 1] + '%')));
    const list = h('section', { class: 'm-tc-list', 'aria-label': screen.list.title },
      h('h2', { class: 'm-tc-list-h' }, art('topTen', 22), h('span', {}, screen.list.title)),
      h('ol', {}, rows),
      h('p', { class: 'w-sr-only' }, screen.list.others));
    const btn = h('button', { class: 'm-why-btn m-tc-btn', type: 'button', dataset: { action: 'cards' } }, icon('spark', { size: 22 }), h('span', {}, screen.button));

    // the fan: ten blank cards (beat 1's landing place, then the stack of nine)
    const fan = h('div', { class: 'm-tc-fan', 'aria-hidden': 'true' },
      Array.from({ length: 10 }, (_, i) => prop(h('span', { class: 'm-tc-mini' }, h('i'), h('i')), '--i', String(i))));

    // beat 2: card 1, open. Round 3 (25 Nov 2026): the same card the learner meets again later (templates/card.js), with
    // no current step: the pain ticked, the next steps numbered, and quiet lines where they will be written
    const card = h('div', { class: 'm-tc-card', hidden: true },
      cardDoc(ctx, { body: [h('div', { class: 'm-oc-quiet', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'))] }));
    const stackNote = h('p', { class: 'm-tc-stack-note', hidden: true }, screen.stack);
    const line = h('p', { class: 'm-flow-key m-tc-line', hidden: true }, screen.line);

    const live = h('p', { class: 'w-sr-only', 'aria-live': 'polite' });
    const stage = h('div', { class: 'm-tc', dataset: { beat: '1' } }, list, h('div', { class: 'm-tc-right' }, fan, btn, stackNote), card);
    layout(ctx, 'tenCards', h('div', { class: 'w-focus-head m-tc-head' }, zones.instruction), stage, line, live);
    // Noy, 30 Nov 2026: the hand points at the button to press (it presses nothing); content ghost.auto plays it on arrival
    if (!ctx.revisit) ctx.ghost({ type: 'choice', steps: () => [{ el: btn, hold: 1100 }] });
    zones.setHintVisible(false);

    const open = (focus) => {
      stage.dataset.beat = '3';
      card.hidden = false; stackNote.hidden = false; line.hidden = false;
      live.textContent = ctx.content.card.title + '. ' + ctx.content.card.painLabel + ': ' + pain + '. ' + screen.line;
      ctx.complete();
      ctx.unlockNext({ focus });
    };
    const turn = () => {
      btn.hidden = true;
      if (still) { open(true); return; }
      stage.dataset.beat = '2';           // rows leave, the fan fills card by card (CSS, staggered)
      timer = setTimeout(() => open(true), 1900); // then card 1 comes forward
    };
    let timer = 0;
    btn.addEventListener('click', turn);
    if (ctx.revisit) { btn.hidden = true; open(false); } else ctx.need(ui.footer.need.tenCards);
    return { unmount() { clearTimeout(timer); } };
  },
};
