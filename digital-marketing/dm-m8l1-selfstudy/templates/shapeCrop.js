// DM M8 L1's own screen type shapeCrop (F1; on pictureSteps, DM M5 L3 P1): one of the roaster's own photos, and the three shapes Meta
// asks for. A click on a shape draws its frame on the photo and shows the cropped ad in its place, so the learner sees what falls out
// of the picture. All three: the key line, Next. Not tracked.
// Content: lead, picture { src, alt }, shapes [{ id, ratio, name, size, use, x (left of the crop, percent of the photo), w, y, h, line }],
// source, keyLine, needLabel. Look: lesson.css, m8-sc.
import { h, reducedMotion } from '../src/util.js?v=76c1da86';
import { spot } from './hand.js?v=76c1da86';

export const shapeCrop = {
  mount(ctx) {
    const { screen, ui } = ctx;
    const S = screen.shapes, seen = new Set(ctx.revisit ? S.map((s) => s.id) : []);
    const frame = h('i', { class: 'm8-sc-frame', 'aria-hidden': 'true' }), out = h('div', { class: 'm8-sc-out', role: 'img' });
    const size = h('b', {}), use = h('span', {}), line = h('p', {});
    const btns = S.map((s) => {
      const b = h('button', { class: 'm8-sc-btn', type: 'button', 'aria-pressed': 'false', dataset: { id: s.id } }, h('i', { dataset: { shape: s.id } }), h('b', {}, s.ratio), h('span', {}, s.name));
      b.addEventListener('click', () => show(s, true)); return b;
    });
    const key = h('p', { class: 'm8-key', dataset: { on: String(!!ctx.revisit) } }, screen.keyLine);
    function show(s, user) {
      btns.forEach((b) => { const on = b.dataset.id === s.id; b.setAttribute('aria-pressed', String(on)); if (on) b.dataset.seen = 'true'; });
      Object.assign(frame.style, { left: s.x + '%', width: s.w + '%', top: s.y + '%', height: s.h + '%' });
      Object.assign(out.style, { backgroundImage: `url(${screen.picture.src})`, backgroundSize: `${10000 / s.w}% ${10000 / s.h}%`, backgroundPosition: `${s.w === 100 ? 0 : (100 * s.x) / (100 - s.w)}% ${s.h === 100 ? 0 : (100 * s.y) / (100 - s.h)}%` });
      out.dataset.shape = s.id; out.setAttribute('aria-label', `${s.name}, ${s.ratio}`); size.textContent = s.size; use.textContent = s.use; line.textContent = s.line;
      if (!user) return;
      if (!reducedMotion()) out.animate([{ opacity: 0.3, transform: 'scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 350, easing: 'ease-out' });
      seen.add(s.id);
      if (seen.size === S.length && key.dataset.on === 'false') { key.dataset.on = 'true'; ctx.complete(); ctx.unlockNext({ focus: false }); }
    }
    const g = !ctx.revisit && !ctx.screen.ghost?.obvious ? ctx.ghost({ type: 'shape', steps: () => [spot(btns[1], 0.5, 0.7)] }) : null;
    ctx.shell({ name: 'shapeCrop', head: { action: screen.lead, tools: [g ? g.button : null] }, body: [h('div', { class: 'm8-sc', dataset: { interaction: '' } },
      h('figure', {}, h('img', { src: screen.picture.src, alt: screen.picture.alt }), frame), h('div', { class: 'm8-sc-mid', role: 'group', 'aria-labelledby': 'w-instruction' }, btns),
      h('div', { class: 'm8-sc-stage' }, out), h('section', { class: 'm8-sc-note', 'aria-live': 'polite' }, use, size, line, h('p', { class: 'm8-sc-src' }, screen.source))), key], feedback: false });
    ctx.zones.setHintVisible?.(false);
    show(S[0], true);
    if (ctx.revisit) { btns.forEach((b) => { b.dataset.seen = 'true'; }); ctx.unlockNext({ focus: false }); } else ctx.need(screen.needLabel || ui.footer.need?.default);
    return { unmount() {} };
  },
  words(screen) { const s = screen.shapes[2]; return [['shape', [screen.lead, ...screen.shapes.flatMap((x) => [x.ratio, x.name]), s.use, s.size, s.line, screen.source, screen.keyLine]]]; },
};
