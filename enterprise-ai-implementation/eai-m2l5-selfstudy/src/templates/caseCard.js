// caseCard (kit 0.3.10; CRK-21): the learner's own case card that runs through the lesson. First built as EAI M2 L3's
// Opportunity Card (Noy approved the prototype in round 3, 25 Nov 2026) and copied into EAI M3 L1 as the readiness card;
// a kit type from 13 Dec 2026 (Noy: "fix it at the source"), so its heading gap and proportions are the kit's.
// A real card comes out of a folder and slides to the centre every time the lesson returns to it, so the learner knows
// they are back at their own card:
//   the tab      the card's name, like a file tab (content.card.title)
//   the steps    left pane: the card's steps in the lesson's order; done ones ticked, the current one lit; the save note
//   the paper    right pane: the learner's case (the first row), one short line per step already done, then only the
//                current step's question (the h1) and its fields, and Save
// No ids, no "fills in" labels, no empty fields of later steps on screen (Noy: "messy, too much text").
// Shared parts: content.card { title, back, painLabel, painFallback, steps [{ id, label, rows }], rows [{ id, label,
// store }], library { label }, saveNote }. A screen: cardStep (the current step id), intro (the line over the card),
// fill [{ row, kind: text|select, options, placeholder, maxLength, trackingId, library }], save, note, feedback
// { saved, empty }, hint, finish { stamp { small, big }, folder, title, line, button, open, done, note } (the last step:
// the stamp, the card filed into the folder, the done panel; `button` = a download, given by the lesson with
// registerCardFile(fn: ctx -> object URL)). cardDoc() and folder() are exported for a lesson's own screens (EAI M2 L3's
// tenCards). Look: base.css, the w-oc- block (kit 0.3.10): the head in the flow and the card 32 px under it (CPY-08),
// whatever the heading's length; the step column carries no block of its own (LAY-36, Noy 13 Dec 2026).
import { h, fmt, reducedMotion } from '../util.js?v=69cce039';
import { glyph, icon } from '../icons.js?v=69cce039';
import { layout } from './stage.js?v=69cce039';

let cardFile = null;
// a lesson's own module hands the kit its file maker (EAI M2 L3: templates/cardsPdf.js downloadCards)
export const registerCardFile = (fn) => { cardFile = fn; };

export function cardDoc(ctx, { current = null, head = null, body = [] } = {}) {
  const C = ctx.content.card;
  const R = Object.fromEntries(C.rows.map((r) => [r.id, r]));
  const val = (id) => ctx.store.get(R[id].store);
  const ci = C.steps.findIndex((s) => s.id === current);
  const first = C.steps[0]?.rows[0];
  const stepState = (s, i) => (current ? (i < ci ? 'done' : i === ci ? 'now' : 'next') : (i === 0 ? 'done' : 'next'));
  const steps = h('ol', { class: 'w-oc-steps' }, C.steps.map((s, i) => {
    const st = stepState(s, i);
    return h('li', { class: 'w-oc-step', dataset: { state: st }, 'aria-current': st === 'now' ? 'step' : null },
      h('i', { 'aria-hidden': 'true' }, st === 'done' ? glyph('g-check-b', { size: 15 }) : String(i + 1)),
      h('span', {}, s.label));
  }));
  const pain = (first && val(first)) || C.painFallback;
  // the steps already done (not the first, which has its own box): one short line each
  const doneLines = (current ? C.steps.slice(1, ci) : []).flatMap((s) => s.rows.filter((r) => val(r))
    .map((r) => h('p', { class: 'w-oc-done', title: R[r].label + ': ' + val(r) }, h('b', {}, R[r].label + ':'), ' ', val(r)))); // (one line each, the full answer on hover: kit 0.3.18)
  const paper = h('div', { class: 'w-oc-paper' },
    h('div', { class: 'w-oc-pain' }, h('span', {}, C.painLabel), h('p', {}, pain)),
    doneLines.length ? h('div', { class: 'w-oc-dones' }, doneLines) : null,
    head, body);
  return h('article', { class: 'w-oc', 'aria-label': C.title },
    h('div', { class: 'w-oc-tab' }, h('b', { 'aria-hidden': 'true' }), C.title),
    // (Noy, 29 Nov 2026) always, small, at the foot of the steps: the card is kept through the lesson
    h('div', { class: 'w-oc-body' }, h('div', { class: 'w-oc-side' }, steps, C.saveNote ? h('p', { class: 'w-oc-savenote' }, icon('file-check', { size: 15 }), h('span', {}, C.saveNote)) : null), paper));
}

