// Engine: fixed 1280x720 stage scaled to fit, routing by screen id from lesson.slice, screen
// lifecycle (mount, unmount), the scene (Stage / Focus photo), focus management, the footer Previous /
// Next, the top bar's steps and the menu model, resume prompt hook.
// Stage scaling adapted from genai-for-marketing/s1-ai-awareness/src/engine.js (layout(), the
// fit-to-container math): one fixed stage, transform: scale(), letterboxed on white.
// All learner-facing text comes from the lesson's content file (kit.json "content"); the lesson's own
// settings come from kit.json (src/config.js). Kit file: edit it in _selfstudy-kit, never in a lesson.
// ?review=1 (review mode, for the team, see review.html): Next never locks, Previous / Next walk every
// screen of every chapter in order, nothing is tracked or saved (no SCORM calls, no localStorage
// writes; the state lives in memory and starts empty), and a slim review toolbar (src/review/) shows
// the screen's id, template, chapter and word count. Works with ?screen=ID.
import { h, fmt, chapterNo, resolveChapterRefs, mergeDefaults } from './util.js?v=2e5f4b26';
import { createZones } from './zones.js?v=2e5f4b26';
import { createMenu } from './menu.js?v=2e5f4b26';
import { initTooltips, applyTerms } from './tooltip.js?v=2e5f4b26';
import { loadState, saveState, clearState, emptyState, decode } from './state.js?v=2e5f4b26';
import { decision } from './templates/decision.js?v=2e5f4b26';
import { input } from './templates/input.js?v=2e5f4b26';
import { sortDeck } from './templates/sortdeck.js?v=2e5f4b26';
import { bpmn } from './templates/bpmn.js?v=2e5f4b26';
import { flags } from './templates/flags.js?v=2e5f4b26';
import { explorer } from './templates/explorer.js?v=2e5f4b26';
import { video } from './templates/video.js?v=2e5f4b26';
import { handoff } from './templates/handoff.js?v=2e5f4b26';
import { check } from './templates/check.js?v=2e5f4b26';
import { result } from './templates/result.js?v=2e5f4b26';
import { end } from './templates/end.js?v=2e5f4b26';
import { title, moduleMap, goals, warmup, opener, deliverable, concept, keyParts, keyColumns } from './templates/intro.js?v=2e5f4b26';
import { createGhost, stopGhost, rightWords } from './ghost.js?v=2e5f4b26';
import { createTracking } from './tracking/index.js?v=2e5f4b26';
import { describe } from './tracking/describe.js?v=2e5f4b26';
import { createCoach } from './coach/coach.js?v=2e5f4b26';
import { LEVELS, JOURNEYS, tally, levelAt, variantOf } from './adapt.js?v=2e5f4b26';
import { bring, workbookStop, questionTiles, questionCards, dimensionMap, goalCards, closing } from './templates/dm.js?v=2e5f4b26';
import { checklist, revealTable, quiz, client, stages, builder, caseFile, twoCols, podcast, poll, funnelCalc, dataTable, infographic, homeStop, call } from './templates/dm2.js?v=2e5f4b26';
// kit 0.2.9: four types first built for EAI M2 L3 (CATALOG.md: highlight, spotCard, voices, gauge)
import { highlight } from './templates/highlight.js?v=2e5f4b26';
import { spotCard } from './templates/spotcard.js?v=2e5f4b26';
import { voices } from './templates/voices.js?v=2e5f4b26';
import { gauge } from './templates/gauge.js?v=2e5f4b26';
// kit 0.2.10: the podcast stage (CATALOG.md: podcastStage)
import { podcastStage } from './templates/podcastStage.js?v=2e5f4b26';
// kit 0.2.11: the reveal game (CATALOG.md: revealGame)
import { revealGame } from './templates/revealGame.js?v=2e5f4b26';
// kit 0.3.7: the table that opens, new look (CATALOG.md: openTable)
import { openTable } from './templates/openTable.js?v=2e5f4b26';
// kit 0.3.10: the learner's case card (CATALOG.md: caseCard; CRK-21)
import { caseCard } from './templates/caseCard.js?v=2e5f4b26';
import { loadConfig, cfg } from './config.js?v=2e5f4b26';
import { shell } from './templates/stage.js?v=2e5f4b26';
import { registerWords } from './review/words.js?v=2e5f4b26';
import { createSfx } from './sfx.js?v=2e5f4b26';
import { chapterMinutes } from './estimate.js?v=2e5f4b26';
import { stepOf } from './steps.js?v=2e5f4b26';
import { showScore } from './scoreline.js?v=2e5f4b26';

const STAGE_W = 1280, STAGE_H = 720;
// kit 0.3.9: where each course's cover photo is framed on the title screen (the approved DM M2 L2 and EAI M2 L3 titles)
const COVER_POSITION = { dm: '100% 30%', eai: '70% 40%' };
const STAGE_W_MAX = 1600; // a wide window widens the stage up to this (about 2.2:1); wider still is letterboxed
const NARROW_BELOW = 900; // window narrower than this: show the "best on a computer" note above the stage
const NOTE_H = 40;
const MAX_TEXT = 250;     // fill-in responses are trimmed and capped (SCORM 1.2 safe)

// every screen type of the kit (CATALOG.md); a lesson adds its own from kit.json "templates"
const TEMPLATES = { decision, input, sortDeck, bpmn, flags, explorer, video, handoff, check, result, end, title, moduleMap, goals, warmup, opener, deliverable, concept, keyParts, keyColumns,
  // first built for DM M2 L2 (src/templates/dm.js)
  bring, workbookStop, questionTiles, questionCards, dimensionMap, goalCards, closing,
  // first built for DM M2 L2, phase 2 (src/templates/dm2.js)
  checklist, revealTable, quiz, client, stages, builder, caseFile, twoCols, podcast, poll, funnelCalc, dataTable, infographic, homeStop, call,
  // first built for EAI M2 L3 (kit 0.2.9)
  highlight, spotCard, voices, gauge,
  // kit 0.2.10 (Noy, 3 Dec 2026)
  podcastStage,
  // kit 0.2.11 (Noy, 6 Dec 2026)
  revealGame,
  // kit 0.3.7 (Noy, 13 Dec 2026, DM M4 L1)
  openTable,
  // kit 0.3.10 (Noy, 13 Dec 2026: the card copied between lessons becomes the kit's)
  caseCard };
const KIT_TYPES = new Set(Object.keys(TEMPLATES)), OWN_TYPES = new Set(); // (a lesson's wrap under the kit's name counts as the kit's)

