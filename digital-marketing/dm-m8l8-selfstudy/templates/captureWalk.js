// DM M8 L8's own screen type captureWalk (B3, C4; follows captureSpots of DM M5 L3 and the walk of DM M6 L2, approved there): a real
// capture of the tool in a window, and a task beside it. The learner clicks the place on the capture itself. A wrong place says what
// is there; the right one is marked, and the next capture opens. With `dead` the right place is crossed out and `instead` shows.
// A step may show only part of its capture (`crop` { x, y, w, h } in percent), and every place is at least 44 px high and wide.
// Content: steps [{ img, alt, w, h, url, task, done, spots [{ id, label, x, y, w, h (percent), ok, line }] }], next, stepLabel, dead,
// instead { title, items [{ name, text }] }, keyLine, needLabel. Look: lesson.css, l8-cw. Not scored.
import { h } from '../src/util.js?v=9acb0f6f';
import { stage8, key8, btn8 } from './stage8.js?v=9acb0f6f';
import { spot } from './hand.js?v=9acb0f6f';

export const captureWalk = {
  mount(ctx) {
    const { screen } = ctx, S = screen.steps, last = S.length - 1;
    let i = ctx.revisit ? last : 0, ok = false;
    const img = h('div', { class: 'l8-cw-img', role: 'img' }), view = h('div', { class: 'l8-cw-view' }), url = h('span', {});
    const count = h('small', {}), task = h('h2', { tabindex: '-1' }), say = h('p', { class: 'l8-cw-say', 'aria-live': 'polite' }), next = btn8(screen.next || '', 'l8-go', { action: 'nextStep' });
    const inst = screen.instead ? h('div', { class: 'l8-cw-instead', hidden: true }, h('b', {}, screen.instead.title), h('ul', {}, screen.instead.items.map((x) => h('li', {}, h('b', {}, x.name), ' ', x.text)))) : null;
    const key = key8(screen.keyLine);
    const el = h('div', { class: 'l8-cw', dataset: { dead: String(!!screen.dead) } }, h('div', { class: 'l8-cw-win' }, h('div', { class: 'l8-cw-bar', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'), url), h('div', { class: 'l8-cw-mat' }, view)), h('section', { class: 'l8-cw-card' }, count, task, say, inst, next), key);
    let spots = [];
    const s = stage8(ctx, 'captureWalk', el, { steps: () => [{ point: () => { const r = view.getBoundingClientRect(); return { x: r.left + r.width * 0.55, y: r.top + r.height * 0.55 }; }, sweep: true, hold: 900 }] });
    function show(k, user) {
      i = k; ok = false; const x = S[k];
      img.style.backgroundImage = `url("${x.img}")`; img.setAttribute('aria-label', x.alt); url.textContent = x.url; count.textContent = last ? screen.stepLabel.replace('{i}', k + 1).replace('{n}', S.length) : ''; count.hidden = !last;
      task.textContent = x.task; say.textContent = ''; delete say.dataset.ok; next.hidden = true;
      const c = x.crop || { x: 0, y: 0, w: 100, h: 100 }, cw = x.w * c.w / 100, ch = x.h * c.h / 100, r = Math.min(716 / cw, 324 / ch), W = cw * r, H = ch * r;
      view.style.width = Math.round(W) + 'px'; view.style.height = Math.round(H) + 'px';
      Object.assign(img.style, { backgroundSize: `${x.w * r}px ${x.h * r}px`, backgroundPosition: `${-x.w * r * c.x / 100}px ${-x.h * r * c.y / 100}px` });
      const place = (at, size, full, off, box) => { const px = Math.max(44, size / 100 * full), mid = (at + size / 2 - off) / 100 * full; return [Math.max(0, Math.min(box - px, mid - px / 2)), px]; };
      spots = x.spots.map((p) => { const b = h('button', { class: 'l8-cw-spot', type: 'button', 'aria-label': p.label, dataset: { id: p.id, state: '' } });
        const [l, w] = place(p.x, p.w, x.w * r, c.x, W), [t, ht] = place(p.y, p.h, x.h * r, c.y, H); Object.assign(b.style, { left: l + 'px', top: t + 'px', width: w + 'px', height: ht + 'px' });
        b.addEventListener('click', () => pick(p, b, true)); return { p, b }; });
      view.replaceChildren(img, ...spots.map((q) => q.b));
      if (user) task.focus({ preventScroll: true });
    }
    function pick(p, b, user) {
      if (ok) return;
      say.textContent = p.line; say.dataset.ok = String(!!p.ok);
      if (!p.ok) { b.dataset.state = 'no'; return; }
      ok = true; spots.forEach((q) => { q.b.setAttribute('aria-disabled', 'true'); if (q.p !== p) q.b.dataset.state = ''; });
      b.dataset.state = screen.dead ? 'dead' : 'yes';
      if (i < last) { next.hidden = false; if (user) next.focus({ preventScroll: true }); return; }
      if (inst) inst.hidden = false;
      key.dataset.on = 'true'; s.finish(user, user);
    }
    next.addEventListener('click', () => show(i + 1, true));
    show(i, false);
    if (ctx.revisit) { const q = spots.find((x) => x.p.ok); pick(q.p, q.b, false); }
    return { unmount() {} };
  },
  words(screen) { const x = screen.steps[0]; return [['step', [screen.lead, x.task, x.spots.find((p) => p.ok).line, screen.keyLine]], ...(screen.instead ? [['instead', [screen.instead.title, ...screen.instead.items.flatMap((y) => [y.name, y.text])]]] : [])]; },
};
