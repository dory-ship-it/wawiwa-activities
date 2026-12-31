// card: the learner's Opportunity Card (EAI M2 L3). Round 3 (25 Nov 2026, Noy approved the prototype in
// planning/prototypes/round3.html): a real card that comes out of a folder and slides to the centre every time the
// lesson returns to it, so the learner knows they are back at their own card. Refs: a stepper form (DNB), a 3D folder.
//   the tab      "Your Opportunity Card", like a file tab
//   the steps    left pane: the card's steps in the lesson's order (your pain, category and tools, root cause and
//                people, data sensitivity, the opportunity); done ones ticked, the current one lit
//   the paper    right pane: the learner's pain, one short line per step already done, then only the current step's
//                question (the h1) and its fields, and Save
// No ids, no "fills in" labels, no empty fields of later steps on screen (Noy: "messy, too much text").
// Shared parts live in content.card: { title, back, painLabel, painFallback, steps [{ id, label, rows }],
// rows [{ id, label, store }], library { label } }. A screen: variant "build", cardStep (the current step id), intro
// (the line over the card), fill [{ row, kind: text|select, options, placeholder, maxLength, trackingId, library }],
// save, feedback. cardDoc() is also used by tenCards (B3), with no current step: the card as it starts.
import { h, reducedMotion } from '../src/util.js?v=d1a32f82';
import { glyph, icon } from '../src/icons.js?v=d1a32f82';
import { downloadCards } from './cardsPdf.js?v=d1a32f82';
import { layout } from '../src/templates/stage.js?v=d1a32f82';

export function cardDoc(ctx, { current = null, head = null, body = [], filling = [] } = {}) {
  const C = ctx.content.card;
  const R = Object.fromEntries(C.rows.map((r) => [r.id, r]));
  const val = (id) => ctx.store.get(R[id].store);
  const ci = C.steps.findIndex((s) => s.id === current);
  const stepState = (s, i) => (current ? (i < ci ? 'done' : i === ci ? 'now' : 'next') : (i === 0 ? 'done' : 'next'));
  const steps = h('ol', { class: 'm-oc-steps' }, C.steps.map((s, i) => {
    const st = stepState(s, i);
    return h('li', { class: 'm-oc-step', dataset: { state: st }, 'aria-current': st === 'now' ? 'step' : null },
      h('i', { 'aria-hidden': 'true' }, st === 'done' ? glyph('g-check-b', { size: 15 }) : String(i + 1)),
      h('span', {}, s.label));
  }));
  const pain = val('pain') || C.painFallback;
  // the steps already done (not the pain, which has its own box): one short line each
  const doneLines = (current ? C.steps.slice(1, ci) : []).flatMap((s) => s.rows.filter((r) => val(r) && !filling.includes(r))
    .map((r) => h('p', { class: 'm-oc-done', dataset: { row: r } }, h('b', {}, R[r].label + ':'), ' ', h('span', {}, val(r)))));
  const paper = h('div', { class: 'm-oc-paper' },
    // 31 Dec 2026 (student agent: at full length Save left the stage and Next stayed locked): a long pain is set smaller,
    // and from three saved lines on they stand in two columns (the root cause across both); fitLines keeps each to its lines (the whole text is in the file)
    h('div', { class: 'm-oc-pain', dataset: { long: String(pain.length > 100) } }, h('span', {}, C.painLabel), h('p', {}, pain)),
    doneLines.length ? h('div', { class: 'm-oc-dones', dataset: { cols: doneLines.length > 2 ? '2' : '1' } }, doneLines) : null,
    head, body);
  return h('article', { class: 'm-oc', 'aria-label': C.title },
    h('div', { class: 'm-oc-tab' }, h('b', { 'aria-hidden': 'true' }), C.title),
    // round 4 (29 Nov 2026, Noy): always, small, at the foot of the steps: the card is kept through the lesson, and at the
    // end everything is downloaded as one PDF, to hand in with the home practice or to keep (content.card.saveNote)
    h('div', { class: 'm-oc-body' }, h('div', { class: 'm-oc-side' }, steps, C.saveNote ? h('p', { class: 'm-oc-savenote' }, icon('file-check', { size: 15 }), h('span', {}, C.saveNote)) : null), paper));
}

// a saved line longer than its room ends in "…", cut at a word; ordinary answers stay whole
function fitLines(doc, max) {
  doc.querySelectorAll('.m-oc-done').forEach((p) => {
    const v = p.querySelector('span'), full = v.textContent, words = full.split(' ');
    const room = parseFloat(getComputedStyle(p).lineHeight) * max + 2;
    while (p.offsetHeight > room && words.length > 1) { words.pop(); v.textContent = words.join(' ').replace(/[,;:.]$/, '') + '…'; }
    if (v.textContent !== full) p.title = full;
  });
}

