// DM M8 L1's own screen type crowdCard (C1; rebuilt after Noy's notes, 28 Dec 2026: "would they know the answer? the interface is
// not clear"): one customer says one thing about himself, and the learner chooses the audience setting that finds people like him.
// So the answer is on the screen. Six settings, one after another (slides 14 to 20). The crowd at the right shows who still sees the
// ad, with the count; the page and the lists add people (`own`, turquoise). A wrong choice is answered with what it does, and can be
// tried again. At the end the panel turns into the whole audience. Not scored.
// Content: instruction, lead, people (count), customer { img, alt, label }, crowd (the line under the count, {n}), today,
// kinds [{ id, name, says, question, options [{ id, label, keep, own, correct, line, reply }], today }], labels { step, next, finish },
// final { title, text, next }. Look: lesson.css, m8-cc.
import { h, fmt } from '../src/util.js?v=bcdbe650';
import { spot } from './hand.js?v=bcdbe650';

// a filled figure: the kit's user icon is an outline, too thin for a crowd on a photo
const person = () => { const ns = 'http://www.w3.org/2000/svg', s = document.createElementNS(ns, 'svg'), p = document.createElementNS(ns, 'path'); s.setAttribute('viewBox', '0 0 32 38'); s.setAttribute('width', '29'); s.setAttribute('height', '34'); p.setAttribute('fill', 'currentColor'); p.setAttribute('d', 'M16 1a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM2 37c0-11 5-17 14-17s14 6 14 17z'); s.append(p); return s; };

export const crowdCard = {
  mount(ctx) {
    const { screen } = ctx;
    const K = screen.kinds, n = screen.people, C = screen.customer;
    let at = 0;
    const order = Array.from({ length: n }, (_, i) => (i * 31 + 7) % n); // spreads the lit people over the crowd; 31 and n share no factor
    const crowd = order.map(() => h('span', { class: 'm8-cc-p', dataset: { on: 'true' } }, person()));
    const count = h('b', {}), seen = h('p', { class: 'm8-cc-count' }, count, h('span', {}, screen.crowd));
    // own: people the page or a list adds; they stand outside the narrowed group and light in turquoise
    const light = (keep, own = 0) => { count.textContent = String(keep + own); crowd.forEach((p, i) => { const mine = order[i] >= 24 && order[i] < 24 + own; p.dataset.on = String(order[i] < keep || mine); p.dataset.own = String(mine); }); };
    const rightOf = (i) => K[i].options.find((o) => o.correct);
    const says = h('p', { class: 'm8-cc-quote' }), ask = h('div', { class: 'm8-cc-ask' });
    const top = h('div', { class: 'm8-cc-who' }, h('img', { src: C.img, alt: C.alt }), h('div', {}, h('p', { class: 'm8-cc-label' }, C.label), says));
    const panel = h('section', { class: 'm8-cc-panel' }, top, ask);
    let first = [];
    function open(i, live) {
      const k = K[i];
      at = i; says.textContent = k.says;
      const reply = h('div', { class: 'm8-cc-reply', 'aria-live': 'polite' });
      const go = h('button', { class: 'w-btn w-btn-primary m8-cc-next', type: 'button', hidden: true, dataset: { action: 'nextKind' } }, i < K.length - 1 ? screen.labels.next : screen.labels.finish);
      const opts = k.options.map((o) => {
        const b = h('button', { class: 'm8-cc-opt', type: 'button', dataset: { id: o.id } }, o.label);
        b.addEventListener('click', () => {
          light(o.keep, o.own); reply.dataset.tone = o.correct ? 'ok' : 'no'; reply.replaceChildren(h('p', {}, o.reply));
          if (!o.correct) { b.disabled = true; b.dataset.no = 'true'; return; }
          opts.forEach((x) => { x.disabled = true; }); b.dataset.yes = 'true';
          reply.append(h('p', { class: 'm8-cc-today' }, h('b', {}, screen.today + ' '), k.today)); go.hidden = false; go.focus({ preventScroll: true });
        });
        return b;
      });
      if (!first.length) first = opts;
      go.addEventListener('click', () => { if (i < K.length - 1) open(i + 1, true); else end(true); });
      const title = h('h2', { tabindex: '-1' }, k.question);
      ask.replaceChildren(h('p', { class: 'm8-cc-label' }, fmt(screen.labels.step, { i: i + 1, n: K.length, name: k.name })), title, h('div', { class: 'm8-cc-opts', role: 'group', dataset: { n: String(opts.length) } }, opts), h('div', { class: 'm8-cc-foot' }, reply, go));
      if (live) title.focus({ preventScroll: true });
    }
    function end(live) {
      const r = rightOf(K.length - 1);
      light(r.keep, r.own); top.hidden = true;
      const title = h('h2', { tabindex: '-1' }, screen.final.title);
      ask.replaceChildren(title, h('ul', { class: 'm8-cc-list' }, K.map((k, i) => h('li', {}, h('small', {}, k.name), h('span', {}, rightOf(i).line)))), h('p', { class: 'm8-cc-text' }, screen.final.text), h('p', { class: 'm8-cc-today' }, screen.final.next));
      if (live) { title.focus({ preventScroll: true }); ctx.complete(); }
      ctx.unlockNext({ focus: false });
    }
    const g = !ctx.revisit ? ctx.ghost({ type: 'choice', steps: () => first.map((b) => spot(b, 0.5, 0.6)) }) : null;
    ctx.shell({ name: 'crowdCard', kind: 'stage', head: { action: screen.lead || null, tools: [g ? g.button : null] },
      body: [h('div', { class: 'm8-cc', dataset: { interaction: '' } }, panel, h('div', { class: 'm8-cc-side' }, seen, h('div', { class: 'm8-cc-crowd', 'aria-hidden': 'true' }, crowd)))], feedback: false });
    ctx.zones.setHintVisible?.(false);
    if (ctx.revisit) end(false); else { light(n); open(0, false); ctx.need(screen.needLabel); }
    return { get at() { return at; } };
  },
  words(screen, { opt = (l) => l } = {}) {
    const all = [screen.lead, screen.crowd];
    return [...screen.kinds.map((k) => [k.id, [...all, screen.customer.label, k.says, k.question, k.today, ...opt(k.options.map((o) => o.label))]]), ['end', [...all, screen.final.title, screen.final.text, screen.final.next, ...screen.kinds.flatMap((k) => [k.name, k.options.find((o) => o.correct).line])]]];
  },
};