// the content file named in kit.json, fetched fresh (cache: 'no-cache': the browser asks the server every
// time whether it changed; tools/stamp.mjs stamps the code, not the content). Shared with src/review/page.js.
export async function loadContent(base) {
  const c = await loadConfig(base);
  const res = await fetch(new URL('../' + c.content, base), { cache: 'no-cache' });
  if (!res.ok) throw new Error(c.content + ' HTTP ' + res.status);
  const content = await res.json();
  // kit 0.2.0: the kit's default learner strings under the lesson's own (src/ui-defaults.json; the lesson wins)
  const d = await fetch(new URL('./ui-defaults.json', import.meta.url), { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  content.ui = mergeDefaults(content.ui, d);
  return resolveChapterRefs(content); // FX3: "{ch5}" -> 6
}

// the lesson's own screen types (kit.json "templates": module paths from the lesson root); each module
// exports its templates by name. They load with this module's version stamp, like every kit module.
// kit 0.3.0: a lesson template that reports its own words (an exported words(screen, { opt, content }) on the template
// object) is counted by src/review/words.js like a kit type (registerWords).
export async function lessonTemplates() {
  const v = new URL(import.meta.url).search;
  for (const p of cfg().templates || []) {
    const mod = await import(new URL('../' + p + v, import.meta.url).href);
    Object.assign(TEMPLATES, mod);
    for (const n of Object.keys(mod)) if (!KIT_TYPES.has(n)) OWN_TYPES.add(n);
    for (const [name, t] of Object.entries(mod)) if (t && typeof t.words === 'function') registerWords(name, t.words);
    // kit 0.3.10: the lesson's own screen types, for the tools (check-rules LAY-38: their heading sizes)
    (window.__lessonTemplates ||= []).push(...Object.keys(mod).filter((n) => mod[n] && typeof mod[n].mount === 'function'));
  }
}

export async function boot(root) {
  const content = await loadContent(import.meta.url);
  await lessonTemplates();
  try {
    document.documentElement.lang = content.lesson.lang;
    document.documentElement.dir = content.lesson.dir;
    document.title = content.lesson.title;
    const lesson = new Lesson(root, content);
    lesson.start();
    window.__l4 = lesson; // test hook (tools/test-fit.mjs and tools/walk.mjs drive it)
    return lesson;
  } catch (err) {
    err.ui = content.ui;
    throw err;
  }
}

// review order: every screen of every chapter in chapter order, then any screen no chapter lists
export function reviewOrder(content) {
  const ids = new Set(content.screens.map((s) => s.id));
  const listed = content.chapters.flatMap((c) => c.screens).filter((id) => ids.has(id));
  return [...new Set([...listed, ...content.screens.map((s) => s.id)])];
}

class Lesson {
  constructor(root, content) {
    this.root = root;
    this.content = content;
    this.ui = content.ui;
    this.slice = content.lesson.slice;
    this.screens = Object.fromEntries(content.screens.map((s) => [s.id, s]));
    this.chapters = content.chapters;
    // (kit 0.3.2: a lesson with no chapter minutes weighs progress by its screens' minutes; never a division by 0)
    this.totalMinutes = this.chapters.reduce((sum, c) => sum + (c.minutes || 0), 0) || content.screens.reduce((sum, s) => sum + (s.minutes || 0), 0) || 1;
    this.current = null;
    this.mounted = null;
    this.ghosts = [];
    this.onNext = null;      // what the unlocked Next does on this screen (null = finish)
    this.pauseShown = false; // the chapter-end pause marker was shown on this screen
    this.shownAt = 0;
    this.backTo = null;      // NL4: the check screen a "Review Chapter N" link came from (S21R)
    const q = new URLSearchParams(location.search);
    this.review = q.get('review') === '1';
    // a review thumbnail (an iframe on review.html) never takes the focus from the page around it
    this.thumb = this.review && window.self !== window.top;
    // Previous / Next order: the slice; in review mode every screen, chapter by chapter
    this.order = this.review ? reviewOrder(content) : this.slice;
    this.toolbar = null;
    this.tracking = createTracking({ debug: q.get('debug') === '1', force: q.get('tracking'), off: this.review });
    // PP1 QA switches, only with ?review=1 or ?debug=1: ?level= forces one level on every adaptive
    // screen, ?path=1..5 forces a journey (its two levels)
    const qa = this.review || q.get('debug') === '1';
    this.forced = { level: qa && LEVELS.includes(q.get('level')) ? q.get('level') : null, path: qa ? JOURNEYS[q.get('path')] || null : null };
    this.checkpoints = content.lesson.adapt?.checkpoints || [];
    // PK1: interactions kept in the lesson but never sent to the LMS (lesson.lmsReport.skip)
    this.lmsSkip = new Set(content.lesson.lmsReport?.skip || []);

    this.note = h('p', { class: 'w-small-note', hidden: true }, this.ui.smallScreenNote);
    this.stage = h('div', { class: 'w-stage' });
    root.replaceChildren(this.note, this.stage);
    initTooltips(this.stage);

    this.zones = createZones(this.stage, content, {
      onMenu: (btn) => this.menu.open(btn),
      onPrev: () => this.prev(),
      onNext: () => this.nextAction(),
      // FX4: a first wrong answer brings "Show me how" out on screens that have one
      onWrong: () => this.ghosts.forEach((g) => g.reveal && g.reveal()),
      // the sound button (Noy, 26 Nov 2026): the lesson's sound effects on or off, kept in the state (m)
      onSound: () => { this.state.m = this.state.m ? 0 : 1; this.persist(); this.sfx.refresh(); this.showSound(); },
    });
    // the lesson's sound effects (src/sfx.js): only on their own screen, a retry on the first gesture when the
    // browser refused, never in a review thumbnail, silent while muted
    this.sfx = createSfx({ isMuted: () => !!this.state?.m, silent: this.thumb });
    this.menu = createMenu(this.stage, content, {
      zones: this.zones,
      getMenu: () => this.menuModel(),
      onChapter: (n) => this.goChapter(n),
    });
    // CO1: the Wawiwa AI Coach (offline tips), launcher in the bar on every screen; never tracked.
    // CO2: live (Dor's coach page framed in the panel) except in review mode and with ?live=0 (the tests
    // that run without the network)
    this.coach = createCoach(this.stage, content, { zones: this.zones, review: this.review, thumb: this.thumb, preview: q.get('coach'),
      demoScreen: content.ui.coach.demoOn, live: !this.review && q.get('live') !== '0', getState: () => this.state,
      handBusy: () => this.ghosts.some((g) => g.busy()) }); // (kit 0.3.43: the coach's window opens after the demo hand is done) // DM: live since 18 Nov 2026 (Noy)

    // SCORM 1.2: the LMS holds the state (suspend_data, lesson_location); local mode: localStorage
    const lms = this.tracking.init();
    this.lms = !!lms.ok;
    if (this.review) {
      // review mode: a fresh state in memory, so every screen shows as a first visit; storage untouched
      this.state = emptyState();
      this.zones.setSaved(true);
    } else if (this.lms) {
      this.state = lms.suspend ? decode(lms.suspend) : emptyState();
      if (!this.state.s && lms.location && this.screens[lms.location]) this.state.s = lms.location;
      // NL4: "passed" can reach the LMS before the finish (S21R), so the adapter learns from the state,
      // not from lesson_status, whether the lesson is finished (PK1: exit "" only once finished and passed)
      this.tracking.setFinished(!!this.state.fin);
      this.zones.setSaved(true);
    } else {
      const { state, ok } = loadState();
      this.state = state;
      this.zones.setSaved(ok);
    }

    // A screen renamed after learners saved a state (EAI FX4: S19 became S19B): content lesson.renamedScreens
    // { old: new } carries the saved place, the done mark and the screen's flags over to the new id
    for (const [from, to] of Object.entries(content.lesson.renamedScreens || {})) {
      if (this.screens[from] || !this.screens[to]) continue;
      const st = this.state;
      if (st.s === from) st.s = to;
      if (st.g?.[from] && !st.g[to]) { st.g[to] = st.g[from]; delete st.g[from]; }
      if (Array.isArray(st.d) && st.d.includes(from)) st.d = st.d.map((x) => (x === from ? to : x));
    }

    this.layout();
    new ResizeObserver(() => this.layout()).observe(root);
  }

  /* ---- stage scaling: 720 px high, 1280 to 1600 px wide to fill the window, scale to fit, never
     scroll. A wide window widens the stage: the bar, main and the footer span it, the scene photo covers it,
     and each layout spreads into the extra width (--w-stage-w and --w-x in frame.css). ---- */
  layout() {
    const fullW = this.root.clientWidth, fullH = this.root.clientHeight;
    if (!fullW || !fullH) return;
    // FX4 (Dor's Blossom shots, clipped on the left): fit into the part of this frame that is really
    // visible. In an LMS the page may sit in an iframe larger than the window or inside a clipping
    // container; same-origin parents (Blossom serves the package from its own origin) tell us where.
    // (review mode, a thumbnail on review.html: the review page scales the frame itself, so the whole
    // viewport counts; the visible-box fit would shrink the stage into the thumbnail's corner)
    const vis = this.review ? { x: 0, y: 0, w: fullW, h: fullH } : this.visibleBox(fullW, fullH);
    const W = vis.w, H = vis.h;
    const narrow = W < NARROW_BELOW;
    this.note.hidden = !narrow;
    this.note.style.left = vis.x + 'px';
    this.note.style.width = W + 'px';
    this.note.style.right = 'auto';
    this.note.style.top = vis.y + 'px';
    const top0 = narrow ? NOTE_H : 0;
    const availH = H - top0;
    const scale = Math.max(0.05, Math.min(W / STAGE_W, availH / STAGE_H));
    const stageW = Math.round(Math.min(STAGE_W_MAX, Math.max(STAGE_W, W / scale)));
    this.stage.style.setProperty('--w-stage-w', stageW + 'px');
    const left = vis.x + (W - stageW * scale) / 2;
    const top = vis.y + top0 + (availH - STAGE_H * scale) / 2;
    this.stage.style.transform = `translate(${left}px, ${top}px) scale(${scale})`;
    this.scale = scale;
  }

  // The visible part of this page's viewport, in its own px: { x, y, w, h }. Walks up the same-origin
  // frames: each parent's viewport and every clipping ancestor (overflow not visible) of the iframe.
  // Cross-origin parents (or none) leave the whole viewport.
  visibleBox(W, H) {
    let box = { l: 0, t: 0, r: W, b: H };
    try {
      let win = window, dx = 0, dy = 0; // dx, dy: this page's origin in win's coordinates
      while (win !== win.top && win.frameElement) {
        const fe = win.frameElement, pw = win.parent;
        const fr = fe.getBoundingClientRect();
        dx += fr.left + fe.clientLeft; dy += fr.top + fe.clientTop;
        const clip = (l, t, r, b) => { box = { l: Math.max(box.l, l - dx), t: Math.max(box.t, t - dy), r: Math.min(box.r, r - dx), b: Math.min(box.b, b - dy) }; };
        const de = pw.document.documentElement;
        clip(0, 0, de.clientWidth || pw.innerWidth, de.clientHeight || pw.innerHeight);
        for (let el = fe.parentElement; el && el !== de; el = el.parentElement) {
          const cs = pw.getComputedStyle(el);
          if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible') { const r = el.getBoundingClientRect(); clip(r.left + el.clientLeft, r.top + el.clientTop, r.left + el.clientLeft + el.clientWidth, r.top + el.clientTop + el.clientHeight); }
        }
        // the next level up measures in the grandparent's coordinates
        win = pw;
        if (!this.watched?.has(pw)) {
          (this.watched ||= new Set()).add(pw);
          pw.addEventListener('resize', () => this.layout());
          pw.addEventListener('scroll', () => this.layout(), true);
        }
      }
    } catch { box = { l: 0, t: 0, r: W, b: H }; } // cross-origin: the whole viewport
    // a box too small to use (a frame scrolled almost out of view) falls back to the whole viewport
    if (box.r - box.l < 160 || box.b - box.t < 90) box = { l: 0, t: 0, r: W, b: H };
    return { x: box.l, y: box.t, w: box.r - box.l, h: box.b - box.t };
  }

  start() {
    const q = new URLSearchParams(location.search);
    if (this.review) {
      // any screen by id, the first screen otherwise; no resume prompt, no reset of the saved state.
      // The toolbar is a dynamic import: src/review/ stays out of the SCORM package (no toolbar there).
      const jump = q.get('screen');
      this.go(jump && this.screens[jump] ? jump : this.order[0]);
      import('./review/toolbar.js?v=2e5f4b26').then((m) => { this.toolbar = m.createToolbar(this); this.toolbar.show(this.current); }).catch(() => {});
      return;
    }
    if (q.get('reset') === '1') { clearState(); this.state = emptyState(); }
    const jump = q.get('screen');
    if (jump && this.screens[jump] && this.slice.includes(jump)) { this.go(jump); return; }
    // resume: the saved place (localStorage, or suspend_data / lesson_location from the LMS)
    // (the title screen completes on arrival, so "done screens" alone does not mean the learner went on)
    let s = this.state.s;
    // PK1: finished below the pass mark (state.fin, not lesson_status): a resume at S22 or END opens the
    // check's result instead, where "Retake now" is
    // (one attempt, no retake: the saved place as it is)
    const kr = this.content.screens.find((x) => x.template === 'result')?.id;
    if (this.canRetake() && this.state.fin && !this.state.k?.p && kr && this.slice.includes(kr) && this.order.indexOf(s) > this.order.indexOf(kr)) s = kr;
    if (s && this.slice.includes(s) && s !== this.slice[0]) {
      // kit 0.3.40 (Noy, 29 Dec 2026): the score is final, so there is nothing to choose: the lesson goes on where it stopped
      this.go(s);
      return;
    }
    this.go(this.slice[0]);
  }

  /* ---- routing and screen lifecycle ---- */
  go(id, { focus = true } = {}) {
    if (!this.screens[id]) return;
    this.reachCheckpoints(id);
    const screen = this.view(id); // PP1: the variant of the learner's level (core when none)
    this.unmount();
    this.current = id;
    this.onNext = null;
    this.pauseShown = false;
    this.state.s = id;
    this.persist();
    // kit 0.3.27 (DM M5 L3, 24 Dec 2026: the learner saw "Passed", the LMS stayed "incomplete"): the lesson finishes here
    // when no screen of its own did it before
    if (!this.review && !this.state.fin && this.endsLesson(screen)) this.finishLesson();
    this.zones.instruction.textContent = screen.instruction;
    this.zones.setNext(!this.review, this.lockedWhy(screen), screen.lockedNext, this.review ? '' : this.needLine(screen)); // review mode: never locked
    this.zones.setPrev(this.order.indexOf(id) > 0);
    // NL4: a "Review Chapter N" link on S21R opens an earlier screen with "Back to the check" in the
    // footer; the chip stays while the learner looks around and goes once they are back at the check
    if (this.backTo && (id === this.backTo || id === this.content.screens.find((s) => s.id === this.backTo)?.from)) this.backTo = null;
    this.zones.setBack(this.backTo ? this.ui.buttons.backToCheck : null, () => this.go(this.backTo));
    this.zones.setLook(screen.feedbackLook); // kit 0.3.43: 'foot' | 'card'; none = chosen by the card it sits in (zones.js)
    const tpl = TEMPLATES[screen.template];
    if (!tpl) throw new Error('no template ' + screen.template + ' for ' + id);
    // the scene: Stage (the chapter photo under the bar), Focus (the photo wash) or O1's dark title
    // scene, chosen by the template; the photo is the screen's own (O1) or its chapter's
    const chapter = this.chapters.find((c) => c.id === screen.chapter);
    // FX5 (Noy: "the photo always the background, every screen the same"): a Focus screen may take another
    // look from the content (screen.look): 'band' (the photo as a band at the top), 'split' (the photo on
    // the left, the task on a light ground right), 'light' (a clean light ground, no photo)
    const mode = tpl.scene ? tpl.scene(screen) : 'focus';
    // FX8: the FX5/FX6 looks (band, split, light) are retired: a screen is Stage (its photo sharp) or Focus
    // (the chapter photo as a light wash), as in Noy's boards; content "scene" may move a Focus screen to Stage
    // v2 (Noy, 9 Nov 2026): a screen may name its ground from the kit (screen.ground: { kind, side });
    // the template's scene still decides the text colours and panels
    // (Noy, 17 Nov 2026: K1 with no photo at all) photo: false = no photo, not even the chapter's
    // (kit 0.2.0, K3) a template may name its default ground for a screen with none (video: the chapter photo,
    // blurred and dark, DECISIONS.md "Ground behind the film")
    // kit 0.3.9 (BRD-02; Noy, 13 Dec 2026: "the first screen should have the course photo... the kit must remember"): the
    // title screen stands on the course's own cover (assets/covers/<profile>.jpg, copied by kit:sync) unless it names one;
    // photo: "cover" asks for it on any screen
    const cover = { src: `assets/covers/${cfg().profile}.jpg`, position: COVER_POSITION[cfg().profile] || '70% 40%' };
    const photo = screen.photo === 'cover' || (screen.template === 'title' && !screen.photo && screen.photo !== false) ? cover
      // kit 0.3.17: a type may name its own default photo (a film: its poster, never a busy chapter photo; false = none)
      : screen.photo !== undefined ? screen.photo : tpl.photo ? tpl.photo(screen) : undefined;
    this.zones.setScene(mode, photo === false ? null : photo || chapter?.photo || null, screen.ground || (tpl.ground ? tpl.ground(screen) : null));
    // QA1: the next screen's photo loads now, so it is there when that screen opens (no dark gap)
    const after = this.screens[this.order[this.order.indexOf(id) + 1]];
    const afterPhoto = after && after.photo !== false && (after.photo ||this.chapters.find((c) => c.id === after.chapter)?.photo);
    if (afterPhoto?.src && !this.thumb) new Image().src = afterPhoto.src;
    const done = this.doneSet();
    this.shownAt = performance.now();
    const ctx = {
      screen, content: this.content, ui: this.ui, zones: this.zones,
      revisit: done.has(id),            // revisiting a completed screen: show the earlier answer, read-only
      complete: () => this.complete(id),
      next: () => this.next(),
      goTo: (to) => this.go(to),
      // Next in the footer: unlock (red), optionally with its own action (FT1 wrong = the route)
      // (review mode: Next stays unlocked and always walks on in order, so both only keep the focus move)
      // FX4: unlocked, the line beside Next says what comes next ("Up next: Label"); a template's own
      // line (upNext) wins, e.g. S22's takeaway that leads to step 2 of the same screen
      unlockNext: ({ focus: f = false, onNext = null, upNext = null } = {}) => { if (!this.review) this.onNext = onNext; this.zones.setNext(false, '', null, upNext ?? this.upNextLine(id)); if (f) this.zones.nextBtn.focus(); },
      lockNext: (why = null, line = null) => { if (this.review) return; this.onNext = null; this.zones.setNext(true, why || this.lockedWhy(screen), screen.lockedNext, line ?? this.needLine(screen)); },
      // FX4: the visible line beside a locked Next, when the template knows more ("Open the 5 remaining fields.")
      need: (line) => { if (!this.review && this.zones.nextBtn.dataset.locked === 'true') this.zones.setNeed(line); },
      answer: (a) => this.answer(id, a),
      firstAnswer: (trackingId) => this.firstAnswer(trackingId),
      // kit 0.3.37 (INT-23): the score line, "Try 1 of 2" (src/scoreline.js). secondTry(): the first Check was wrong, the second
      // try starts now (triesLeft: its name in 0.3.36). scoreOf(trackingId): the screen moved on to this interaction (null: none)
      secondTry: () => this.scoreLine?.second(),
      triesLeft: () => this.scoreLine?.second(),
      scoreOf: (trackingId) => { this.scoreItem = trackingId; this.scoreLine?.item(trackingId); },
      store: { get: (key) => this.state.f[key] ?? '', set: (key, value) => { this.state.f[key] = value; } },
      // small per-screen flags kept in suspend data (handoff opened / back, checkbox, chosen chip, ...)
      flags: { get: (key) => this.state.g[id]?.[key], set: (key, value) => { (this.state.g[id] ||= {})[key] = value; this.persist(); } },
      flagsOf: (screenId) => this.state.g[screenId] || {},
      chapter,
      setRoute: (route) => this.setRoute(id, route),
      score: () => this.score(),
      // kit 0.2.0 (K6): every scored question with its screen, chapter and first answer (the result screen's rows)
      scoredDetail: () => this.scoredDetail(),
      // NL4 knowledge check attempts (S21, S21R): the attempt number, the state kept for it, the end of
      // an attempt, a retake, and a review link that comes back here
      attempt: () => this.state.k?.n || 1,
      checkVersion: () => this.checkVersion(), // FX3: 'a' or 'b'
      checkState: () => ({ n: 1, s: null, p: 0, ...(this.state.k || {}) }),
      checkDone: () => this.checkDone(),
      retake: () => this.retakeCheck(),
      canRetake: () => this.canRetake(),
      reviewGo: (to) => { this.backTo = id; this.go(to); },
      finishLesson: () => this.finishLesson(),
      finished: () => !!this.state.fin,
      // the ghost hand (src/ghost.js): a once-per-interaction-type demo with a "Show me" replay
      ghost: (opts) => this.ghostFor(opts),
      // a sound effect of this screen (src/sfx.js): ctx.sound(audioElement) -> { play(), stop() }
      sound: (el) => this.sfx.add(el),
    };
    // kit 0.3.0: the one frame for a lesson's own templates (src/templates/stage.js shell): ctx.shell({ head, body, aside,
    // panel, feedback, extra })
    ctx.shell = (opts) => shell(ctx, opts);
    this.scoreItem = undefined;
    this.mounted = tpl.mount(ctx);
    this.placeShowMe();
    // kit 0.3.36 (INT-23): which try a scored screen is on (src/scoreline.js); _t in the screen's flags = the tries used
    const on = new Set(this.scoredIds());
    this.scoreLine = showScore({ zones: this.zones, screen, ui: this.ui, counts: (t) => on.has(t), own: OWN_TYPES.has(screen.template), revisit: ctx.revisit, item: this.scoreItem,
      first: (t) => this.firstAnswer(t), saved: this.state.g[id]?._t, save: (t) => { (this.state.g[id] ||= {})._t = t; } });
    // FX8 (Noy, 8 Nov 2026: "go back to my design in Artifacts"): the FX7 composer is retired; every screen
    // is laid out by its template on its scene, as in the boards (L4 Screens Intro to Ch2, planning/fx8-board)
    // the screen id is for tests and the review tools only: no stylesheet may use it (tools/check.mjs). A
    // screen's own look comes from its template and from screen.styles, options named in the profile or the
    // lesson's lesson.css ([data-styles~="name"])
    this.stage.dataset.screen = id;
    this.stage.dataset.template = screen.template;
    if (screen.styles?.length) this.stage.dataset.styles = [].concat(screen.styles).join(' '); else delete this.stage.dataset.styles;
    // presentation screens (title, module map, goals, key idea) never lock Next: done on arrival
    if (screen.presentation) { this.complete(id); this.zones.setNext(false); }
    applyTerms(this.zones.main, screen.terms, this.content.tooltips);
    this.renderBar();
    this.showSound();
    this.coach.show(screen, chapter);
    if (this.toolbar) this.toolbar.show(id);
    if (focus && !this.thumb) this.zones.instruction.focus({ preventScroll: true });
  }

  // why Next is locked on this screen (its aria-label): the screen's own key (NL4: S19, S20B), by
  // variant, then template
  lockedWhy(screen) {
    const l = this.ui.footer.locked;
    return l[screen.locked] || l[screen.variant] || l[screen.template] || l.default;
  }

  // FX4: the short visible line beside a locked Next (ui.footer.need), by the same keys
  needLine(screen) {
    const l = this.ui.footer.need || {};
    return screen.needLine || l[screen.locked] || l[screen.variant] || l[screen.template] || l.default || '';
  }

  // FX4: the line beside an unlocked Next: the next screen's step ("Up next: Label"), or its chapter when
  // the next screen opens a new one ("Up next: Chapter 4, HR demo")
  upNextLine(id) {
    const f = this.ui.footer;
    if (this.screens[id].upNext) return this.screens[id].upNext; // a screen's own line (S19B)
    const i = this.order.indexOf(id);
    const nx = this.screens[this.order[i + 1]];
    if (!nx || !f.upNext) return '';
    if (nx.step?.join && nx.chapter === this.screens[id].chapter) return ''; // the same step goes on: nothing new to name
    if (nx.chapter !== this.screens[id].chapter) {
      const c = this.chapters.find((x) => x.id === nx.chapter);
      return c ? fmt(f.upNextChapter, { n: chapterNo(this.content, c.id), title: c.title }) : '';
    }
    // a step shared with the screen before (step.join) takes that screen's verb
    const ids = this.chapters.find((c) => c.id === nx.chapter)?.screens || [];
    let k = ids.indexOf(nx.id);
    while (k > 0 && this.screens[ids[k]]?.step?.join) k -= 1;
    const verb = this.screens[ids[k]] ? stepOf(this.screens[ids[k]]).verb : ''; // (kit 0.3.15: the action word)
    return verb ? fmt(f.upNext, { what: verb }) : '';
  }

  nextAction() {
    if (this.review) this.next();
    else if (this.onNext) this.onNext();
    else this.finish(this.current);
  }

  /* ---- score (S21) and the end of the lesson ---- */
  // FX3: the knowledge check's version for this attempt: a on the first, b on a retake, then a, b, ...
  checkVersion() { return (this.state.k?.n || 1) % 2 ? 'a' : 'b'; }

  // The lesson's score (Noy, 23 Nov 2026): the scored questions spread along the lesson. Every graded
  // interaction marked scored: true on a slice screen counts (its tracking and its film stops; the variant
  // the learner sees), each by its first and only answer: x right of n, raw 0 to 100. A neutral
  // interaction never counts. completion.scoredScreens, when the content still names it, limits the count to
  // those screens (the older "score from the final check only" rule). FX3: only this attempt's version (a
  // tracking entry without a version is version a). QZ1: completion.pointsPerItem gives each right answer
  // that many points, capped at 100; without it, raw is the percentage.
  scoredIds() { return this.scoredDetail().map((d) => d.id); }

  // [{ id, screen, chapter, result }] in lesson order: result 'correct', 'wrong' or null (not answered yet)
  scoredDetail() {
    const c = this.content.lesson.completion || {};
    const v = this.checkVersion();
    const sids = c.scoredScreens || this.slice;
    return sids.flatMap((sid) => {
      const s = this.screens[sid] ? this.view(sid) : null;
      return s ? [...(s.tracking || []), ...(s.stops || []).map((x) => x.tracking)]
        .filter((t) => t && t.scored && t.result !== 'neutral' && (t.version || 'a') === v)
        .map((t) => ({ id: t.id, screen: sid, chapter: s.chapter, result: this.firstAnswer(t.id)?.result || null })) : [];
    });
  }

  score() {
    const c = this.content.lesson.completion || {};
    const ids = this.scoredIds();
    const x = ids.filter((tid) => this.firstAnswer(tid)?.result === 'correct').length;
    const raw = !ids.length ? null : c.pointsPerItem ? Math.min(100, c.pointsPerItem * x) : Math.round((100 * x) / ids.length);
    return { x, n: ids.length, raw };
  }

  // one attempt only (Noy, 23 Nov 2026): no retake unless the content asks for one (completion.retake true,
  // the EAI pilot's older rule)
  canRetake() { return this.content.lesson.completion?.retake === true; }

  // NL4: the end of a knowledge-check attempt (the last S21 item done). The attempt's score is the
  // latest (state.k.s, score.raw in SCORM); an attempt at or over the pass mark makes the lesson passed
  // for good (state.k.p, sticky): the LMS gets "passed" now, and a later finish stays passed.
  checkDone() {
    const c = this.content.lesson.completion;
    const sc = this.score();
    const k = this.state.k = { n: 1, p: 0, ...(this.state.k || {}), s: sc.raw };
    if (sc.raw !== null && sc.raw >= c.passMark) k.p = 1;
    if (k.p && this.state.fin) this.state.fin = 'passed';
    this.tracking.emit({ kind: 'score', score: sc.raw, passed: !!k.p, attempt: k.n });
    this.persist();
    return { ...sc, passed: !!k.p, attempt: k.n };
  }

  // NL4 "Retake now": a new attempt of the whole check, at once. The check's answers are cleared, so
  // each item's first answer in the new attempt goes out again as an answer (SCORM: one more
  // cmi.interactions entry per item and attempt); S21 and S21R are no longer done.
  retakeCheck() {
    if (!this.canRetake()) return;
    const k = this.state.k = { n: 1, s: null, p: 0, ...(this.state.k || {}) };
    k.n += 1;
    // (the retake covers the final check: the screens with a check template, or completion.scoredScreens)
    const checks = this.content.lesson.completion.scoredScreens || this.slice.filter((sid) => this.screens[sid].template === 'check');
    const ids = checks.flatMap((sid) => (this.screens[sid]?.tracking || []).map((t) => t.id));
    ids.forEach((tid) => { delete this.state.a[tid]; delete this.state.x[tid]; });
    const again = new Set([...checks, ...this.content.screens.filter((s) => checks.includes(s.from)).map((s) => s.id)]);
    this.state.d = this.state.d.filter((sid) => !again.has(sid));
    this.backTo = null;
    this.persist();
    this.go(checks[0]);
  }

  // The screen that finishes the lesson on arrival: the result, also when a later screen says finishes (kit
  // 0.3.43: DM M2 L2, who left at the result stayed "incomplete"), unless a later screen is the closing kind (the EAI
  // pilot's), and always the end screen.
  endsLesson(screen) {
    if (screen.template === 'end') return true;
    if (screen.template !== 'result') return false;
    return !this.slice.slice(this.slice.indexOf(screen.id) + 1).some((sid) => this.screens[sid].variant === 'close');
  }

  // Finish: passed once the score reached the pass mark (sticky), failed otherwise (one attempt; never
  // "completed"); before the finish the LMS shows incomplete. cmi.core.exit stays "suspend", so the LMS keeps the
  // suspend data and a learner coming back finds their own work. state.fin (truthy) says the lesson was finished.
  finishLesson() {
    const c = this.content.lesson.completion;
    const sc = this.score();
    const passed = !!this.state.k?.p || (sc.raw !== null && sc.raw >= c.passMark);
    // (Noy, 23 Nov 2026: "Show failed") one attempt: a finish under the pass mark is failed, with its score;
    // a lesson that still allows a retake (completion.retake) stays incomplete, so the learner can come back
    const status = passed ? 'passed' : this.canRetake() ? 'incomplete' : 'failed';
    this.state.fin = status;
    // (kit: a lesson without a final check passes here; the end screen reads state.k like the result screen)
    this.state.k = { n: 1, ...(this.state.k || {}), s: sc.raw, p: passed ? 1 : 0 };
    this.tracking.emit({ kind: 'finish', status, score: sc.raw, passMark: c.passMark, attempt: this.state.k?.n || 1 });
    this.persist();
    return { status, ...sc };
  }

  // After the last screen of a chapter the first Next shows the chapter's pause marker in the band
  // (Next stays unlocked, focus stays on it); the second Next moves on. Other screens go straight on.
  finish(id) {
    const screen = this.screens[id];
    const chapter = this.chapters.find((c) => c.id === screen.chapter);
    if (!screen.endOfChapter || !chapter || !chapter.pauseMarker || this.pauseShown) { this.next(); return; }
    this.pauseShown = true;
    this.zones.setFeedback({ state: 'pause', text: chapter.pauseMarker });
    this.zones.nextBtn.focus();
  }

  /* ---- answers and the tracking bus ---- */
  // a = { trackingId, response, result }. The first attempt per interaction id emits 'answer' (and
  // is kept in state.a); every later attempt emits 'retry' (count in state.x). Returns the kind.
  answer(screenId, { trackingId, response, result }) {
    const meta = this.trackingMeta(screenId, trackingId);
    const type = meta?.type || 'choice';
    if (type === 'fill-in') response = String(response ?? '').trim().slice(0, MAX_TEXT);
    const latencyMs = Math.round(performance.now() - this.shownAt);
    if (!(trackingId in this.state.a)) {
      this.state.a[trackingId] = (type === 'fill-in' ? '' : response) + '|' + result.charAt(0);
      // the interaction's content metadata goes along for the SCORM adapter (correct response, weighting)
      // PK1: and what an LMS report shows (the question and the answers in words; lms false = not sent)
      const correctResponse = meta?.correctResponse ?? null;
      this.tracking.emit({ kind: 'answer', trackingId, type, response, result, latencyMs, correctResponse, scored: !!meta?.scored,
        lms: !this.lmsSkip.has(trackingId), report: describe(this.view(screenId), trackingId, { type, response, correctResponse }, this.ui) });
      this.persist();
      if (screenId === this.current) this.scoreLine?.answered(); // (scoreTries "first": the line goes away)
      return 'answer';
    }
    const attempt = (this.state.x[trackingId] || 1) + 1;
    this.state.x[trackingId] = attempt;
    this.tracking.emit({ kind: 'retry', trackingId, type, response, result, attempt, latencyMs });
    this.persist();
    return 'retry';
  }

  firstAnswer(trackingId) {
    const v = this.state.a[trackingId];
    if (typeof v !== 'string') return null;
    const [response, r] = v.split('|');
    return { response, result: r === 'c' ? 'correct' : r === 'w' ? 'wrong' : 'neutral' };
  }

  trackingMeta(screenId, trackingId) {
    const s = this.view(screenId); // PP1: the shown variant's correct response
    const all = [...(s.tracking || []), ...(s.stops || []).map((x) => x.tracking)];
    return all.find((t) => t && t.id === trackingId) || null;
  }

  /* ---- PP1 personal path (src/adapt.js): silent, never shown to the learner ---- */
  // the screen as this learner sees it: its chapter's level picks the variant
  view(id) {
    const s = this.screens[id];
    return s && s.variants ? variantOf(s, this.levelFor(s.chapter)) : s;
  }

  // a chapter's level: a QA switch first, then the frozen level, else core
  levelFor(chapterId) {
    const i = this.checkpoints.findIndex((cp) => cp.chapter === chapterId);
    if (i < 0) return 'core';
    return this.forced.level || this.forced.path?.[i] || this.state.p?.[this.checkpoints[i].key] || 'core';
  }

  // Entering a checkpoint's chapter (or any later one: a resume or a jump) sets its level once, from the
  // first answers in state.a, and records it as one neutral, unscored interaction (L4_PATH_C4 / _C5).
  // Its type is fill-in: SCORM 1.2 allows a choice response of single characters only ("a", "b,d"), and
  // the level goes to the LMS as its word (support, core, stretch).
  // Review mode sets nothing (its state is in memory; the QA switches choose the variant).
  reachCheckpoints(id) {
    if (this.review) return;
    const ci = (cid) => this.chapters.findIndex((c) => c.id === cid);
    const here = ci(this.screens[id].chapter);
    this.checkpoints.forEach((cp, i) => {
      if (here < ci(cp.chapter) || this.state.p?.[cp.key]) return;
      const prev = i ? this.state.p?.[this.checkpoints[i - 1].key] || 'core' : null;
      const level = this.forced.level || this.forced.path?.[i] || levelAt(cp, tally(cp.items, (tid) => this.firstAnswer(tid)), prev);
      this.state.p = { ...(this.state.p || {}), [cp.key]: level };
      this.tracking.emit({ kind: 'answer', trackingId: cp.trackingId, type: 'fill-in', response: level, result: 'neutral', latencyMs: 0, correctResponse: null, scored: false,
        lms: !this.lmsSkip.has(cp.trackingId), report: null });
    });
  }

  setRoute(screenId, route) {
    this.state.r[screenId] = route;
    this.tracking.emit({ kind: 'route', screen: screenId, route });
    this.persist();
  }

  unmount() {
    this.sfx.clear();
    this.scoreLine?.done(); this.scoreLine = null;
    if (this.mounted && this.mounted.unmount) this.mounted.unmount();
    this.mounted = null;
    this.ghosts.forEach((g) => g.cancel());
    this.ghosts = [];
    stopGhost();
    this.zones.clearScreen();
  }

  // The ghost hand for one interaction on this screen. The first time a type (tabs, stop, pickTwo)
  // appears it plays ~600 ms after the screen settles; once the type is seen it plays only after 8 s
  // without input. One letter per seen type is kept in state.h (suspend data). Returns { button, cancel }.
  ghostFor({ type, steps, restore = null, chip = null, delay = null }) {
    const code = { tabs: 't', stop: 'v', pickTwo: 's', copy: 'y', pairs: 'P', columns: 'C' }[type] || type.charAt(0); // (kit 0.3.7: memory pairs, openTable) // NL4: S19's Copy (y)
    // kit 0.2.0 (Noy, 29 Nov 2026: "a demo hand on the first screen of each drag type"): the hand plays by itself
    // only on the FIRST screen of its interaction type in lesson order (the slice); every later screen of that type
    // shows "Show me how" from the start and plays it on demand. screen.ghost.auto (true / false) overrides.
    // (FX5 played it on arrival on every screen that had one.)
    const screen = this.screens[this.current];
    const auto = typeof screen?.ghost?.auto === 'boolean' ? screen.ghost.auto : this.firstOfGhostType(type, this.current);
    (this.ghostSeen ||= {})[type] ??= this.current;
    // kit 0.3.20: screen.ghost.act false = the hand only points on this screen (Noy's DM M4 L1 note); elsewhere it acts
    const g = createGhost(this.stage, { ui: this.ui, steps, restore, auto, chip, delay, pointOnly: screen?.ghost?.act === false,
      how: this.howWords(screen, type), choice: type === 'choice', rights: rightWords(screen),
      onPlay: () => { if (!(this.state.h || '').includes(code)) { this.state.h = (this.state.h || '') + code; this.persist(); } } });
    this.ghosts.push(g);
    return g;
  }

  // the line "Show me how" opens with reduced motion: the screen's own (ghost.how), else by what the kit's type does (a sort says
  // "drag" also when the content calls its hand "open"); a lesson's own type gets words only for a choice or a drag
  howWords(screen, type) {
    const own = OWN_TYPES.has(screen?.template), kind = { sortDeck: 'drag', flags: 'flag', bpmn: 'label' }[screen?.template] || type;
    return screen?.ghost?.how || (own && !['choice', 'drag'].includes(kind) ? null : this.ui.ghost?.how?.[kind]) || null;
  }

  // kit 0.3.43: "Show me how" wherever a hand plays: a template that made a hand and placed no button gets it in the head's
  // right slot (shown once the hand has played). Where the button would push the heading onto one more line it stays away.
  placeShowMe() {
    const slot = this.zones.main.querySelector('.w-head > .w-head-tools');
    const g = this.ghosts.find((x) => !x.button.isConnected);
    if (!slot || !g || slot.querySelector('.w-showme')) return;
    slot.append(g.button);
    const was = g.button.hidden, title = this.zones.instruction;
    g.button.hidden = true;
    const h0 = title.offsetHeight;
    g.button.hidden = false;
    const fits = title.offsetHeight <= h0;
    g.button.hidden = was;
    if (!fits) g.button.remove();
  }

  // the demo types a screen uses, from its content (the templates' defaults: src/templates/*.js ctx.ghost calls)
  ghostTypesOf(s) {
    const own = s.ghost?.type;
    if (s.template === 'video') return s.ghost && s.ghost.type !== 'stop' ? [s.ghost.type] : [];
    if (s.template === 'decision') return [...(s.choiceGhost ? [own || 'choice'] : []), ...(['multi', 'fields'].includes(s.variant) ? ['check'] : [])];
    if (s.template === 'moduleMap') return own ? [own] : [];
    if (s.template === 'revealGame' && s.mechanic === 'memory') return [own || 'pairs'];
    const d = { sortDeck: 'drag', flags: 'flag', explorer: 'open', bring: 'rows', revealTable: 'rows', openTable: 'columns', questionTiles: 'tiles', questionCards: 'cards', dimensionMap: 'explore',
      goalCards: 'goals', builder: 'builder', infographic: 'elements', call: 'call', input: 'input' }[s.template]
      || (s.template === 'bpmn' && s.variant === 'label' ? 'label' : s.template === 'handoff' && !s.variant ? 'copy' : null);
    return own || d ? [own || d] : [];
  }

  // true when no slice screen before this one uses the demo type (by its content, or seen running this session:
  // a lesson's own template names its type at run time)
  firstOfGhostType(type, id) {
    const i = this.slice.indexOf(id);
    const before = this.slice.slice(0, i < 0 ? this.slice.length : i);
    if (before.some((sid) => this.screens[sid] && this.ghostTypesOf(this.view(sid)).includes(type))) return false;
    const seenOn = this.ghostSeen?.[type];
    return !seenOn || seenOn === id || !before.includes(seenOn);
  }

  next() {
    const i = this.order.indexOf(this.current);
    if (i >= 0 && i < this.order.length - 1) this.go(this.order[i + 1]);
    else this.zones.setFeedback({ state: 'pause', text: this.ui.sliceEnd });
  }

  prev() {
    const i = this.order.indexOf(this.current);
    if (i > 0) this.go(this.order[i - 1]);
  }

  // Mark a screen done. First answers are kept by answer() and never overwritten (and, from P4,
  // never re-reported to SCORM).
  complete(id) {
    if (!this.state.d.includes(id)) this.state.d.push(id);
    if (id === this.current) this.scoreLine?.finish(); // (keeps the try that was used: src/scoreline.js)
    this.persist();
    this.renderBar();
  }

  // A completed chapter opens at its first screen; a chapter in progress opens at the first screen still to do in it.
  goChapter(n) {
    const c = this.chapters.find((x) => x.n === n);
    if (!c || !c.screens.length) return;
    if (this.review) { this.go(c.screens[0]); return; }
    const ids = this.lessonScreens(c), done = this.doneSet();
    this.go(ids.find((id) => !done.has(id)) || ids[0]);
  }

  // review mode and the tests only: no learner is offered it (kit 0.3.40)
  startOver() {
    if (!this.review) clearState();
    const muted = this.state.m; // (the sound choice is the learner's, not the lesson's progress: it stays)
    this.state = emptyState();
    this.state.m = muted;
    this.backTo = null;
    this.go(this.order[0]);
  }

  // every change: to the LMS (suspend_data, lesson_location) in SCORM mode, else to localStorage;
  // the Saved indicator shows whether the last write was accepted. Review mode: nothing is written.
  persist() {
    if (this.review) return;
    const sent = this.tracking.persist(this.state);
    this.zones.setSaved(this.lms ? sent : saveState(this.state));
  }

  // the sound button: shown only while the screen on view has a sound effect
  showSound() { this.zones.setSound({ shown: this.sfx.count() > 0, muted: !!this.state.m }); }

  /* ---- progress model (top bar and menu) ---- */
  // Done screens, plus the screens a fast-track jump skipped (route "skip"): they count as done,
  // so the chapter completes with its landing screen.
  doneSet() { return new Set([...this.state.d, ...this.skippedScreens()]); }

  skippedScreens() {
    return this.chapters.flatMap((c) => {
      if (!c.fastTrack || this.state.r[c.fastTrack.card] !== 'skip') return [];
      const from = c.screens.indexOf(c.fastTrack.card), to = c.screens.indexOf(c.fastTrack.landing);
      return from >= 0 && to > from ? c.screens.slice(from + 1, to) : [];
    });
  }

  frontierIndex() {
    const done = this.doneSet();
    const i = this.slice.findIndex((id) => !done.has(id));
    return i < 0 ? this.slice.length : i;
  }

  // the chapter's screens that this lesson shows (a chapter may list one that is out of the lesson: nobody can finish it)
  lessonScreens(c) { return c.screens.filter((id) => this.slice.includes(id)); }

  // kit 0.3.37: a chapter is done only when every screen of it is done (doneSet: what a personal path skipped counts as done).
  // It was done with its last screen alone, while frontierIndex() still found an earlier one to do: done and current at once.
  // A learner whose saved progress has such a gap (a newer version added a screen) keeps every chapter they had reached open:
  // reached = the screen after the furthest one done, which is the frontier itself when there is no gap
  chapterStatus(c, done, reached) {
    const ids = this.lessonScreens(c);
    if (!c.inSlice || !ids.length) return 'notInPilot';
    if (ids.every((id) => done.has(id))) return 'done';
    return this.slice.indexOf(ids[0]) <= reached ? 'current' : 'locked';
  }

  progress() {
    const done = this.doneSet();
    const fi = this.frontierIndex();
    const frontierChapter = fi < this.slice.length ? this.screens[this.slice[fi]].chapter : null;
    const minutesDone = [...done].reduce((sum, id) => sum + (this.screens[id]?.minutes || 0), 0);
    const percent = Math.min(100, Math.round((100 * minutesDone) / this.totalMinutes));
    const reached = this.slice.reduce((last, id, i) => (done.has(id) ? i + 1 : last), 0);
    const chapters = this.chapters.map((c) => {
      const status = this.chapterStatus(c, done, reached);
      // review mode: every chapter with screens opens from the menu
      return { c, status, clickable: this.review ? c.screens.length > 0 : status === 'done' || status === 'current' };
    });
    return { percent, chapters, frontierChapter };
  }

  // The top bar: the viewed chapter's name and its steps. Each screen names its step (verb + icon key)
  // in the content; a screen with step.join shares the step of the screen before it. Steps before
  // the current one are done, so are later ones whose screens are all done; the rest are to come.
  renderBar() {
    const screen = this.screens[this.current];
    const chapter = screen && this.chapters.find((c) => c.id === screen.chapter);
    if (!chapter) return;
    const groups = [];
    // kit 0.3.15: every step is an action from one list with one icon (src/steps.js); consecutive screens with the same
    // action, or a screen marked join, are one step
    chapter.screens.filter((sid) => this.screens[sid]).forEach((sid) => {
      const st = stepOf(this.screens[sid]);
      const last = groups[groups.length - 1];
      if (last && (st.join || last.verb === st.verb)) last.ids.push(sid);
      else groups.push({ verb: st.verb, icon: st.icon, ids: [sid] });
    });
    const done = this.doneSet();
    const ci = groups.findIndex((g) => g.ids.includes(this.current));
    this.zones.setBar({
      chapter: chapter.title,
      of: fmt(this.ui.rail.chapterOf, { n: chapterNo(this.content, chapter.id), total: this.chapters.length }),
      steps: groups.map((g, i) => ({ verb: g.verb, icon: g.icon,
        state: i === ci ? 'current' : i < ci || g.ids.every((sid) => done.has(sid)) ? 'done' : 'next' })),
    });
  }
  // the side menu: each chapter's status and its time (kit 0.3.2, Noy 8 Dec 2026: "65 min", the chapter's own minutes or the
  // kit's estimate, src/estimate.js; the menu is the only place a chapter's time shows); no % in the look
  menuModel() {
    const p = this.progress();
    const m = this.ui.menu;
    // kit 0.3.1 (Nofar's review of DM M2 L2, 7 Dec 2026): the chapter being viewed is marked ("You are here"), with the
    // step of the screen in it (its bar step's verb); it was the frontier chapter, so a learner who went back saw no mark
    const screen = this.screens[this.current];
    const hereId = screen?.chapter || null;
    let step = '';
    if (screen) {
      const ids = (this.chapters.find((c) => c.id === hereId)?.screens || []).filter((sid) => this.screens[sid]);
      for (let k = ids.indexOf(this.current); k >= 0; k--) { const st = stepOf(this.screens[ids[k]]); if (!st.join) { step = st.verb; break; } }
    }
    return {
      chapters: p.chapters.map(({ c, status, clickable }) => {
        const here = c.id === hereId;
        // kit 0.3.2 (Noy, 8 Dec 2026): the mark says only "You are here"; the step name ("Now: Try it") read as part of
        // the chapter's minutes, so it is dropped
        const now = '';
        const min = c.screens.length ? chapterMinutes(c, this.screens) : 0;
        return {
          n: c.n, no: chapterNo(this.content, c.id), title: c.title, status, clickable, current: status === 'current', here, now,
          minutes: min ? fmt(m.minutes, { n: min }) : '',
          label: fmt(m.chapterLabel, { title: c.title, status: this.ui.rail.status[status] }) + (min ? ', ' + fmt(m.minutesLabel, { n: min }) : '') + (here ? ', ' + m.here + (now ? ', ' + now : '') : ''),
        };
      }),
    };
  }
}
