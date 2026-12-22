// Layout parts shared by the templates, "Hybrid cinematic" look (NL1). One builder per repeated part
// of the frames (planning/design-reference/hybrid-cinematic/screens-intro-ch2.html):
//   sheet        the ivory panel: Stage = right of the photo, Focus = centred on the photo wash. It hugs
//                its content and is vertically centred between the bar and the footer; the band (hint
//                row and feedback strip) goes last in it, the strip flush to its bottom edges
//   glassKicker  the dark glass card's first row: task icon, label, turquoise chip
//   focusHead    a Focus screen's head: small teal label with its icon, then the h1
//   contextLine  the panel's first line (body copy above the heading)
//   answers      the white answer cards with their marker (radio circle, or a rounded square for
//                multi-select), and paint() for their selected / correct / wrong states
//   showMe       the "Show me" outline button with the hand
// Each template builds its own layout inside zones.main from these parts; layout() names it.
import { h, nextId } from '../util.js?v=c6cd176a';
import { glyph } from '../icons.js?v=c6cd176a';

// layout(ctx, name, ...children): set main's layout and fill it
export function layout(ctx, name, ...children) {
  ctx.zones.main.dataset.layout = name;
  ctx.zones.main.append(...children.flat().filter(Boolean));
}

/* ---------- kit 0.3.0: one frame for every screen type (KIT-FIX-PLAN A2, A3; base.css "kit 0.3.0") ---------- */
const flat = (x) => [].concat(x ?? []).flat(Infinity).filter(Boolean);

// head(ctx, { eyebrow, icon, context, action, tools, className }): the shared head, in one order: the eyebrow pill
// (optional, with its icon), the context line (a tag above the h1, never small print), the h1 (zones.instruction), the
// action line under it (optional). tools (a "Show me how" button, a count) go in its right slot; a template that makes
// its tools later appends them to head.querySelector('.w-head-tools'). eyebrowClass 'w-key-label' keeps the key-idea pill.
export function head(ctx, { eyebrow = null, icon = 'learn', eyebrowClass = 'w-eyebrow', context = null, action = null, tools = null, className = '' } = {}) {
  const pill = eyebrow ? h('p', { class: eyebrowClass }, icon ? glyph(icon, { size: 23.04 }) : null, h('span', {}, eyebrow)) : null;
  return h('header', { class: ('w-head w-focus-head ' + className).trim() },
    h('div', { class: 'w-head-text' }, pill, context ? h('p', { class: 'w-context' }, context) : null, ctx.zones.instruction,
      action ? h('p', { class: 'w-head-action' }, action) : null),
    // kit 0.3.25 (Noy, DM M5 L3 B1: "is it only practice, or does it count?"): screen.notScored shows a small mark in the head
    h('div', { class: 'w-head-tools' }, ctx.screen?.notScored ? h('span', { class: 'w-notscored' }, ctx.ui.notScored) : null, flat(tools)));
}

