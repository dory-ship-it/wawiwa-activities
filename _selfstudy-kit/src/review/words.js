// Word counts by the storyboard rule, shared by tools/check.mjs (the build check) and the review
// mode (src/review/toolbar.js, review.html), so both always show the same numbers.
//   on-screen words per screen view at most 45; every hint, feedback line and pause marker at most 25;
//   the instruction line (h1), buttons and the memo's header label are excluded.
// Pure functions over the content JSON: no DOM, no Node.
import { stationLine } from '../util.js?v=c6cd176a';
export const MAX_SCREEN_WORDS = 45, MAX_FEEDBACK_WORDS = 25;
// FX4 (Dor's pilot, 5 Nov 2026): a practice screen (anything the learner answers or fills in) has at most
// 35 words, its answer options NOT counted (choice labels and their lines, cards to sort, labels and flags
// to place, tiles, the check's options); presentation screens keep 45. Feedback lines: 20 at most.
export const MAX_PRACTICE_WORDS = 35, MAX_FEEDBACK_FX4 = 20;
const PRESENTING = ['title', 'moduleMap', 'goals', 'opener', 'deliverable', 'concept', 'keyParts', 'keyColumns', 'video', 'podcastStage', 'revealGame', 'result', 'end', 'closing'];
export const isPractice = (s) => !s.presentation && !PRESENTING.includes(s.template) && !(s.template === 'bpmn' && s.variant === 'key');
// DM M2 L2: a screen whose slide text is kept word for word by the work order may state its own limit and the
// reason (screen.words: { max, why }); tools/check.mjs lists every such screen as a WARNING for Noy
export const standardLimit = (s) => (isPractice(s) ? MAX_PRACTICE_WORDS : MAX_SCREEN_WORDS);
export const limitOf = (s) => Math.max(standardLimit(s), s.words?.max || 0);

export const words = (s) => String(s ?? '').split(/\s+/).filter((w) => /[A-Za-z0-9]/.test(w)).length;
const sum = (list) => list.reduce((n, t) => n + words(t), 0);

// on-screen text of one stage (top / middle / bottom), whatever the kind
const stageText = (stage = {}) => Object.values(stage).flatMap((p) => [p.eyebrow, p.text, p.label, p.context, p.chip?.text, p.help?.text?.split('?')[0], ...(p.bubbles || []), ...(p.items || []).map((x) => x.text)]);
const fieldText = (fields = []) => fields.flatMap((f) => [f.label, f.placeholder]);
// an explain band (NL3): its label and items, or its one term and definition
const bandText = (b) => (!b ? [] : typeof b === 'string' ? [b] : b.items ? [b.label, ...b.items.flatMap((x) => (typeof x === 'object' ? [x.term, x.text] : [x]))] : [b.term, b.text]);

// kit 0.3.0: a lesson's own template reports its words (the template object's words(screen, { opt, content })), so it
// is counted like a kit type (before 0.3.0 it counted 0). It returns its views, [[name, [strings]], ...], or one flat
// list of strings (one view, named by the screen id). The h1 and buttons are left out, as everywhere; answer options go
// through opt(), so a practice screen does not count them. Registered by src/engine.js (lessonTemplates) in the browser
// and by tools/kit.mjs (lessonWords) in Node.
const LESSON_WORDS = {};
export const registerWords = (template, fn) => { LESSON_WORDS[template] = fn; };
export const hasWords = (template) => typeof LESSON_WORDS[template] === 'function';

