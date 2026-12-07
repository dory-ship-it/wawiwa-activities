// AI in Data, Lessons 10, 12 and 14 (version B for Talia): the template that carries Talia's Mission Guide on the kit, in
// her v4 forms (Lessons 10 and 12 one form, Lesson 14 another; one file for all three). Built like Lessons 6 and 8 (their template, extended for her CHECK questions, her AI prompts and her
// PAUSE questions). Her condition: the text, the questions, the answers, the order and the numbers stay exactly as they
// are. So this template only lays her blocks out; every word on screen comes from the content (content/*.json, written
// by planning/build-content.py from her page). This file holds no learner text. The same file serves both lessons.
//
// The look (Dor, 3 Dec 2026: "lean on Noy's UI; stay true to the source in the text"): the kit's own design, not her
// page's. A Learn or Close page is a key idea on the kit's dark ground; a page the learner works on is on the light
// dots ground.
//
//   gPage   a page of her guide: her part name as the heading ("Try"), then her blocks in her order. A presentation
//           screen: nothing locks Next, as on her page.
//           blocks: p (her paragraph; kind "stuck": her "Stuck?" line, kind "note": her "Optional video: coming
//           soon." line, both as a boxed note at their place; kind "meta": her small note line on a replay), card
//           (her card with a tag and a line, "TRY", "BUILD PLATFORM", no question), list, prompt (her AI prompt: closed, as on her page;
//           her summary is the button, and her prompt opens over the stage with the kit's Copy and Close), reveal (her
//           PAUSE question: her tag and question, then her "Show the answer" button, her answer under it), cards (her
//           Learn cards), turn (her real-run excerpts: the prompt sent, the AI's answer, the fix; her lines kept),
//           files (one button per student file named in bold; her game opens inside the lesson), foot (her footer).
//   gQuiz   one CHECK question in the kit's question look: her tag, her question, her options. As on her page: the
//           learner may answer again; a wrong answer shows the right one; her feedback is her opening ("Yes. " or
//           "Not quite. Think again, or read: ") and her reason. The first answer is the one recorded.
//   video   the kit's film player, opened for free seeking (below)
import { h, resolveLink } from '../src/util.js?v=dd16b132';
import { icon } from '../src/icons.js?v=dd16b132';
import { layout, paintAnswer, arrowNav } from '../src/templates/stage.js?v=dd16b132';
import { checkButton } from '../src/templates/decision.js?v=dd16b132';
import { video as kitVideo } from '../src/templates/video.js?v=dd16b132';

// Her films are optional, and the learner may move anywhere in them, forward too (Dor, 3 Dec 2026). The kit's player
// lets a learner seek forward only in a film already watched, and has no switch for it, so this lesson opens its
// films the way the kit opens a watched one. The name is the kit's ("video"): the engine takes a lesson's template
// over the kit's of the same name.
export const video = { ...kitVideo, mount: (ctx) => kitVideo.mount(Object.create(ctx, { revisit: { value: true } })) };

const run = (x) => (x.b ? h('b', {}, x.t) : x.i ? h('span', { class: 'g-her' }, x.t) : x.t);
// (her link, Lesson 14: opens in a new tab, the lesson stays)
const runs = (r) => (typeof r === 'string' ? [r] : r.map((x) => (x.href ? h('a', { class: 'g-link', href: x.href, target: '_blank', rel: 'noopener' }, run(x)) : run(x))));

/* ---------- her blocks ---------- */
// her Reveal part: the kit's filled button with her summary; open, her answer stands under it on the key bar
function revealBlock(b, ctx, key) {
  const bodyEl = h('div', { class: 'g-reveal-body', hidden: true }, b.blocks.map((x, i) => block(x, ctx, key + 'r' + i)));
  const btn = h('button', { class: 'w-btn g-reveal-btn', type: 'button', 'aria-expanded': 'false', dataset: { action: 'reveal' } },
    icon('eye', { size: 20 }), h('span', {}, b.summary));
  const set = (open) => { bodyEl.hidden = !open; btn.setAttribute('aria-expanded', String(open)); };
  btn.onclick = () => { const open = bodyEl.hidden; set(open); ctx.flags.set(key, open ? 1 : 0); };
  if (ctx.flags.get(key)) set(true);
  const q = b.q ? h('p', { class: 'g-q' }, b.tag ? h('span', { class: 'g-tag' }, b.tag) : null, h('span', {}, runs(b.q))) : null;
  return h('div', { class: 'g-reveal' }, q, btn, bodyEl);
}

