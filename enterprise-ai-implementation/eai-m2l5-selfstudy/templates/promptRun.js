// promptRun: run the AI red team on your own work, then write down what it found (EAI M2 L5 F2c; slide 12's skeptical
// CFO, slide 13 phase 3: "three weakest assumptions, two weakest claims"; the prompt word for word from the home
// practice page m2l5-homework-roi). Noy, 6 Dec 2026: the mock-CFO challenge on the learner's own model was missing. A
// form screen: at the left the prompt as a card with Copy (the learner's own model and memo lines are added under it
// when they exist, so the AI gets the real case), the data rule under it; at the right two fields and Save. Copy uses
// the clipboard, or selects the text when the clipboard is blocked (an LMS frame). Save stores the fields, one neutral
// fill-in each, and unlocks Next.
// Content: label, context, instruction, promptLabel, prompt, include { label, rows [{ label, store }] }, foot, fields
// [{ label, store, trackingId, maxLength, placeholder, multiline }], feedback { saved, empty }.
import { h } from '../src/util.js?v=1c3f119d';
import { glyph } from '../src/icons.js?v=1c3f119d';
import { layout, sheet } from '../src/templates/stage.js?v=1c3f119d';
import { field } from '../src/templates/input.js?v=1c3f119d';

export const promptRun = {
  scene: () => 'focus',
  mount(ctx) {
    const { screen, ui, zones } = ctx;
    const rows = (screen.include?.rows || []).map((r) => ({ label: r.label, value: (ctx.store.get(r.store) || '').trim() })).filter((r) => r.value);
    const text = screen.prompt + (rows.length ? '\n\n' + screen.include.label + '\n' + rows.map((r) => `${r.label}: ${r.value}`).join('\n') : '');
    // the card shows the prompt and one line naming what Copy adds (the learner's own rows went over the fields below
    // once the KPIs joined them: student-agent round, 10 Dec 2026); the copied text carries every row
    const pre = h('pre', { class: 'm-pr-text', tabindex: '0' }, screen.prompt);
    const adds = rows.length && screen.include.note ? h('p', { class: 'm-pr-adds' }, screen.include.note.replace('{n}', String(rows.length))) : null;
    const btnText = h('span', {}, ui.buttons.copy);
    const copy = h('button', { class: 'w-btn w-btn-action m-pr-copy', type: 'button', dataset: { action: 'copy' } }, btnText);
    let timer = 0;
    const said = (t) => { btnText.textContent = t; clearTimeout(timer); timer = setTimeout(() => { btnText.textContent = ui.buttons.copy; }, 1600); };
    const fallback = () => { const r = document.createRange(); r.selectNodeContents(pre); const s = getSelection(); s.removeAllRanges(); s.addRange(r); zones.setFeedback({ state: 'notice', text: ui.copyFallback + '.' }); };
    copy.addEventListener('click', () => { const cb = navigator.clipboard; if (cb?.writeText) cb.writeText(text).then(() => said(ui.buttons.copied), fallback); else fallback(); });
    const card = h('figure', { class: 'm-pr-card' }, h('figcaption', { class: 'm-pr-head' }, h('span', { class: 'm-pr-ai' }, 'AI'), h('span', {}, screen.promptLabel), copy), pre, adds,
      screen.foot ? h('p', { class: 'm-pr-foot' }, screen.foot) : null);

    const announcer = h('span', { class: 'w-sr-only', 'aria-live': 'polite' });
    const controls = screen.fields.map((f) => field(f, ctx, null, announcer));
    const save = h('button', { class: 'w-btn w-btn-primary w-btn-end', type: 'button', dataset: { action: 'save' } }, glyph('g-lock', { size: 20.48, className: 'w-btn-lock' }), h('span', {}, ui.buttons.save));
    const fillState = () => { save.disabled = controls.some((c) => !c.input.value.trim()); };
    controls.forEach((c) => c.input.addEventListener('input', fillState));
    // (a field marked side 'left' sits under the prompt card: the personal path's extra field fits that way)
    const left = screen.fields.map((f, i) => (f.side === 'left' ? controls[i].el : null)).filter(Boolean);
    const right = h('div', { class: 'm-pr-side' }, screen.fields.map((f, i) => (f.side === 'left' ? null : controls[i].el)), announcer, h('div', { class: 'w-actionbar' }, save));

    // kit 0.3.5 frame (13 Dec 2026): one light panel in the frame (the head, the prompt card and the fields, the feedback
    // card at its foot)
    const sh = ctx.shell({ name: 'promptRun', panel: 'light', feedback: true,
      head: { eyebrow: screen.label, icon: 'coach', context: screen.context || null },
      body: h('div', { class: 'm-pr-two' }, left.length ? h('div', { class: 'm-pr-side' }, card, left) : card, right) });
    sh.panel.classList.add('m-pr-sheet');
    zones.setHintVisible(false);

    save.addEventListener('click', () => {
      const values = controls.map((c) => c.input.value.trim());
      if (values.some((x) => !x)) { zones.setFeedback({ state: 'notice', text: screen.feedback.empty }); return; }
      screen.fields.forEach((f, i) => { ctx.store.set(f.store, values[i]); ctx.answer({ trackingId: f.trackingId, response: values[i], result: 'neutral' }); });
      ctx.complete();
      zones.setFeedback({ state: 'neutral', tone: 'correct', text: screen.feedback.saved });
      ctx.unlockNext({ focus: true });
    });
    fillState();
    zones.setFeedback({ state: 'hint', text: screen.hint });
    if (ctx.revisit && !save.disabled) { zones.setFeedback({ state: 'neutral', tone: 'correct', text: screen.feedback.saved }); ctx.unlockNext({ focus: false }); }
    else ctx.ghost({ type: 'copy', steps: () => [{ el: copy, hold: 1300 }] });
    return { unmount() { clearTimeout(timer); } };
  },
};