// frame(ctx, name, { kind, head, body, aside, feedback, panel, extra }): the screen in the one frame.
//   kind 'focus' (default): a presentation head on the ground (an eyebrow or key pill and the idea: h1 --wl-h1-focus),
//     the body region under it, 32 px under the head's real bottom (a grid row-gap), centred when it is shorter than the
//     region; aside: a column beside the body.
//   kind 'stage': the same frame for a task that works across the stage (sort, flags, tiles, highlight, gauge): h1
//     --wl-h1-panel, so the work area keeps its room.
//   kind 'panel': one panel (panel 'light' or 'dark') holding the head, the body and the feedback card, centred in the
//     region (h1 --wl-h1-panel); aside: a block beside the panel (a figure, a photo card).
//   head: an element from head(), or its options (an object); body: an element or a list; feedback: an element for the
//     feedback card (focus; default none: the type places zones.band itself), or true in a panel (zones.band at its foot);
//   extra: parts placed on purpose (the Check dock, live regions), appended to main outside the frame.
//   work 'ground' (kit 0.3.4, kind 'stage' only): the task IS the ground, drawn on it with no panel around it (sortDeck,
//     explorer, flags, bpmn label, highlight, gauge, spotCard): the calm 0.2.10 task heading (--wl-h1-stage) and the
//     work area top-anchored right under the head, its feedback card attached to it (base.css "kit 0.3.4"). The DM
//     types' frame (dm.js dmFrame) does not set it: their approved 0.3.1 look stays.
// Returns { main, head, body, panel }.
export function frame(ctx, name, { kind = 'focus', head: hd = {}, body = [], aside = null, feedback = null, panel = 'light', extra = [], work = null } = {}) {
  const main = ctx.zones.main;
  main.dataset.layout = name;
  main.dataset.frame = kind;
  if (work && kind === 'stage') main.dataset.work = work; else delete main.dataset.work;
  // (kit 0.3.1: head false = no head row: the screen's h1 is inside its own panel, which the body region centres)
  const headEl = hd === false ? null : hd instanceof Node ? hd : head(ctx, hd || {});
  if (kind === 'panel' && headEl) headEl.classList.remove('w-focus-head'); // (the focus head's colours are for a head on the ground)
  const parts = flat(body);
  const fb = feedback === true ? ctx.zones.band : feedback;
  if (kind === 'panel') {
    const inner = h('div', { class: 'w-panel-body' }, parts);
    const sheetEl = h('section', { class: 'w-sheet w-frame-panel', dataset: { tone: panel || 'light' } }, headEl, inner, fb || null);
    const bodyEl = h('div', { class: 'w-body' }, aside ? h('div', { class: 'w-body-aside' }, flat(aside)) : null, sheetEl);
    main.append(bodyEl, ...flat(extra));
    return { main, head: headEl, body: bodyEl, panel: sheetEl };
  }
  const bodyEl = aside
    ? h('div', { class: 'w-body', dataset: { aside: 'true' } }, h('div', { class: 'w-body-main' }, parts, fb || null), h('div', { class: 'w-body-aside' }, flat(aside)))
    : h('div', { class: 'w-body' }, parts, fb || null);
  main.append(...flat([headEl, bodyEl]), ...flat(extra));
  return { main, head: headEl, body: bodyEl, panel: null };
}

// kit 0.3.1: placedSide(ctx): this screen's own content follows the photo's place (it moves to the photo's calm side), so
// the ground keeps the placed veil (dark on that side, the photo sharper on the other). Only a layout that really moves
// to the side calls it (the DM closing key line, twoCols, quiz, poll); a centred screen never does, so its photo keeps the
// uniform veil whatever its place says (base.css "PL1").
export const placedSide = (ctx) => { ctx.zones.main.dataset.photoSide = 'true'; };

// ctx.shell({ head, body, aside, panel, kind, feedback, extra, name }) for a lesson's own templates (bound in
// src/engine.js): the shared head, the body region, an optional light or dark panel (panel: 'light' | 'dark'; none = the
// frame on the ground, kind 'stage' for a task (default) or 'focus' for a presentation screen) and the feedback slot
// (feedback: true = the standard feedback card under the body, in the panel or in the region).
// work: 'ground' (kit 0.3.4, kind 'stage'): the task drawn on the ground, as the kit's sort and tiles (see frame()).
export function shell(ctx, { name = null, head: hd = {}, body = [], aside = null, panel = null, kind: k = 'stage', feedback = true, extra = [], work = null } = {}) {
  const kind = panel ? 'panel' : k;
  const fb = feedback === true ? (panel ? true : h('div', { class: 'w-float w-frame-fb' }, ctx.zones.band)) : feedback;
  return frame(ctx, name || ctx.screen.template, { kind, head: hd, body, aside, feedback: fb, panel, extra, work });
}

