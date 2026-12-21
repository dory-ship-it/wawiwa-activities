// kpiTiles: the learner names the three KPIs of their own opportunity on the live board's tiles (EAI M2 L5 G3; slide 5:
// leading weekly, lagging quarterly, guardrail continuous; slide 7: the invoice case's three). Noy, 7 Dec 2026: seven
// form screens in a row looked alike; sketch 1 approved: the same dark tiles as the live board (B2k), one KPI written on
// each, the deck's examples as chips under the field (a chip fills the field, still editable). Save when all three are
// filled: stores them, one neutral fill-in each, Next unlocks. "Show me how" fills the demo lines and points at Save.
// Content: label, context, instruction, tiles [{ id, kind, cadence, catches, label, store, trackingId, maxLength,
// placeholder, demo, chips [] }], feedback { saved, empty }, fields (the same stores and labels, for the copy card).
import { h } from '../src/util.js?v=d63bdf16';
import { glyph } from '../src/icons.js?v=d63bdf16';
import { layout } from '../src/templates/stage.js?v=d63bdf16';
import { scaleOf } from '../src/ghost.js?v=d63bdf16';

export const kpiTiles = {
  scene: () => 'focus',
  mount(ctx) {
    const { screen, ui, zones } = ctx;
    const tiles = screen.tiles.map((t) => {
      const input = h('input', { class: 'w-input m-kt-in', id: 'm-kt-' + t.id, type: 'text', maxlength: String(t.maxLength || 80), placeholder: t.placeholder || null, autocomplete: 'off', dataset: { store: t.store } });
      input.value = ctx.store.get(t.store) || '';
      const chips = (t.chips || []).map((c) => { const b = h('button', { class: 'm-kt-chip', type: 'button' }, c); b.addEventListener('click', () => { input.value = c; input.dispatchEvent(new Event('input')); input.focus(); }); return b; });
      const el = h('section', { class: 'm-kt-tile', dataset: { id: t.id } },
        h('p', { class: 'm-kt-kind' }, h('b', {}, t.kind), h('span', {}, t.cadence)),
        t.catches ? h('p', { class: 'm-kt-catches' }, t.catches) : null,
        h('label', { class: 'm-kt-label', for: input.id }, t.label), input,
        chips.length ? h('div', { class: 'm-kt-chips', role: 'group', 'aria-label': t.label }, chips) : null);
      return { t, input, el };
    });
    const save = h('button', { class: 'w-btn w-btn-primary', type: 'button', dataset: { action: 'save' } }, glyph('g-lock', { size: 20.48, className: 'w-btn-lock' }), h('span', {}, ui.buttons.save));
    const fill = () => { save.disabled = tiles.some((x) => !x.input.value.trim()); };
    let before = null;
    const g = !ctx.revisit ? ctx.ghost({ type: 'input',
      steps: () => {
        before = tiles.map((x) => x.input.value);
        const at = (el) => () => { const r = el.getBoundingClientRect(), k = scaleOf(el); return { x: r.left + Math.min(60, r.width / 3) * k, y: r.top + Math.min(22, r.height / 2) * k }; };
        return [...tiles.map((x) => ({ point: at(x.input), tap: () => { x.input.value = ''; x.input.dispatchEvent(new Event('input')); }, type: x.t.demo ? { el: x.input, text: x.t.demo } : null, hold: 200 })),
          { point: () => { const r = save.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, sweep: true, hold: 1200 }];
      },
      restore: () => tiles.forEach((x, i) => { if (before) { x.input.value = before[i]; x.input.dispatchEvent(new Event('input')); } }) }) : null;
    // kit 0.3.5 frame (13 Dec 2026): the tiles drawn on the ground (work 'ground'), "Show me how" in the head's tools, the
    // feedback card attached to the tiles beside Save
    ctx.shell({ name: 'kpiTiles', work: 'ground', feedback: false,
      head: { eyebrow: screen.label, icon: 'label', eyebrowClass: 'w-key-label', context: screen.context || null, tools: g ? [g.button] : null },
      body: h('div', { class: 'm-kt-wrap' }, h('div', { class: 'm-kt-tiles' }, tiles.map((x) => x.el)),
        h('div', { class: 'm-kt-bar' }, h('div', { class: 'm-kt-band' }, zones.band), save)) });
    zones.setHintVisible(false);
    let saved = false;
    tiles.forEach((x) => x.input.addEventListener('input', () => { fill(); if (saved && x.input.value.trim() !== ctx.store.get(x.t.store)) { saved = false; zones.setFeedback({ state: 'hint', text: screen.hint }); } }));
    save.addEventListener('click', () => {
      const vals = tiles.map((x) => x.input.value.trim());
      if (vals.some((v) => !v)) { zones.setFeedback({ state: 'notice', text: screen.feedback.empty }); return; }
      tiles.forEach((x, i) => { ctx.store.set(x.t.store, vals[i]); ctx.answer({ trackingId: x.t.trackingId, response: vals[i], result: 'neutral' }); });
      ctx.complete(); saved = true;
      zones.setFeedback({ state: 'neutral', tone: 'correct', text: screen.feedback.saved });
      ctx.unlockNext({ focus: true });
    });
    fill();
    zones.setFeedback({ state: 'hint', text: screen.hint });
    if (ctx.revisit && !save.disabled) { saved = true; zones.setFeedback({ state: 'neutral', tone: 'correct', text: screen.feedback.saved }); ctx.unlockNext({ focus: false }); }
    return { unmount() {} };
  },
};
