// Decision template (PRD sections 5 and 6), "Hybrid cinematic" look (NL1). Variants and their layouts:
//   single     (S01)  Stage: the character's quote on dark glass over the chapter photo (bottom left),
//                     the panel right: context line, the instruction as heading, three answer cards
//                     (radio marker), the feedback strip flush to the panel's foot. Click = answer; wrong
//                     = retry; Next unlocks only after the right one. Ghost hand: below the panel.
//                     NL3 S14 and S15 (a situation instead of a character; scene "stage"), by analogy:
//                     the case card on the photo, top left (a white figure card: the explain band, the
//                     eyebrow, the situation line, S14's handoff visual), the panel right (50%): the
//                     heading, the answers (four in 2 x 2), the hint, the strip.
//   multi      (S03)  Focus: context line, heading, four answer cards 2 x 2 (rounded-square marker),
//                     the hint and Check under them (Check locked until two are picked), the strip.
//                     One strip per attempt: "One of two." (neutral) or "Not quite." with the first
//                     wrong card's line; both right = the closing line. Ghost hand: the left gutter.
//   NL2 (the Chapter 2 frames), each in a Focus panel:
//   pair       (S06)  one situation at a time in a raised figure card, the solved one as a small done card
//                     on the left; "Next situation" in the strip after a right answer.
//   rounds     (S08)  the rules band on top; left the round, the map line in a figure card, the hint;
//                     right the three rules; "Next round" in the strip after a right answer.
//   fill       (S10)  situation line, the field rows (a pre-filled row, the active row whose slot
//                     takes the chosen line), 2 x 2 answer cards.
//   metric     (S11)  NL3: the explain band on top (three parts of a metric), the heading with the
//                     field chip, four answers, then "Checkable later?" with three slots.
//   NL4 (storyboard v3, Chapters 5-6):
//   S18 is a single on Stage (the case card on the chapter photo, as S14 and S15); the case title moved
//   to S18B (the input template).
//   selfcheck  (S20)  neutral: the context line, the heading with "Reopen workbook", the three questions as
//                     a checklist figure (each row's mark ticks on Yes, stays open on Not yet) with Yes /
//                     Not yet toggles; after all three, a fix line when any is Not yet; Next.
//   risk       (S20B) neutral, read then pick (S17's definitions): five answer cards, each its name and
//                     one-line definition; any one; the fix in the strip, the note line, "Reopen workbook".
//   FX2 D (fewer drags):
//   cases      (S17)  one case at a time ("Case 1 of 5"), the five mistakes as answer cards (S20B's look),
//                     two attempts per case, then the reveal; "Next case"; one matching interaction.
//   fields     (S18A) the workbook rows (S19 preview look), a select of the cards in each; Check after all,
//                     two attempts, then the reveal; one matching interaction.
//   close      (S22)  Stage: the bridge line on the case card over the chapter photo; the panel right, two
//                     steps: three takeaway cards (any one), then the homework line with Open homework
//                     (new tab), Download my lesson record and Finish lesson.
// State is never colour alone: a check or cross mark with a label, the verdict word in the strip.
import { h, fmt, resolveLink } from '../util.js?v=d45328e2';
import { glyph, icon } from '../icons.js?v=d45328e2';
import { attachTip } from '../tooltip.js?v=d45328e2';
import { letter } from '../tracking/index.js?v=d45328e2';
import { layout, sheet, contextLine, ruleLabel, arrowNav, privacyLine, paintAnswer, explainBand, buildUp, picture, progressDots } from './stage.js?v=d45328e2';
import { targetSteps } from '../ghost.js?v=d45328e2';

const isStage = (screen) => screen.variant === 'single' && screen.stage?.top?.kind === 'character';
const isCase = (screen) => screen.variant === 'single' && screen.scene === 'stage' && !isStage(screen);
const PANEL_VARIANTS = new Set(['figure', 'table', 'scene']); // kit 0.3.1: the one standard panel with a part beside it

export const decision = {
  // S01 (a character speaks), NL3's S14, S15 and NL4's S18 (a situation on a case card) and S22 (the
  // bridge line on the case card) are Stage screens; every other decision screen is Focus
  scene: (screen) => (isStage(screen) || screen.scene === 'stage' || PANEL_VARIANTS.has(screen.variant) ? 'stage' : 'focus'),
  // kit 0.3.1: the figure, table and scene panels sit on the chapter photo, blurred and dark, unless the screen names its ground
  ground: (screen) => (PANEL_VARIANTS.has(screen.variant) ? { kind: 'darkblur' } : null),
  mount(ctx) {
    const variant = ctx.screen.variant;
    const run = { single, multi, pair, rounds, fill, metric, selfcheck, risk, cases, fields, close, figure: figureVariant, table: tableVariant, scene: sceneVariant }[variant];
    if (!run) throw new Error('decision: unknown variant ' + variant);
    return run(ctx) || { unmount() {} };
  },
};

/* ---------- answer cards ---------- */
// kind: 'radio' (one answer: a round marker) or 'check' (select several: a rounded-square marker,
// aria-pressed). list: the options (default screen.options); cols: 1 (stacked), 2 (2 x 2) or 3 (a
// row); interaction: false when the group sits inside a larger interaction area.
function options(ctx, kind, { list = ctx.screen.options, cols = 1, labelledby = 'w-instruction', interaction = true } = {}) {
  const { content } = ctx;
  const group = h('div', { class: `w-options w-ans-list w-ans-cols-${cols}` + (kind === 'check' ? ' w-ans-multi' : ''), role: 'group', 'aria-labelledby': labelledby, dataset: interaction ? { interaction: '' } : {} });
  // (FX8: the icon tiles belong to the boards' S17 and S20B, the five mistakes; elsewhere the radio stays)
  const withIcons = ['cases', 'risk'].includes(ctx.screen.variant);
  const btns = list.map((o, i) => {
    // FX8: an option with an icon (content o.icon: S17's and S20B's five mistakes, S22's takeaways) shows it
    // in a tile in front of its name, where the marker sits; the marker comes back once the answer is marked
    const btn = h('button', { class: 'w-opt w-ans', type: 'button', dataset: { id: o.id, letter: letter(i), ...(withIcons && o.icon ? { icon: o.icon } : {}) }, 'aria-pressed': kind === 'check' ? 'false' : null },
      h('span', { class: 'w-opt-mark w-ans-mark' }), withIcons && o.icon ? h('span', { class: 'w-ans-icon', 'aria-hidden': 'true' }, icon(o.icon, { size: 23.04 })) : null,
      h('span', { class: 'w-opt-label' }, labelWithTerm(o, content.tooltips),
        o.sub ? h('span', { class: 'w-opt-sub' }, o.sub) : null)); // NL4 S20B: the one-line definition under the name
    group.append(btn);
    // a term inside a button: no nested focusable; the definition goes on the button itself
    // (aria-describedby plus the tip on hover or focus); the term keeps its dotted underline
    if (o.term && content.tooltips[o.term]) attachTip(btn, content.tooltips[o.term]);
    return btn;
  });
  arrowNav(group); // keys as before NL1: Left / Up back, Right / Down on, whatever the visual grid
  return { group, btns };
}

function labelWithTerm(o, tooltips) {
  if (!o.term || !tooltips[o.term]) return o.label;
  const i = o.label.toLowerCase().indexOf(o.term.toLowerCase());
  if (i < 0) return o.label;
  return [o.label.slice(0, i), h('span', { class: 'w-term-static' }, o.label.slice(i, i + o.term.length)), o.label.slice(i + o.term.length)];
}

const paint = (btn, result, ui) => paintAnswer(btn, result, ui);
const lock = (btns) => btns.forEach((b) => b.setAttribute('aria-disabled', 'true'));

// kit 0.3.33 (EAI M4 L3 and DM M6 L2, 27 Dec 2026: "Correct." stood on a question the learner had missed): coming back, a
// question shows the learner's own first answer. The letters or pairs they sent, or [] when it was right or never sent
const sentWrong = (ctx, trackingId) => {
  const a = ctx.firstAnswer?.(trackingId);
  return a && a.result === 'wrong' ? String(a.response || '').split(',').filter(Boolean) : [];
};

/* ---------- FX1 B1: "Show me how" on every choice screen ---------- */
// The hand sweeps down over all the options with a small "Pick one" chip ("Pick two" on S03) and
// taps nothing. The first choice screen plays it once on arrival; later ones only after 8 s idle.
// FX4 (Dor's pilot): no "Show me how" and no hand on a choice screen: clicking an answer is obvious, and
// the hand swept over the answers. Kept below for the record; it returns null.
function choiceGhost(ctx, chip = ctx.ui.ghost.pickOne) {
  if (ctx.revisit || !ctx.screen.choiceGhost) return null;
  const { screen, zones } = ctx;
  return ctx.ghost({ type: screen.ghost?.type || 'choice', chip, steps: () => targetSteps(zones.main, screen.ghost?.target || 'options-sweep') });
}
// the heading with its tools on the right (the field chip, "Show me how")
const headRow = (ctx, g, ...tools) => h('div', { class: 'w-head-row w-head-q' }, ctx.zones.instruction,
  h('span', { class: 'w-head-tools' }, tools, g ? g.button : null));

// FX1 B2: the strip after a right answer, or after the last wrong attempt (revealed: the right answer
// is marked and explained, in the neutral strip, so it never looks like the learner's own)
// FX6 (Noy: the feedback did not read as feedback): a wrong answer's card is red with a cross ("Not
// quite. Here is the right answer." and why), a right one teal with a check; never the beige hint look
const rightStrip = (ctx, text, revealed, more = {}) => ctx.zones.setFeedback(revealed
  ? { state: 'wrong', verdict: ctx.ui.feedback.revealed, text, ...more }
  : { state: 'correct', text, ...more });

