// gauge: score a few dimensions and watch a gauge and a timeline answer (first built for EAI M2 L3 H4, deck slide 16
// integration feasibility; kit 0.2.9). Choose it when a total of small scores decides something (feasibility, risk,
// readiness) and the lesson wants the gaps visible: each row takes 0, 1 or 2, or the "ask" choice when the case does
// not say. The light ground. Left: the subject, then the rows (a case fact on a row when the case gives one). Right:
// a half-circle gauge whose needle moves to the sum, how many rows are still open, and a time bar that stretches as the
// score drops. When every row has an answer, the feedback card says what the case gives and what it leaves open.
// Not scored (a neutral fill-in of the row choices).// Content: label, instruction, oppLabel, opportunity, ask (the "Ask IT" label), rows [{ id, name, question, fact, expect }]
// (expect: a number or "ask"), max, scoreLabel, openLine ({n}), timeLabel, ticks [from, to], keyLine, feedback { done, off }.
import { h, fmt, reducedMotion } from '../util.js?v=ed70879e';
import { glyph } from '../icons.js?v=ed70879e';
import { frame } from '../templates/stage.js?v=ed70879e';

const NS = 'http://www.w3.org/2000/svg';
const svgEl = (tag, attrs) => { const e = document.createElementNS(NS, tag); Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v)); return e; };

export const gauge = {
  scene: () => 'focus',
  mount(ctx) {
    const { screen, ui, zones } = ctx;
    const still = reducedMotion() || ctx.revisit;
    const max = screen.max || 8;
    const picks = {};
    const rows = screen.rows.map((r) => {
      const opts = [0, 1, 2, 'ask'].map((v) => h('button', { class: 'w-ga-opt' + (v === 'ask' ? ' w-ga-ask' : ''), type: 'button', role: 'radio', 'aria-checked': 'false', dataset: { v: String(v) } },
        v === 'ask' ? screen.ask : String(v)));
      const group = h('div', { class: 'w-ga-seg', role: 'radiogroup', 'aria-labelledby': 'w-ga-' + r.id }, opts);
      opts.forEach((o) => o.addEventListener('click', () => {
        picks[r.id] = o.dataset.v;
        opts.forEach((x) => x.setAttribute('aria-checked', String(x === o)));
        update();
      }));
      return { r, opts, el: h('li', { class: 'w-ga-row' }, h('div', {}, h('h2', { id: 'w-ga-' + r.id }, r.name),
        h('p', { class: r.fact ? 'w-ga-fact' : '' }, r.fact || r.question)), group) };
    });

    // the gauge: a half circle, the filled arc and the needle at the sum
    const svg = svgEl('svg', { viewBox: '0 0 300 170', class: 'w-ga-svg', 'aria-hidden': 'true' });
    const ARC = 'M20 150 A130 130 0 0 1 280 150';
    svg.append(svgEl('path', { d: ARC, class: 'w-ga-track', pathLength: '100' }));
    const fillArc = svgEl('path', { d: ARC, class: 'w-ga-fill', pathLength: '100' });
    const needle = svgEl('g', { class: 'w-ga-needle' });
    needle.append(svgEl('path', { d: 'M150 150 L44 150' }));
    svg.append(fillArc, needle, svgEl('circle', { cx: '150', cy: '150', r: '10', class: 'w-ga-hub' }));
    const num = h('b', { class: 'w-ga-num' });
    const open = h('p', { class: 'w-ga-open' });
    const fill = h('i', { class: 'w-ga-time-fill' });
    const right = h('div', { class: 'w-ga-right' },
      h('div', { class: 'w-ga-dial' }, svg, h('p', { class: 'w-ga-score' }, num, h('span', {}, ' / ' + max)), h('p', { class: 'w-ga-cap' }, screen.scoreLabel), open),
      h('div', { class: 'w-ga-time' }, h('p', { class: 'w-ga-time-label' }, screen.timeLabel), h('div', { class: 'w-ga-track2' }, fill),
        h('p', { class: 'w-ga-ticks' }, h('span', {}, screen.ticks[0]), h('span', {}, screen.ticks[1]))),
      h('p', { class: 'w-ga-key' }, screen.keyLine));
    if (still) right.classList.add('w-ga-still');

    function update() {
      const vals = rows.map((x) => picks[x.r.id]);
      const known = vals.filter((v) => v !== undefined && v !== 'ask').map(Number);
      const sum = known.reduce((a, b) => a + b, 0);
      const openN = rows.length - known.length;
      num.textContent = String(sum);
      open.textContent = openN ? fmt(screen.openLine, { n: openN }) : '';
      const frac = sum / max;
      needle.style.transform = `rotate(${Math.round(frac * 180)}deg)`;
      fillArc.style.strokeDasharray = `${Math.max(0.01, frac * 100)} 100`;
      // the time bar: long when the score is low, longer still for every row nobody has answered
      const w = Math.min(96, 18 + (1 - frac) * 62 + openN * 4);
      fill.style.width = w + '%';
      right.dataset.level = frac >= 0.75 ? 'high' : frac >= 0.4 ? 'mid' : 'low';
      const all = vals.every((v) => v !== undefined);
      if (all && !ctx.revisit) {
        ctx.answer({ trackingId: screen.tracking[0].id, response: rows.map((x) => `${x.r.id}:${picks[x.r.id]}`).join(','), result: 'neutral' });
        const off = rows.filter((x) => String(x.r.expect) !== picks[x.r.id]);
        const text = screen.feedback.done + (off.length ? ' ' + screen.feedback.off : '');
        zones.setFeedback(off.length ? { state: 'notice', text } : { state: 'neutral', tone: 'correct', text });
        ctx.complete();
        ctx.unlockNext({ focus: false });
      }
    }

    // kit 0.3.0: the one frame (stage.js frame): the key pill, the h1, the why line as the action line (round 11, Noy,
    // 30 Nov 2026: one short why line under the heading, screen.why); the rows and the gauge in the body region
    frame(ctx, 'gauge', { kind: 'stage', work: 'ground',
      head: { eyebrow: screen.label, eyebrowClass: 'w-key-label', icon: 'learn', action: screen.why || null },
      body: h('div', { class: 'w-ga' }, h('div', { class: 'w-ga-left' }, h('p', { class: 'w-ga-opp' }, h('span', {}, screen.oppLabel), screen.opportunity),
        h('ol', { class: 'w-ga-rows' }, rows.map((x) => x.el)),
        // student review (30 Nov 2026): what 0, 1, 2 mean; alignment: the feedback in the flow, under the rows
        screen.scale ? h('p', { class: 'w-ga-scale' }, screen.scale) : null), right),
    });
    right.append(h('div', { class: 'w-ga-act' }, zones.band)); // the feedback under the gauge and the time bar
    zones.setHintVisible(false);
    zones.setFeedback({ state: 'hint', text: screen.hint });
    if (ctx.revisit) {
      rows.forEach((x) => { picks[x.r.id] = String(x.r.expect); x.opts.forEach((o) => o.setAttribute('aria-checked', String(o.dataset.v === String(x.r.expect)))); });
      update();
      zones.setFeedback({ state: 'neutral', tone: 'correct', text: screen.feedback.done });
      ctx.unlockNext({ focus: false });
    } else {
      update();
      ctx.need(ui.footer.need.gauge);
    }
    return { unmount() {} };
  },
};
