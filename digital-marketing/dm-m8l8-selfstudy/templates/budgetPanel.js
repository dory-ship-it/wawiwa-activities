// DM M8 L8's own screen type budgetPanel (E0; it had the table that opens, which Noy asked to drop, 28 Dec 2026). Three settings with
// a few choices each; every choice changes one picture of the campaign's month. Next opens once every setting has a choice. Not scored.
// Content: rows [{ id (much, long, pay), name, start, options [{ id, label, line, icon, what }] }], labels, keyLine, sayDone, needLabel.
// Look: lesson.css, l8-bp.
import { h } from '../src/util.js?v=e08dfcf3';
import { icon } from '../src/icons.js?v=e08dfcf3';
import { stage8, key8 } from './stage8.js?v=e08dfcf3';
import { spot } from './hand.js?v=e08dfcf3';

const DAYS = 28, WAVE = [62, 88, 40, 96, 55, 30, 74, 92, 48, 70, 36, 84, 60, 98], CUT = 60;

export const budgetPanel = {
  mount(ctx) {
    const { screen } = ctx, L = screen.labels, set = {}, key = key8(screen.keyLine), btns = [];
    const lines = Object.fromEntries(screen.rows.map((r) => [r.id, h('p', { 'aria-live': 'polite' }, r.start)]));
    const rows = screen.rows.map((r) => h('section', { class: 'l8-bp-set', dataset: { row: r.id } }, h('h2', {}, r.name), h('div', { role: 'group', 'aria-label': r.name }, r.options.map((o) => { const b = h('button', { class: 'l8-bp-opt', type: 'button', 'aria-pressed': 'false', dataset: { id: o.id } }, o.label); b.addEventListener('click', () => press(r, o, true)); btns.push([r, o, b]); return b; })), lines[r.id]));
    const bars = Array.from({ length: DAYS }, () => h('i')), lim = h('span', { class: 'l8-bp-lim' }, L.day), whole = h('div', { class: 'l8-bp-whole' }, h('span', {}, L.whole), h('i')), from = h('span', {}), to = h('span', {}), pay = h('p', { class: 'l8-bp-pay' });
    const pic = h('div', { class: 'l8-bp-pic' }, h('h2', {}, L.month), h('div', { class: 'l8-bp-plot', role: 'img', 'aria-label': L.alt }, bars, lim), h('div', { class: 'l8-bp-days' }, from, to), whole, pay);
    const s = stage8(ctx, 'budgetPanel', h('div', { class: 'l8-bp' }, h('div', { class: 'l8-bp-row' }, h('div', { class: 'l8-bp-sets', dataset: { interaction: '' } }, rows), pic), key), { steps: () => [spot(btns[0][2])] });
    function paint() {
      btns.forEach(([r, o, b]) => b.setAttribute('aria-pressed', String(set[r.id] === o.id)));
      const much = set.much || '', dates = set.long === 'dates'; pic.dataset.much = much; pic.dataset.long = set.long || '';
      bars.forEach((b, i) => { const on = !!much && (!dates || (i >= 8 && i < 18)), v = WAVE[i % WAVE.length]; b.style.height = (!much ? v / 2.4 : on ? (much === 'total' ? v : Math.min(v, CUT)) : 4) + '%'; b.dataset.on = String(on); });
      from.textContent = dates ? L.start : L.today; to.textContent = dates ? L.end : set.long === 'open' ? L.open : L.monthEnd;
      const o = screen.rows.find((r) => r.id === 'pay').options.find((x) => x.id === set.pay);
      pay.replaceChildren(...(o ? [icon(o.icon, { size: 26 }), h('span', {}, L.pay, ' ', h('b', {}, o.what))] : []));
    }
    function press(r, o, user) {
      set[r.id] = o.id; lines[r.id].textContent = o.line; paint();
      if (key.dataset.on === 'false' && screen.rows.every((x) => set[x.id])) { key.dataset.on = 'true'; s.say(screen.sayDone); s.finish(user, false); }
    }
    paint();
    if (ctx.revisit) screen.rows.forEach((r) => press(r, r.options[0], false));
    return { unmount() {} };
  },
  words(screen) { return [['settings', [screen.lead, ...screen.rows.flatMap((r) => [r.name, r.start, ...r.options.map((o) => o.label)]), screen.labels.month, screen.keyLine]]]; },
};
