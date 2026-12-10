// guessFigure: a guess (not scored) beside a picture of the fact (EAI M2 L5 O3; Noy chose sketch A, 6 Dec 2026).
// The screen splits in two (Noy: "show the fact in a graphic, attractive way, and the question at the side"):
//   left   a dark glass panel: a kicker, a title, and a grid of small people (figure.total); figure.lit of them
//          lit turquoise from the start (the part the question already gives: "81 get AI training")
//   right  the light panel: the guess tag ("A quick guess", "Not scored"), the question as the heading, the
//          answers as a radio group (the warmup's look), the answer card under them
// A pick reveals the fact: every lit person but figure.keep dims, the keep ones turn cream, the title becomes
// figure.after.title with its marked part, the line under the grid becomes figure.after.line. Any pick is
// neutral, the pick can change, Next after a pick (as warmup). Coming back: the revealed state at once, no motion.
// Content: panel { title, chip }, options [{ id, label }], feedback { verdict, text }, figure { kicker, total,
// lit, keep, cols, label (screen readers), before { title, legend: [lit, rest] }, after { title, mark, line } },
// tracking (one neutral choice).
import { h } from '../src/util.js?v=77705c8d';
import { letter } from '../src/tracking/index.js?v=77705c8d';
import { layout, arrowNav } from '../src/templates/stage.js?v=77705c8d';

const NS = 'http://www.w3.org/2000/svg';
const svgEl = (name, attrs) => { const e = document.createElementNS(NS, name); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); return e; };

function people(f) {
  const cols = f.cols || 20, rows = Math.ceil(f.total / cols), dx = 24.6, dy = 42;
  const svg = svgEl('svg', { viewBox: `0 0 ${cols * dx} ${rows * dy}`, class: 'm-gf-people', 'aria-hidden': 'true' });
  for (let i = 0; i < f.total; i++) {
    const x = dx / 2 + (i % cols) * dx, y = 10 + Math.floor(i / cols) * dy;
    const kind = i < f.keep ? 'keep' : i < f.lit ? 'lit' : 'rest';
    const g = svgEl('g', { class: 'm-gf-p', 'data-kind': kind });
    g.append(svgEl('circle', { cx: x, cy: y, r: 5.5 }), svgEl('path', { d: `M${x - 8} ${y + 24} v-5 a8 8 0 0 1 16 0 v5 z` }));
    // the dimming runs left to right, row by row, so the eye follows it to the few that stay
    g.style.setProperty('--d', (i * 9) + 'ms');
    svg.append(g);
  }
  return svg;
}

export const guessFigure = {
  scene: () => 'stage',
  mount(ctx) {
    const { screen, ui, zones } = ctx;
    const f = screen.figure, p = screen.panel;
    const trackingId = screen.tracking[0].id;

    const title = h('p', { class: 'm-gf-title' }, f.before.title);
    const line = h('p', { class: 'm-gf-line' }, f.before.legend.map((t, i) => h('span', { class: 'm-gf-key', dataset: { kind: i ? 'rest' : 'lit' } }, t)));
    const figure = h('section', { class: 'w-glass m-gf-figure', role: 'img', 'aria-label': f.label, dataset: { state: 'before' } },
      h('p', { class: 'm-gf-kicker' }, f.kicker), title, people(f), line);

    const btns = screen.options.map((o) => h('button', { class: 'w-guess w-ans', type: 'button', role: 'radio', 'aria-checked': 'false', dataset: { id: o.id } },
      h('span', { class: 'w-guess-ring w-ans-mark', 'aria-hidden': 'true' }), h('span', { class: 'w-guess-label' }, o.label), h('span', { class: 'w-guess-tag w-sr-only' })));
    const group = h('div', { class: 'w-guesses w-ans-list', role: 'radiogroup', 'aria-labelledby': 'w-instruction', dataset: { interaction: '' } }, btns);
    arrowNav(group, { selector: '.w-guess' });
    const tag = h('p', { class: 'm-gf-tag' }, h('b', {}, p.title), h('span', { class: 'm-gf-chip' }, p.chip));
    const ask = h('section', { class: 'm-gf-ask' }, tag, zones.instruction, group, zones.band);

    layout(ctx, 'guessFigure', h('div', { class: 'm-gf' }, figure, ask));
    zones.setHintVisible(false);
    zones.setFeedback({ state: 'hint', text: screen.hint });

    const reveal = (animate) => {
      if (figure.dataset.state === 'after') return;
      figure.dataset.motion = animate ? 'on' : 'off';
      figure.dataset.state = 'after';
      title.replaceChildren(f.after.title.replace(f.after.mark, '').trimEnd() + ' ', h('mark', { class: 'm-gf-mark' }, f.after.mark));
      line.replaceChildren(f.after.line);
    };
    const show = (i, focus, animate) => {
      btns.forEach((b, j) => {
        b.setAttribute('aria-checked', String(i === j));
        b.querySelector('.w-guess-tag').textContent = i === j ? ui.warmup.guess : '';
      });
      zones.setFeedback({ state: 'guess', verdict: screen.feedback.verdict, text: screen.feedback.text });
      reveal(animate);
      ctx.unlockNext({ focus });
    };
    btns.forEach((b, i) => b.addEventListener('click', () => {
      if (b.getAttribute('aria-checked') === 'true') return;
      ctx.answer({ trackingId, response: letter(i), result: 'neutral' });
      ctx.flags.set('p', screen.options[i].id);
      ctx.complete();
      show(i, true, true);
    }));
    const was = screen.options.findIndex((o) => o.id === ctx.flags.get('p'));
    if (was >= 0) show(was, false, false);
    return { unmount() {} };
  },
};
