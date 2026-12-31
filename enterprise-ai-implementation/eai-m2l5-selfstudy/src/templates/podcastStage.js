// podcastStage (kit 0.2.10; Noy, 3 Dec 2026: podcast-stage-proposal.png, "the podcast stage"). The illustrated
// two-host podcast film on a dark stage, in the three phases of a real podcast, all read from the film's cue file
// (media.cues):
//   big      the open: the film fills the stage area (its title, the host's welcome, the guest's introduction)
//   corner   the talk: the film shrinks to a small 16:9 tile at the right, with the speaker's name pill and the player
//            under it; the stage panel shows one tile per point (heard ones lit, the rest dim). While a point is being
//            discussed its tile grows into a big card in the middle (number, name, one sentence, its drawing) over the
//            blurred tiles, and shrinks back into its tile when its span ends; two points with no gap go card to card
//   big      the close: the film grows back to full for the thank-you and the end card
// Everything follows the film's currentTime: every animation frame while it plays, and on seek, rate change and pause
// (sync()). The mode is the last cue "modes" entry at or before now; the point is the one with t <= now < end; a tile
// is lit once its point was reached. Correct at every speed and after any seek, because nothing is a timer.
// Captions from the VTT under the stage (never over the card); a Transcript button beside speed lists the cue file's
// items, the line being said marked. A lit tile is a button that plays from its point; no moving ahead of what was
// heard until the film was heard once. Next when the film ends. The film never plays by itself.
// Motion: the film moves and scales in 0.6 s, a card in 0.45 s, ease-out (FLIP with the Web Animations API); with
// prefers-reduced-motion a crossfade. Styles: base.css, the w-ps- block. Strings: ui.podcastStage (src/ui-defaults.json).
import { h, fmt, nextId, reducedMotion } from '../util.js?v=c97c2dd7';
import { glyph } from '../icons.js?v=c97c2dd7';
import { layout, arrowNav } from './stage.js?v=c97c2dd7';
import { parseVTT } from './video.js?v=c97c2dd7';
import { SPEEDS, readRate, keepRate } from '../speeds.js?v=c97c2dd7';