// One entry per view the learner sees at once on screen s: [name, strings on screen]
export function screenViews(s, content, { options = true } = {}) {
  // opt(list): answer options, left out of a practice screen's count (FX4)
  const opt = (list) => (options ? list : []);
  if (LESSON_WORDS[s.template]) {
    const v = LESSON_WORDS[s.template](s, { opt, content }) || [];
    return v.length && Array.isArray(v[0]) && typeof v[0][0] === 'string' && Array.isArray(v[0][1]) ? v : [[s.id, v.flat(Infinity)]];
  }
  // DM M2 L2 templates (src/templates/dm.js). Buttons and the h1 are excluded, as everywhere; chips to choose
  // are answer options (opt); a learner's own answers are not counted.
  if (s.template === 'bring') return [[s.id + ' all rows open', [s.eyebrow, ...s.head, ...s.rows.flatMap((r) => [r.bring, r.becomes, r.keyLine])]]];
  if (s.template === 'workbookStop') return [[s.id, [s.line, s.again]]];
  if (s.template === 'questionTiles') {
    const qs = s.tiles.map((t) => t.question);
    return [...s.tiles.map((t) => [s.id + ' tile ' + t.n + ' open', [s.eyebrow, ...qs, t.note, t.text, ...opt((t.options || []).map((o) => o.label))]]),
      [s.id + ' done', [s.eyebrow, ...qs, s.closing.keyLine, s.closing.ifMissing?.text]]];
  }
  if (s.template === 'questionCards') {
    const qs = s.cards.map((c) => c.question);
    return [[s.id, [s.eyebrow, s.band, ...qs]], [s.id + ' all marked', [s.eyebrow, s.band, ...qs, ...s.cards.map((c) => c.where), s.closing.keyLine, s.closing.ifGap]]];
  }
  if (s.template === 'dimensionMap') {
    const names = s.dimensions.map((d) => d.name);
    return [...s.dimensions.map((d) => [s.id + ' map, ' + d.id, [...names, d.n, d.name, d.question]]),
      // (the detail view shows the list of names only with screen.showList)
      ...s.dimensions.map((d) => [s.id + ' detail ' + d.id, [...(s.showList ? names : []), d.n, d.name, d.question, content.ui.dm.values, ...d.values, content.ui.dm.insight, d.insight, s.keyLine]])];
  }
  if (s.template === 'goalCards') return s.goals.map((g) => [s.id + ' ' + g.id + ' open', [s.eyebrow, ...s.goals.flatMap((x) => [x.n, x.title]), g.text, g.keyLine]]);
  if (s.template === 'closing') return [[s.id, [...(s.questions || []), s.keyLine, s.line, ...(s.board?.nodes || []).map((n) => n.title)]]];
  // Phase 2 templates (src/templates/dm2.js)
  if (s.template === 'checklist') return [[s.id, [s.eyebrow, ...s.challenges.map((x) => x.text)]], [s.id + ' done', [s.eyebrow, ...s.challenges.map((x) => x.text), s.closing.keyLine]]];
  if (s.template === 'revealTable') return [[s.id + ' all rows open', [s.eyebrow, ...s.head, ...s.rows.flatMap((r) => [r.channel, r.does, r.taught]), s.keyLine, s.small]]];
  if (s.template === 'quiz') return s.situations.map((x) => [`${s.id} ${x.id}`, [x.text, ...opt(x.options.map((o) => o.label))]]);
  if (s.template === 'client') return s.situations.map((x) => [`${s.id} ${x.id}`, [s.lead, x.text, x.why, ...opt(x.options.map((o) => o.label))]]);
  if (s.template === 'stages') return [[s.id, [s.eyebrow, ...s.stages, ...(s.box ? [s.box.label, s.box.keyLine, ...s.box.lines] : []), ...(s.board?.nodes || []).map((n) => n.title)]]];
  if (s.template === 'builder') return [[s.id + ' all filled', [s.eyebrow, ...s.columns.flatMap((c) => [c.label, c.chip]), ...s.rows.flat(), s.total.label, s.total.value]]];
  if (s.template === 'caseFile') {
    const file = [s.eyebrow, s.title, ...s.facts], a = s.answer;
    return [[s.id + ' question', [...file, s.second, ...opt(s.options.map((o) => o.label))]],
      [s.id + ' answer', [...file, a.title, ...a.bullets, a.keyLine, a.compare?.label, ...(a.compare?.items || []), a.small]]];
  }
  if (s.template === 'twoCols') return [[s.id, [...s.cols.flatMap((c) => [c.title, c.text]), s.keyLine]]];
  if (s.template === 'podcast') return [[s.id, [s.eyebrow, ...s.observations]]];
  // kit 0.2.10: the podcast stage's points, names and sentences are the film's own cards (its cue file, like its captions):
  // not counted; the screen itself adds its eyebrow only
  if (s.template === 'podcastStage') return [[s.id, [s.eyebrow]]];
  // kit 0.2.11: the reveal game: the game (the items' names on it), then one view per open card (its number, name and
  // parts with their labels; the media's own drawn words are not counted). The summary table after the last card
  // repeats the cards' own words (a recap of what was just read): not counted again
  // kit 0.3.7: memory pairs: the board (the words on the cards), then one view per pair's card (the test, both words with
  // their kicker, output and example, the mistake); the summary repeats them (not counted again)
  if (s.template === 'revealGame' && s.mechanic === 'memory') {
    return [[s.id, [s.context, s.lead, ...s.items.flatMap((it) => it.faces || [])]],
      ...s.items.map((it) => [`${s.id} card ${it.id}`, [it.n, it.name, it.test, ...(it.pair || []).flatMap((p) => [p.kicker, p.word, p.output, p.example]), it.mistake]])];
  }
  // kit 0.3.10: the case card: what this step adds: the line over the card, the fields' labels, the note. The card's own
  // frame (its tab, steps, case box and save note) is the same on every step, like the menu: not counted again
  if (s.template === 'caseCard') {
    const C = content.card || { rows: [] };
    const R = Object.fromEntries((C.rows || []).map((r) => [r.id, r]));
    return [[s.id, [s.intro || C.back, ...(s.fill || []).map((f) => R[f.row]?.label), s.note]]];
  }
  // kit 0.3.7: the table that opens: every column (or row) and mark open
  if (s.template === 'openTable') {
    const list = (s.variant === 'rows' ? s.rows : s.columns) || [];
    const line = (l) => (typeof l === 'string' ? l : [l.lead, l.text].filter(Boolean).join(' '));
    return [[s.id + ' all open', [s.context, s.lead, ...list.flatMap((c) => [c.name, ...(c.lines || []).map(line)]), s.keyLine]],
      ...(s.marks || []).map((m) => [`${s.id} mark ${m.id}`, [s.context, ...list.flatMap((c) => [c.name, ...(c.lines || []).map(line)]), m.title, ...(m.lines || []).map(line)]])];
  }
  if (s.template === 'revealGame') {
    const parts = s.parts || [{ key: 'text' }];
    return [[s.id, s.items.map((it) => it.name)],
      ...s.items.map((it) => [`${s.id} card ${it.id}`, [it.n, it.name, ...parts.flatMap((p) => (it[p.key] == null ? [] : [p.label, ...[].concat(it[p.key])]))]])];
  }
  // the call's lines are its captions (as a film's captions, they are not counted): the screen itself shows the caller only
  if (s.template === 'call') return [[s.id, [s.eyebrow, s.call.caller]]];
  if (s.template === 'poll') return [[s.id, [s.eyebrow, s.quote, ...(s.list || []), ...opt(s.options.map((o) => o.label))]],
    [s.id + ' chosen', [s.eyebrow, s.quote, ...(s.list || []), s.keyLine, s.after?.title, s.after?.text, s.after?.coach, ...opt(s.options.map((o) => o.label))]]];
  if (s.template === 'funnelCalc') return [[s.id, [s.eyebrow, ...s.lines, ...s.stages.flatMap((x) => [x.n, x.name, x.sub, String(x.rate)]), s.stepper.label, s.ratesLabel, s.keyLine]]];
  if (s.template === 'dataTable') return s.situations.map((x, k) => [`${s.id} ${x.id}`, [s.eyebrow, x.text, ...s.head, ...s.rows.flat(), ...s.total, k === s.situations.length - 1 ? s.keyLine : null]]);
  if (s.template === 'infographic') return s.right.map((r) => [`${s.id} ${r.id} open`, [s.eyebrow, s.strip.label, ...s.strip.items, content.ui.dm.research, content.ui.dm.plan, ...s.left.flatMap((l) => [l.title, l.sub]), ...s.right.map((x) => x.title), content.ui.dm.comesFrom, r.title, r.text, s.keyLine]]);
  if (s.template === 'homeStop') return [[s.id, [s.eyebrow, ...s.steps, s.keyLine, s.line]]];
  if (s.template === 'video') return [[s.id, [s.showTitle === false ? '' : s.title, s.guidingQuestion]], ...(s.stops || []).map((st) => [`${s.id} ${st.id}`, [st.question, ...opt(st.options.map((o) => o.label))]])];
  // FX4: S19 in three screens: the brief (S19A), the back question (S19C)
  if (s.template === 'handoff' && s.variant === 'brief') return [[s.id, [s.eyebrow, s.chip, s.text, ...s.steps.map((x) => x.text)]]];
  if (s.template === 'handoff' && s.variant === 'back') return [[s.id, [s.text, s.notYetLine]]];
  if (s.template === 'handoff') {
    const partText = (c) => [c.label, c.chip, ...(content.screens.find((x) => x.id === c.from)?.fields || []).map((f) => f.label)];
    return [[s.id, [s.eyebrow, s.chip, ...(s.steps || []).map((x) => x.text), ...(s.preview?.fields || []), s.copyCards.label, ...s.copyCards.cards.flatMap(partText), s.returnLine, s.privacy.text]]];
  }
  if (s.template === 'handoff-old') {
    // NL4 S19 (document view): the brief, the workbook preview's eight field names, the four copy cards
    // (their names, part names and field chips; the learner's own text not counted), the return line
    const partText = (c) => [c.label, c.chip, ...(content.screens.find((x) => x.id === c.from)?.fields || []).map((f) => f.label)];
    return [[s.id, [s.eyebrow, s.chip, ...s.steps.map((x) => x.text), ...s.preview.fields, s.copyCards.label, ...s.copyCards.cards.flatMap(partText), s.returnLine, s.privacy.text]]];
  }
  // NL4 S20: the context line, the three questions (and the fix line); S20B: the five mistakes with their definitions, the note
  if (s.variant === 'selfcheck') return [[s.id, [...stageText(s.stage), ...s.rows.map((r) => r.text), s.fixLine]]];
  // (v2 S01: with its context line and the "Addressed today" chips shown after the pick)
  if (s.variant === 'risk') return [[s.id, [...stageText(s.stage), ...opt(s.options.flatMap((o) => [o.label, o.sub])), s.strip, ...s.options.filter((o) => o.today).map(() => s.todayChip)]]];
  // NL4 S21R, its fullest state (not passed, all five missed): the chip, its line, each missed item's
  // stem and line (FX2 H1: the short stem; the "Review Chapter N" links are buttons, excluded as everywhere)
  if (s.template === 'result') {
    // (kit 0.2.0, K6: the rows are one per chapter with misses, made of the chapter names and the kit's words
    // "Chapter N", "n missed", "Review": not counted, like the menu and the buttons)
    return [[`${s.id} passed`, [s.passNote, s.passed?.chip, s.passed?.text]],
      [`${s.id} not passed`, [s.passNote, s.notPassed?.chip, s.notPassed?.text]]];
  }
  // FX2 G END: the line under the big line, the status chip and its hint, the next-step line (logo, h1, link excluded)
  if (s.template === 'end') return [[`${s.id} passed`, [s.sub, s.passed.chip, s.next]], [`${s.id} not passed`, [s.sub, s.notPassed.chip, s.notPassed.hint, s.next]]];
  // R2 templates
  if (s.variant === 'fill') return [[s.id, [s.situation.text, ...s.fieldRows.flatMap((f) => [f.label, f.value]), ...opt(s.options.map((o) => o.label))]]];
  if (s.variant === 'metric') return [[s.id, [s.context, ...bandText(s.band), s.field.label, ...opt(s.options.map((o) => o.label)), s.slotsTitle, ...s.slots.map((x) => x.label)]]];
  // R3 templates
  // (FX3: each item's version b too)
  if (s.template === 'check') return s.items.flatMap((it) => [it, ...(it.b ? [{ ...it, ...it.b, id: it.id + 'b' }] : [])])
    .map((it) => [`${s.id} ${it.id}`, it.kind === 'tiles' ? [it.instruction, ...opt(it.tiles.flatMap((t) => [String(t.n), t.text]))] : [it.stem, ...opt(it.options.map((o) => o.label))]]);
  // (NL4: the bridge line stays on the case card over the photo in both steps)
  if (s.variant === 'close') return [[`${s.id} step1`, [s.step2.bridge.text, ...opt(s.options.map((o) => o.label))]], [`${s.id} step2`, [s.step2.bridge.text, s.step2.homework.text]]];
  if (s.variant === 'pick') return s.tiles.map((t) => [`${s.id} tile ${t.n} open`, [...s.tiles.flatMap((x) => [String(x.n), x.title]), s.question, t.text]]);
  if (s.template === 'bpmn') {
    const dg = content.diagrams[s.diagram];
    const drawn = [...dg.lanes.map((l) => l.label), ...dg.nodes.map((n) => n.label), ...dg.edges.map((e) => e.label)];
    if (s.variant === 'key') return [[s.id, [s.label, s.text, ...drawn, ...s.key.map((k) => k.text)]]];
    // labels: the drop chips until each label is placed (then the label sits there): the label texts once
    return [[s.id, [...drawn, ...opt(s.labels.map((l) => l.text))]]];
  }
  if (s.variant === 'tiles') {
    const nums = s.tiles.map((t) => String(t.n));
    // NL2: the open tile shows its title and definition; when answering, the question is the heading
    // (excluded) and its hint the line under it
    return [...s.tiles.map((t) => [`${s.id} tile ${t.n} open`, [...opt(nums), ...opt(s.tiles.map((x) => x.title)), t.back]]),
      [`${s.id} answering`, [...opt(nums), ...opt(s.tiles.map((t) => t.title))]]];
  }
  // Round 4 templates (instruction h1 and buttons excluded, as everywhere)
  if (s.template === 'title') return [[s.id, [s.program, s.kicker, s.sub, s.quote]]];
  if (s.template === 'moduleMap') {
    // the open lesson's panel shows its own line only (its title already sits on the open tab)
    const stations = s.stations.flatMap((x) => [x.kicker, x.title, x.format]); // (kit 0.3.1: the format tag)
    // (kit 0.3.37: with the status word the kit writes before the text)
    return s.stations.map((x, i) => { const l = stationLine(s.stations, i, content.ui.moduleMap); return [`${s.id} ${x.id} open`, [s.eyebrow, s.line, ...stations, content.ui.moduleMap.today, l.word, l.text]]; });
  }
  if (s.template === 'goals') return [[s.id, [s.eyebrow, s.deliverable.label, s.deliverable.text, ...s.goals.map((g) => g.label)]]];
  // v2 chapter opener: the line under the h1 and every stop (name and line)
  if (s.template === 'opener') return [[s.id, [s.label, s.lead, ...(s.points || []).flatMap((x) => [x.title, x.text]), s.end]]];
  // v2 O3: the label, the line, the two parts (name and line), the foot line
  if (s.template === 'deliverable') return [[s.id, [s.label, s.text, ...s.parts.flatMap((p) => [p.title, p.text]), s.foot?.text]]];
  if (s.template === 'warmup') return [[s.id, [s.panel.title, s.panel.chip, s.panel.text, s.panel.foot, ...opt(s.options.map((o) => o.label))]]];
  if (s.template === 'concept') return [[s.id, [s.label, s.topic, s.text, ...s.figures.flatMap((f) => [f.label, f.chip, f.caption]), s.evidence.text, ...(s.evidence.items || []).flatMap((x) => [x.source, x.text]), s.evidence.source]]];
  // NL2 templates
  // sort deck: every placed card stays on screen in its column, with the current card on the deck
  // (NL3: with the field chip, the explain band and the hint line when the screen shows them)
  // (FX2 B: a placed card shows its own text)
  if (s.template === 'sortDeck') return [[s.id, [s.header, ...bandText(s.band), ...s.columns.flatMap((c) => [c.label, c.sub]), ...opt(s.cards.map((c) => c.text))]]];
  // FX2 D1 S17: one case at a time, with the hint and the five mistakes (name and definition)
  if (s.variant === 'cases') return s.cards.map((c) => [`${s.id} case ${c.id}`, [c.text, ...opt(s.options.flatMap((o) => [o.label, o.sub]))]]);
  // FX2 D2 S18A: the case chip, the hint, the four fields with their lines, every card chosen
  if (s.variant === 'fields') return [[s.id, [s.header, ...s.columns.flatMap((c) => [c.label, c.sub]), ...opt(s.cards.map((c) => c.text))]]];
  if (s.template === 'keyParts') {
    const base = [s.label, s.text, ...s.parts.flatMap((p) => [p.title, p.text])];
    return [[s.id, base], [`${s.id} case on`, [...base, ...s.parts.flatMap((p) => [s.caseLabel, p.case])]]];
  }
  // NL3 K4: the head and both columns
  if (s.template === 'keyColumns') return [[s.id, [s.label, s.text, ...s.columns.flatMap((c) => [c.title, ...c.items.flatMap((it) => [it.term, it.text])])]]];
  // NL3 flags: the full map (every field) or the process line, and the flags (placed ones sit on their target)
  if (s.template === 'flags') {
    const flags = opt(s.flags.map((f) => f.text || s.flagLabel));
    // (v2: the steps of the line are targets to click, as the map's fields: not counted; the pair is)
    const pair = (s.pair || []).flatMap((p) => [p.label, p.text]);
    return [[s.id, s.variant === 'map' ? [s.context, ...opt(s.map.flatMap((f) => [String(f.n), f.title, f.text])), ...flags] : [...pair, s.lead, ...opt(s.line.map((x) => x.text)), ...flags]]];
  }
  // NL2: one situation at a time (the solved ones as done cards), the rounds with their rules band
  if (s.variant === 'pair') return s.situations.map((x, k) => [`${s.id} ${x.id}`, [s.answerLabel, x.text, ...opt(x.options.flatMap((o) => [o.label, o.sub])),
    ...s.situations.slice(0, k).flatMap((d) => [d.doneLabel, d.options.find((o) => o.correct).label])]]);
  if (s.variant === 'rounds') return s.rounds.map((r) => [`${s.id} ${r.id}`, [s.rules.label, ...opt(s.rules.items), r.badge, r.line, ...opt(s.options.map((o) => o.label))]]);
  // (NL3 S14, S15: with the explain band and S14's handoff visual on the case card)
  const visual = s.visual ? [s.visual.from, s.visual.to, s.visual.away] : [];
  // (NL4: S18B's checkbox line; the "Your case" card shows the learner's own title, not counted)
  return [[s.id, [...bandText(s.band), ...visual, ...stageText(s.stage), ...opt((s.options || []).map((o) => o.label)), ...fieldText(s.fields), s.checkbox, ...(s.cases || []).map((c) => c.label)]]];
}

