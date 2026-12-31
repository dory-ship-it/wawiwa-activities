// Build check (first version, P0). Idea from genai-for-marketing/s1-ai-awareness/tools/check.mjs.
// Usage: npm run check   (exit code 1 on any failure)
//  1. content JSON parses
//  2. every screen id in lesson.slice exists in screens[]
//  3. no em dash (U+2014) or en dash (U+2013) in content or src (or index.html); 3b. no mojibake:
//     no character of U+0590 to U+05FF in content/ or src/ (a code page 1255 write once broke it)
//  4. every icon name used in content exists in src/icons.js
//  5. the Next button's font token is at least 18.66px and bold; the unlocked Next is turquoise with an ink label and
//     --wl-red paints the logo and the title's "Start the lesson" (.w-start) only (kit 0.3.0, rules audit LAY-12 / K14;
//     kit 0.3.2: Noy keeps the Start button red)
//  6. contrast of every text/background pair in the token table (4.5:1 text, 3:1 large text and UI)
//  7. no learner-facing sentences in src/*.js string literals (src/review/ is exempt: review-only UI
//     for the team, never in the package); no italics in src/*.css
//  8. the boot fallback copy in index.html equals ui.boot in the content file
//  9. word counts (CPY-10): on-screen words per screen view at most 35 on a practice screen and 45 on a presentation
//     screen (answer options not counted), every hint, feedback line and pause marker at most 20; the h1, buttons and
//     the memo's header label excluded (the counting is src/review/words.js, shared with the review toolbar; K20)
// 10. every interaction has full tracking metadata, ids are unique, graded keys match the options
// 11. no arrow glyph (U+2192) in ui strings or src: the font subset has none, use the arrow icon
// 12. hex allowlist (NL1): every hex colour in src/ is one of the --wl-* tokens in src/tokens.css
//     (12b films, 12c the podcast stage, 12d the reveal game: their files and fields)
// 13. image slots: src file exists, alt set, prompt file exists; the scene photos (chapter.photo,
//     screen.photo) exist; every screen of a chapter names its step (verb + a glyph icon); a WARNING
//     lists every temp image (not a failure)
// 14. fonts load offline: no Google Fonts anywhere, every @font-face file exists (Roboto 700 too)
// 15. version stamp: every link to the code and content carries the current ?v= (tools/stamp.mjs)
// 16. the coach (CO1, offline): no network code and no proxy URL in src/coach; every slice screen has
//     coach.kind with its opening line in ui.coach.lines; S21 locked with no tip; a copied tip is the
//     screen's hint word for word, a drafted tip (tipDrafted) at most 20 words; the grounding pack exists.
//     CO2: the only URL in src/coach is the live coach page (live.js), every kind maps to a live screen
//     type, and the CSP frames only that page's origin
// 17. the lesson's own rules (tests/check.mjs, when the lesson has one)
// 18. the kit (kit:sync): every kit file is the kit's copy, unedited (kit.lock.json); src/ and tools/ hold kit
//     files only; no stylesheet styles a screen by id; no kit code names one of this lesson's screen ids; every
//     screen.styles option exists in a stylesheet the lesson loads; the score comes from scored questions
// 19. kit 0.3.0, the designer's repeated rules in the content (tools/rules-content.mjs), each line with its rule id
//     (Self-Study Standard rules audit): one-screen chapters, taughtBy, flat / choice / same-type runs, a film with
//     no photo, the "Watch:" heading, context lines, lesson.css (the film frame, global kit rules, dead template
//     CSS), Implementor screens without a ground, photo reuse and the interaction mix across the course (hub.json).
//     The layout rules on rendered states are tools/check-rules.mjs and check:overflow.
// 20. kit 0.3.1 (TST-15): every ui key a template on the lesson's screens reads exists (the lesson's ui over src/ui-defaults.json)
// Kit tool: the lesson's paths and ids come from kit.json (tools/kit.mjs).
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { createHash } from 'node:crypto';
import { ROOT, KIT, CONTENT_PATH, configureSrc, importLesson } from './kit.mjs';

await configureSrc();
const { SCREEN_TYPES } = await import('../src/coach/live.js');
const fails = [];
const ok = (msg) => console.log('  ok   ' + msg);
const fail = (msg) => { fails.push(msg); console.log('  FAIL ' + msg); };

const walk = (dir) => readdirSync(dir).flatMap((f) => { const p = join(dir, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const read = (p) => readFileSync(p, 'utf8');

/* 1. content parses */
const contentPath = CONTENT_PATH;
let content;
try { content = JSON.parse(read(contentPath)); ok(KIT.content + ' parses'); }
catch (e) { fail(KIT.content + ' does not parse: ' + e.message); finish(); }
const LESSON = await importLesson('check.mjs'); // the lesson's own rules and contrast pairs, if any

/* 2. slice ids exist */
const ids = new Set(content.screens.map((s) => s.id));
const missing = content.lesson.slice.filter((id) => !ids.has(id));
missing.length ? fail('slice ids missing from screens[]: ' + missing.join(', ')) : ok(`all ${content.lesson.slice.length} slice ids exist in screens[]`);
for (const c of content.chapters) for (const id of c.screens) if (!ids.has(id)) fail(`chapter ${c.id} lists unknown screen ${id}`);

/* 3. no em or en dash */
// the code and styles the lesson runs: the kit's src/, the lesson's own templates/ and lesson.css
const srcFiles = [...walk(join(ROOT, 'src')), ...(existsSync(join(ROOT, 'templates')) ? walk(join(ROOT, 'templates')) : []), ...(existsSync(join(ROOT, 'lesson.css')) ? [join(ROOT, 'lesson.css')] : [])];
const dashFiles = [contentPath, join(ROOT, 'index.html'), ...srcFiles];
let dashHits = 0;
for (const f of dashFiles) {
  read(f).split('\n').forEach((line, i) => {
    if (/[\u2013\u2014]/.test(line)) { dashHits++; fail(`dash (U+2013/U+2014) in ${relative(ROOT, f)}:${i + 1}`); }
  });
}
if (!dashHits) ok(`no em or en dash in content, index.html and ${srcFiles.length} src files`);

/* 3b. no mojibake (NL2 wrote the content once through code page 1255): no character of the Hebrew
   block U+0590 to U+05FF, and none of the sequences it leaves ("ג€" for curly quotes,
   "ֲ" before a middle dot), in content/ and src/ (text files read as UTF-8) */
const TEXT = /\.(json|js|mjs|css|html|md|vtt|txt|svg)$/i;
const textFiles = [...walk(join(ROOT, 'content')), ...srcFiles].filter((p) => TEXT.test(p));
let mojiHits = 0;
for (const f of textFiles) {
  read(f).split('\n').forEach((line, i) => {
    if (/[֐-׿]/.test(line) || line.includes('ג€') || line.includes('ֲ')) { mojiHits++; fail(`mojibake (U+0590 to U+05FF) in ${relative(ROOT, f)}:${i + 1}`); }
  });
}
if (!mojiHits) ok(`no mojibake (U+0590 to U+05FF) in ${textFiles.length} text files under content/ and src/`);

/* 4. icon names */
const { ICON_NAMES } = await import('../src/icons.js');
const used = new Set();
(function collect(v) {
  if (Array.isArray(v)) v.forEach(collect);
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) { if (k === 'icon' && typeof x === 'string') used.add(x); else collect(x); }
})(content);
const unknown = [...used].filter((n) => !ICON_NAMES.includes(n));
unknown.length ? fail('icons used in content but missing in icons.js: ' + unknown.join(', ')) : ok(`all ${used.size} icon names used in content exist in icons.js`);

/* 5. Next: turquoise with an ink label; red is the logo and the title's Start button only (STANDARD 1.6 and section 5;
   rules audit LAY-12, K14: until kit 0.3.0 this check enforced the old red Next; kit 0.3.0 failed the red Start, kit 0.3.2
   allows it, Noy's decision of 8 Dec 2026) */
const tokensCss = read(join(ROOT, 'src', 'tokens.css'));
const frameCss = read(join(ROOT, 'src', 'base.css'));
// the profile and the lesson may add tokens in their own :root blocks (their only hex values)
const profileCss = read(join(ROOT, 'src', 'profiles', KIT.profile + '.css'));
const lessonCss = existsSync(join(ROOT, 'lesson.css')) ? read(join(ROOT, 'lesson.css')) : '';
const rootBlocks = (css) => [...css.matchAll(/:root\s*\{([^}]*)\}/g)].map((m) => m[1]).join('\n');
const allTokens = tokensCss + '\n' + rootBlocks(profileCss) + '\n' + rootBlocks(lessonCss);
const tok = (name) => (allTokens.match(new RegExp(`--${name}:\\s*([^;]+);`)) || [])[1]?.trim();
const ctaSize = parseFloat(tok('wl-fs-next'));
const ctaWeight = parseInt(tok('wl-fw-next'), 10);
const nextRule = (frameCss.match(/\.w-next\s*\{([^}]*)\}/) || [])[1] || '';
{
  // every rule of the base, the profile and the lesson, in cascade order: [selector, declarations]
  const noComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '');
  const rules = [frameCss, profileCss, lessonCss].flatMap((css) => [...noComments(css).matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .flatMap((m) => m[1].split(',').map((sel) => [sel.trim(), m[2]])));
  const decl = (body, prop) => (body.match(new RegExp(`(?:^|;)\\s*${prop}\\s*:\\s*([^;]+)`)) || [])[1]?.trim();
  const last = (sel, prop) => rules.filter(([s, b]) => s === sel && decl(b, prop)).map(([, b]) => decl(b, prop)).pop() || '';
  const bgOf = (sel) => last(sel, 'background') || last(sel, 'background-color');
  const unlockedRule = rules.filter(([s]) => s === '.w-next[data-locked="false"]').map(([, b]) => b).join(';');
  if (ctaSize >= 18.66 && ctaWeight >= 700 && /var\(--wl-fs-next\)/.test(nextRule) && !/font(-size)?\s*:/.test(unlockedRule)) ok(`Next font token ${ctaSize}px weight ${ctaWeight} (large text)`);
  else fail(`Next font token too small or overridden: ${ctaSize}px weight ${ctaWeight}`);
  const nextBg = bgOf('.w-next[data-locked="false"]'), nextInk = last('.w-next[data-locked="false"]', 'color');
  /--wl-turquoise/.test(nextBg) && /--wl-ink\b/.test(nextInk) ? ok('LAY-12 the unlocked Next is turquoise with an ink label')
    : fail(`LAY-12 the unlocked Next must be turquoise with an ink label (red is the logo only): background ${nextBg || '(none)'}, colour ${nextInk || '(none)'}`);
  // red anywhere but the logo and the title's Start button (kit 0.3.2, Noy 8 Dec 2026: "Start the lesson" stays red, as in
  // the approved lessons), unless a later rule for the same selector paints it another colour
  const redAllowed = (s) => /logo/i.test(s) || /^\.w-start(?![\w-])/.test(s);
  const red = [...new Set(rules.filter(([s, b]) => /var\(--wl-red\)/.test(b) && !redAllowed(s)).map(([s]) => s))]
    .filter((s) => rules.filter(([x]) => x === s).some(([, b]) => /var\(--wl-red\)/.test(decl(b, 'background') || decl(b, 'background-color') || decl(b, 'color') || decl(b, 'border-color') || ''))
      && /var\(--wl-red\)/.test(bgOf(s) || last(s, 'color') || last(s, 'border-color') || 'var(--wl-red)'));
  red.length ? fail(`LAY-12 --wl-red is the logo and the title's Start button only; it paints: ${red.join(', ')}`) : ok('LAY-12 --wl-red paints the logo and the title\'s Start button only');
}