const SEEK_STEP = 5, SEEK_PAGE = 15, AT_END = 0.3, SLACK = 0.05;
const FILM_MS = 600, CARD_MS = 450, FADE_MS = 220;
const mmss = (t) => { const s = Math.max(0, Math.floor(t)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const untag = (s) => String(s || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

export const podcastStage = {
  scene: () => 'plain',
  // the dark radial stage ground (base.css .w-stage[data-ground="deep"]); a screen's own ground wins
  ground: () => ({ kind: 'deep' }),

  mount(ctx) {
    const { screen, ui, zones } = ctx;
    const u = ui.podcastStage, media = screen.media;
    // the film heading "Watch: <topic>": the lead before the colon bold, as in the video player
    const lead = /^([^:\s]+:)\s+(.+)$/.exec(screen.instruction || '');
    if (lead) { zones.instruction.replaceChildren(h('b', {}, lead[1]), ' ', lead[2]); zones.instruction.dataset.lead = 'true'; }

    let duration = media.duration || 0;
    let cue = { modes: [{ t: 0, mode: 'big' }], points: [], items: [], speakers: {} };
    let vtt = [];
    let reached = 0, done = !!ctx.revisit, mode = '', active = -1, lastT = -1, raf = 0, rate = readRate(), lastItem = -1, lastCap = -1;
    const k = () => (root.closest('.w-stage')?.getBoundingClientRect().height || 720) / 720; // the stage's scale

    /* ---- the heading ---- */
    const head = h('div', { class: 'w-ps-head w-video-head' }, zones.instruction, screen.eyebrow ? h('p', { class: 'w-ps-eyebrow' }, screen.eyebrow) : null);

    /* ---- the stage panel: the tiles, and two card slots (card to card: one shrinks while the next grows) ---- */
    const grid = h('div', { class: 'w-ps-grid', role: 'group', 'aria-label': u.points });
    const slot = () => {
      const chip = h('span', { class: 'w-ps-chip', 'aria-hidden': 'true' });
      const name = h('span', { class: 'w-ps-name' });
      const text = h('p', { class: 'w-ps-card-text' });
      const art = h('img', { class: 'w-ps-art', alt: '', hidden: true });
      const inner = h('div', { class: 'w-ps-card-in' }, h('div', { class: 'w-ps-card-head' }, chip, name), text, art);
      const el = h('div', { class: 'w-ps-card', 'aria-hidden': 'true', dataset: { on: 'false' } }, inner);
      return { el, inner, chip, name, text, art, idx: -1 };
    };
    const cards = [slot(), slot()];
    const panel = h('section', { class: 'w-ps-panel' }, grid, cards[0].el, cards[1].el);
    let tiles = [];

    /* ---- the film ---- */
    const vid = h('video', { class: 'w-video', src: media.src, poster: media.poster || null, preload: 'auto', playsinline: true, tabindex: '-1', 'aria-label': screen.title || null });
    const bigPlay = h('button', { class: 'w-bigplay', type: 'button', 'aria-label': u.play, dataset: { action: 'bigplay' } }, glyph('watch', { size: 48 }));
    const who = h('span', { class: 'w-ps-who', hidden: true });
    const film = h('div', { class: 'w-ps-film' }, vid, bigPlay, who);

    /* ---- the player bar ---- */
    const playBtn = h('button', { class: 'w-ps-play', type: 'button', 'aria-label': u.play, dataset: { action: 'play' } }, glyph('watch', { size: 24 }));
    const timeText = h('span', { class: 'w-ps-time', 'aria-hidden': 'true' });
    const fill = h('span', { class: 'w-ps-fill' });
    // (Noy, 6 Dec 2026: no marks on the seek line; the time as in the films, "0:35 / 2:09")
    const seek = h('div', { class: 'w-ps-seek', role: 'slider', tabindex: '0', 'aria-label': u.seek, 'aria-valuemin': '0' }, h('span', { class: 'w-ps-track' }, fill));
    const speedBtn = h('button', { class: 'w-ps-btn w-ps-speed', type: 'button', dataset: { action: 'speed' } });
    const ccBtn = h('button', { class: 'w-ps-btn w-ps-cc', type: 'button', 'aria-pressed': 'true', 'aria-label': `${u.captions}, ${u.ccChip}` }, h('span', { 'aria-hidden': 'true' }, u.ccChip));
    const trId = nextId('w-ps-tr');
    const trBtn = h('button', { class: 'w-ps-btn w-ps-trbtn', type: 'button', 'aria-pressed': 'false', 'aria-controls': trId, dataset: { action: 'transcript' } }, u.transcript);
    const limitNote = h('span', { class: 'w-sr-only', 'aria-live': 'polite' });
    const controls = h('div', { class: 'w-ps-controls', role: 'group', 'aria-label': u.controls }, seek, timeText, playBtn, speedBtn, ccBtn, trBtn, limitNote);

    /* ---- the caption, the transcript, the polite line for the card ---- */
    const capText = h('span');
    const caption = h('p', { class: 'w-ps-caption', hidden: true }, capText);
    const trList = h('div', { class: 'w-ps-tr-list', tabindex: '0', role: 'region', 'aria-label': u.transcript });
    const transcript = h('aside', { class: 'w-ps-tr', id: trId, hidden: true }, h('h2', { class: 'w-ps-tr-head' }, u.transcript), trList);
    const live = h('p', { class: 'w-sr-only', 'aria-live': 'polite', 'aria-atomic': 'true' });
    // the screen's hint, for screen readers only (STANDARD 1.5: no hint on screen)
    const band = h('div', { class: 'w-sr-only' }, zones.band);

    const root = h('div', { class: 'w-ps', dataset: { mode: 'big', tr: 'closed', phase: 'ready', interaction: '' } }, head, panel, film, controls, caption, transcript, live, band);
    layout(ctx, 'podcast-stage', root);
    zones.setFeedback({ state: 'hint', text: screen.hint || '' });

    /* ---- motion ---- */
    const still = (el) => el.getAnimations().forEach((a) => a.cancel());
    const ease = 'cubic-bezier(.16, 1, .3, 1)';
    // FLIP: from the box `from` (screen px) to el's own place
    const flip = (el, from, ms, uniform) => {
      const to = el.getBoundingClientRect(), s = k();
      if (!to.width || !from.width) return null;
      const sx = from.width / to.width, sy = uniform ? sx : from.height / to.height;
      return el.animate([{ transform: `translate(${(from.left - to.left) / s}px, ${(from.top - to.top) / s}px) scale(${sx}, ${sy})` }, { transform: 'none' }], { duration: ms, easing: ease });
    };
    const fade = (el, on, ms = FADE_MS) => el.animate([{ opacity: on ? 0 : 1 }, { opacity: on ? 1 : 0 }], { duration: ms, easing: 'ease-out', fill: on ? 'none' : 'forwards' });

    function setMode(m, animate) {
      if (m === mode) return;
      const first = mode ? film.getBoundingClientRect() : null;
      const firstBar = mode ? controls.getBoundingClientRect() : null;
      mode = m;
      root.dataset.mode = m;
      [film, controls].forEach(still);
      // a hidden tile cannot keep the focus: it goes to Play
      if (m === 'big' && root.contains(document.activeElement) && panel.contains(document.activeElement)) playBtn.focus({ preventScroll: true });
      if (!animate || !first) return;
      if (reducedMotion()) { fade(film, true); fade(controls, true); return; }
      flip(film, first, FILM_MS, true);
      const to = controls.getBoundingClientRect(), s = k();
      controls.animate([{ transform: `translate(${(firstBar.left - to.left) / s}px, ${(firstBar.top - to.top) / s}px)`, opacity: 0.4 }, { transform: 'none', opacity: 1 }], { duration: FILM_MS, easing: ease });
    }

    function fillCard(c, i) {
      const p = cue.points[i];
      c.idx = i;
      c.chip.textContent = String(p.n ?? i + 1);
      c.name.textContent = p.name;
      c.text.textContent = p.text;
      c.art.hidden = !p.src;
      if (p.src) c.art.src = p.src;
      c.el.dataset.on = 'true';
      // the sentence at 40 px, smaller until it fits its box (a long sentence never runs out of the card)
      let size = 40;
      c.text.style.fontSize = size + 'px';
      while (c.text.scrollHeight > c.text.clientHeight + 1 && size > 22) { size -= 2; c.text.style.fontSize = size + 'px'; }
    }
    function openCard(i, animate) {
      // a free slot, not the one still shrinking back into its tile (card to card: both move at once)
      const c = cards.find((x) => x.idx === -1 && !x.closing) || cards.find((x) => x.idx === -1) || cards.find((x) => x.idx !== i);
      c.closing = false;
      c.el.style.zIndex = '2'; // the new card over the one shrinking away
      still(c.el); still(c.inner);
      fillCard(c, i);
      if (!animate) return;
      if (reducedMotion()) { fade(c.el, true); return; }
      flip(c.el, tiles[i].getBoundingClientRect(), CARD_MS, false);
      c.inner.animate([{ opacity: 0 }, { opacity: 0, offset: 0.15 }, { opacity: 1, offset: 0.7 }, { opacity: 1 }], { duration: CARD_MS, easing: 'ease-out' });
    }
    function closeCard(i, animate) {
      const c = cards.find((x) => x.idx === i);
      if (!c) return;
      c.idx = -1;
      still(c.el); still(c.inner);
      const hide = () => { c.closing = false; if (c.idx === -1) c.el.dataset.on = 'false'; };
      if (!animate) { hide(); return; }
      let a;
      c.closing = true;
      c.el.style.zIndex = '1';
      if (reducedMotion()) a = fade(c.el, false);
      else {
        const to = c.el.getBoundingClientRect(), t = tiles[i].getBoundingClientRect(), s = k();
        a = c.el.animate([{ transform: 'none' }, { transform: `translate(${(t.left - to.left) / s}px, ${(t.top - to.top) / s}px) scale(${t.width / to.width}, ${t.height / to.height})` }], { duration: CARD_MS, easing: ease, fill: 'forwards' });
        c.inner.animate([{ opacity: 1 }, { opacity: 0, offset: 0.5 }, { opacity: 0 }], { duration: CARD_MS, fill: 'forwards' });
      }
      a.onfinish = () => { if (!c.closing) return; hide(); if (c.idx === -1) { still(c.el); still(c.inner); } };
    }
    function setActive(i, animate) {
      if (i === active) return;
      const prev = active;
      active = i;
      if (prev >= 0) closeCard(prev, animate);
      if (i >= 0) openCard(i, animate);
      grid.dataset.behind = String(i >= 0);
      tiles.forEach((b, j) => { if (j === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
      // announced once per point, politely (never on every frame)
      if (i >= 0) { const p = cue.points[i]; live.textContent = fmt(u.card, { n: p.n ?? i + 1, name: p.name, text: p.text }); }
    }

    /* ---- the state from the film's time ---- */
    const limit = () => (done ? duration : reached);
    const litAt = (p) => done || p.t <= reached + SLACK;
    function paintTiles() {
      tiles.forEach((b, j) => {
        const p = cue.points[j], lit = litAt(p);
        if (b.dataset.lit === String(lit)) return;
        b.dataset.lit = String(lit);
        if (lit) b.removeAttribute('aria-disabled'); else b.setAttribute('aria-disabled', 'true');
        b.setAttribute('aria-label', fmt(lit ? u.tile : u.tileLater, { n: p.n ?? j + 1, total: cue.points.length, name: p.name }));
      });
    }
    function sync() {
      const t = Math.min(vid.currentTime || 0, duration || Infinity);
      const playing = !vid.paused && !vid.ended;
      if (playing && !vid.seeking) reached = Math.max(reached, t);
      // animate only along the film as it plays; a seek or a jump sets the new state at once
      const along = playing && !vid.seeking && lastT >= 0 && t >= lastT && t - lastT < 1.5;
      lastT = t;
      let m = 'big';
      for (const x of cue.modes) if (x.t <= t + 1e-3) m = x.mode;
      setMode(m, along);
      setActive(m === 'corner' ? cue.points.findIndex((p) => p.t <= t && t < p.end) : -1, along);
      paintTiles();
      // time, track, slider
      timeText.textContent = `${mmss(t)} / ${mmss(duration)}`;
      fill.style.width = (duration ? (100 * t) / duration : 0) + '%';
      seek.setAttribute('aria-valuenow', String(Math.round(t)));
      seek.setAttribute('aria-valuetext', fmt(u.seekText, { t: mmss(t), d: mmss(duration) }));
      // the caption line from the VTT (CC on)
      const c = vtt.findIndex((x) => t >= x.start && t < x.end);
      if (c !== lastCap) { lastCap = c; capText.textContent = c >= 0 ? vtt[c].text : ''; }
      caption.hidden = c < 0 || ccBtn.getAttribute('aria-pressed') !== 'true';
      // the speaker pill and the transcript line: the item being said (between two lines, the last one said)
      let it = -1;
      cue.items.forEach((x, j) => { if (x.t <= t + 1e-3) it = j; });
      const now = cue.items.findIndex((x) => t >= x.t && t < x.end);
      if (it !== lastItem) {
        lastItem = it;
        const x = cue.items[it];
        who.hidden = !x;
        if (x) who.textContent = cue.speakers?.[x.voice] || x.speaker || '';
      }
      [...trList.children].forEach((p, j) => {
        const on = j === now;
        if ((p.getAttribute('aria-current') === 'true') === on) return;
        if (on) { p.setAttribute('aria-current', 'true'); if (!transcript.hidden) trList.scrollTop = Math.max(0, p.offsetTop - trList.offsetTop - 40); } else p.removeAttribute('aria-current');
      });
      if (playing || t > 0) root.dataset.phase = 'playing';
      // kit 0.3.5 (Noy, 13 Dec 2026: "the pause button does not stop the podcast"): the glyph was rebuilt on every
      // animation frame, so the icon under the pointer was gone before the click landed and the click never fired.
      // Swap it only when the state changes.
      if (playBtn.dataset.playing !== String(playing)) {
        playBtn.dataset.playing = String(playing);
        playBtn.setAttribute('aria-label', playing ? u.pause : u.play);
        playBtn.replaceChildren(glyph(playing ? 'g-pause' : 'watch', { size: 24 }));
      }
      // the end: Next opens (the end card is the film's last seconds)
      if (!done && duration && (vid.ended || (playing && t >= duration - AT_END))) {
        done = true;
        ctx.complete();
        ctx.unlockNext({ focus: true });
        paintTiles();
      }
    }
    const loop = () => { sync(); raf = !vid.paused && !vid.ended ? requestAnimationFrame(loop) : 0; };
    vid.addEventListener('play', () => { if (!raf) raf = requestAnimationFrame(loop); sync(); });
    ['pause', 'seeked', 'ratechange', 'timeupdate', 'ended', 'loadeddata'].forEach((e) => vid.addEventListener(e, sync));
    vid.addEventListener('loadedmetadata', () => { if (!media.duration && Number.isFinite(vid.duration)) duration = vid.duration; applyRate(); sync(); });
    // no moving ahead of what was heard (until heard once); backwards is always free
    vid.addEventListener('seeking', () => { if (vid.currentTime > limit() + SLACK) vid.currentTime = limit(); });
    function seekTo(t) {
      const max = limit();
      if (t > max + SLACK) limitNote.textContent = u.seekAhead;
      vid.currentTime = Math.max(0, Math.min(t, max));
      sync();
    }

    /* ---- controls ---- */
    const playPause = () => { if (vid.paused || vid.ended) { if (vid.ended) vid.currentTime = 0; vid.play().catch(() => {}); } else vid.pause(); };
    playBtn.addEventListener('click', playPause);
    bigPlay.addEventListener('click', () => { playPause(); playBtn.focus(); });
    seek.addEventListener('keydown', (e) => {
      const t = vid.currentTime || 0;
      const to = { ArrowRight: t + SEEK_STEP, ArrowUp: t + SEEK_STEP, ArrowLeft: t - SEEK_STEP, ArrowDown: t - SEEK_STEP, PageUp: t + SEEK_PAGE, PageDown: t - SEEK_PAGE, Home: 0, End: duration }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      seekTo(to);
    });
    const fromPointer = (e) => { const r = seek.getBoundingClientRect(); seekTo(((e.clientX - r.left) / r.width) * duration); };
    seek.addEventListener('pointerdown', (e) => { seek.setPointerCapture(e.pointerId); fromPointer(e); });
    seek.addEventListener('pointermove', (e) => { if (seek.hasPointerCapture(e.pointerId)) fromPointer(e); });
    function applyRate() {
      vid.defaultPlaybackRate = rate; vid.playbackRate = rate;
      speedBtn.textContent = fmt(u.speedChip, { x: rate });
      speedBtn.setAttribute('aria-label', fmt(u.speed, { x: rate }));
    }
    // the speed chip steps through the kit's speeds from the session's rate (src/speeds.js), as the podcast does
    speedBtn.addEventListener('click', () => { rate = SPEEDS[(Math.max(0, SPEEDS.indexOf(rate)) + 1) % SPEEDS.length]; keepRate(rate); applyRate(); });
    ccBtn.addEventListener('click', () => { ccBtn.setAttribute('aria-pressed', String(ccBtn.getAttribute('aria-pressed') !== 'true')); sync(); });
    trBtn.addEventListener('click', () => {
      const on = trBtn.getAttribute('aria-pressed') !== 'true';
      trBtn.setAttribute('aria-pressed', String(on));
      transcript.hidden = !on;
      root.dataset.tr = on ? 'open' : 'closed';
      const cur = trList.querySelector('[aria-current="true"]');
      if (on && cur) trList.scrollTop = Math.max(0, cur.offsetTop - trList.offsetTop - 40);
      sync();
    });
    applyRate();

    /* ---- the cue file and the captions ---- */
    const cueUrl = new URL(media.cues, document.baseURI);
    fetch(cueUrl, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).then((j) => {
      if (!j) return;
      cue = { modes: j.modes?.length ? j.modes : cue.modes, points: j.points || [], items: j.items || [], speakers: j.speakers || {} };
      if (!duration && j.duration) duration = j.duration;
      seek.setAttribute('aria-valuemax', String(duration));
      // the drawings' paths are relative to the cue file
      cue.points.forEach((p) => { p.src = p.icon ? new URL(p.icon, cueUrl).href : ''; });
      const n = cue.points.length, cols = n <= 4 ? Math.max(n, 1) : Math.min(5, Math.ceil(n / 2));
      grid.style.setProperty('--ps-cols', String(cols));
      grid.style.setProperty('--ps-rows', String(Math.max(1, Math.ceil(n / cols))));
      tiles = cue.points.map((p, j) => {
        const b = h('button', { class: 'w-ps-tile', type: 'button', dataset: { point: String(p.n ?? j + 1) } },
          h('span', { class: 'w-ps-chip', 'aria-hidden': 'true' }, String(p.n ?? j + 1)),
          h('span', { class: 'w-ps-name', 'aria-hidden': 'true' }, p.name),
          p.src ? h('img', { class: 'w-ps-art', src: p.src, alt: '' }) : null);
        // a lit tile plays from its point (never ahead of what was heard: an unlit tile does nothing)
        b.addEventListener('click', () => { if (!litAt(p)) return; seekTo(p.t + 0.01); if (vid.paused) vid.play().catch(() => {}); });
        return b;
      });
      grid.replaceChildren(...tiles);
      arrowNav(grid, { selector: '.w-ps-tile', cols });
      trList.replaceChildren(...cue.items.map((x) => h('p', { class: 'w-ps-tline' }, h('b', {}, (x.speaker || cue.speakers?.[x.voice] || '') + ': '), x.text)));
      active = -1; lastItem = -1; mode = mode || 'big';
      paintTiles();
      sync();
    }).catch(() => {});
    const capSrc = media.captions?.[0]?.src;
    if (capSrc) fetch(capSrc).then((r) => (r.ok ? r.text() : '')).then((txt) => { vtt = parseVTT(txt).map((c) => ({ ...c, text: untag(c.text) })); lastCap = -2; sync(); }).catch(() => {});

    setMode('big', false);
    seek.setAttribute('aria-valuemax', String(duration));
    sync();
    if (ctx.revisit) ctx.unlockNext({ focus: false });
    return {
      unmount() {
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
        delete zones.instruction.dataset.lead;
        vid.pause(); vid.removeAttribute('src'); vid.load();
      },
    };
  },
};
