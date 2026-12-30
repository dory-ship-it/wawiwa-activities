// DM M7 L3's own shared part photoGrid: the bakery's profile grid, three across, 3:4 tiles (slide 45). Used by gridLooks (D1)
// and gridPost (D2). A cell is a photo { img, tone } or a text card { text, tone }; the tone is a colour wash (lesson.css,
// m7-tile), so "one filter on every post" is the same photo with one shade on it.
import { h } from '../src/util.js?v=34a369fe';

export const tile = (c) => h('div', { class: 'm7-tile', dataset: { tone: c.tone || '', kind: c.text ? 'text' : 'photo' } },
  c.text ? h('span', {}, c.text) : h('img', { src: c.img, alt: '', draggable: 'false' }));

export const fillGrid = (el, cells) => el.replaceChildren(...cells.map(tile));