/* 6. contrast */
const hex = (name) => { const v = tok(name); if (!/^#[0-9a-f]{6}$/i.test(v || '')) throw new Error('token ' + name + ' is not a hex colour'); return v; };
const lum = (c) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const PAIRS = [
  ['wl-ink', 'wl-stone', 4.5, 'headings and chapter name on the ground and the bar'],
  ['wl-ink', 'wl-ivory', 4.5, 'panel headings'],
  ['wl-ink', 'wl-white', 4.5, 'card text, menu current chapter'],
  ['wl-body-ink', 'wl-white', 4.5, 'answer cards'],
  ['wl-text-2', 'wl-ivory', 4.5, 'context line, subline'],
  ['wl-text-2', 'wl-white', 4.5, 'card body copy'],
  ['wl-muted', 'wl-stone', 4.5, 'step labels'],
  ['wl-muted', 'wl-ivory', 4.5, 'hint line, counters, privacy line, menu chapters'],
  ['wl-navy', 'wl-white', 4.5, 'Previous, Save, Check, Show me'],
  ['wl-teal-ink', 'wl-stone', 4.5, 'Focus labels (Where we are, Lesson goals)'],
  ['wl-teal-ink', 'wl-keypill-bg', 4.5, 'Key idea pill'],
  ['wl-teal-ink', 'wl-white', 4.5, 'current-step icon and today number, "With mapping"'],
  ['wl-correct-head', 'wl-correct-bg', 4.5, 'correct verdict'],
  ['wl-correct-head', 'wl-chip-bg', 4.5, 'Today chip'],
  ['wl-fb-text', 'wl-correct-bg', 4.5, 'strip line, correct'],
  ['wl-error-head', 'wl-error-bg', 4.5, 'wrong verdict'],
  ['wl-fb-text', 'wl-error-bg', 4.5, 'strip line, wrong'],
  ['wl-text-2', 'wl-neutral-bg', 4.5, 'neutral verdict'],
  ['wl-fb-text', 'wl-neutral-bg', 4.5, 'strip line, neutral'],
  ['wl-grey-ink', 'wl-white', 4.5, '"Without mapping"'],
  ['wl-evidence', 'wl-stone', 4.5, 'K1 evidence line'],
  ['wl-idle-ink', 'wl-white', 4.5, 'numbers of steps and stations to come'],
  ['wl-o1-ground', 'wl-turquoise', 4.5, 'Not scored, length and CC chips on glass'],
  ['wl-white', 'wl-o1-ground', 4.5, 'text on dark glass (the darkest ground it sits on)'],
  ['wl-white', 'wl-wash-ground', 4.5, 'FX3: headings and lines straight on the dark Focus wash'],
  ['wl-ink', 'wl-turquoise', 3, 'Next label (large text: 18.7px bold), O1 Start (23px bold): ink on turquoise (red is the logo only)'],
  ['wl-white', 'wl-navy', 3, 'check on navy (graphic)'],
  ['wl-white', 'wl-teal', 3, 'check on teal (graphic)'],
  ['wl-white', 'wl-error', 3, 'cross on red (graphic)'],
  ['wl-navy', 'wl-white', 3, 'focus ring, selected border, markers (UI)'],
  ['wl-teal', 'wl-white', 3, 'correct border (UI)'],
  ['wl-error', 'wl-white', 3, 'wrong border (UI)'],
  ['wl-turquoise', 'wl-white', 2, 'current-step ring (decorative; the label is bold and the state is in aria-current)'],
  ['wl-turquoise', 'wl-o1-ground', 3, 'FX2 G END: "complete" in the brand accent on the dark photo (76.8px, large text)'],
  ['wl-white', 'wl-coach-head', 4.5, 'CO1: "Wawiwa AI Coach" and the close mark on the panel header'],
  ['wl-coach-sub', 'wl-coach-head', 4.5, 'CO1: "Chapter N · verb" under the coach title'],
  ['wl-body-ink', 'wl-white', 4.5, 'CO1: coach bubble text'],
  ['wl-white', 'wl-navy', 4.5, 'CO1: learner bubble text'],
  ['wl-coach-notice', 'wl-coach-notice-bg', 4.5, 'CO1: notice bubble'],
  ['wl-coach-chip', 'wl-white', 4.5, 'CO1: chip text'],
  ['wl-coach-meta', 'wl-coach-ground', 4.5, 'CO1: the privacy line under the input'],
  ['wl-ink', 'wl-white', 4.5, 'CO1: the first-use hint "Stuck? Ask me."'],
  ['wl-navy', 'wl-white', 4.5, 'CO1: "Got it"'],
  ['wl-white', 'wl-stage-ground', 4.5, 'headings and lines on the dark stage ground'],
  ['wl-aqua-text', 'wl-stage-ground', 4.5, 'labels on the dark stage ground'],
  ['wl-glass-text', 'wl-stage-ground', 4.5, 'glass text on the dark stage ground'],
  ['wl-o1-ground', 'wl-turquoise', 4.5, 'a number or icon on a turquoise square'],
  ['wl-teal-ink', 'wl-ivory', 4.5, 'a card kicker on ivory'],
  // kit 0.2.10: the podcast stage (its dark ground's lightest point and darkest edge)
  ['wl-ps-teal-text', 'wl-ps-ground-hi', 4.5, 'podcast stage: point names, the speaker pill, outline buttons'],
  ['wl-ps-cream', 'wl-ps-ground-hi', 4.5, 'podcast stage: the card sentence, captions, the time'],
  ['wl-ps-ground-lo', 'wl-turquoise', 4.5, 'podcast stage: the number on its teal chip, Play, a pressed button'],
  // kit 0.2.11: the reveal game's card (its tiles, the key tile, the buttons) and the bottles' name tags
  ['wl-white', 'wl-rg-panel', 4.5, 'reveal game: the card title, the key line'],
  ['wl-white', 'wl-rg-slate', 4.5, 'reveal game: a tile\'s text, the chips, the table'],
  ['wl-white', 'wl-rg-insight', 4.5, 'reveal game: the key tile\'s text'],
  ['wl-rg-aqua', 'wl-rg-slate', 4.5, 'reveal game: tile labels'],
  ['wl-rg-aqua', 'wl-rg-panel', 4.5, 'reveal game: the summary table\'s head on the card'],
  ['wl-rg-muted', 'wl-rg-panel', 4.5, 'reveal game: the count at the card\'s foot'],
  ['wl-white', 'wl-rg-btn', 4.5, 'reveal game and card media: the buttons'],
  ['wl-rg-tag-ink', 'wl-rg-tag-b', 4.5, 'bottles: a name tag (the canvas; the key button names it for screen readers)'],
  ['wl-md-muted', 'wl-rg-slate', 4.5, 'card media: the narration\'s note'],
  // the lesson's own pairs (its profile tokens, its screens): tests/check.mjs export pairs
  ...(LESSON?.pairs || []),
];
console.log('\n  contrast (text / background, ratio, needed, use)');
for (const [fg, bg, need, use] of PAIRS) {
  const r = ratio(hex(fg), hex(bg));
  const line = `${('--' + fg).padEnd(14)} on ${('--' + bg).padEnd(16)} ${r.toFixed(2).padStart(5)}:1  >= ${need}  ${use}`;
  r >= need ? ok(line) : fail(line);
}
// turquoise is never text on a light ground (it is the glass card's icon colour, and a ring; FX2 G: the
// END keyword on the dark photo, large text, the pair above)
const turquoiseText = [...frameCss.matchAll(/([^{}]+)\{([^}]*[^-]color:\s*var\(--wl-turquoise\)[^}]*)\}/g)].map((m) => m[1].trim()).filter((sel) => !/glass|\.w-tr\[|\.w-end-accent/.test(sel));
turquoiseText.length ? fail('--wl-turquoise used as text colour in frame.css: ' + turquoiseText.join(', ')) : ok('--wl-turquoise is text colour only on dark glass');
console.log('');

/* 7. no learner-facing sentences in src, no italics */
const stripComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');
let sentenceHits = 0;
for (const f of srcFiles.filter((p) => p.endsWith('.js') && !relative(ROOT, p).startsWith(join('src', 'review')))) {
  const code = stripComments(read(f));
  for (const m of code.matchAll(/(['"`])((?:\\.|(?!\1)[^\\\n])*)\1/g)) {
    const s = m[2];
    if (/\b[A-Za-z][a-z]+ [a-z]{2,} [a-z]{2,}/.test(s) && !/[<>=]/.test(s)) { sentenceHits++; fail(`English-looking string in ${relative(ROOT, f)}: ${m[0].slice(0, 70)}`); }
  }
}
if (!sentenceHits) ok('no English sentences in src/*.js string literals');
const italics = srcFiles.filter((p) => p.endsWith('.css') && /font-style:\s*italic|font:\s*italic/.test(read(p)));
italics.length ? fail('italics in ' + italics.map((p) => relative(ROOT, p)).join(', ')) : ok('no italics in src/*.css');
// (Kit, 23 Nov 2026; STANDARD 1.2) no stylesheet styles a screen by id, neither the kit's nor the lesson's: the same id is
// another screen in another lesson (EAI's S15 is not DM's S15). A screen's own look is an option (screen.styles).
{
  const css = srcFiles.filter((p) => p.endsWith('.css'));
  const stray = css.flatMap((p) => [...new Set(stripComments(read(p)).match(/data-screen\s*[~|^$*]?=/g) || [])].map(() => relative(ROOT, p)));
  stray.length ? fail('a stylesheet styles a screen by id (use screen.styles): ' + [...new Set(stray)].join(', ')) : ok(`no stylesheet styles a screen by id (${css.length} stylesheets)`);
  // every option a screen names exists in a stylesheet the lesson loads
  const loaded = css.map(read).join('\n');
  const missing = content.screens.flatMap((s) => [].concat(s.styles || []).filter((n) => !loaded.includes(`data-styles~="${n}"`)).map((n) => `${s.id} "${n}"`));
  missing.length ? fail('screen.styles options with no rule in the kit, the profile or lesson.css: ' + missing.join(', '))
    : ok(`screen.styles: ${content.screens.filter((s) => s.styles).map((s) => s.id + ' ' + [].concat(s.styles).join('+')).join(', ') || 'none used'}; each exists`);
  // the kit's code never names one of this lesson's screen ids (a lesson's own templates/ may)
  const kitJs = walk(join(ROOT, 'src')).filter((p) => p.endsWith('.js'));
  const named = kitJs.flatMap((p) => { const code = stripComments(read(p)); return content.screens.filter((s) => new RegExp(`['"\`]${s.id}['"\`]`).test(code)).map((s) => `${relative(ROOT, p)} ${s.id}`); });
  named.length ? fail('kit code names a screen id of this lesson: ' + named.join(', ')) : ok(`no kit module names a screen id (${kitJs.length} modules)`);
}

/* 8. boot fallback copy */
const html = read(join(ROOT, 'index.html'));
const fb = Object.fromEntries([...html.matchAll(/data-key="(\w+)">([^<]*)</g)].map((m) => [m[1], m[2]]));
const bootOk = Object.entries(content.ui.boot).every(([k, v]) => fb[k] === v) && Object.keys(fb).length === Object.keys(content.ui.boot).length;
bootOk ? ok('index.html boot fallback equals ui.boot') : fail('index.html boot fallback differs from ui.boot');

/* 9. word counts (the counting lives in src/review/words.js, shared with the review mode) */
// FX4: a practice screen at most 35 words with its answer options not counted, a presentation screen 45;
// every hint and feedback line at most 20 (the rule and the counting in words.js)
const { MAX_FEEDBACK_FX4: MAX_FEEDBACK_WORDS, words, screenViews: allViews, screenFeedback, isPractice, limitOf, standardLimit, hasWords } = await import('../src/review/words.js');
const screenViews = (x, c) => allViews(x, c, { options: !isPractice(x) });
// kit 0.3.0: the lesson's own templates count their words too (template.words); one that does not is a WARNING (it counts 0)
{
  const { lessonWords } = await import('./kit.mjs');
  const { counted, failed, own: ownNames } = await lessonWords();
  failed.forEach((f) => console.log(`  WARNING lesson template not loadable for the word count: ${f}`));
  const used = new Set(content.screens.map((s) => s.template));
  const silent = ownNames.filter((t) => used.has(t) && !hasWords(t));
  if (counted.length) ok(`lesson templates counted by their own words(): ${counted.join(', ')}`);
  if (silent.length) console.log(`  WARNING lesson templates with no words() (their screens count 0 words): ${silent.join(', ')}`);
}
// PP1: an adaptive screen counts once per level (core, then each variant merged over the screen, its
// name marked [support] / [stretch]); a variant may carry its own wordLimit
const { variantOf, LEVELS } = await import('../src/adapt.js');
const levelsOf = (s) => [['', s], ...Object.keys(s.variants || {}).map((lv) => [lv, variantOf(s, lv)])];
const tag = (name, lv) => (lv ? `${name} [${lv}]` : name);
// one entry per view the learner sees at once: [name, strings on screen, the screen's wordLimit]
const views = content.screens.flatMap((s) => levelsOf(s).flatMap(([lv, x]) => screenViews(x, content).map(([n, l]) => [tag(n, lv), l, limitOf(x)])));
// FX4: no allowances any more (wordLimit is gone from the content): every view fits its screen's limit
let wordFails = 0;
for (const [name, list, cap] of views) {
  const n = list.reduce((sum, t) => sum + words(t), 0);
  if (n > cap) { wordFails++; fail(`${name}: ${n} on-screen words (max ${cap})`); }
}
if (!wordFails) ok(`on-screen words within the limit in all ${views.length} screen views (practice 35 without the answer options, presentation 45): ${views.map(([n, l]) => n + ' ' + l.reduce((s, t) => s + words(t), 0)).join(', ')}`);
// DM M2 L2: screens whose slide text is kept word for word by the work order state their own limit
// (screen.words: { max, why }); each is listed here for Noy, with its fullest view (not a failure)
const allowed = content.screens.filter((s) => s.words);
allowed.filter((s) => !(s.words.max > standardLimit(s)) || !s.words.why).forEach((s) => fail(`${s.id}: words needs max above the standard ${standardLimit(s)} and a reason (why)`));
if (allowed.length) {
  console.log(`  WARNING ${allowed.length} screens over the standard word budget by the work order (slide text kept word for word; Noy decides):`);
  for (const s of allowed) {
    const most = Math.max(...screenViews(s, content).map(([, l]) => l.reduce((n, t) => n + words(t), 0)));
    console.log(`          ${s.id}: ${most} words in its fullest view (standard ${standardLimit(s)}, allowed ${s.words.max}): ${s.words.why}`);
  }
}
// the key line: one sentence of the trainer's, at most 15 words, at most one per screen view
const keyByScreen = content.screens.map((s) => { const list = []; (function c(v) { if (Array.isArray(v)) v.forEach(c); else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) { if (k === 'keyLine' && typeof x === 'string') list.push(x); else c(x); } })(s); return [s.id, list]; }).filter(([, l]) => l.length);
// (a slide's own line kept word for word may be longer: screen.keyLineWhy says so, listed as a WARNING)
const whyOf = (id) => content.screens.find((s) => s.id === id).keyLineWhy;
const longKey = keyByScreen.flatMap(([id, l]) => l.filter((t) => words(t) > 15 && !whyOf(id)).map((t) => `${id}: ${words(t)} words`));
keyByScreen.filter(([id, l]) => whyOf(id) && l.some((t) => words(t) > 15)).forEach(([id]) => console.log(`  WARNING ${id}: key line over 15 words: ${whyOf(id)}`));
const manyKey = keyByScreen.filter(([, l]) => l.length > 1).map(([id, l]) => `${id}: ${l.length} key lines`);
longKey.length || manyKey.length ? fail('key lines: ' + [...longKey, ...manyKey].join('; '))
  : ok(`key lines: ${keyByScreen.length} screens, one each, at most 15 words (${keyByScreen.map(([id, l]) => id + ' ' + words(l[0])).join(', ')})`);
const feedbackLines = [
  // a chapter's pause marker counts even when its last screen is not in content yet
  ...content.chapters.filter((c) => c.pauseMarker && !ids.has(c.screens[c.screens.length - 1])).map((c) => [`${c.id} pauseMarker`, c.pauseMarker]),
  ...content.screens.flatMap((s) => levelsOf(s).flatMap(([lv, x]) => screenFeedback(x, content).map(([k, v]) => [tag(k, lv), v]))),
];
const longFb = feedbackLines.filter(([, v]) => words(v) > MAX_FEEDBACK_WORDS);
longFb.forEach(([k, v]) => fail(`${k}: ${words(v)} words (max ${MAX_FEEDBACK_WORDS})`));
if (!longFb.length) ok(`all ${feedbackLines.length} hints, feedback lines and pause markers at most ${MAX_FEEDBACK_WORDS} words`);

/* 10. tracking metadata */
const TYPES = ['choice', 'matching', 'fill-in'], RESULTS = ['graded', 'neutral'];
const BLOOM = ['Remember', 'Understand', 'Apply', 'Analyze', 'Evaluate', 'Create'];
const interactions = content.screens.flatMap((s) => [...(s.tracking || []).map((t) => [s, t]), ...(s.stops || []).map((st) => [s, st.tracking, st])]);
const seen = new Set();
let metaFails = 0;
const metaFail = (m) => { metaFails++; fail(m); };
for (const [s, t, stop] of interactions) {
  const where = `${s.id} ${t?.id || '(no id)'}`;
  // (FX3: a final "b" = an item's second version, S21)
  if (!t || !new RegExp(`^${KIT.idPrefix}[A-Z0-9]+_\\d+b?$`).test(t.id)) { metaFail(`${where}: missing or malformed id (${KIT.idPrefix}<screen>_<n>)`); continue; }
  if (seen.has(t.id)) metaFail(`${where}: duplicate interaction id`);
  seen.add(t.id);
  if (!TYPES.includes(t.type)) metaFail(`${where}: type "${t.type}" not one of ${TYPES.join(', ')}`);
  if (!('correctResponse' in t)) metaFail(`${where}: correctResponse missing (null when there is none)`);
  if (typeof t.scored !== 'boolean') metaFail(`${where}: scored must be true or false`);
  if (!BLOOM.includes(t.bloom)) metaFail(`${where}: bloom "${t.bloom}" not a Bloom level`);
  if (!RESULTS.includes(t.result)) metaFail(`${where}: result "${t.result}" not one of ${RESULTS.join(', ')}`);
  if (t.result === 'neutral' && t.correctResponse !== null) metaFail(`${where}: neutral interaction with a correctResponse`);
  if (t.result === 'graded') {
    const key = keyOf(s, t, stop);
    if (t.correctResponse !== key) metaFail(`${where}: correctResponse "${t.correctResponse}" but the content's key is "${key}"`);
    if (t.type === 'choice' && key.includes(',') && t.multiple !== true) metaFail(`${where}: several correct options but multiple is not true`);
  }
}
// The key the content itself defines for a graded interaction, in the response encoding:
// option letters in on-screen order; sort = "card.column" pairs; diagram = hotspot letters; tiles = numbers.
function keyOf(s, t, stop) {
  const letters = (opts) => opts.map((o, i) => (o.correct ? String.fromCharCode(97 + i) : null)).filter(Boolean).join(',');
  // (FX2 D: S17 cases and S18A fields keep the sort's matching pattern, "card.column")
  if (s.template === 'sort' || s.template === 'sortDeck' || s.variant === 'cases' || s.variant === 'fields') return s.cards.map((c) => `${c.id ?? c.n}.${c.column}`).join(',');
  if (s.template === 'bpmn' && s.variant === 'label') return s.labels.map((l) => `${l.code}.${l.target}`).join(',');
  if (s.variant === 'tiles') return s.tiles.filter((x) => x.correct).map((x) => String(x.n)).join(',');
  // NL3 flags: the map's flagged fields in number order; the line's flags as one-character code.step
  if (s.template === 'flags') return s.variant === 'map' ? s.map.filter((x) => x.correct).map((x) => String(x.n)).join(',') : s.flags.map((f) => `${f.code}.${f.target}`).join(',');
  if (s.variant === 'pair') return letters(s.situations.find((x) => x.trackingId === t.id)?.options || []);
  if (s.template === 'check') {
    const it = s.items.flatMap((x) => [x, ...(x.b ? [{ ...x, ...x.b }] : [])]).find((x) => x.trackingId === t.id); // FX3: version b too
    if (!it) return '';
    return it.kind === 'tiles' ? it.tiles.filter((x) => x.correct).map((x) => String(x.n)).join(',') : letters(it.options);
  }
  if (s.variant === 'rounds') {
    const r = s.rounds.find((x) => x.trackingId === t.id);
    const i = r ? s.options.findIndex((o) => o.id === r.correct) : -1;
    return i < 0 ? '' : String.fromCharCode(97 + i);
  }
  return letters((stop || s).options || []);
}
// interaction ids referenced by fields, rows and chips must be declared in tracking[]
const refs = content.screens.flatMap((s) => [
  ...(s.fields || []).map((f) => [s.id, f.trackingId]),
  ...Object.values(s.states || {}).flatMap((st) => (st.fields || []).map((f) => [s.id, f.trackingId])),
  ...(s.steps || []).flatMap((st) => [...(st.rows || []).map((r) => [s.id, r.trackingId]), ...(st.trackingId ? [[s.id, st.trackingId]] : [])]),
  ...(s.situations || []).map((x) => [s.id, x.trackingId]),
  ...(s.rounds || []).map((r) => [s.id, r.trackingId]),
  // (kit 0.2.11: a reveal game's items are pieces to open, not questions: nothing tracked)
  ...(s.template === 'revealGame' ? [] : s.items || []).flatMap((it) => [[s.id, it.trackingId], ...(it.b ? [[s.id, it.b.trackingId]] : [])]),
  ...(s.step2?.field ? [[s.id, s.step2.field.trackingId]] : []),
]);
// The score (Noy, 23 Nov 2026; STANDARD 1.2, 1.5): every lesson gives one, from the scored questions spread along
// the lesson (tracking scored: true, graded only, on slice screens); pass mark 70 (Noy, 29 Nov 2026; was 80); one attempt, no retake (a
// completion.retake true is the EAI pilot's older rule: a WARNING). completion.scoredScreens, if kept, limits the count.
const comp = content.lesson.completion || {};
const inSlice = new Set(content.lesson.slice);
// (a check item's second version, version b, only shows on a retake: one attempt counts version a)
const scored = interactions.filter(([s, t]) => t?.scored && (t.version || 'a') === 'a' && inSlice.has(s.id) && (!comp.scoredScreens || comp.scoredScreens.includes(s.id)));
const neutralScored = interactions.filter(([, t]) => t?.scored && t.result === 'neutral');
if (neutralScored.length) metaFail('a neutral interaction is marked scored (neutral questions never count): ' + neutralScored.map(([, t]) => t.id).join(', '));
if (!scored.length) metaFail('completion: no scored question in the lesson (every lesson gives a score from its questions: mark them scored: true)');
else if (comp.passMark !== 70) metaFail(`completion: pass mark ${comp.passMark} (the standard is 70)`);
else ok(`score: ${scored.length} scored questions on ${new Set(scored.map(([s]) => s.id)).size} screens along the lesson (${[...new Set(scored.map(([s]) => s.id))].join(', ')}), pass mark ${comp.passMark}, ${comp.retake ? 'retake ALLOWED' : 'one attempt, no retake'}`);
// kit 0.3.27: the result or the end screen reports the finish to the LMS (engine endsLesson); without them a screen must do it itself
if (scored.length && !content.lesson.slice.map((id) => content.screens.find((s) => s.id === id)).some((s) => s && (['result', 'end'].includes(s.template) || s.variant === 'close' || s.finishes)))
  metaFail('completion: nothing finishes the lesson, so the LMS never gets the score (add the result or the end screen)');
if (comp.retake) console.log('  WARNING completion.retake is true: the standard is one attempt, no retake (Noy, 23 Nov 2026)');
if (comp.scoredScreens) console.log(`  WARNING completion.scoredScreens limits the score to ${comp.scoredScreens.join(', ')} (the standard: the questions along the lesson)`);
// fast-track cards: every route lands on a screen of the same chapter, the jump on its landing screen
for (const c of content.chapters.filter((x) => x.fastTrack)) {
  const card = content.screens.find((x) => x.id === c.fastTrack.card);
  const routes = card ? [...card.routing.correctFirstTry.choices, card.routing.wrong, card.routing.skipped] : [];
  if (!card || routes.some((r) => !c.screens.includes(r.to)) || !routes.some((r) => r.route === 'skip' && r.to === c.fastTrack.landing))
    metaFail(`${c.id}: fast-track card ${c.fastTrack.card} must route inside the chapter and jump to ${c.fastTrack.landing}`);
}
for (const [sid, id] of refs) if (!seen.has(id)) metaFail(`${sid}: ${id} is used on screen but has no tracking entry`);
if (!metaFails) ok(`all ${seen.size} interactions have full tracking metadata (${[...seen].join(', ')})`);

/* 11. arrow glyph */
const arrowIn = [...JSON.stringify(content.ui).matchAll(/\u2192/g)].length + srcFiles.filter((f) => /\u2192/.test(read(f))).length;
arrowIn ? fail('arrow glyph (U+2192) in ui strings or src: use icon("arrow-right")') : ok('no arrow glyph in ui strings or src (icon arrow-right exists)');

/* 12. hex allowlist: the approved tokens only */
const ALLOWED = [...allTokens.matchAll(/--wl-[\w-]+:\s*(#[0-9A-Fa-f]{6})\s*;/g)].map((m) => m[1].toUpperCase());
let hexHits = 0;
// (a profile's or the lesson's own :root block is where its tokens are defined: its hex values are the tokens)
for (const f of srcFiles.filter((p) => /\.(css|js)$/.test(p) && !p.endsWith('tokens.css'))) {
  read(f).replace(/:root\s*\{[^}]*\}/g, (m) => m.replace(/[^\n]/g, ' ')).split('\n').forEach((line, i) => {
    for (const m of line.matchAll(/#[0-9a-fA-F]{3,8}\b/g)) {
      if (!ALLOWED.includes(m[0].toUpperCase())) { hexHits++; fail(`hex ${m[0]} not an approved token in ${relative(ROOT, f)}:${i + 1}`); }
    }
  });
}
if (!hexHits) ok(`every hex colour in src/ is an approved token (${ALLOWED.length} allowed)`);

/* 12b. video media (R2): the files the player reads exist, stops sit in order inside the video. Kit 0.3.2 (Noy: films on
   Vimeo, the kit's own player unchanged): media.src may be a Vimeo progressive link (VIMEO_SRC) with no local file; the
   captions (VTT) and the poster must then be local files (the poster shows until the remote film's metadata arrive) */
const VIMEO_SRC = /^https:\/\/player\.vimeo\.com\/progressive_redirect\/playback\/\S+$/;
const localFiles = (m, ...more) => [VIMEO_SRC.test(m.src || '') ? null : m.src, ...more, ...(m.captions || []).map((c) => c.src)].filter((p, i) => p !== null || i > 0);
const vimeoNeeds = (m) => (VIMEO_SRC.test(m.src || '') ? [!m.poster ? 'media.poster (a local picture) is required with a Vimeo src' : null, !m.captions?.length ? 'media.captions (a local VTT) is required with a Vimeo src' : null].filter(Boolean) : []);
const videos = content.screens.filter((s) => s.template === 'video');
const tempMedia = [];
let mediaFails = 0;
for (const s of videos) {
  const m = s.media || {};
  const files = localFiles(m, ...(VIMEO_SRC.test(m.src || '') && m.poster ? [m.poster] : []));
  files.filter((p) => !p || !existsSync(join(ROOT, p))).forEach((p) => { mediaFails++; fail(`${s.id}: media file missing ${p}`); });
  vimeoNeeds(m).forEach((msg) => { mediaFails++; fail(`${s.id}: ${msg}`); });
  if (!(m.duration > 0) || !/^\d+:\d\d$/.test(m.length || '')) { mediaFails++; fail(`${s.id}: media.duration (seconds) and media.length (m:ss) are required`); }
  const ts = (s.stops || []).map((x) => x.t);
  if (ts.some((t, i) => !(t > 0) || t >= m.duration || (i && t <= ts[i - 1]))) { mediaFails++; fail(`${s.id}: stop times ${ts.join(', ')} must rise and sit inside ${m.duration}s`); }
  if (m.temp) tempMedia.push(...files.map((p) => `${s.id}: ${p}`));
  // the film's cue file decides the duration and the stops (media.cues): the content must equal it, never a typed time
  if (m.cues) {
    if (!existsSync(join(ROOT, m.cues))) { mediaFails++; fail(`${s.id}: cue file missing ${m.cues}`); }
    else {
      const cue = JSON.parse(read(join(ROOT, m.cues)));
      const want = (s.stops || []).map((x) => cue.stops.find((y) => y.id === x.cueId)?.t);
      if (cue.duration !== m.duration || want.join() !== ts.join()) { mediaFails++; fail(`${s.id}: duration ${m.duration} and stops ${ts.join(', ')} differ from ${m.cues} (${cue.duration}; ${want.join(', ')})`); }
    }
  }
}
if (!mediaFails) ok(`${videos.length} videos: media and captions exist, stop times in order (${videos.map((s) => s.id + ' ' + s.stops.map((x) => x.t + 's').join('/')).join(', ')})`);
// a film whose captions were written from the script and not checked against its audio (media.captionsDraft)
const draftCaps = videos.filter((s) => s.media?.captionsDraft);
if (draftCaps.length) {
  console.log(`  WARNING ${draftCaps.length} film(s) with DRAFT captions (written from the production script, not checked against the audio; replace with the film's own captions):`);
  draftCaps.forEach((s) => console.log(`          ${s.id}: ${s.media.captions[0].src}`));
}
// 12c. kit 0.2.10: the podcast stage reads its film, poster, captions and cue file (modes, points, items, the drawings
// beside the cue file); the content's duration is the cue file's, and the cue times are in order inside the film
for (const s of content.screens.filter((x) => x.template === 'podcastStage')) {
  const m = s.media || {};
  const bad = (msg) => { mediaFails++; fail(`${s.id}: ${msg}`); };
  localFiles(m, m.poster, m.cues).filter((p) => !p || !existsSync(join(ROOT, p))).forEach((p) => bad(`media file missing ${p}`)); // (kit 0.3.2: a Vimeo src has no local file)
  vimeoNeeds(m).forEach(bad);
  if (!m.captions?.length) bad('media.captions (the film\'s VTT) is required');
  if (!m.cues || !existsSync(join(ROOT, m.cues))) continue;
  let cue;
  try { cue = JSON.parse(read(join(ROOT, m.cues))); } catch (e) { bad(`${m.cues} does not parse: ${e.message}`); continue; }
  const D = cue.duration;
  if (!(m.duration > 0) || m.duration !== D) bad(`media.duration ${m.duration} differs from ${m.cues} (${D})`);
  const modes = cue.modes || [], pts = cue.points || [], items = cue.items || [];
  if (!modes.length || modes[0].t !== 0 || modes.some((x, i) => !['big', 'corner'].includes(x.mode) || (i && x.t <= modes[i - 1].t) || x.t >= D)) bad(`${m.cues}: modes must start at 0, rise inside the film and be "big" or "corner"`);
  if (!pts.length || pts.some((p, i) => !p.name || !p.text || !(p.t < p.end) || p.end > D || (i && p.t < pts[i - 1].end))) bad(`${m.cues}: every point needs name, text, t < end inside the film, in order, never overlapping`);
  pts.filter((p) => p.icon && !existsSync(join(ROOT, dirname(m.cues), p.icon))).forEach((p) => bad(`${m.cues}: point ${p.n} drawing missing ${p.icon}`));
  if (items.some((x, i) => !(x.t < x.end) || !x.text || (i && x.t < items[i - 1].t))) bad(`${m.cues}: items need t < end and text, in order`);
  if (!mediaFails) ok(`${s.id}: podcast stage media exist; ${modes.length} modes, ${pts.length} points (drawings ${pts.filter((p) => p.icon).length}), ${items.length} lines, ${D}s as in the content`);
  if (m.temp) tempMedia.push(`${s.id}: ${m.src}`);
}
// 12d. kit 0.2.11: a reveal game: a mechanic the kit knows, 2 to 12 items with unique ids and names, every item's
// media a known kind (a narration's audio file exists), the backdrop file, enough slots, the summary's columns
{
  const { MECHANICS } = await import('../src/templates/revealGame.js').catch(() => ({ MECHANICS: null }));
  const { MEDIA_KINDS: KIT_KINDS } = await import('../src/media.js');
  // kit 0.3.6 (EAI M3 L1): a kind the lesson's own templates add with registerMedia('<kind>', ...) is known too
  const lessonKinds = (KIT.templates || []).filter((p) => existsSync(join(ROOT, p)))
    .flatMap((p) => [...read(join(ROOT, p)).matchAll(/registerMedia\(\s*['"]([\w-]+)['"]/g)].map((m) => m[1]));
  const MEDIA_KINDS = [...new Set([...KIT_KINDS, ...lessonKinds])];
  if (lessonKinds.length) ok(`media kinds added by the lesson's templates: ${[...new Set(lessonKinds)].join(', ')}`);
  for (const s of content.screens.filter((x) => x.template === 'revealGame')) {
    const bad = []; const items = s.items || [];
    const mech = s.mechanic || 'bottles';
    // (a lesson may add its own mechanic from its own templates/ module with registerMechanic: a warning, not a failure)
    if (MECHANICS && !MECHANICS[mech]) console.log(`  WARNING ${s.id}: mechanic "${mech}" is not one of the kit's (${Object.keys(MECHANICS).join(', ')}): a lesson module must register it`);
    if (items.length < 2 || items.length > 12) bad.push(`${items.length} items (2 to 12)`);
    if (new Set(items.map((i) => i.id)).size !== items.length || items.some((i) => !i.id || !i.name)) bad.push('every item needs a unique id and a name');
    const parts = s.parts || [{ key: 'text' }];
    // (kit 0.3.7: a memory item's card shows its pair, test and mistake instead of the parts)
    items.filter((i) => !(mech === 'memory' && (i.pair || i.test)) && !parts.some((p) => i[p.key] != null && i[p.key] !== '')).forEach((i) => bad.push(`item ${i.id} has none of the parts (${parts.map((p) => p.key).join(', ')})`));
    items.filter((i) => i.media && !MEDIA_KINDS.includes(i.media.kind)).forEach((i) => bad.push(`item ${i.id}: media kind "${i.media.kind}" unknown (${MEDIA_KINDS.join(', ')})`));
    items.filter((i) => i.media && i.media.kind !== 'narration' && !i.media.alt).forEach((i) => bad.push(`item ${i.id}: media needs alt`));
    items.filter((i) => i.media?.kind === 'narration' && (!i.media.src || !existsSync(join(ROOT, i.media.src)))).forEach((i) => bad.push(`item ${i.id}: narration file missing ${i.media.src}`));
    // kit 0.3.7: an image's file exists; memory pairs: two words per item (faces), at most 6 pairs (12 cards, rows of five)
    items.filter((i) => i.media?.kind === 'image' && (!i.media.src || !existsSync(join(ROOT, i.media.src)))).forEach((i) => bad.push(`item ${i.id}: image file missing ${i.media.src}`));
    if (mech === 'memory') {
      items.filter((i) => !Array.isArray(i.faces) || i.faces.length !== 2 || i.faces.some((f) => !f)).forEach((i) => bad.push(`item ${i.id}: memory needs faces: [word, word]`));
      if (items.length > 6) bad.push(`${items.length} pairs (memory: at most 6)`);
    }
    if (s.backdrop?.src && !existsSync(join(ROOT, s.backdrop.src))) bad.push(`backdrop missing ${s.backdrop.src}`);
    if (s.slots && s.slots.length < items.length) bad.push(`${s.slots.length} slots for ${items.length} items`);
    if (s.summary?.cols && s.summary.cols.some((c) => !c.key || !c.label)) bad.push('summary.cols need key and label');
    if (bad.length) { mediaFails++; fail(`${s.id}: reveal game: ${bad.join('; ')}`); }
    else ok(`${s.id}: reveal game (${mech}): ${items.length} items, media ${[...new Set(items.map((i) => i.media?.kind).filter(Boolean))].join(', ')}${s.backdrop?.src ? ', backdrop exists' : ''}`);
  }
}
// 12f. kit 0.3.9, BRD-02 (Noy, 13 Dec 2026, DM M4 L1: "the first screen should have the course photo... then where we
// stand today; the kit must remember"): the opening is fixed: the first screen is the title on the course's own cover
// (no photo = the kit's cover, assets/covers/<profile>.jpg; a named photo must be the same picture), the second is
// moduleMap ("where you are")
{
  const { createHash } = await import('node:crypto');
  const order = (content.lesson?.slice?.length ? content.lesson.slice : content.chapters.flatMap((c) => c.screens)).map((id) => content.screens.find((s) => s.id === id)).filter(Boolean);
  const [first, second] = order;
  const coverRel = `assets/covers/${KIT.profile}.jpg`;
  const sha = (p) => createHash('sha1').update(readFileSync(p)).digest('hex');
  const bad = [];
  if (first?.template !== 'title') bad.push(`the first screen is ${first?.id} (${first?.template}), not the title`);
  else if (existsSync(join(ROOT, coverRel))) {
    const src = typeof first.photo === 'object' && first.photo ? first.photo.src : null;
    if (first.photo === false) bad.push(`${first.id}: photo false (the title stands on the course cover)`);
    else if (src && (!existsSync(join(ROOT, src)) || sha(join(ROOT, src)) !== sha(join(ROOT, coverRel)))) bad.push(`${first.id}: its photo ${src} is not the course cover (leave photo out, or "cover")`);
  }
  if (second?.template !== 'moduleMap') bad.push(`the second screen is ${second?.id} (${second?.template}), not moduleMap ("where you are")`);
  bad.length ? fail(`BRD-02 the opening: ${bad.join('; ')}`) : ok(`BRD-02 the opening: ${first.id} title on the course cover, ${second.id} moduleMap`);
}
// kit 0.3.9 (DM M4 L1): index.html links lesson.css only if it existed at kit:sync; one added later is not loaded
if (existsSync(join(ROOT, 'lesson.css')) && !read(join(ROOT, 'index.html')).includes('lesson.css')) fail('lesson.css exists but index.html does not link it: run npm run kit:sync (it writes the link)');
// 12g. kit 0.3.10: the case card (caseCard): content.card with steps and rows (each row a store key), every screen's
// cardStep one of the steps and every fill row one of the rows
for (const s of content.screens.filter((x) => x.template === 'caseCard')) {
  const C = content.card; const bad = [];
  if (!C || !C.steps?.length || !C.rows?.length || !C.title) bad.push('content.card needs title, steps and rows');
  else {
    if (!C.steps.some((x) => x.id === s.cardStep)) bad.push(`cardStep "${s.cardStep}" is not a step of content.card`);
    (s.fill || []).forEach((f) => { if (!C.rows.some((r) => r.id === f.row)) bad.push(`fill row "${f.row}" is not a row of content.card`); });
    C.rows.filter((r) => !r.store).forEach((r) => bad.push(`card row ${r.id} has no store key`));
    if (s.finish?.button) bad.push('finish.button needs the lesson to register its file maker (registerCardFile): check by hand');
  }
  bad.length ? (bad.every((b) => b.includes('by hand')) ? console.log(`  WARNING ${s.id}: caseCard: ${bad.join('; ')}`) : fail(`${s.id}: caseCard: ${bad.join('; ')}`))
    : ok(`${s.id}: caseCard step ${s.cardStep}, ${(s.fill || []).length} fields`);
}
// kit 0.3.16 (Noy, 20 Dec 2026, repeated: "what matters is that the photo is not hidden by the big number card"): a chapter
// opener's photo names its `place` (left-* / right-*: where the photo is calm), so the kit puts the card on that side and
// the photo's subject stays in view (PHO-05). The photo stays soft behind the card, as approved.
{
  const noPlace = content.screens.filter((s) => s.template === 'opener').filter((s) => {
    const ph = s.photo || content.chapters.find((c) => c.id === s.chapter)?.photo;
    return ph && ph !== false && !/^(left|right)/.test(String(ph.place || ''));
  }).map((s) => s.id);
  noPlace.length ? console.log(`  WARNING PHO-05 chapter openers whose photo has no place (left or right): the card may cover the photo's subject: ${noPlace.join(', ')}`)
    : ok('every chapter opener photo names its calm side (PHO-05)');
}
// kit 0.3.17, LAY-33 (Noy, EAI M3 L1, 14 Dec 2026: `closing` rendered as bare text over the photo in the EAI profile): the
// types first built for DM M2 L2 (src/templates/dm.js, dm2.js) are styled in profiles/dm.css only; on another profile
// they show unstyled. Warn, with the screens, until the type gets that profile's look.
{
  const DM_ONLY = ['bring', 'questionTiles', 'questionCards', 'dimensionMap', 'goalCards', 'closing', 'checklist', 'revealTable', 'quiz', 'client', 'stages', 'builder', 'caseFile', 'twoCols', 'podcast', 'poll', 'funnelCalc', 'dataTable', 'infographic', 'call']; // (kit 0.3.37: workbookStop and homeStop are in the base)
  const own = new Set((KIT.templates || []).flatMap((p) => existsSync(join(ROOT, p)) ? [...read(join(ROOT, p)).matchAll(/export const (\w+)\s*=/g)].map((m) => m[1]) : []));
  const off = KIT.profile === 'dm' ? [] : content.screens.filter((s) => DM_ONLY.includes(s.template) && !own.has(s.template)).map((s) => `${s.id} (${s.template})`);
  off.length ? console.log(`  WARNING LAY-33 types styled only for Digital Marketing, used on the ${KIT.profile} profile (they show unstyled): ${off.join(', ')}`)
    : ok(`LAY-33 every type used is styled for the ${KIT.profile} profile`);
}
// 12e. kit 0.3.7: the table that opens (openTable): 2 to 4 columns (rows: 2 to 9), unique ids, a name and lines each;
// every mark names a column of the screen and has a title and two lines
for (const s of content.screens.filter((x) => x.template === 'openTable')) {
  const bad = [];
  const rowsV = s.variant === 'rows';
  const list = (rowsV ? s.rows : s.columns) || [];
  const [lo, hi] = rowsV ? [2, 9] : [2, 4];
  if (list.length < lo || list.length > hi) bad.push(`${list.length} ${rowsV ? 'rows' : 'columns'} (${lo} to ${hi})`);
  if (new Set(list.map((c) => c.id)).size !== list.length || list.some((c) => !c.id || !c.name || !(c.lines || []).length)) bad.push('every column needs a unique id, a name and lines');
  (s.marks || []).forEach((m) => { if (!list.some((c) => c.id === m.column)) bad.push(`mark ${m.id}: no column "${m.column}"`); if (!m.title || (m.lines || []).length !== 2) bad.push(`mark ${m.id}: a title and two lines`); });
  if (bad.length) fail(`${s.id}: openTable: ${bad.join('; ')}`);
  else ok(`${s.id}: openTable (${rowsV ? 'rows' : 'columns'}): ${list.length}, marks ${(s.marks || []).length}`);
}
if (tempMedia.length) {
  console.log(`  WARNING ${tempMedia.length} temp video files in use (silent placeholders from tools/make-placeholder-video.mjs, replace with the films):`);
  tempMedia.forEach((t) => console.log('          ' + t));
}

/* 13. image slots */
const slots = content.screens.flatMap((s) => [
  ...(s.image ? [[s.id, s.image]] : []),
  ...(s.cases || []).map((c) => [`${s.id} ${c.id}`, c.image]),
  ...(s.situations || []).filter((x) => x.image).map((x) => [`${s.id} ${x.id}`, x.image]), // FX1 E4: S06's stills
  ...(s.tiles || []).filter((x) => x.image).map((x) => [`${s.id} tile ${x.n}`, x.image]), // DM S05: the deck's own screenshot
]);
let imgFails = 0;
const temps = [];
// DM M2 L2: a placeholder (temp: true) needs its generator prompt file; a real picture taken from the deck
// (temp: false) names its source instead (image.source: the slide and the picture's name)
// (kit: a lesson whose photos are recorded in one photo manifest names it in kit.json "photoManifest" (STANDARD 1.9:
// generator, settings, prompt, seed and crop); then a final photo needs no source of its own)
const MANIFEST = KIT.photoManifest && existsSync(join(ROOT, KIT.photoManifest));
if (KIT.photoManifest && !MANIFEST) fail(`kit.json photoManifest ${KIT.photoManifest} does not exist`);
const promptOk = (img) => (img.temp ? !!img.prompt && existsSync(join(ROOT, img.prompt)) : !!img.source || MANIFEST || (!!img.prompt && existsSync(join(ROOT, img.prompt))));
for (const [where, img] of slots) {
  if (!img || !('src' in img) || !('alt' in img) || !('prompt' in img) || typeof img.temp !== 'boolean') { imgFails++; fail(`${where}: image needs src, alt, prompt, temp`); continue; }
  if (img.src && !existsSync(join(ROOT, img.src))) { imgFails++; fail(`${where}: image file missing ${img.src}`); }
  if (!img.alt || !img.alt.trim()) { imgFails++; fail(`${where}: image has no alt text`); }
  if (!promptOk(img)) { imgFails++; fail(`${where}: ${img.temp ? 'prompt file missing ' + img.prompt : 'a real picture needs its source'}`); }
  if (img.temp) temps.push(`${where}: ${img.src}`);
}
if (!imgFails) ok(`all ${slots.length} image slots have a file, alt text, and a prompt file (placeholders) or a source (deck pictures): ${slots.map(([w]) => w).join(', ')}`);
// kit 0.3.4: an explorer tile's photo (tiles[i].photo: a path in the lesson's assets, or { src, position }) exists
const tilePhotos = content.screens.filter((s) => s.template === 'explorer').flatMap((s) => (s.tiles || []).filter((t) => t.photo).map((t) => [`${s.id} tile ${t.n}`, typeof t.photo === 'string' ? t.photo : t.photo.src]));
if (tilePhotos.length) {
  const miss = tilePhotos.filter(([, p]) => !p || !existsSync(join(ROOT, p)));
  miss.length ? miss.forEach(([w, p]) => fail(`${w}: tile photo file missing ${p}`)) : ok(`${tilePhotos.length} explorer tile photos exist (${[...new Set(tilePhotos.map(([, p]) => p.split('/').pop()))].length} files, none twice: ${new Set(tilePhotos.map(([, p]) => p)).size === tilePhotos.length})`);
}
// the scene photos: one per chapter with screens (Stage photo, Focus wash) and a screen's own; paths in the content
const photos = [...content.chapters.filter((c) => c.screens.length).map((c) => [c.id, c.photo]), ...content.screens.filter((s) => s.photo).map((s) => [s.id, s.photo])];
const badPhotos = photos.filter(([, p]) => !p || !p.src || !existsSync(join(ROOT, p.src)) || typeof p.temp !== 'boolean' || !promptOk(p));
badPhotos.length ? badPhotos.forEach(([w]) => fail(`${w}: photo missing, its file missing, or no prompt file (placeholder) / source (deck picture)`)) : ok(`${photos.length} scene photos exist, each with its prompt file or source (${[...new Set(photos.map(([, p]) => p.src.split('/').pop()))].join(', ')})`);
[...new Set(photos.filter(([, p]) => p && p.temp).map(([, p]) => p.src))].forEach((src) => temps.push(`photo: ${src} (${photos.filter(([, p]) => p.src === src).map(([w]) => w).join(', ')})`));
// no text in images is a rule for the generator; here: every prompt file says so
// (a picture with a source, a screenshot or a deck picture, is not generated: its notes file may describe text)
const prompts = [...new Set([...slots.map(([, i]) => i), ...photos.map(([, p]) => p)].filter((i) => i && !i.source).map((i) => i.prompt).filter(Boolean))];
const noRule = prompts.filter((p) => existsSync(join(ROOT, p)) && !/no text/i.test(read(join(ROOT, p))));
noRule.length ? fail('prompt files without the "no text in the image" rule: ' + noRule.join(', ')) : ok(`${prompts.length} prompt files, each with the "no text in the image" rule`);
// kit 0.3.15 (Noy, 14 Dec 2026: the bar says what you do at each stage, in action words): every step is an action from
// src/steps.js (each with its fixed icon). A screen with no step takes its type's action; a `step.verb` that is not on the
// list (a name of the part: "Pairs", "Done?") is replaced by the type's action on screen, and listed here so the content
// is cleaned. More action words: ask the lessons manager to add them to the list, never a part's name.
{
  const { isStepVerb, stepOf } = await import('../src/steps.js');
  const off = content.screens.filter((s) => s.step?.verb && !s.step.join && !isStepVerb(s.step.verb)).map((s) => `${s.id} "${s.step.verb}" (shows ${stepOf({ ...s, step: null }).verb})`);
  off.length ? console.log(`  WARNING step words not on the action list (src/steps.js), shown as their type's action: ${off.join(', ')}`)
    : ok('every step is an action word of the list (src/steps.js)');
}if (temps.length) {
  console.log(`  WARNING ${temps.length} temp images in use (board references, replace before release):`);
  temps.forEach((t) => console.log('          ' + t));
}

/* 14. fonts load offline */
const fontsCss = read(join(ROOT, 'src', 'fonts.css'));
const google = [join(ROOT, 'index.html'), ...srcFiles].filter((f) => /fonts\.googleapis|fonts\.gstatic/.test(read(f)));
const faces = [...fontsCss.matchAll(/font-family:\s*"(\w+)";[^}]*font-weight:\s*(\d+);[^}]*url\(([^)]+)\)/g)].map((m) => ({ family: m[1], weight: m[2], file: join(ROOT, 'src', m[3]) }));
const missingFace = faces.filter((x) => !existsSync(x.file));
const need = ['Assistant 400', 'Assistant 600', 'Assistant 700', 'Assistant 800', 'Roboto 400', 'Roboto 500', 'Roboto 700'];
const have = faces.map((x) => `${x.family} ${x.weight}`);
const lacking = need.filter((n) => !have.includes(n));
google.length || missingFace.length || lacking.length
  ? fail(`fonts: ${google.length ? 'Google Fonts in ' + google.map((f) => relative(ROOT, f)).join(', ') + '; ' : ''}${missingFace.length ? 'missing files ' + missingFace.map((x) => relative(ROOT, x.file)).join(', ') + '; ' : ''}${lacking.length ? 'no @font-face for ' + lacking.join(', ') : ''}`)
  : ok(`fonts self-hosted, no Google Fonts: ${have.join(', ')}`);

/* 15. version stamp (FX1): every link to the lesson's code and content carries the current ?v= (a hash
   of those files), so a push is never served from a browser's cache; stale or missing: npm run stamp */
{
  const { stampedFiles, linksOf, currentVersion } = await import('./stamp.mjs');
  const want = '?v=' + currentVersion();
  const bad = stampedFiles().flatMap((f) => linksOf(read(f)).filter((l) => l.stamp !== want).map((l) => `${relative(ROOT, f)}: ${l.path}${l.stamp || ' (no stamp)'}`));
  const n = stampedFiles().reduce((s, f) => s + linksOf(read(f)).length, 0);
  bad.length ? fail(`version stamp stale or missing (run npm run stamp; want ${want}): ${bad.slice(0, 5).join(', ')}${bad.length > 5 ? ` and ${bad.length - 5} more` : ''}`)
    : ok(`version stamp ${want} on all ${n} links (pages, imports)`);
  // the content is not stamped: every fetch of it must ask the server again (cache: 'no-cache')
  // (kit: the content's name is in kit.json; src/engine.js loadContent fetches kit.json, then the content)
  const fetches = stampedFiles().flatMap((f) => [...read(f).matchAll(/fetch\(new URL\([^)]*(?:kit\.json|c\.content)[^)]*\)\)?[^;]*/g)].map((m) => [relative(ROOT, f), m[0]]));
  const cached = fetches.filter(([, s]) => !s.includes("cache: 'no-cache'"));
  cached.length || !fetches.length ? fail('content fetch without cache: \'no-cache\': ' + (cached.map(([f]) => f).join(', ') || 'none found'))
    : ok(`the content is fetched fresh (cache: 'no-cache') in ${fetches.map(([f]) => f).join(', ')}`);
}

/* 16. the coach: no network code and no URL at all in src/coach (the live coach page is kit.json coach.url,
   framed only, never fetched); the CSP frames the lesson itself and that page's origin ('self' alone without one; kit 0.3.1); every slice
   screen has its kind and one tip */
{
  const coachFiles = srcFiles.filter((f) => relative(ROOT, f).startsWith(join('src', 'coach')) && f.endsWith('.js'));
  const NET = /\bfetch\s*\(|XMLHttpRequest|WebSocket|EventSource|sendBeacon|\bimport\s*\(/;
  const net = coachFiles.filter((f) => NET.test(stripComments(read(f))));
  const urls = coachFiles.flatMap((f) => (stripComments(read(f)).match(/https?:\/\/[^'"`\s)]*/g) || []).map((u) => [relative(ROOT, f), u]));
  const proxy = [...srcFiles, join(ROOT, 'index.html'), contentPath].filter((f) => /proxy|workers\.dev|\.lambda-url\./i.test(read(f)));
  // the live coach page: kit.json coach.url, a Wawiwa GitHub Pages page (framed, never fetched); empty = offline tips
  const COACH_URL = KIT.coach?.url || '';
  const urlOk = !COACH_URL || /^https:\/\/dory-ship-it\.github\.io\/wawiwa-activities\/[\w/-]+\/$/.test(COACH_URL);
  net.length || urls.length || proxy.length || !urlOk || !coachFiles.some((f) => f.endsWith('transport.js'))
    ? fail(`coach: network code in ${net.map((f) => relative(ROOT, f)).join(', ') || '-'}; URLs ${urls.map(([f, u]) => f + ' ' + u).join(', ') || '-'}; proxy URL in ${proxy.map((f) => relative(ROOT, f)).join(', ') || '-'}${urlOk ? '' : '; kit.json coach.url is not a wawiwa-activities page: ' + COACH_URL}`)
    : ok(`coach: no network code and no URL in ${coachFiles.length} src/coach files (one transport, ask()); the live page ${COACH_URL || '(none: offline tips)'} from kit.json; no proxy URL in src, index.html or content`);
  const frameSrc = "'self'" + (COACH_URL ? ' ' + new URL(COACH_URL).origin : ''); // (kit 0.3.1: 'self' for a same-origin game iframe)
  const CSP = `default-src 'self'; img-src 'self' data:; media-src 'self' https://player.vimeo.com https://*.vimeocdn.com; font-src 'self'; style-src 'self'; script-src 'self'; connect-src 'self'; frame-src ${frameSrc}; object-src 'none'; base-uri 'self'; form-action 'none'`;
  const csp = read(join(ROOT, 'index.html')).match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)?.[1];
  csp === CSP ? ok(`CSP: media-src 'self' and Vimeo (kit 0.3.2), frame-src ${frameSrc} (the lesson itself${COACH_URL ? ' and the live coach' : ''}), the rest strict`) : fail(`CSP is ${csp}`);
  const lines = content.ui.coach?.lines || {};
  const slice = content.lesson.slice.map((id) => content.screens.find((s) => s.id === id));
  const bad = [];
  for (const s of slice) {
    const c = s.coach;
    if (!c || !c.kind) { bad.push(`${s.id} no coach.kind`); continue; }
    if (!SCREEN_TYPES[c.kind]) bad.push(`${s.id} kind ${c.kind} is not a known kind`);
    if (c.kind === 'locked') { if (c.tip) bad.push(`${s.id} is locked and has a tip`); continue; } // the scored check: no hints (and no opening line: the coach is locked)
    if (!lines[c.kind]) bad.push(`${s.id} kind ${c.kind} has no opening line`);
    if (!c.tip) bad.push(`${s.id} no tip`);
    else if (c.tipDrafted) { if (words(c.tip) > 20) bad.push(`${s.id} drafted tip ${words(c.tip)} words`); }
    else if (c.tip !== s.hint) bad.push(`${s.id} tip is not its hint word for word`);
  }
  if (!slice.some((s) => s.id === content.ui.coach.demoOn)) bad.push(`ui.coach.demoOn ${content.ui.coach.demoOn} is not a slice screen`);
  bad.length ? fail('coach content: ' + bad.join('; '))
    : ok(`coach: every slice screen has its kind and one tip (${slice.filter((s) => s.coach.tipDrafted).length} drafted, ${slice.filter((s) => s.coach.tip && !s.coach.tipDrafted).length} copied from the hint), at most 20 words`);
}

/* 16b. kit 0.2.0 alignment lints (Self-Study Standard/alignment/DECISIONS.md): WARNINGS only, never a failure */
{
  const warn = [];
  const slice = new Set(content.lesson.slice);
  const learnerStrings = [];
  (function collect(v, path) {
    if (typeof v === 'string') learnerStrings.push([path, v]);
    else if (Array.isArray(v)) v.forEach((x, i) => collect(x, x && typeof x === 'object' && typeof x.id === 'string' ? `${path}.${x.id}` : `${path}[${i}]`));
    // (team records, never shown: removed, pilotCopy, notes)
    else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) { if (!/^(\$comment|id|src|prompt|source|sources|href|template|variant|chapter|icon|trackingId|correctResponse|type|bloom|result|kind|styles|cues|poster|captions|removed|pilotCopy|notes)$/.test(k)) collect(x, path ? `${path}.${k}` : k); }
  })({ ui: content.ui, screens: content.screens, chapters: content.chapters }, '');
  // headings: no full stop at the end ("?" only for a real question)
  const heads = content.screens.flatMap((s) => [[s.id, s.instruction], [s.id + ' instructionEnd', s.instructionEnd], [s.id + ' step2', s.step2?.instruction]]).filter(([, t]) => typeof t === 'string');
  const dotted = heads.filter(([, t]) => /\.\s*$/.test(t)).map(([id]) => id);
  if (dotted.length) warn.push(`${dotted.length} heading(s) end with "." (no full stop at the end of a heading): ${dotted.join(', ')}`);
  const notYet = learnerStrings.filter(([, t]) => /not passed yet/i.test(t)).map(([p]) => p);
  if (notYet.length) warn.push(`"Not passed yet" (the standard is "Not passed"): ${notYet.join(', ')}`);
  const retake = learnerStrings.filter(([p, t]) => /retake/i.test(t) && !/buttons\.retake$/.test(p)).map(([p]) => p);
  if (retake.length) warn.push(`"retake" in learner text (one attempt, no retake lines): ${retake.join(', ')}`);
  const lockedNext = content.screens.filter((s) => s.lockedNext).map((s) => s.id);
  if (lockedNext.length) warn.push(`lockedNext (the footer button is always "Next"): ${lockedNext.join(', ')}`);
  const LOCKED = 'Choose one first';
  const labels = [['ui.checkWhy.one', content.ui.checkWhy?.one], ['ui.dm.chooseFirst', content.ui.dm?.chooseFirst]].filter(([, t]) => t !== undefined && t !== LOCKED);
  if (labels.length) warn.push(`a locked label other than "${LOCKED}": ${labels.map(([k, t]) => `${k} "${t}"`).join(', ')}`);
  const upper = srcFiles.filter((p) => p.endsWith('.css') && !relative(ROOT, p).startsWith(join('src', 'review')) && /text-transform:\s*uppercase/.test(stripComments(read(p)))).map((p) => relative(ROOT, p));
  if (upper.length) warn.push(`text-transform: uppercase (eyebrows and small labels are never uppercase) in ${upper.join(', ')}`);
  const fb = content.screens.filter((s) => s.feedbackBottom).map((s) => s.id);
  if (fb.length) warn.push(`feedbackBottom is no longer read (the feedback card sits under the answers): ${fb.join(', ')}`);
  // placement types: the two-check flow is the default; "instant" keeps 0.1.0's judging of every drop
  const PLACE = (s) => s.template === 'sortDeck' || s.template === 'flags' || (s.template === 'bpmn' && s.variant === 'label');
  const instant = content.screens.filter((s) => PLACE(s) && s.mode === 'instant' && slice.has(s.id)).map((s) => s.id);
  if (instant.length) warn.push(`mode "instant" (0.1.0's per-drop judging; the standard is place all, then two checks): ${instant.join(', ')}`);
  const attempts = content.screens.filter((s) => 'attempts' in s).map((s) => s.id);
  if (attempts.length) warn.push(`attempts is no longer read (choice questions: one try; placement types: two checks): ${attempts.join(', ')}`);
  const tries = content.screens.filter((s) => 'tries' in s).map((s) => s.id);
  if (tries.length) warn.push(`tries is not a kit field: ${tries.join(', ')}`);
  const missedList = content.screens.filter((s) => s.template === 'result' && s.missed).map((s) => s.id);
  if (missedList.length) warn.push(`result screen.missed is no longer read (one row per chapter with misses): ${missedList.join(', ')}`);
  if (content.ui.feedback?.oneMoreTry) warn.push('ui.feedback.oneMoreTry is read only by mode "instant" (the line of a placement screen after the first Check is ui.feedback.tryAgain)');
  if (warn.length) { console.log(`  WARNING kit 0.2.0 alignment (${warn.length}):`); warn.forEach((w) => console.log('          ' + w)); }
  else ok('kit 0.2.0 alignment lints: nothing to report');
}

/* 17. the lesson's own rules (tests/check.mjs export default (content, { ok, fail, words, ROOT, KIT })) */
if (LESSON?.default) await LESSON.default(content, { ok, fail, words, ROOT, KIT, read });
else ok('no lesson rules of its own (tests/check.mjs)');

/* 18. the kit: every kit file is the kit's copy (kit.lock.json), src/ and tools/ hold kit files only */
{
  const lockPath = join(ROOT, 'kit.lock.json');
  if (!existsSync(lockPath)) fail('kit.lock.json missing: run npm run kit:sync');
  else {
    const lock = JSON.parse(read(lockPath));
    const norm = (s) => s.replace(/\r\n/g, '\n').replace(/\?v=[0-9a-f]{8}/g, '');
    const hashOf = (p) => createHash('sha1').update(/\.(js|mjs|css|html|json|md|txt)$/.test(p) ? norm(readFileSync(p, 'utf8')) : readFileSync(p)).digest('hex').slice(0, 12);
    const edited = Object.entries(lock.files).filter(([p, h]) => !existsSync(join(ROOT, p)) || hashOf(join(ROOT, p)) !== h).map(([p]) => p);
    const extra = [...walk(join(ROOT, 'src')), ...walk(join(ROOT, 'tools'))].map((p) => relative(ROOT, p).replace(/\\/g, '/')).filter((p) => !(p in lock.files));
    const v = KIT.kit === lock.kit && KIT.profile === lock.profile;
    edited.length || extra.length || !v
      ? fail(`kit files: ${edited.length ? 'edited or missing in this lesson (fix it in _selfstudy-kit, then npm run kit:sync): ' + edited.join(', ') : ''}${extra.length ? '; not from the kit (a lesson file goes in templates/, tests/ or lesson.css): ' + extra.join(', ') : ''}${v ? '' : `; kit.json asks for ${KIT.kit} ${KIT.profile}, the copy is ${lock.kit} ${lock.profile}`}`)
      : ok(`kit ${lock.kit}, profile ${lock.profile}: all ${Object.keys(lock.files).length} kit files are the kit's own copy, nothing else in src/ and tools/`);
  }
}

/* 19. kit 0.3.0: the designer's repeated rules in the content (tools/rules-content.mjs); each line names its rule id */
{
  console.log('\n  the designer\'s rules (rule ids: Self-Study Standard rules audit; layout on screen: node tools/check-rules.mjs)');
  const { lintContent, printFindings } = await import('./rules-content.mjs');
  printFindings(lintContent({ ROOT, KIT, content }), { fail, ok, label: 'content rules' });
}

/* 20. kit 0.3.1 (TST-15; pilot G16: the missing warmup strings crashed a screen and check did not see it): every ui key
   a template on this lesson's screens reads exists in the lesson's ui merged over src/ui-defaults.json. Read from each
   template's own block (from "export const <name> =" to the next export) and from the lesson's own template files: a
   ui.<group>.<key> or ui.<key> that is not optional (?.), a fallback (|| or ??) or a computed key ([...]) */
{
  const defaults = JSON.parse(read(join(ROOT, 'src', 'ui-defaults.json')));
  const merge = (a, d) => { const o = { ...(a || {}) }; for (const [k, v] of Object.entries(d || {})) { if (k.startsWith('$')) continue; if (!(k in o)) o[k] = v; else if (v && typeof v === 'object' && !Array.isArray(v) && o[k] && typeof o[k] === 'object') o[k] = merge(o[k], v); } return o; };
  const ui = merge(content.ui, defaults);
  const used = new Set(content.screens.map((s) => s.template));
  // the engine's template names and the kit file each comes from
  const engine = read(join(ROOT, 'src', 'engine.js'));
  const fileOf = {};
  for (const m of engine.matchAll(/import\s*\{([^}]+)\}\s*from\s*'\.\/templates\/([\w-]+)\.js/g)) m[1].split(',').map((x) => x.trim().split(/\s+as\s+/).pop()).filter(Boolean).forEach((n) => { fileOf[n] = join(ROOT, 'src', 'templates', m[2] + '.js'); });
  const blocks = [];
  for (const name of used) {
    if (!fileOf[name]) continue;
    const src = read(fileOf[name]);
    const at = src.search(new RegExp(`export const ${name}\\s*=`));
    if (at < 0) continue;
    const nx = src.slice(at + 10).search(/\nexport /);
    blocks.push([name, nx < 0 ? src.slice(at) : src.slice(at, at + 10 + nx)]);
  }
  for (const p of KIT.templates || []) if (existsSync(join(ROOT, p))) blocks.push([p, read(join(ROOT, p))]);
  const missing = new Set();
  for (const [name, text] of blocks) {
    // (a block that makes its own ui object, as revealGame's merged strings, is checked through ctx.ui only)
    const own = /\b(?:const|let)\s+ui\s*=/.test(text);
    for (const m of text.matchAll(/(ctx\.)?(?<![\w.])ui\.(\w+)(?:\.(\w+))?/g)) {
      if (own && !m[1]) continue;
      const after = text.slice(m.index + m[0].length, m.index + m[0].length + 40);
      if (/^\s*(\?\.|\?\?|\|\||\[|\()/.test(after) || /^\?/.test(after)) continue;
      const [, , g, k] = m;
      const has = k ? ui[g] && typeof ui[g] === 'object' && k in ui[g] : g in ui;
      if (!has) missing.add(`ui.${g}${k ? '.' + k : ''} (${name})`);
    }
  }
  missing.size ? fail(`TST-15 ui keys a template reads are missing from the lesson's ui and src/ui-defaults.json: ${[...missing].join(', ')}`)
    : ok(`TST-15 every ui key the lesson's ${blocks.length} templates read exists (the lesson's ui over the kit defaults)`);
}

finish();
function finish() {
  console.log(fails.length ? `\ncheck FAILED (${fails.length})` : '\ncheck passed');
  process.exit(fails.length ? 1 : 0);
}
