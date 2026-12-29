// DM M8 L8's own screen type pageFill (D1; sketch D1 seen by Noy, 28 Dec 2026, and checked by two cold readers): an empty LinkedIn
// page. A press on an ad sends it to the place where people meet it (the feed, beside the feed, the inbox), always the same slot,
// with one line on what it is for. Once all are placed, any ad can be read again. Not scored.
// Content: ads [{ id, label, zone, slot, by, img, title, small, buttons, text }], zones [{ id, name, slots }], leads { zone: line },
// final { instruction, lead }, sheet { href, label } (a page to keep, shown at the end). The pictures are LinkedIn's own examples from the lesson's deck. Look: lesson.css, l8-pf.
import { h, reducedMotion } from '../src/util.js?v=e6908a2f';
import { spot } from './hand.js?v=e6908a2f';

export const pageFill = {
  mount(ctx) {
    const { screen } = ctx, seen = new Set(), slots = {};
    let done = false;
    const zones = screen.zones.map((z) => h('section', { class: 'l8-pf-zone', dataset: { zone: z.id } }, h('h2', {}, z.name),
      h('div', {}, Array.from({ length: z.slots }, (_, i) => (slots[z.id + i] = h('div', { class: 'l8-pf-slot' }))))));
    const cap = h('p', { class: 'l8-pf-cap', 'aria-live': 'polite', dataset: { on: 'false' } });
    const say = (t) => { const s = document.querySelector('.w-main .w-head-action'); if (s) s.textContent = t; };
    const pic = (a) => h('img', { src: a.img, alt: '' });
    const ad = (a) => h('div', { class: 'l8-pf-ad', dataset: { ad: a.id } }, a.zone === 'feed'
      ? [h('b', {}, a.by), a.img ? pic(a) : h('div', { class: 'l8-pf-job' }, a.title), h('small', {}, a.label)]
      : [...(a.img ? [pic(a)] : []), h('div', {}, h('b', {}, a.title), h('small', {}, a.small)), ...(a.buttons || []).map((x) => h('i', {}, x))]);
    const sheet = h('a', { class: 'l8-btn l8-sheet', href: screen.sheet.href, target: '_blank', rel: 'noopener noreferrer', hidden: true }, screen.sheet.label);
    const tray = screen.ads.map((a) => { const b = h('button', { class: 'l8-pf-item', type: 'button', 'aria-pressed': 'false', dataset: { id: a.id } }, h('span', {}, a.label)); b.addEventListener('click', () => place(a, b, true)); return b; });
    function place(a, b, live) {
      const slot = slots[a.zone + a.slot];
      if (!seen.has(a.id)) {
        seen.add(a.id); b.dataset.seen = 'true';
        const el = ad(a); slot.replaceChildren(el); slot.dataset.full = 'true';
        if (live && !reducedMotion()) {
          const f = b.getBoundingClientRect(), t = slot.getBoundingClientRect(), k = t.width / slot.offsetWidth || 1;
          el.animate([{ transform: `translate(${(f.left - t.left) / k}px, ${(f.top - t.top) / k}px) scale(.6)`, opacity: 0.4 }, { transform: 'none', opacity: 1 }], { duration: 620, easing: 'cubic-bezier(.2,.8,.2,1)' });
        }
      }
      tray.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      Object.values(slots).forEach((s) => { s.dataset.now = String(s === slot); });
      cap.replaceChildren(h('b', {}, a.label), ' ' + a.text); cap.dataset.on = 'true';
      if (seen.size < screen.ads.length) { if (live) say(screen.leads[a.zone]); return; }
      ctx.zones.instruction.textContent = screen.final.instruction; say(screen.final.lead); sheet.hidden = false; if (g) g.button.hidden = true;
      if (!done) { done = true; if (live) ctx.complete(); ctx.unlockNext({ focus: false }); }
    }
    const g = !ctx.revisit ? ctx.ghost({ type: 'choice', steps: () => tray.slice(0, 2).map((b) => spot(b)) }) : null;
    ctx.shell({ name: 'pageFill', head: { action: screen.lead, tools: [g ? g.button : null, sheet] }, body: [h('div', { class: 'l8-pf', dataset: { interaction: '' } },
      h('div', { class: 'l8-pf-tray' }, tray),
      h('div', { class: 'l8-pf-right' }, h('div', { class: 'l8-pf-site' }, h('div', { class: 'l8-pf-top', 'aria-hidden': 'true' }, h('u', {}), h('i', {}), h('i', {}), h('i', {})), h('div', { class: 'l8-pf-zones' }, zones)), cap))], feedback: false });
    ctx.zones.setHintVisible?.(false);
    if (ctx.revisit) screen.ads.forEach((a, i) => place(a, tray[i], false)); else ctx.need(screen.needLabel);
    return { unmount() {} };
  },
  words(screen) { return [['page', [screen.lead, ...screen.zones.map((z) => z.name), ...screen.ads.map((a) => a.label)]]]; },
};
