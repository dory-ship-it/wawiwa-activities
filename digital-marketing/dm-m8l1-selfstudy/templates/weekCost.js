// DM M8 L1's own screen type weekCost (E4; on breakEven, EAI M2 L5 C1b): the learner moves what one lead costs and the sum answers:
// 50 leads x that cost = a week, and what it means a day, beside the $10 a campaign starts with. Two small tries (a cost to reach),
// each closes with its own line; then the key line, Next. Not tracked.
// Content: lead, count (50), start (10), cost { min, max, value }, asks [{ text, cost, done }], labels { cost, times, week, day, start,
// about, try }, keyLine, needLabel. Look: lesson.css, m8-wk.
import { h, fmt } from '../src/util.js?v=d4185aec';
import { slide } from './hand.js?v=d4185aec';

const usd = (n) => '$' + Math.round(n).toLocaleString('en-US');

export const weekCost = {
  mount(ctx) {
    const { screen, ui } = ctx;
    const L = screen.labels, C = screen.cost, T = screen.asks;
    let at = ctx.revisit ? T.length : 0;
    const tryNo = h('span', { class: 'm8-wk-no' }), tryText = h('h2', {}), done = h('p', { class: 'm8-wk-done', 'aria-live': 'polite' });
    const range = h('input', { class: 'm5-range', type: 'range', min: String(C.min), max: String(C.max), step: '1', value: String(ctx.revisit ? T[0].cost : C.value), id: 'm8-wk-r' });
    const cost = h('output', { for: 'm8-wk-r' });
    const sumCost = h('b', {}), week = h('b', {}), day = h('b', {}), need = h('i'), start = h('i');
    const bar = (label, el, val, kind) => h('div', { class: 'm8-wk-bar', dataset: { kind } }, h('span', {}, label), h('div', {}, el), val);
    const key = h('p', { class: 'm8-key', dataset: { on: 'false' } }, screen.keyLine);
    const top = (C.max * screen.count) / 7;
    function paint() {
      const c = Number(range.value), w = c * screen.count, d = w / 7;
      cost.textContent = usd(c); sumCost.textContent = usd(c); week.textContent = usd(w); day.textContent = L.about + ' ' + usd(d);
      need.style.width = Math.max(1, (100 * d) / top) + '%'; start.style.width = (100 * screen.start) / top + '%';
      range.style.setProperty('--p', `${(100 * (c - C.min)) / (C.max - C.min)}%`); range.setAttribute('aria-valuetext', `${usd(c)}: ${usd(w)}, ${L.about} ${usd(d)}`);
      return c;
    }
    function task() { const t = T[Math.min(at, T.length - 1)]; tryNo.textContent = fmt(L.try, { i: Math.min(at + 1, T.length), n: T.length }); tryText.textContent = t.text; }
    range.addEventListener('input', () => { paint(); done.textContent = ''; });
    range.addEventListener('change', () => { // a try counts where the handle is let go, not on the way
      const c = paint();
      if (at >= T.length || c !== T[at].cost) return;
      done.textContent = T[at].done; at += 1;
      if (at === T.length) { key.dataset.on = 'true'; ctx.complete(); ctx.unlockNext({ focus: false }); } else task();
    });
    const g = !ctx.revisit ? ctx.ghost({ type: 'slide', steps: () => slide(range) }) : null;
    ctx.shell({ name: 'weekCost', head: { action: screen.lead, tools: [g ? g.button : null] }, body: [h('div', { class: 'm8-wk', dataset: { interaction: '' } },
      h('section', { class: 'm8-wk-ask' }, tryNo, tryText, h('label', { for: 'm8-wk-r' }, L.cost, ' ', cost), range, done),
      h('section', { class: 'm8-wk-sum' }, h('p', { class: 'm8-wk-eq' }, h('span', {}, h('b', {}, String(screen.count)), h('small', {}, L.times)), h('i', {}, '×'), h('span', {}, sumCost, h('small', {}, L.each)), h('i', {}, '='), h('span', { class: 'm8-wk-week' }, week, h('small', {}, L.week))),
        bar(L.day, need, day, 'need'), bar(L.start, start, h('b', {}, usd(screen.start)), 'start'))), key], feedback: false });
    ctx.zones.setHintVisible?.(false);
    paint(); task();
    if (ctx.revisit) { done.textContent = T[0].done; key.dataset.on = 'true'; ctx.unlockNext({ focus: false }); } else ctx.need(screen.needLabel || ui.footer.need?.default);
    return { unmount() {} };
  },
  words(screen) { const t = screen.asks[1], L = screen.labels; return [['sum', [screen.lead, t.text, t.done, L.cost, L.times, L.each, L.week, L.day, L.start, screen.keyLine]]]; },
};