// A layer over the stage below the bar, under a row with its name and the kit's Close (Dor, 3 Dec 2026, for her game;
// here also for her AI prompts, which are long). Close, or Escape, takes it away and puts the focus back on the button
// that opened it. While it is open the page and the Previous / Next row are inert; the bar, the menu and the coach
// stay in reach.
let closeLayer = null;
function openLayer(btn, ctx, name, inner, extra = null) {
  if (closeLayer) return;
  const under = [ctx.zones.main, ctx.zones.footer];
  const close = h('button', { class: 'w-btn w-btn-ghost g-game-close', type: 'button', dataset: { action: 'layer-close' } }, ctx.ui.buttons.close);
  const layer = h('section', { class: 'g-game', role: 'dialog', 'aria-label': name },
    h('header', { class: 'g-game-head' }, h('p', { class: 'g-game-name' }, name), h('div', { class: 'g-game-tools' }, extra, close)), inner);
  closeLayer = (focus = true) => {
    layer.remove();
    under.forEach((el) => { el.inert = false; el.style.visibility = ''; });
    closeLayer = null;
    if (focus) btn.focus({ preventScroll: true });
  };
  close.onclick = () => closeLayer();
  layer.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); closeLayer(); } });
  // (and not drawn: the layer covers them)
  under.forEach((el) => { el.inert = true; el.style.visibility = 'hidden'; });
  btn.closest('.w-stage').append(layer);
  close.focus({ preventScroll: true });
}

// Her game, inside the lesson: the button with her file name lays the live game page over the stage.
function gameButton(f, href, ctx) {
  const btn = h('button', { class: 'w-btn g-file', type: 'button', 'aria-haspopup': 'dialog', dataset: { action: 'game' } }, icon('play', { size: 20 }), h('span', {}, f.name));
  btn.onclick = () => openLayer(btn, ctx, f.name, h('iframe', { class: 'g-game-frame', src: href, title: f.name, referrerpolicy: 'no-referrer' }));
  return btn;
}

// Her AI prompt: closed, as on her page (a details element); her summary ("Prompt P01 · ...") is the button, and her
// prompt opens over the stage, her lines as she wrote them, with the kit's Copy.
function promptBlock(b, ctx) {
  const btn = h('button', { class: 'w-btn g-file g-prompt-btn', type: 'button', 'aria-haspopup': 'dialog', dataset: { action: 'prompt' } }, icon('speech', { size: 20 }), h('span', {}, b.label));
  btn.onclick = () => {
    const pre = h('pre', { class: 'g-prompt-text', tabindex: '0' }, b.text);
    const G = ctx.content.guide;
    const word = b.copy || ctx.ui.buttons.copy; // (her own button word, Lesson 14; else the kit's)
    const label = h('span', {}, word);
    const copy = h('button', { class: 'w-btn w-btn-ghost g-game-close g-copy', type: 'button', dataset: { action: 'copy' } }, icon('document', { size: 18 }), label);
    let timer = 0;
    copy.onclick = async () => {
      let ok = true;
      try { await navigator.clipboard.writeText(b.text); } catch (e) {
        ok = false;
        // (inside a frame the clipboard may be closed: select her text, so Ctrl+C takes it)
        const range = document.createRange();
        range.selectNodeContents(pre);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        try { document.execCommand('copy'); } catch (e2) { /* the selection stays */ }
      }
      // her messages (Lesson 14: "Copied", or "Select the text and copy" when the copy did not work); else the kit's
      label.textContent = b.copy ? (ok ? G.copied : G.copyFail) : ctx.ui.buttons.copied;
      clearTimeout(timer);
      timer = setTimeout(() => { label.textContent = word; }, b.copy ? 2000 : 1500);
    };
    openLayer(btn, ctx, b.label, h('div', { class: 'g-prompt-body' }, pre), copy);
  };
  return h('div', { class: 'g-files' }, btn);
}

function filesBlock(b, ctx) {
  return h('div', { class: 'g-files' }, b.items.map((f) => {
    const href = resolveLink(ctx.content, f.href);
    return f.game ? gameButton(f, href, ctx)
      : h('a', { class: 'w-btn g-file', href, download: f.name, dataset: { action: 'file' } }, icon('file-text', { size: 20 }), h('span', {}, f.name));
  }));
}


// her real-run excerpts (her div.pr, div.ai, div.fix): no label on her page, so none here; the kit's icon says which
// is the prompt sent, the AI's answer and the fix. Her lines as she wrote them.
const TURN_ICON = { you: 'speech', ai: 'spark', fix: 'wrench' };
const turnBlock = (b) => h('figure', { class: 'g-turn', dataset: { kind: b.kind } },
  h('span', { class: 'g-turn-mark', 'aria-hidden': 'true' }, icon(TURN_ICON[b.kind], { size: 18 })),
  h('div', { class: 'g-turn-body' }, b.label ? h('figcaption', {}, b.label) : null, h('p', {}, runs(b.text))));

// her card with a title and what it holds (Lesson 14: "Files for this lesson", "Troubleshooting Ladder")
const boxBlock = (b, ctx, key) => h('div', { class: 'g-box' }, b.title ? h('p', { class: 'g-box-title' }, b.title) : null, blocks(b.blocks, ctx, key + 'x'));