// sheet('right w-sheet-46', ...children) or sheet('focus', ...): the panel
export const sheet = (kind, ...children) => h('section', { class: 'w-sheet ' + kind.split(' ').map((k) => (k.startsWith('w-') ? k : 'w-sheet-' + k)).join(' ') }, children);

export const glassKicker = (iconName, label, chip) => h('div', { class: 'w-glass-kicker' },
  glyph(iconName, { size: 28.16 }), h('span', { class: 'w-glass-label' }, label), chip ? h('span', { class: 'w-chip-dark' }, chip) : null);

export const focusHead = (eyebrow, iconName, instruction, ...more) => h('div', { class: 'w-focus-head' },
  eyebrow ? h('p', { class: 'w-eyebrow' }, glyph(iconName, { size: 23.04 }), h('span', {}, eyebrow)) : null, instruction, more);

export const contextLine = (text, extra = null) => (text ? h('p', { class: 'w-context' }, extra || text) : null);

// "First sentence. The rest." -> ['First sentence.', 'The rest.']
export const splitFirst = (t) => { const m = /^(.+?[.?!])\s+(\S[\s\S]*)$/.exec(String(t || '')); return m ? [m[1], m[2]] : [String(t || ''), '']; };

export const showMe = (label) => h('button', { class: 'w-showme', type: 'button', dataset: { action: 'showMe' } }, glyph('g-hand', { size: 24.32 }), h('span', {}, label));

// the answer card's marker states. result: 'correct' | 'wrong' | '' (plain; a pressed multi card
// shows its check). The marker carries the state word for screen readers.
export function paintAnswer(btn, result, ui) {
  btn.dataset.result = result;
  const mark = btn.querySelector('.w-opt-mark');
  if (!mark) return;
  if (result === 'correct') mark.replaceChildren(glyph('g-check-b', { size: 17.92, label: ui.feedback.correctPrefix }));
  else if (result === 'wrong') mark.replaceChildren(glyph('g-cross', { size: 16.64, label: ui.feedback.wrongPrefix }));
  // (a pressed multi card shows its check on the navy square; a pressed one-answer card keeps its mark
  // empty, so the CSS draws the filled radio dot: FX4, S20B showed a white check on white)
  else mark.replaceChildren(btn.getAttribute('aria-pressed') === 'true' && btn.closest('.w-ans-multi') ? glyph('g-check-b', { size: 17.92 }) : '');
  // FX7 (the approved frames): the state in words on the card's right, "Your answer" on a wrong pick,
  // "Right answer" on the right one (aria-hidden: the mark's label and the feedback already say it)
  btn.querySelector(':scope > .w-ans-tag')?.remove();
  const tag = result === 'correct' ? ui.marks?.right : result === 'wrong' ? ui.marks?.yours : null;
  if (tag && btn.classList.contains('w-ans')) btn.append(h('span', { class: 'w-ans-tag', 'aria-hidden': 'true' }, tag));
}

// A screen image slot: content image object { src, alt, prompt, temp, position }.
// src null = nothing is drawn (never a grey box); temp images are marked data-temp for the check.
export function picture(image, className) {
  if (!image || !image.src) return null;
  const img = h('img', { class: 'w-photo ' + (className || ''), src: image.src, alt: image.alt || '', dataset: { temp: image.temp ? 'true' : 'false' } });
  if (image.position) img.style.objectPosition = image.position;
  return img;
}