// the Check button of a select-several task: locked (grey, lock) until the selection is complete
// FX4: a locked Check never stands alone: its reason (why) shows beside it while it is disabled
// (btn.why, placed by zones.setTool; setWhy changes the line later, e.g. "Change the red ones first.")
export const checkButton = (ui, label, onclick, why = null) => {
  // FX5 (Noy: the reason beside it was crammed): a locked Check says its reason as its own label
  // ("Pick 2 first"), and turns into "Check" once it can be pressed
  const text = h('span', {}, label);
  const btn = h('button', { class: 'w-btn w-btn-action', type: 'button', dataset: { action: 'check' }, disabled: true, onclick },
    glyph('g-lock', { size: 20.48, className: 'w-btn-lock' }), text);
  let reason = why;
  const sync = () => { text.textContent = btn.disabled && reason ? reason : label; };
  new MutationObserver(sync).observe(btn, { attributes: true, attributeFilter: ['disabled'] });
  sync();
  btn.setWhy = (t) => { reason = t; sync(); };
  return btn;
};

// FX5 (Noy: "a hand that shows what to press once everything is done"): the first time Check can be
// pressed on a screen, the hand moves to it and taps it (it presses nothing)
function pointAtCheck(ctx, check) {
  if (ctx.revisit || check.dataset.pointed) return;
  check.dataset.pointed = '1';
  ctx.ghost({ type: 'check', steps: () => [{ el: check, hold: 700 }] });
}

/* ---------- single (S01 on Stage; S14, S15 in Focus) ---------- */
function single(ctx) {
  const { screen, ui, zones, content } = ctx;
  const top = screen.stage.top;
  // four answers on a Stage panel sit 2 x 2 (S14), so the panel stays within 41cqw
  const { group, btns } = options(ctx, 'radio', { cols: isCase(screen) && screen.options.length === 4 ? 2 : 1 });
  // a statement line (S14, S15) whose optional highlight (the hours in S15) is set in bold inside it
  const k = top.highlight ? top.text.indexOf(top.highlight) : -1;
  const statement = k < 0 ? top.text : [top.text.slice(0, k), h('b', { class: 'w-figure' }, top.highlight), top.text.slice(k + top.highlight.length)];
  const g = choiceGhost(ctx);
  let proofEl = null;
  // FX1: on Stage the panel is at its height limit (41cqw), so "Show me how" and the attempt marker
  // sit on the card over the photo (S01: the quote's glass card; S14, S15: the case card), as at a
  // video stop; the panel keeps its heading, the answers and the strip
  const tools = () => h('div', { class: 'w-card-tools' }, g ? g.button : null, zones.attempts);
  if (isCase(screen) && screen.onePanel) {
    // FX3 (S18): one panel on the photo for the whole question: the situation line, the heading, the
    // answers, then the band (the hint, the attempt marker, "Show me how" as its tool, the feedback)
    // FX5 (Noy, S14: "the box before the question box is confusing: does it need filling?"): S14 and S15
    // too: their situation (eyebrow, line, S14's small handoff drawing) sits in the panel above the heading
    const v = screen.visual;
    const visual = v ? h('div', { class: 'w-hv w-hv-inline', role: 'img', 'aria-label': v.alt },
      h('span', { class: 'w-hv-box' }, v.from), glyph('g-arrow-long', { size: 30, className: 'w-hv-arrow' }),
      h('span', { class: 'w-hv-box w-hv-away' }, v.to, h('span', { class: 'w-hv-chip' }, v.away))) : null;
    // v2 (S15, the deck's slides 29-30): the proof the answer leads to, a big-number card shown once the
    // question is solved (screen.proof: { eyebrow, figure, text })
    const p = screen.proof;
    proofEl = p ? h('figure', { class: 'w-proof', hidden: true }, h('span', { class: 'w-proof-eyebrow' }, p.eyebrow), h('b', { class: 'w-proof-figure' }, p.figure), h('span', { class: 'w-proof-text' }, p.text)) : null;
    layout(ctx, 'stage-decision',
      h('section', { class: 'w-sheet w-sheet-right w-sheet-50 w-sheet-one' }, top.eyebrow ? ruleLabel(top.eyebrow) : null,
        h('div', { class: 'w-case-row' }, contextLine(top.text, statement), visual), zones.instruction, group, zones.band), proofEl);
    if (g) zones.setTool(g.button);
  } else if (isCase(screen)) {
    const v = screen.visual;
    layout(ctx, 'stage-decision',
      h('figure', { class: 'w-case-card' },
        screen.band ? explainBand(screen.band) : null,
        top.eyebrow ? ruleLabel(top.eyebrow) : null,
        h('p', { class: 'w-case-line' }, statement),
        v ? h('div', { class: 'w-hv', role: 'img', 'aria-label': v.alt },
          h('span', { class: 'w-hv-box' }, v.from), glyph('g-arrow-long', { size: 38.4, className: 'w-hv-arrow' }),
          h('span', { class: 'w-hv-box w-hv-away' }, v.to, h('span', { class: 'w-hv-chip' }, v.away))) : null,
        tools()),
      h('section', { class: 'w-sheet w-sheet-right w-sheet-50' }, zones.instruction, group, zones.band));
  } else if (isStage(screen)) {
    // the character's last line is the quote on the photo; the panel's context line is the content's
    // context (S01: in the third person), or else the character's lines before the quote
    const ch = content.characters[top.character];
    const bubbles = top.bubbles || [];
    const attribution = [top.label || ch.label, ch.fictional ? ui.fictionalBadge : null].filter(Boolean).join(' · ');
    layout(ctx, 'stage-decision',
      h('figure', { class: 'w-glass w-quote-glass' },
        glyph('g-quote', { size: 51.2 }),
        h('blockquote', { class: 'w-quote' }, h('p', { class: 'w-quote-1' }, bubbles[bubbles.length - 1] || '')),
        h('figcaption', { class: 'w-attrib' }, attribution), tools()),
      h('section', { class: 'w-sheet w-sheet-right w-sheet-46' }, contextLine(top.context ?? bubbles.slice(0, -1).join(' ')), zones.instruction, group, zones.band));
  } else {
    layout(ctx, 'focus',
      sheet('focus', top.eyebrow ? ruleLabel(top.eyebrow) : null, contextLine(top.text, statement), headRow(ctx, g), group, zones.band));
  }
  // S01's frame shows no hint line: the hint stays for screen readers. S14 and S15 keep it visible.
  zones.setHintVisible(!isStage(screen));
  zones.setFeedback({ state: 'hint', text: screen.hint });
  // one right answer; wrong = the chosen card turns red, the others stay operable for the next attempt
  oneQuestion(ctx, btns, { onSolved: () => { if (proofEl) proofEl.hidden = false; } });
}

/* ---------- multi (S03), Focus ---------- */
function multi(ctx) {
  const { screen, ui, zones } = ctx;
  const need = screen.select;
  const { group, btns } = options(ctx, 'check', { cols: 2 });
  const trackingId = screen.tracking[0].id;
  const keys = screen.options.map((o, i) => (o.correct ? i : -1)).filter((i) => i >= 0);
  const selected = new Set();
  const max = ctx.revisit ? 0 : 1; // FX5 (Noy): one try on a choice question, then the right answer and why
  let solved = false, marked = false, tries = 0;

  const check = checkButton(ui, ui.buttons[screen.stage.bottom.action], () => doCheck(), fmt(ui.checkWhy.pick, { n: need }));
  // the ghost hand (it never selects or checks anything): it sweeps over the cards with "Pick two"
  const g = choiceGhost(ctx, ui.ghost.pickTwo);

  // NL4 E2 (S03): the two video cases' stills as small thumbnails above the cards (the visual anchor)
  const thumbs = screen.cases ? h('div', { class: 'w-case-thumbs' }, screen.cases.map((c) => h('figure', { class: 'w-case-thumb' },
    picture(c.image, 'w-case-thumb-img'), h('figcaption', {}, c.label)))) : null;
  layout(ctx, 'focus', sheet('focus', contextLine(screen.stage.top.text), headRow(ctx, g), thumbs, group, zones.band));
  zones.setFeedback({ state: 'hint', text: screen.hint });
  zones.setTool(check);
  if (max) zones.setAttempts(1, max);

  function update() {
    const full = selected.size >= need;
    btns.forEach((b, i) => {
      b.setAttribute('aria-pressed', String(selected.has(i)));
      if (!marked || !b.dataset.result) paint(b, '', ui);
      if (full && !selected.has(i)) b.setAttribute('aria-disabled', 'true'); else b.removeAttribute('aria-disabled');
    });
    check.disabled = selected.size !== need;
    if (!check.disabled) pointAtCheck(ctx, check);
  }

  btns.forEach((btn, i) => btn.addEventListener('click', () => {
    if (solved || btn.getAttribute('aria-disabled') === 'true') return;
    if (marked) { marked = false; btns.forEach((b) => paint(b, '', ui)); } // the next action clears the last Check's marks
    if (selected.has(i)) selected.delete(i); else selected.add(i);
    update();
  }));

  // revealed (FX1 B2): after the last wrong attempt the wrong picks keep their cross, the keys are marked
  function solve(focus, revealed = false, wrongPicks = []) {
    solved = true;
    keys.forEach((i) => selected.add(i));
    btns.forEach((b, i) => { b.setAttribute('aria-pressed', String(keys.includes(i))); paint(b, keys.includes(i) ? 'correct' : wrongPicks.includes(i) ? 'wrong' : '', ui); });
    lock(btns);
    zones.setTool(); // Check is done
    // one closing line for the pair when the content has it (S03), else each key's line
    rightStrip(ctx, screen.feedbackCorrect || keys.map((i) => screen.options[i].feedback).join(' '), revealed);
    ctx.unlockNext({ focus });
  }

  function doCheck() {
    if (solved || selected.size !== need) return;
    const chosen = [...selected].sort((a, b) => a - b);
    const rightCount = chosen.filter((i) => keys.includes(i)).length;
    const right = rightCount === keys.length && chosen.length === keys.length;
    ctx.answer({ trackingId, response: chosen.map(letter).join(','), result: right ? 'correct' : 'wrong' });
    tries += 1;
    if (right) { ctx.complete(); solve(true); return; }
    if (max && tries >= max) { ctx.complete(); solve(true, true, chosen.filter((i) => !keys.includes(i))); return; }
    if (max) zones.setAttempts(tries + 1, max);
    // any wrong: every chosen card shows its state, the wrong ones are deselected, try again.
    // One strip: the verdict for the attempt and the feedback of the first wrong card chosen;
    // "One of two." is the neutral strip (the frame), "Not quite." the wrong one.
    chosen.forEach((i) => paint(btns[i], screen.options[i].correct ? 'correct' : 'wrong', ui));
    const wrong = chosen.filter((i) => !screen.options[i].correct);
    wrong.forEach((i) => selected.delete(i));
    marked = true;
    update();
    const partial = rightCount === 1 && keys.length === 2;
    zones.setFeedback({ state: partial ? 'partial' : 'wrong', verdict: partial ? ui.feedback.oneOfTwo : ui.feedback.wrongPrefix, text: screen.options[wrong[0]].feedback });
    btns[wrong[0]].focus();
  }

  if (ctx.revisit) {
    const sent = sentWrong(ctx, trackingId);
    solve(false, sent.length > 0, btns.map((b, i) => i).filter((i) => sent.includes(letter(i)) && !keys.includes(i)));
  } else update();
}