// her table (Lesson 14), as on her page: her header row, then her rows
const tableBlock = (b) => h('div', { class: 'g-table' }, h('table', {},
  h('thead', {}, h('tr', {}, b.head.map((x) => h('th', { scope: 'col' }, x)))),
  h('tbody', {}, b.rows.map((r) => h('tr', {}, r.map((x) => h('td', {}, x)))))));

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
  if (b.type === 'p' && b.kind === 'meta') return h('p', { class: 'g-meta' }, runs(b.text));
  if (b.type === 'card') return h('p', { class: 'g-note g-tagcard' }, h('span', {}, h('span', { class: 'g-tag' }, b.tag), runs(b.text)));
  if (b.type === 'p' && b.kind) return h('p', { class: 'g-note', dataset: { kind: b.kind } }, icon(b.kind === 'stuck' ? 'help-circle' : 'document', { size: 20 }), h('span', {}, runs(b.text)));
  if (b.type === 'p') return h('p', { class: 'g-p' }, runs(b.text));
  if (b.type === 'foot') return h('p', { class: 'g-foot' }, b.text);
  if (b.type === 'list') return h(b.ordered ? 'ol' : 'ul', { class: 'g-list' }, b.items.map((i) => h('li', {}, h('span', {}, runs(i)))));
  if (b.type === 'reveal') return revealBlock(b, ctx, key);
  if (b.type === 'files') return filesBlock(b, ctx);
  if (b.type === 'turn') return turnBlock(b);
  if (b.type === 'prompt') return promptBlock(b, ctx);
  if (b.type === 'box') return boxBlock(b, ctx, key);
  if (b.type === 'table') return tableBlock(b);
  if (b.type === 'pre') return h('pre', { class: 'g-case' }, b.text);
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

// the head of a question: her part name as the kit's pill, her tag ("CHECK") beside it
function quizHead(ctx) {
  const { screen } = ctx;
  if (!screen.eyebrow) return h('header', { class: 'g-head' }, ctx.zones.instruction); // (Lesson 14: her part name, "Check", is the heading)
  return h('header', { class: 'g-head' }, h('div', { class: 'g-eyebrow' }, h('span', { class: 'g-pill' }, h('span', {}, screen.eyebrow)), ctx.zones.instruction));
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
    return { unmount() { closeLayer?.(false); undo(); } };
  },
};

/* ---------- gQuiz: one CHECK question ---------- */
export const gQuiz = {
  scene: () => 'focus',
  mount(ctx) {
    const { screen, ui, zones } = ctx;
    const G = ctx.content.guide;
    const tid = screen.tracking[0].id;
    // her page: any option may be clicked, again and again; the feedback is that of the last one. The kit records
    // the first answer (ctx.answer once).
    const state = { pick: -1, shown: ctx.flags.get('a') ?? -1 };
    const own = 'fb' in screen.options[0];
    const qId = 'g-question';
    const group = h('div', { class: 'w-options w-ans-list w-ans-cols-1', role: 'group', 'aria-labelledby': qId, dataset: { interaction: '' } });
    const btns = screen.options.map((o) => h('button', { class: 'w-opt w-ans', type: 'button', 'aria-pressed': 'false', dataset: { id: o.id, action: 'option' } },
      h('span', { class: 'w-opt-mark w-ans-mark' }), o.letter ? h('b', { class: 'g-letter' }, o.letter) : null, h('span', { class: 'w-opt-label' }, o.label)));
    group.append(...btns);
    arrowNav(group);
    const check = checkButton(ui, ui.buttons.check, () => commit(), ui.checkWhy.one);
    const paint = () => {
      const shown = screen.options[state.shown];
      screen.options.forEach((o, i) => {
        // (Lessons 10, 12: a wrong answer shows the right one too, as her page does; Lesson 14: only the one picked)
        const st = !shown ? '' : i === state.shown ? (o.correct ? 'correct' : 'wrong') : (!own && !shown.correct && o.correct ? 'correct' : '');
        btns[i].setAttribute('aria-pressed', String(state.pick === i));
        paintAnswer(btns[i], state.pick === i ? '' : st, ui);
      });
      check.disabled = state.pick < 0;
      // her feedback: Lessons 10, 12 her opening and her reason; Lesson 14 the line she wrote for that option
      if (shown) zones.setFeedback({ state: shown.correct ? 'correct' : 'wrong', verdict: '', text: own ? shown.fb : (shown.correct ? G.quizYes : G.quizNo) + screen.why });
      else zones.setFeedback({ state: 'hint', text: '' });
    };
    btns.forEach((b, i) => { b.onclick = () => { state.pick = i; paint(); }; });
    function commit() {
      const o = screen.options[state.pick];
      if (!o) return;
      if (!ctx.flags.get('done')) { ctx.answer({ trackingId: tid, response: o.id, result: o.correct ? 'correct' : 'wrong' }); ctx.flags.set('done', 1); }
      state.shown = state.pick;
      ctx.flags.set('a', state.shown);
      state.pick = -1;
      paint();
      btns[state.shown].focus?.({ preventScroll: true });
    }
    layout(ctx, 'focus', h('section', { class: 'w-sheet w-sheet-focus g-quiz g-tone' }, quizHead(ctx), h('p', { class: 'g-question', id: qId }, screen.question), group, zones.band));
    zones.setTool(check);
    paint();
    const undo = lastScreen(ctx);
    return { unmount() { undo(); } };
  },
};
