// BPMN template (NL2, frames S05a and S05b): the HR process as a BPMN diagram on a white figure card,
// drawn from content.diagrams (lanes, nodes, edges), on the Focus wash. Variants:
//   key    (S05a)  the K1 head (pill, h1, one line); the diagram with numbered navy markers, which
//                  appear one by one (none with reduced motion); the key on the right. Presentation
//                  screen: not tracked, Next never locked.
//   label  (S05b)  the task head (instruction, Show me); the same diagram with dashed "Drop here"
//                  targets; the labels (smaller sort-deck cards) in a tray on the right, dragged onto
//                  the targets (src/drag.js: pointer, click, keyboard 1 to 3 + Enter). A right drop: the
//                  target turns solid teal and shows the label with a check, the label leaves the tray;
//                  a wrong drop: the label returns, still picked up, with its wrong line in the
//                  off-panel strip under the tray. Ghost hand (first use): it grabs the first label
//                  and stops before the diagram; Show me replays it.
// Geometry in diagram units (the frames' 0.1cqw: 600 x 254 units = 768 x 325.12 stage px): lane rows
// 74 high from 16, node columns 97.5 apart from 145, step boxes 84 x 42, events r 14, gateway 22.
// Tracking (label): one matching interaction, by each label's one-character code (SCORM 1.2 matching:
// "s.a,g.b,e.c"): kit 0.2.0 the FINAL places (two checks); mode "instant" each label's FIRST target.
import { h, fmt, reducedMotion } from '../util.js?v=08689160';
import { glyph } from '../icons.js?v=08689160';
import { frame } from './stage.js?v=08689160';
import { dragDrop } from '../drag.js?v=08689160';
import { checkButton } from './decision.js?v=08689160'; // (kit 0.2.0: Check is back, the two-check flow)

const U = 1.28; // stage px per diagram unit
const G = { W: 600, H: 254, PAD: 16, LANE: 74, HEAD: 96, X0: 145, PITCH: 97.5, STEP_W: 84, STEP_H: 42, R: 14, GATE: 22 };
const px = (u) => u * U + 'px';
const SVG = 'http://www.w3.org/2000/svg';

