// DM M8 L8's own screen type formFill (F1; follows DM M4 L1's mapFill, approved there): the conversion form with four open fields. Each
// field has its choices beside it; Check when all are full. Two checks: the first keeps the right ones and empties the others.
// One graded matching. Content: variant 'cases', file, cards [{ n, name, ask, choices [{ id, label }], column (the right id), why }],
// retry, final { lead, leadShown }, keyLine, needLabel. Look: lesson.css, l8-fo.
import { h } from '../src/util.js?v=9acb0f6f';
import { glyph } from '../src/icons.js?v=9acb0f6f';
import { checkButton } from '../src/templates/decision.js?v=9acb0f6f';
import { stage8, key8, btn8 } from './stage8.js?v=9acb0f6f';

export const formFill = {
  mount(ctx) {
    const { screen, ui, zones } = ctx, P = screen.cards, tid = screen.tracking[0].id, set = {}, kept = new Set(), key = key8(screen.keyLine);
    let checks = 0, over = false;
    const rows = P.map((p) => {
      const val = h('b', { class: 'l8-fo-val' }), why = h('small', {}), chips = p.choices.map((c) => { const b = h('button', { class: 'l8-fo-chip', type: 'button', 'aria-pressed': 'false', dataset: { v: c.id } }, c.label); b.addEventListener('click', () => { if (over || kept.has(p.n)) return; set[p.n] = c.id; paint(); }); return b; });
      return { p, val, why, chips, el: h('div', { class: 'l8-fo-row', dataset: { n: String(p.n) } }, p.img ? h('img', { src: p.img, alt: '' }) : null, h('div', {}, h('h2', {}, p.name), p.ask ? h('span', {}, p.ask) : null), h('div', { class: 'l8-fo-chips', role: 'group', 'aria-label': p.name }, chips), why) };
    });
    const check = checkButton(ui, ui.buttons.check, () => doCheck(), screen.needLabel);
    const G = screen.page, page = G ? h('aside', { class: 'l8-fo-page' }, h('p', {}, G.note), h('div', {}, h('small', {}, G.url), h('i', { 'aria-hidden': 'true' }, glyph('g-check', { size: 34 })), h('b', {}, G.title), h('span', {}, G.text))) : null;
    const s = stage8(ctx, 'formFill', h('div', { class: 'l8-fo', dataset: { look: screen.look || 'form' } }, h('section', { class: 'l8-fo-form', dataset: { interaction: '' } }, screen.file ? h('header', {}, screen.file) : null, rows.map((x) => x.el)), page, h('div', { class: 'l8-foot' }, zones.band, key)));
    function paint() {
      rows.forEach((x) => { const locked = over || kept.has(x.p.n); x.el.dataset.ok = String(locked); x.chips.forEach((b) => { b.setAttribute('aria-pressed', String(set[x.p.n] === b.dataset.v)); b.disabled = locked; }); x.why.replaceChildren(...(locked ? [glyph('g-check', { size: 15 }), x.p.why] : [])); });
      check.disabled = over || !P.every((p) => set[p.n]);
    }
    function doCheck() {
      checks += 1; const wrong = P.filter((p) => set[p.n] !== p.column).map((p) => p.n);
      if (wrong.length && checks < 2) { P.forEach((p) => { if (wrong.includes(p.n)) delete set[p.n]; else kept.add(p.n); }); ctx.secondTry?.(); s.say(screen.retry); paint(); return; }
      finish(wrong, true);
    }
    function finish(wrong, user) {
      over = true; const response = P.map((p) => `${p.n}.${set[p.n]}`).join(',');
      P.forEach((p) => { set[p.n] = p.column; }); paint(); zones.setTool();
      if (user) ctx.answer({ trackingId: tid, response, result: wrong.length ? 'wrong' : 'correct' });
      s.say(wrong.length ? screen.final.leadShown : screen.final.lead); key.dataset.on = 'true'; s.finish(user, user);
    }
    if (ctx.revisit) { P.forEach((p) => { set[p.n] = p.column; }); finish([], false); } else { zones.setTool(check); paint(); }
    return { unmount() {} };
  },
  words(screen) { return [['form', [screen.lead, screen.file, ...screen.cards.flatMap((p) => [p.name, p.ask, ...p.choices.map((c) => c.label)])]]]; },
};
