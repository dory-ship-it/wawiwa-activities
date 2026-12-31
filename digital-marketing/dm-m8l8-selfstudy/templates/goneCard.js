// DM M8 L8's own screen type goneCard (C4; Noy, 28 Dec 2026: redesign the old menu). Four kinds of list, each drawn with people; one of
// them is no longer offered. A wrong card says it still works; the right one is crossed out, and what replaced it comes in below.
// Content: cards [{ id, name, text, line, gone, pic, faces [] }], labels { here, gone, again }, instead { title, items [{ name, text, faces }] },
// titleDone, sayDone, keyLine, needLabel. Look: lesson.css, l8-gc. Not scored.
import { h } from '../src/util.js?v=94a85a0a';
import { icon } from '../src/icons.js?v=94a85a0a';
import { stage8, key8 } from './stage8.js?v=94a85a0a';

const face = (src) => h('img', { src, alt: '' });
const line = () => h('i');
const PIC = {
  list: (f) => h('div', { class: 'l8-gc-sheet' }, f.map((x) => h('p', {}, face(x), line()))),
  site: (f) => h('div', { class: 'l8-gc-web' }, h('p', {}, line(), line(), line()), h('div', {}, f.map(face))),
  other: (f) => h('div', { class: 'l8-gc-from' }, h('span', {}, icon('folder', { size: 40 })), icon('arrow-right', { size: 26 }), h('div', {}, f.map(face))),
  like: (f) => h('div', { class: 'l8-gc-from' }, face(f[0]), icon('arrow-right', { size: 26 }), h('div', {}, f.slice(1).map(face))),
};

export const goneCard = {
  mount(ctx) {
    const { screen } = ctx, L = screen.labels, key = key8(screen.keyLine);
    let over = false;
    const cards = screen.cards.map((c) => { const say = h('small', {}, c.text), tag = h('em', { hidden: true }); const b = h('button', { class: 'l8-gc-card', type: 'button', dataset: { id: c.id, state: '' } }, h('span', { class: 'l8-gc-pic', 'aria-hidden': 'true' }, PIC[c.pic](c.faces)), h('b', {}, c.name), say, tag); b.addEventListener('click', () => press(c, true)); return { c, b, say, tag }; });
    const now = h('section', { class: 'l8-gc-now', 'aria-live': 'polite', dataset: { on: 'false' } }, h('h2', {}, screen.instead.title), screen.instead.items.map((x) => h('div', {}, h('span', { 'aria-hidden': 'true' }, x.faces.map(face)), h('p', {}, h('b', {}, x.name), x.text))));
    const s = stage8(ctx, 'goneCard', h('div', { class: 'l8-gc', dataset: { over: 'false' } }, h('div', { class: 'l8-gc-row', dataset: { interaction: '' } }, cards.map((x) => x.b)), now, key));
    const here = (x) => { x.b.dataset.state = 'here'; x.b.setAttribute('aria-disabled', 'true'); x.tag.hidden = false; x.tag.textContent = L.here; x.say.textContent = x.c.line; };
    function press(c, user) {
      const x = cards.find((y) => y.c === c);
      if (over || x.b.dataset.state) return;
      if (!c.gone) { here(x); s.say(L.again); return; }
      over = true; now.parentElement.dataset.over = 'true'; cards.forEach((y) => { if (y !== x) here(y); });
      x.b.dataset.state = 'gone'; x.b.setAttribute('aria-disabled', 'true'); x.tag.hidden = false; x.tag.textContent = L.gone; x.say.textContent = c.line;
      s.title(screen.titleDone); s.say(screen.sayDone); now.dataset.on = 'true'; key.dataset.on = 'true'; s.finish(user, user);
    }
    if (ctx.revisit) press(screen.cards.find((c) => c.gone), false);
    return { unmount() {} };
  },
  words(screen) { return [['cards', [screen.lead, ...screen.cards.flatMap((c) => [c.name, c.text])]], ['instead', [screen.instead.title, ...screen.instead.items.flatMap((x) => [x.name, x.text])]]]; },
};
