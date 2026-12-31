// DM M7 L3's own shared part iphone: every phone of the lesson in one frame that looks like an iPhone (Noy, 28 Dec 2026):
// a thin black edge with side buttons, round corners, the status bar with the camera pill, the home line at the bottom.
// iphone(cls, kids, { tone }): tone 'light' (black status bar on a white app) or 'dark' (white, over a photo or a Reel).
// svg(name, size): the app's own outline icons, which the kit does not have. Look: lesson.css, m7-phone.
import { h } from '../src/util.js?v=1284f404';

const NS = 'http://www.w3.org/2000/svg';
const D = {
  home: 'M4 11 12 4l8 7v9h-5v-6H9v6H4z',
  reels: 'M6 3h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3zM10 9v6l5-3z',
  send: 'M21 3 10 14M21 3l-7 18-4-7-7-4z',
  heart: 'M12 20S4 15 4 9a4.500 4.500 0 0 1 8-2.700A4.500 4.500 0 0 1 20 9c0 6-8 11-8 11z',
  talk: 'M20 12a8 8 0 1 0-3 6.200L21 20l-1.500-4A8 8 0 0 0 20 12z',
  save: 'M6 3h12v18l-6-5-6 5z',
  phone: 'M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM11 18.500h2',
  camera: 'M4 7h3l2-3h6l2 3h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1zM12 9.500a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
  signal: 'M2 17v3M7 13v7M12 9v11M17 5v15',
  wifi: 'M2 9a15 15 0 0 1 20 0M6 13.500a9 9 0 0 1 12 0M10 18a3 3 0 0 1 4 0',
  battery: 'M3 8h15a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H3zM22.500 11v2M5 10h11v4H5z',
};
export const svg = (name, size = 24, sw = 2) => {
  const s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path');
  Object.entries({ viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: 'currentColor', 'stroke-width': sw, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', 'aria-hidden': 'true' }).forEach(([k, v]) => s.setAttribute(k, v));
  p.setAttribute('d', D[name]); s.append(p); return s;
};
const status = () => h('div', { class: 'm7-status', 'aria-hidden': 'true' }, h('b', {}, '9:41'), h('i'), h('span', {}, svg('signal', 16, 3.4), svg('wifi', 16, 2.6), svg('battery', 21, 1.9)));

export const iphone = (cls, kids, { tone = 'light', attrs = {} } = {}) => h('div', { class: ('m7-phone ' + cls).trim(), dataset: { tone }, ...attrs },
  h('div', { class: 'm7-scr' }, status(), kids, h('i', { class: 'm7-homeline', 'aria-hidden': 'true' })));
