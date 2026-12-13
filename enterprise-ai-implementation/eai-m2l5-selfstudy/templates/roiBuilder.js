// roiBuilder: the learner's own ROI model, built step by step with the math done live (EAI M2 L5 F1a / F1b; slide 6's
// four components, slide 7's worked example, the booklet's phase 1 worksheet, the home practice calculator: savings carry
// a 25% buffer). Noy, 6 Dec 2026: the class spends an hour building the model; four empty boxes were not enough.
//   part "baseline" (F1a): hours per item, items a month, loaded rate, rework % -> the cost baseline a year, written out
//     as slide 7 writes it ("3 h x 800 x 12 x $80 + 11% rework = $2.56M a year").
//   part "payback" (F1b): the baseline from F1a, then hours per item after the tool, build cost, licenses a year, change
//     management, build months -> savings before and after the 25% buffer, investment, the break-even month, the worst
//     case (savings at half) and roiChart's two lines. $0 change management gets slide 6's warning (it still saves).
// Save (enabled when every field holds a number) stores the inputs and the outputs (screen.fields: { label, store }, the
// rows the home-practice copy card reads), one neutral fill-in per output. "Show me how" types the demo numbers (content)
// and points at Save; the fields get their text back afterwards.
// Content: part, label, context, instruction, show { label, store } (payback), inputs [{ id, label, store, prefix,
// suffix, placeholder, demo }], fields [{ label, store, trackingId }], text { formula, savings, invest, month, worst,
// changeZero, afterTooHigh, empty }, chart (labels), buffer, feedback { saved }.
import { h } from '../src/util.js?v=aaadd457';
import { glyph } from '../src/icons.js?v=aaadd457';
import { layout, sheet } from '../src/templates/stage.js?v=aaadd457';
import { scaleOf } from '../src/ghost.js?v=aaadd457';
import { roiChart, money, breakEvenMonth } from './roiChart.js?v=aaadd457';

const num = (s) => { const v = parseFloat(String(s ?? '').replace(/[$,%\s]/g, '')); return isFinite(v) ? v : NaN; };
const fill = (t, o) => t.replace(/\{(\w+)\}/g, (_, k) => (o[k] ?? ''));

