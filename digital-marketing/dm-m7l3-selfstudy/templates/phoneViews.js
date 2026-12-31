// DM M7 L3: what the drawn iPhone shows, for phoneTour (A1, B1, C2). phoneView(v) draws one view by v.kind:
// home (the feed: stories, a post), reels, messages, search, profile, create (the sheet under the +, over Home).
// sticker(s) draws one Story sticker by s.kind. All of it is a picture (aria-hidden); the controls live in phoneTour.
import { h } from '../src/util.js?v=1284f404';
import { icon } from '../src/icons.js?v=1284f404';
import { svg } from './iphone.js?v=1284f404';

// a place's icon in the app's bar: the app's own outline where the kit has none
export const barIcon = (name, size) => (['home', 'reels', 'send', 'camera'].includes(name) ? svg(name, size) : icon(name, { size }));
// styles go through the DOM: the page's CSP blocks a style attribute
export const css = (el, o) => { for (const [k, v] of Object.entries(o)) if (v) el.style.setProperty(k, v); return el; };
export const img = (src, pos, cls = '', alt = '') => css(h('img', { class: cls, src, alt }), { 'object-position': pos });
const home = (v) => [
  h('div', { class: 'm7-pv-top' }, h('img', { src: v.wordmark, alt: '' }), svg('heart', 26)),
  h('div', { class: 'm7-pv-stories' }, v.stories.map((s) => h('span', {}, h('i', {}, img(s.src, s.position)), s.name))),
  h('div', { class: 'm7-pv-by' }, h('i', {}, v.post.initials), h('span', {}, h('b', {}, v.post.name), h('small', {}, v.post.note))),
  img(v.post.src, v.post.position, 'm7-pv-post'),
  h('div', { class: 'm7-pv-acts' }, svg('heart', 25), svg('talk', 25), svg('send', 25), svg('save', 25)),
];
const VIEWS = {
  home,
  reels: (v) => [img(v.src, v.position, 'm7-pv-full'), h('p', { class: 'm7-pv-tabs' }, v.tabs.map((t, i) => h('b', { dataset: { on: String(!i) } }, t))), h('div', { class: 'm7-pv-side' }, svg('heart', 28), svg('talk', 28), svg('send', 28)), h('p', { class: 'm7-pv-cap' }, h('b', {}, v.name), v.caption)],
  messages: (v) => [h('p', { class: 'm7-pv-title' }, v.title), h('ul', { class: 'm7-pv-chats' }, v.chats.map((c) => h('li', {}, h('i', {}, c.name[0]), h('span', {}, h('b', {}, c.name), h('small', {}, c.text)))))],
  search: (v) => [h('p', { class: 'm7-pv-search' }, icon('search', { size: 18 }), v.label), h('div', { class: 'm7-pv-grid' }, v.photos.map((p) => img(p)))],
  profile: (v) => [h('p', { class: 'm7-pv-title' }, v.title), h('div', { class: 'm7-pv-me' }, h('i', {}, v.initials), h('span', {}, v.stats.map((s) => h('small', {}, h('b', {}, s[0]), s[1])))), h('p', { class: 'm7-pv-dash' }, v.dash), h('div', { class: 'm7-pv-grid' }, v.photos.map((p) => img(p)))],
  create: (v) => [h('div', { class: 'm7-pv-dim' }, home(v.home)), h('div', { class: 'm7-pv-sheet' }, h('b', {}, v.title), h('ul', {}, v.items.map((t) => h('li', {}, icon('plus', { size: 18 }), t))))],
};
export const phoneView = (v) => VIEWS[v.kind](v);

export const sticker = (s) => h('div', { class: 'm7-st', dataset: { kind: s.kind } }, s.icon ? icon(s.icon, { size: 18 }) : null, h('b', {}, s.text),
  s.options ? h('span', {}, s.options.map((o) => h('i', {}, o))) : null);
