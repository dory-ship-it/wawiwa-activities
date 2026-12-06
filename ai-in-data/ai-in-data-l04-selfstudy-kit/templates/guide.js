// AI in Data, Lesson 4 (version B for Talia): the templates that carry Talia's Mission Guide on the kit.
// Her condition: the text, the questions, the answers, the order and the numbers stay exactly as they are. So these
// templates only lay her blocks out; every word on screen comes from the content (content/l04.json, written by
// planning/build-content.py from her page). This file holds no learner text.
//
// The look (Dor, 3 Dec 2026: "lean on Noy's UI; stay true to the source in the text"): the kit's own design, not her
// page's. No panel: her text sits on the open stage, large, as on the kit's own screens. A Learn or Close page is a
// key idea on the kit's dark ground (screen.tone "dark"); a page the learner works on is on the light dots ground.
// Her rule is the kit's key line, her steps are numbered discs, her buttons are the kit's buttons.
//
//   gPage   a page of her guide: her part name as the kit's pill (with its minutes and her card counter), the heading,
//           then her blocks in her order. A presentation screen: nothing locks Next, as on her page.
//           blocks: p, rule, list, table, pre (a prompt or a verbatim reply, with her Copy button), reveal (her
//           "Compare with the expected answer": closed until the learner opens it), files (one button per student
//           file named in bold: a download; her game's button opens the live game page inside the lesson, laid
//           over the stage, with Close to come back), checks (her prediction list), counts (her counting
//           self-check, with her own messages from content.guide), cycle (her re-run diagram), foot (her footer line).
//           screen.side: blocks in a column beside the text (her counts box beside the steps that name it).
//           screen.aside: her collapsed help ("Stuck?", the cut list): a button in the head; it swaps the page's
//           blocks for hers, with Close to come back.
//   gQuiz   one question of her quizzes in the kit's question look (the kit's panel, answer cards with a radio disc,
//           Check, the kit's feedback card). Her rule is kept: a wrong option says her line and the learner picks
//           another; the right one shows "Correct." and her feedback. The first answer goes to the tracking bus.
//   gSort   her sorting board (Talia, 5 Dec 2026: the kit's card sort may stay only if every row gets feedback and
//           the learner sees how many of 6 match; it does neither, so her board is back, in the kit's look): her six
//           changes, a class menu on each, her button. Checked, every row says her "Yes. " or "Not quite. " and her
//           reason, and her line says how many of 6 match. As on her page, the learner may change a class and check
//           again. It records nothing, as on her page.
//   video   the kit's film player, opened for free seeking (below)
// Block "note" (Talia, 5 Dec 2026): where her text names the Capstone workbook, her line in place of a button.
import { h, fmt, resolveLink } from '../src/util.js?v=92dc916b';
import { icon } from '../src/icons.js?v=92dc916b';
import { layout, paintAnswer, arrowNav } from '../src/templates/stage.js?v=92dc916b';
import { checkButton } from '../src/templates/decision.js?v=92dc916b';
import { video as kitVideo } from '../src/templates/video.js?v=92dc916b';

// Her two films are optional, and the learner may move anywhere in them, forward too (Dor, 3 Dec 2026: four
// minutes is long; let them run ahead). The kit's player lets a learner seek forward only in a film already
// watched, and has no switch for it, so this lesson opens its films the way the kit opens a watched one. The
// name is the kit's ("video"): the engine takes a lesson's template over the kit's of the same name.
export const video = { ...kitVideo, mount: (ctx) => kitVideo.mount(Object.create(ctx, { revisit: { value: true } })) };

const runs = (r) => (typeof r === 'string' ? [r] : r.map((x) => (x.b ? h('b', {}, x.t) : x.i ? h('span', { class: 'g-her' }, x.t) : x.ladder ? h('span', { class: 'g-ladder' }, x.t) : x.t)));
// a result line in the kit's feedback look: a mark (never colour alone), then her line
const say = (el, state, text) => {
  el.dataset.state = state;
  el.replaceChildren(h('span', { class: 'g-fb-mark', 'aria-hidden': 'true' }, icon(state === 'ok' ? 'check' : 'x', { size: 16 })), h('span', {}, text));
  el.hidden = !text;
};

