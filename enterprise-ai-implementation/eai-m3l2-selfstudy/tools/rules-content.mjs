// Content lints (kit 0.3.0, KIT-FIX-PLAN phase B): the designer's repeated rules that the content JSON, kit.json,
// lesson.css and the team hub (self-study-hub/hub.json) can show before anyone looks at a screen. Every finding
// carries its rule id from the rules audit (Self-Study Standard, 7 Dec 2026):
//   BRD-04 a chapter with only one screen besides its opener (warn)
//   INT-11 a scored screen without taughtBy naming an earlier screen (warn while the field is new)
//   BRD-14 more than 2 screens in a row with no photo, film or podcast (warn)
//   BRD-15 two choice screens in a row (warn)
//   BRD-13 two screens of the same type in a row (warn)
//   INT-23 a scored screen on the lesson's own type that does not say how many tries it gives, or a sentence that says it twice (warn)
//   INT-25 the answer gives itself away: over the scored one-answer questions the right option is clearly the longest, or
//          in the same place, in more than half; a wrong option with no reason of its own; a sort card's hint that names
//          the pile (warn, kit 0.3.36)
//   INT-26 an endless animation in the lesson's own CSS: the hand shows the press (warn, kit 0.3.37)
//   LAY-21 a hand-off to the class workbook or the home practice on a type of the lesson's own (warn, kit 0.3.37)
//   INT-16 no adaptive screens and no written reason, lesson.personalPath (warn, kit 0.3.34)
//   BRD-07 the module map tags a trainer lesson (fail), or its heading names the lesson's format (warn, kit 0.3.34)
//   BRD-25 the flat blue ground, and more than two "read the boxes" screens in a lesson (warn, kit 0.3.25)
//   CPY-27 a film heading not of the form "Watch: <short topic>" (fail)
//   CPY-03 a task screen with no context line (warn)
//   LAY-11 more than two sharp full-photo screens besides the openers, or a lesson.css that restyles a ground (fail, kit 0.3.26)
//   LAY-11 light dots on more than a third of the screens (warn), on more than 40% (fail, kit 0.3.30)
//   CRK-03 more than three screen types that are not in the kit: warn, and fail when Noy did not see them at STOP 2 (kit 0.3.35)
//   LAY-40 two light screens (dots, blur) in a row (warn, kit 0.3.35)
//   INT-08 a working screen on the lesson's own type with no demo hand (fail, kit 0.3.30)
//   MED-14 lesson.css names the film frame (.w-video-head, .w-frame, --v-*) (fail)
//   LAY-20 lesson.css: global .w-* rules not scoped to an option or a layout; CSS for templates the lesson does not
//          load (warn)
//   LAY-34 an Implementor screen with no ground (it silently gets the light wash) (warn)
//   LAY-33 a screen type with no look on the lesson's profile (kit 0.3.1, PROFILE_ONLY) (warn)
//   BRD-17 a scene photo that another lesson of the same course already uses (warn)
//   BRD-20 the interaction mix repeats the previous lesson's top types (warn)
// Used by tools/check.mjs (section 19) and tools/check-rules.mjs. No browser, no network, reads only.
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import { createHash } from 'node:crypto';
import { saysItself } from '../src/scoreline.js';

// types that only present (CATALOG "presenting types", plus the kit's media and frame types)
export const PRESENTING = new Set(['title', 'moduleMap', 'goals', 'opener', 'deliverable', 'concept', 'keyParts', 'keyColumns', 'video',
  'result', 'end', 'closing', 'podcastStage', 'workbookStop', 'homeStop', 'bridge']);
// placement types: two checks, not a pick-one question (STANDARD 1.5)
const PLACEMENT = new Set(['sortDeck', 'sort', 'flags', 'aiFlags', 'highlight', 'bpmn', 'fishbone', 'whys']);
// a film or a podcast on the screen itself
const FILM = new Set(['video', 'podcastStage']);
// grounds without a photo
const NO_PHOTO_GROUND = new Set(['dots', 'deep']);
// a template whose scene is not the light wash when the screen names no ground (CATALOG section 4)
const OWN_SCENE = new Set(['title', 'end', 'opener', 'video', 'podcastStage', 'warmup', 'revealGame']);
// kit 0.3.1 (LAY-33, CATALOG "Profiles:"): the types styled by one profile only; every other type is styled by the base
export const PROFILE_ONLY = {
  eai: ['voices', 'gauge'], // (kit 0.3.19: highlight and spotCard have a dm look too)
  dm: ['bring', 'questionTiles', 'questionCards', 'dimensionMap', 'goalCards', 'closing', 'checklist', 'revealTable', 'quiz',
    'client', 'stages', 'builder', 'caseFile', 'twoCols', 'podcast', 'poll', 'funnelCalc', 'dataTable', 'infographic', 'call'], // (kit 0.3.37: workbookStop and homeStop are in the base, for every course)
};

const typeOf = (s) => s.template + (s.variant ? '.' + s.variant : '');
const strip = (t) => String(t || '').replace(/<[^>]+>/g, '').replace(/\*\*/g, '').trim();
const wordsIn = (t) => strip(t).split(/\s+/).filter(Boolean).length;
const hashFile = (p) => createHash('sha1').update(readFileSync(p)).digest('hex');