// the diagram card: { el, box } (box = the positioned layer for markers and targets)
export function diagram(dg) {
  const laneY = Object.fromEntries(dg.lanes.map((l, i) => [l.id, G.PAD + i * G.LANE + G.LANE / 2]));
  const pos = Object.fromEntries(dg.nodes.map((n) => [n.id, { x: G.X0 + n.col * G.PITCH, y: laneY[n.lane], n }]));
  const half = (n) => (n.kind === 'step' ? [G.STEP_W / 2, G.STEP_H / 2] : n.kind === 'gateway' ? [G.GATE, G.GATE] : [G.R, G.R + (n.kind === 'end' ? 2 : 0)]);
  // flows: h = straight across, vh = down or up first then across, hv = across first then up or down
  // (to the target's edge, or to the y of the node named by joinAt, where it meets another flow)
  const path = (e) => {
    const a = pos[e.from], b = pos[e.to], [ahw, ahh] = half(a.n), [bhw, bhh] = half(b.n);
    if (e.route === 'vh') return `M${a.x} ${a.y + (b.y > a.y ? ahh : -ahh)}V${b.y}H${b.x - bhw}`;
    if (e.route === 'hv') {
      const end = e.joinAt ? pos[e.joinAt].y : b.y + (b.y > a.y ? -bhh : bhh);
      return `M${a.x + ahw} ${a.y}H${b.x}V${end}`;
    }
    return `M${a.x + ahw} ${a.y}H${b.x - bhw}`;
  };
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('class', 'w-bpmn-svg');
  svg.setAttribute('viewBox', `0 0 ${G.W} ${G.H}`);
  svg.setAttribute('aria-hidden', 'true');
  const shapes = dg.nodes.map((n) => {
    const { x, y } = pos[n.id];
    if (n.kind === 'start' || n.kind === 'end') return `<circle cx="${x}" cy="${y}" r="${G.R}" class="w-bpmn-shape" stroke-width="${n.kind === 'end' ? 6 : 2.4}"/>`;
    if (n.kind === 'gateway') return `<path d="M${x} ${y - G.GATE}l${G.GATE} ${G.GATE}-${G.GATE} ${G.GATE}-${G.GATE}-${G.GATE}z" class="w-bpmn-shape" stroke-width="2.4"/>`;
    return '';
  }).join('');
  svg.innerHTML = '<defs><marker id="w-bpmn-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" class="w-bpmn-head"/></marker></defs>'
    + `<g class="w-bpmn-flows">${dg.edges.map((e) => `<path d="${path(e)}" marker-end="url(#w-bpmn-ah)"/>`).join('')}</g>${shapes}`;

  const at = (el, x, y, w = null) => { Object.assign(el.style, { left: px(x), top: px(y) }); if (w !== null) el.style.width = px(w); return el; };
  const lanes = dg.lanes.map((l, i) => at(h('div', { class: 'w-bpmn-lane', dataset: { tint: l.tint ? 'true' : 'false' } }, h('span', { class: 'w-bpmn-lane-label' }, l.label)), G.PAD, G.PAD + i * G.LANE, G.W - 2 * G.PAD));
  const rule = at(h('i', { class: 'w-bpmn-rule' }), G.HEAD, G.PAD);
  rule.style.height = px(dg.lanes.length * G.LANE);
  const labels = dg.nodes.flatMap((n) => {
    const { x, y } = pos[n.id];
    if (n.kind === 'step') return [at(h('div', { class: 'w-bpmn-step' }, n.label), x - G.STEP_W / 2, y - G.STEP_H / 2, G.STEP_W)];
    // labels beside the nodes, never on a flow: the start's right of its circle, the end's above it,
    // the gateway's under its right half
    if (n.kind === 'start') return [at(h('span', { class: 'w-bpmn-label' }, n.label), x + G.R + 4, y - 7.5, 90)];
    if (n.kind === 'end') return [at(h('span', { class: 'w-bpmn-label w-bpmn-label-c' }, n.label), x - 45, y - 32, 90)];
    return [at(h('span', { class: 'w-bpmn-label' }, n.label), x + 8, y + G.GATE, 90)];
  });
  const branches = dg.edges.filter((e) => e.label).map((e) => at(h('span', { class: 'w-bpmn-branch' }, e.label), pos[e.from].x + e.labelAt[0], pos[e.from].y + e.labelAt[1]));
  // kit 0.3.3: the lane rows and the role rule are the drawing's ground, one layer under everything drawn on it (a
  // marker or a placed label may sit across a lane's line, as a pin on a chart does)
  const ground = h('div', { class: 'w-bpmn-lanes' }, lanes, rule);
  const box = h('div', { class: 'w-bpmn', role: 'img', 'aria-label': dg.alt }, ground, svg, labels, branches);
  return { el: box, box };
}

export const bpmn = {
  mount(ctx) {
    return (ctx.screen.variant === 'label' ? labelTask : keyIdea)(ctx) || { unmount() {} };
  },
};

