// Engine: fixed 16:9 stage scaled like the Storyline player, PREV/NEXT, progress, slide menu,
// keyboard arrows, swipe, per-screen entrance transitions, learner name.
// Content (text, images, links) comes from content/aife.<lang>.json; design never does.
// Two languages, one button: English (content/aife.en.json) and European Portuguese
// (content/aife.pt-PT.json, built by tools/build-pt.mjs). Player labels are asked for by their English
// text through T(); the Portuguese ones come from the content file's "ui" map (i18n/pt-PT.json → ui).
import { components } from './components/index.js';
import { nameStore, withName, withNameRuns } from './store.js';
import { fitScreen } from './fit.js';

const SLIDE_W = 960, SLIDE_H = 540;
const NARR_BTN = { size: 36, pad: 10 }; // speaker control: top right of the slide, inside the frame
const CAPTIONS = { h: 56, compactH: 76, gap: 4 }; // caption strip under the slide while captions are on (P5.1 fix 1), player px
const DESKTOP = { barH: 65, topPad: 15, sidePad: 10 };
const COMPACT = { barH: 48, topPad: 8, sidePad: 6 };
const COMPACT_BELOW = 600; // player narrower than this: compact chrome

const ICON = {
  prev: '<svg width="10" height="18" viewBox="0 -1 10 18" aria-hidden="true" focusable="false"><path transform="translate(0,1)" d="M2.81685219,7.60265083 L9.00528946,1.41421356 L7.5910759,0 L0,7.5910759 L0.0115749356,7.60265083 L0,7.61422577 L7.5910759,15.2053017 L9.00528946,13.7910881 L2.81685219,7.60265083 Z"/></svg>',
  next: '<svg width="10" height="18" viewBox="0 -1 10 18" aria-hidden="true" focusable="false"><path transform="rotate(180,5,8)" d="M2.81685219,7.60265083 L9.00528946,1.41421356 L7.5910759,0 L0,7.5910759 L0.0115749356,7.60265083 L0,7.61422577 L7.5910759,15.2053017 L9.00528946,13.7910881 L2.81685219,7.60265083 Z"/></svg>',
  menu: '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" focusable="false"><rect y="1" width="14" height="2"/><rect y="6" width="14" height="2"/><rect y="11" width="14" height="2"/></svg>',
  fsOpen: '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" focusable="false"><path d="M1.99 2.3H5.1V0.4H0.1V5.2H1.9L1.9 2.3Z"/><path d="M5.1 11.8H1.9V8.9H0.1V13.6H5.1L5.1 11.8Z"/><path d="M11.5 11.8H8.4V13.6H13.3V8.9H11.5L11.5 11.8Z"/><path d="M8.4 2.3H11.5V5.2H13.3V0.4H8.4L8.4 2.3Z"/></svg>',
  cc: '<svg width="19" height="16" viewBox="0 0 19 16" aria-hidden="true" focusable="false"><rect x="0.5" y="0.5" width="18" height="15" rx="2" fill="none" stroke="currentColor"/><path d="M8.2 5.3Q7.6 4.6 6.6 4.6 5.2 4.6 4.6 5.4 4 6.2 4 8 4 9.8 4.6 10.6 5.2 11.4 6.6 11.4 7.7 11.4 8.3 10.6L7.4 9.8Q7.1 10.2 6.6 10.2 6 10.2 5.7 9.7 5.4 9.2 5.4 8 5.4 6.8 5.7 6.3 6 5.8 6.6 5.8 7.1 5.8 7.4 6.2Z"/><path d="M14.7 5.3Q14.1 4.6 13.1 4.6 11.7 4.6 11.1 5.4 10.5 6.2 10.5 8 10.5 9.8 11.1 10.6 11.7 11.4 13.1 11.4 14.2 11.4 14.8 10.6L13.9 9.8Q13.6 10.2 13.1 10.2 12.5 10.2 12.2 9.7 11.9 9.2 11.9 8 11.9 6.8 12.2 6.3 12.5 5.8 13.1 5.8 13.6 5.8 13.9 6.2Z"/></svg>',
  submit: '<svg width="12" height="18" viewBox="0 0 12 18" aria-hidden="true" focusable="false"><path d="M1 9.5l3.2 3.2L11 5.5l-1.4-1.4-5.4 5.4-1.8-1.8z"/></svg>',
  fsClose: '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" focusable="false"><path d="M3.3 0.4H5.1V5.2H0.1V3.4H3.3Z"/><path d="M0.1 8.9H5.1V13.6H3.3V10.7H0.1Z"/><path d="M8.4 8.9H13.3V10.7H10.2V13.6H8.4Z"/><path d="M8.4 0.4H10.2V3.4H13.3V5.2H8.4Z"/></svg>',
  // speaker: the body, two sound waves (animated while narration plays) and two pause bars (shown while paused)
  speaker: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3 9v6h4l5 4V5L7 9H3z"/><path class="wave wave1" d="M14.5 8.6a4.2 4.2 0 0 1 0 6.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path class="wave wave2" d="M17.6 5.6a8.6 8.6 0 0 1 0 12.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><g class="pause-bars"><rect x="14.6" y="7.5" width="2.4" height="9" rx=".6"/><rect x="18.8" y="7.5" width="2.4" height="9" rx=".6"/></g></svg>',
};

