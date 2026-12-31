// DM M8 L1's own screen type pageFix (B1; on habitFix, DM M5 L3 A2: "I liked that you see the site change"): a visitor tapped the
// roaster's ad and landed on its page. Four parts of the page carry a number; a click shows what the visitor thinks there and one
// button that fixes it, and the page fills in plain sight. All four fixed: the key line, Next. Not tracked.
// Content: lead, page { url, name, kind, avatar, cover, coverNote, button, noButton, about, address { before, after }, posts [src],
// post, postsNote, labels { about, posts } }, fixes [{ n, part (cover | button | details | posts), short, thought, text, button }],
// labels { visitor, open, fixed, count }, doneTitle, keyLine, needLabel. Look: lesson.css, m8-pf.
import { h, fmt, reducedMotion } from '../src/util.js?v=98a0c775';
import { spot } from './hand.js?v=98a0c775';

export const pageFix = {
  mount(ctx) {
    const { screen, ui } = ctx;
    const P = screen.page, F = screen.fixes, L = screen.labels;
    const fixed = new Set(ctx.revisit ? F.map((f) => f.part) : []);
    let cur = F[0], busy = false;
    const pins = Object.fromEntries(F.map((f) => {
      const b = h('button', { class: 'm8-pf-pin', type: 'button' }, String(f.n));
      b.addEventListener('click', () => { if (busy || fixed.has(f.part)) return; cur = f; paint(); });
      return [f.part, b];
    }));
    const cover = h('div', { class: 'm8-pf-cover' }), act = h('span', { class: 'm8-pf-act' }), about = h('p', {}), addr = h('p', {}), posts = h('div', { class: 'm8-pf-grid' });
    const W = {
      cover: h('div', { class: 'm8-pf-part', dataset: { part: 'cover' } }, cover, pins.cover),
      button: h('div', { class: 'm8-pf-part', dataset: { part: 'button' } }, act, pins.button),
      details: h('section', { class: 'm8-pf-part', dataset: { part: 'details' } }, h('b', {}, P.labels.about), about, addr, pins.details),
      posts: h('section', { class: 'm8-pf-part', dataset: { part: 'posts' } }, h('b', {}, P.labels.posts), posts, pins.posts),
    };
    const page = h('section', { class: 'm8-pf-win', 'aria-label': P.name },
      h('div', { class: 'm8-pf-chrome', 'aria-hidden': 'true' }, h('span', { class: 'm8-pf-dots' }, h('i'), h('i'), h('i')), h('span', { class: 'm8-pf-url' }, P.url)),
      W.cover, h('div', { class: 'm8-pf-id' }, h('img', { src: P.avatar, alt: '' }), h('div', {}, h('b', {}, P.name), h('small', {}, P.kind)), W.button),
      h('div', { class: 'm8-pf-low' }, W.details, W.posts));
    const who = h('p', { class: 'm8-pf-who' }, L.visitor), thought = h('h2', { class: 'm8-pf-thought' }), text = h('p', { class: 'm8-pf-text' });
    const fixBtn = h('button', { class: 'm5-btn', type: 'button', dataset: { action: 'fix' } });
    const note = h('section', { class: 'm8-pf-note', 'aria-live': 'polite' }, who, thought, text, fixBtn);
    const count = h('p', { class: 'm8-count' });
    function paint() {
      const all = fixed.size === F.length;
      cover.style.backgroundImage = fixed.has('cover') ? `url(${P.cover})` : ''; cover.textContent = fixed.has('cover') ? '' : P.coverNote;
      act.textContent = fixed.has('button') ? P.button : P.noButton; act.dataset.on = String(fixed.has('button'));
      about.textContent = fixed.has('details') ? P.about : ''; addr.textContent = fixed.has('details') ? P.address.after : P.address.before; addr.dataset.bad = String(!fixed.has('details'));
      posts.replaceChildren(...P.posts.map((src, i) => (fixed.has('posts') || i === 0 ? h('img', { src, alt: '' }) : h('i', {}))));
      F.forEach((f) => { const ok = fixed.has(f.part), now = !all && f === cur, p = pins[f.part];
        W[f.part].dataset.state = ok ? 'ok' : now ? 'now' : 'bad'; p.textContent = ok ? '✓' : String(f.n);
        p.setAttribute('aria-label', fmt(ok ? L.fixed : L.open, { n: f.n, name: f.short })); p.setAttribute('aria-disabled', String(ok)); p.setAttribute('aria-pressed', String(now)); });
      who.hidden = all; thought.textContent = all ? screen.doneTitle : cur.thought; text.textContent = all ? screen.keyLine : cur.text;
      fixBtn.hidden = all; fixBtn.textContent = cur.button; note.dataset.state = all ? 'done' : '';
      if (!reducedMotion()) note.animate([{ opacity: 0.3, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'ease-out' });
      count.textContent = fmt(L.count, { i: fixed.size, n: F.length });
    }
    fixBtn.addEventListener('click', () => {
      if (busy) return;
      busy = true; fixed.add(cur.part); W[cur.part].dataset.fresh = 'true';
      const was = cur; paint(); if (fixed.size < F.length) { thought.textContent = was.after; text.textContent = ''; } fixBtn.hidden = true;
      setTimeout(() => {
        busy = false; delete W[was.part].dataset.fresh;
        cur = F.find((f) => !fixed.has(f.part)) || was; paint();
        if (fixed.size === F.length) { ctx.complete(); ctx.unlockNext({ focus: true }); } else fixBtn.focus();
      }, reducedMotion() ? 0 : 1200);
    });
    const g = !ctx.revisit ? ctx.ghost({ type: 'fix', steps: () => [spot(fixBtn, 0.7, 0.7)] }) : null;
    ctx.shell({ name: 'pageFix', head: { action: screen.lead, tools: [g ? g.button : null, count] }, body: [h('div', { class: 'm8-pf', dataset: { interaction: '' } }, page, note)], feedback: false });
    ctx.zones.setHintVisible?.(false);
    paint();
    if (ctx.revisit) ctx.unlockNext({ focus: false }); else ctx.need(screen.needLabel || ui.footer.need?.default);
    return { unmount() {} };
  },
  words(screen) { const f = [...screen.fixes].sort((a, b) => (b.thought + b.text).length - (a.thought + a.text).length)[0]; return [['fix', [screen.lead, screen.labels.visitor, f.thought, f.text]], ['done', [screen.doneTitle, screen.keyLine]]]; },
};
