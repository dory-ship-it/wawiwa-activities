// wishCard: a wish that comes true (EAI M2 L5 B1, slide 4: "If you cannot tell the CFO when this pays for itself, you
// do not have an ROI hypothesis. You have a wish list."; Noy chose sketch A, 6 Dec 2026). A learn screen on a plain
// dark ground. In the middle a note: a vague claim and a "Wish list" stamp, with four empty lines. The four parts of an
// ROI hypothesis wait beside the note as buttons; a click puts a part on its line (its name and what it holds). When
// the last line fills, the note turns into a card: the stamp becomes "ROI hypothesis", the note's edge lights, the key
// line shows, Next unlocks. Any order. Coming back: the finished card at once, no motion. Not tracked.
// Content: label, instruction, wish { text, stamp, done }, parts [{ id, title, text }], keyLine.
import { h, reducedMotion } from '../src/util.js?v=e77f5dd1';
import { glyph, icon } from '../src/icons.js?v=e77f5dd1';
import { layout } from '../src/templates/stage.js?v=e77f5dd1';

export const wishCard = {
  scene: () => 'focus',
  mount(ctx) {
    const { screen, zones } = ctx;
    const w = screen.wish;
    const still = reducedMotion() || ctx.revisit;
    const live = h('p', { class: 'w-sr-only', 'aria-live': 'polite' });

    const stamp = h('span', { class: 'm-wish-stamp' }, w.stamp);
    const slots = screen.parts.map((p, i) => h('li', { class: 'm-wish-slot', dataset: { part: p.id, filled: 'false' } },
      h('span', { class: 'm-wish-n', 'aria-hidden': 'true' }, String(i + 1)), h('span', { class: 'm-wish-body' })));
    const sparks = h('span', { class: 'm-wish-sparks', 'aria-hidden': 'true' }, Array.from({ length: 10 }, (_, k) => { const s = h('i'); s.style.setProperty('--a', (k * 36) + 'deg'); return s; }));
    const note = h('section', { class: 'm-wish-note', dataset: { state: 'wish' }, 'aria-label': w.stamp }, h('span', { class: 'm-wish-tape', 'aria-hidden': 'true' }), sparks,
      h('div', { class: 'm-wish-top' }, h('p', { class: 'm-wish-text' }, w.text), stamp),
      h('ol', { class: 'm-wish-lines' }, slots));
    const key = h('p', { class: 'm-wish-key', hidden: true }, screen.keyLine);

    // round 3 (Noy, 6 Dec 2026: "what do they do here?"): each button says Add and points at the note
    const chips = screen.parts.map((p, i) => h('button', { class: 'm-wish-chip', type: 'button', dataset: { part: p.id, side: i < 2 ? 'left' : 'right' } },
      h('span', { class: 'm-wish-add' }, screen.addLabel), h('span', { class: 'm-wish-name' }, p.title),
      icon(i < 2 ? 'chevron-right' : 'chevron-left', { size: 20 })));
    const left = h('div', { class: 'm-wish-side' }, chips.slice(0, 2));
    const right = h('div', { class: 'm-wish-side' }, chips.slice(2));

    layout(ctx, 'wishCard',
      // (round 5, Noy: "is there context before this?"): one line on why it matters, above the heading
      h('div', { class: 'w-focus-head' }, h('p', { class: 'w-key-label' }, glyph('learn', { size: 23.04 }), h('span', {}, screen.label)),
        screen.context ? h('p', { class: 'm-context-line m-context-dark' }, screen.context) : null, zones.instruction,
        screen.action ? h('p', { class: 'm-wish-action' }, screen.action) : null),
      h('div', { class: 'm-wish-wrap' }, left, h('div', { class: 'm-wish-mid' }, note, key), right), live);
    zones.setHintVisible(false);

    const placed = new Set(ctx.revisit ? screen.parts.map((p) => p.id) : []);
    const fill = (i, anim) => {
      const p = screen.parts[i], slot = slots[i];
      slot.dataset.filled = 'true';
      slot.querySelector('.m-wish-body').replaceChildren(h('b', {}, p.title), h('span', {}, p.text));
      chips[i].hidden = true;
      if (anim) slot.classList.add('m-wish-in');
    };
    const finish = (anim, focus) => {
      note.dataset.state = 'done';
      stamp.textContent = w.done;
      if (anim) { note.classList.add('m-wish-glow'); stamp.classList.add('m-wish-pop'); sparks.classList.add('m-wish-burst'); }
      key.hidden = false;
      live.textContent = w.done + '. ' + screen.keyLine;
      ctx.complete();
      ctx.unlockNext({ focus });
    };
    chips.forEach((c, i) => c.addEventListener('click', () => {
      if (placed.has(screen.parts[i].id)) return;
      placed.add(screen.parts[i].id);
      fill(i, !still);
      live.textContent = screen.parts[i].title + ': ' + screen.parts[i].text;
      if (placed.size === screen.parts.length) finish(!still, true);
      else chips.find((x) => !x.hidden)?.focus();
    }));
    if (ctx.revisit) { screen.parts.forEach((_, i) => fill(i, false)); finish(false, false); }
    // the hand shows the first click (a part beside the note), as on every click screen the learner might miss
    // (round 3, Noy: "I don't see a hand"): the hand shows the real move: it taps the first part, the part appears on its
    // line for a moment, then the note is blank again (nothing counts)
    else {
      const unfill = () => { if (placed.has(screen.parts[0].id)) return; slots[0].dataset.filled = 'false'; slots[0].querySelector('.m-wish-body').replaceChildren(); chips[0].hidden = false; };
      ctx.ghost({ type: 'open', steps: () => [{ el: chips[0], tap: () => { if (!placed.has(screen.parts[0].id)) fill(0, !still); }, hold: 1500 }], restore: unfill });
    }
    return { unmount() {} };
  },
};