// The explain band (the S08 frames' rules band): a white rounded band, its teal label, then numbered
// items. An item is a string (S08's three rules) or { term, text } (NL3: the term in bold, its
// definition after it; such a band lays its items out in a grid, each wrapping inside its cell);
// chain: true puts an arrow between the items (S11: Baseline, Target, Date). A band of a single
// item without a label (S14, S15: one definition) is the term and its definition on one line.
export function explainBand(b) {
  if (!b.items) {
    return h('p', { class: 'w-rules w-rules-def' }, h('b', { class: 'w-rules-label' }, b.term + ':'), ' ', h('span', {}, b.text));
  }
  const defs = b.items.some((x) => typeof x === 'object');
  const items = b.items.map((x, i) => h('span', { class: 'w-rule' }, h('span', { class: 'w-rule-n', 'aria-hidden': 'true' }, String(i + 1)),
    typeof x === 'object' ? h('span', { class: 'w-rule-body' }, h('b', {}, x.term + ':'), ' ', x.text) : x));
  const row = [];
  items.forEach((el, i) => row.push(i && b.chain ? glyph('g-arrow', { size: 19.2, className: 'w-rule-arrow' }) : null, el));
  const list = defs ? h('div', { class: 'w-rules-items', dataset: { n: String(items.length), chain: b.chain ? 'true' : null } }, row) : row;
  return h('div', { class: 'w-rules' + (defs ? ' w-rules-grid' : '') }, h('b', { class: 'w-rules-label' }, b.label), list);
}

// Small label line (the panel's lead-in on screens styled by analogy)
export const ruleLabel = (text, className = '') => h('p', { class: ('w-label ' + className).trim() }, h('span', {}, text));

// Privacy line (the frames' lock + text) with an id inputs point aria-describedby at; a part of kind
// "note" (NL3 S17B) is the same line without the lock
// kit 0.3.1 (KIT-FIX-PLAN A7): no lone lock icon: the line's words say it (a lock beside Save read as a locked control)
export function privacyLine(part) {
  const id = nextId('w-privacy');
  return { id, el: h('p', { class: 'w-privacy', id, dataset: { kind: part.kind || 'privacy' } }, h('span', {}, part.text)) };
}

// Progress dots (S04 cards, S08 rounds, S21 items): done = teal fill, current = teal ring, to come =
// outline. One role img with a text label ("Card 2 of 5"); set(current, doneCount).
export function progressDots(n, labelOf) {
  const dots = Array.from({ length: n }, () => h('span', { class: 'w-dot-s' }));
  const el = h('div', { class: 'w-dots', role: 'img' }, dots);
  const set = (current, done) => {
    dots.forEach((d, i) => { d.dataset.state = i < done ? 'done' : i === current ? 'current' : ''; });
    el.setAttribute('aria-label', labelOf(Math.min(current, n - 1) + 1, n));
  };
  set(0, 0);
  return { el, set };
}

// FX1 B3: a presentation screen builds up on entry, once (not on a revisit): each element comes in
// `step` ms after the one before it (150 to 250), from `start`; a line ("line") draws from the left; a
// "pulse" element gets one soft ring. None with reduced motion (frame.css). Returns the time after the last.
export function buildUp(items, { start = 0, step = 200 } = {}) {
  let t = start;
  items.filter(Boolean).forEach((it) => {
    const [el, kind] = Array.isArray(it) ? it : [it, 'in'];
    if (!el) return;
    el.classList.add(kind === 'line' ? 'w-build-line' : kind === 'pulse' ? 'w-pulse-once' : 'w-build');
    el.style.setProperty('--b-delay', t + 'ms');
    t += kind === 'line' ? 300 : step;
  });
  return t;
}

// Arrow keys move focus inside an option group (Tab still reaches every option): Left/Up back,
// Right/Down on.
// cols > 1: a grid, Up/Down move by a row.
export function arrowNav(container, { selector = '.w-opt', cols = 1 } = {}) {
  container.addEventListener('keydown', (e) => {
    const step = { ArrowLeft: -1, ArrowUp: -cols, ArrowRight: 1, ArrowDown: cols }[e.key];
    if (!step) return;
    const items = [...container.querySelectorAll(selector)].filter((el) => !el.closest('[inert]'));
    const i = items.indexOf(document.activeElement);
    if (i < 0) return;
    const j = i + step;
    if (j < 0 || j >= items.length) return;
    e.preventDefault();
    items[j].focus();
  });
}
