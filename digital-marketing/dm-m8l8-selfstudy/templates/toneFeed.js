// DM M8 L8's own screen type toneFeed (E3; sketch E3 seen by Noy, 28 Dec 2026, and checked by two cold readers): four ads as a reader
// at work would meet them. Good or Too pushy on each, then Check (locked until all are judged). Two checks: the first keeps the
// right ones and gives the others back; at the end the reader answers every ad. One graded matching.
// Content: cards [{ n, by, tone, text, column: good or pushy, reply }], promoted, says { good, pushy, right, shown }, retry, final { lead,
// leadShown }, needLabel. Look: lesson.css, l8-tf.
import { h } from '../src/util.js?v=9acb0f6f';
import { glyph } from '../src/icons.js?v=9acb0f6f';
import { checkButton } from '../src/templates/decision.js?v=9acb0f6f';

const NS = 'http://www.w3.org/2000/svg';
const thumb = () => {
  const s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path');
  for (const [k, v] of [['viewBox', '0 0 24 24'], ['width', '24'], ['height', '24'], ['aria-hidden', 'true']]) s.setAttribute(k, v);
  for (const [k, v] of [['d', 'M7 11v9h9l3-7v-3h-6l1-6-2-1-5 8zM7 11H4v9h3'], ['fill', 'none'], ['stroke', 'currentColor'], ['stroke-width', '2.2'], ['stroke-linejoin', 'round']]) p.setAttribute(k, v);
  s.append(p); return s;
};

export const toneFeed = {
  mount(ctx) {
    const { screen, ui, zones } = ctx, L = screen.says, tid = screen.tracking[0].id, P = screen.cards;
    const set = {}, kept = new Set();
    let checks = 0, over = false;
    const live = h('p', { class: 'w-sr-only', 'aria-live': 'polite' });
    const say = (t) => { const s = document.querySelector('.w-main .w-head-action'); if (s) s.textContent = t; live.textContent = t; };
    const want = (p) => p.column;
    const check = checkButton(ui, ui.buttons.check, () => doCheck(), screen.needLabel);
    const posts = P.map((p) => {
      const chips = ['good', 'pushy'].map((v) => {
        const b = h('button', { class: 'l8-tf-chip', type: 'button', 'aria-pressed': 'false', dataset: { v } }, thumb(), L[v]);
        b.addEventListener('click', () => { if (over || kept.has(p.n)) return; set[p.n] = v; paint(); }); return b;
      });
      const mark = h('span', { class: 'l8-tf-mark', hidden: true }), q = h('q', { hidden: true }, p.reply);
      return { p, chips, mark, q, el: h('article', { class: 'l8-tf-post', dataset: { n: String(p.n) } },
        h('header', {}, h('i', { 'aria-hidden': 'true', dataset: { tone: p.tone } }), h('div', {}, h('b', {}, p.by), h('small', {}, screen.promoted)), mark),
        h('p', {}, p.text), h('footer', {}, h('div', { role: 'group', 'aria-label': `${p.by}, ${p.n}` }, chips), q)) };
    });
    function paint() {
      posts.forEach((x) => x.chips.forEach((b) => { b.setAttribute('aria-pressed', String(set[x.p.n] === b.dataset.v)); b.disabled = over || kept.has(x.p.n); }));
      check.disabled = over || !P.every((p) => set[p.n]);
    }
    function tag(n, ok) {
      const x = posts.find((y) => y.p.n === n);
      x.mark.replaceChildren(...(ok ? [glyph('g-check', { size: 16 })] : []), ok ? L.right : L.shown);
      x.mark.dataset.ok = String(ok); x.mark.hidden = false; x.q.hidden = false;
    }
    function doCheck() {
      checks += 1;
      const wrong = P.filter((p) => set[p.n] !== want(p)).map((p) => p.n);
      if (wrong.length && checks < 2) {
        P.filter((p) => !wrong.includes(p.n)).forEach((p) => { kept.add(p.n); tag(p.n, true); });
        wrong.forEach((n) => { delete set[n]; });
        ctx.secondTry?.(); say(screen.retry); paint(); return;
      }
      finish(wrong, true);
    }
    function finish(wrong, go) {
      over = true;
      const response = P.map((p) => `${p.n}.${set[p.n]}`).join(',');
      P.forEach((p) => { tag(p.n, !wrong.includes(p.n)); set[p.n] = want(p); });
      paint(); zones.setTool();
      if (go) ctx.answer({ trackingId: tid, response, result: wrong.length ? 'wrong' : 'correct' });
      say(wrong.length ? screen.final.leadShown : screen.final.lead);
      ctx.complete(); ctx.unlockNext({ focus: go });
    }
    ctx.shell({ name: 'toneFeed', kind: 'stage', head: { action: screen.lead }, body: [h('div', { class: 'l8-tf', dataset: { interaction: '' } }, posts.map((x) => x.el), zones.band, live)], feedback: false });
    zones.setHintVisible?.(false);
    if (ctx.revisit) { P.forEach((p) => { set[p.n] = want(p); }); finish([], false); }
    else { zones.setTool(check); paint(); ctx.need(screen.needLabel); }
    return { unmount() {} };
  },
  words(screen) { return [['feed', [screen.lead, ...screen.cards.flatMap((p) => [p.by, p.text])]]]; },
};