/* ---------- key (S05a) ---------- */
function keyIdea(ctx) {
  const { screen, content, zones } = ctx;
  const d = diagram(content.diagrams[screen.diagram]);
  const markers = screen.key.map((k, i) => {
    const m = h('span', { class: 'w-bpmn-marker', 'aria-hidden': 'true' }, String(k.n));
    Object.assign(m.style, { left: px(k.marker[0]), top: px(k.marker[1]), animationDelay: 300 + i * 450 + 'ms' });
    d.box.append(m);
    return m;
  });
  const keyList = h('ol', { class: 'w-bpmn-key' }, screen.key.map((k) => {
    const c = k.text.indexOf(': ');
    return h('li', {}, h('span', { class: 'w-bpmn-key-n', 'aria-hidden': 'true' }, String(k.n)),
      h('p', {}, h('b', {}, k.text.slice(0, c + 1)), ' ' + k.text.slice(c + 2)));
  }));
  frame(ctx, 'bpmn-key', { // kit 0.3.0: the one frame (stage.js frame)
    head: { eyebrow: screen.label, eyebrowClass: 'w-key-label', icon: 'learn', action: screen.text || null },
    body: h('div', { class: 'w-board w-board-key' }, d.el, keyList),
  });
  // kit 0.3.3: a marker never covers the diagram's words (EAI M1 L4 S05a: "2" sat on the branch label "Yes"); once the
  // fonts are in, a marker over a step, a node's label or a branch label moves up just clear of it (below it if there is
  // no room above). Layout boxes (offset*), so the markers' entrance animation does not count.
  const words = () => [...d.box.querySelectorAll('.w-bpmn-step, .w-bpmn-label, .w-bpmn-branch')];
  const hit = (a, b) => a.offsetLeft < b.offsetLeft + b.offsetWidth && b.offsetLeft < a.offsetLeft + a.offsetWidth
    && a.offsetTop < b.offsetTop + b.offsetHeight && b.offsetTop < a.offsetTop + a.offsetHeight;
  const clearWords = () => markers.forEach((m) => {
    for (const w of words()) {
      if (!hit(m, w)) continue;
      const up = w.offsetTop - m.offsetHeight - 4;
      m.style.top = (up >= 0 ? up : w.offsetTop + w.offsetHeight + 4) + 'px';
    }
  });
  document.fonts.ready.then(() => { if (d.box.isConnected) clearWords(); });
}