/* ---------- one single-choice question on answer cards (S06 situations, S08 rounds, ...) ---------- */
// Wrong = the wrong mark on the card, retry; right = rows locked, onRight(i, focus, revealed). The same
// wrong card again is not a new attempt. feedbackOf / isRight read the option (or the round) as needed.
// FX1 B2: with screen.attempts (2) the attempt marker counts the tries; after the last wrong one the
// right card is marked (the wrong one keeps its cross) and onRight runs with revealed = true. The
// first attempt is the one tracked (ctx.answer; later ones go out as retries).
function rowQuestion(ctx, btns, list, { trackingId, isRight, feedbackOf, onRight, onChoose = () => {} }) {
  const { ui, zones } = ctx;
  const max = ctx.revisit ? 0 : 1; // FX5 (Noy): one try on a choice question, then the right answer and why
  let solved = false, chosen = -1, tries = 0, pick = -1;
  ctx.scoreOf?.(trackingId());
  const show = (i) => btns.forEach((b, j) => paint(b, j === i ? (isRight(list[i]) ? 'correct' : 'wrong') : '', ui));
  const unpress = () => btns.forEach((b) => b.removeAttribute('aria-pressed'));
  const solve = (i, focus) => { solved = true; chosen = i; unpress(); show(i); lock(btns); zones.setTool(); onChoose(i, true); onRight(i, focus, false); };
  const reveal = (wrong, focus = true) => {
    solved = true;
    const k = list.findIndex((o) => isRight(o));
    unpress();
    btns.forEach((b, j) => paint(b, j === k ? 'correct' : j === wrong ? 'wrong' : '', ui));
    lock(btns);
    zones.setTool();
    onChoose(k, true);
    onRight(k, focus, true, wrong);
  };
  // coming back: the learner's own first answer, with the right one beside it when it was wrong
  const replay = () => {
    const w = btns.findIndex((b, i) => sentWrong(ctx, trackingId()).includes(letter(i)));
    if (w >= 0 && !isRight(list[w])) reveal(w, false); else solve(list.findIndex((o) => isRight(o)), false);
  };
  // FX7 (Noy, approved mock-ups): select, then Check (one try, so a slip of the mouse does not spend it).
  // A click marks the card (navy, filled marker); Check, in the panel's bottom row where Next will be,
  // sends it. Locked, Check says "Choose one first".
  const check = checkButton(ui, ui.buttons.check, () => { if (pick >= 0) commit(pick); }, ui.checkWhy.one || fmt(ui.checkWhy.pick, { n: 1 }));
  const arm = () => { pick = -1; check.disabled = true; zones.setTool(check); };
  btns.forEach((btn, i) => btn.addEventListener('click', () => {
    if (solved || btn.getAttribute('aria-disabled') === 'true') return;
    pick = i;
    btns.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
    check.disabled = false;
  }));
  function commit(i) {
    if (solved || i === chosen) return;
    chosen = i;
    tries += 1;
    const right = isRight(list[i]);
    if (!right) onChoose(i, false);
    ctx.answer({ trackingId: trackingId(), response: letter(i), result: right ? 'correct' : 'wrong' });
    if (right) { solve(i, true); return; }
    if (max && tries >= max) { reveal(i); return; }
    show(i);
    if (max) zones.setAttempts(tries + 1, max);
    zones.setFeedback({ state: 'wrong', text: feedbackOf(list[i]) });
  }
  if (max) zones.setAttempts(1, max);
  if (!ctx.revisit) arm();
  return {
    solve,
    replay,
    reset() { ctx.scoreOf?.(trackingId()); solved = false; chosen = -1; tries = 0; if (max) zones.setAttempts(1, max); unpress(); btns.forEach((b) => { paint(b, '', ui); b.removeAttribute('aria-disabled'); }); if (!ctx.revisit) arm(); },
  };
}