/* ---- languages ----
   Which one shows: ?lang=pt / ?lang=en in the URL wins; otherwise the last choice made with the button
   (localStorage, key aife-ss-lang); otherwise English.
   Voices: English plays the original media. Portuguese has its own voices (tools/voice.mjs writes them and
   lists them in assets/media/pt-PT/index.json): a narration track listed there plays its Portuguese audio; an
   avatar track plays its lip-synced video once that file exists. A track that has neither yet plays the
   English media. Captions start off, as the original, except on a Portuguese screen that still plays an
   English voice: there they start on. The CC button toggles everywhere, and a choice made with it stays. */
const LANGS = {
  en: { file: 'aife.en.json', html: 'en', captions: 'en', switchTo: 'pt', voices: null, fonts: [] },
  pt: { file: 'aife.pt-PT.json', html: 'pt-PT', captions: 'pt-PT', switchTo: 'en', voices: 'assets/media/pt-PT/index.json', fonts: ["16px 'AIFE Sans PT'", "700 16px 'Open Sans'"] },
};
const LANG_KEY = 'aife-ss-lang';
function initialLang() {
  const q = (new URLSearchParams(location.search).get('lang') || '').toLowerCase().slice(0, 2);
  if (LANGS[q]) return q;
  try { const s = localStorage.getItem(LANG_KEY); if (LANGS[s]) return s; } catch { /* storage blocked (private mode, sandboxed embed) */ }
  return 'en';
}
const contentCache = {};
function loadContent(lang) {
  const f = LANGS[lang].file;
  if (!contentCache[lang]) {
    contentCache[lang] = fetch(new URL('../content/' + f, import.meta.url))
      .then(r => { if (!r.ok) throw new Error('content/' + f + ' not found (' + r.status + ')'); return r.json(); })
      .catch((e) => { delete contentCache[lang]; throw e; });
  }
  return contentCache[lang];
}
// The language's own voices: { trackId: { kind, src, own, cues: [{ enStart, enEnd, ptStart, ptEnd }] } }.
// own = the media of this language is there to play (src); not own = the English media plays, and "cues"
// still gives its captions their English times. Any failure means no voices: the page plays English.
const voiceCache = {};
const fileExists = (p) => fetch(new URL('../' + p, import.meta.url), { method: 'HEAD', cache: 'no-cache' }).then(r => r.ok).catch(() => false);
function loadVoices(lang) {
  const index = LANGS[lang].voices;
  if (!index) return Promise.resolve({});
  if (!voiceCache[lang]) {
    voiceCache[lang] = (async () => {
      const out = {};
      try {
        const r = await fetch(new URL('../' + index, import.meta.url), { cache: 'no-cache' });
        if (!r.ok) return out;
        const tracks = (await r.json()).tracks || {};
        await Promise.all(Object.entries(tracks).map(async ([id, t]) => {
          if (!t || !Array.isArray(t.cues) || !t.cues.length) return;
          if (t.kind === 'narration' && t.src) out[id] = { kind: t.kind, cues: t.cues, src: t.src, own: true };
          else if (t.kind === 'avatar' && t.lipsync) { const own = await fileExists(t.lipsync); out[id] = { kind: t.kind, cues: t.cues, src: own ? t.lipsync : null, own }; }
        }));
      } catch { /* no index, or it cannot be read: English voices */ }
      return out;
    })();
  }
  return voiceCache[lang];
}
// the language's own web fonts, loaded before its text is laid out (the text-fit pass measures with them)
const loadFonts = (lang) => Promise.all(LANGS[lang].fonts.map(f => document.fonts.load(f))).catch(() => { /* fallback fonts */ });

