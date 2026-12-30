// DM M8 L8's own screen type oneSwitch (E4; follows EAI M2 L3's flowCompare, approved there: one press changes the second lane). Two ads
// for the same product. The learner chooses what changes in Ad B, runs the test, and sees what the result can say: one change gives
// an answer, two give a question. A tag on every changed part of Ad B says what changed, and after the test what it proves (Noy, 28 Dec
// 2026: it was not clear what changed). Next after both were tried.
// Content: ads { a, b { img, alt, headline, button } }, parts [{ id, name }], labels { a, b, change, run, won, again }, says { start, one
// ({x}), two ({x}, {y}, {z}?), nextOne, nextTwo }, keyLine, needLabel. Look: lesson.css, l8-os. Not scored.
import { h } from '../src/util.js?v=e08dfcf3';
import { stage8, key8, btn8 } from './stage8.js?v=e08dfcf3';
import { spot } from './hand.js?v=e08dfcf3';

export const oneSwitch = {
  mount(ctx) {
    const { screen } = ctx, L = screen.labels, on = new Set(), tried = new Set(), key = key8(screen.keyLine);
    const make = (who, base) => { const img = h('img', { alt: '' }), head = h('b', {}), cta = h('span', {}), won = h('em', { hidden: true }, L.won);
      return { img, head, cta, won, el: h('section', { class: 'l8-os-ad', dataset: { who } }, h('header', {}, h('h2', {}, base), won), h('div', { class: 'l8-os-pic', dataset: { part: 'picture' } }, img), h('div', { class: 'l8-os-line', dataset: { part: 'headline' } }, h('small', {}, L.parts.headline), head), h('div', { class: 'l8-os-line', dataset: { part: 'button' } }, h('small', {}, L.parts.button), cta)) }; };
    const A = make('a', L.a), B = make('b', L.b), run = btn8(L.run, 'l8-go', { action: 'run' }), say = h('p', { class: 'l8-os-say', 'aria-live': 'polite' });
    const sw = screen.parts.map((p) => { const b = h('button', { class: 'l8-os-sw', type: 'button', role: 'switch', 'aria-checked': 'false', dataset: { id: p.id } }, h('i', { 'aria-hidden': 'true' }), p.name); b.addEventListener('click', () => { if (on.has(p.id)) on.delete(p.id); else on.add(p.id); B.won.hidden = true; say.textContent = ''; delete say.dataset.sure; paint(); }); return b; });
    const fill = (x, d, base) => { const v = (k) => (d.has(k) ? screen.ads.b[k] : screen.ads.a[k]); x.img.src = v('picture').src; x.img.alt = v('picture').alt; x.head.textContent = v('headline'); x.cta.textContent = v('button');
      if (!base) tag(L.changed, ''); };
    const tag = (text, sure) => B.el.querySelectorAll('[data-part]').forEach((e) => { const is = on.has(e.dataset.part); e.dataset.new = String(is); e.dataset.sure = is ? sure : ''; e.querySelector('strong')?.remove(); if (is) e.append(h('strong', {}, text)); });
    const s = stage8(ctx, 'oneSwitch', h('div', { class: 'l8-os' }, h('div', { class: 'l8-os-row' }, A.el, B.el, h('section', { class: 'l8-os-side', dataset: { interaction: '' } }, h('h2', {}, L.change), sw, run, say)), key), { steps: () => [spot(sw[0], 0.12)] });
    function paint() { sw.forEach((b) => b.setAttribute('aria-checked', String(on.has(b.dataset.id)))); fill(B, on); run.disabled = !on.size; }
    const names = () => screen.parts.filter((p) => on.has(p.id)).map((p) => p.short);
    run.addEventListener('click', () => {
      const n = names(); B.won.hidden = false; tried.add(n.length === 1 ? 'one' : 'two');
      say.textContent = n.length === 1 ? screen.says.one.replace('{x}', n[0]) : screen.says.two.replace('{list}', n.map((x) => x[0].toUpperCase() + x.slice(1) + '?').join(' '));
      const sure = String(n.length === 1); say.dataset.sure = sure; tag(n.length === 1 ? L.because : L.maybe, sure);
      if (tried.size === 2) { s.say(screen.says.done); key.dataset.on = 'true'; s.finish(true); } else s.say(tried.has('one') ? screen.says.nextTwo : screen.says.nextOne);
    });
    fill(A, new Set(), true);
    if (ctx.revisit) { on.add(screen.parts[0].id); paint(); B.won.hidden = false; say.textContent = screen.says.one.replace('{x}', screen.parts[0].short); say.dataset.sure = 'true'; tag(L.because, 'true'); s.say(screen.says.done); key.dataset.on = 'true'; s.finish(false); } else paint();
    return { unmount() {} };
  },
  words(screen) { return [['test', [screen.lead, screen.labels.a, screen.labels.b, screen.ads.a.headline, screen.ads.a.button, screen.ads.b.headline, screen.labels.change, ...screen.parts.map((p) => p.name), screen.says.one, screen.keyLine]]]; },
};
