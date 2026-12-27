// DM M8 L1's own screen type crowdCard (C1, "From everyone to your customer"; sketch C1 approved by Noy, 27 Dec 2026): a crowd,
// and six kinds of data one after another (slides 14 to 20). Each choice lights the people it would reach; the right one stays
// (the page and the lists add people, `own`, in turquoise) and writes its line on the audience card. A wrong one is answered with what it does, and can be tried again. Not scored.
// Content: context, instruction, lead, people (count), cardTitle, empty, today, kinds [{ id, name, question, options [{ id, label,
// keep, own, correct, line, reply }], today }], labels { next, finish }, final { instruction, title, text }. Look: lesson.css, m8-cc.
import { h, fmt } from '../src/util.js?v=4c66f9ba';
import { glyph } from '../src/icons.js?v=4c66f9ba';
import { spot } from './hand.js?v=4c66f9ba';

// a filled figure: the kit's user icon is an outline, too thin for a crowd on a photo
const person = () => { const ns = 'http://www.w3.org/2000/svg', s = document.createElementNS(ns, 'svg'), p = document.createElementNS(ns, 'path'); s.setAttribute('viewBox', '0 0 32 38'); s.setAttribute('width', '32'); s.setAttribute('height', '38'); p.setAttribute('fill', 'currentColor'); p.setAttribute('d', 'M16 1a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM2 37c0-11 5-17 14-17s14 6 14 17z'); s.append(p); return s; };

export const crowdCard = {
  mount(ctx) {
    const { screen } = ctx;
    const K = screen.kinds, n = screen.people;
    let at = 0;
    const order = Array.from({ length: n }, (_, i) => (i * 31 + 7) % n); // spreads the lit people over the crowd; 31 and n share no factor
    const crowd = order.map(() => h('span', { class: 'm8-cc-p', dataset: { on: 'true' } }, person()));
    // own: people the page or a list adds; they stand outside the narrowed group and light in turquoise
    const light = (keep, own = 0) => crowd.forEach((p, i) => { const mine = order[i] >= 24 && order[i] < 24 + own; p.dataset.on = String(order[i] < keep || mine); p.dataset.own = String(mine); });
    const tabs = K.map((k) => h('li', { dataset: { state: '' } }, k.name, h('span', { 'aria-hidden': 'true' }, glyph('g-check', { size: 15 }))));
    const lines = K.map((k) => h('li', { dataset: { on: 'false' } }, h('small', {}, k.name), h('span', {}, screen.empty)));
    const ask = h('div', { class: 'm8-cc-ask' });
    const setLine = (i) => { const k = K[i]; lines[i].dataset.on = 'true'; lines[i].lastChild.textContent = k.options.find((o) => o.correct).line; tabs[i].dataset.state = 'ok'; };
    const rightOf = (i) => K[i].options.find((o) => o.correct);
    let first = [];
    function open(i, live) {
      const k = K[i];
      at = i; tabs[i].dataset.state = 'on';
      const reply = h('p', { class: 'm8-cc-reply', 'aria-live': 'polite' });
      const foot = h('p', { class: 'm8-cc-today' }, h('b', {}, screen.today + ' '), k.today);
      const go = h('button', { class: 'w-btn w-btn-primary m8-cc-next', type: 'button', hidden: true, dataset: { action: 'nextKind' } }, i < K.length - 1 ? fmt(screen.labels.next, { name: K[i + 1].name }) : screen.labels.finish);
      const opts = k.options.map((o) => {
        const b = h('button', { class: 'm8-cc-opt', type: 'button', dataset: { id: o.id } }, o.label);
        b.addEventListener('click', () => {
          light(o.keep, o.own); reply.textContent = o.reply;
          if (!o.correct) { b.disabled = true; b.dataset.no = 'true'; return; }
          opts.forEach((x) => { x.disabled = true; }); b.dataset.yes = 'true';
          setLine(i); foot.hidden = true; go.hidden = false; go.focus({ preventScroll: true });
        });
        return b;
      });
      if (!first.length) first = opts;
      go.addEventListener('click', () => { if (i < K.length - 1) open(i + 1, true); else end(true); });
      const title = h('h2', { tabindex: '-1' }, k.question);
      ask.replaceChildren(title, h('div', { class: 'm8-cc-opts', role: 'group' }, opts), reply, foot, go);
      if (live) title.focus({ preventScroll: true });
    }
    function end(live) {
      K.forEach((_, i) => setLine(i)); light(rightOf(K.length - 1).keep, rightOf(K.length - 1).own);
      const title = h('h2', { tabindex: '-1' }, screen.final.title);
      ask.replaceChildren(title, h('p', { class: 'm8-cc-text' }, screen.final.text), h('p', { class: 'm8-cc-today' }, screen.final.next));
      if (live) { title.focus({ preventScroll: true }); ctx.complete(); }
      ctx.unlockNext({ focus: false });
    }
    const g = !ctx.revisit ? ctx.ghost({ type: 'choice', steps: () => first.map((b) => spot(b)) }) : null;
    ctx.shell({ name: 'crowdCard', kind: 'stage', head: { context: screen.context || null, action: screen.lead || null, tools: [g ? g.button : null] },
      body: [h('div', { class: 'm8-cc', dataset: { interaction: '' } }, h('ol', { class: 'm8-cc-tabs' }, tabs), h('div', { class: 'm8-cc-row' }, ask, h('div', { class: 'm8-cc-crowd', 'aria-hidden': 'true' }, crowd), h('div', { class: 'm8-cc-card' }, h('h2', {}, screen.cardTitle), h('ul', {}, lines))))], feedback: false });
    ctx.zones.setHintVisible?.(false);
    if (ctx.revisit) end(false); else { light(n); open(0, false); ctx.need(screen.needLabel); }
    return { get at() { return at; } };
  },
  words(screen, { opt = (l) => l } = {}) {
    const all = [screen.context, screen.lead];
    return [...screen.kinds.map((k) => [k.id, [...all, k.question, k.today, ...opt(k.options.map((o) => o.label))]]), ['end', [...all, screen.final.title, screen.final.text, screen.final.next]]];
  },
};
