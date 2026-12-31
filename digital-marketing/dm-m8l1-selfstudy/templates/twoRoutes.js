// DM M5 L3's screen type twoRoutes (two lanes that run week by week), changed for DM M8 L1 E1 (Noy, 28 Dec 2026: "why is it Try, if I
// only read?"): the learner first chooses the lane that will stop by itself, then both run, and the screen answers the choice. One
// choice, not tracked, not scored. With reduced motion both lanes show finished at once.
// Content: slow, fast { title, sub, unit, count, values [], done (fast only), lines [] }, choose (the button on each lane), right
// ('slow' | 'fast'), replies { right, wrong }, keyLine, needLabel. Look: lesson.css, m5-tr.
import { h, reducedMotion } from '../src/util.js?v=98a0c775';
import { spot } from './hand.js?v=98a0c775';

export const twoRoutes = {
  mount(ctx) {
    const { screen, ui, zones } = ctx;
    const timers = [], at = (ms, fn) => timers.push(setTimeout(fn, ms));
    const lane = (kind) => {
      const x = screen[kind];
      const cals = Array.from({ length: x.count }, (_, i) => h('span', { class: 'm5-tr-cal', dataset: { on: 'false' } }, h('small', {}, `${x.unit} ${i + 1}`), h('b', { 'aria-hidden': 'true' }, x.values[i])));
      const out = h('p', { class: 'm5-tr-out' }, x.done ? h('b', {}, x.done) : null, x.lines.map((t) => h('span', {}, t)));
      const go = h('button', { class: 'w-btn m5-tr-pick', type: 'button', dataset: { action: 'race', id: kind }, 'aria-label': `${x.title}: ${screen.choose}` }, screen.choose);
      go.addEventListener('click', () => choose(kind));
      const el = h('section', { class: 'm5-tr-lane', dataset: { kind, done: 'false', chosen: 'false' } }, h('h2', {}, x.title, h('small', {}, x.sub)), h('div', { class: 'm5-tr-run' }, cals, h('div', { class: 'm5-tr-side' }, go, out)));
      return { kind, cals, go, el };
    };
    const lanes = [lane('slow'), lane('fast')];
    const key = h('p', { class: 'm8-key', dataset: { on: 'false' } }, screen.keyLine);
    const foot = h('div', { class: 'm5-tr-foot' }, h('div', { class: 'm5-tr-fb' }, zones.band), key);
    const flip = (c) => { c.dataset.on = 'true'; };
    function end(kind, live) {
      lanes.forEach((l) => { l.cals.forEach(flip); l.el.dataset.done = 'true'; });
      const ok = kind === screen.right;
      zones.setFeedback(ok ? { state: 'correct', text: screen.replies.right } : { state: 'wrong', verdict: ui.feedback.revealed, text: screen.replies.wrong }); key.dataset.on = 'true';
      lanes.forEach((l) => { l.el.dataset.tone = l.kind === kind ? (ok ? 'ok' : 'no') : ''; });
      if (live) ctx.complete();
      ctx.unlockNext({ focus: live });
    }
    function choose(kind) {
      lanes.forEach((l) => { l.go.hidden = true; l.el.dataset.chosen = String(l.kind === kind); });
      if (reducedMotion()) { end(kind, true); return; }
      const most = Math.max(...lanes.map((l) => l.cals.length));
      lanes.forEach((l) => { l.cals.forEach((c, i) => at(350 + i * 550, () => flip(c))); at(350 + l.cals.length * 550, () => { l.el.dataset.done = 'true'; }); });
      at(700 + most * 550, () => end(kind, true));
    }
    const g = !ctx.revisit && !ctx.screen.ghost?.obvious ? ctx.ghost({ type: 'race', steps: () => lanes.map((l) => spot(l.go, 0.6, 0.6)) }) : null;
    ctx.shell({ name: 'twoRoutes', head: { action: screen.lead || null, tools: [g ? g.button : null] }, body: [h('div', { class: 'm5-tr', dataset: { interaction: '' } }, lanes.map((l) => l.el), foot)], feedback: false });
    ctx.zones.setHintVisible?.(false);
    if (ctx.revisit) { lanes.forEach((l) => { l.go.hidden = true; }); end(screen.right, false); } else ctx.need(screen.needLabel || ui.footer.need?.default);
    return { unmount() { timers.forEach(clearTimeout); } };
  },
  words(screen) { const { slow, fast } = screen; return [['end', [screen.lead, slow.title, slow.sub, ...slow.lines, fast.title, fast.sub, fast.done, ...fast.lines, screen.replies.wrong, screen.keyLine]]]; },
};
