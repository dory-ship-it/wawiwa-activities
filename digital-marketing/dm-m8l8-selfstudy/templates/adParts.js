// DM M8 L8's own screen type adParts (E2; follows DM M4 L1's adDeciders, approved there): one ad as it stands in the feed. The learner
// clicks each part on the ad itself; it lights up and its job opens beside it. Next when all five were opened.
// Content: ad { by, tag, intro, img, alt, over, headline, description, button }, parts [{ id, name, job, tip }], first, keyLine, needLabel.
// Look: lesson.css, l8-ap. Not scored.
import { h } from '../src/util.js?v=86810be0';
import { stage8, key8, btn8 } from './stage8.js?v=86810be0';
import { spot } from './hand.js?v=86810be0';

// the words on an element, one space between its parts: the button's name says what is written on it (WCAG 2.5.3)
const said = (e) => (e.nodeType === 3 ? e.textContent.trim() : [...e.childNodes].map(said).filter(Boolean).join(' '));

export const adParts = {
  mount(ctx) {
    const { screen } = ctx, A = screen.ad, seen = new Set(), key = key8(screen.keyLine), el = {};
    const name = h('h2'), job = h('p'), tip = h('p', { class: 'l8-ap-tip' });
    const P = Object.fromEntries(screen.parts.map((p) => [p.id, p]));
    const part = (id, ...kids) => { el[id] = h('button', { class: 'l8-ap-part', type: 'button', 'aria-pressed': 'false', dataset: { id } }, ...kids); el[id].setAttribute('aria-label', `${P[id].name}: ${said(el[id])}`); el[id].addEventListener('click', () => show(P[id], true)); return el[id]; };
    const list = h('ol', { class: 'l8-ap-list', 'aria-hidden': 'true' }, screen.parts.map((p) => h('li', { dataset: { id: p.id } }, p.name)));
    const ad = h('article', { class: 'l8-ap-ad', dataset: { interaction: '' } }, h('header', {}, h('i', { 'aria-hidden': 'true' }), h('div', {}, h('b', {}, A.by), h('small', {}, A.tag))),
      part('intro', A.intro), part('creative', h('img', { src: A.img, alt: '' }), h('span', {}, h('b', {}, A.over[0]), A.over[1])),
      h('div', { class: 'l8-ap-low' }, h('div', {}, part('headline', A.headline), part('description', A.description)), part('cta', A.button)));
    const s = stage8(ctx, 'adParts', h('div', { class: 'l8-ap' }, ad, h('div', { class: 'l8-ap-side' }, h('section', { class: 'l8-ap-card', 'aria-live': 'polite' }, name, job, tip), list, key)), { steps: () => [spot(el.intro), spot(el.creative)] });
    function show(p, user) {
      seen.add(p.id); Object.entries(el).forEach(([k, b]) => { b.setAttribute('aria-pressed', String(k === p.id)); b.dataset.seen = String(seen.has(k)); });
      [...list.children].forEach((li) => { li.dataset.seen = String(seen.has(li.dataset.id)); });
      name.textContent = p.name; job.textContent = p.job; tip.textContent = p.tip || '';
      if (seen.size === screen.parts.length) { key.dataset.on = 'true'; s.finish(user); }
    }
    if (ctx.revisit) [...screen.parts].reverse().forEach((p) => show(p, false)); else { name.textContent = screen.first; }
    return { unmount() {} };
  },
  words(screen) { const A = screen.ad, p = screen.parts[0]; return [['ad', [screen.lead, A.by, A.intro, ...A.over, A.headline, A.description, A.button, p.name, p.job, p.tip, ...screen.parts.map((x) => x.name), screen.keyLine]]]; },
};