// the folder the card slides out of (drawn in CSS)
export const folder = () => h('div', { class: 'w-oc-folder', 'aria-hidden': 'true' },
  h('i', { class: 'f-tab' }), h('i', { class: 'f-back' }), h('i', { class: 'f-p1' }), h('i', { class: 'f-p2' }), h('i', { class: 'f-p3' }), h('i', { class: 'f-front' }));

export const caseCard = {
  scene: () => 'focus',
  mount(ctx) {
    const { screen, ui, zones } = ctx;
    const C = ctx.content.card;
    const R = Object.fromEntries(C.rows.map((r) => [r.id, r]));
    const firstRow = R[C.steps[0]?.rows[0]];
    const controls = [];
    const fields = (screen.fill || []).map((f) => {
      const id = 'w-oc-in-' + f.row;
      const input = f.kind === 'select'
        ? h('select', { class: 'w-oc-input', id }, h('option', { value: '' }, f.placeholder || ''), f.options.map((o) => h('option', { value: o }, o)))
        // kit 0.3.18 (EAI M3 L1 student agent): kind `long` is a three-line box for an answer of a sentence or more
      : f.kind === 'long' ? h('textarea', { class: 'w-oc-input w-oc-long', id, rows: '3', maxlength: String(f.maxLength || 400), placeholder: f.placeholder || '', autocomplete: 'off' })
      : h('input', { class: 'w-oc-input', id, type: 'text', maxlength: String(f.maxLength || 140), placeholder: f.placeholder || '', autocomplete: 'off' });
      input.value = ctx.store.get(R[f.row].store) || '';
      controls.push({ r: R[f.row], f, input });
      const lib = f.library && C.library ? h('a', { class: 'w-oc-lib', href: ctx.content.links?.library || 'library/', target: '_blank', rel: 'noopener' },
        icon('external-link', { size: 18 }), h('span', {}, C.library.label)) : null;
      // kit 0.3.36 (EAI M4 L3): the long box shows how much room is left, beside its label (ui.counter, as in input)
      const count = f.kind === 'long' && ui.counter ? h('span', { class: 'w-oc-count', id: id + '-n' }) : null;
      if (count) {
        const paint = () => { count.textContent = fmt(ui.counter, { n: input.value.length, max: input.maxLength }); };
        input.setAttribute('aria-describedby', count.id);
        input.addEventListener('input', paint);
        paint();
      }
      return h('div', { class: 'w-oc-field' }, h('label', { for: id }, R[f.row].label), count, lib ? h('div', { class: 'w-oc-inrow' }, input, lib) : input);
    });
    const save = h('button', { class: 'w-oc-save', type: 'button', dataset: { action: 'save' } }, ui.buttons[screen.save] || ui.buttons.save || 'Save');
    const doc = cardDoc(ctx, { current: screen.cardStep,
      body: [h('div', { class: 'w-oc-fields', dataset: { n: String(fields.length) } }, fields), screen.note ? h('p', { class: 'w-oc-note' }, screen.note) : null, h('div', { class: 'w-oc-foot' }, h('div', { class: 'w-oc-band' }, zones.band), save)] });
    // (round 3, Noy: "you don't get to see the card's animation") the line opens large in the centre with the folder
    // under it; a moment later the card rises out of the folder, and the line moves to its small place at the top
    const still = reducedMotion() || ctx.revisit;
    const introText = screen.intro || C.back;
    const scene = h('div', { class: 'w-oc-scene' + (still ? '' : ' w-oc-in') }, still ? null : folder(), doc);
    const intro = still ? null : h('p', { class: 'w-oc-intro', 'aria-hidden': 'true' }, introText);
    layout(ctx, 'case-card', h('div', { class: 'w-oc-head' + (still ? '' : ' w-oc-back-later') }, h('p', { class: 'w-oc-back' }, introText), zones.instruction), intro, scene);
    zones.setHintVisible(false);
    zones.setFeedback({ state: 'hint', text: screen.hint });

    const filled = () => controls.every((c) => c.input.value.trim());
    const fill = () => { save.disabled = !filled(); };
    controls.forEach((c) => c.input.addEventListener(c.f.kind === 'select' ? 'change' : 'input', fill));
    fill();
    const saved = (focus) => { zones.setFeedback({ state: 'neutral', tone: 'correct', text: screen.feedback?.saved }); ctx.unlockNext({ focus }); };
    save.addEventListener('click', () => {
      if (!filled()) { zones.setFeedback({ state: 'notice', text: screen.feedback?.empty }); return; }
      controls.forEach((c) => {
        const v = c.input.value.trim();
        ctx.store.set(c.r.store, v);
        ctx.answer({ trackingId: c.f.trackingId, response: v, result: 'neutral' });
      });
      if (screen.finish) { finish(); return; }
      ctx.complete();
      saved(true);
    });

    // (round 5, 29 Nov 2026) the last step: after Save the stamp lands, the card goes into the folder; then the done
    // panel ("Card 1 is done", the learner's case, what comes next) and, with finish.button, the lesson's file
    const F = screen.finish;
    let timers = [];
    function donePanel(animate) {
      const fold = h('div', { class: 'w-oc-endfolder' + (animate ? ' w-oc-done-in' : ''), 'aria-hidden': 'true' }, h('i', { class: 'f-tab' }), h('i', { class: 'f-back' }), h('i', { class: 'f-front' }), h('b', {}, F.folder));
      const top = [h('h2', { id: 'w-oc-done-h' }, F.title), h('p', { class: 'w-oc-donepain' }, (firstRow && ctx.store.get(firstRow.store)) || C.painFallback), h('p', { class: 'w-oc-doneline' }, F.line)];
      zones.main.querySelector('.w-oc-head')?.remove();
      if (!F.button || !cardFile) {
        const panel = h('section', { class: 'w-oc-donepanel' + (animate ? ' w-oc-done-in' : ''), 'aria-labelledby': 'w-oc-done-h' }, top);
        scene.replaceWith(h('div', { class: 'w-oc-end' }, fold, panel));
        zones.setFeedback({ state: 'hint', text: '' });
        ctx.complete();
        ctx.unlockNext({ focus: animate });
        return;
      }
      const link = h('a', { class: 'w-oc-openfile', target: '_blank', rel: 'noopener', hidden: true }, F.open);
      const btn = h('button', { class: 'w-oc-download', type: 'button', dataset: { action: 'download' } }, icon('file-check', { size: 20 }), h('span', {}, F.button));
      const got = h('p', { class: 'w-oc-got', 'aria-live': 'polite' });
      btn.addEventListener('click', () => {
        link.href = cardFile(ctx); link.hidden = false;
        got.textContent = F.done;
        ctx.flags.set('dl', 1);
        ctx.complete();
        ctx.unlockNext({ focus: false });
      });
      const panel = h('section', { class: 'w-oc-donepanel' + (animate ? ' w-oc-done-in' : ''), 'aria-labelledby': 'w-oc-done-h' },
        top, h('div', { class: 'w-oc-donerow' }, btn, link), got, F.note ? h('p', { class: 'w-oc-donenote' }, F.note) : null);
      scene.replaceWith(h('div', { class: 'w-oc-end' }, fold, panel));
      zones.setFeedback({ state: 'hint', text: '' });
      if (ctx.flags.get('dl')) { got.textContent = F.done; ctx.unlockNext({ focus: false }); }
      else { ctx.need(ui.footer.need.download); if (animate) btn.focus({ preventScroll: true }); }
    }
    function finish() {
      controls.forEach((c) => { c.input.disabled = true; });
      save.hidden = true;
      const stamp = h('span', { class: 'w-oc-stamp', 'aria-hidden': 'true' }, h('small', {}, F.stamp.small), F.stamp.big);
      doc.querySelector('.w-oc-paper').append(stamp);
      if (reducedMotion()) { donePanel(false); return; }
      scene.classList.add('w-oc-filing');
      timers = [setTimeout(() => scene.classList.add('w-oc-filed'), 1300), setTimeout(() => donePanel(true), 2700)];
    }
    if (ctx.revisit && F) donePanel(false);
    else if (ctx.revisit) saved(false);
    else ctx.need(ui.footer.need.card || ui.footer.need.caseCard);
    return { unmount() { timers.forEach(clearTimeout); } };
  },
};
