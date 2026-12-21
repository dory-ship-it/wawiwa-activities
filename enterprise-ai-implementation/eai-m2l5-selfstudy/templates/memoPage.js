// memoPage: the learner starts a real one-page memo (EAI M2 L5 H2; slides 9 and 10: "memos earn time in the room;
// slides get skimmed", the three patterns, today-state / intervention / expected delta). Noy, 7 Dec 2026: sketch 2
// approved: the memo choice (was F2) and the memo start (was H2) on one screen that looks like a memo page: MEMO, To /
// From, the Re line (the opportunity), the pattern as chips, then the lines the memo stands on side by side. Save when
// every field and the pattern are in: stores them, one neutral fill-in each, Next unlocks.
// Content: label, context, instruction, memo { head, to, from, reLabel }, re { label, store, trackingId, maxLength,
// placeholder, demo }, pattern { label, store, trackingId, options [] }, lines [{ label, store, trackingId, maxLength,
// placeholder, demo }] (the memo's lines; the personal path's stretch adds a fourth), fields (every stored part with its
// label, for the home-practice copy card), feedback { saved, empty }.
import { h } from '../src/util.js?v=d63bdf16';
import { glyph } from '../src/icons.js?v=d63bdf16';
import { layout } from '../src/templates/stage.js?v=d63bdf16';
import { scaleOf } from '../src/ghost.js?v=d63bdf16';

export const memoPage = {
  scene: () => 'focus',
  mount(ctx) {
    const { screen, ui, zones } = ctx;
    const M = screen.memo;
    const re = h('input', { class: 'm-mp-re', id: 'm-mp-re', type: 'text', maxlength: String(screen.re.maxLength || 80), placeholder: screen.re.placeholder, autocomplete: 'off' });
    re.value = ctx.store.get(screen.re.store) || '';
    let pattern = ctx.store.get(screen.pattern.store) || '';
    const chips = screen.pattern.options.map((o) => { const b = h('button', { class: 'm-mp-chip', type: 'button', role: 'radio', 'aria-checked': String(o === pattern) }, o);
      b.addEventListener('click', () => { pattern = o; chips.forEach((c) => c.setAttribute('aria-checked', String(c === b))); changed(); }); return b; });
    const lines = screen.lines.map((f, i) => {
      const ta = h('textarea', { class: 'm-mp-line', id: 'm-mp-l' + i, rows: '3', maxlength: String(f.maxLength || 160), placeholder: f.placeholder || null });
      ta.value = ctx.store.get(f.store) || '';
      return { f, ta, el: h('div', { class: 'm-mp-part' }, h('label', { class: 'm-mp-label', for: ta.id }, f.label), ta) };
    });
    const save = h('button', { class: 'w-btn w-btn-primary', type: 'button', dataset: { action: 'save' } }, glyph('g-lock', { size: 20.48, className: 'w-btn-lock' }), h('span', {}, ui.buttons.save));
    const page = h('article', { class: 'm-mp-page', dataset: { n: String(lines.length) } },
      h('header', { class: 'm-mp-head' }, h('span', { class: 'm-mp-title' }, M.head), h('span', { class: 'm-mp-tofrom' }, M.to, h('i', {}, '·'), M.from)),
      h('div', { class: 'm-mp-rerow' }, h('label', { class: 'm-mp-relabel', for: re.id }, M.reLabel), re),
      h('div', { class: 'm-mp-patterns', role: 'radiogroup', 'aria-label': screen.pattern.label }, h('span', { class: 'm-mp-plabel' }, screen.pattern.label), chips),
      h('div', { class: 'm-mp-lines' }, lines.map((x) => x.el)));
    let before = null;
    const g = !ctx.revisit ? ctx.ghost({ type: 'input',
      steps: () => {
        before = [re.value, ...lines.map((x) => x.ta.value)];
        const at = (el) => () => { const r = el.getBoundingClientRect(), k = scaleOf(el); return { x: r.left + Math.min(60, r.width / 3) * k, y: r.top + Math.min(20, r.height / 2) * k }; };
        return [{ point: at(re), tap: () => { re.value = ''; }, type: screen.re.demo ? { el: re, text: screen.re.demo } : null, hold: 200 },
          ...lines.map((x) => ({ point: at(x.ta), tap: () => { x.ta.value = ''; }, type: x.f.demo ? { el: x.ta, text: x.f.demo } : null, hold: 200 })),
          { point: () => { const r = save.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, sweep: true, hold: 1200 }];
      },
      restore: () => { if (before) { re.value = before[0]; lines.forEach((x, i) => { x.ta.value = before[i + 1]; }); changed(); } } }) : null;
    // kit 0.3.5 frame (13 Dec 2026): the memo page drawn on the ground (work 'ground'), "Show me how" in the head's tools,
    // the feedback card attached to the page beside Save
    ctx.shell({ name: 'memoPage', work: 'ground', feedback: false,
      head: { eyebrow: screen.label, icon: 'write', eyebrowClass: 'w-key-label', context: screen.context || null, tools: g ? [g.button] : null },
      body: h('div', { class: 'm-mp-wrap' }, page, h('div', { class: 'm-kt-bar' }, h('div', { class: 'm-kt-band' }, zones.band), save)) });
    zones.setHintVisible(false);
    let saved = false;
    const full = () => re.value.trim() && pattern && lines.every((x) => x.ta.value.trim());
    function changed() { save.disabled = !full(); if (saved) { saved = false; zones.setFeedback({ state: 'hint', text: screen.hint }); } }
    [re, ...lines.map((x) => x.ta)].forEach((el) => el.addEventListener('input', changed));
    save.addEventListener('click', () => {
      if (!full()) { zones.setFeedback({ state: 'notice', text: screen.feedback.empty }); return; }
      const put = (f, v) => { ctx.store.set(f.store, v); if (f.trackingId) ctx.answer({ trackingId: f.trackingId, response: v, result: 'neutral' }); };
      put(screen.re, re.value.trim()); put(screen.pattern, pattern);
      lines.forEach((x) => put(x.f, x.ta.value.trim()));
      ctx.complete(); saved = true;
      zones.setFeedback({ state: 'neutral', tone: 'correct', text: screen.feedback.saved });
      ctx.unlockNext({ focus: true });
    });
    save.disabled = !full();
    zones.setFeedback({ state: 'hint', text: screen.hint });
    if (ctx.revisit && full()) { saved = true; zones.setFeedback({ state: 'neutral', tone: 'correct', text: screen.feedback.saved }); ctx.unlockNext({ focus: false }); }
    return { unmount() {} };
  },
};