// kit 0.3.37 (INT-26): the selectors of a stylesheet that carry an endless animation. Left out, only where the CSS itself is
// sure: a spinner (its keyframes only turn it), a writing caret (at most 3 px wide), and a loading, waiting, typing or
// playing-sound sign (its selector says so and its keyframes draw no outline, shadow or filter). Everything else is listed.
export function endlessGlow(css) {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const frames = new Map([...text.matchAll(/@(?:-webkit-)?keyframes\s+([\w-]+)\s*\{((?:[^{}]*\{[^{}]*\})*)\s*\}/g)].map((m) => [m[1], m[2]]));
  const found = [];
  for (const [, sel, body] of text.matchAll(/([^{};]+)\{([^{}]*)\}/g)) {
    const anim = body.match(/animation(?:-iteration-count)?\s*:[^;]*\binfinite\b[^;]*/g);
    if (!anim) continue;
    const name = [...frames.keys()].find((n) => (body.match(/animation(?:-name)?\s*:[^;]*/g) || []).some((a) => a.split(/[\s,:]+/).includes(n)));
    const steps = name ? [...frames.get(name).matchAll(/\{([^{}]*)\}/g)].flatMap((m) => m[1].split(';')).map((d) => d.trim()).filter(Boolean) : [];
    const turns = steps.length > 0 && steps.every((d) => /^(?:transform\s*:\s*rotate\([^)]*\)|rotate\s*:.*)$/.test(d));
    const caret = /(?:^|[;\s])width\s*:\s*[123](?:\.\d+)?px/.test(body);
    const status = steps.length > 0 && !steps.some((d) => /^(?:outline|box-shadow|filter|border)/.test(d))
      && /\[data-playing="true"\]|\[data-loading|\[aria-busy="true"\]|[-_.](?:wait|waiting|load|loading|loader|typing|spin|spinner|caret|cursor)(?![\w])/.test(sel);
    if (!turns && !caret && !status) found.push(sel.trim().replace(/\s+/g, ' '));
  }
  return [...new Set(found)];
}

// the team hub: self-study-hub/hub.json, found by walking up from the lesson (wawiwa-activities/<course>/<lesson>)
export function findHub(root) {
  for (let d = root, i = 0; i < 5; i++, d = dirname(d)) {
    const p = join(d, 'self-study-hub', 'hub.json');
    if (existsSync(p)) return p;
  }
  return null;
}

// the photo the learner sees on a screen: its own, else its chapter's; photo false or a photo-less ground = none
export function shownPhoto(s, chapters) {
  if (s.photo === false) return null;
  if (NO_PHOTO_GROUND.has(s.ground?.kind)) return null;
  if (s.template === 'podcastStage' && !s.ground) return null; // its default ground is deep (kit 0.2.10)
  if (s.photo?.src) return s.photo.src;
  return chapters.get(s.chapter)?.photo?.src || null;
}

// a screen with a film or a podcast of its own (a call's voice counts as a voiced scene)
const hasFilm = (s) => FILM.has(s.template) || !!s.media?.src || !!s.call?.media;
const isChoice = (s) => (s.tracking || []).some((t) => t.type === 'choice') && !PLACEMENT.has(s.template) && s.template !== 'check';
const isScored = (s) => (s.tracking || []).some((t) => t.scored) || (s.stops || []).some((st) => st.tracking?.scored);
// every scored one-answer question of a screen: { at, options: [{ label, correct, reason }], sorts }. sorts: the same options
// in every round (sorting into kinds), where neither the length nor the place says anything
export function oneAnswer(s) {
  const T = new Map([...(s.tracking || []), ...(s.stops || []).map((x) => x.tracking)].filter(Boolean).map((t) => [t.id, t]));
  const scored = (id) => { const t = T.get(id); return !!t && t.scored === true && t.type === 'choice' && t.result !== 'neutral'; };
  const read = (at, options, right, reasons) => {
    const list = (options || []).filter((o) => o && typeof o === 'object').map((o) => {
      const why = reasons?.[o.id] ?? o.feedback;
      return { label: strip(o.label ?? o.text), correct: right !== undefined ? String(o.id) === String(right) : o.correct === true, reason: strip(typeof why === 'string' ? why : why?.wrong) };
    });
    return list.length > 1 && list.filter((o) => o.correct).length === 1 && list.every((o) => o.label) ? { at, options: list } : null;
  };
  const out = [s.situations, s.items, s.rounds].filter(Array.isArray).flat().filter((x) => x && scored(x.trackingId))
    .map((x) => read(`${s.id} ${x.id || x.trackingId}`, x.options || s.options, x.correct, x.feedback)).filter(Boolean);
  if (out.length > 1 && new Set(out.map((q) => q.options.map((o) => o.label).join('|'))).size === 1) out.forEach((q) => { q.sorts = true; });
  for (const st of s.stops || []) { const q = scored(st.tracking?.id) && read(`${s.id} ${st.id}`, st.options); if (q) out.push(q); }
  if (!out.length && s.tracking?.length === 1 && scored(s.tracking[0].id) && !s.select) { const q = read(s.id, s.options); if (q) out.push(q); }
  return out;
}
export const isInteractive = (s) => !s.presentation && !PRESENTING.has(s.template);
// the line that sets the task's scene: any of these content fields (CATALOG: context, lead, intro, stage.top, band,
// a situation's or case's own text, a case file's facts)
const CONTEXT = (s) => !!(s.context || s.lead || s.intro || s.band || s.sub || s.facts || s.situation || s.stage?.top?.text || s.stage?.top?.context
  || (Array.isArray(s.situations) && s.situations.some((x) => x.text)) || (Array.isArray(s.lines) && s.lines.length) || s.case || s.scenario);

