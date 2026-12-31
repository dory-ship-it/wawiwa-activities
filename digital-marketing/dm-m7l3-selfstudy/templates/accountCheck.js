// DM M7 L3's own screen type accountCheck (G4; Noy, 28 Dec 2026, on the five empty cards it replaces: "more creative, beautiful
// and impressive"): the five common mistakes (slide 83) as a visitor sees them on an iPhone, one at a time. The learner answers
// for the account they work on; every "yes" writes one line into next month's Gantt, the page the lesson hands in (slide 73).
// Personal answers: never marked, never sent; only the picks are kept in the lesson's own state for a second visit.
// Content: instruction, lead, checks [{ id, question, scene { kind: last | photo | comments | nameless | bought, ... }, fix, weeks [4 of 0/1] }],
// labels { count, yes, no, plan, weeks [4], empty }, good (the account at the end), closing, closingNone, needLabel. Look: lesson.css, m7-ac.
import { h, fmt, reducedMotion } from '../src/util.js?v=1284f404';
import { icon } from '../src/icons.js?v=1284f404';
import { iphone, svg } from './iphone.js?v=1284f404';
import { img } from './phoneViews.js?v=1284f404';

const SCENE = {
  last: (s) => [h('div', { class: 'm7-pv-by' }, h('i', {}, s.initials), h('span', {}, h('b', {}, s.name), h('small', { class: s.good ? '' : 'm7-ac-hot' }, s.ago))), img(s.src, s.position, 'm7-pv-post'), h('div', { class: 'm7-pv-acts' }, svg('heart', 25), svg('talk', 25), svg('send', 25), svg('save', 25)), h('p', { class: 'm7-ac-cap' }, h('b', {}, s.name), ' ' + s.caption)],
  photo: (s) => [h('div', { class: 'm7-pv-by' }, h('i', {}, s.initials), h('span', {}, h('b', {}, s.name), h('small', {}, s.ago))), h('div', { class: 'm7-ac-blur' }, img(s.src, s.position)), h('div', { class: 'm7-pv-acts' }, svg('heart', 25), svg('talk', 25), svg('send', 25), svg('save', 25))],
  comments: (s) => [h('p', { class: 'm7-pv-title' }, s.title), h('ul', { class: 'm7-pv-chats' }, s.items.map((c) => h('li', {}, h('i', {}, c.name[0]), h('span', {}, h('b', {}, c.name, h('em', { class: 'm7-ac-hot' }, c.ago)), h('small', {}, c.text)))))],
  nameless: (s) => [h('p', { class: 'm7-pv-title' }, s.handle), h('div', { class: 'm7-pv-me' }, h('i', { class: 'm7-ac-nobody' }, icon('user', { size: 34 })), h('span', {}, s.stats.map((x) => h('small', {}, h('b', {}, x[0]), x[1])))), h('p', { class: 'm7-ac-nobio m7-ac-hot' }, s.bio), h('div', { class: 'm7-pv-grid' }, s.photos.map((p) => img(p)))],
  bought: (s) => [h('p', { class: 'm7-pv-title' }, s.title), h('ul', { class: 'm7-pv-chats m7-ac-bots' }, s.items.map((t) => h('li', {}, h('i'), h('span', {}, h('b', {}, t), h('small', { class: 'm7-ac-hot' }, s.note)))))],
};

export const accountCheck = {
  mount(ctx) {
    const { screen } = ctx;
    const C = screen.checks, L = screen.labels;
    const said = ctx.flags.get('said') || {};
    let k = 0;
    const glass = h('div', { class: 'm7-pt-glass' });
    const phone = iphone('m7-pt-phone', [glass], { attrs: { 'aria-hidden': 'true' } });
    const count = h('p', { class: 'm7-ac-count' }), q = h('h2', { class: 'm7-ac-q', tabindex: '-1' });
    const yn = ['yes', 'no'].map((a) => { const b = h('button', { class: 'm7-ac-btn', type: 'button', dataset: { answer: a } }, L[a]); b.addEventListener('click', () => answer(a)); return b; });
    const ask = h('div', { class: 'm7-ac-ask', 'aria-live': 'polite' }, count, q, h('div', { class: 'm7-ac-yn' }, yn));
    const rows = h('div', { class: 'm7-ac-rows', 'aria-live': 'polite' });
    const plan = h('section', { class: 'm7-ac-plan' }, h('header', {}, h('b', {}, L.plan), h('div', {}, L.weeks.map((w) => h('span', {}, w)))), rows);
    const rowOf = (c) => h('p', { class: 'm7-ac-row' }, h('span', {}, c.fix), h('span', { class: 'm7-ac-bars', 'aria-hidden': 'true' }, c.weeks.map((w) => h('i', { dataset: { on: String(!!w) } }))));
    const drawRows = () => { const yes = C.filter((c) => said[c.id] === 'yes'); rows.replaceChildren(...(yes.length ? yes.map(rowOf) : [h('p', { class: 'm7-ac-empty' }, L.empty)])); return yes; };
    function show(focus) {
      const c = C[k];
      glass.replaceChildren(...SCENE[c.scene.kind](c.scene)); count.textContent = fmt(L.count, { i: k + 1, n: C.length }); q.textContent = c.question;
      if (!reducedMotion()) glass.animate([{ opacity: 0.1, transform: 'translateX(24px)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'ease-out' });
      if (focus) q.focus({ preventScroll: true });
      ctx.need(screen.needLabel);
    }
    function answer(a) {
      said[C[k].id] = a; ctx.flags.set('said', said);
      drawRows();
      if (a === 'yes' && !reducedMotion()) rows.lastElementChild.animate([{ opacity: 0, transform: 'translateY(-34px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
      k += 1;
      if (k < C.length) show(true); else end(true);
    }
    function end(live) {
      glass.replaceChildren(...SCENE[screen.good.kind](screen.good)); // the last mistake leaves the phone: an account that is fine
      const yes = drawRows();
      ask.dataset.end = 'true';
      ask.replaceChildren(h('p', { class: 'm7-ac-key' }, yes.length ? screen.closing : screen.closingNone));
      if (live) ctx.complete();
      ctx.unlockNext({ focus: live });
    }
    const g = !ctx.revisit && !ctx.screen.ghost?.obvious ? ctx.ghost({ type: 'choice', steps: () => yn.map((el) => ({ el, sweep: true })) }) : null;
    ctx.shell({ name: 'accountCheck', kind: 'stage', head: { action: screen.lead || null, tools: [g ? g.button : null] }, body: [h('div', { class: 'm7-ac', dataset: { interaction: '' } }, ask, plan)], feedback: false, extra: [phone] });
    ctx.zones.setHintVisible?.(false);
    drawRows();
    if (ctx.revisit) end(false); else { Object.keys(said).forEach((x) => delete said[x]); drawRows(); show(false); }
  },
  words(screen) { const all = [screen.lead, screen.labels.plan, ...screen.labels.weeks]; return [...screen.checks.map((c) => [c.id, [...all, c.question, screen.labels.yes, screen.labels.no]]), ['end', [...all, ...screen.checks.map((c) => c.fix), screen.closing]]]; },
};
