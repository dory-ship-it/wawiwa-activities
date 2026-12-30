// DM M8 L1: every phone screen of this lesson looks like one iPhone (Noy, 28 Dec 2026): the metal edge, the side buttons, the island,
// the status bar and the home line. iphone(content, { cls, time }) returns { el, set({ time, bar, ink, foot }) }: bar and ink are the
// colours behind and of the status bar, so a picture of an app runs on into it; foot is the colour under it. Its width is --w (lesson.css, m8-ip).
import { h } from '../src/util.js?v=bcdbe650';

const NS = 'http://www.w3.org/2000/svg';
// the frame, the status bar and its icons are DM M7 L3's (its templates/iphone.js), so the phones look the same in both lessons; here they grow with --w
const D = {
  signal: 'M2 17v3M7 13v7M12 9v11M17 5v15',
  wifi: 'M2 9a15 15 0 0 1 20 0M6 13.500a9 9 0 0 1 12 0M10 18a3 3 0 0 1 4 0',
  battery: 'M3 8h15a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H3zM22.500 11v2M5 10h11v4H5z',
};
const svg = (name, sw) => {
  const s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path');
  Object.entries({ viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': sw, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', 'aria-hidden': 'true' }).forEach(([k, v]) => s.setAttribute(k, v));
  p.setAttribute('d', D[name]); s.append(p); return s;
};
const signal = () => h('span', { class: 'm8-ip-sig' }, svg('signal', 3.4), svg('wifi', 2.6), svg('battery', 1.9));

export function iphone(content, { cls = '', time = '9:41' } = {}) {
  const clock = h('b', {}, time), bar = h('div', { class: 'm8-ip-bar', 'aria-hidden': 'true' }, clock, h('i', { class: 'm8-ip-island' }), signal());
  const screen = h('div', { class: 'm8-ip-screen' }, bar, h('div', { class: 'm8-ip-view' }, content), h('i', { class: 'm8-ip-home', 'aria-hidden': 'true' }));
  const el = h('div', { class: `m8-ip ${cls}` }, ['a', 'b', 'c', 'd'].map((k) => h('i', { class: 'm8-ip-side', 'aria-hidden': 'true', dataset: { k } })), screen);
  return { el, set({ time: t, bar: c, ink, foot } = {}) { if (t) clock.textContent = t; screen.style.setProperty('--bar', c || ''); screen.style.setProperty('--ink', ink || ''); screen.style.setProperty('--foot', foot || ''); } };
}