/* ---------- her blocks ---------- */
function preBlock(b, ctx) {
  const pre = h('pre', {}, b.text);
  let copy = null;
  if (b.copy) {
    const label = h('span', {}, b.copy);
    copy = h('button', { class: 'w-btn w-btn-ghost g-copy', type: 'button', dataset: { action: 'copy' } }, icon('document', { size: 18 }), label);
    let timer = 0;
    copy.onclick = async () => {
      try { await navigator.clipboard.writeText(b.text); } catch (e) {
        // (inside a frame the clipboard may be closed: select her text, so Ctrl+C takes it)
        const range = document.createRange();
        range.selectNodeContents(pre);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        try { document.execCommand('copy'); } catch (e2) { /* the selection stays */ }
      }
      label.textContent = ctx.content.guide.copied;
      clearTimeout(timer);
      timer = setTimeout(() => { label.textContent = b.copy; }, 1500);
    };
  }
  return h('figure', { class: 'g-pre', dataset: { kind: b.kind, cols: String(b.cols || 1) } },
    h('figcaption', {}, h('span', { class: 'g-pre-label' }, icon(b.kind === 'prompt' ? 'speech' : 'document', { size: 18 }), h('span', {}, b.label)), copy), pre);
}

// her "Compare with the expected answer": the kit's filled button; open, her answer stands under it on the key bar
function revealBlock(b, ctx, key) {
  const bodyEl = h('div', { class: 'g-reveal-body', hidden: true }, b.blocks.map((x, i) => block(x, ctx, key + 'r' + i)));
  const btn = h('button', { class: 'w-btn g-reveal-btn', type: 'button', 'aria-expanded': 'false', dataset: { action: 'reveal' } },
    icon('eye', { size: 20 }), h('span', {}, b.summary));
  const set = (open) => { bodyEl.hidden = !open; btn.setAttribute('aria-expanded', String(open)); };
  btn.onclick = () => { const open = bodyEl.hidden; set(open); ctx.flags.set(key, open ? 1 : 0); };
  if (ctx.flags.get(key)) set(true);
  return h('div', { class: 'g-reveal' }, h('p', { class: 'g-q' }, runs(b.q)), btn, bodyEl);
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

// Talia's line where a file has no button (the Capstone workbook: the learner keeps the one started in Lesson 2)
const noteBlock = (b) => h('p', { class: 'g-note' }, h('span', { class: 'g-note-mark', 'aria-hidden': 'true' }, icon('info', { size: 20 })),
  h('span', {}, b.lines.join(' ')));

function checksBlock(b, ctx, key) {
  const saved = ctx.flags.get(key) || [];
  return h('div', { class: 'g-checks' }, b.items.map((t, i) => {
    const box = h('input', { type: 'checkbox' });
    box.checked = !!saved[i];
    box.onchange = () => { const now = [...(ctx.flags.get(key) || [])]; now[i] = box.checked ? 1 : 0; ctx.flags.set(key, now); };
    return h('label', { class: 'g-check' }, box, h('i', { class: 'g-box', 'aria-hidden': 'true' }, icon('check', { size: 18 })), h('span', {}, t));
  }));
}

function countsBlock(b, ctx, key) {
  const G = ctx.content.guide;
  const saved = ctx.flags.get(key) || {};
  const fb = h('p', { class: 'g-fb', 'aria-live': 'polite', hidden: true });
  const inputs = [];
  const rows = b.rows.map((r, i) => {
    const input = h('input', { type: 'number', inputmode: 'numeric', id: 'g-count-' + i });
    if (r.value !== undefined) { input.value = r.value; input.disabled = true; } else {
      input.value = saved[i] ?? '';
      input.oninput = () => { const now = { ...(ctx.flags.get(key) || {}) }; now[i] = input.value; ctx.flags.set(key, now); };
      inputs.push([input, r]);
    }
    return h('div', { class: 'g-count' }, h('label', { for: 'g-count-' + i }, r.label), input);
  });
  const check = () => {
    let ok = 0;
    inputs.forEach(([input, r]) => { const good = input.value !== '' && Number(input.value) === Number(r.answer); input.dataset.state = good ? 'ok' : 'no'; if (good) ok++; });
    say(fb, ok === inputs.length ? 'ok' : 'no', ok === inputs.length ? G.countsAll : fmt(G.countsSome, { ok, tot: inputs.length }));
  };
  const btn = h('button', { class: 'w-btn w-btn-primary g-counts-btn', type: 'button', dataset: { action: 'counts' }, onclick: () => { ctx.flags.set(key + 'c', 1); check(); } }, b.button);
  if (ctx.flags.get(key + 'c')) check();
  return h('div', { class: 'g-counts' }, rows, btn, fb);
}

const cycleBlock = (b) => h('figure', { class: 'g-cycle', role: 'img', 'aria-label': b.alt },
  h('ol', { 'aria-hidden': 'true' }, b.steps.map((s) => h('li', {}, h('span', {}, s)))),
  h('div', { class: 'g-cycle-back', 'aria-hidden': 'true' }, h('span', {}, b.back)));

function block(b, ctx, key) {
  if (b.type === 'p') return h('p', { class: b.kind === 'lead' ? 'g-p g-lead' : 'g-p' }, runs(b.text));
  if (b.type === 'rule') return h('p', { class: 'g-rule' }, runs(b.text));
  if (b.type === 'foot') return h('p', { class: 'g-foot' }, b.text);
  if (b.type === 'list') return h(b.ordered ? 'ol' : 'ul', { class: b.steps ? 'g-list g-steps' : 'g-list' }, b.items.map((i) => h('li', {}, h('span', {}, runs(i)))));
  if (b.type === 'table') return h('table', { class: 'g-table' }, h('thead', {}, h('tr', {}, b.head.map((c) => h('th', { scope: 'col' }, c)))),
    h('tbody', {}, b.rows.map((r) => h('tr', {}, r.map((c) => h('td', {}, c))))));
  if (b.type === 'pre') return preBlock(b, ctx);
  if (b.type === 'reveal') return revealBlock(b, ctx, key);
  if (b.type === 'files') return filesBlock(b, ctx);
  if (b.type === 'checks') return checksBlock(b, ctx, key);
  if (b.type === 'counts') return countsBlock(b, ctx, key);
  if (b.type === 'cycle') return cycleBlock(b);
  if (b.type === 'note') return noteBlock(b);
  return null;
}
// (data-k: the block's place in her guide, for tests/fit-report.mjs)
const blocks = (list, ctx, prefix) => (list || []).map((b, i) => { const el = block(b, ctx, prefix + i); if (el && b.k) el.dataset.k = b.k; return el; });

// the head: her part name as the kit's pill, with its minutes (and her card counter, or the question's number), then
// the heading. A quiz question: her quiz's name stays the screen's heading (h1), set small beside the pill.
function head(ctx, extra = null, quiz = false) {
  const { screen } = ctx;
  const pill = screen.eyebrow ? h('span', { class: 'g-pill' }, screen.partIcon ? icon(screen.partIcon, { size: 20 }) : null, h('span', {}, screen.eyebrow)) : null;
  const meta = [pill, quiz ? ctx.zones.instruction : null, screen.chip ? h('span', { class: 'g-chip' }, screen.chip) : null,
    screen.counter ? h('span', { class: 'g-counter' }, screen.counter) : null,
    screen.round ? h('span', { class: 'g-counter' }, fmt(ctx.ui.progress.question, { i: screen.round[0], n: screen.round[1] })) : null].filter(Boolean);
  return h('header', { class: 'g-head' }, h('div', { class: 'g-headtext' }, meta.length ? h('div', { class: 'g-eyebrow' }, meta) : null, quiz ? null : ctx.zones.instruction), extra);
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
    const { screen, ui } = ctx;
    const main = h('div', { class: 'g-main' }, blocks(screen.blocks, ctx, 'b'));
    const side = screen.side ? h('div', { class: 'g-side' }, blocks(screen.side, ctx, 's')) : null;
    const bodyEl = h('div', { class: side ? 'g-body g-cols' : 'g-body' }, main, side);
    let asideBtn = null, asideEl = null;
    if (screen.aside) {
      const title = h('h2', { class: 'g-aside-title', tabindex: '-1' }, screen.aside.summary);
      const close = h('button', { class: 'w-btn w-btn-ghost g-aside-close', type: 'button', dataset: { action: 'aside-close' } }, ui.buttons.close);
      asideEl = h('div', { class: 'g-aside', hidden: true }, title, blocks(screen.aside.blocks, ctx, 'a'), close);
      asideBtn = h('button', { class: 'w-btn w-btn-ghost g-aside-btn', type: 'button', 'aria-expanded': 'false', dataset: { action: 'aside' } },
        icon('help-circle', { size: 20 }), h('span', {}, screen.aside.summary));
      const set = (open, focus) => {
        bodyEl.hidden = open; asideEl.hidden = !open; asideBtn.hidden = open;
        asideBtn.setAttribute('aria-expanded', String(open));
        if (focus) (open ? title : asideBtn).focus({ preventScroll: true });
      };
      asideBtn.onclick = () => set(true, true);
      close.onclick = () => set(false, true);
    }
    layout(ctx, 'g-page', h('section', { class: 'g-page g-tone', dataset: { tone: screen.tone || 'light', wide: String(!!side) } }, head(ctx, asideBtn), bodyEl, asideEl));
    const undo = lastScreen(ctx);
    return { unmount() { closeGame?.(false); undo(); } };
  },
};