/* ---------- pair (S06): one situation at a time, Focus ---------- */
// The heading, the situation's hint line (bulb), then a raised figure card: "Situation n of 2", the
// situation, "Your answer" and two answer cards with a second line. After a right answer the strip
// offers "Next situation": the solved situation shrinks into a small done card on the left (its
// answer with a check) and the next one comes in (no motion with reduced motion).
function pair(ctx) {
  const { screen, ui, zones } = ctx;
  const list = screen.situations;
  const hintText = h('span', {});
  const row = h('div', { class: 'w-sit-row', dataset: { interaction: '' } });
  // (FX4: no printed hint line; the band's Hint link has it)
  layout(ctx, 'focus', sheet('focus w-sheet-sit', headRow(ctx, choiceGhost(ctx)), row, zones.band));
  zones.setHintVisible(false); // the hint is the line under the heading

  const doneCard = (s, o) => h('div', { class: 'w-sit-done', role: 'group', 'aria-label': s.doneLabel },
    h('span', { class: 'w-sit-kicker' }, s.doneLabel),
    h('span', { class: 'w-sit-done-answer' }, h('span', { class: 'w-placed-disc', 'aria-hidden': 'true' }, glyph('g-check-b', { size: 15.36 })), o.label));
  // FX1 E4: a visual fork: the situation on top (its optional temp still beside it), a path drawn from
  // it that splits into two branches, one into each answer card; each answer card has a mini preview of
  // its format in HTML/CSS (option.preview: "table" = eight short rows; "lanes" = three lanes with a
  // diamond). The situation, the path and the answers build up on entry (none with reduced motion).
  const fork = () => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'w-sit-fork draw');
    svg.setAttribute('viewBox', '0 0 1000 40');
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = '<path d="M500 0V16H250V40"/><path d="M500 16H750V40"/>';
    return svg;
  };
  const preview = (kind) => (kind === 'lanes'
    ? h('span', { class: 'w-mini w-mini-lanes', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'), h('b', { class: 'w-mini-dia' }))
    : h('span', { class: 'w-mini w-mini-table', 'aria-hidden': 'true' }, Array.from({ length: 8 }, () => h('i'))));
  function show(k, { focus = false, enter = false } = {}) {
    const s = list[k];
    const textId = 'w-situation-' + s.id;
    const btns = s.options.map((o, i) => h('button', { class: 'w-opt w-ans w-ans-two', type: 'button', dataset: { id: o.id, letter: letter(i) } },
      h('span', { class: 'w-opt-mark w-ans-mark' }), o.preview ? preview(o.preview) : null,
      h('span', { class: 'w-opt-label' }, h('b', {}, o.label), h('span', {}, o.sub))));
    const group = h('div', { class: 'w-options w-ans-list w-ans-cols-2', role: 'group', 'aria-labelledby': textId }, btns);
    arrowNav(group);
    const still = s.image?.src ? picture(s.image, 'w-sit-still') : null;
    const top = h('div', { class: 'w-sit-top' }, still, h('b', { class: 'w-sit-text', id: textId }, s.text));
    const path = fork();
    const card = h('section', { class: 'w-situation-now' + (enter ? ' w-sit-in' : '') },
      h('div', { class: 'w-sit-head' }, h('span', { class: 'w-sit-kicker' }, fmt(ui.progress.situation, { i: k + 1, n: list.length })), zones.attempts),
      top, path, group);
    row.replaceChildren(...list.slice(0, k).map((x) => doneCard(x, x.options.find((o) => o.correct))), card);
    if (!ctx.revisit && !k) buildUp([top, [path, 'in'], ...btns], { start: 150, step: 200 });
    hintText.textContent = s.hint;
    zones.setFeedback({ state: 'hint', text: s.hint });
    const q = rowQuestion(ctx, btns, s.options, {
      trackingId: () => s.trackingId,
      isRight: (o) => o.correct,
      feedbackOf: (o) => o.feedback,
      onRight: (i, f, revealed, wrong = -1) => {
        const more = k < list.length - 1;
        const go = rightStrip(ctx, (revealed && s.options[wrong]?.feedback) || s.options[i].feedback, revealed,
          { actions: more ? [{ id: 'nextSituation', label: ui.buttons.nextSituation, onClick: () => show(k + 1, { focus: true, enter: true }) }] : [] });
        if (more) { if (f) go.focus(); return; }
        ctx.complete();
        ctx.unlockNext({ focus: f });
      },
    });
    if (ctx.revisit) q.replay();
    if (focus) (ctx.revisit ? zones.band.querySelector('button') : btns[0])?.focus();
  }

  show(0); // (coming back too: from the first one, each with the learner's own answer)
  if (ctx.revisit) ctx.unlockNext({ focus: false });
}

/* ---------- rounds (S08): the rules band, then one map line per round, Focus ---------- */
// The explain band on top of the panel (the three AS-IS rules, numbered); left: the round counter, the
// instruction, the map line in a figure card with its field chip, the hint; right: the three rules
// as answers. "Next round" in the strip after a right answer, Next after round 3.
// FX1 E6: less text. The three rules are three icon cards in a row at the top (the rule's short name
// from screen.rules, the option's full label for screen readers); they are the answers. The map line
// sits in a "map strip" below them (map icon, the field chip, the line). On an answer the broken
// rule's card lights up (teal ring) and the strip shows its one line. The hint and the attempt marker
// share the band's row.
function rounds(ctx) {
  const { screen, ui, zones } = ctx;
  const list = screen.rounds;
  const badge = h('span', { class: 'w-field-chip' });
  const line = h('p', { class: 'w-round-line' });
  const counter = h('p', { class: 'w-round-count' });
  const btns = screen.options.map((o, i) => h('button', { class: 'w-opt w-rule-card', type: 'button', dataset: { id: o.id, letter: letter(i) } },
    h('span', { class: 'w-rule-icon', 'aria-hidden': 'true' }, icon(o.icon, { size: 30.72 })),
    // (v2 S08, slide 16: the rule's one-line reason under its name, o.sub)
    h('span', { class: 'w-rule-text', 'aria-hidden': 'true' }, h('span', { class: 'w-rule-name' }, screen.rules.items[i] || o.label), o.sub ? h('span', { class: 'w-rule-sub' }, o.sub) : null),
    h('span', { class: 'w-sr-only' }, o.label + (o.sub ? ': ' + o.sub : '')),
    h('span', { class: 'w-opt-mark w-rule-mark' })));
  const group = h('div', { class: 'w-options w-rule-cards', role: 'group', 'aria-labelledby': 'w-instruction' }, btns);
  arrowNav(group);
  let r = 0;

  layout(ctx, 'focus',
    sheet('focus',
      h('div', { class: 'w-round-top' }, counter, choiceGhost(ctx)?.button),
      zones.instruction,
      h('div', { class: 'w-rounds', dataset: { interaction: '' } },
        group,
        h('figure', { class: 'w-map-strip' }, h('span', { class: 'w-map-strip-icon', 'aria-hidden': 'true' }, glyph('overview', { size: 28.16 })),
          h('div', { class: 'w-map-strip-body' }, badge, line))),
      zones.band));
  zones.setHintVisible(true); // the hint on the band's row, beside the attempt marker
  const light = (i) => btns.forEach((b, j) => { b.dataset.lit = String(j === i); });

  const q = rowQuestion(ctx, btns, screen.options, {
    trackingId: () => list[r].trackingId,
    isRight: (o) => o.id === list[r].correct,
    feedbackOf: (o) => list[r].feedback[o.id],
    onRight: (i, focus, revealed, wrong = -1) => {
      // (kit 0.3.33) after a wrong pick, the line written for that pick, as in the single question
      const fb = (revealed && list[r].feedback[screen.options[wrong]?.id]) || list[r].feedback[screen.options[i].id];
      light(i);
      if (r < list.length - 1) {
        const go = rightStrip(ctx, fb, revealed, { actions: [{ id: 'nextRound', label: ui.buttons.nextRound, onClick: () => { show(r + 1); (ctx.revisit ? zones.band.querySelector('button') : btns[0])?.focus(); } }] });
        if (focus) go.focus();
        return;
      }
      rightStrip(ctx, fb, revealed);
      ctx.complete();
      ctx.unlockNext({ focus });
    },
  });

  function show(k) {
    r = k;
    badge.textContent = list[k].badge;
    line.textContent = '“' + list[k].line + '”'; // the map line as a quote (the frames' curly marks)
    counter.textContent = fmt(ui.progress.round, { i: k + 1, n: list.length });
    light(-1);
    q.reset();
    zones.setFeedback({ state: 'hint', text: screen.hint });
    if (ctx.revisit) q.replay();
  }

  show(0); // (coming back too: from round 1, each with the learner's own answer)
  if (ctx.revisit) ctx.unlockNext({ focus: false });
}

// One right answer on screen.options, Next after it (single, fill, metric).
function oneQuestion(ctx, btns, { onChoose, onSolved = () => {} } = {}) {
  const { screen } = ctx;
  const q = rowQuestion(ctx, btns, screen.options, {
    trackingId: () => screen.tracking[0].id,
    isRight: (o) => o.correct,
    feedbackOf: (o) => o.feedback,
    onChoose,
    // DM: after a wrong pick the card says why that pick is not it (the pick's own line), under "Here is the right answer."
    onRight: (i, focus, revealed, wrong = -1) => { rightStrip(ctx, (revealed && screen.options[wrong]?.feedback) || screen.options[i].feedback, revealed); onSolved(); ctx.complete(); ctx.unlockNext({ focus }); },
  });
  if (ctx.revisit) q.replay();
}

/* ---------- fill (S10), Focus by analogy ---------- */
// FX5 (Noy: "crowded, wrongly divided; think of sentence completion, visuals, icons"): the heading on top;
// left, the workbook page: the situation as a note with its icon, then Field 6 (filled) and Field 7 with
// its blank; right, the four lines to complete it. The chosen line drops into the blank.
function fill(ctx) {
  const { screen, zones } = ctx;
  const { group, btns } = options(ctx, 'radio', { cols: 1, interaction: false });
  const slot = h('span', { class: 'w-field-slot', 'aria-live': 'polite' });
  const rows = screen.fieldRows.map((f) => h('div', { class: 'w-field-row', dataset: { state: f.prefilled ? 'prefilled' : 'active' } },
    h('span', { class: 'w-field-name' }, f.label), f.prefilled ? h('span', { class: 'w-field-value' }, f.value) : slot));
  const note = h('p', { class: 'w-fill-note' }, icon(screen.situation.icon || 'speech', { size: 24 }), h('span', {}, screen.situation.text));
  layout(ctx, 'focus',
    sheet('focus w-sheet-fill',
      headRow(ctx, choiceGhost(ctx)),
      h('div', { class: 'w-fill', dataset: { interaction: '' } },
        h('div', { class: 'w-wb-page' }, note, h('div', { class: 'w-field-rows' }, rows)),
        group),
      zones.band));
  zones.setFeedback({ state: 'hint', text: screen.hint });
  oneQuestion(ctx, btns, { onChoose: (i, right) => { slot.textContent = screen.options[i].label; slot.dataset.result = right ? 'correct' : 'wrong'; } });
}

/* ---------- metric (S11), Focus by analogy ---------- */
function metric(ctx) {
  const { screen, ui, zones } = ctx;
  // FX5 (Noy: "something special with Baseline / Target / Date"): the answers stacked on the left; on the
  // right a gauge card, "Checkable later?", three big icon tiles that light up teal (present) or stay grey
  // with a cross (missing) for the chosen metric
  const { group, btns } = options(ctx, 'radio', { cols: 1, interaction: false });
  const g = choiceGhost(ctx);
  const SLOT_ICON = { baseline: 'gauge', target: 'target', date: 'calendar' };
  const slots = screen.slots.map((s) => {
    const state = h('span', { class: 'w-sr-only' });
    const el = h('li', { class: 'w-slot', dataset: { slot: s.id } }, h('span', { class: 'w-slot-icon', 'aria-hidden': 'true' }, icon(SLOT_ICON[s.id] || 'check', { size: 34 })),
      h('span', { class: 'w-slot-label' }, s.label), h('span', { class: 'w-slot-mark', 'aria-hidden': 'true' }), state);
    return { s, el, state };
  });
  const setSlots = (o) => slots.forEach((x) => {
    const on = !!o.checks[x.s.id];
    x.el.dataset.on = String(on);
    x.el.querySelector('.w-slot-mark').replaceChildren(glyph(on ? 'g-check-b' : 'g-cross', { size: 16 }));
    x.state.textContent = ' ' + (on ? ui.slot.on : ui.slot.off);
  });
  // QA3 (S11 stretch, screen.slotsAfterChoice): the three slots name the rule the stretch holds back, so
  // they keep their place but show only once an answer is chosen, as its check
  const slotBox = h('div', { class: 'w-slots', 'aria-live': 'polite', dataset: screen.slotsAfterChoice && !ctx.revisit ? { wait: 'true' } : {} },
    h('p', { class: 'w-slots-title' }, screen.slotsTitle), h('ul', {}, slots.map((x) => x.el)));
  // NL3: the explain band on top (S08's), so the field name moves beside the heading as its chip
  layout(ctx, 'focus',
    sheet('focus w-sheet-metric',
      // (PP1: a variant's case line, when it has one, above the band)
      screen.context ? contextLine(screen.context) : null,
      // (S11: the heading on one line with the field chip and "Show me how" on its right; the row keeps
      // NL3's tighter margins, so the panel stays within 41cqw)
      screen.band ? [explainBand(screen.band), h('div', { class: 'w-head-row w-head-metric' }, zones.instruction, h('span', { class: 'w-head-tools' }, h('span', { class: 'w-field-chip w-head-chip' }, screen.field.label), g ? g.button : null))]
        : [ruleLabel(screen.field.label), headRow(ctx, g)],
      h('div', { class: 'w-metric', dataset: { interaction: '' } },
        group,
        slotBox),
      zones.band));
  zones.setFeedback({ state: 'hint', text: screen.hint });
  oneQuestion(ctx, btns, { onChoose: (i) => { delete slotBox.dataset.wait; setSlots(screen.options[i]); } });
}

const newTabLink = (ctx, href, label, action, cls = 'w-btn w-btn-ghost') => h('a', { class: cls, href, target: '_blank', rel: 'noopener noreferrer', dataset: { action } },
  h('span', {}, label), glyph('g-arrow', { size: 19.2 }), h('span', { class: 'w-sr-only' }, ' (' + ctx.ui.newTabNote + ')'));

/* ---------- selfcheck (S20), Focus by analogy, neutral: the three questions as a checklist ---------- */
// Each row: its mark (the checklist box: the row's icon while open or Not yet, a teal check on Yes),
// the question, Yes / Not yet. Every click answers (the first per row tracked, later ones retries).
// After all three, the fix line shows while any row is Not yet; Next unlocks (the screen is done).
function selfcheck(ctx) {
  const { screen, ui, zones, content } = ctx;
  const ans = { ...(ctx.flags.get('ans') || {}) };
  const keep = () => ctx.flags.set('ans', { ...ans });
  // kit 0.3.17 (Noy, EAI M3 L1, 14 Dec 2026): no "reopen the workbook" link when the lesson has no workbook link (it drew an
  // arrow to nowhere)
  const wbLink = resolveLink(content, '@links.workbook');
  const reopen = wbLink && screen.link ? newTabLink(ctx, wbLink, ui.buttons[screen.link], 'reopen', 'w-link w-reopen') : null;

  const rows = screen.rows.map((r) => {
    const qid = 'w-sc-' + r.id;
    const toggles = screen.choices.map((c) => h('button', { class: 'w-toggle', type: 'button', 'aria-pressed': 'false', dataset: { choice: c } }, ui.buttons[c]));
    const mark = h('span', { class: 'w-check-mark', 'aria-hidden': 'true' });
    const el = h('li', { class: 'w-check-row', dataset: { row: r.id } }, mark, h('p', { class: 'w-check-q', id: qid }, r.text),
      h('div', { class: 'w-toggles', role: 'group', 'aria-labelledby': qid }, toggles));
    return { r, el, toggles, mark };
  });
  const fix = h('p', { class: 'w-fix-line', hidden: true }, icon('wrench', { size: 19.2 }), h('span', {}, screen.fixLine));
  const list = h('ol', { class: 'w-selfcheck w-checklist', dataset: { interaction: '' } }, rows.map((x) => x.el));
  layout(ctx, 'focus', sheet('focus', contextLine(screen.stage?.top?.text), h('div', { class: 'w-head-row' }, zones.instruction, reopen), list, fix, zones.band));
  zones.setFeedback({ state: 'hint', text: screen.hint });

  const allAnswered = () => screen.rows.every((r) => ans[r.id]);
  const paintRow = (x) => {
    const c = ans[x.r.id];
    x.toggles.forEach((b, i) => b.setAttribute('aria-pressed', String(screen.choices[i] === c)));
    x.el.dataset.answer = c || '';
    x.mark.replaceChildren(c === 'yes' ? glyph('g-check-b', { size: 17.92 }) : icon(x.r.icon, { size: 19.2 }));
  };
  const showFix = () => { fix.hidden = !(allAnswered() && screen.rows.some((r) => ans[r.id] === 'notYet')); };
  rows.forEach((x) => x.toggles.forEach((t, i) => t.addEventListener('click', () => {
    const c = screen.choices[i];
    // (kit 0.3.17, Noy: "it keeps popping up feedback") no line on every click: a row's own line only when the screen asks
    // for it (`perClick: true`); otherwise only the fix line once all rows are answered
    if (screen.perClick) zones.setFeedback({ state: 'neutral', text: x.r.feedback[c] });
    ctx.answer({ trackingId: x.r.trackingId, response: letter(i), result: 'neutral' });
    const was = allAnswered();
    ans[x.r.id] = c;
    keep();
    paintRow(x);
    showFix();
    if (!was && allAnswered()) { ctx.complete(); ctx.unlockNext({ focus: true }); }
  })));

  // coming back (revisit or resume): the earlier answers are shown again
  rows.forEach(paintRow);
  showFix();
  if (ctx.revisit || allAnswered()) ctx.unlockNext({ focus: false });
}

/* ---------- risk (S20B), Focus by analogy: read the five mistakes, pick one, neutral ---------- */
// v2 S01 (slide 5): the same neutral pick on the learner's own case, with the context line above the
// heading (stage.top), no workbook link or note, and after the pick the options the lesson answers today
// (o.today) get the screen's chip ("Addressed today"), as on the slide.
function risk(ctx) {
  const { screen, ui, zones, content } = ctx;
  const { group, btns } = options(ctx, 'radio', { cols: 2 });
  group.classList.add('w-risk');
  if (screen.options.length === 4) group.classList.add('w-risk-four');
  const reopen = screen.link ? newTabLink(ctx, resolveLink(content, '@links.workbook'), ui.buttons[screen.link], 'reopen', 'w-link w-reopen') : null;
  const g = choiceGhost(ctx);
  // the note line with "Reopen workbook" on its right (the heading keeps one line)
  const note = screen.strip || reopen ? h('div', { class: 'w-risk-note' }, h('p', { class: 'w-note-line' }, h('span', {}, screen.strip)), reopen) : null;
  const top = screen.stage?.top;
  layout(ctx, 'focus', sheet('focus', top ? contextLine(top.text) : null, headRow(ctx, g), group, note, zones.band)); // (FX4: the hint behind the Hint link)
  zones.setHintVisible(false); // the hint is the line under the heading
  zones.setFeedback({ state: 'hint', text: screen.hint });
  const tagToday = () => screen.todayChip && btns.forEach((b, j) => {
    if (!screen.options[j].today || b.querySelector('.w-today-chip')) return;
    b.querySelector('.w-opt-label').append(h('span', { class: 'w-today-chip' }, screen.todayChip));
  });
  const press = (k) => { btns.forEach((b, j) => { b.setAttribute('aria-pressed', String(j === k)); paint(b, '', ui); }); tagToday(); };
  btns.forEach((b, i) => b.addEventListener('click', () => {
    const o = screen.options[i];
    press(i);
    zones.setFeedback({ state: 'neutral', text: o.feedback });
    ctx.answer({ trackingId: screen.tracking[0].id, response: letter(i), result: 'neutral' });
    const first = !ctx.flags.get('pick');
    ctx.flags.set('pick', o.id);
    if (first) { ctx.complete(); ctx.unlockNext({ focus: true }); }
  }));
  const took = screen.options.findIndex((o) => o.id === ctx.flags.get('pick'));
  if (took >= 0) { press(took); zones.setFeedback({ state: 'neutral', text: screen.options[took].feedback }); ctx.unlockNext({ focus: false }); }
  else if (ctx.revisit) ctx.unlockNext({ focus: false });
}

/* ---------- cases (S17, FX2 D1): one case at a time, pick the mistake it shows ---------- */
// The heading with "Show me how" (the choice sweep), the case card ("Case 1 of 5", its dots, the case),
// the five mistakes as answer cards (name and one-line definition, as S20B). Two attempts per case:
// wrong = the cross and the case's line; the second wrong = the right card marked and explained
// (revealed). "Next case" in the strip; Next unlocks after the last case.
// Tracking: the one matching interaction of the old sort (same id, same pattern): when the last case
// is done, its response is each case's FIRST pick ("a.3,b.1,..."), correct only if every first pick
// was right; when any case took a second pick, one retry follows with the final picks.
function cases(ctx) {
  const { screen, ui, zones } = ctx;
  const list = screen.cards;
  const trackingId = screen.tracking[0].id;
  const max = 1; // FX5 (Noy): one try on a choice question, then the right answer and why
  const { group, btns } = options(ctx, 'radio', { list: screen.options, cols: 3 }); // two rows: the panel stays within 41cqw
  group.classList.add('w-risk');
  const kicker = h('p', { class: 'w-sit-kicker' });
  const dots = progressDots(list.length, (i, n) => fmt(ui.progress.caseOf, { i, n }));
  const text = h('p', { class: 'w-case-now-text' });
  const card = h('div', { class: 'w-case-now' }, h('div', { class: 'w-sit-head' }, kicker, dots.el), text);
  // kit 0.3.25 (Noy, 22 Dec 2026, EAI M3 L2 F4 and DM M5 L3 B2P: "the structure is really bad", "not centred"): the heading and
  // its context line (stage.top) stand over the whole screen; under them the case and the answers, side by side, one height
  const top = screen.stage?.top?.text ? contextLine(screen.stage.top.text) : null;
  layout(ctx, 'focus', sheet('focus w-sheet-cases', h('div', { class: 'w-cases-head' }, top, headRow(ctx, choiceGhost(ctx))), card, group, zones.band));
  zones.setHintVisible(true);
  const first = {}, last = {};
  let r = 0, tries = 0, solved = false, chosen = -1;
  let show = (k) => {
    r = k; tries = 0; solved = false; chosen = -1;
    kicker.textContent = fmt(ui.progress.caseOf, { i: k + 1, n: list.length });
    dots.set(k, k);
    text.textContent = list[k].text;
    btns.forEach((b) => { paint(b, '', ui); b.removeAttribute('aria-disabled'); });
    zones.setAttempts(1, max);
    zones.setFeedback({ state: 'hint', text: screen.hint });
  };
  const right = (k) => screen.options.findIndex((o) => o.id === list[k].column);
  function done(k, i, revealed, focus) {
    solved = true;
    lock(btns);
    const c = list[k];
    if (k < list.length - 1) {
      const go = rightStrip(ctx, c.feedback.correct, revealed, { actions: [{ id: 'nextCase', label: ui.buttons.nextCase, onClick: () => { show(k + 1); btns[0].focus(); } }] });
      if (focus) go.focus();
      return;
    }
    dots.set(list.length, list.length);
    rightStrip(ctx, c.feedback.correct, revealed);
    // the interaction, once, when the last case is done (a revisit sends nothing)
    if (!ctx.revisit) {
      const key = (x) => String(x.id ?? x.n);
      ctx.answer({ trackingId, response: list.map((x) => `${key(x)}.${first[key(x)]}`).join(','), result: list.every((x) => first[key(x)] === x.column) ? 'correct' : 'wrong' });
      if (list.some((x) => last[key(x)] !== first[key(x)])) {
        ctx.answer({ trackingId, response: list.map((x) => `${key(x)}.${last[key(x)]}`).join(','), result: list.every((x) => last[key(x)] === x.column) ? 'correct' : 'wrong' });
      }
    }
    ctx.complete();
    ctx.unlockNext({ focus });
  }
  // FX7: select, then Check (as rowQuestion); Check goes when the case is done, back for the next case
  let picked = -1;
  const check = checkButton(ui, ui.buttons.check, () => { if (picked >= 0) commit(picked); }, ui.checkWhy.one || fmt(ui.checkWhy.pick, { n: 1 }));
  const arm = () => { picked = -1; check.disabled = true; btns.forEach((x) => x.removeAttribute('aria-pressed')); if (!ctx.revisit) zones.setTool(check); };
  const showCase = show;
  show = (k) => { showCase(k); arm(); };
  btns.forEach((b, i) => b.addEventListener('click', () => {
    if (solved || b.getAttribute('aria-disabled') === 'true') return;
    picked = i;
    btns.forEach((x, j) => x.setAttribute('aria-pressed', String(j === i)));
    check.disabled = false;
  }));
  const doneCase = done;
  done = (...a) => { btns.forEach((x) => x.removeAttribute('aria-pressed')); zones.setTool(); doneCase(...a); };
  function commit(i) {
    if (solved || i === chosen) return;
    chosen = i;
    tries += 1;
    const c = list[r], key = String(c.id ?? c.n), pick = screen.options[i].id;
    if (!(key in first)) first[key] = pick;
    last[key] = pick;
    if (pick === c.column) { btns.forEach((x, j) => paint(x, j === i ? 'correct' : '', ui)); done(r, i, false, true); return; }
    if (tries >= max) {
      const k = right(r);
      btns.forEach((x, j) => paint(x, j === k ? 'correct' : j === i ? 'wrong' : '', ui));
      done(r, k, true, true);
      return;
    }
    btns.forEach((x, j) => paint(x, j === i ? 'wrong' : '', ui));
    zones.setAttempts(tries + 1, max);
    zones.setFeedback({ state: 'wrong', text: c.feedback.wrong });
  }
  if (ctx.revisit) {
    // coming back: from case 1, each with the learner's own first pick ("a.3,b.1,...")
    const sent = Object.fromEntries(sentWrong(ctx, trackingId).map((x) => x.split('.')));
    const ask = show;
    show = (k) => {
      ask(k);
      const c = list[k], i = right(k), w = screen.options.findIndex((o) => String(o.id) === sent[String(c.id ?? c.n)]);
      const missed = w >= 0 && w !== i;
      btns.forEach((x, j) => paint(x, j === i ? 'correct' : missed && j === w ? 'wrong' : '', ui));
      zones.setAttempts(null);
      done(k, i, missed, false);
    };
    show(0);
    ctx.unlockNext({ focus: false });
  } else show(0);
}

/* ---------- fields (S18A, FX2 D2): the workbook rows, a card chosen for each ---------- */
// The heading with the case chip, the hint line, the four cards lettered A to D (FX3), then the workbook rows (the S19 preview's look): the
// field's number, its name and line, and a select listing the cards. Check unlocks when every row has a
// card ("check after all"): right rows get the teal border and check, wrong ones the cross and the
// first wrong row's line in the strip; attempt 2 the same; after it the right cards are set in the
// rows still wrong (shown), and Next unlocks.
// Tracking: the matching interaction of the old sort (same id, same pattern "card.field"): each card's
// field = the row it was chosen in (the first such row; none = empty). First Check = the answer, the
// second = a retry.
function fields(ctx) {
  const { screen, ui, zones } = ctx;
  const cardsList = screen.cards;
  const trackingId = screen.tracking[0].id;
  // kit 0.2.0 (Noy, 29 Nov 2026): a placement type: always two checks, scored or not (screen.attempts is no longer
  // read; tools/check.mjs warns), and only the deciding Check is sent (the final rows)
  const max = ctx.revisit ? 0 : 2;
  const key = (c) => String(c.id ?? c.n);
  let tries = 0, done = false;
  // FX3: the four cards as a visible lettered list (A to D, the S21 letter badges) above the rows; each
  // select lists the same letter and text (the value stays the card's key, so tracking is unchanged)
  const L = (i) => letter(i).toUpperCase();
  // (Noy, 18 Nov 2026, S32B: "is this a bank to fill? simplify") screen.bank === false: no separate lettered
  // list beside the rows (it read as a second thing to operate). Each row is one question: the item, the
  // joining words (screen.join, "comes from") and a list of the answers in full; nothing else on the panel.
  const solo = screen.bank === false;
  const cardList = solo ? null : h('ol', { class: 'w-card-list' }, cardsList.map((c, i) => h('li', { class: 'w-card-item' },
    h('span', { class: 'w-kc-letter', 'aria-hidden': 'true' }, L(i)), h('span', {}, h('span', { class: 'w-sr-only' }, L(i) + ' '), c.text))));
  const rows = screen.columns.map((col) => {
    const sel = h('select', { class: 'w-field-select', dataset: { row: col.id }, 'aria-label': (col.sub ? col.label + ': ' + col.sub : col.label) + (solo && screen.join ? ' ' + screen.join : '') },
      h('option', { value: '' }, screen.choose || ui.chooseCard), cardsList.map((c, i) => h('option', { value: key(c) }, solo ? c.text : `${L(i)}. ${c.text}`)));
    const mark = h('span', { class: 'w-opt-mark w-row-mark', 'aria-hidden': 'true' });
    const state = h('span', { class: 'w-sr-only', 'aria-live': 'polite' });
    const el = h('li', { class: 'w-wb-field', dataset: { row: col.id } },
      h('b', { class: 'w-wb-n', 'aria-hidden': 'true' }, col.n ? String(col.n) : glyph('g-cross', { size: 14.08 })), // "Not AS-IS": no field number
      h('span', { class: 'w-wb-name' }, h('span', { class: 'w-wb-label' }, col.label), col.sub ? h('span', { class: 'w-wb-sub' }, col.sub) : null),
      solo && screen.join ? h('span', { class: 'w-wb-join', 'aria-hidden': 'true' }, screen.join) : null,
      sel, mark, state);
    return { col, sel, el, mark, state };
  });
  const check = checkButton(ui, ui.buttons.check, () => doCheck(), ui.checkWhy.fields);
  const head = h('div', { class: 'w-head-row w-head-q' }, zones.instruction, h('span', { class: 'w-head-tools' }, screen.header ? h('span', { class: 'w-field-chip' }, screen.header) : null));
  // kit 0.2.3 (Noy, 30 Nov 2026): Check at the bottom, centred between Previous and Next, as in the other two-Check
  // types (it was at the band's right end)
  const checkRow = !ctx.revisit ? h('div', { class: 'w-check-dock' }, check) : null;
  // (the list in a column left of the rows, read first: above them the panel ran past its 41cqw limit)
  layout(ctx, 'focus', sheet('focus w-sheet-fields', head, h('div', { class: 'w-fields-grid' + (solo ? ' w-fields-solo' : '') }, cardList,
    h('ol', { class: 'w-wb-fields', dataset: { interaction: '' } }, rows.map((x) => x.el))), zones.band), checkRow);
  zones.setHintVisible(true); // the hint on the band's row, beside the attempt marker
  zones.setFeedback({ state: 'hint', text: screen.hint });
  if (!ctx.revisit) zones.setAttempts(1, max);
  const ready = () => { check.disabled = done || rows.some((x) => !x.sel.value); if (!check.disabled) pointAtCheck(ctx, check); };
  const setRow = (x, res) => {
    x.el.dataset.result = res;
    // (kit 0.2.2) a red row's select says so to screen readers too
    if (res === 'wrong') x.sel.setAttribute('aria-invalid', 'true'); else x.sel.removeAttribute('aria-invalid');
    paintAnswer(x.el, res, ui);
    x.state.textContent = res === 'correct' ? ui.feedback.correctPrefix : res === 'wrong' ? ui.feedback.wrongPrefix : '';
  };
  rows.forEach((x) => x.sel.addEventListener('change', () => {
    if (x.el.dataset.result === 'wrong') setRow(x, '');
    // FX4: once every red row has a new card, Check says nothing more is missing
    if (!rows.some((y) => y.el.dataset.result === 'wrong')) check.setWhy(ui.checkWhy.fields);
    ready();
  }));
  const cardOf = (x) => cardsList.find((c) => key(c) === x.sel.value);
  const response = () => cardsList.map((c) => `${key(c)}.${rows.find((x) => x.sel.value === key(c))?.col.id || ''}`).join(',');
  function doCheck() {
    if (done || rows.some((x) => !x.sel.value)) return;
    tries += 1;
    const wrong = rows.filter((x) => cardOf(x)?.column !== x.col.id);
    rows.forEach((x) => setRow(x, wrong.includes(x) ? 'wrong' : 'correct'));
    // (one answer: the rows at the deciding Check, all right or the second)
    if (!wrong.length || tries >= max) ctx.answer({ trackingId, response: response(), result: wrong.length ? 'wrong' : 'correct' });
    if (!wrong.length) { zones.setFeedback({ state: 'correct', text: ui.feedback.allPlaced }); finish(true); return; }
    // the line of the card that belongs in the first wrong row
    const owner = (x) => cardsList.find((c) => c.column === x.col.id);
    if (tries >= max) {
      wrong.forEach((x) => { x.sel.value = key(owner(x)); setRow(x, 'correct'); x.el.dataset.shown = 'true'; });
      zones.setFeedback({ state: 'neutral', verdict: ui.feedback.revealedPlaces, text: owner(wrong[0]).feedback.correct });
      finish(true);
      return;
    }
    zones.setAttempts(tries + 1, max);
    ctx.secondTry?.();
    // kit 0.2.3 (Noy, 30 Nov 2026: "the right answers stay, the mistakes go back to their place"): the right rows
    // stay and lock; the wrong rows are emptied, with no red mark left (FX4 kept it); Check locks until each has a
    // card again, and the strip says what to do (nothing says which card belongs where)
    rows.forEach((x) => { if (wrong.includes(x)) { x.sel.value = ''; setRow(x, ''); } else x.sel.disabled = true; });
    check.setWhy(ui.checkWhy.fields);
    zones.setFeedback({ state: 'wrong', verdict: ui.feedback.tryAgain, text: ui.feedback.wrongCleared || ui.feedback.wrongBack });
    check.disabled = true; // a changed row unlocks it again
    wrong[0].sel.focus();
  }
  function finish(focus) {
    done = true;
    rows.forEach((x) => { x.sel.disabled = true; });
    if (checkRow) checkRow.hidden = true;
    zones.setAttempts(null);
    ctx.complete();
    ctx.unlockNext({ focus });
  }
  if (ctx.revisit) {
    const sent = sentWrong(ctx, trackingId).map((x) => x.split('.'));
    const owner = (x) => cardsList.find((c) => c.column === x.col.id);
    const missed = sent.length ? rows.filter((x) => !sent.some(([c, f]) => f === String(x.col.id) && cardsList.find((y) => key(y) === c)?.column === x.col.id)) : [];
    rows.forEach((x) => { x.sel.value = key(owner(x)); setRow(x, 'correct'); if (missed.includes(x)) x.el.dataset.shown = 'true'; });
    zones.setFeedback(missed.length ? { state: 'neutral', verdict: ui.feedback.revealedPlaces, text: owner(missed[0]).feedback.correct } : { state: 'correct', text: ui.feedback.allPlaced });
    finish(false);
  }
}

/* ---------- close (S22), Focus by analogy, two steps ---------- */
function close(ctx) {
  const { screen, ui, zones, content } = ctx;
  const s2 = screen.step2;
  const cards = screen.options.map((o, i) => h('button', { class: 'w-opt w-ans w-takeaway', type: 'button', 'aria-pressed': 'false', dataset: { id: o.id, letter: letter(i) } },
    h('span', { class: 'w-opt-mark w-ans-mark' }), h('span', { class: 'w-opt-label' }, o.label)));
  const step1 = h('div', { class: 'w-takeaways', role: 'group', 'aria-labelledby': 'w-instruction', dataset: { interaction: '' } }, cards);
  arrowNav(step1);
  const homework = newTabLink(ctx, resolveLink(content, s2.homework.href), ui.buttons.openHomework, 'homework');
  const download = h('button', { class: 'w-btn w-btn-ghost', type: 'button', dataset: { action: 'download' } }, h('span', {}, ui.buttons.downloadRecord));
  const finish = h('button', { class: 'w-btn w-btn-primary', type: 'button', dataset: { action: 'finish' } }, ui.buttons.finishLesson); // (FX4: the step's main action)
  const line = (part) => h('p', { class: 'w-close-line' }, h('span', {}, part.text));
  const step2 = h('div', { class: 'w-close2', dataset: { interaction: '' }, hidden: true }, line(s2.homework),
    h('div', { class: 'w-close-actions' }, homework, download, finish));
  // NL4: Stage. The bridge line on the case card over the chapter photo (the visual anchor, shown from
  // the start); the panel right holds the two steps
  layout(ctx, 'stage-decision',
    h('figure', { class: 'w-case-card w-bridge-card' }, h('p', { class: 'w-bridge' }, icon(s2.bridge.icon, { size: 30.72 }), h('span', { class: 'w-case-line' }, s2.bridge.text))),
    h('section', { class: 'w-sheet w-sheet-right w-sheet-50 w-close-panel' }, zones.instruction, step1, step2, zones.band));
  zones.setFeedback({ state: 'hint', text: screen.hint });

  let confirm = false;
  // FX2 G: Next stays locked until Finish lesson, then opens the closing screen (END)
  function toStep2(focus) {
    step1.hidden = true;
    step2.hidden = false;
    // FX4 (Chapter 7): step 2 has its own heading: the PDF map is the deliverable
    if (s2.instruction) zones.instruction.textContent = s2.instruction;
    ctx.lockNext(ui.footer.locked.finish, ui.footer.need.finish);
    zones.setFeedback({ state: 'hint', text: screen.hint });
    if (focus) homework.focus();
  }
  function done(focus) {
    finish.setAttribute('aria-disabled', 'true');
    zones.setFeedback({ state: 'neutral', text: ui.finished });
    ctx.unlockNext({ focus });
  }
  cards.forEach((b, i) => b.addEventListener('click', () => {
    cards.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    zones.setFeedback({ state: 'neutral', text: screen.options[i].feedback });
    ctx.answer({ trackingId: screen.tracking[0].id, response: letter(i), result: 'neutral' });
    ctx.flags.set('take', screen.options[i].id);
    ctx.unlockNext({ focus: true, onNext: () => toStep2(true), upNext: '' });
  }));
  homework.addEventListener('click', () => ctx.flags.set('hw', 1));
  download.addEventListener('click', () => {
    const a = h('a', { href: URL.createObjectURL(new Blob([lessonRecord(ctx)], { type: 'text/html' })), download: ui.record.fileName, hidden: true });
    document.body.append(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    ctx.flags.set('dl', 1);
    zones.setFeedback({ state: 'neutral', text: s2.feedback.download });
  });
  finish.addEventListener('click', () => {
    if (ctx.finished()) return;
    // (FX4, Chapter 7: the workbook PDF is the deliverable and the record secondary, so Finish no longer
    // asks to download it first)
    if (s2.confirmFinish && !ctx.flags.get('dl') && !confirm) { confirm = true; zones.setFeedback({ state: 'notice', text: s2.feedback.finishConfirm }); return; }
    ctx.finishLesson();
    ctx.complete();
    done(true);
    ctx.next(); // QA1: one action finishes the lesson and opens the closing screen (END)
  });

  const took = ctx.flags.get('take');
  if (took) cards.forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.id === took)));
  if (ctx.finished()) { toStep2(false); done(false); }
  else if (took) {
    // QA1: back on the screen, the takeaway shows as picked with its line
    zones.setFeedback({ state: 'neutral', text: screen.options.find((o) => o.id === took).feedback });
    ctx.unlockNext({ focus: false, onNext: () => toStep2(true), upNext: '' });
  }
}

