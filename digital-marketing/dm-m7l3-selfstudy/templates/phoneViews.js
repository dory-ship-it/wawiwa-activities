// DM M7 L3: what the drawn phone shows, for phoneTour (A1, B1, C2). phoneView(v) draws one view by v.kind:
// capture (the deck's own blurred capture), reels, messages, search, profile, create (the sheet under the +).
// sticker(s) draws one Story sticker by s.kind. All of it is a picture (aria-hidden); the controls live in phoneTour.
import { h } from '../src/util.js?v=b6fa0daa';
import { icon } from '../src/icons.js?v=b6fa0daa';

const NS = 'http://www.w3.org/2000/svg';
// the kit has no house icon; Home (a place with no icon name) needs one
export const barIcon = (name, size) => {
  if (name) return icon(name, { size });
  const s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path');
  for (const [k, x] of Object.entries({ viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linejoin': 'round', 'aria-hidden': 'true' })) s.setAttribute(k, x);
  p.setAttribute('d', 'M4 11 12 4l8 7v9h-5v-6H9v6H4z'); s.append(p); return s;
};
// styles go through the DOM: the page's CSP blocks a style attribute
export const css = (el, o) => { for (const [k, v] of Object.entries(o)) if (v) el.style.setProperty(k, v); return el; };
export const img = (src, pos, cls = '', alt = '') => css(h('img', { class: cls, src, alt }), { 'object-position': pos });
const VIEWS = {
  capture: (v) => [img(v.src, '50% 0%', 'm7-pv-full')],
  reels: (v) => [img(v.src, v.position, 'm7-pv-full'), h('p', { class: 'm7-pv-tabs' }, v.tabs.map((t, i) => h('b', { dataset: { on: String(!i) } }, t)))],
  messages: (v) => [h('p', { class: 'm7-pv-title' }, v.title), h('ul', { class: 'm7-pv-chats' }, v.chats.map((c) => h('li', {}, h('i', {}, c.name[0]), h('span', {}, h('b', {}, c.name), h('small', {}, c.text)))))],
  search: (v) => [h('p', { class: 'm7-pv-search' }, icon('search', { size: 18 }), v.label), h('div', { class: 'm7-pv-grid' }, v.photos.map((p) => img(p)))],
  profile: (v) => [h('p', { class: 'm7-pv-title' }, v.title), h('div', { class: 'm7-pv-me' }, h('i', {}, v.initials), h('span', {}, v.stats.map((s) => h('small', {}, h('b', {}, s[0]), s[1])))), h('p', { class: 'm7-pv-dash' }, v.dash), h('div', { class: 'm7-pv-grid' }, v.photos.map((p) => img(p)))],
  create: (v) => [img(v.src, '50% 0%', 'm7-pv-full m7-pv-dim'), h('div', { class: 'm7-pv-sheet' }, h('b', {}, v.title), h('ul', {}, v.items.map((t) => h('li', {}, icon('plus', { size: 18 }), t))))],
};
export const phoneView = (v) => VIEWS[v.kind](v);

export const sticker = (s) => h('div', { class: 'm7-st', dataset: { kind: s.kind } }, s.icon ? icon(s.icon, { size: 18 }) : null, h('b', {}, s.text),
  s.options ? h('span', {}, s.options.map((o) => h('i', {}, o))) : null);
