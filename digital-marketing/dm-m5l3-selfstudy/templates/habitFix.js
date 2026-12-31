// DM M5 L3's own screen type habitFix, v3 (A2). v1 was a rebuilt editor, v2 a dark habit card beside the listing; Noy, round 2
// (22 Dec 2026): "I liked that you see the site change... the blue block at the side is not impressive at all". v3: the
// listing is the stage, large; its four faults carry numbers on the listing itself. A number opens a small note beside that
// part (the habit, why, and one button that says what it does); the press repairs the part in plain sight and the next fault
// opens. The four can be fixed in any order. After the fourth: the note becomes the key line, Next. Not tracked.
// Content: habits [{ n, short, title, text, button, part (name | details | photos | reviews), field { keep, strike, after } }],
// listing { label, rating, count, address, buttons, category, hoursBefore, hoursAfter, reviewsBefore, reviewsAfter, photos,
// photosBefore }, labels { address, hours, reviews, mark, open }, keyLine, doneTitle, needLabel. Look: lesson.css, m5-hf.
import { h, fmt, reducedMotion } from '../src/util.js?v=067b144d';

export const habitFix = {
  mount(ctx) {
    const { screen, ui } = ctx;
    const L = screen.labels || {}, habits = screen.habits, li = screen.listing;
    const fixed = new Set(ctx.revisit ? habits.map((hb) => hb.part) : []);
    let cur = habits[0], busy = false;

    const photoBox = h('div', { class: 'm5-hf-photos' });
    const name = h('h2', { class: 'm5-hf-name' }), cat = h('span', {});
    const hours = h('span', {}), reviews = h('span', {});
    const row = (label, ...v) => h('p', { class: 'm5-hf-row' }, h('b', {}, label), ...v);
    const parts = { photos: photoBox, name, details: row(L.hours, hours), reviews: row(L.reviews, reviews) };
    const pins = Object.fromEntries(habits.map((hb) => {
      const b = h('button', { class: 'm5-hf-pin', type: 'button', dataset: { n: String(hb.n) } }, String(hb.n));
      b.addEventListener('click', () => { if (busy || fixed.has(hb.part)) return; cur = hb; paint(); });
      return [hb.part, b];
    }));
    const wrap = (part) => h('div', { class: 'm5-hf-part', dataset: { part } }, parts[part], pins[part]);
    const W = Object.fromEntries(Object.keys(parts).map((p) => [p, wrap(p)]));
    const listing = h('section', { class: 'm5-win m5-hf-win', 'aria-label': li.label },
      h('div', { class: 'm5-chrome', 'aria-hidden': 'true' }, h('span', { class: 'm5-dots' }, h('i'), h('i'), h('i')), h('span', { class: 'm5-url' }, li.label)),
      W.photos,
      h('div', { class: 'm5-hf-lbody' }, W.name,
        h('p', { class: 'm5-hf-meta' }, li.rating + ' ', h('span', { class: 'm5-hf-stars', 'aria-hidden': 'true' }, '★★★★★'), ' ' + li.count, cat),
        row(L.address, li.address), W.details, W.reviews));

    const nTitle = h('h3', { class: 'm5-hf-title' }), nText = h('p', { class: 'm5-hf-text' });
    const fixBtn = h('button', { class: 'm5-btn', type: 'button', dataset: { action: 'fix' } });
    const note = h('section', { class: 'm5-hf-note', 'aria-live': 'polite' }, nTitle, nText, fixBtn);
    const count = h('p', { class: 'm5-count' });
    const scene = h('div', { class: 'm5-hf', dataset: { interaction: '' } }, listing, note);

    function paint(fresh) {
      const all = fixed.size === habits.length;
      const f = (part) => habits.find((hb) => hb.part === part).field;
      name.replaceChildren(...(fixed.has('name') ? [f('name').after] : [f('name').keep + ' ', h('span', { class: 'bad' }, f('name').strike)]));
      cat.textContent = fixed.has('details') ? ' · ' + li.category : '';
      hours.textContent = fixed.has('details') ? li.hoursAfter : li.hoursBefore; hours.className = fixed.has('details') ? 'ok' : 'bad';
      reviews.textContent = fixed.has('reviews') ? li.reviewsAfter : li.reviewsBefore; reviews.className = fixed.has('reviews') ? 'ok' : 'bad';
      if (fresh !== false) photoBox.replaceChildren(...(fixed.has('photos') ? li.photos : li.photosBefore).map((src) => h('img', { src, alt: '', class: fixed.has('photos') ? '' : 'm5-hf-dim' })));
      habits.forEach((hb) => {
        const ok = fixed.has(hb.part), now = !all && hb === cur;
        W[hb.part].dataset.state = ok ? 'ok' : now ? 'now' : 'bad';
        const p = pins[hb.part];
        p.textContent = ok ? '✓' : String(hb.n);
        p.setAttribute('aria-label', fmt(ok ? L.fixed : L.open, { n: hb.n, name: hb.short }));
        p.setAttribute('aria-disabled', String(ok)); p.setAttribute('aria-pressed', String(now));
      });
      nTitle.textContent = all ? screen.doneTitle : cur.title;
      nText.textContent = all ? screen.keyLine : cur.text;
      fixBtn.hidden = all; fixBtn.textContent = cur.button;
      note.dataset.part = all ? 'done' : cur.part;
      note.classList.remove('m5-in'); void note.offsetWidth; note.classList.add('m5-in');
      count.textContent = fmt(L.count, { i: fixed.size, n: habits.length });
    }
    fixBtn.addEventListener('click', () => {
      if (busy) return;
      busy = true; fixBtn.disabled = true;
      fixed.add(cur.part); W[cur.part].dataset.fresh = 'true';
      const was = cur; paint(); nTitle.textContent = was.title; nText.textContent = ''; fixBtn.hidden = true; note.dataset.part = was.part;
      setTimeout(() => {
        busy = false; fixBtn.disabled = false; delete W[was.part].dataset.fresh;
        cur = habits.find((hb) => !fixed.has(hb.part)) || was;
        paint(false);
        if (fixed.size === habits.length) { ctx.complete(); ctx.unlockNext({ focus: true }); } else fixBtn.focus();
      }, reducedMotion() ? 0 : 1100);
    });

    const g = !ctx.revisit && !ctx.screen.ghost?.obvious ? ctx.ghost({ type: 'fix', steps: () => [{ el: fixBtn, sweep: true }] }) : null;
    ctx.shell({ name: 'habitFix', head: { context: screen.context || null, action: screen.lead || null, tools: [g ? g.button : null, count] },
      body: [scene, L.mark ? h('p', { class: 'm5-mark' }, L.mark) : null], feedback: false });
    ctx.zones.setHintVisible?.(false);
    paint();
    if (ctx.revisit) ctx.unlockNext({ focus: false }); else ctx.need(screen.needLabel || ui.footer.need?.default);
    return { unmount() {} };
  },
  words(screen) {
    return [['head', [screen.context, screen.lead]], ['habit', [...screen.habits].map((hb) => [hb.title, hb.text]).sort((a, b) => b.join(' ').length - a.join(' ').length)[0]], ['done', [screen.doneTitle, screen.keyLine]]];
  },
};
