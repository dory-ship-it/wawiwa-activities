// valueCards: eight photo cards that turn over, each back told its own way (EAI M2 L5 D1, slide 9's eight categories of
// qualitative value, slide 10's numbers). Noy, 7 Dec 2026: the plain flip tiles looked anaemic; the kit rule LAY-27 says
// cards that open are not all text (a chart, a drawing, a photo, a short voice clip, then text again), and the cards
// carry photos. A learn screen: the front is the category's photo and name; a click turns it to its back: the name, one
// line, and, on some cards, a small chart (bars), a drawing (two curves) or a voice clip (play, the words printed under
// it). One card open at a time; every card turned = done, Next unlocks. Reduced motion: no turn, the back just shows.
// Not tracked. Content: label, context, instruction, counter ("{n} of {total} turned"), cards [{ id, title, line, photo
// { src, position }, kind: 'text'|'chart'|'drawing'|'voice', bars [{ label, value, show }], drawing { before, after },
// voice { who, audio, words } }], keyLine.
import { h, reducedMotion } from '../src/util.js?v=712094d7';
import { glyph } from '../src/icons.js?v=712094d7';
import { layout, arrowNav } from '../src/templates/stage.js?v=712094d7';

const NS = 'http://www.w3.org/2000/svg';
const sv = (name, attrs = {}) => { const e = document.createElementNS(NS, name); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v)); return e; };

function bars(list) {
  const max = Math.max(...list.map((b) => b.value));
  return h('div', { class: 'm-vc-bars', role: 'img', 'aria-label': list.map((b) => `${b.label}: ${b.show}`).join('; ') },
    list.map((b, i) => { const fill = h('i', { dataset: { n: String(i) } }); fill.style.setProperty('--w', Math.max(6, (b.value / max) * 100) + '%');
      return h('div', { class: 'm-vc-bar' }, h('span', { class: 'm-vc-bar-label' }, b.label), h('span', { class: 'm-vc-bar-track' }, fill), h('b', {}, b.show)); }));
}
function curves(d) {
  const svg = sv('svg', { viewBox: '0 0 240 90', class: 'm-vc-draw', role: 'img', 'aria-label': `${d.before}, ${d.after}` });
  svg.append(sv('line', { class: 'm-vc-axis', x1: 10, y1: 80, x2: 230, y2: 80 }), sv('line', { class: 'm-vc-axis', x1: 10, y1: 80, x2: 10, y2: 8 }),
    sv('path', { class: 'm-vc-slow', d: 'M10 80 C 90 78, 160 60, 230 44' }), sv('path', { class: 'm-vc-fast', d: 'M10 80 C 50 70, 90 24, 230 14' }));
  const t1 = sv('text', { x: 228, y: 58, 'text-anchor': 'end', class: 'm-vc-t-slow' }); t1.textContent = d.before;
  const t2 = sv('text', { x: 18, y: 12, 'text-anchor': 'start', class: 'm-vc-t-fast' }); t2.textContent = d.after;
  svg.append(t1, t2);
  return svg;
}

export const valueCards = {
  scene: () => 'focus',
  mount(ctx) {
    const { screen, ui, zones } = ctx;
    const still = reducedMotion() || ctx.revisit;
    const seen = new Set(ctx.revisit ? screen.cards.map((c) => c.id) : []);
    const counter = h('p', { class: 'm-vc-count', 'aria-live': 'polite' });
    const key = h('p', { class: 'm-vc-key', hidden: !ctx.revisit }, screen.keyLine);
    const audio = h('audio', { preload: 'none' });
    let open = null;

    const cards = screen.cards.map((c) => {
      const img = h('span', { class: 'm-vc-photo', 'aria-hidden': 'true' });
      img.style.setProperty('background-image', `url("${c.photo.src}")`);
      img.style.setProperty('background-position', c.photo.position || '50% 50%');
      const front = h('span', { class: 'm-vc-front' }, img, h('span', { class: 'm-vc-name' }, c.title), h('span', { class: 'm-vc-turn', 'aria-hidden': 'true' }, glyph('g-arrow', { size: 18 })));
      let extra = null;
      if (c.kind === 'chart') extra = bars(c.bars);
      else if (c.kind === 'drawing') extra = curves(c.drawing);
      else if (c.kind === 'voice') {
        const play = h('button', { class: 'm-vc-play', type: 'button', 'aria-label': `${ui.buttons.play}: ${c.voice.who}` }, glyph('watch', { size: 18 }));
        const go = (e) => { e.stopPropagation(); audio.src = c.voice.audio; audio.currentTime = 0; audio.play().catch(() => {}); };
        play.addEventListener('click', go);
        extra = h('span', { class: 'm-vc-voice' }, play, h('span', {}, h('b', {}, c.voice.who), h('q', {}, c.voice.words)));
      }
      const back = h('span', { class: 'm-vc-back' }, h('span', { class: 'm-vc-back-name' }, c.title), h('span', { class: 'm-vc-line' }, c.line), extra);
      // the whole card turns on a click; the turn button (over the card, for the keyboard) and the play button are siblings
      const flip = h('button', { class: 'm-vc-flip', type: 'button', 'aria-expanded': 'false', 'aria-label': c.title });
      const btn = h('div', { class: 'm-vc-card', dataset: { id: c.id, kind: c.kind || 'text', seen: String(seen.has(c.id)) } },
        h('span', { class: 'm-vc-inner' }, front, back), flip);
      btn.flip = flip;
      flip.addEventListener('click', () => turn(btn, c));
      return btn;
    });
    function paint() { counter.textContent = screen.counter.replace('{n}', seen.size).replace('{total}', cards.length); }
    function turn(btn, c) {
      if (open && open !== btn) { open.flip.setAttribute('aria-expanded', 'false'); open.dataset.open = 'false'; }
      const now = btn.dataset.open !== 'true';
      btn.dataset.open = String(now); btn.flip.setAttribute('aria-expanded', String(now));
      open = now ? btn : null;
      if (!now) audio.pause();
      seen.add(c.id); btn.dataset.seen = 'true'; paint();
      if (seen.size === cards.length && key.hidden) { key.hidden = false; ctx.complete(); ctx.unlockNext({ focus: false }); }
    }
    const grid = h('div', { class: 'm-vc-grid', dataset: { still: String(still) } }, cards);
    arrowNav(grid, { selector: '.m-vc-flip' });
    layout(ctx, 'valueCards',
      h('div', { class: 'w-focus-head' }, h('p', { class: 'w-key-label' }, glyph('explore', { size: 23.04 }), h('span', {}, screen.label)),
        screen.context ? h('p', { class: 'm-context-line m-context-dark' }, screen.context) : null, h('div', { class: 'm-vc-head' }, zones.instruction, counter)),
      h('div', { class: 'm-vc-wrap' }, grid, key), audio);
    zones.setHintVisible(false);
    paint();
    if (ctx.revisit) { ctx.complete(); ctx.unlockNext({ focus: false }); }
    else ctx.ghost({ type: 'open', steps: () => [{ el: cards[0].flip, hold: 1300 }] });
    return { unmount() { audio.pause(); } };
  },
};