let UI = {};
/** Player label in the language on screen. The key is the English label. */
export const T = (key) => (Object.prototype.hasOwnProperty.call(UI, key) ? UI[key] : key);

const h = (tag, attrs = {}, html = '') => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') el.className = v;
    else if (k === 'style') el.style.cssText = v;
    else if (v !== null && v !== undefined && v !== false) el.setAttribute(k, v === true ? '' : v);
  }
  if (html) el.innerHTML = html;
  return el;
};

export async function boot(root) {
  const lang = initialLang();
  const [content, voices, layout, paths] = await Promise.all([
    loadContent(lang),
    loadVoices(lang),
    fetch(new URL('./screens/layout.json', import.meta.url)).then(r => { if (!r.ok) throw new Error('layout.json not found'); return r.json(); }),
    loadPaths(),
  ]);
  UI = content.ui || {};
  document.documentElement.lang = LANGS[lang].html;
  await loadFonts(lang);
  const player = new Player(root, content, layout, paths, lang, voices);
  player.mount();
  window.__aifePlayer = player; // test hook (tools/test-fit.mjs walks layers and states through it)
  return player;
}

// The original's vector art lives in paths.js, which calls window.globalProvideData('paths', json).
// Load it as a plain script (allowed by the page's CSP) and parse the JSON it hands over.
function loadPaths() {
  return new Promise((resolve, reject) => {
    window.globalProvideData = (key, json) => { if (key === 'paths') resolve(JSON.parse(json)); };
    const s = document.createElement('script');
    s.src = new URL('../source/storyline-published/html5/data/js/paths.js', import.meta.url).href;
    s.onerror = () => reject(new Error('paths.js failed to load'));
    document.head.appendChild(s);
  });
}

class Player {
  constructor(root, content, layout, paths, lang, voices) {
    this.root = root;
    this.lang = lang;
    this.content = content;
    this.voices = voices || {};
    this.layoutData = layout;
    this.paths = paths;
    // Captions: off until the CC button turns them on (the original's displayCaptions = false), except on a
    // screen that says they should start on (Portuguese, while its voice is still English). A choice made
    // with the button (ccUser) wins on every screen until the language changes.
    this.cc = false;
    this.ccUser = null;
    this.ccDefault = false;
    this.captionsAvailable = false; // the current screen has captioned media (the CC button shows)
    this.ccListeners = new Set();
    this.submitHandler = null;
    this.screens = content.screens;
    this.total = this.screens.length;
    this.index = 0;
    this.viewed = new Set();
    this.current = null; // { screen, el, component, dispose }
    this.navHidden = false;
    const self = this;
    this.ctx = {
      get content() { return self.content; }, // the language on screen
      T,
      total: this.total,
      next: () => this.next(),
      prev: () => this.prev(),
      go: (n) => this.go(n),
      asset: (p) => new URL('../' + p, import.meta.url).href,
      captionPath: (id) => `assets/captions/${LANGS[this.lang].captions}/${id}.vtt`, // captions are per language
      dubbed: () => !!LANGS[this.lang].voices, // this language has voices of its own (the original media is not its voice)
      voice: (id) => this.voices[id] || null,   // the track's entry in this language's voices, or null
      name: nameStore,
      withName: (t) => withName(t, nameStore.get()),
      withNameRuns: (runs) => withNameRuns(runs, nameStore.get()),
      hideNav: (hidden) => this.setNavHidden(hidden),
      setNavHidden: (hidden) => this.setNavHidden(hidden),
      setSubmit: (fn) => this.setSubmit(fn),
      setCaptionsAvailable: (on, startOn = false) => { this.captionsAvailable = on; this.ccDefault = !!(on && startOn); this.ccBtn.style.display = on ? '' : 'none'; this.applyCaptions(); this.layout(); },
      cc: { get: () => this.cc, on: (cb) => { this.ccListeners.add(cb); return () => this.ccListeners.delete(cb); } },
      caption: { set: (text) => { this.capStrip.textContent = text || ''; } },
      narration: { set: (list, opts) => this.setNarration(list, opts), clear: () => this.clearNarration() },
      refit: () => this.scheduleFit(),
      layout,
      paths,
      h,
    };
  }

