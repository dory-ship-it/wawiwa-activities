// gameStage: an engine game (Godot web export, made with the wawiwa-games skill) on one screen (EAI M2 L5 C3, "The
// Break-even Run", Noy, 7 Dec 2026: game B approved; 8 Dec 2026: built on Dor's runner, only the content swapped). The game sits in the main zone at 16:9 with a
// poster and a Play button first, so the 10 MB engine loads only when the learner chooses to play (and never in a
// review thumbnail). The game's own intro card carries the learning goal and the game goal; nothing is scored. When a
// run reaches the end the game posts { type: 'wawiwa-game', event: 'end', filled } to this page: the screen completes and
// Next unlocks. Kit note: needs frame-src 'self' in index.html (asked of the kit session, 7 Dec 2026).
// Content: label, instruction, hint, game { src, title, poster, files [] (every file of the export, for the SCORM
// package) }, play (button text), store, feedback { done, started }, unlockOnPlay (student-agent review, 10 Dec 2026,
// Noy approved: the game is not scored, so Next opens when the learner presses Play; the end message still says so).
import { h } from '../src/util.js?v=0d37469f';
import { glyph, icon } from '../src/icons.js?v=0d37469f';
import { frame as frameOf } from '../src/templates/stage.js?v=0d37469f';

export const gameStage = {
  scene: () => 'focus',
  mount(ctx) {
    const { screen, zones } = ctx;
    const G = screen.game;
    const thumb = window.self !== window.top && new URLSearchParams(location.search).has('review');
    const box = h('div', { class: 'm-gs-game' });
    const poster = h('img', { class: 'm-gs-poster', src: G.poster, alt: '' });
    const play = h('button', { class: 'w-btn w-btn-primary m-gs-play', type: 'button' }, icon('play', { size: 22 }), h('span', {}, screen.play));
    const cover = h('div', { class: 'm-gs-cover' }, poster, thumb ? null : play);
    box.append(cover);
    // (Noy, 21 Dec 2026: "the game takes time to load"): the engine files start downloading on arrival, so Play opens from the cache
    if (!thumb && G.prefetch) G.prefetch.forEach((u) => { const l = document.createElement('link'); l.rel = 'prefetch'; l.href = new URL(u, new URL(G.src, location.href)).href; document.head.append(l); });
    let frame = null;
    play.addEventListener('click', () => {
      frame = h('iframe', { class: 'm-gs-frame', src: G.src, title: G.title, allow: 'fullscreen; autoplay' });
      box.append(frame);
      cover.remove();
      // 14 Dec 2026 (Noy: "make the game larger still"): once it plays, the heading steps aside and the game takes the region
      zones.main.dataset.playing = 'true';
      frame.addEventListener('load', () => {
        try {
          frame.focus();
          // the game keeps the keyboard: Escape hands it back to the lesson (same origin, so the frame's window is ours)
          frame.contentWindow.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); frame.blur(); (document.querySelector('.w-next:not([data-locked="true"])') || document.querySelector('.w-next'))?.focus(); } }, true);
        } catch { /* cross-origin: the click inside focuses it */ }
      });
      if (screen.unlockOnPlay && !ended) {
        ctx.store.set(screen.store + 'Played', '1');
        ctx.complete();
        ctx.unlockNext({ focus: false });
      }
    });
    let ended = false;
    const done = (focus) => { ctx.unlockNext({ focus }); };
    const onMsg = (e) => {
      if (!frame || e.source !== frame.contentWindow) return;
      const d = e.data || {};
      if (d.type !== 'wawiwa-game' || d.event !== 'end' || ended) return;
      ended = true;
      ctx.store.set(screen.store, String(d.filled ?? ''));
      ctx.complete();
      done(false);
    };
    window.addEventListener('message', onMsg);
    // EAI M3 L1 (13 Dec 2026): copied from EAI M2 L5, drawn through the kit frame. 14 Dec 2026 (Noy): the heading on top
    // in the frame's own head, the game as large as the region allows, no feedback line (Next itself says it is open)
    frameOf(ctx, 'gameStage', { kind: 'stage', head: { context: screen.context || null, action: screen.lead || null }, body: h('div', { class: 'm-gs-wrap' }, box) });
    zones.setHintVisible(false);
    if (ctx.store.get(screen.store) != null && ctx.store.get(screen.store) !== '') { ended = true; done(false); }
    else if (screen.unlockOnPlay && ctx.store.get(screen.store + 'Played')) { ctx.unlockNext({ focus: false }); }
    return { unmount() { window.removeEventListener('message', onMsg); delete zones.main.dataset.playing; if (frame) frame.src = 'about:blank'; } };
  },
  words(screen) { return [['cover', [screen.context, screen.lead, screen.play]]]; },
};