// the folder the card slides out of (drawn in CSS)
export const folder = () => h('div', { class: 'm-oc-folder', 'aria-hidden': 'true' },
  h('i', { class: 'f-tab' }), h('i', { class: 'f-back' }), h('i', { class: 'f-p1' }), h('i', { class: 'f-p2' }), h('i', { class: 'f-p3' }), h('i', { class: 'f-front' }));

export const card = {
  scene: () => 'focus',
  mount(ctx) {
    const { screen, ui, zones } = ctx;
    const C = ctx.content.card;
    const R = Object.fromEntries(C.rows.map((r) => [r.id, r]));
    const controls = [];
    const fields = (screen.fill || []).map((f) => {
      const id = 'm-card-' + f.row;
      const input = f.kind === 'select'
        ? h('select', { class: 'm-card-input', id }, h('option', { value: '' }, f.placeholder || ''), f.options.map((o) => h('option', { value: o }, o)))
        : h('input', { class: 'm-card-input', id, type: 'text', maxlength: String(f.maxLength || 140), placeholder: f.placeholder || '', autocomplete: 'off' });
      input.value = ctx.store.get(R[f.row].store) || '';
      // f.by: a line under the field that follows another field on the screen (E4: the tools of the chosen category)
      const by = f.by ? h('p', { class: 'm-oc-by', id: id + '-by', 'aria-live': 'polite' }) : null;
      if (by) input.setAttribute('aria-describedby', by.id);
      controls.push({ r: R[f.row], f, input, by });
      const lib = f.library && C.library ? h('a', { class: 'm-oc-lib', href: ctx.content.links?.library || 'library/', target: '_blank', rel: 'noopener' },
        icon('external-link', { size: 18 }), h('span', {}, C.library.label)) : null;
      return h('div', { class: 'm-oc-field', dataset: { row: f.row, wide: String(!!f.wide) } }, h('label', { for: id }, f.label || R[f.row].label), lib ? h('div', { class: 'm-oc-inrow' }, input, lib) : input, by);
    });
    const save = h('button', { class: 'm-oc-save', type: 'button', dataset: { action: 'save' } }, ui.buttons[screen.save] || 'Save');
    // alignment (Noy, 29 Nov 2026, DECISIONS.md: a screen with a sub-heading uses B's closing layout): the small line
    // ("Now build the card for your own pain") above the big key line, the step's task, over the card; not inside it
    const note = screen.note ? h('p', { class: 'm-oc-note' }, screen.note) : null;
    const doc = cardDoc(ctx, { current: screen.cardStep, filling: controls.map((c) => c.f.row),
      // student review (30 Nov 2026): an optional line under the fields (I2: a yardstick for Effort and Value)
      body: [h('div', { class: 'm-oc-fields', dataset: { n: String(fields.length) } }, fields), note && !screen.finish ? note : null,
        // the last step has no feedback band to show (Save closes the card), so its note stands beside Save
        h('div', { class: 'm-oc-foot' }, h('div', { class: 'm-oc-band' }, screen.finish ? note : null, zones.band), save)] });
    // round 3 (Noy: "you don't get to see the card's animation"): the line opens large in the centre with the folder
    // under it; a moment later the card rises out of the folder, and the line moves to its small place at the top
    const still = reducedMotion() || ctx.revisit;
    const introText = screen.intro || C.back;
    const scene = h('div', { class: 'm-oc-scene' + (still ? '' : ' m-oc-in') }, still ? null : folder(), doc);
    const intro = still ? null : h('p', { class: 'm-oc-intro', 'aria-hidden': 'true' }, introText);
    layout(ctx, 'ocard', h('div', { class: 'm-oc-head' + (still ? '' : ' m-oc-back-later') }, h('p', { class: 'm-oc-back' }, introText), zones.instruction), intro, scene);
    zones.setHintVisible(false);
    fitLines(doc, screen.cardStep === 'data' ? 2 : 1);
    zones.setFeedback({ state: 'hint', text: screen.hint });

    // a field another field makes optional (E4: a process redesign needs no tool); left empty, it is saved as f.none
    const other = (c) => controls.find((x) => x.f.row === c.f.by?.row)?.input.value;
    const optional = (c) => !!c.f.optionalFor?.includes(other(c));
    const lineOf = () => controls.forEach((c) => { if (c.by) c.by.textContent = c.f.by.lines[other(c)] || ''; });
    const filled = () => controls.every((c) => c.input.value.trim() || optional(c));
    const fill = () => { lineOf(); save.disabled = !filled(); };
    controls.forEach((c) => c.input.addEventListener(c.f.kind === 'select' ? 'change' : 'input', fill));
    fill();
    const saved = (focus) => { zones.setFeedback({ state: 'neutral', tone: 'correct', text: screen.feedback.saved }); ctx.unlockNext({ focus }); };
    save.addEventListener('click', () => {
      if (!filled()) { zones.setFeedback({ state: 'notice', text: screen.feedback.empty }); return; }
      const before = ctx.store.get(R.category.store);
      controls.forEach((c) => {
        const v = c.input.value.trim() || c.f.none;
        ctx.store.set(c.r.store, v);
        ctx.answer({ trackingId: c.f.trackingId, response: v, result: 'neutral' });
      });
      if (screen.finish) { finish(); return; }
      ctx.complete();
      saved(true);
      if (screen.feedback.changed && ctx.store.get(R.category.store) !== before) zones.setFeedback({ state: 'neutral', tone: 'correct', text: screen.feedback.changed });
    });

    // round 5 (29 Nov 2026, Noy): the last step (I2). After Save: the stamp lands, the folder comes, the card goes into
    // it; then "Card 1 is done", the learner's pain, what comes next, and "Download my cards (PDF)": one fillable
    // file with card 1 in it (templates/cardsPdf.js). Next opens after the download (the flag "dl" survives a resume);
    // a link opens the same file in a new tab, for an LMS frame that blocks downloads.
    const F = screen.finish;
    let timers = [];
    function donePanel(animate) {
      // Noy, 30 Nov 2026 (round 11): with no finish.button, no download here: card 1 is done and Next opens
      // (the file of ten cards is downloaded on K1, templates/closing.js fileHandoff)
      if (!F.button) {
        const panel = h('section', { class: 'm-oc-donepanel' + (animate ? ' m-oc-done-in' : ''), 'aria-labelledby': 'm-oc-done-h' },
          h('h2', { id: 'm-oc-done-h' }, F.title), h('p', { class: 'm-oc-donepain' }, ctx.store.get(R.pain.store) || C.painFallback),
          h('p', { class: 'm-oc-doneline' }, F.line));
        const fold = h('div', { class: 'm-oc-endfolder' + (animate ? ' m-oc-done-in' : ''), 'aria-hidden': 'true' }, h('i', { class: 'f-tab' }), h('i', { class: 'f-back' }), h('i', { class: 'f-front' }), h('b', {}, F.folder));
        zones.main.querySelector('.m-oc-head')?.remove();
        scene.replaceWith(h('div', { class: 'm-oc-end' }, fold, panel));
        zones.setFeedback({ state: 'hint', text: '' });
        ctx.complete();
        ctx.unlockNext({ focus: animate });
        return;
      }
      const link = h('a', { class: 'm-oc-openfile', target: '_blank', rel: 'noopener', hidden: true }, F.open);
      const btn = h('button', { class: 'm-oc-download', type: 'button', dataset: { action: 'download' } }, icon('file-check', { size: 20 }), h('span', {}, F.button));
      const got = h('p', { class: 'm-oc-got', 'aria-live': 'polite' });
      btn.addEventListener('click', () => {
        link.href = downloadCards(ctx); link.hidden = false;
        got.textContent = F.done;
        ctx.flags.set('dl', 1);
        ctx.complete();
        ctx.unlockNext({ focus: false });
      });
      const panel = h('section', { class: 'm-oc-donepanel' + (animate ? ' m-oc-done-in' : ''), 'aria-labelledby': 'm-oc-done-h' },
        h('h2', { id: 'm-oc-done-h' }, F.title), h('p', { class: 'm-oc-donepain' }, ctx.store.get(R.pain.store) || C.painFallback),
        h('p', { class: 'm-oc-doneline' }, F.line), h('div', { class: 'm-oc-donerow' }, btn, link), got, h('p', { class: 'm-oc-donenote' }, F.note));
      const fold = h('div', { class: 'm-oc-endfolder' + (animate ? ' m-oc-done-in' : ''), 'aria-hidden': 'true' }, h('i', { class: 'f-tab' }), h('i', { class: 'f-back' }), h('i', { class: 'f-front' }), h('b', {}, F.folder));
      zones.main.querySelector('.m-oc-head')?.remove();
      scene.replaceWith(h('div', { class: 'm-oc-end' }, fold, panel));
      zones.setFeedback({ state: 'hint', text: '' });
      if (ctx.flags.get('dl')) { got.textContent = F.done; ctx.unlockNext({ focus: false }); }
      else { ctx.need(ui.footer.need.download); if (animate) btn.focus({ preventScroll: true }); }
    }
    function finish() {
      controls.forEach((c) => { c.input.disabled = true; });
      save.hidden = true;
      const stamp = h('span', { class: 'm-oc-stamp', 'aria-hidden': 'true' }, h('small', {}, F.stamp.small), F.stamp.big);
      doc.querySelector('.m-oc-paper').append(stamp);
      if (reducedMotion()) { donePanel(false); return; }
      scene.classList.add('m-oc-filing');
      timers = [setTimeout(() => scene.classList.add('m-oc-filed'), 1300), setTimeout(() => donePanel(true), 2700)];
    }
    if (ctx.revisit && F) donePanel(false);
    else if (ctx.revisit) saved(false);
    else ctx.need(ui.footer.need.card);
    return { unmount() { timers.forEach(clearTimeout); } };
  },
};
