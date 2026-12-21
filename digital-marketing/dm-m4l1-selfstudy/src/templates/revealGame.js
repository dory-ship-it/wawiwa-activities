// revealGame (kit 0.2.11; from DM M2 L2 K1, the bottle range, Noy and Dor, 6 Dec 2026). The rule (Noy, 6 Dec 2026):
// a screen with a lot of text the learner meets for the first time gets a reveal game, not more reading and not a
// quiz. Play opens the next piece; each piece teaches with a different kind of media; the full summary comes at the
// end; the practice is on the next screen. No score, no penalty; Next opens when every piece is open.
// The game is one panel inside the lesson frame (between the bar and Previous / Next), its task line and progress
// ("3 of 8") inside it; a canvas drawn at the device's pixel ratio (sharp on every screen), a key button over every
// item (the keyboard's way in, a focus ring), and the card: a dialog over the game (Escape closes it) with the item's
// name, its media (src/media.js) and its parts; after the last item the card offers the summary table.
// The mechanic (screen.mechanic) is the game's skin: one module in src/reveal/ that draws the canvas and plays the
// open moment (bottles: throw the ball, the bottle shatters). Everything else is here and shared: the items, progress,
// the cards and their media, the summary, the keyboard, ctx.flags (the opened ids, kept on resume), completion.
// A new mechanic: src/reveal/<name>.js exporting { size, slots(n), keyBox(item), create(api) } (bottles.js says what
// each does), added to MECHANICS below (or registerMechanic from a lesson's own module).
// Content (CATALOG.md): mechanic, items [{ id, n, name, icon, text, media, ...part keys }], parts, summary, backdrop,
// slots | rail, labels, keyLine, hint. Strings: ui.revealGame (+ ui.revealGame.<mechanic>, ui.media), under
// screen.labels. Look: base.css, the w-rg- block; colours: the --wl-rg-* tokens.
import { h, fmt, nextId, reducedMotion } from '../util.js?v=c08bebed';
import { icon } from '../icons.js?v=c08bebed';
import { frame as frameOf } from './stage.js?v=c08bebed';
import { renderMedia } from '../media.js?v=c08bebed';
import { bottles } from '../reveal/bottles.js?v=c08bebed';
import { memory } from '../reveal/memory.js?v=c08bebed';

// kit 0.3.7: a mechanic with mount(ctx, base) is a DOM mechanic that owns the whole screen (memory: the cards are buttons,
// the head row is the frame's); the canvas mechanics (bottles) keep the shared canvas, keys, card and summary below
export const MECHANICS = { bottles, memory };
export const registerMechanic = (name, mechanic) => { MECHANICS[name] = mechanic; };
const readTokens = (map) => { const cs = getComputedStyle(document.documentElement); return Object.fromEntries(Object.entries(map).map(([k, v]) => [k, cs.getPropertyValue(v).trim()])); };

// where the items stand, in the mechanic's canvas units: the content's slots, its rail (y, from, to: evenly spaced),
// or the mechanic's own layout for that many items
function slotsOf(screen, mech, n) {
  if (Array.isArray(screen.slots) && screen.slots.length >= n) return screen.slots;
  const r = screen.rail;
  if (r && typeof r.y === 'number') { const step = n > 1 ? (r.to - r.from) / (n - 1) : 0; return Array.from({ length: n }, (_, k) => ({ x: n > 1 ? r.from + k * step : (r.from + r.to) / 2, y: r.y })); }
  return mech.slots(n);
}