/* ---------- gSort ---------- */
export const gSort = {
  scene: () => 'focus',
  mount(ctx) {
    const { screen } = ctx;
    const G = ctx.content.guide, w = screen.sort;
    const saved = ctx.flags.get('v') || [];
    const rows = w.rows.map((r, i) => {
      const textId = 'g-sort-' + i;
      const select = h('select', { class: 'g-sort-select', 'aria-labelledby': textId, dataset: { action: 'sort-class' } },
        h('option', { value: '' }, G.sortChoose), w.classes.map((c) => h('option', { value: c }, c)));
      select.value = saved[i] || '';
      select.onchange = () => { const now = [...(ctx.flags.get('v') || [])]; now[i] = select.value; ctx.flags.set('v', now); };
      const fb = h('p', { class: 'g-fb g-sort-fb', hidden: true });
      return { r, select, fb, el: h('li', { class: 'g-sort-row' }, h('span', { class: 'g-sort-text', id: textId }, r.text), select, fb) };
    });
    const total = h('p', { class: 'g-fb g-sort-total', 'aria-live': 'polite', hidden: true });
    const check = () => {
      let ok = 0;
      rows.forEach(({ r, select, fb }) => { const good = select.value === r.class; say(fb, good ? 'ok' : 'no', (good ? G.sortYes : G.sortNo) + r.why); if (good) ok++; });
      say(total, ok === rows.length ? 'ok' : 'no', fmt(G.sortDone, { ok }));
    };
    const btn = h('button', { class: 'w-btn w-btn-primary g-sort-btn', type: 'button', dataset: { action: 'sort-check' }, onclick: () => { ctx.flags.set('c', 1); check(); } }, w.button);
    if (ctx.flags.get('c')) check();
    const board = h('div', { class: 'g-sort', dataset: { k: w.k || '' } }, h('ol', { class: 'g-sort-rows' }, rows.map((x) => x.el)), h('div', { class: 'g-sort-foot' }, btn, total));
    layout(ctx, 'g-page', h('section', { class: 'g-page g-tone', dataset: { tone: screen.tone || 'light', wide: 'false' } }, head(ctx), h('div', { class: 'g-body' }, board)));
    const undo = lastScreen(ctx);
    return { unmount() { undo(); } };
  },
};