export const roiBuilder = {
  scene: () => 'focus',
  mount(ctx) {
    const { screen, ui, zones } = ctx;
    const T = screen.text, pay = screen.part === 'payback';
    const ins = screen.inputs.map((f) => {
      const input = h('input', { class: 'w-input m-rb-in', id: 'm-rb-' + f.id, type: 'text', inputmode: 'decimal', autocomplete: 'off', placeholder: f.placeholder || null, dataset: { store: f.store } });
      input.value = ctx.store.get(f.store) || '';
      const box = h('span', { class: 'm-rb-box' }, f.prefix ? h('span', { class: 'm-rb-fix' }, f.prefix) : null, input, f.suffix ? h('span', { class: 'm-rb-fix' }, f.suffix) : null);
      return { f, input, el: h('div', { class: 'm-rb-field' }, h('label', { class: 'm-rb-label', for: input.id }, f.label), f.help ? h('span', { class: 'm-rb-help' }, f.help) : null, box) };
    });
    const v = (id) => num(ins.find((x) => x.f.id === id)?.input.value);
    const save = h('button', { class: 'w-btn w-btn-primary w-btn-end', type: 'button', dataset: { action: 'save' } }, glyph('g-lock', { size: 20.48, className: 'w-btn-lock' }), h('span', {}, ui.buttons.save));
    const out = h('div', { class: 'm-rb-out', 'aria-live': 'polite' });
    // (personal path, support: a worked line under the fields, the deck's own example)
    const example = screen.example ? h('p', { class: 'm-rb-example' }, screen.example) : null;
    const warn = h('p', { class: 'm-rb-warn', hidden: true });

    // payback: the baseline from F1a on top, the chart beside the fields
    const base = pay ? num(ctx.store.get('roiBaseN')) : NaN;
    const top = pay ? h('p', { class: 'm-rb-show' }, h('span', {}, screen.show.label), h('b', {}, ctx.store.get(screen.show.store) || ui.record.empty)) : null;
    const chart = pay ? roiChart({ months: 12, labels: screen.chart }) : null;

    let before = null;
    const g = !ctx.revisit ? ctx.ghost({ type: 'input',
      steps: () => {
        before = ins.map((x) => x.input.value);
        const at = (el) => () => { const r = el.getBoundingClientRect(), k = scaleOf(el); return { x: r.left + Math.min(40, r.width / 3) * k, y: r.top + Math.min(24, r.height / 2) * k }; };
        return [
          ...ins.map((x) => ({ point: at(x.input), tap: () => { x.input.value = ''; x.input.dispatchEvent(new Event('input')); }, type: x.f.demo != null ? { el: x.input, text: String(x.f.demo) } : null, hold: 200 })),
          { point: () => { const r = save.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, sweep: true, hold: 1400 },
        ];
      },
      restore: () => ins.forEach((x, i) => { if (before) { x.input.value = before[i]; x.input.dispatchEvent(new Event('input')); } }) }) : null;

    const form = h('div', { class: 'm-rb-form', dataset: { part: screen.part } }, h('div', { class: 'm-rb-fields' }, ins.map((x) => x.el)), example, out, warn,
      h('div', { class: 'w-actionbar' }, save));
    const body = pay ? h('div', { class: 'm-rb-two' }, form, h('figure', { class: 'm-rb-chart' }, chart.svg)) : form;
    // kit 0.3.5 frame (13 Dec 2026): one light panel in the frame (the head with "Show me how", the form, the feedback card
    // at its foot); the payback's baseline line is the head's context tag
    const ctxLine = screen.context || (top ? top.textContent.replace(/(is)(\S)/, '$1 $2') : null);
    const sh = ctx.shell({ name: 'roiBuilder', panel: 'light', feedback: true,
      head: { eyebrow: screen.label || null, icon: 'write', context: ctxLine, tools: g ? [g.button] : null }, body });
    sh.panel.classList.add('m-rb-sheet');
    zones.setHintVisible(false);

    // the math, live: returns the outputs (or null while a field is empty or wrong)
    function calc() {
      warn.hidden = true;
      if (!pay) {
        const hrs = v('hours'), items = v('items'), rate = v('rate'), rw = v('rework');
        if ([hrs, items, rate, rw].some((n) => !(n >= 0)) || !(hrs > 0 && items > 0 && rate > 0)) { out.replaceChildren(h('p', { class: 'm-rb-wait' }, T.empty)); return null; }
        // (personal path, stretch: the tools the work pays for today, slide 6's third baseline line)
        const toolsIn = ins.find((x) => x.f.id === 'tools'), tools = toolsIn && toolsIn.input.value.trim() ? v('tools') : 0; // (optional: empty = none)
        if (!(tools >= 0)) { out.replaceChildren(h('p', { class: 'm-rb-wait' }, T.empty)); return null; }
        const labor = hrs * items * 12 * rate, total = labor * (1 + rw / 100) + tools;
        out.replaceChildren(h('p', { class: 'm-rb-formula' }, fill(T.formula, { hours: hrs, items: items.toLocaleString('en-US'), rate: money(rate), labor: money(labor), rework: rw, tools: money(tools) })),
          h('p', { class: 'm-rb-total' }, h('span', {}, screen.fields[0].label), h('b', {}, fill(T.total, { total: money(total) }))));
        return { stores: { roiBaseN: String(Math.round(total)), [screen.fields[0].store]: fill(T.total, { total: money(total) }) } };
      }
      const hrs = num(ctx.store.get('roiHours')), items = num(ctx.store.get('roiItems')), rate = num(ctx.store.get('roiRate'));
      const after = v('after'), build = v('build'), lic = v('lic'), change = v('change'), months = v('months');
      // (Noy, 7 Dec 2026: 'I typed numbers and cannot Save'): without the baseline from the screen before (a jump from the
      // menu or the overview), say so plainly and offer the way back to it
      if (!(base > 0 && hrs > 0)) {
        const back = h('button', { class: 'w-btn w-btn-action m-rb-back', type: 'button', dataset: { action: 'backToBaseline' } }, T.backToBase);
        back.addEventListener('click', () => ctx.goTo(screen.baseScreen));
        out.replaceChildren(h('div', { class: 'm-rb-wait m-rb-block' }, h('span', {}, T.noBase), back)); return null;
      }
      if ([after, build, lic, change, months].some((n) => !(n >= 0)) || !(months >= 1)) { out.replaceChildren(h('p', { class: 'm-rb-wait' }, T.empty)); chart.draw({ invest: 0, monthly: 0, build: 1 }); return null; }
      if (after >= hrs) { out.replaceChildren(h('p', { class: 'm-rb-wait' }, T.afterTooHigh)); return null; }
      const savings = base - after * items * 12 * rate, buffered = savings * (1 - screen.buffer), invest = build + lic + change;
      const monthly = buffered / 12, be = breakEvenMonth(invest, monthly, months), worst = breakEvenMonth(invest, monthly / 2, months);
      chart.draw({ invest, monthly, build: months, worstMonthly: monthly / 2, yMax: Math.max(invest * 1.25, monthly * (12 - months)) });
      if (change === 0) { warn.textContent = T.changeZero; warn.hidden = false; }
      const row = (label, value) => h('p', { class: 'm-rb-row' }, h('span', {}, label), h('b', {}, value));
      // (personal path, stretch: the labor rate +/- screen.sensitivity, slide 11's iteration; savings move with the rate)
      const k = screen.sensitivity, lo = k ? breakEvenMonth(invest, monthly * (1 - k), months) : null, hi = k ? breakEvenMonth(invest, monthly * (1 + k), months) : null;
      const s = { save: fill(T.savings, { n: money(buffered) }), inv: fill(T.invest, { n: money(invest) }), month: fill(k ? T.monthSens : T.month, { n: be, w: worst, lo, hi }) };
      out.replaceChildren(row(T.savingsLabel, s.save), row(T.investLabel, s.inv), row(T.monthLabel, s.month));
      return { stores: { [screen.fields[1].store]: s.save, [screen.fields[2].store]: s.inv, [screen.fields[3].store]: s.month } };
    }
    let result = null, savedShown = false;
    const refresh = () => {
      result = calc();
      save.disabled = !result;
      if (savedShown && result && ins.some((x) => x.input.value.trim() !== (ctx.store.get(x.f.store) || ''))) { savedShown = false; zones.setFeedback({ state: 'hint', text: screen.hint }); }
    };
    ins.forEach((x) => x.input.addEventListener('input', refresh));
    save.addEventListener('click', () => {
      if (!result) return;
      ins.forEach((x) => ctx.store.set(x.f.store, x.input.value.trim()));
      Object.entries(result.stores).forEach(([k, val]) => ctx.store.set(k, val));
      screen.fields.forEach((f) => { if (f.trackingId) ctx.answer({ trackingId: f.trackingId, response: ctx.store.get(f.store), result: 'neutral' }); });
      ctx.complete();
      zones.setFeedback({ state: 'neutral', tone: 'correct', text: screen.feedback.saved });
      savedShown = true; ctx.unlockNext({ focus: true });
    });
    refresh();
    zones.setFeedback({ state: 'hint', text: screen.hint });
    if (ctx.revisit && result) { savedShown = true; zones.setFeedback({ state: 'neutral', tone: 'correct', text: screen.feedback.saved }); ctx.unlockNext({ focus: false }); }
    return { unmount() {} };
  },
};