// The downloadable lesson record (S22): a small self-contained HTML page with the case title, the
// Chapter 2 sketch, the Chapter 4 notes (could fit AI / stays with a person), the first metric (S12B:
// baseline, target, date; NL4), the self-check answers (S20) and the biggest risk (S20B), the S22
// takeaway, and the knowledge check score with its attempt number (NL4). Every label comes from ui.record (the parts'
// names from the screens' fields). Which screens hold each part is the content's (screen.record: { caseKey,
// sketch, notes, metric, selfCheck, risk, check, result }: store key and screen ids; the kit names no screen id).
function lessonRecord(ctx) {
  const { ui, content } = ctx;
  const r = ui.record;
  const R = ctx.screen.record || {};
  const byId = (id) => content.screens.find((s) => s.id === id);
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const s20 = byId(R.selfCheck) || { rows: [] };
  const s20b = byId(R.risk) || { options: [] };
  const ans = ctx.flagsOf(R.selfCheck).ans || {};
  const sc = ctx.score();
  const val = (v) => esc(v || r.empty);
  const rows = s20.rows.map((q) => `<tr><td>${esc(q.text)}</td><td>${val(ans[q.id] && ui.buttons[ans[q.id]])}</td></tr>`).join('');
  const chip = s20b.options.find((c) => c.id === ctx.flagsOf(R.risk).pick);
  // the takeaway picked on S22 (QA 26 Oct 2026)
  const take = ctx.screen.options.find((o) => o.id === ctx.flags.get('take'));
  // one row per part of a screen's fields (the S08B sketch, the S17B notes, the S12B metric)
  const rowsOf = (id) => (byId(id)?.fields || []).map((f) => `<tr><td>${esc(f.label)}</td><td>${val(ctx.store.get(f.store))}</td></tr>`).join('');
  const sketch = rowsOf(R.sketch);
  const notes = rowsOf(R.notes);
  const metric = rowsOf(R.metric);
  const score = sc.raw === null ? r.empty : fmt(r.scoreLine, { x: sc.x, n: sc.n, p: sc.raw, a: ctx.attempt(), pass: content.lesson.completion.passMark });
  // the check item by item (QA1): S21R's short name for each item (stemB on a version b retake) and its
  // first answer in this attempt
  const vb = ctx.checkVersion() === 'b';
  const s21r = byId(R.result) || { missed: [] };
  const items = sc.raw === null || !byId(R.check) ? '' : byId(R.check).items.map((it) => {
    const m = (s21r.missed || []).find((x) => x.item === it.id) || {};
    const res = ctx.firstAnswer(vb && it.b ? it.b.trackingId : it.trackingId)?.result;
    return `<tr><td>${esc(vb && m.stemB ? m.stemB : m.stem)}</td><td>${esc(res === 'correct' ? r.itemRight : res ? r.itemMissed : r.empty)}</td></tr>`;
  }).join('');
  return `<!DOCTYPE html><html lang="${esc(content.lesson.lang)}"><head><meta charset="UTF-8"><title>${esc(r.heading)}: ${esc(content.lesson.title)}</title>`
    + '<style>body{font:16px/1.5 Assistant,Arial,sans-serif;color:#16293A;max-width:720px;margin:40px auto;padding:0 20px}h1,h2{color:#255777}'
    + 'td{padding:6px 12px 6px 0;vertical-align:top;border-bottom:1px solid #E2DED6}table{border-collapse:collapse;width:100%}</style></head><body>'
    + `<h1>${esc(r.heading)}</h1><p>${esc(content.lesson.program)} · ${esc(content.lesson.module)} · ${esc(content.lesson.title)}</p>`
    + `<p>${esc(r.date)}: ${esc(new Date().toISOString().slice(0, 10))}</p>`
    + `<h2>${esc(r.caseTitle)}</h2><p>${val(R.caseKey ? ctx.store.get(R.caseKey) : '')}</p>`
    + `<h2>${esc(r.sketch)}</h2><table>${sketch}</table>`
    + `<h2>${esc(r.notes)}</h2><table>${notes}</table>`
    + `<h2>${esc(r.metric)}</h2><table>${metric}</table>`
    + `<h2>${esc(r.selfCheck)}</h2><table>${rows}<tr><td>${esc(r.risk)}</td><td>${val(chip && chip.label)}</td></tr></table>`
    + `<h2>${esc(r.takeaway)}</h2><p>${val(take && take.label)}</p>`
    + `<h2>${esc(r.score)}</h2><p>${esc(score)}</p>${items ? `<table>${items}</table>` : ''}</body></html>`;
}

