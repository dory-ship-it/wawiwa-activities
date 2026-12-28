// DM M7 L3's own screen type ganttGrow (O3; from DM M5 L3's siteGrow, whose idea it keeps: the learner's own work grows).
// Slide 3 as three stages: what you bring (a list), what today adds (the month's Gantt from Lesson 2 gains its Instagram
// rows) and what it feeds (a list). A stage to come is a dashed outline; a click builds it. Not tracked.
// Content: parts { have { title, lines }, adds { title, open, sheet, weeks [], given { label, bars }, rows [{ label, bars }] },
// feeds { title, open, lines } }; lines { lead, text }; a bar is [from, to] over half weeks, 1 to 9. Look: lesson.css, m7-gg.
import { h, reducedMotion } from '../src/util.js?v=fc21b1c8';
import { css } from './phoneViews.js?v=fc21b1c8';
import { spot } from './hand.js?v=fc21b1c8';
import { icon } from '../src/icons.js?v=fc21b1c8';

const line = (l) => h('li', {}, h('b', {}, l.lead), h('span', {}, l.text));

export const ganttGrow = {
  mount(ctx) {
    const { screen, ui } = ctx;
    const S = screen.parts;
    const done = { adds: !!ctx.revisit, feeds: !!ctx.revisit };
    const row = (r, i, kind) => h('div', { class: 'm7-gg-row', dataset: { kind } }, h('span', {}, r.label),
      h('div', { 'aria-hidden': 'true' }, r.bars.map(([a, b]) => css(h('i', {}), { 'grid-column': `${a} / ${b}`, 'animation-delay': `${i * 110}ms` }))));
    const slotA = h('div', { class: 'm7-gg-slot' }), slotF = h('div', { class: 'm7-gg-slot' });
    const open = (text, id) => h('button', { class: 'm7-gg-open', type: 'button', dataset: { stage: id } }, icon('plus', { size: 28 }), h('span', {}, text));
    let bA = null, bF = null;
    function paint(live) {
      slotA.replaceChildren(done.adds ? h('div', { class: 'm7-gg-new', dataset: { anim: String(live && !reducedMotion()) } }, S.adds.rows.map((r, i) => row(r, i, 'new'))) : (bA = open(S.adds.open, 'adds')));
      slotF.replaceChildren(done.feeds ? h('ul', { class: 'm7-gg-list' }, S.feeds.lines.map(line)) : (bF = open(S.feeds.open, 'feeds')));
      if (!done.adds) bA.addEventListener('click', () => build('adds'));
      if (!done.feeds) bF.addEventListener('click', () => build('feeds'));
    }
    function build(id) {
      done[id] = true; paint(true);
      if (done.adds && done.feeds) { ctx.complete(); ctx.unlockNext({ focus: true }); } else (done.adds ? bF : bA)?.focus();
    }
    const g = !ctx.revisit ? ctx.ghost({ type: 'grow', steps: () => [spot(slotA, 0.5, 0.6)] }) : null;
    const col = (kind, title, ...kids) => h('section', { class: 'm7-gg-col', dataset: { kind } }, h('h2', {}, title), kids);
    ctx.shell({ name: 'ganttGrow', head: { context: screen.context || null, action: screen.lead || null, tools: [g ? g.button : null] },
      body: [h('div', { class: 'm7-gg', dataset: { interaction: '' }, 'aria-live': 'polite' },
        col('have', S.have.title, h('ul', { class: 'm7-gg-list' }, S.have.lines.map(line))),
        col('adds', S.adds.title, h('div', { class: 'm7-gg-sheet' },
          h('div', { class: 'm7-gg-row', dataset: { kind: 'head' } }, h('b', {}, S.adds.sheet), h('div', {}, S.adds.weeks.map((w) => h('small', {}, w)))),
          row(S.adds.given, 0, 'given'), slotA)),
        col('feeds', S.feeds.title, slotF))], feedback: false });
    ctx.zones.setHintVisible?.(false);
    paint(false);
    if (ctx.revisit) ctx.unlockNext({ focus: false }); else ctx.need(screen.needLabel || ui.footer.need?.default);
    return { unmount() {} };
  },
  words(screen) {
    const S = screen.parts, l = (x) => [x.lead, x.text];
    return [['all built', [screen.context, screen.lead, S.have.title, ...S.have.lines.flatMap(l), S.adds.title, S.adds.sheet, ...S.adds.weeks, S.adds.given.label, ...S.adds.rows.map((r) => r.label), S.feeds.title, ...S.feeds.lines.flatMap(l)]]];
  },
};