  mount() {
    const r = this.root;
    r.innerHTML = '';
    r.setAttribute('role', 'application');
    r.tabIndex = -1;

    this.stageWrap = h('div', { class: 'stage-wrap' });
    this.stage = h('div', { class: 'stage', role: 'region', 'aria-live': 'polite', tabindex: '-1' });
    this.stageWrap.appendChild(this.stage);
    r.appendChild(this.stageWrap);

    // caption strip (P5.1 fix 1): under the slide, never over it; shown while captions are on and the screen has them
    this.capStrip = h('div', { class: 'caption-strip', 'aria-live': 'polite', hidden: true });
    r.appendChild(this.capStrip);

    // speaker control (P4.1 fix 3): shown only on narrated screens, placed over the slide's top right corner
    this.narrBtn = h('button', { class: 'narration-btn', type: 'button', 'data-state': 'paused', style: 'display:none' }, ICON.speaker);
    this.narrBtn.addEventListener('click', () => this.toggleNarration());
    r.appendChild(this.narrBtn);
    this.narr = null;

    // bottom bar
    this.bar = h('section', { class: 'bottom-bar' });
    this.progress = h('div', { class: 'progress', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': this.total }, '<span></span>');
    this.bar.appendChild(this.progress);

    const left = h('div', { class: 'nav-left' });
    // language button: left of Menu; it shows the language you switch TO ("PT" while English shows)
    this.langBtn = h('button', { class: 'cs-button lang-btn', type: 'button' }, '<span class="label"></span>');
    left.appendChild(this.langBtn);
    this.menuBtn = h('button', { class: 'cs-button', type: 'button', 'aria-expanded': 'false', 'aria-controls': 'slide-menu' }, ICON.menu + '<span class="label"></span>');
    left.appendChild(this.menuBtn);
    this.bar.appendChild(left);

    const right = h('div', { class: 'nav-controls' });
    this.ccBtn = h('button', { class: 'cs-button icon-only', type: 'button', style: 'display:none' }, ICON.cc);
    right.appendChild(this.ccBtn);
    this.submitBtn = h('button', { class: 'cs-button', type: 'button', 'data-role': 'submit', style: 'display:none' }, '<span class="label"></span>' + ICON.submit);
    this.fsBtn = h('button', { class: 'cs-button icon-only', type: 'button' }, ICON.fsOpen);
    this.prevBtn = h('button', { class: 'cs-button', type: 'button', 'data-role': 'prev' }, ICON.prev + '<span class="label"></span>');
    this.nextBtn = h('button', { class: 'cs-button', type: 'button', 'data-role': 'next' }, '<span class="label"></span>' + ICON.next);
    if (document.fullscreenEnabled) right.appendChild(this.fsBtn);
    right.appendChild(this.prevBtn);
    right.appendChild(this.nextBtn);
    right.appendChild(this.submitBtn);
    this.bar.appendChild(right);
    r.appendChild(this.bar);

    // menu panel
    this.menu = h('nav', { class: 'menu-panel', id: 'slide-menu', 'data-open': 'false' });
    this.menu.appendChild(h('div', { class: 'menu-head' }, '<span class="menu-title"></span><span class="count"></span>'));
    const list = h('ol', { class: 'menu-list' });
    this.menuItems = this.screens.map((s, i) => {
      const li = h('li');
      const b = h('button', { class: 'menu-item', type: 'button', 'data-index': i }, `<span class="num">${s.n}</span><span class="t"></span>`);
      b.addEventListener('click', () => { this.closeMenu(); this.go(i); });
      li.appendChild(b);
      list.appendChild(li);
      return b;
    });
    this.menu.appendChild(list);
    r.appendChild(this.menu);

    // events
    this.prevBtn.addEventListener('click', () => this.prev());
    this.nextBtn.addEventListener('click', () => this.next());
    this.menuBtn.addEventListener('click', () => this.toggleMenu());
    this.langBtn.addEventListener('click', () => this.setLang(LANGS[this.lang].switchTo));
    this.fsBtn.addEventListener('click', () => this.toggleFullscreen());
    this.ccBtn.addEventListener('click', () => this.toggleCaptions());
    this.submitBtn.addEventListener('click', () => { if (this.submitHandler) this.submitHandler(); });
    document.addEventListener('fullscreenchange', () => this.syncFullscreenIcon());
    document.addEventListener('keydown', (e) => this.onKey(e));
    r.addEventListener('pointerdown', (e) => { if (this.menu.dataset.open === 'true' && !this.menu.contains(e.target) && e.target !== this.menuBtn && !this.menuBtn.contains(e.target)) this.closeMenu(); });
    this.bindSwipe();

    this.applyLanguage();
    this.ro = new ResizeObserver(() => this.layout());
    this.ro.observe(r);
    this.layout();

    const q = new URLSearchParams(location.search).get('screen');
    const start = q ? Math.min(Math.max(parseInt(q, 10) - 1, 0), this.total - 1) : 0;
    this.go(start, { initial: true });
  }

  /* ---- language ---- */
  // every label of the player chrome, in the language on screen (slide text comes with the screen itself)
  applyLanguage() {
    const L = LANGS[this.lang];
    UI = this.content.ui || {};
    document.documentElement.lang = L.html;
    this.root.dataset.lang = this.lang;
    this.root.setAttribute('aria-label', this.content.course.title);
    this.stage.setAttribute('aria-label', T('Slide'));
    this.bar.setAttribute('aria-label', T('Navigation'));
    this.progress.setAttribute('aria-label', T('Course progress'));
    this.langBtn.querySelector('.label').textContent = L.switchTo.toUpperCase();
    this.langBtn.setAttribute('aria-label', T('Change language'));
    this.langBtn.dataset.switchTo = L.switchTo;
    this.menuBtn.setAttribute('aria-label', T('Menu'));
    this.menuBtn.querySelector('.label').textContent = T('Menu');
    this.menu.setAttribute('aria-label', T('Slide menu'));
    this.menu.querySelector('.menu-title').textContent = T('Menu');
    this.submitBtn.setAttribute('aria-label', T('Submit'));
    this.submitBtn.querySelector('.label').textContent = T('Submit');
    this.prevBtn.setAttribute('aria-label', T('Previous'));
    this.prevBtn.querySelector('.label').textContent = T('Prev');
    this.nextBtn.setAttribute('aria-label', T('Next'));
    this.nextBtn.querySelector('.label').textContent = T('Next');
    this.syncCaptionsButton();
    this.syncFullscreenIcon();
    this.syncNarrationLabel();
  }
  // The button: same screen, other language. The screen is drawn again (its timeline restarts).
  async setLang(lang, { remember = true } = {}) {
    if (!LANGS[lang] || lang === this.lang || this.switching) return;
    this.switching = true;
    try {
      const [content, voices] = await Promise.all([loadContent(lang), loadVoices(lang)]);
      await loadFonts(lang);
      this.lang = lang;
      this.content = content;
      this.voices = voices;
      this.screens = content.screens;
      if (remember) { try { localStorage.setItem(LANG_KEY, lang); } catch { /* storage blocked: the choice lasts for this visit */ } }
      this.ccUser = null; // captions start again the way this language starts them
      this.applyLanguage();
      this.go(this.index, { keepFocus: true });
      this.layout();
    } catch (e) {
      console.warn('language switch failed, staying in ' + this.lang, e);
    } finally {
      this.switching = false;
    }
  }

  /* ---- layout: Storyline's rule — fixed bottom bar, slide fits the rest, 15px above, ≥10px at the sides.
     With captions on (and available on this screen) a caption strip under the slide takes CAPTIONS.h
     first and the slide fits what is left, so a caption never covers the slide (P5.1 fix 1). ---- */
  layout() {
    const W = this.root.clientWidth, H = this.root.clientHeight;
    if (!W || !H) return;
    const compact = W < COMPACT_BELOW;
    this.root.classList.toggle('compact', compact);
    const m = compact ? COMPACT : DESKTOP;
    const capOn = this.cc && this.captionsAvailable;
    const capH = capOn ? (compact ? CAPTIONS.compactH : CAPTIONS.h) : 0;
    const availW = W - 2 * m.sidePad, availH = H - m.barH - m.topPad - capH;
    const scale = Math.max(0.05, Math.min(availW / SLIDE_W, availH / SLIDE_H));
    const sw = SLIDE_W * scale, sh = SLIDE_H * scale;
    const left = (W - sw) / 2;
    const heightLimited = availH / SLIDE_H <= availW / SLIDE_W;
    const top = heightLimited ? m.topPad : m.topPad + (availH - sh) / 2;
    this.stageWrap.style.transform = `translate(${left}px, ${top}px) scale(${scale})`;
    const rescaled = this.scale !== scale;
    this.scale = scale;
    // progress line sits right under the slide, as wide as the slide
    this.progress.style.left = left + 'px';
    this.progress.style.width = sw + 'px';
    // speaker control: same spot on every screen, not scaled with the slide so it stays tappable on phones.
    // Its footprint in slide units is the text-fit pass's obstacle: slide objects move or shrink away
    // from it (P5.1 fix 2), so the footprint grows as the slide gets smaller and the fit follows.
    const bs = compact ? NARR_BTN.size - 4 : NARR_BTN.size, bp = compact ? NARR_BTN.pad - 4 : NARR_BTN.pad;
    const bx = left + sw - bs - bp, by = top + bp;
    this.narrBtn.style.left = bx + 'px';
    this.narrBtn.style.top = by + 'px';
    this.narrBtn.style.width = this.narrBtn.style.height = bs + 'px';
    this.speakerRect = { x: (bx - left) / scale, y: (by - top) / scale, w: bs / scale, h: bs / scale };
    // caption strip: right under the slide, as wide as the slide
    this.capStrip.hidden = !capOn;
    if (capOn) Object.assign(this.capStrip.style, { left: left + 'px', top: (top + sh + CAPTIONS.gap) + 'px', width: sw + 'px', height: (capH - CAPTIONS.gap) + 'px' });
    if (rescaled) this.scheduleFit();
  }

  /* ---- navigation ---- */
  go(i, opts = {}) {
    if (i < 0 || i >= this.total) return;
    const screen = this.screens[i];
    const prevCurrent = this.current;
    this.index = i;
    this.viewed.add(i);

    this.setSubmit(null);
    this.clearNarration(); // leaving a screen stops its narration (the old screen's media is unloaded below)
    const def = components[screen.type] || components.placeholder;
    const el = h('div', { class: 'screen', 'data-n': screen.n, 'data-type': screen.type });
    const inst = def.render(screen, this.ctx, el) || {};
    this.setNavHidden(!!def.hideNav);

    const t = screen.transition || { type: 'none' };
    if (t.type === 'fade') {
      el.classList.add('enter-fade');
      el.style.animationDuration = (t.ms || 750) + 'ms';
    }
    if (prevCurrent) {
      try { prevCurrent.dispose && prevCurrent.dispose(); } catch (e) { console.warn(e); }
      prevCurrent.el.remove();
    }
    this.stage.appendChild(el);
    this.current = { screen, el, dispose: inst.dispose, inst: inst.inst };
    if (inst.mount) inst.mount();
    // text-fit pass: now, and again once the slide fonts have loaded (metrics change with them)
    this.scheduleFit();
    requestAnimationFrame(() => document.fonts.ready.then(() => { if (this.current && this.current.el === el) this.scheduleFit(); }));

    this.updateChrome();
    if (!opts.initial) {
      // move focus to the slide region so keyboard users continue from the new screen
      // (a language switch keeps the focus on the language button)
      if (!opts.keepFocus) this.stage.focus({ preventScroll: true });
      try { history.replaceState(null, '', `?lang=${this.lang}&screen=${screen.n}`); } catch { /* file:// or sandbox */ }
    }
  }
  next() { if (this.index < this.total - 1) this.go(this.index + 1); }
  prev() { if (this.index > 0) this.go(this.index - 1); }

  updateChrome() {
    const n = this.index + 1;
    this.progress.querySelector('span').style.width = (n / this.total * 100) + '%';
    this.progress.setAttribute('aria-valuenow', n);
    this.progress.setAttribute('aria-valuetext', `${T('Slide')} ${n} / ${this.total}`);
    this.menu.querySelector('.count').textContent = `${n} / ${this.total}`;
    this.prevBtn.setAttribute('aria-disabled', this.index === 0 ? 'true' : 'false');
    this.nextBtn.setAttribute('aria-disabled', this.index === this.total - 1 ? 'true' : 'false');
    this.menuItems.forEach((b, i) => {
      b.setAttribute('aria-current', i === this.index ? 'true' : 'false');
      b.classList.toggle('viewed', this.viewed.has(i));
      b.querySelector('.t').textContent = withName(this.screens[i].title, nameStore.get());
    });
    document.title = `${withName(this.screens[this.index].title, nameStore.get())} · ${this.content.course.shortTitle}`;
  }

  /* ---- text fit (fix 2): one pass per frame at most; fitNow() is synchronous for the tests ---- */
  scheduleFit() {
    if (this.fitRaf) return;
    this.fitRaf = requestAnimationFrame(() => { this.fitRaf = 0; this.fitNow(); });
  }
  fitNow() { if (this.current && this.current.el && this.current.el.isConnected) fitScreen(this.current.el, { obstacles: this.narr ? [this.speakerRect] : [] }); }

  /* ---- narration control (fix 3) ----
     A screen registers its narration media (avatar video and/or voice track, read from the original slide
     data). The speaker shows "playing" with animated waves while any of them plays, "paused" otherwise.
     Click, Space or Enter: pause everything that plays, or continue from the same point; when nothing has
     started yet, start the narration the way the original does. Pausing also holds the slide's timeline, so
     bullets keep step with the voice. */
  setNarration(list, opts = {}) {
    this.clearNarration();
    if (!list.length) return;
    const n = { list, opts, paused: [] };
    n.sync = () => {
      const playing = n.list.some(m => !m.paused && !m.ended);
      if (playing && opts.resumeTimeline) opts.resumeTimeline();
      this.narrBtn.dataset.state = playing ? 'playing' : 'paused';
      this.syncNarrationLabel();
    };
    for (const m of list) for (const ev of ['play', 'pause', 'ended']) m.addEventListener(ev, n.sync);
    this.narr = n;
    this.narrBtn.style.display = '';
    n.sync();
  }
  clearNarration() {
    const n = this.narr;
    if (n) for (const m of n.list) for (const ev of ['play', 'pause', 'ended']) m.removeEventListener(ev, n.sync);
    this.narr = null;
    this.narrBtn.style.display = 'none';
    this.narrBtn.dataset.state = 'paused';
    this.syncNarrationLabel();
  }
  syncNarrationLabel() { this.narrBtn.setAttribute('aria-label', this.narrBtn.dataset.state === 'playing' ? T('Pause narration') : T('Play narration')); }
  toggleNarration() {
    const n = this.narr; if (!n) return;
    const playing = n.list.filter(m => !m.paused && !m.ended);
    if (playing.length) {
      n.paused = playing;
      for (const m of playing) m.pause();
      if (n.opts.pauseTimeline) n.opts.pauseTimeline();
      return;
    }
    const resume = n.paused.filter(m => m.paused && !m.ended && m.currentTime > 0);
    n.paused = [];
    const again = resume.length ? resume : n.list.filter(m => m.paused && !m.ended && m.currentTime > 0).slice(0, 1);
    if (again.length) { for (const m of again) m.play().catch(() => { /* blocked: the icon stays paused */ }); return; }
    if (n.opts.start) n.opts.start(); else n.list[0].play().catch(() => { /* blocked */ });
  }

  setNavHidden(hidden) {
    this.navHidden = hidden;
    this.prevBtn.style.display = hidden ? 'none' : '';
    this.nextBtn.style.display = hidden ? 'none' : '';
  }
  setSubmit(fn) {
    this.submitHandler = fn;
    this.submitBtn.style.display = fn ? '' : 'none';
  }
  toggleCaptions() {
    this.ccUser = !this.cc;
    this.applyCaptions();
    this.layout(); // the caption strip under the slide comes and goes with the captions
  }
  // captions are on when the learner chose so with the button, else when this screen starts with them on
  applyCaptions() {
    const cc = this.ccUser === null ? this.ccDefault : this.ccUser;
    const changed = cc !== this.cc;
    this.cc = cc;
    this.syncCaptionsButton();
    if (changed) for (const cb of this.ccListeners) cb(cc);
  }
  syncCaptionsButton() {
    this.ccBtn.setAttribute('aria-pressed', String(this.cc));
    this.ccBtn.setAttribute('aria-label', this.cc ? T('Hide captions') : T('Show captions'));
    this.ccBtn.classList.toggle('off', !this.cc);
  }

  /* ---- menu ---- */
  toggleMenu() { this.menu.dataset.open === 'true' ? this.closeMenu() : this.openMenu(); }
  openMenu() {
    this.menu.dataset.open = 'true';
    this.menuBtn.setAttribute('aria-expanded', 'true');
    const cur = this.menuItems[this.index];
    cur.scrollIntoView({ block: 'nearest' });
    cur.focus();
  }
  closeMenu() {
    if (this.menu.dataset.open !== 'true') return;
    this.menu.dataset.open = 'false';
    this.menuBtn.setAttribute('aria-expanded', 'false');
  }

  /* ---- fullscreen ---- */
  toggleFullscreen() {
    if (document.fullscreenElement) document.exitFullscreen?.();
    else this.root.requestFullscreen?.().catch(() => { this.fsBtn.style.display = 'none'; }); // not allowed here (e.g. an embed without allowfullscreen)
  }
  syncFullscreenIcon() {
    const on = !!document.fullscreenElement;
    this.fsBtn.innerHTML = on ? ICON.fsClose : ICON.fsOpen;
    this.fsBtn.setAttribute('aria-label', on ? T('Exit full-screen') : T('Enter full-screen'));
  }

  /* ---- keyboard: arrows move, Escape closes the menu. Typing in a field is left alone. ---- */
  onKey(e) {
    const tag = (e.target.tagName || '').toLowerCase();
    const typing = tag === 'input' || tag === 'textarea' || e.target.isContentEditable;
    if (e.key === 'Escape' && this.menu.dataset.open === 'true') { this.closeMenu(); this.menuBtn.focus(); e.preventDefault(); return; }
    if (typing || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.target.closest && e.target.closest('[data-keys]')) return; // a component that owns arrow keys (slider, carousel)
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { this.next(); e.preventDefault(); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { this.prev(); e.preventDefault(); }
  }

  /* ---- swipe (touch): horizontal flick on the slide moves prev/next ---- */
  bindSwipe() {
    let start = null;
    this.stageWrap.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'touch') return;
      if (e.target.closest('[data-no-swipe], input, textarea, button, a, video, audio, [role=button], [role=slider], .drag-item')) { start = null; return; }
      start = { x: e.clientX, y: e.clientY, t: Date.now() };
    });
    this.stageWrap.addEventListener('pointerup', (e) => {
      if (!start || e.pointerType !== 'touch') return;
      const dx = e.clientX - start.x, dy = e.clientY - start.y, dt = Date.now() - start.t;
      start = null;
      if (dt > 800 || Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      dx < 0 ? this.next() : this.prev();
    });
    this.stageWrap.addEventListener('pointercancel', () => { start = null; });
  }
}