/* ---------- kit 0.3.1 (KIT-FIX-PLAN A4): figure, table, scene, the decision's one standard panel with a part beside it ----------
   All three keep the standard panel (stage.js frame kind 'panel', centred in the region): the context tag, the heading,
   the answers stacked (radio), Check in the band row, the feedback card attached under the answers. One try (INT-01),
   every wrong option its own feedback; tracking[0] is the choice. screen.neutral (or a tracking entry with result
   "neutral"): a guess, not scored: any pick is fine, the pick can change, no Check, the feedback card says the answer
   (screen.feedback { verdict, text }); this is warmup's look and flow (intro.js warmup with a figure uses it).
     figure  a picture of the fact beside the panel: screen.figure { kind: 'image' | 'bars' | 'people', title, kicker,
             caption, alt (the picture in words), src, position (image: a picture or an SVG drawing), bars [{ label,
             value, tone: 'teal'|'navy'|'muted', mark }] + unit (a bar chart drawn from the data), total, lit, keep, cols
             (people: a grid of small people, lit = the part the question gives, keep = the part the answer shows),
             legend [lit, rest], after { title, mark, caption } (what the figure says once answered) }
     table   the rows of a table are the answers: screen.table { head: [column names], label (screen readers) } and
             each option's cells (options[].cells: [first column, ...]; options[].label is the row's name for the
             review and the LMS); the rows stack in the panel, a radio in front of each
     scene   a photo and one speech line beside the panel: screen.speaker { photo: { src, position, alt }, name, role,
             line } (the line in a speech bubble on the photo's card; the person speaks, the learner decides) */