// Every hint, feedback line and pause marker on screen s (pause marker: its chapter's, on the last
// screen of the chapter): [name, text]
export function screenFeedback(s, content) {
  const ch = content.chapters.find((c) => c.id === s.chapter);
  const pause = ch && ch.pauseMarker && ch.screens[ch.screens.length - 1] === s.id ? [[`${ch.id} pauseMarker`, ch.pauseMarker]] : [];
  return [
    ...pause,
    [`${s.id} hint`, s.hint],
    ...(s.options || []).map((o) => [`${s.id} option ${o.id}`, o.feedback]),
    ...Object.entries(s.feedback || {}).map(([k, v]) => [`${s.id} feedback.${k}`, v]),
    [`${s.id} feedbackCorrect`, s.feedbackCorrect],
    ...(s.stops || []).flatMap((st) => st.options.map((o) => [`${s.id} ${st.id} option ${o.id}`, o.feedback])),
    ...Object.entries(s.states || {}).flatMap(([k, st]) => Object.entries(st).filter(([f, v]) => /Feedback$/.test(f) && typeof v === 'string').map(([f, v]) => [`${s.id} ${k}.${f}`, v])),
    // DM M2 L2: the lines a neutral task closes with, and a sort card's tag (shown on the placed card)
    [s.id + ' closing line', s.closing?.line], [s.id + ' dotNote', s.dotNote],
    [s.id + ' closing ifGap', s.closing?.ifGap], [s.id + ' closing ifMissing', s.closing?.ifMissing?.text],
    ...(s.cards || []).filter((c) => c.tag).map((c) => [s.id + ' card ' + (c.id ?? c.n) + ' tag', c.tag]),
    ...(s.rows || []).filter((r) => r.feedback).flatMap((r) => Object.entries(r.feedback).map(([k, v]) => [`${s.id} ${r.id} ${k}`, v])),
    [`${s.id} fixLine`, s.fixLine], [`${s.id} openFeedback`, s.openFeedback], [`${s.id} returnLine`, s.returnLine],
    ...(s.template === 'result' ? [[`${s.id} passed`, s.passed?.text], [`${s.id} notPassed`, s.notPassed?.text]] : []),
    [`${s.id} questionHint`, s.questionHint],
    // v2: the proof card shown after the answer (S15), counted as a feedback line
    [`${s.id} proof`, s.proof ? [s.proof.eyebrow, s.proof.figure, s.proof.text].join(' ') : null],
    // (a sort card names its line once: the tag above; the same line again as its feedback is not counted twice)
    ...(s.cards || []).filter((c) => c.feedback).flatMap((c) => Object.entries(c.feedback).filter(([, v]) => v !== c.tag).map(([k, v]) => [`${s.id} card ${c.id ?? c.n} ${k}`, v])),
    ...(s.hotspots || []).map((x) => [`${s.id} hotspot ${x.id}`, x.feedback]),
    ...(s.legend || []).map((g) => [`${s.id} legend ${g.id}`, g.text]),
    ...(s.tiles || []).map((t) => [`${s.id} tile ${t.n}`, t.feedback]),
    ...(Array.isArray(s.map) ? s.map : []).map((f) => [`${s.id} field ${f.n}`, f.feedback]),
    ...(s.flags || []).flatMap((f) => Object.entries(f.feedback || {}).map(([k, v]) => [`${s.id} flag ${f.id} ${k}`, v])),
    ...(s.situations || []).flatMap((x) => x.options.map((o) => [`${s.id} ${x.id} option ${o.id}`, o.feedback])),
    ...(s.rounds || []).flatMap((r) => Object.entries(r.feedback).map(([k, v]) => [`${s.id} ${r.id} option ${k}`, v])),
    ...Object.entries(s.step2?.feedback || {}).map(([k, v]) => [`${s.id} step2.${k}`, v]),
    ...(s.items || []).flatMap((it) => [it, ...(it.b ? [{ ...it, ...it.b, id: it.id + 'b' }] : [])]) // FX3: version b too
      .flatMap((it) => [...(it.options || []).map((o) => [`${s.id} ${it.id} option ${o.id}`, o.feedback]), ...(it.tiles || []).map((t) => [`${s.id} ${it.id} tile ${t.n}`, t.feedback])]),
  ].filter(([, v]) => typeof v === 'string' && v);
}

// One screen's summary for the review toolbar and page:
//   { views: [{ name, n }], max, over, limit, feedback: [{ name, text, n, over }], longFeedback }
// over: max above 45 (an approved wordLimit allowance is shown, but the screen still counts as over)
export function screenWords(s, content) {
  // FX4: practice screens counted without their answer options, against 35; feedback lines against 20
  // (DM M2 L2: "over" is against the standard budget, so the review page shows every screen kept over it by
  // the work order in red; allowed = the screen's own stated limit, which tools/check.mjs accepts)
  const practice = isPractice(s), cap = standardLimit(s);
  const views = screenViews(s, content, { options: !practice }).map(([name, list]) => ({ name, n: sum(list) }));
  const max = Math.max(0, ...views.map((v) => v.n));
  const feedback = screenFeedback(s, content).map(([name, text]) => ({ name, text, n: words(text), over: words(text) > MAX_FEEDBACK_FX4 }));
  return { views, max, cap, practice, over: max > cap, allowed: s.words?.max || null, why: s.words?.why || null, feedback, longFeedback: feedback.filter((f) => f.over).length };
}