/* ---------- gQuiz ---------- */
// The kit's question look: its panel on the dots ground, its answer cards (a radio disc; her letter stays in front
// of her option), its Check (locked until an option is picked), its feedback card under the panel. Her rule, not
// the kit's one try: after a wrong Check that option is marked and closed, her line says to try another, and the
// learner picks again; the right one ends the question with "Correct." and her feedback.
export const gQuiz = {
  scene: () => 'focus',
  mount(ctx) {
    const { screen, ui, zones } = ctx;
    const G = ctx.content.guide;
    const tid = screen.tracking[0].id;
    const state = { wrong: [...(ctx.flags.get('w') || [])], done: !!ctx.flags.get('ok'), pick: -1 };
    const qId = 'g-question';
    const group = h('div', { class: 'w-options w-ans-list w-ans-cols-1', role: 'group', 'aria-labelledby': qId, dataset: { interaction: '' } });
    const btns = screen.options.map((o) => h('button', { class: 'w-opt w-ans', type: 'button', 'aria-pressed': 'false', dataset: { id: o.id, action: 'option' } },
      h('span', { class: 'w-opt-mark w-ans-mark' }), h('b', { class: 'g-letter' }, o.letter), h('span', { class: 'w-opt-label' }, o.label)));
    group.append(...btns);
    arrowNav(group);
    const check = checkButton(ui, ui.buttons.check, () => commit(), ui.checkWhy.one);
    const paint = () => {
      screen.options.forEach((o, i) => {
        const b = btns[i];
        const st = state.done && o.correct ? 'correct' : state.wrong.includes(o.id) ? 'wrong' : '';
        b.setAttribute('aria-pressed', String(!st && state.pick === i));
        paintAnswer(b, st, ui);
        if (state.done || st === 'wrong') b.setAttribute('aria-disabled', 'true'); else b.removeAttribute('aria-disabled');
      });
      check.disabled = state.done || state.pick < 0;
      if (state.done) { zones.setTool(); zones.setFeedback({ state: 'correct', verdict: G.quizCorrect.trim(), text: screen.fb }); }
      else if (state.wrong.length) zones.setFeedback({ state: 'wrong', verdict: '', text: G.quizWrong });
    };
    btns.forEach((b, i) => {
      b.onclick = () => {
        if (state.done || b.getAttribute('aria-disabled') === 'true') return;
        state.pick = i;
        paint();
      };
    });
    function commit() {
      const o = screen.options[state.pick];
      if (!o || state.done) return;
      ctx.answer({ trackingId: tid, response: o.id, result: o.correct ? 'correct' : 'wrong' });
      if (o.correct) { state.done = true; ctx.flags.set('ok', 1); } else { state.wrong.push(o.id); ctx.flags.set('w', state.wrong); }
      state.pick = -1;
      paint();
      // (the judged card closes: focus goes to the next open option, or to Next once the question is done)
      (o.correct ? zones.nextBtn : btns.find((b) => b.getAttribute('aria-disabled') !== 'true') || zones.nextBtn).focus?.({ preventScroll: true });
    }
    layout(ctx, 'focus', h('section', { class: 'w-sheet w-sheet-focus g-quiz g-tone' }, head(ctx, null, true), h('p', { class: 'g-question', id: qId }, screen.question), group, zones.band));
    zones.setFeedback({ state: 'hint', text: '' });
    zones.setTool(check);
    paint();
    const undo = lastScreen(ctx);
    return { unmount() { undo(); } };
  },
};