export const revealGame = {
  scene: () => 'focus',
  // the dark blurred chapter photo behind the panel; a screen's own ground wins
  ground: () => ({ kind: 'darkblur' }),
  mount(ctx) {
    const { screen, zones } = ctx;
    const mechName = screen.mechanic || 'bottles';
    const mech = MECHANICS[mechName] || bottles;
    const rg = ctx.ui.revealGame || {};
    const ui = { ...(ctx.ui.media || {}), ...rg, ...(rg[mechName] || {}), ...(screen.labels || {}) };
    const list = screen.items || [];
    const parts = screen.parts || [{ key: 'text' }];
    if (mech.mount) return mech.mount(ctx, { ui, list, parts });
    const reduce = reducedMotion();
    const opened = new Set(ctx.revisit ? list.map((d) => d.id) : ctx.flags.get('v') || []);
    const W = mech.size.w, H = mech.size.h;
    const T = readTokens({ ground: '--wl-rg-ground', vignette: '--wl-rg-vignette' });
    const slots = slotsOf(screen, mech, list.length);
    const items = list.map((d, k) => ({ ...d, k, x: slots[k].x, y: slots[k].y, open: opened.has(d.id), hover: false }));

    /* ---- the panel: canvas, the task and progress inside it, a key button over every item, the card ---- */
    const cv = h('canvas', { class: 'w-rg-canvas', width: W, height: H, 'aria-hidden': 'true' });
    const cx = cv.getContext('2d');
    const hintText = screen.hint ?? ui.hint ?? '';
    const hint = h('span', { class: 'w-rg-hint' }, hintText);
    const dots = items.map(() => h('i'));
    const count = h('span', { class: 'w-rg-count' });
    const score = h('div', { class: 'w-rg-score', 'aria-live': 'polite' }, h('span', { class: 'w-rg-dots', 'aria-hidden': 'true' }, dots), count);
    const sumBtn = h('button', { class: 'w-rg-sumbtn', type: 'button', hidden: true, dataset: { action: 'revealSummary' } }, icon('file-text', { size: 16 }), h('span', {}, ui.seeAll));
    const task = h('div', { class: 'w-rg-task' }, zones.instruction, hint);
    const hud = h('div', { class: 'w-rg-hud' }, task, h('div', { class: 'w-rg-right' }, sumBtn, score));
    const keys = items.map((it) => {
      const b = mech.keyBox(it);
      const k = h('button', { class: 'w-rg-key', type: 'button', dataset: { item: it.id } }, h('span', { class: 'w-sr-only' }, fmt(ui.open, { name: it.name })));
      Object.assign(k.style, { left: (b.x / W) * 100 + '%', top: (b.y / H) * 100 + '%', width: (b.w / W) * 100 + '%', height: (b.h / H) * 100 + '%' });
      k.addEventListener('focus', () => { it.hover = true; }); k.addEventListener('blur', () => { it.hover = false; });
      k.addEventListener('click', () => { if (it.open) openCard(it); else game.activate?.(it); });
      return k;
    });
    const titleId = nextId('w-rg-title');
    const card = h('div', { class: 'w-rg-card', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': titleId, tabindex: '-1' });
    const scrim = h('div', { class: 'w-rg-scrim', hidden: true }, card);
    // one block in the main zone: the layers of the game sit one level further in (canvas, task, keys, card)
    const root = h('div', { class: 'w-rg-game', dataset: { interaction: '', mechanic: mechName } }, h('div', { class: 'w-rg-inner' }, cv, hud, h('div', { class: 'w-rg-keys' }, keys), scrim));
    // kit 0.3.1: in the frame with no head row (its task line stays inside the game); the game fills the region at its
    // approved 0.2.11 size (base.css: 12 px under the bar, 24 px from the sides, 14 px over the nav row)
    frameOf(ctx, 'reveal-game', { kind: 'stage', head: false, body: root });
    zones.setHintVisible?.(false);

    const bg = new Image();
    if (screen.backdrop?.src) bg.src = screen.backdrop.src;
    let raf = 0, alive = true, lastKey = null, current = null;

    function fit() { const r = cv.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 3); if (!r.width) return; cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); cx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); cx.imageSmoothingQuality = 'high'; }
    const ro = new ResizeObserver(fit); ro.observe(cv); fit();

    const left = () => items.length - opened.size;
    let seenSum = ctx.revisit || !!ctx.flags.get('s');
    const progress = () => {
      count.textContent = fmt(ui.count, { i: opened.size, n: items.length });
      dots.forEach((d, i) => (d.dataset.on = String(i < opened.size)));
      keys.forEach((k, i) => (k.dataset.open = String(items[i].open)));
      sumBtn.hidden = left() > 0;
      // kit 0.3.7 (INT-17; Noy on EAI M3 L1: "See them all" was not noticed): the button pulses until it is used
      if (!left() && !ctx.revisit && !sumBtn.dataset.used) sumBtn.dataset.pulse = 'true';
      // kit 0.3.8 (Noy, 13 Dec 2026, EAI M3 L1: the summary matters): Next opens once the summary was seen once
      if (!left() && seenSum) { ctx.complete(); ctx.unlockNext({ focus: false }); }
      else if (!left()) ctx.need(fmt(ui.needSummary, { label: ui.seeAll }));
      else ctx.need(fmt(left() === 1 ? ctx.ui.footer.needLeft1 : ctx.ui.footer.needLeft, { n: left() }));
    };

    /* ---- the mechanic ---- */
    const game = mech.create({
      cx, items, ui, reduce, game: root,
      tokens: readTokens,
      alive: () => alive,
      cardOpen: () => !scrim.hidden,
      allOpen: () => !left(),
      say: (text) => { hint.textContent = text; },
      // the open moment is over: the item counts as opened (kept in the flags), its card opens after delay ms
      reveal(it, delay = 0) {
        it.open = true; opened.add(it.id);
        if (!ctx.revisit) ctx.flags.set('v', [...opened]);
        hint.textContent = hintText; progress();
        setTimeout(() => alive && openCard(it), delay);
      },
    });
    function drawBackdrop() {
      if (!bg.complete || !bg.naturalWidth) { cx.fillStyle = T.ground; cx.fillRect(0, 0, W, H); return; }
      const s = H / bg.naturalHeight, w = bg.naturalWidth * s;
      cx.drawImage(bg, (W - w) / 2, 0, w, H);
      const v = cx.createRadialGradient(W / 2, H * 0.55, H * 0.3, W / 2, H * 0.55, W * 0.7); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, T.vignette);
      cx.fillStyle = v; cx.fillRect(0, 0, W, H);
    }
    function frame(now) {
      if (!alive) return;
      drawBackdrop();
      game.draw(now);
      raf = requestAnimationFrame(frame);
    }
    const pos = (e) => { const r = cv.getBoundingClientRect(); return { x: ((e.clientX - r.left) * W) / r.width, y: ((e.clientY - r.top) * H) / r.height }; };
    // kit 0.3.1 (INT-18): an opened item stays on the range as done (its tag ticked) and reopens its card: a click or tap
    // on it, its shards or its name tag (the mechanic's openBox, else its keyBox), or its key button (Enter, Space)
    const openAt = (p) => items.find((it) => { if (!it.open) return false; const b = (mech.openBox || mech.keyBox)(it); return p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h; });
    cv.addEventListener('pointerdown', (e) => {
      if (!scrim.hidden) return;
      const p = pos(e);
      if (game.down?.(p)) { cv.setPointerCapture(e.pointerId); return; }
      const it = openAt(p);
      if (it) { e.preventDefault(); keys[it.k].focus({ preventScroll: true }); openCard(it); } // (focus returns to its key on close)
    });
    cv.addEventListener('pointermove', (e) => { const p = pos(e); root.dataset.reopen = String(!!openAt(p) && scrim.hidden); game.move?.(p); });
    cv.addEventListener('pointerup', (e) => game.up?.(pos(e)));
    cv.addEventListener('pointercancel', () => game.cancel?.());

    /* ---- the card (name, media, parts) and the summary table ---- */
    const valueOf = (it, p) => it[p.key];
    const tile = (p, k, body) => {
      const t = h('section', { class: 'w-rg-tile', dataset: { part: p.key, ...(p.tone ? { tone: p.tone } : {}) } },
        p.label ? h('p', { class: 'w-rg-lab' }, h('span', { class: 'w-rg-labic', 'aria-hidden': 'true' }, icon(p.icon || 'file-text', { size: 16 })), h('span', {}, p.label)) : null, body);
      if (k) t.style.animationDelay = k * 0.25 + 's';
      return t;
    };
    const partBody = (p, v) => (p.as === 'chips' ? h('ul', { class: 'w-rg-chips' }, [].concat(v).map((x) => h('li', {}, x))) : h('p', {}, v));
    function show(view, ...children) { card.dataset.view = view; if (view !== 'item') delete card.dataset.kind; card.replaceChildren(...children); scrim.hidden = false; root.dataset.card = 'open'; }
    function openCard(it) {
      lastKey = document.activeElement;
      current?.stop?.();
      // (Noy, 6 Dec 2026) no "Chart" / "Map" pill on the card: it looked like a button; the kind stays as data
      const m = it.media ? renderMedia(it.media, ui) : null; current = m;
      if (it.media?.kind) card.dataset.kind = it.media.kind; else delete card.dataset.kind;
      const all = !left();
      const cont = h('button', { class: 'w-btn w-rg-cont', type: 'button', dataset: { action: 'revealBack' } }, h('span', {}, all ? ui.seeAll : ui.back), icon('arrow-right', { size: 18 }));
      cont.addEventListener('click', () => { current?.stop?.(); if (all) openSummary(); else close(); });
      const shown = parts.filter((p) => valueOf(it, p) != null && valueOf(it, p) !== '');
      show('item', h('div', { class: 'w-rg-head' }, it.icon ? h('span', { class: 'w-rg-badge', 'aria-hidden': 'true' }, icon(it.icon, { size: 26 })) : null, h('h2', { id: titleId, class: 'w-rg-title' }, it.n ? `${it.n} · ${it.name}` : it.name)),
        h('div', { class: 'w-rg-body', dataset: { media: m ? 'yes' : 'none' } }, m ? h('div', { class: 'w-rg-media' }, m) : null,
          h('div', { class: 'w-rg-stack' }, shown.map((p, k) => tile(p, k, partBody(p, valueOf(it, p)))))),
        h('div', { class: 'w-rg-foot' }, h('span', { class: 'w-rg-foot-count' }, fmt(ui.count, { i: opened.size, n: items.length })), cont));
      m?.start?.();
      cont.focus({ preventScroll: true });
    }
    function openSummary() {
      lastKey = lastKey || document.activeElement;
      sumBtn.dataset.used = 'true'; delete sumBtn.dataset.pulse;
      if (!seenSum) { seenSum = true; if (!ctx.revisit) ctx.flags.set('s', 1); progress(); }
      const sum = screen.summary || {};
      const cols = sum.cols || [{ key: 'name', label: ui.colName }, { key: parts[parts.length - 1].key, label: ui.colText }];
      const cell = (it, c) => [].concat(it[c.key] ?? '').join(', ');
      const done = h('button', { class: 'w-btn w-rg-cont', type: 'button', dataset: { action: 'revealDone' } }, h('span', {}, ui.done));
      done.addEventListener('click', close);
      show('summary', h('div', { class: 'w-rg-head' }, h('span', { class: 'w-rg-badge', 'aria-hidden': 'true' }, icon(sum.icon || 'file-text', { size: 26 })), h('h2', { id: titleId, class: 'w-rg-title' }, sum.title || ui.summary)),
        h('table', { class: 'w-rg-table' }, h('thead', {}, h('tr', {}, cols.map((c) => h('th', { scope: 'col' }, c.label)))),
          h('tbody', {}, items.map((it) => h('tr', {}, cols.map((c, i) => (i ? h('td', {}, cell(it, c)) : h('th', { scope: 'row' }, cell(it, c)))))))),
        h('div', { class: 'w-rg-foot' }, screen.keyLine ? h('p', { class: 'w-rg-key-line' }, screen.keyLine) : h('span'), done));
      done.focus({ preventScroll: true });
    }
    function close() { current?.stop?.(); current = null; scrim.hidden = true; delete root.dataset.card; (lastKey && document.contains(lastKey) ? lastKey : keys.find((k) => k.dataset.open === 'false') || keys[0]).focus({ preventScroll: true }); lastKey = null; }
    sumBtn.addEventListener('click', () => { sumBtn.dataset.used = 'true'; delete sumBtn.dataset.pulse; openSummary(); });
    const onKey = (e) => { if (e.key === 'Escape' && !scrim.hidden) { e.preventDefault(); close(); } };
    document.addEventListener('keydown', onKey);

    progress();
    document.fonts?.ready.then(() => { if (alive) raf = requestAnimationFrame(frame); });
    return { unmount() { alive = false; cancelAnimationFrame(raf); ro.disconnect(); current?.stop?.(); game.destroy?.(); document.removeEventListener('keydown', onKey); } };
  },
};
