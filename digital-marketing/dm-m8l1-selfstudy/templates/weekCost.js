// DM M8 L1's own screen type weekCost (E4; rebuilt after Noy's notes, 28 Dec 2026: "only a slider that moves, no question and no
// feedback"): a guess that is checked. For each client the learner knows what one lead costs, sets a daily budget and presses Check:
// the sum opens (50 leads x that cost, a week, a day), the guess stands beside what the week needs and the $10 a campaign starts
// with, and one line says how far it was. Then the next client. The hand pulls the slider. One guess each, not tracked, not scored.
// Content: lead, count (50), start (10), guess { min, max, step, value, near (share) }, clients [{ name, text, cost }], labels { client,
// guess, check, move, next, times, each, week, mine, day, start, about, hidden }, replies { low, high, near } ({g} the guess, {n} the
// leads it buys in a week, {need}), keyLine, needLabel. Look: lesson.css, m8-wk.
import { h, fmt } from '../src/util.js?v=0e4fa840';
import { checkButton } from '../src/templates/decision.js?v=0e4fa840';
import { drag } from './hand.js?v=0e4fa840';

const usd = (n) => '$' + Math.round(n).toLocaleString('en-US');

export const weekCost = {
  mount(ctx) {
    const { screen, ui } = ctx;
    const L = screen.labels, G = screen.guess, C = screen.clients;
    let at = 0, moved = false, open = false;
    const no = h('p', { class: 'm8-wk-no' }), title = h('h2', { tabindex: '-1' }), reply = h('p', { class: 'm8-wk-done', 'aria-live': 'polite' });
    const range = h('input', { class: 'm5-range', type: 'range', min: String(G.min), max: String(G.max), step: String(G.step), value: String(G.value), id: 'm8-wk-r' });
    const mine = h('output', { for: 'm8-wk-r' });
    const cost = h('b', {}), week = h('b', {}), day = h('b', {}), mineV = h('b', {}), need = h('i'), my = h('i'), start = h('i');
    const bar = (label, el, val, kind) => h('div', { class: 'm8-wk-bar', dataset: { kind } }, h('span', {}, label), h('div', {}, el), val);
    const key = h('p', { class: 'm8-key', dataset: { on: 'false' } }, screen.keyLine);
    const check = checkButton(ui, L.check, () => answer(true), L.move);
    const next = h('button', { class: 'w-btn w-btn-primary', type: 'button', hidden: true, dataset: { action: 'nextClient' } }, L.next);
    const needOf = (c) => (c * screen.count) / 7, wide = (v) => Math.min(100, (100 * v) / G.max) + '%';
    function paint() {
      const v = Number(range.value);
      mine.textContent = mineV.textContent = usd(v); my.style.width = wide(v); start.style.width = wide(screen.start);
      range.style.setProperty('--p', `${(100 * (v - G.min)) / (G.max - G.min)}%`); range.setAttribute('aria-valuetext', `${usd(v)} ${L.day}`);
      check.disabled = !moved || open;
    }
    function client(i, live) {
      at = i; open = false; moved = false; const c = C[i];
      no.textContent = fmt(L.client, { i: i + 1, n: C.length, name: c.name }); title.textContent = c.text; cost.textContent = usd(c.cost);
      week.textContent = day.textContent = L.hidden; need.style.width = '0'; reply.textContent = ''; range.disabled = false; range.value = String(G.value); check.hidden = false; next.hidden = true;
      paint(); if (live) title.focus({ preventScroll: true });
    }
    function answer(live) {
      const c = C[at].cost, g = Number(range.value), d = needOf(c); open = true;
      week.textContent = usd(c * screen.count); day.textContent = `${L.about} ${usd(d)}`; need.style.width = wide(d);
      const far = Math.abs(g - d) / d <= G.near ? 'near' : g < d ? 'low' : 'high';
      reply.dataset.tone = far === 'near' ? 'ok' : 'no'; reply.textContent = fmt(screen.replies[far], { g: usd(g), n: Math.round((g * 7) / c), need: usd(d) });
      range.disabled = true; check.hidden = true; paint();
      if (at < C.length - 1) { next.hidden = false; if (live) next.focus({ preventScroll: true }); return; }
      key.dataset.on = 'true'; if (live) ctx.complete(); ctx.unlockNext({ focus: false });
    }
    range.addEventListener('input', () => { moved = true; paint(); });
    range.addEventListener('change', () => { moved = true; paint(); });
    next.addEventListener('click', () => client(at + 1, true));
    const pull = drag(range, (G.min + G.max) / 2, paint);
    const g = !ctx.revisit ? ctx.ghost({ type: 'slide', steps: pull.steps, restore: pull.restore }) : null;
    ctx.shell({ name: 'weekCost', head: { action: screen.lead, tools: [g ? g.button : null] }, body: [h('div', { class: 'm8-wk', dataset: { interaction: '' } },
      h('section', { class: 'm8-wk-ask' }, no, title, h('label', { for: 'm8-wk-r' }, L.guess, ' ', mine), range, h('div', { class: 'm8-wk-act' }, reply, check, next)),
      h('section', { class: 'm8-wk-sum' }, h('p', { class: 'm8-wk-eq' }, h('span', {}, h('b', {}, String(screen.count)), h('small', {}, L.times)), h('i', {}, '×'), h('span', {}, cost, h('small', {}, L.each)), h('i', {}, '='), h('span', { class: 'm8-wk-week' }, week, h('small', {}, L.week))),
        bar(L.mine, my, mineV, 'mine'), bar(L.needs, need, day, 'need'), bar(L.start, start, h('b', {}, usd(screen.start)), 'start'))), key], feedback: false });
    ctx.zones.setHintVisible?.(false);
    if (ctx.revisit) { client(C.length - 1, false); range.value = String(Math.round(needOf(C[at].cost) / G.step) * G.step); answer(false); }
    else { client(0, false); ctx.need(screen.needLabel || ui.footer.need?.default); }
    return { unmount() {} };
  },
  words(screen) { const c = screen.clients[1], L = screen.labels; return [['sum', [screen.lead, c.text, screen.replies.low, L.guess, L.times, L.each, L.week, L.mine, L.needs, L.start, screen.keyLine]]]; },
};
