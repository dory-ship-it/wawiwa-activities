// gauge (H4): the lesson's own version, under the kit's name, of the kit's gauge (src/templates/gauge.js; the frame, the
// classes and the look are the kit's). Student review, 31 Dec 2026: the kit's sum rewarded a guess (2 on every row gave
// 8 / 8 and six weeks, the right answer 0 / 8 and six months). Here only a score the case supports counts:
//   the score   the sum of the known rows out of what those rows can give ("0 / 2"), a dash while none is known
//   the line    how many questions are for IT; a score the case does not support is named as not counted
//   the time    solid up to the best case, striped up to the worst: an open row is a range, not a bad or a good score
// Content: the kit's, plus askLine, guessLine ({n} with a one and a many form), rangeLine, feedback.fact (a wrong score
// on a row whose fact the case gives).
import { h, fmt, reducedMotion } from '../src/util.js?v=d45328e2';
import { frame } from '../src/templates/stage.js?v=d45328e2';

const NS = 'http://www.w3.org/2000/svg';
const svgEl = (tag, attrs) => { const e = document.createElementNS(NS, tag); Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v)); return e; };
const PER = 2; // the most one row can give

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

    const svg = svgEl('svg', { viewBox: '0 0 300 170', class: 'w-ga-svg', 'aria-hidden': 'true' });
    const ARC = 'M20 150 A130 130 0 0 1 280 150';
    svg.append(svgEl('path', { d: ARC, class: 'w-ga-track', pathLength: '100' }));
    const fillArc = svgEl('path', { d: ARC, class: 'w-ga-fill', pathLength: '100' });
    const needle = svgEl('g', { class: 'w-ga-needle' });
    needle.append(svgEl('path', { d: 'M150 150 L44 150' }));
    svg.append(fillArc, needle, svgEl('circle', { cx: '150', cy: '150', r: '10', class: 'w-ga-hub' }));
    const num = h('b', { class: 'w-ga-num' }), outOf = h('span', {});
    const open = h('p', { class: 'm-ga-open', 'aria-live': 'polite' });
    const range = h('i', { class: 'm-ga-range' });
    const fill = h('i', { class: 'w-ga-time-fill' });
    const right = h('div', { class: 'w-ga-right' },
      h('div', { class: 'w-ga-dial' }, svg, h('p', { class: 'w-ga-score' }, num, outOf), h('p', { class: 'w-ga-cap' }, screen.scoreLabel), open),
      h('div', { class: 'w-ga-time' }, h('p', { class: 'w-ga-time-label' }, screen.timeLabel), h('div', { class: 'w-ga-track2' }, range, fill),
        h('p', { class: 'w-ga-ticks' }, h('span', {}, screen.ticks[0]), h('span', {}, screen.ticks[1]))),
      h('p', { class: 'w-ga-key' }, screen.keyLine));
    if (still) right.classList.add('w-ga-still');

    const count = (line, n) => fmt(n === 1 ? line.one : line.many, { n });
    function update() {
      const known = rows.filter((x) => x.r.expect !== 'ask' && picks[x.r.id] === String(x.r.expect));
      const guessed = rows.filter((x) => picks[x.r.id] !== undefined && picks[x.r.id] !== 'ask' && !known.includes(x));
      const asked = rows.filter((x) => picks[x.r.id] === 'ask');
      const sum = known.reduce((a, x) => a + Number(x.r.expect), 0), can = known.length * PER;
      num.textContent = can ? String(sum) : '\u2013';
      outOf.textContent = can ? ' / ' + can : '';
      open.textContent = [guessed.length ? count(screen.guessLine, guessed.length) : '', asked.length ? count(screen.askLine, asked.length) : ''].filter(Boolean).join(' · ');
      const frac = can ? sum / can : 0;
      needle.style.transform = `rotate(${Math.round(frac * 180)}deg)`;
      fillArc.style.strokeDasharray = `${can ? Math.max(0.01, frac * 100) : 0} 100`;
      fillArc.style.visibility = can ? '' : 'hidden';
      // the time: the best case if every open row turns out well, the worst if none does
      const at = (score) => 18 + (1 - score / max) * 78;
      fill.style.width = at(sum + (rows.length - known.length) * PER) + '%';
      range.style.width = at(sum) + '%';
      right.dataset.level = frac >= 0.75 ? 'high' : frac >= 0.4 ? 'mid' : 'low';
      if (rows.every((x) => picks[x.r.id] !== undefined) && !ctx.revisit) {
        ctx.answer({ trackingId: screen.tracking[0].id, response: rows.map((x) => `${x.r.id}:${picks[x.r.id]}`).join(','), result: 'neutral' });
        const off = rows.filter((x) => String(x.r.expect) !== picks[x.r.id]);
        const text = screen.feedback.done + (off.some((x) => x.r.expect === 'ask') ? ' ' + screen.feedback.off : '');
        zones.setFeedback(off.length ? { state: 'notice', text } : { state: 'neutral', tone: 'correct', text });
        ctx.complete();
        ctx.unlockNext({ focus: false });
      }
    }

    frame(ctx, 'gauge', { kind: 'stage', work: 'ground',
      head: { eyebrow: screen.label, eyebrowClass: 'w-key-label', icon: 'learn', action: screen.why || null },
      body: h('div', { class: 'w-ga' }, h('div', { class: 'w-ga-left' }, h('p', { class: 'w-ga-opp' }, h('span', {}, screen.oppLabel), screen.opportunity),
        h('ol', { class: 'w-ga-rows' }, rows.map((x) => x.el)),
        screen.scale ? h('p', { class: 'w-ga-scale' }, screen.scale) : null), right),
    });
    right.append(h('div', { class: 'w-ga-act' }, zones.band));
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