const SVGNS = 'http://www.w3.org/2000/svg';
const svgOf = (name, attrs = {}) => { const e = document.createElementNS(SVGNS, name); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v)); return e; };
const isNeutral = (screen) => !!screen.neutral || screen.tracking?.[0]?.result === 'neutral';
// (kit 0.3.2: shortAnswers, the two-by-two answers beside a figure, is gone: Noy, 8 Dec 2026, the answers stay stacked,
// one a row, as in EAI M2 L5's approved guessFigure; base.css "kit 0.3.2" fits them by the figure's share and the heading)

// the figure beside the panel (decision figure, warmup with a figure). Returns { el, reveal(animate) }
export function figureCard(f) {
  if (!f) return null;
  const kind = f.kind || (f.bars ? 'bars' : f.total ? 'people' : 'image');
  const title = f.title ? h('p', { class: 'w-dfig-title' }, f.title) : null;
  const caption = f.caption || f.legend ? h('p', { class: 'w-dfig-caption' }, f.legend ? f.legend.map((t, i) => h('span', { class: 'w-dfig-key', dataset: { kind: i ? 'rest' : 'lit' } }, t)) : f.caption) : null;
  let art = null;
  if (kind === 'image' && f.src) {
    art = h('img', { class: 'w-dfig-img', src: f.src, alt: '' });
    if (f.position) art.style.objectPosition = f.position;
  } else if (kind === 'bars' && Array.isArray(f.bars)) {
    const max = Math.max(1e-9, ...f.bars.map((b) => b.value));
    const W = 360, rowH = 44, H = f.bars.length * rowH;
    art = svgOf('svg', { class: 'w-dfig-bars', viewBox: `0 0 ${W} ${H}`, 'aria-hidden': 'true' });
    f.bars.forEach((b, i) => {
      const y = i * rowH, w = Math.max(4, (b.value / max) * (W - 150));
      const lab = svgOf('text', { class: 'w-dfig-bar-label', x: 0, y: y + 27 }); lab.textContent = b.label;
      const bar = svgOf('rect', { class: 'w-dfig-bar', x: 110, y: y + 10, width: w, height: 24, rx: 6, 'data-tone': b.tone || 'teal', 'data-mark': b.mark ? 'true' : 'false' });
      bar.style.setProperty('--d', i * 120 + 'ms');
      const val = svgOf('text', { class: 'w-dfig-bar-value', x: 110 + w + 8, y: y + 27 }); val.textContent = String(b.value) + (f.unit || '');
      art.append(lab, bar, val);
    });
  } else if (kind === 'people' && f.total) {
    const cols = f.cols || 20, rows = Math.ceil(f.total / cols), dx = 24.6, dy = 42;
    art = svgOf('svg', { class: 'w-dfig-people', viewBox: `0 0 ${cols * dx} ${rows * dy}`, 'aria-hidden': 'true' });
    for (let i = 0; i < f.total; i++) {
      const x = dx / 2 + (i % cols) * dx, y = 10 + Math.floor(i / cols) * dy;
      const g = svgOf('g', { class: 'w-dfig-p', 'data-kind': i < (f.keep || 0) ? 'keep' : i < (f.lit || 0) ? 'lit' : 'rest' });
      g.append(svgOf('circle', { cx: x, cy: y, r: 5.5 }), svgOf('path', { d: `M${x - 8} ${y + 24} v-5 a8 8 0 0 1 16 0 v5 z` }));
      g.style.setProperty('--d', i * 9 + 'ms'); // (the dimming runs row by row, so the eye follows it to the few that stay)
      art.append(g);
    }
  }
  const el = h('figure', { class: 'w-glass w-dfig', role: 'img', 'aria-label': f.alt || f.label || f.title || '', dataset: { kind, state: 'before' } },
    f.kicker ? h('p', { class: 'w-dfig-kicker' }, f.kicker) : null, title, art, caption);
  const reveal = (animate) => {
    if (el.dataset.state === 'after') return;
    el.dataset.motion = animate ? 'on' : 'off';
    el.dataset.state = 'after';
    const a = f.after || {};
    if (a.title && title) title.replaceChildren(...(a.mark && a.title.includes(a.mark) ? [a.title.replace(a.mark, '').trimEnd() + ' ', h('mark', { class: 'w-dfig-mark' }, a.mark)] : [a.title]));
    if (a.caption && caption) caption.replaceChildren(a.caption);
  };
  return { el, reveal };
}

