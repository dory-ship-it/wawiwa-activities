// DM M4 L1's own media kind for the reveal game (kit 0.3.7: registerMedia; the lesson's check knows lesson kinds since
// 0.3.6). sourceDate: the research tool's real answer (s14) with one source the learner opens; it shows the source's date
// and what it supports (CRACKS B3: the learner finds the two-year-old source). Stays open once opened (INT-18).
// Fields: { kind: 'sourceDate', src, alt, button, hot: { left, top, width, height } (percent of the picture), reveal:
// { lead, text }, caption }. Look: lesson.css, the m4-sd block.
import { h } from '../src/util.js?v=2bcbc8e6';
import { registerMedia } from '../src/media.js?v=2bcbc8e6';

registerMedia('sourceDate', (m) => {
  const note = h('p', { class: 'm4-sd-note', 'aria-live': 'polite' });
  note.hidden = true;
  const hot = m.hot || {};
  const btn = h('button', { class: 'm4-sd-hot', type: 'button', dataset: { open: 'false' } }, h('span', { class: 'm4-sd-hot-label' }, m.button));
  btn.style.left = (hot.left ?? 72) + '%'; btn.style.top = (hot.top ?? 9) + '%';
  btn.style.width = (hot.width ?? 26) + '%'; btn.style.height = (hot.height ?? 30) + '%';
  btn.addEventListener('click', () => {
    if (btn.dataset.open === 'true') return;
    btn.dataset.open = 'true';
    note.replaceChildren(h('b', {}, m.reveal.lead + ' '), m.reveal.text);
    note.hidden = false;
  });
  return h('figure', { class: 'm4-sd' },
    h('div', { class: 'm4-sd-pic' }, h('img', { src: m.src, alt: m.alt }), btn),
    note,
    m.caption ? h('figcaption', { class: 'm4-sd-cap' }, m.caption) : null);
});

export {};