/* ---------- label (S05b) ---------- */
// FX1 E3: the diagram drawn bigger (the board's free space, the same proportions: a zoom of the whole
// card), the targets in a turquoise dashed outline with "Drop here", pulsing gently while a label is
// picked up or dragged (none with reduced motion).
// Two checks (kit 0.2.0, Noy 29 Nov 2026: the default; scored or not): a drop places the label as it is (plain, no
// mark, nothing judged); a placed label goes back to the tray on a click, and a label dropped on a taken place
// sends the one there back to the tray. Check (at the bottom, centred, between Previous and Next; kit 0.2.3) stays locked until the tray is
// empty. The first Check: the right labels stay (solid teal, locked), the wrong ones go back to the tray, without
// saying where they belong (kit 0.2.3, Noy 30 Nov 2026: before, they turned red where they were); Check locks until
// they are placed again. The second Check: every label goes to its
// right place (a label moved by the lesson is dashed), and the feedback card says why. All right at the first
// Check: done. Tracking: one matching interaction, the FINAL places ("s.a,g.b,e.c"), no retry.
// screen.mode "instant" (0.1.0): every drop judged at once, a label wrong twice moved to its right place;
// tracking each label's FIRST target, one retry with the final places.
function labelTask(ctx) {
  const { screen, ui, content, zones } = ctx;
  const instant = screen.mode === 'instant';
  const trackingId = screen.tracking[0].id;
  // the task's own description of the diagram (NL3): rows and places, no shape names (they are the answers)
  const dg = content.diagrams[screen.diagram];
  const d = diagram({ ...dg, alt: screen.diagramAlt || dg.alt });
  // kit 0.2.2: a placed label is a button on the diagram (below), so the diagram is a named group, not an image
  // (an image's children are hidden from screen readers)
  if (!instant) d.box.setAttribute('role', 'group');
  const first = {}, at = {};
  let checks = 0, lastDrop = 0;

  const targets = screen.targets.map((t) => {
    const el = h('div', { class: 'w-target', dataset: { target: t.id } });
    Object.assign(el.style, { left: px(t.rect[0]), top: px(t.rect[1]), width: px(t.rect[2]), height: px(t.rect[3]) });
    const chip = h('span', { class: 'w-target-chip', 'aria-hidden': 'true' }, screen.dropLabel);
    Object.assign(chip.style, { left: px(t.chip[0]), top: px(t.chip[1]) });
    d.box.append(el, chip);
    return { id: t.id, el, chip, name: t.name };
  });
  const live = h('span', { class: 'w-sr-only', 'aria-live': 'polite' });
  const helpId = 'w-label-help', placedHelpId = 'w-label-placed-help';
  const cards = screen.labels.map((l) => h('button', { class: 'w-label-card', type: 'button', 'aria-pressed': 'false', 'aria-describedby': helpId, dataset: { label: l.id } },
    glyph('g-grip', { size: 12.8, className: 'w-grip' }), h('span', {}, l.text)));
  const tray = h('div', { class: 'w-label-tray', role: 'group', 'aria-labelledby': 'w-instruction' }, cards);
  const byCard = new Map(cards.map((c, i) => [c, screen.labels[i]]));
  const dd = dragDrop({ ui, live, targets, nameOf: (c) => byCard.get(c).text, onDrop: (c, tid) => (instant ? dropOn(c, tid) : drop2(c, tid)), picked: ui.drag.pickedPlace });
  cards.forEach((c) => dd.add(c));

  // the ghost hand: it grabs the first label in the tray and really drags it toward its nearest place
  // on the diagram, stopping before it gets there (it drops nothing and points at no answer)
  const g = !ctx.revisit ? ctx.ghost({ type: screen.ghost?.type || 'label',
    steps: () => {
      const c = tray.querySelector('.w-label-card:not([hidden])');
      const free = targets.filter((t) => !t.el.inert);
      if (!c || !free.length) return [];
      const r = c.getBoundingClientRect();
      const grab = { x: r.left + 0.8 * r.width, y: r.top + 0.39 * r.height };
      // toward the diagram's lower part, stopping at 30% of the way (at the diagram's right edge, on no
      // place; QA1: aimed at the centre, the label stopped over the end event "Answer received")
      const b = d.el.getBoundingClientRect();
      const aim = { x: b.left + b.width * 0.62, y: b.bottom };
      return [{ point: () => grab, carry: c, hold: 120 }, { point: () => ({ x: grab.x + (aim.x - grab.x) * 0.3, y: grab.y + (aim.y - grab.y) * 0.3 }), hold: 800 }];
    } }) : null;
  const check = !instant && !ctx.revisit ? checkButton(ui, ui.buttons.check, () => doCheck(), ui.checkWhy.place) : null;

  const checkRow = check ? h('div', { class: 'w-check-dock' }, check) : null;
  frame(ctx, 'bpmn-label', { kind: 'stage', work: 'ground', // kit 0.3.0: the one frame (stage.js frame)
    head: { context: screen.context || null, tools: g ? g.button : null },
    body: h('div', { class: 'w-board w-board-label', dataset: { interaction: '' } },
      h('div', { class: 'w-bpmn-zoom' }, d.el), tray, h('span', { class: 'w-sr-only', id: helpId }, fmt(ui.drag.helpPlaces, { n: targets.length })),
      h('span', { class: 'w-sr-only', id: placedHelpId }, ui.drag.placedHelp || ''), live,
      h('div', { class: 'w-float w-float-tray' }, zones.band)),
    extra: [checkRow],
  });
  zones.setFeedback({ state: 'hint', text: screen.hint });
  const misses = {};
  let over = false;

  // state: 'pending' (placed, not judged: plain; two checks), 'right' (solid teal with a check), 'shown' (moved
  // there by the lesson: dashed), 'wrong' (red with a cross: two checks, it stays until moved; instant, for a
  // moment before the label goes back to the tray). Only right and shown places are locked (inert).
  function place(l, t, state) {
    t.el.dataset.placed = state;
    t.el.inert = state === 'right' || state === 'shown' || instant;
    t.chip.className = 'w-target-placed';
    t.chip.dataset.state = state;
    t.chip.replaceChildren(h('span', { class: 'w-placed-disc w-placed-disc-s' }, state === 'pending' ? glyph('g-grip', { size: 11 }) : glyph(state === 'wrong' ? 'g-cross' : 'g-check-b', { size: 12.8 })), l.text);
    t.chip.removeAttribute('aria-hidden');
    t.el.setAttribute('aria-label', t.name + ': ' + l.text + (state === 'wrong' ? ' ' + ui.feedback.wrongPrefix : ''));
    movable(t, !t.el.inert);
    cards[screen.labels.indexOf(l)].hidden = true;
    at[l.id] = t.id;
  }
  // kit 0.2.2 (WCAG 2.1.1, ALIGN-REPORT-A finding 1): a placed label that can still move (placed, or red after the
  // first Check) is a button on the diagram: Enter or Space (or a click) takes it back to the tray, where the keys
  // place it again. Before, once the tray was empty, a red label could be moved with the mouse only.
  function movable(t, on) {
    if (on && !instant) {
      t.el.tabIndex = 0;
      t.el.setAttribute('role', 'button');
      t.el.setAttribute('aria-describedby', placedHelpId);
    } else {
      t.el.removeAttribute('tabindex');
      t.el.removeAttribute('role');
      t.el.removeAttribute('aria-describedby');
    }
  }
  function unplace(l) {
    const t = targets.find((x) => x.id === at[l.id]);
    delete t.el.dataset.placed;
    t.el.inert = false;
    t.el.removeAttribute('aria-label');
    movable(t, false);
    t.chip.className = 'w-target-chip';
    delete t.chip.dataset.state;
    t.chip.setAttribute('aria-hidden', 'true');
    t.chip.replaceChildren(screen.dropLabel);
    cards[screen.labels.indexOf(l)].hidden = false;
    delete at[l.id];
  }
  const inTray = () => cards.filter((c) => !c.hidden);
  const labelAt = (tid) => screen.labels.find((x) => at[x.id] === tid);

  /* ---- two checks (the default) ---- */
  // a click on a placed (not locked) label sends it back to the tray, to place again
  targets.forEach((t) => t.el.addEventListener('click', () => {
    if (instant || over || dd.picked() || performance.now() - lastDrop < 120) return;
    const l = labelAt(t.id);
    if (!l || t.el.inert) return;
    unplace(l);
    sync();
    cards[screen.labels.indexOf(l)].focus({ preventScroll: true });
    dd.say(fmt(ui.drag.takenBack || '', { item: l.text }));
  }));
  // (kit 0.2.2) the keyboard: Enter or Space on a placed label is its click
  targets.forEach((t) => t.el.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && t.el.getAttribute('role') === 'button') { e.preventDefault(); t.el.click(); }
  }));
  function sync() {
    if (!check) return;
    check.disabled = over || inTray().length > 0;
    ctx.need(inTray().length ? fmt(inTray().length === 1 ? ui.footer.needCards1 : ui.footer.needCards, { n: inTray().length }) : '');
  }
  function drop2(c, tid) {
    if (over) return 'returned';
    lastDrop = performance.now();
    const l = byCard.get(c);
    const t = targets.find((x) => x.id === tid);
    const there = labelAt(tid);
    if (there && there !== l) unplace(there); // the label that was there goes back to the tray
    place(l, t, 'pending');
    sync();
    const next = inTray()[0];
    if (next) next.focus({ preventScroll: true }); else check?.focus({ preventScroll: true });
    return 'placed';
  }
  function doCheck() {
    if (over || inTray().length) return;
    checks += 1;
    const wrong = screen.labels.filter((x) => at[x.id] !== x.target);
    screen.labels.filter((x) => !wrong.includes(x)).forEach((x) => place(x, targets.find((t) => t.id === x.target), 'right'));
    if (wrong.length && checks < 2) {
      // (kit 0.2.3) the wrong labels go back to the tray; nothing says where they belong. Focus on the first one
      // (the feedback strip, a live region, says what to do)
      wrong.forEach((x) => unplace(x));
      zones.setFeedback({ state: 'wrong', verdict: ui.feedback.tryAgain, text: ui.feedback.wrongBack });
      ctx.secondTry?.();
      sync();
      inTray()[0]?.focus({ preventScroll: true });
      return;
    }
    const response = screen.labels.map((x) => `${x.code}.${at[x.id]}`).join(',');
    over = true;
    // every label to its right place (the places are free now: the wrong ones leave theirs first)
    wrong.forEach((x) => unplace(x));
    wrong.forEach((x) => place(x, targets.find((t) => t.id === x.target), 'shown'));
    if (checkRow) checkRow.hidden = true;
    if (!ctx.revisit) ctx.answer({ trackingId, response, result: wrong.length ? 'wrong' : 'correct' });
    zones.setFeedback(!wrong.length ? { state: 'correct', verdict: '', text: ui.feedback.allPlaced }
      : { state: 'neutral', verdict: ui.feedback.revealedPlaces, text: wrong[0].feedback.correct }); // (the first moved label's why; every moved place is dashed)
    ctx.complete();
    ctx.unlockNext({ focus: true });
  }

  /* ---- instant (0.1.0) ---- */
  function dropOn(c, tid) {
    if (over) return 'returned';
    const l = byCard.get(c);
    if (!(l.id in first)) first[l.id] = tid;
    const t = targets.find((x) => x.id === tid);
    if (tid === l.target) {
      place(l, t, 'right');
      zones.setFeedback({ state: 'correct', verdict: '', text: l.feedback.correct }); // (its line starts "Right:")
    } else if ((misses[l.id] = (misses[l.id] || 0) + 1) >= 2) {
      // (a label still flashing red on that place goes back to the tray first)
      const occ = screen.labels.find((x) => x !== l && at[x.id] === l.target);
      if (occ) unplace(occ);
      place(l, targets.find((x) => x.id === l.target), 'shown');
      zones.setFeedback({ state: 'neutral', verdict: ui.feedback.revealedPlaces, text: l.feedback.correct });
    } else {
      place(l, t, 'wrong');
      zones.setFeedback({ state: 'wrong', verdict: ui.feedback.oneMoreTry || ui.feedback.tryAgain, text: l.feedback.wrong });
      setTimeout(() => { if (at[l.id] === tid && t.chip.dataset.state === 'wrong') unplace(l); }, reducedMotion() ? 0 : 750);
      return 'placed';
    }
    const next = inTray()[0];
    if (next) next.focus({ preventScroll: true });
    if (screen.labels.every((x) => at[x.id] === x.target)) finish(true);
    return 'placed';
  }
  function finish(focus) {
    over = true;
    const clean = screen.labels.every((x) => first[x.id] === x.target);
    const response = (pick) => screen.labels.map((x) => `${x.code}.${pick[x.id]}`).join(',');
    ctx.answer({ trackingId, response: response(first), result: clean ? 'correct' : 'wrong' });
    if (!clean) ctx.answer({ trackingId, response: response(at), result: 'correct' });
    zones.setFeedback(clean ? { state: 'correct', verdict: '', text: ui.feedback.allPlaced } : { state: 'neutral', verdict: ui.feedback.allPlacedNow, text: '' });
    ctx.complete();
    ctx.unlockNext({ focus });
  }

  sync();
  if (ctx.revisit) {
    over = true;
    // kit 0.3.33: a label the learner had wrong is dashed, with its why, as after the last Check
    const a = ctx.firstAnswer?.(trackingId);
    const sent = a?.result === 'wrong' ? Object.fromEntries(String(a.response || '').split(',').map((x) => x.split('.'))) : {};
    const missed = screen.labels.filter((l) => sent[l.code] && sent[l.code] !== String(l.target));
    screen.labels.forEach((l) => place(l, targets.find((t) => t.id === l.target), missed.includes(l) ? 'shown' : 'right'));
    zones.setFeedback(missed.length ? { state: 'neutral', verdict: ui.feedback.revealedPlaces, text: missed[0].feedback.correct } : { state: 'correct', verdict: '', text: ui.feedback.allPlaced });
    ctx.unlockNext({ focus: false });
  }
}