// the photo and the speech line beside the panel (decision scene)
function speakerCard(sp) {
  if (!sp) return null;
  const img = sp.photo?.src ? h('img', { class: 'w-scene-photo-img', src: sp.photo.src, alt: sp.photo.alt || '' }) : null;
  if (img && sp.photo.position) img.style.objectPosition = sp.photo.position;
  return h('figure', { class: 'w-scene-card' }, img,
    h('blockquote', { class: 'w-scene-bubble' }, h('p', {}, sp.line)),
    h('figcaption', { class: 'w-scene-who' }, h('b', {}, sp.name), sp.role ? ' · ' + sp.role : ''));
}

// a guess (not scored): any pick, changeable, no Check; the feedback card says the answer. btns: the answer cards
export function guessFlow(ctx, btns, { list = ctx.screen.options, onPick = () => {} } = {}) {
  const { screen, ui, zones } = ctx;
  const trackingId = screen.tracking[0].id;
  btns.forEach((b) => { b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', 'false'); b.removeAttribute('aria-pressed'); });
  const show = (i, focus, animate) => {
    btns.forEach((b, j) => { b.setAttribute('aria-checked', String(i === j)); b.setAttribute('aria-pressed', String(i === j)); });
    const fb = screen.feedback || {};
    zones.setFeedback({ state: 'guess', verdict: fb.verdict, text: list[i].feedback || fb.text });
    onPick(i, animate);
    ctx.unlockNext({ focus });
  };
  btns.forEach((b, i) => b.addEventListener('click', () => {
    if (b.getAttribute('aria-checked') === 'true') return; // (the same guess again is not a new answer)
    ctx.answer({ trackingId, response: letter(i), result: 'neutral' });
    ctx.flags.set('p', list[i].id);
    ctx.complete();
    show(i, true, true);
  }));
  const was = list.findIndex((o) => o.id === ctx.flags.get('p'));
  if (was >= 0) show(was, false, false);
  else if (ctx.revisit) ctx.complete();
  void ui;
}

// the shared panel: head (context tag, h1, a chip in the head's tools), the answers, the band at the panel's foot
function panelScreen(ctx, name, { aside = null, body, tools = null }) {
  const { screen, zones } = ctx;
  ctx.shell({ name, panel: 'light', aside, head: { context: screen.context || screen.panel?.title || null, tools }, body });
  zones.setHintVisible(false); // (the hint stays for screen readers; the panel shows no hint line)
  zones.setFeedback({ state: 'hint', text: screen.hint });
}

function figureVariant(ctx) {
  const { screen } = ctx;
  const fig = figureCard(screen.figure);
  const { group, btns } = options(ctx, 'radio', { cols: 1 }); // (kit 0.3.2: always stacked, never two by two)
  const chip = screen.panel?.chip ? h('span', { class: 'w-chip-guess' }, screen.panel.chip) : null;
  panelScreen(ctx, 'decision-figure', { aside: fig?.el, body: group, tools: chip });
  if (isNeutral(screen)) guessFlow(ctx, btns, { onPick: (i, animate) => fig?.reveal(animate) });
  else oneQuestion(ctx, btns, { onSolved: () => fig?.reveal(!ctx.revisit) });
}

function tableVariant(ctx) {
  const { screen, ui, content } = ctx;
  const t = screen.table || {};
  const n = Math.max(t.head?.length || 0, ...screen.options.map((o) => (o.cells || [o.label]).length));
  const cols = `repeat(${n}, minmax(0, 1fr))`;
  const headRowEl = t.head ? h('div', { class: 'w-trow-head', 'aria-hidden': 'true' }, h('span', { class: 'w-trow-mark-sp' }), t.head.map((c) => h('span', {}, c))) : null;
  const btns = screen.options.map((o, i) => {
    const cells = o.cells || [o.label];
    // (the row reads as one answer: its cells in order, with the column names for screen readers)
    return h('button', { class: 'w-opt w-ans w-trow', type: 'button', dataset: { id: o.id, letter: letter(i) } },
      h('span', { class: 'w-opt-mark w-ans-mark' }),
      h('span', { class: 'w-opt-label w-trow-cells' }, cells.map((c, k) => h('span', { class: 'w-trow-cell' }, t.head?.[k] ? h('span', { class: 'w-sr-only' }, t.head[k] + ': ') : null, c))));
  });
  const group = h('div', { class: 'w-options w-ans-list w-ans-cols-1 w-trows', role: 'group', 'aria-labelledby': 'w-instruction', dataset: { interaction: '' } }, btns);
  // (the columns as a custom property, set through the CSSOM: the strict CSP refuses style attributes)
  [headRowEl, group].forEach((el) => el?.style.setProperty('--t-cols', cols));
  arrowNav(group);
  panelScreen(ctx, 'decision-table', { body: [headRowEl, group].filter(Boolean) });
  void ui; void content;
  if (isNeutral(screen)) guessFlow(ctx, btns);
  else oneQuestion(ctx, btns);
}

function sceneVariant(ctx) {
  const { screen } = ctx;
  const { group, btns } = options(ctx, 'radio', { cols: 1 });
  panelScreen(ctx, 'decision-scene', { aside: speakerCard(screen.speaker), body: group });
  if (isNeutral(screen)) guessFlow(ctx, btns);
  else oneQuestion(ctx, btns);
}