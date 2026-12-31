// DM M5 L3's own screen type phraseTest (D4; Noy's round 2, 22 Dec 2026: "I do not feel there is much use in this design").
// The learner types the one phrase they would test for their own business and sees it at once in a search ad; then picks its
// kind (long tail or focused, no right answer) and gets that kind's advice and a small test card to take to Module 6.
// The phrase stays in this page's memory only: it is never saved, tracked or sent to the coach (CRS-12, no free text stored).
// Content: labels { phrase, placeholder, kind, sponsored, url, adLine, empty, private, first }, options [{ id, label, feedback }],
// card { title, rows [{ label, text }] }, keyLine, needLabel. Look: lesson.css, m5-pt.
import { h } from '../src/util.js?v=a8e3672e';
import { spot } from './hand.js?v=a8e3672e';

export const phraseTest = {
  mount(ctx) {
    const { screen, ui } = ctx;
    const L = screen.labels;
    const input = h('input', { class: 'm5-pt-input', id: 'm5-pt-phrase', type: 'text', maxlength: '60', autocomplete: 'off', placeholder: L.placeholder });
    const box = h('span', { class: 'm5-url' }), title = h('b', { class: 'm5-pt-title' });
    const btns = screen.options.map((o) => h('button', { class: 'm5-pt-kind', type: 'button', 'aria-pressed': 'false', dataset: { id: o.id, action: 'save' } }, o.label));
    const say = h('p', { class: 'm5-pt-say', 'aria-live': 'polite', hidden: true });
    const card = h('section', { class: 'm5-pt-card', hidden: true }, h('h2', {}, screen.card.title), h('dl', {}, screen.card.rows.map((r) => h('div', {}, h('dt', {}, r.label), h('dd', {}, r.text)))), h('p', {}, screen.keyLine));
    const paint = () => { const t = input.value.trim(); box.textContent = t || L.empty; title.textContent = t ? t[0].toUpperCase() + t.slice(1) : L.empty; title.dataset.empty = String(!t); if (t && !done) { say.hidden = true; } };
    let done = false;
    input.addEventListener('input', paint);
    const pick = (o, live) => {
      btns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === o.id)));
      say.textContent = o.feedback; say.hidden = false; card.hidden = false;
      if (!done) { done = true; if (live) { ctx.flags.set('k', o.id); ctx.complete(); } ctx.unlockNext({ focus: false }); }
    };
    // (24 Dec 2026, the student agent: the screen could be finished with no phrase) a phrase first, then its kind
    btns.forEach((b, i) => b.addEventListener('click', () => {
      if (!done && !input.value.trim()) { say.textContent = L.first; say.hidden = false; input.focus(); return; }
      pick(screen.options[i], true);
    }));
    const g = !ctx.revisit && !ctx.screen.ghost?.obvious ? ctx.ghost({ type: 'phrase', steps: () => [spot(input, 0.6, 0.5, { hold: 700 }), spot(btns[0].parentElement, 0.5, 0.5, { slow: true })] }) : null;
    ctx.shell({ name: 'phraseTest', head: { context: screen.context || null, action: screen.lead || null, tools: [g ? g.button : null] }, body: [h('div', { class: 'm5-pt', dataset: { interaction: '' } },
      h('section', { class: 'm5-pt-form' }, h('label', { for: 'm5-pt-phrase' }, L.phrase), input, h('small', {}, L.private),
        h('p', { class: 'm5-pt-q', id: 'm5-pt-q' }, L.kind), h('div', { class: 'm5-pt-kinds', role: 'group', 'aria-labelledby': 'm5-pt-q' }, btns), say),
      h('div', { class: 'm5-pt-side' }, h('section', { class: 'm5-win' }, h('div', { class: 'm5-chrome' }, h('span', { class: 'm5-dots', 'aria-hidden': 'true' }, h('i'), h('i'), h('i')), box),
        h('div', { class: 'm5-pt-ad' }, h('b', { class: 'm5-pt-spon' }, L.sponsored), h('span', { class: 'm5-pt-url' }, L.url), title, h('span', { class: 'm5-pt-line' }, L.adLine))), card))], feedback: false });
    ctx.zones.setHintVisible?.(false);
    paint();
    const k = ctx.flags.get('k');
    if (ctx.revisit || k) pick(screen.options.find((o) => o.id === k) || screen.options[0], false); else ctx.need(screen.needLabel || ui.footer.need?.default);
    return { unmount() {} };
  },
  words(screen) { const L = screen.labels; return screen.options.map((o) => [o.id, [screen.context, L.phrase, L.private, L.kind, o.feedback, screen.card.title, ...screen.card.rows.flatMap((r) => [r.label, r.text]), screen.keyLine]]); },
};
