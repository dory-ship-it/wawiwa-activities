// promptNotes: a real prompt with its key parts underlined; a click on a part opens why it is there and when to change
// it (EAI M2 L5 E1, slide 11: the Microsoft 365 Copilot prompt and "why those assumption values"). A learn screen on a
// plain dark ground: the prompt as a document on the left, the open note on the right. Next after every part was opened.
// Not tracked. Content: label, instruction, context, prompt [string | { id, text }] (a string is plain text, an object
// an underlined part), notes { <id>: { title, text, change } }, changeLabel, foot.
import { h } from '../src/util.js?v=712094d7';
import { glyph } from '../src/icons.js?v=712094d7';
import { layout } from '../src/templates/stage.js?v=712094d7';

export const promptNotes = {
  scene: () => 'focus',
  mount(ctx) {
    const { screen, zones } = ctx;
    const ids = screen.prompt.filter((p) => typeof p === 'object').map((p) => p.id);
    const seen = new Set(ctx.revisit ? ids : []);
    const noteTitle = h('h2', { class: 'm-pn-title' });
    const noteText = h('p', { class: 'm-pn-text' });
    const noteChange = h('p', { class: 'm-pn-change' });
    const note = h('section', { class: 'm-pn-note', 'aria-live': 'polite', hidden: true }, noteTitle, noteText, noteChange);
    const empty = h('p', { class: 'm-pn-empty' }, screen.emptyNote);
    const parts = [];
    const text = h('p', { class: 'm-pn-prompt' }, screen.prompt.map((p) => {
      if (typeof p === 'string') return p;
      const b = h('button', { class: 'm-pn-part', type: 'button', dataset: { id: p.id, seen: String(seen.has(p.id)) } }, p.text);
      b.addEventListener('click', () => open(p.id, b));
      parts.push(b);
      return b;
    }));
    function open(id, b) {
      const n = screen.notes[id];
      parts.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      noteTitle.textContent = n.title; noteText.textContent = n.text;
      noteChange.replaceChildren(h('b', {}, screen.changeLabel + ' '), n.change);
      note.hidden = false; empty.hidden = true;
      seen.add(id); b.dataset.seen = 'true';
      if (seen.size === ids.length) { ctx.complete(); ctx.unlockNext({ focus: false }); }
    }
    layout(ctx, 'promptNotes',
      h('div', { class: 'w-focus-head' }, h('p', { class: 'w-key-label' }, glyph('learn', { size: 23.04 }), h('span', {}, screen.label)),
        screen.context ? h('p', { class: 'm-context-line m-context-dark' }, screen.context) : null, zones.instruction),
      h('div', { class: 'm-pn-wrap' }, h('figure', { class: 'm-pn-doc' }, h('figcaption', { class: 'm-pn-cap' }, screen.promptLabel), text),
        h('div', { class: 'm-pn-side' }, empty, note, screen.foot ? h('p', { class: 'm-pn-foot' }, screen.foot) : null)));
    zones.setHintVisible(false);
    if (ctx.revisit) { ctx.complete(); ctx.unlockNext({ focus: false }); }
    // the hand points at the first underlined part (it opens nothing: the learner's own click counts)
    else ctx.ghost({ type: 'open', steps: () => [{ el: parts[0], hold: 1300 }] });
    return { unmount() {} };
  },
};
