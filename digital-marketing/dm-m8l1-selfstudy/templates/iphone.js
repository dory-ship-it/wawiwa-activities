// DM M8 L1: every phone screen of this lesson looks like one iPhone (Noy, 28 Dec 2026): the metal edge, the side buttons, the island,
// the status bar and the home line. iphone(content, { cls, time }) returns { el, set({ time, bar, ink, foot }) }: bar and ink are the
// colours behind and of the status bar, so a picture of an app runs on into it; foot is the colour under it. Its width is --w (lesson.css, m8-ip).
import { h } from '../src/util.js?v=0e4fa840';

const NS = 'http://www.w3.org/2000/svg';
const draw = (tag, at, kids = []) => { const e = document.createElementNS(NS, tag); Object.entries(at).forEach(([k, v]) => e.setAttribute(k, v)); e.append(...kids); return e; };
const signal = () => draw('svg', { viewBox: '0 0 66 14', class: 'm8-ip-sig', fill: 'currentColor' }, [
  ...[0, 1, 2, 3].map((i) => draw('rect', { x: i * 4.6, y: 9 - i * 2.6, width: 3.2, height: 4 + i * 2.6, rx: 0.9 })),
  draw('path', { d: 'M23.4 5.1a10 10 0 0 1 13.2 0l-1.5 1.7a7.7 7.7 0 0 0-10.2 0zM26.2 8.2a5.8 5.8 0 0 1 7.6 0l-1.6 1.8a3.4 3.4 0 0 0-4.4 0zM30 13.2l-1.8-2a2.700 2.700 0 0 1 3.600 0z' }),
  draw('rect', { x: 42.6, y: 1.6, width: 19, height: 10.8, rx: 3.2, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.1, opacity: 0.55 }),
  draw('rect', { x: 44.3, y: 3.3, width: 14, height: 7.4, rx: 1.9 }), draw('rect', { x: 62.8, y: 5, width: 1.7, height: 4, rx: 0.8, opacity: 0.55 })]);

export function iphone(content, { cls = '', time = '9:41' } = {}) {
  const clock = h('b', {}, time), bar = h('div', { class: 'm8-ip-bar', 'aria-hidden': 'true' }, clock, h('i', { class: 'm8-ip-island' }), signal());
  const screen = h('div', { class: 'm8-ip-screen' }, bar, h('div', { class: 'm8-ip-view' }, content), h('i', { class: 'm8-ip-home', 'aria-hidden': 'true' }));
  const el = h('div', { class: `m8-ip ${cls}` }, ['a', 'b', 'c', 'd'].map((k) => h('i', { class: 'm8-ip-side', 'aria-hidden': 'true', dataset: { k } })), screen);
  return { el, set({ time: t, bar: c, ink, foot } = {}) { if (t) clock.textContent = t; screen.style.setProperty('--bar', c || ''); screen.style.setProperty('--ink', ink || ''); screen.style.setProperty('--foot', foot || ''); } };
}
