// DM M8 L1's own screen type adStyles (F4; on toolTabs, DM M4 L1 C1): the Format field of Ads Manager at the left, the ad's preview in a
// phone in the middle. A style is chosen and the roaster's ad is redrawn in it, large; beside it, what the style is and what pictures it
// needs. All five opened: the key line, Next. Not tracked.
// Content: lead, field { title, sub }, advertiser { name, tag, initials }, formats [{ id, kind (single | carousel | collection | lead |
// flex), name, title, line, needs, text, button, imgs [], names [], form { title, fields [] } }], needsLabel, keyLine, needLabel.
// Look: lesson.css, m8-as.
import { h, reducedMotion } from '../src/util.js?v=76c1da86';
import { icon, glyph } from '../src/icons.js?v=76c1da86';
import { spot } from './hand.js?v=76c1da86';
import { iphone } from './iphone.js?v=76c1da86';

const pic = (src, cls = '') => h('img', { src, alt: '', class: cls });
const DRAW = {
  single: (s) => h('div', { class: 'm8-as-single' }, pic(s.imgs[0]), h('span', { class: 'm8-as-play' }, icon('play', { size: 26 }))),
  carousel: (s) => h('div', { class: 'm8-as-car' }, s.imgs.map((x, i) => h('div', {}, pic(x), h('b', {}, s.names[i])))),
  collection: (s) => h('div', { class: 'm8-as-col' }, pic(s.imgs[0], 'big'), h('div', {}, s.imgs.slice(1).map((x) => pic(x)))),
  lead: (s) => h('div', { class: 'm8-as-lead' }, pic(s.imgs[0]), h('div', { class: 'm8-as-form' }, h('b', {}, s.form.title), s.form.fields.map((f) => h('span', {}, f)))),
  // one picture at a time, as a person sees it: it changes by itself a few times, then rests (INT-26)
  flex: (s) => { const x = pic(s.imgs[0]); x.dataset.flex = 'true'; return h('div', { class: 'm8-as-flex' }, x); },
};

export const adStyles = {
  mount(ctx) {
    const { screen, ui } = ctx;
    const S = screen.formats, A = screen.advertiser, seen = new Set(ctx.revisit ? S.map((s) => s.id) : []);
    const text = h('p', { class: 'm8-as-text' }), art = h('div', { class: 'm8-as-art' }), cta = h('span', { class: 'm8-as-cta' });
    const phone = iphone([h('div', { class: 'm8-fs-by' }, h('i', { dataset: { tone: 'ad' } }, A.initials), h('div', {}, h('b', {}, A.name), h('small', {}, A.tag))), text, art, cta], { cls: 'm8-as-phone' }).el;
    const title = h('h2', {}), line = h('p', {}), needs = h('p', { class: 'm8-as-needs' });
    const card = h('section', { class: 'm8-as-card', 'aria-live': 'polite' }, title, line, needs);
    const btns = S.map((s, i) => {
      const b = h('button', { class: 'm8-as-opt', type: 'button', role: 'radio', 'aria-checked': 'false', tabIndex: i ? -1 : 0, dataset: { id: s.id } }, h('i', { 'aria-hidden': 'true' }), h('span', {}, s.name), h('em', { 'aria-hidden': 'true' }, glyph('g-check', { size: 16 })));
      b.addEventListener('click', () => show(i, true));
      b.addEventListener('keydown', (e) => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const j = (i + d + S.length) % S.length; btns[j].focus(); show(j, true); });
      return b;
    });
    const key = h('p', { class: 'm8-key', dataset: { on: String(!!ctx.revisit) } }, screen.keyLine);
    let turn = 0;
    function show(i, user) {
      const s = S[i]; clearInterval(turn);
      btns.forEach((b, j) => { b.setAttribute('aria-checked', String(i === j)); b.tabIndex = i === j ? 0 : -1; if (i === j) b.dataset.seen = 'true'; });
      text.textContent = s.text; art.replaceChildren(DRAW[s.kind](s)); cta.textContent = s.button; title.textContent = s.title; line.textContent = s.line;
      if (s.kind === 'flex' && !reducedMotion()) { let n = 0; const x = art.querySelector('img'); turn = setInterval(() => { n += 1; x.src = s.imgs[n % s.imgs.length]; x.animate([{ opacity: 0.25 }, { opacity: 1 }], { duration: 350 }); if (n >= s.imgs.length * 2) clearInterval(turn); }, 1300); }
      needs.replaceChildren(h('b', {}, screen.needsLabel), ' ' + s.needs);
      if (user && !reducedMotion()) art.animate([{ opacity: 0.2, transform: 'translateX(18px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'ease-out' });
      if (user) seen.add(s.id);
      if (user && seen.size === S.length && key.dataset.on === 'false') { key.dataset.on = 'true'; ctx.complete(); ctx.unlockNext({ focus: false }); }
    }
    const g = !ctx.revisit && !ctx.screen.ghost?.obvious ? ctx.ghost({ type: 'choice', steps: () => [spot(btns[1], 0.8, 0.6)] }) : null;
    ctx.shell({ name: 'adStyles', head: { action: screen.lead, tools: [g ? g.button : null] }, body: [h('div', { class: 'm8-as', dataset: { interaction: '' } },
      h('section', { class: 'm8-as-field' }, h('b', {}, screen.field.title), h('small', {}, screen.field.sub), h('div', { role: 'radiogroup', 'aria-label': screen.field.title }, btns)), phone, h('div', { class: 'm8-as-side' }, card, key))], feedback: false });
    ctx.zones.setHintVisible?.(false);
    show(0, true);
    if (ctx.revisit) { btns.forEach((b) => { b.dataset.seen = 'true'; }); ctx.unlockNext({ focus: false }); } else ctx.need(screen.needLabel || ui.footer.need?.default);
    return { unmount() { clearInterval(turn); } };
  },
  words(screen) { const s = screen.formats[1]; return [['style', [screen.lead, screen.field.title, screen.field.sub, ...screen.formats.map((x) => x.name), s.text, ...(s.names || []), s.button, s.title, s.line, screen.needsLabel, s.needs, screen.keyLine]]]; },
};
