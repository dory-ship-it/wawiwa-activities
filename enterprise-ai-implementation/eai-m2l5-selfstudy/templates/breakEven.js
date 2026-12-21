// breakEven: play with the invoice case until the break-even month moves (EAI M2 L5 C1b, slides 7 and 8: "the break-even
// month is the line that earns the budget"; "What if your time-savings assumption is half what you said?"). Noy, 6 Dec
// 2026: "a film, a game"; the class walks the worked example live and asks "what if you are wrong?". A learn screen,
// between the film and the scored table: two sliders (the share of the savings that arrives, the build months) move the
// two cumulative lines of roiChart, the readout says the month. Two small tasks in a row ("savings at half", "and the
// build slips"); each is done when the sliders reach it, then the key line shows and Next unlocks. Not tracked.
// Content: label, context, instruction, invest, savingsYear, months, sliders { share { label, min, max, step, value },
// build { label, min, max, value, unit, unitOne } }, readout, chart { save, invest, month, mark, alt }, tasks [{ text,
// share, build, done }], taskLabel ("Try {i} of {n}"), keyLine.
import { h } from '../src/util.js?v=1c3f119d';
import { glyph } from '../src/icons.js?v=1c3f119d';
import { layout } from '../src/templates/stage.js?v=1c3f119d';
import { roiChart, money } from './roiChart.js?v=1c3f119d';

export const breakEven = {
  scene: () => 'focus',
  mount(ctx) {
    const { screen, zones } = ctx;
    const S = screen.sliders, T = screen.tasks;
    let task = ctx.revisit ? T.length : 0;
    const chart = roiChart({ months: screen.months, labels: screen.chart });
    const yMax = (screen.savingsYear / 12) * (screen.months - S.build.min);

    const slider = (key, s) => {
      const input = h('input', { class: 'm-be-range', type: 'range', id: 'm-be-' + key, min: String(s.min), max: String(s.max), step: String(s.step || 1), value: String(s.value) });
      const out = h('output', { class: 'm-be-val', for: input.id });
      const row = h('div', { class: 'm-be-slider', dataset: { key } }, h('label', { class: 'm-be-label', for: input.id }, s.label), out, input);
      return { input, out, row };
    };
    const share = slider('share', S.share), build = slider('build', S.build);
    const month = h('b', { class: 'm-be-month' });
    const readout = h('p', { class: 'm-be-readout', 'aria-live': 'polite' }, h('span', {}, screen.readout), month);
    const facts = h('p', { class: 'm-be-facts' });
    const taskNo = h('p', { class: 'm-be-taskno' });
    const taskText = h('h2', { class: 'm-be-task', tabindex: '-1' });
    const key = h('p', { class: 'm-be-key', hidden: true }, screen.keyLine);
    const panel = h('section', { class: 'm-be-panel' }, taskNo, taskText, share.row, build.row, readout, zones.band, key);

    // kit 0.3.5 frame (13 Dec 2026): the chart and the panel in the body region under the shared head; the feedback card
    // stays attached to its panel (INT-19)
    ctx.shell({ name: 'breakEven', feedback: false,
      head: { eyebrow: screen.label, icon: 'explore', eyebrowClass: 'w-key-label', context: screen.context || null },
      body: h('div', { class: 'm-be-wrap' }, h('figure', { class: 'w-glass m-be-chart' }, chart.svg), panel) });
    zones.setHintVisible(false);

    const unit = (n) => n + ' ' + (n === 1 ? S.build.unitOne : S.build.unit);
    function paint() {
      const p = +share.input.value, b = +build.input.value;
      share.out.textContent = p + '%'; share.input.setAttribute('aria-valuetext', p + '%');
      build.out.textContent = unit(b); build.input.setAttribute('aria-valuetext', unit(b));
      const monthly = (screen.savingsYear * p) / 100 / 12;
      const be = chart.draw({ invest: screen.invest, monthly, build: b, yMax });
      month.textContent = (screen.chart.mark || 'Month {n}').replace('{n}', be);
      facts.textContent = `${money(screen.invest)} · ${money(monthly)} / mo`;
      return { p, b };
    }
    function showTask(focus) {
      if (task >= T.length) { taskNo.hidden = true; taskText.textContent = T[T.length - 1].text; return; }
      taskNo.hidden = false;
      taskNo.textContent = screen.taskLabel.replace('{i}', task + 1).replace('{n}', T.length);
      taskText.textContent = T[task].text;
      if (focus) taskText.focus({ preventScroll: true });
    }
    function finish(focus) { key.hidden = false; ctx.complete(); ctx.unlockNext({ focus }); }
    const onMove = () => {
      const { p, b } = paint();
      if (task >= T.length) return;
      const t = T[task];
      if (p === t.share && b === t.build) {
        zones.setFeedback({ state: 'neutral', tone: 'correct', text: t.done });
        task += 1;
        if (task >= T.length) finish(false);
        else setTimeout(() => showTask(false), 0);
      }
    };
    [share.input, build.input].forEach((i) => i.addEventListener('input', onMove));
    paint(); showTask(false);
    if (ctx.revisit) finish(false);
    else {
      zones.setFeedback({ state: 'hint', text: screen.hint });
      // the hand points at the first slider (it moves nothing: the learner's own move counts)
      ctx.ghost({ type: 'open', steps: () => [{ el: share.input, hold: 1300 }] });
    }
    return { unmount() {} };
  },
};
