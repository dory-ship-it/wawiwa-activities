// kpiBoard: three KPIs on a live board, week by week (EAI M2 L5 B2k, slide 5 and its note: "faster ticket triage, lower
// CSAT: the guardrail catches it"). Noy, 6 Dec 2026: the lesson needs more life than drag and drop. A learn screen on a
// dark ground, between the three drawings (B2a) and the scored sort (B2): an AI tool routes tickets; "Next week" moves
// the board on. The leading tile improves every week, the lagging tile waits for its quarter, the guardrail tile turns
// red when its line drops. At the last week the tiles become the answer: which one caught the harm? One pick, the
// feedback says why (a wrong pick also lights the guardrail). Then the key line, Next unlocks. Not tracked (learning).
// Content: label, context, instruction, weeks, weekLabel ("Week {n}"), nextWeek, ask, tiles [{ id, kind, cadence, metric,
// trend [numbers per week] | pending, good: 'down'|'up', alertFrom, alert, status }], right (tile id), feedback { <id> },
// keyLine. No numbers are shown: the trend values only shape the lines.
import { h } from '../src/util.js?v=3e8c818b';
import { glyph } from '../src/icons.js?v=3e8c818b';
import { layout } from '../src/templates/stage.js?v=3e8c818b';

const NS = 'http://www.w3.org/2000/svg';
const sv = (name, attrs = {}) => { const e = document.createElementNS(NS, name); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v)); return e; };

export const kpiBoard = {
  scene: () => 'focus',
  mount(ctx) {
    const { screen, zones } = ctx;
    const N = screen.weeks;
    let week = ctx.revisit ? N : 1, picked = ctx.revisit ? screen.right : null;

    const tiles = screen.tiles.map((t) => {
      const line = sv('polyline', { class: 'm-kb-line', fill: 'none' });
      const dot = sv('circle', { class: 'm-kb-dot', r: 5 });
      const svg = sv('svg', { viewBox: '0 0 220 90', class: 'm-kb-spark', 'aria-hidden': 'true' });
      svg.append(sv('line', { class: 'm-kb-base', x1: 0, x2: 220, y1: 84, y2: 84 }), line, dot);
      const status = h('p', { class: 'm-kb-status' });
      const btn = h('button', { class: 'm-kb-tile', type: 'button', disabled: true, dataset: { id: t.id, alert: 'false' }, 'aria-describedby': 'm-kb-week' },
        h('span', { class: 'm-kb-kind' }, h('b', {}, t.kind), h('span', {}, t.cadence)),
        h('span', { class: 'm-kb-metric' }, t.metric), t.pending ? h('span', { class: 'm-kb-wait' }, glyph('g-lock', { size: 18 }), h('span', {}, t.pending)) : svg, status);
      return { t, btn, line, dot, status };
    });
    const weekNo = h('p', { class: 'm-kb-week', id: 'm-kb-week', 'aria-live': 'polite' });
    const next = h('button', { class: 'w-btn w-btn-primary m-kb-next', type: 'button', dataset: { action: 'nextWeek' } }, h('span', {}, screen.nextWeek), glyph('g-arrow', { size: 19.2 }));
    const ask = h('h2', { class: 'm-kb-ask', hidden: true, tabindex: '-1' }, screen.ask);
    const key = h('p', { class: 'm-kb-key', hidden: true }, screen.keyLine);

    // kit 0.3.5 frame (13 Dec 2026): the board is drawn on the ground (work 'ground'): the calm task heading, the work
    // top-anchored under the head, the feedback card attached to the board
    ctx.shell({ name: 'kpiBoard', work: 'ground', feedback: false,
      head: { eyebrow: screen.label, icon: 'explore', eyebrowClass: 'w-key-label', context: screen.context || null },
      body: h('div', { class: 'm-kb-wrap' },
        h('div', { class: 'm-kb-bar' }, weekNo, next, ask),
        h('div', { class: 'm-kb-tiles', role: 'group', 'aria-labelledby': 'w-instruction' }, tiles.map((x) => x.btn)),
        h('div', { class: 'm-kb-band' }, zones.band), key) });
    zones.setHintVisible(false);

    function paint() {
      weekNo.textContent = screen.weekLabel.replace('{n}', week);
      tiles.forEach(({ t, btn, line, dot, status }) => {
        if (t.pending) { status.textContent = ''; return; }
        const vals = t.trend.slice(0, week);
        const max = Math.max(...t.trend), min = Math.min(...t.trend), span = max - min || 1;
        const px = (i) => 10 + (i / (N - 1)) * 200, py = (v) => 12 + (1 - (v - min) / span) * 66;
        line.setAttribute('points', vals.map((v, i) => `${px(i)},${py(v)}`).join(' '));
        dot.setAttribute('cx', px(vals.length - 1)); dot.setAttribute('cy', py(vals[vals.length - 1]));
        const alert = t.alertFrom && week >= t.alertFrom;
        btn.dataset.alert = String(!!alert);
        status.textContent = alert ? t.alert : t.status;
      });
    }
    function toAsk(focus) {
      next.hidden = true; ask.hidden = false;
      tiles.forEach(({ btn }) => { btn.disabled = false; });
      zones.setFeedback({ state: 'hint', text: screen.askHint || screen.hint });
      if (focus) ask.focus({ preventScroll: true });
    }
    function done(id, focus) {
      picked = id; if (!ctx.revisit) ctx.flags.set('p', id); // (kept for a return visit)
      const right = id === screen.right;
      tiles.forEach(({ t, btn }) => { btn.disabled = true; btn.dataset.state = t.id === screen.right ? 'correct' : t.id === id ? 'wrong' : ''; btn.setAttribute('aria-pressed', String(t.id === id)); });
      zones.setFeedback({ state: right ? 'correct' : 'wrong', text: screen.feedback[id] });
      key.hidden = false; ctx.complete(); ctx.unlockNext({ focus });
    }
    next.addEventListener('click', () => { week = Math.min(N, week + 1); paint(); if (week >= N) toAsk(true); });
    tiles.forEach(({ t, btn }) => btn.addEventListener('click', () => { if (picked == null) done(t.id, true); }));

    paint();
    if (ctx.revisit) { next.hidden = true; ask.hidden = false; const p = ctx.flags.get('p'); done(screen.tiles.some((t) => t.id === p) ? p : screen.right, false); }
    else {
      zones.setFeedback({ state: 'hint', text: screen.hint });
      ctx.ghost({ type: 'open', steps: () => [{ el: next, hold: 1300 }] });
    }
    return { unmount() {} };
  },
};
