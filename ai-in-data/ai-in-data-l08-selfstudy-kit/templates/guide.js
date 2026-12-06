// AI in Data, Lessons 6 and 8 (version B for Talia): the template that carries Talia's Mission Guide on the kit.
// Her condition: the text, the questions, the answers, the order and the numbers stay exactly as they are. So this
// template only lays her blocks out; every word on screen comes from the content (content/*.json, written by
// planning/build-content.py from her page). This file holds no learner text. The same file serves both lessons.
//
// The look (Dor, 3 Dec 2026: "lean on Noy's UI; stay true to the source in the text"): the kit's own design, not her
// page's. No panel: her text sits on the open stage, large, as on the kit's own screens. A Learn or Close page is a
// key idea on the kit's dark ground (screen.tone "dark"); a page the learner works on is on the light dots ground.
//
//   gPage   a page of her guide: her part name as the heading ("Try"), its minutes beside it, then her blocks in her
//           order. A presentation screen: nothing locks Next, as on her page.
//           blocks: p (her paragraph; kind "stuck": her "Stuck?" line, kind "note": her "Real run excerpt." line, both
//           as a boxed note at their place), list, reveal (her Reveal part: closed until the learner opens it, her
//           summary is the button), cards (her Learn cards: her gold title, then her line), turn (one turn of a real
//           run: her label, then the words), svg (her own diagram, her markup unchanged), files (one button per
//           student file named in bold: a download; her game's button opens the live game page inside the lesson,
//           laid over the stage, with Close to come back), foot (her footer line).
//   video   the kit's film player, opened for free seeking (below)
import { h, resolveLink } from '../src/util.js?v=3191f3fc';
import { icon } from '../src/icons.js?v=3191f3fc';
import { layout } from '../src/templates/stage.js?v=3191f3fc';
import { video as kitVideo } from '../src/templates/video.js?v=3191f3fc';

// Her films are optional, and the learner may move anywhere in them, forward too (Dor, 3 Dec 2026). The kit's player
// lets a learner seek forward only in a film already watched, and has no switch for it, so this lesson opens its
// films the way the kit opens a watched one. The name is the kit's ("video"): the engine takes a lesson's template
// over the kit's of the same name.
export const video = { ...kitVideo, mount: (ctx) => kitVideo.mount(Object.create(ctx, { revisit: { value: true } })) };

const runs = (r) => (typeof r === 'string' ? [r] : r.map((x) => (x.b ? h('b', {}, x.t) : x.i ? h('span', { class: 'g-her' }, x.t) : x.t)));

/* ---------- her blocks ---------- */
// her Reveal part: the kit's filled button with her summary; open, her answer stands under it on the key bar
function revealBlock(b, ctx, key) {
  const bodyEl = h('div', { class: 'g-reveal-body', hidden: true }, b.blocks.map((x, i) => block(x, ctx, key + 'r' + i)));
  const btn = h('button', { class: 'w-btn g-reveal-btn', type: 'button', 'aria-expanded': 'false', dataset: { action: 'reveal' } },
    icon('eye', { size: 20 }), h('span', {}, b.summary));
  const set = (open) => { bodyEl.hidden = !open; btn.setAttribute('aria-expanded', String(open)); };
  btn.onclick = () => { const open = bodyEl.hidden; set(open); ctx.flags.set(key, open ? 1 : 0); };
  if (ctx.flags.get(key)) set(true);
  return h('div', { class: 'g-reveal' }, btn, bodyEl);
}

// Her game, inside the lesson (Dor, 3 Dec 2026): the button with her file name lays the live game page over the stage
// below the bar (the game scrolls inside its own frame), under a row with her file name and the kit's Close. Close, or
// Escape on that row, takes it away and puts the focus back on the button. While it is open the page and the
// Previous / Next row are inert; the bar, the menu and the coach stay in reach.
let closeGame = null;
function gameButton(f, href, ctx) {
  const btn = h('button', { class: 'w-btn g-file', type: 'button', 'aria-haspopup': 'dialog', dataset: { action: 'game' } }, icon('play', { size: 20 }), h('span', {}, f.name));
  btn.onclick = () => {
    if (closeGame) return;
    const under = [ctx.zones.main, ctx.zones.footer];
    const close = h('button', { class: 'w-btn w-btn-ghost g-game-close', type: 'button', dataset: { action: 'game-close' } }, ctx.ui.buttons.close);
    const layer = h('section', { class: 'g-game', role: 'dialog', 'aria-label': f.name },
      h('header', { class: 'g-game-head' }, h('p', { class: 'g-game-name' }, f.name), close),
      h('iframe', { class: 'g-game-frame', src: href, title: f.name, referrerpolicy: 'no-referrer' }));
    closeGame = (focus = true) => {
      layer.remove();
      under.forEach((el) => { el.inert = false; el.style.visibility = ''; });
      closeGame = null;
      if (focus) btn.focus({ preventScroll: true });
    };
    close.onclick = () => closeGame();
    layer.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); closeGame(); } });
    // (and not drawn: the layer covers them)
    under.forEach((el) => { el.inert = true; el.style.visibility = 'hidden'; });
    btn.closest('.w-stage').append(layer);
    close.focus({ preventScroll: true });
  };
  return btn;
}

function filesBlock(b, ctx) {
  return h('div', { class: 'g-files' }, b.items.map((f) => {
    const href = resolveLink(ctx.content, f.href);
    return f.game ? gameButton(f, href, ctx)
      : h('a', { class: 'w-btn g-file', href, download: f.name, dataset: { action: 'file' } }, icon('file-text', { size: 20 }), h('span', {}, f.name));
  }));
}


