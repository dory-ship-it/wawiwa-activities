// DM M5 L3's own screen type twoRoutes (D1; Noy's round 2, 22 Dec 2026: "not designed at all, why?"). A race on two lanes: SEO
// on its own (its months turn one by one and end in a question mark) against a PPC test (day 1, day 2, the data is in).
// "Start both" runs them together; the PPC lane finishes first and the learner sees the gap. Then the key line, Next. With
// reduced motion both lanes show finished at once. Not tracked.
// DM M8 L1: a lane may carry `values` (what its calendar shows on each step, for example the money paid so far); then no chart.
// Content: slow { title, sub, unit, count, lines [] }, fast { title, sub, unit, count, done, lines [] }, start, keyLine,
// needLabel. Look: lesson.css, m5-tr.
import { h, reducedMotion } from '../src/util.js?v=d4185aec';
import { spot } from './hand.js?v=d4185aec';

export const twoRoutes = {
  mount(ctx) {
    const { screen, ui } = ctx;
    const { slow, fast } = screen;
    const timers = [];
    const cal = (unit, i, end) => h('span', { class: 'm5-tr-cal', dataset: { on: 'false' } }, h('small', {}, `${unit} ${i}`), h('b', { 'aria-hidden': 'true' }, end));
    const S = Array.from({ length: slow.count }, (_, i) => cal(slow.unit, i + 1, slow.values ? slow.values[i] : i === slow.count - 1 ? '?' : '…'));
    const F = Array.from({ length: fast.count }, (_, i) => cal(fast.unit, i + 1, fast.values ? fast.values[i] : i === fast.count - 1 ? '✓' : '…'));
    const sOut = h('ul', { class: 'm5-tr-out' }, slow.lines.map((t) => h('li', {}, t)));
    const chart = h('span', { class: 'm5-tr-chart', 'aria-hidden': 'true' }, [30, 44, 40, 62, 74, 92].map((v) => { const i = h('i'); i.style.setProperty('--v', `${v}%`); return i; }));
    const fOut = h('div', { class: 'm5-tr-data' }, h('b', {}, fast.done), fast.values ? null : chart, h('ul', { class: 'm5-tr-out' }, fast.lines.map((t) => h('li', {}, t))));
    const lane = (x, cals, out, kind) => h('section', { class: 'm5-tr-lane', dataset: { kind, done: 'false' } }, h('h2', {}, x.title, h('small', {}, x.sub)), h('div', { class: 'm5-tr-run' }, cals, out));
    const top = lane(slow, S, sOut, 'slow'), bottom = lane(fast, F, fOut, 'fast');
    const go = h('button', { class: 'm5-btn m5-tr-go', type: 'button', dataset: { action: 'race' } }, screen.start);
    const key = h('p', { class: 'm5-key', hidden: true }, screen.keyLine);
    const foot = h('div', { class: 'm5-tr-foot', 'aria-live': 'polite' }, go, key);
    const at = (ms, fn) => timers.push(setTimeout(fn, ms));
    const flip = (el) => { el.dataset.on = 'true'; };
    function end(live) { go.hidden = true; key.hidden = false; if (live) ctx.complete(); ctx.unlockNext({ focus: live }); }
    function run() {
      go.disabled = true;
      F.forEach((c, i) => at(350 + i * 550, () => flip(c)));
      at(350 + F.length * 550, () => { bottom.dataset.done = 'true'; });
      S.forEach((c, i) => at(350 + i * 550, () => flip(c)));
      at(350 + S.length * 550, () => { top.dataset.done = 'true'; end(true); });
    }
    const all = () => { [...S, ...F].forEach(flip); top.dataset.done = bottom.dataset.done = 'true'; };
    go.addEventListener('click', () => { if (reducedMotion()) { all(); end(true); } else run(); });
    const g = !ctx.revisit ? ctx.ghost({ type: 'race', steps: () => [spot(go, 0.9, 0.7)] }) : null;
    ctx.shell({ name: 'twoRoutes', head: { context: screen.context || null, action: screen.lead || null, tools: [g ? g.button : null] }, body: [h('div', { class: 'm5-tr', dataset: { interaction: '' } }, top, bottom, foot)], feedback: false });
    ctx.zones.setHintVisible?.(false);
    if (ctx.revisit) { all(); end(false); } else ctx.need(screen.needLabel || ui.footer.need?.default);
    return { unmount() { timers.forEach(clearTimeout); } };
  },
  words(screen) { const { slow, fast } = screen; return [['end', [screen.context, slow.title, slow.sub, ...slow.lines, fast.title, fast.sub, fast.done, ...fast.lines, screen.keyLine]]]; },
};