// split a selector list on its top-level commas (":is(a, b)" stays one selector)
function splitSelectors(sel) {
  const out = []; let depth = 0, cur = '';
  for (const ch of sel) {
    if (ch === '(' || ch === '[') depth++;
    if (ch === ')' || ch === ']') depth--;
    if (ch === ',' && !depth) { out.push(cur.trim()); cur = ''; } else cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}
// comments blanked to spaces, newlines kept (line numbers stay right)
const blankComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '));
const lineAt = (text, i) => text.slice(0, i).split('\n').length;

export function lintCss(css, { loadedTemplates }) {
  const out = [];
  const plain = blankComments(css);
  // MED-14: the film's heading and frame are the kit's, fixed; a lesson never touches them
  const filmHits = [...plain.matchAll(/\.w-video-head\b|\.w-frame\b|--v-[\w-]+/g)].map((m) => `${m[0]} (line ${lineAt(plain, m.index)})`);
  if (filmHits.length) out.push({ level: 'fail', id: 'MED-14', msg: `lesson.css names the film frame (the kit fixes its heading and frame; never override): ${[...new Set(filmHits)].slice(0, 8).join(', ')}${filmHits.length > 8 ? ` and ${filmHits.length - 8} more` : ''}` });
  // LAY-11 (kit 0.3.26): the grounds are the kit's; a lesson never restyles the ground's layers or paints the stage under an
  // option of its own (DM M5 L3 did it ten times, EAI M3 L2 four; the finished lessons never). Approved: cover-fade, ad-scene.
  const groundHits = [];
  for (const m of plain.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    for (const sel of splitSelectors(m[1].trim())) {
      if (/\[data-styles~="?(cover-fade|ad-scene)"?\]/.test(sel)) continue;
      const layer = /\.w-(scene|wash|g)(-[\w-]+)?(?![\w-])/.test(sel);
      const stage = /\.w-stage(\[[^\]]*\])*$/.test(sel) && /(^|[;\s])background(-image|-color)?\s*:/.test(m[2]);
      if (layer || stage) groundHits.push(`${sel.replace(/\s+/g, ' ').slice(0, 70)} (line ${lineAt(plain, m.index + m[0].indexOf(m[1].trimStart()))})`);
    }
  }
  if (groundHits.length) out.push({ level: 'fail', id: 'LAY-11', msg: `lesson.css restyles the ground in ${groundHits.length} rule(s); the grounds are the course's, never a lesson's own: ${groundHits.slice(0, 6).join('; ')}${groundHits.length > 6 ? '; ...' : ''}` });
  // LAY-20: a global rule on a kit class changes that type on every screen of the lesson: scope it under an option
  // ([data-styles~=...]) or a layout ([data-layout=...]), or a class of the lesson's own template
  const global = [];
  for (const m of plain.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const selText = m[1].trim();
    if (!selText || /^@|:root|^(from|to|\d+%)/.test(selText)) continue;
    // a rule that only sets the lesson's own custom properties (.w-stage { --m-cat-pr: ... }) restyles nothing
    if (m[2].split(';').map((d) => d.trim()).filter(Boolean).every((d) => d.startsWith('--'))) continue;
    for (const sel of splitSelectors(selText)) {
      if (!/\.w-/.test(sel) || /\[data-styles~=|\[data-layout=/.test(sel)) continue;
      const classes = [...sel.matchAll(/\.([A-Za-z][\w-]*)/g)].map((c) => c[1]);
      if (classes.some((c) => !c.startsWith('w-'))) continue; // under the lesson's own template's class
      global.push(`${sel.replace(/\s+/g, ' ').slice(0, 70)} (line ${lineAt(plain, m.index + m[0].indexOf(m[1].trimStart()))})`);
    }
  }
  if (global.length) out.push({ level: 'warn', id: 'LAY-20', msg: `lesson.css has ${global.length} global rule(s) on kit classes, not scoped under [data-styles~=...] or [data-layout=...] (they restyle the kit's type on every screen): ${global.slice(0, 6).join('; ')}${global.length > 6 ? '; ...' : ''}` });
  // LAY-20: CSS for a lesson template the lesson does not load (copied with a sibling's lesson.css)
  // (a kit template, src/templates/x.js, is always loaded: only the lesson's own templates/x.js count)
  const named = new Set([...css.matchAll(/(?<!src\/)templates\/(\w+)\.js/g)].map((m) => m[1]));
  const dead = [...named].filter((n) => !loadedTemplates.has(n));
  if (dead.length) {
    const where = dead.map((n) => {
      const re = new RegExp(`templates/${n}\\.js|-{3,}\\s*${n}\\b|data-(?:layout|template)="${n}"`, 'g');
      const lines = [...new Set([...css.matchAll(re)].map((m) => lineAt(css, m.index)))];
      return `${n} (lines ${lines.slice(0, 5).join(', ')}${lines.length > 5 ? ', ...' : ''})`;
    });
    out.push({ level: 'warn', id: 'LAY-20', msg: `lesson.css holds CSS for ${dead.length} template(s) this lesson does not load (kit.json templates): ${where.join('; ')}` });
  }
  return out;
}

// the lesson's scene photos: [where, src] for chapters and screens (the title and end cover is the course's by design)
function scenePhotos(content) {
  const coverScreens = content.screens.filter((s) => s.template === 'title' || s.template === 'end');
  const covers = new Set(coverScreens.map((s) => s.photo?.src).filter(Boolean));
  return [
    ...content.chapters.filter((c) => c.photo?.src && !covers.has(c.photo.src)).map((c) => [c.id, c.photo.src]),
    ...content.screens.filter((s) => s.photo?.src && !covers.has(s.photo.src) && !coverScreens.includes(s)).map((s) => [s.id, s.photo.src]),
  ];
}
// the interactive types of a lesson, counted over its slice
export function typeMix(content) {
  const slice = new Set(content.lesson.slice);
  const mix = new Map();
  for (const s of content.screens.filter((x) => slice.has(x.id) && isInteractive(x))) mix.set(typeOf(s), (mix.get(typeOf(s)) || 0) + 1);
  return [...mix.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}
const topTwo = (mix) => mix.filter(([, n]) => n >= 2).slice(0, 2).map(([t]) => t);

// findings: [{ level: 'fail' | 'warn' | 'info', id, msg }]
export function lintContent({ ROOT, KIT, content }) {
  const out = [];
  const add = (level, id, msg) => out.push({ level, id, msg });
  const byId = new Map(content.screens.map((s) => [s.id, s]));
  const chapters = new Map(content.chapters.map((c) => [c.id, c]));
  const order = content.lesson.slice.filter((id) => byId.has(id));
  const slice = order.map((id) => byId.get(id));
  const pos = new Map(order.map((id, i) => [id, i]));

  /* BRD-04: every chapter holds at least two screens besides its opener (the pilot: a one-screen chapter merges) */
  for (const c of content.chapters) {
    const own = c.screens.filter((id) => pos.has(id)).map((id) => byId.get(id));
    if (!own.length) continue;
    const body = own.filter((s) => s.template !== 'opener' && s.template !== 'end' && s.template !== 'result');
    if (body.length < 2) add('warn', 'BRD-04', `chapter ${c.id} "${c.title}" has ${body.length} screen${body.length === 1 ? '' : 's'} besides its opener (${own.map((s) => s.id).join(', ')}): merge it into a neighbour`);
  }

  /* INT-11: learn before practice: each scored screen names the screen that taught it (taughtBy), an earlier screen */
  const scoredScreens = slice.filter(isScored);
  const noTaught = [], badTaught = [];
  for (const s of scoredScreens) {
    const list = [].concat(s.taughtBy || []);
    if (!list.length) { noTaught.push(s.id); continue; }
    for (const t of list) if (!pos.has(t) || pos.get(t) >= pos.get(s.id)) badTaught.push(`${s.id} taughtBy ${t} (${pos.has(t) ? 'not earlier' : 'not in the slice'})`);
  }
  if (noTaught.length) add('warn', 'INT-11', `${noTaught.length} of ${scoredScreens.length} scored screens name no taughtBy (the earlier screen that taught it): ${noTaught.join(', ')}. New field: a warning until the lessons carry it`);
  if (badTaught.length) add('warn', 'INT-11', `taughtBy must name an earlier screen of the slice: ${badTaught.join('; ')}`);

  /* INT-25 (six student reports, 27 Dec 2026): who knows nothing must not find the right answer by its look */
  const asked = slice.flatMap(oneAnswer), free = asked.filter((q) => !q.sorts);
  if (free.length >= 4) {
    const long = free.filter((q) => {
      const n = q.options.find((o) => o.correct).label.length, m = Math.max(...q.options.filter((o) => !o.correct).map((o) => o.label.length));
      return n >= m * 1.2 && n - m >= 6;
    });
    if (long.length * 2 > free.length) add('warn', 'INT-25', `the right answer is clearly the longest in ${long.length} of ${free.length} scored questions: ${long.map((q) => q.at).join(', ')}: shorten it, or give the wrong ones the same detail`);
    const place = new Map();
    for (const q of free) { const i = q.options.findIndex((o) => o.correct); place.set(i, [...(place.get(i) || []), q.at]); }
    for (const [i, at] of place) if (at.length * 2 > free.length) add('warn', 'INT-25', `the right answer is option ${i + 1} in ${at.length} of ${free.length} scored questions: ${at.join(', ')}: move it in some of them`);
  }
  const mute = asked.map((q) => [q.at, q.options.filter((o) => !o.correct && (!o.reason || q.options.some((p) => p !== o && p.reason === o.reason))).length]).filter(([, n]) => n);
  if (mute.length) add('warn', 'INT-25', `wrong options with no reason of their own (none, or another option's line): ${mute.map(([at, n]) => `${at} (${n})`).join(', ')}`);
  const told = slice.filter((s) => s.template === 'sortDeck').flatMap((s) => (s.cards || [])
    .filter((c) => c.hint && (s.columns || []).some((p) => p.label && strip(c.hint).toLowerCase().includes(strip(p.label).toLowerCase())))
    .map((c) => `${s.id} "${strip(c.text).slice(0, 40)}"`));
  if (told.length) add('warn', 'INT-25', `a sort card's hint names a pile, before the last try: ${told.join(', ')}: say what to look at, not where it goes`);

  /* INT-16 (Noy, 27 Dec 2026: "make sure every lesson checks whether a personal path fits it"; EAI M4 L5 had never decided) */
  if (!JSON.stringify(content.screens).includes('"variants":') && !content.lesson.personalPath)
    add('warn', 'INT-16', 'no personal path, and no reason written: decide it on the board, then lesson.personalPath "none: <why>"');

  /* BRD-07 (Noy, 20 and 27 Dec 2026: "it should not say With the trainer below, only Self-study where needed"; the heading says what the
     learner does today) */
  for (const s of slice.filter((x) => x.template === 'moduleMap')) {
    const tags = (s.stations || []).filter((x) => /trainer|class|teacher/i.test(x.format || ''));
    if (tags.length) add('fail', 'BRD-07', `${s.id}: ${tags.length} station(s) tagged "${tags[0].format}": only a self-study lesson gets a format tag`);
    if (/self-study/i.test(s.instruction || '')) add('warn', 'BRD-07', `${s.id}: the heading "${s.instruction}" names the lesson's format: say what the learner does today`);
  }

  /* BRD-14 / BRD-15 / BRD-13: the runs, in slice order */
  const flat = (s) => !shownPhoto(s, chapters) && !hasFilm(s);
  let run = [];
  const closeRun = () => { if (run.length > 2) add('warn', 'BRD-14', `${run.length} screens in a row with no photo, film or podcast: ${run.join(', ')} (at most 2: give one a photo ground, a film or a voiced scene)`); run = []; };
  for (const s of slice) { if (flat(s)) run.push(s.id); else closeRun(); }
  closeRun();
  for (let i = 1; i < slice.length; i++) {
    const a = slice[i - 1], b = slice[i];
    if (isChoice(a) && isChoice(b)) add('warn', 'BRD-15', `two choice screens in a row: ${a.id} (${typeOf(a)}) and ${b.id} (${typeOf(b)})`);
    if (typeOf(a) === typeOf(b)) add('warn', 'BRD-13', `two screens of the same type in a row: ${a.id} and ${b.id} (${typeOf(a)})`);
  }

  /* (MED-15, kit 0.3.25: a film may stand on the plain dark ground, the default without a photo; a busy photo behind it confused
     Noy twice, EAI M3 L1 G3 and M3 L2 D1. The old check asked for a photo and is gone.) */

  /* BRD-25: what made two finished lessons "sleepy" (Noy, 22 Dec 2026): the flat blue ground, and reading in boxes */
  const deep = slice.filter((s) => s.ground?.kind === 'deep' && s.template !== 'podcastStage').map((s) => s.id);
  if (deep.length) add('warn', 'BRD-25', `${deep.length} screen(s) on the flat blue ground (deep): ${deep.join(', ')}: use the course's usual grounds instead, dots or the chapter photo under darkblur (LAY-11)`);
  const READ = new Set(['openTable', 'twoCols', 'goalCards', 'keyColumns', 'revealTable']);
  const boxes = slice.filter((s) => READ.has(s.template)).map((s) => `${s.id} (${typeOf(s)})`);
  if (boxes.length > 2) add('warn', 'BRD-25', `${boxes.length} screens are "read the boxes": ${boxes.join(', ')} (at most 2 in a lesson: show the thing itself and let the learner act on it)`);

  /* LAY-11 (kit 0.3.26): the grounds are the course's. The finished lessons have 0 to 2 sharp-photo screens besides the openers; EAI M3 L2 had 20 */
  const sharp = slice.filter((s) => s.ground?.kind === 'full' && !['opener', 'title', 'end'].includes(s.template)).map((s) => `${s.id} (${typeOf(s)})`);
  // (kit 0.3.32) more than two only where Noy approved the picture scenes themselves: lesson.fullPhotoSeen "Noy, <date>: <ids>"
  if (sharp.length > 2) add(content.lesson.fullPhotoSeen && sharp.length <= 4 ? 'warn' : 'fail', 'LAY-11', `${sharp.length} screens besides the openers stand on a sharp full photo (at most 2, such as the voices scene): ${sharp.join(', ')}: use dots, or the chapter photo under darkblur`);

  /* CPY-27: "Watch: <short topic>" on every film (video, podcast stage): no question, 2 to 8 words, no full stop. A podcast
     (podcastStage, or a film screen whose step verb is Listen) may say "Listen: <short topic>" (kit 0.3.29, EAI M3 L2 G1) */
  for (const s of slice.filter((x) => FILM.has(x.template))) {
    const h = strip(s.instruction);
    const podcast = s.template === 'podcastStage' || s.step?.verb === 'Listen';
    const m = h.match(podcast ? /^(?:Watch|Listen):\s+(.+)$/ : /^Watch:\s+(.+)$/);
    const why = !m ? `does not start with "${podcast ? 'Listen' : 'Watch'}: "` : /\?/.test(h) ? 'is a question' : wordsIn(m[1]) > 8 ? `topic of ${wordsIn(m[1])} words (a short topic: 2 to 8)` : wordsIn(m[1]) < 2 ? 'topic under 2 words' : /\.\s*$/.test(h) ? 'ends with a full stop' : '';
    if (why) add('fail', 'CPY-27', `${s.id}: film heading "${h}" ${why}; the form is "${podcast ? 'Listen' : 'Watch'}: <short topic>"`);
  }

  /* SCO-02 (kit 0.3.40; Noy, 29 Dec 2026: the score is final): no text sends the learner to Start over or to a new score */
  const again = content.screens.filter((s) => /start over in the menu|choose start over|for a new score/i.test(JSON.stringify(s))).map((s) => s.id);
  if (again.length) add('fail', 'SCO-02', `${again.join(', ')}: the text offers a new score or Start over; the score is final and the menu has no Start over (SCO-02)`);

  /* CPY-03: a task screen sets its scene in one context line before the task */
  // (a task: a screen the learner answers or fills in, its tracking; explore screens and the final check excepted)
  const noCtx = slice.filter((s) => isInteractive(s) && (s.tracking || []).length && s.template !== 'check' && !CONTEXT(s)).map((s) => `${s.id} (${typeOf(s)})`);
  if (noCtx.length) add('warn', 'CPY-03', `${noCtx.length} task screen(s) with no context line (context, lead, stage.top.text, band...): ${noCtx.join(', ')}`);

  /* LAY-34: on the Implementor profile a screen with no ground gets the focus scene, the light wash Noy banned */
  if (KIT.profile === 'eai') {
    const wash = slice.filter((s) => !s.ground && !OWN_SCENE.has(s.template) && !(s.template === 'decision' && (s.scene === 'stage' || s.stage?.top?.kind === 'character' || ['figure', 'table', 'scene'].includes(s.variant)))).map((s) => s.id);
    if (wash.length) add('warn', 'LAY-34', `${wash.length} screen(s) with no ground fall back to the light wash (never on Implementor): ${wash.join(', ')}; name a ground (darkblur, dots)`);
  }
  const blurEai = KIT.profile === 'eai' ? slice.filter((s) => s.ground?.kind === 'blur').map((s) => s.id) : [];
  if (blurEai.length) add('warn', 'LAY-34', `ground blur is the light wash (never on Implementor): ${blurEai.join(', ')}`);

  /* LAY-33: a type styled by another profile only renders unstyled here (an empty box, invisible text) */
  const foreign = slice.filter((s) => Object.entries(PROFILE_ONLY).some(([p, list]) => p !== KIT.profile && list.includes(s.template))).map((s) => `${s.id} (${s.template})`);
  if (foreign.length) add('warn', 'LAY-33', `type(s) with no look on the ${KIT.profile} profile (CATALOG "Profiles:"): ${foreign.join(', ')}; give the profile its look first`);

  /* lesson.css: MED-14, LAY-20 */
  const cssPath = join(ROOT, 'lesson.css');
  if (existsSync(cssPath)) {
    // loaded: kit.json templates, the lesson's templates/ folder (helper modules such as art.js), the kit's own
    // src/templates (always there), the types the content uses
    const files = (dir) => (existsSync(dir) ? readdirSync(dir).filter((f) => /\.m?js$/.test(f)).map((f) => f.replace(/\.m?js$/, '')) : []);

  /* LAY-11 (kit 0.3.30): light dots carry a quarter to a third of a lesson; EAI M4 L4 had 19 of 41 ("a white screen again", Noy, 24 Dec 2026) */
  const dots = slice.filter((s) => s.ground?.kind === 'dots').map((s) => s.id);
  const share = dots.length / Math.max(slice.length, 1);
  if (slice.length >= 12 && share > 1 / 3) add(share > 0.4 ? 'fail' : 'warn', 'LAY-11', `${dots.length} of ${slice.length} screens stand on the light dots (${Math.round(share * 100)}%; a quarter to a third is the course's look): ${dots.join(', ')}: move the ones that teach or ask one question to darkblur`);

  /* LAY-40 (kit 0.3.35): never two light screens in a row (Noy, 14 and 24 Dec 2026: "a white background after a white background") */
  const light = (s) => ['dots', 'blur'].includes(s?.ground?.kind);
  const pairs = slice.filter((s, i) => light(s) && light(slice[i - 1])).map((s) => s.id);
  if (pairs.length) add('warn', 'LAY-40', `${pairs.length} light screen(s) right after a light screen: ${pairs.join(', ')}: light and dark take turns`);

  /* LAY-48 (kit 0.3.31): no production notes on a screen (Noy, 24 Dec 2026, EAI M4 L3 C5: "always remove this sentence") */
  const notes = JSON.stringify(content).match(/"(?:example|illustrative) screen,? made for this lesson\.?"/gi);
  if (notes) add('fail', 'LAY-48', `${notes.length} line(s) "Example screen, made for this lesson" on the screens: take them off`);

  /* CRK-03 and INT-08 (kit 0.3.30): the lesson's own screen types. A fix in the kit never reaches them, so Noy's old notes come back on
     them (EAI M4 L4: 26 own types on 26 of 41 screens, one hand between them; Noy, 24 Dec 2026: "I keep making the same notes") */
  const kitNames = new Set();
  for (const f of files(join(ROOT, 'src', 'templates'))) for (const m of readFileSync(join(ROOT, 'src', 'templates', f + '.js'), 'utf8').matchAll(/export (?:const|function) (\w+)/g)) kitNames.add(m[1]);
  const ownScreens = kitNames.size ? slice.filter((s) => !kitNames.has(s.template)) : [];
  const ownTypes = [...new Set(ownScreens.map((s) => s.template))];
  const ownSeen = content.lesson.ownTypesSeen; // "Noy, <date>": she saw these structures built (STOP 2)
  if (ownTypes.length > 3) add(!ownSeen ? 'fail' : 'warn', 'CRK-03', `${ownTypes.length} screen types are not in the kit (${ownScreens.length} screens): ${ownTypes.join(', ')}. At most three special types in a lesson (CRK-27): start from the approved screens, with a new scene and action inside them, on the kit's own hand, glow and colours${!ownSeen ? '. More only when Noy saw them built at STOP 2: lesson.ownTypesSeen "Noy, <date>"' : ''}`);
  // a hand may also live in the type's own code
  const codeWithHand = new Set();
  for (const rel of [...(KIT.templates || []), ...files(join(ROOT, 'templates')).map((f) => `templates/${f}.js`)]) {
    const src = existsSync(join(ROOT, rel)) ? readFileSync(join(ROOT, rel), 'utf8') : '';
    for (const part of src.split(/^export /m)) { const n = part.match(/^(?:const|function) (\w+)/)?.[1]; if (n && /ghost/i.test(part)) codeWithHand.add(n); }
  }
  /* INT-23 (kit 0.3.36, 0.3.37): the kit's types say by themselves which try the learner is on (src/scoreline.js); a type of the
     lesson's own says in the content how many it gives: scoreTries. No sentence of the lesson says it a second time */
  const quiet = ownScreens.filter((s) => isScored(s) && !s.scoreTries).map((s) => `${s.id} (${s.template})`);
  if (quiet.length) add('warn', 'INT-23', `${quiet.length} scored screen(s) on the lesson's own types do not say how many tries they give: ${quiet.join(', ')}: give each scoreTries (1, 2, "each" or "first"), and the kit draws "Try 1 of 2"; a type with two calls ctx.secondTry() in its first wrong Check`);
  const NOT_SHOWN = ['coach', 'sources', 'tracking', 'words', 'note', 'hint', 'alt', 'prompt'];
  const told = (v) => (typeof v === 'string' ? saysItself(v) : !!v && typeof v === 'object' && Object.entries(v).some(([k, x]) => !NOT_SHOWN.includes(k) && told(x)));
  const twice = slice.filter((s) => isScored(s) && told(s)).map((s) => s.id);
  if (twice.length) add('warn', 'INT-23', `the text of ${twice.join(', ')} speaks of the score or the tries: the line at the top right says it (src/scoreline.js); take the sentence out`);
  /* LAY-21 (kit 0.3.37; Noy, 28 Dec 2026): the general screens are the same in every course. The screen that sends the learner to the
     class workbook or the home practice is workbookStop / homeStop, never a type of the lesson's own. Found by the lesson's links:
     in the screen's content ("@links.homework", its address, or link: "homework"), or in the type's own code (links.homework) */
  const outKeys = Object.entries(content.links || {}).filter(([k, v]) => v && /^(?:workbook|homework|practice)/.test(k));
  const codeOut = new Set();
  for (const p of KIT.templates || []) {
    const src = existsSync(join(ROOT, p)) ? readFileSync(join(ROOT, p), 'utf8') : '';
    for (const part of src.split(/^export /m)) { const n = part.match(/^(?:const|function) (\w+)/)?.[1]; if (n && outKeys.some(([k]) => new RegExp('links\\??\\.' + k + '\\b').test(part))) codeOut.add(n); }
  }
  const sendsOut = (v, key = '') => (typeof v === 'string' ? outKeys.some(([k, url]) => v === '@links.' + k || v === url || (key === 'link' && v === k))
    : !!v && typeof v === 'object' && Object.entries(v).some(([k, x]) => !['coach', 'sources', 'tracking', 'photo'].includes(k) && sendsOut(x, k)));
  // (a closing summary that also carries a home link, as END does, is not a hand-off: it only presents and its step is another one)
  const sums = (s) => s.presentation && !/^(?:Practice|Workbook|Homework)$/.test(s.step?.verb || '');
  const ownOut = ownScreens.filter((s) => !sums(s) && (codeOut.has(s.template) || sendsOut(s))).map((s) => `${s.id} (${s.template})`);
  if (ownOut.length) add('warn', 'LAY-21', `${ownOut.length} screen(s) of the lesson's own types send the learner to the class workbook or the home practice: ${ownOut.join(', ')}: use workbookStop / homeStop (LAY-21)`);
  // several Implementor lessons have ui.buttons.openWorkbook = "Open the home practice": on workbookStop the button would lie
  const B = content.ui?.buttons || {}, wrongName = B.openWorkbook && B.openWorkbook === B.openHomework ? slice.filter((s) => s.template === 'workbookStop' && !s.openLabel).map((s) => s.id) : [];
  if (wrongName.length) add('warn', 'LAY-21', `the button on ${wrongName.join(', ')} (workbookStop) says "${B.openWorkbook}": give ui.buttons.openWorkbook its own words, or the screen an openLabel`);
  /* INT-26 (kit 0.3.37; Noy, 28 Dec 2026, on EAI M5 L4 and L5: a blinking mark around whatever must be clicked) */
  const endless = endlessGlow(readFileSync(cssPath, 'utf8'));
  if (endless.length) add('warn', 'INT-26', `${endless.length} endless animation(s) in lesson.css: ${endless.map((x) => `"${x.length > 90 ? x.slice(0, 89) + '…' : x}"`).join(', ')}: the hand shows the press; no endless glow (INT-26)`);
  /* LAY-21 (kit 0.3.39; Noy, 29 Dec 2026, on EAI M6 L1 and L2: a small V beside the line under the heading, copied from lesson to lesson) */
  if (/\.w-head-action[^{},]*\[data-done[^{},]*::(?:before|after)/.test(readFileSync(cssPath, 'utf8'))) add('warn', 'LAY-21', 'lesson.css draws a mark beside the line under the heading when a screen is done: no other lesson has it, take it out (LAY-21)');
  const noHand = ownScreens.filter((s) => isInteractive(s) && !s.ghost && !codeWithHand.has(s.template)).map((s) => `${s.id} (${s.template})`);
  if (noHand.length) add('fail', 'INT-08', `${noHand.length} working screen(s) on the lesson's own types have no demo hand: ${noHand.join(', ')}: give each a ghost, or ghost.obvious true where the first move is plain at a glance`);
    const loadedTemplates = new Set([...(KIT.templates || []).map((p) => basename(p).replace(/\.m?js$/, '')), ...files(join(ROOT, 'templates')),
      ...files(join(ROOT, 'src', 'templates')), ...content.screens.map((s) => s.template)]);
    out.push(...lintCss(readFileSync(cssPath, 'utf8'), { loadedTemplates }));
  }

  /* across lessons (hub.json): BRD-17 photo reuse, BRD-20 interaction mix */
  const hubPath = findHub(ROOT);
  const hub = hubPath ? JSON.parse(readFileSync(hubPath, 'utf8')) : null;
  const course = hub?.courses.find((c) => c.id === KIT.hub?.course);
  if (!course) { add('info', 'BRD-20', `no course "${KIT.hub?.course}" in ${hubPath || 'self-study-hub/hub.json (not found)'}: photo reuse and interaction mix not compared`); return out; }
  const lessons = [...course.lessons].sort((a, b) => a.module - b.module || a.lesson - b.lesson);
  const me = lessons.findIndex((l) => l.id === KIT.hub.lesson);
  const others = lessons.filter((l, i) => i !== me && l.path && l.content).map((l) => {
    const dir = join(dirname(hubPath), l.path);
    const file = join(dir, l.content);
    if (!existsSync(file) || dir.replace(/[\\/]+$/, '').toLowerCase() === ROOT.replace(/[\\/]+$/, '').toLowerCase()) return null;
    try { return { l, dir, content: JSON.parse(readFileSync(file, 'utf8')) }; } catch { return null; }
  }).filter(Boolean);
  // BRD-17: the same picture (by its bytes) in another lesson of the course; the course cover on title and end excepted
  const mine = scenePhotos(content).filter(([, src]) => existsSync(join(ROOT, src))).map(([w, src]) => [w, src, hashFile(join(ROOT, src))]);
  const seen = new Map();
  for (const o of others) {
    for (const [w, src] of scenePhotos(o.content)) {
      const p = join(o.dir, src);
      if (!existsSync(p)) continue;
      const h = hashFile(p);
      if (!seen.has(h)) seen.set(h, []);
      seen.get(h).push(`${o.l.id} ${w} ${basename(src)}`);
    }
  }
  const reused = new Map();
  for (const [w, src, h] of mine) if (seen.has(h)) reused.set(src, { where: [...(reused.get(src)?.where || []), w], other: seen.get(h) });
  if (reused.size) add('warn', 'BRD-17', `${reused.size} scene photo(s) already used in another lesson of the course: ${[...reused.entries()].map(([src, r]) => `${basename(src)} (${r.where.join(', ')}) = ${[...new Set(r.other)].join(', ')}`).join('; ')}`);
  // BRD-20: the interaction mix against the previous lesson of the course that has content (not an example)
  const prev = me > 0 ? [...lessons.slice(0, me)].reverse().find((l) => l.status !== 'example' && others.some((o) => o.l === l)) : null;
  const mix = typeMix(content);
  if (!prev) add('info', 'BRD-20', `interaction mix: ${mix.map(([t, n]) => `${t} ${n}`).join(', ')} (no earlier lesson of the course to compare)`);
  else {
    const pmix = typeMix(others.find((o) => o.l === prev).content);
    add('info', 'BRD-20', `interaction mix: ${mix.map(([t, n]) => `${t} ${n}`).join(', ')} | previous lesson ${prev.id}: ${pmix.map(([t, n]) => `${t} ${n}`).join(', ')}`);
    const same = topTwo(mix).filter((t) => topTwo(pmix).includes(t));
    if (same.length) add('warn', 'BRD-20', `the top interaction types repeat the previous lesson ${prev.id}: ${same.join(', ')} (vary the structure across lessons)`);
  }
  return out;
}

// prints findings the way check.mjs prints: FAIL lines through fail(), WARNING lines, info lines
export function printFindings(findings, { fail, ok, label = 'content rules' }) {
  const fails = findings.filter((f) => f.level === 'fail');
  const warns = findings.filter((f) => f.level === 'warn');
  for (const f of fails) fail(`${f.id} ${f.msg}`);
  if (warns.length) { console.log(`  WARNING ${label} (${warns.length}):`); warns.forEach((f) => console.log(`          ${f.id} ${f.msg}`)); }
  findings.filter((f) => f.level === 'info').forEach((f) => console.log(`  info ${f.id} ${f.msg}`));
  if (!fails.length && !warns.length) ok(`${label}: nothing to report`);
}