// one turn of a real run: her label ("You", "AI, excerpt", "Diagnosis"), then the words as she quotes them
const TURN_ICON = { you: 'speech', ai: 'spark', note: 'search' };
const turnBlock = (b) => h('figure', { class: 'g-turn', dataset: { kind: b.kind } },
  h('figcaption', {}, icon(TURN_ICON[b.kind], { size: 18 }), h('span', {}, b.label)), h('p', {}, runs(b.text)));

// her Learn cards: her title, then her line
const cardsBlock = (b) => h('div', { class: 'g-cards', dataset: { n: String(b.items.length) } },
  b.items.map((c) => h('div', { class: 'g-card' }, h('b', { class: 'g-card-title' }, c.title), h('span', {}, runs(c.text)))));

// her own diagram: her markup, unchanged, on a white card (as on her page)
function svgBlock(b) {
  const box = h('div', { class: 'g-svg' });
  box.innerHTML = b.markup;
  return box;
}

function block(b, ctx, key) {
  if (b.type === 'p' && b.kind) return h('p', { class: 'g-note', dataset: { kind: b.kind } }, icon(b.kind === 'stuck' ? 'help-circle' : 'document', { size: 20 }), h('span', {}, runs(b.text)));
  if (b.type === 'p') return h('p', { class: 'g-p' }, runs(b.text));
  if (b.type === 'foot') return h('p', { class: 'g-foot' }, b.text);
  if (b.type === 'list') return h(b.ordered ? 'ol' : 'ul', { class: 'g-list' }, b.items.map((i) => h('li', {}, h('span', {}, runs(i)))));
  if (b.type === 'reveal') return revealBlock(b, ctx, key);
  if (b.type === 'files') return filesBlock(b, ctx);
  if (b.type === 'turn') return turnBlock(b);
  if (b.type === 'cards') return cardsBlock(b);
  if (b.type === 'svg') return svgBlock(b);
  return null;
}
// (data-k: the block's place in her guide, for tests/fit-report.mjs)
const blocks = (list, ctx, prefix) => (list || []).map((b, i) => { const el = block(b, ctx, prefix + i); if (el && b.k) el.dataset.k = b.k; return el; });

// the head: her part name as the heading, its minutes ("8 min", "optional") as the kit's chip beside it
function head(ctx) {
  const { screen } = ctx;
  return h('header', { class: 'g-head' }, ctx.zones.instruction, screen.chip ? h('span', { class: 'g-chip' }, screen.chip) : null);
}

function lastScreen(ctx) {
  if (!ctx.screen.last) return () => {};
  ctx.zones.nextBtn.hidden = true;
  return () => { ctx.zones.nextBtn.hidden = false; };
}

/* ---------- the whole lesson in full screen (Dor, 3 Dec 2026) ---------- */
// One button on every screen, beside Previous: the lesson fills the screen, and the same button (or Escape) brings
// it back. Asked for the Rise embed, where the stage is small. The kit has no such button (its own is the film
// player's), so this lesson adds it to the stage once, when the lesson starts; its two labels are the kit's own
// strings (ui.video.fullscreen, ui.video.exitFullscreen). Where the page may not go full screen (an embed
// without allowfullscreen), the button opens the lesson in its own tab instead.
function fullScreenButton(tries = 0) {
  const lesson = window.__l4, stage = document.querySelector('.w-stage');
  if (!lesson?.content || !stage) { if (tries < 600) requestAnimationFrame(() => fullScreenButton(tries + 1)); return; }
  if (lesson.thumb || stage.querySelector('.g-fs')) return; // (a thumbnail on review.html: no button)
  const ui = lesson.content.ui;
  const root = document.documentElement;
  if (!document.fullscreenEnabled) {
    stage.append(h('a', { class: 'g-fs', href: window.location.href, target: '_blank', rel: 'noopener', 'aria-label': `${ui.video.fullscreen} (${ui.newTabNote})`, title: ui.video.fullscreen, dataset: { action: 'fullscreen' } },
      icon('maximize', { size: 22 })));
    return;
  }
  const btn = h('button', { class: 'g-fs', type: 'button', dataset: { action: 'fullscreen' } });
  const paint = () => {
    const on = document.fullscreenElement === root;
    btn.replaceChildren(icon(on ? 'minimize' : 'maximize', { size: 22 }));
    btn.setAttribute('aria-label', on ? ui.video.exitFullscreen : ui.video.fullscreen);
    btn.title = on ? ui.video.exitFullscreen : ui.video.fullscreen;
    btn.setAttribute('aria-pressed', String(on));
  };
  btn.onclick = () => { (document.fullscreenElement ? document.exitFullscreen() : root.requestFullscreen()).catch(() => {}); };
  document.addEventListener('fullscreenchange', paint);
  paint();
  stage.append(btn);
}
if (typeof document !== 'undefined') fullScreenButton();

/* ---------- gPage ---------- */
export const gPage = {
  scene: () => 'focus',
  mount(ctx) {
    const { screen } = ctx;
    const bodyEl = h('div', { class: 'g-body' }, blocks(screen.blocks, ctx, 'b'));
    layout(ctx, 'g-page', h('section', { class: 'g-page g-tone', dataset: { tone: screen.tone || 'light' } }, head(ctx), bodyEl));
    const undo = lastScreen(ctx);
    return { unmount() { closeGame?.(false); undo(); } };
  },
};
