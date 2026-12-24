// DM M5 L3's own mechanic for the kit's revealGame: the lens (B2 "Google's lens"; sketch1 frames B2, approved by Noy,
// 21 Dec 2026). A DOM mechanic (CATALOG revealGame: { dom: true, mount(ctx, { ui, list, parts }) } owns the whole screen),
// registered with the kit's registerMechanic when kit.json "templates" loads this module; a screen asks for it with
// template "revealGame", mechanic "lens". Nothing here is a screen type of its own (the module exports none).
//
// The screen: the frame's head (context, h1, the progress and "Show me how" on the right), then the desk: four pages as
// people see them, the lens resting at the side. Dragging the lens over a page shows, inside the lens circle only, what a
// machine reads there: the page's type label on its address bar and a label lit on every part it describes (a second
// copy of the page, the x-ray, clipped to the lens circle). Holding the lens still on a page (or a tap on the lens resting
// on it) opens the page's card: a dialog over the desk with one real picture or the page's code, the type name big, its properties as
// rows (code name, what it says) and "Back to the desk". Every page is also a key button (focus ring; Enter): the lens
// glides to the page, reads it for a moment, then the card opens; a page already read reopens its card at once (INT-18).
// After the last page the card offers the summary: the panel shows the schema.org picture and the eight types (the ones
// read ticked), the note and the key line; Next opens after every page AND the summary (kit 0.3.8, INT-17). The read ids
// are kept in the flags ('v'), the summary in 's', as every reveal game. The demo hand only points: the lens, then the
// first page (screen.ghost { type: "lens", act: false }). prefers-reduced-motion: no glide, no hold ring, the card at once.
// Content (B2): items [{ id, n, name, type, page { url, rows [{ as, text, prop, art, src, rating }] }, shot { src, alt,
// caption } | code { lines, caption, label }, props [[code, says]] }], summary { heading, types, note, shot }, keyLine,
// context, instruction, labels (back, seeAll, backToDesk, type, page, pageRead, desk) over ui.revealGame.
// Look: lesson.css, the m5-lz- block (lensGame (B2)).
import { h, fmt, nextId, reducedMotion, trapTab } from '../src/util.js?v=d8cca791';
import { icon, glyph } from '../src/icons.js?v=d8cca791';
import { frame } from '../src/templates/stage.js?v=d8cca791';
import { registerMechanic } from '../src/templates/revealGame.js?v=d8cca791';

const LENS = 180, RIM = 8; // the lens's outer size and rim (stage px; lesson.css .m5-lz-lens keeps the same numbers)
const R = LENS / 2 - RIM; // the glass's radius: the x-ray shows inside it only
const HOLD = 850, STILL = 14, GLIDE = 520, READ = 650; // ms to hold still, px that still count as still, the key's glide and read
const ease = (t) => 1 - Math.pow(1 - t, 3);

// one row of a page: the plain page shows its text; the x-ray copy keeps the row's box and lights its property label
function row(r, xray) {
  const lit = xray && r.prop ? h('span', { class: 'm5-lz-lbl' }, r.prop) : null;
  const cls = `m5-lz-r m5-lz-${r.as}`;
  const data = xray && r.prop ? { prop: '' } : {};
  if (r.as === 'art') {
    return h('div', { class: cls, dataset: { ...data, art: r.art || 'photo' } },
      r.src ? h('img', { src: r.src, alt: xray ? '' : r.alt || '', draggable: 'false' }) : null, lit);
  }
  if (r.as === 'stars') {
    const on = Math.round(r.rating || 0);
    return h('p', { class: cls, dataset: data }, h('span', { class: 'm5-lz-stars', 'aria-hidden': 'true' }, [1, 2, 3, 4, 5].map((k) => h('i', { dataset: { on: String(k <= on) } }))), h('span', {}, r.text), lit);
  }
  return h(r.as === 'btn' ? 'span' : 'p', { class: cls, dataset: data }, h('span', {}, r.text), lit);
}
const pageBody = (it, xray) => h('div', { class: 'm5-lz-pb' },
  h('p', { class: 'm5-lz-url' }, xray ? h('span', { class: 'm5-lz-type' }, it.type) : h('span', {}, it.page.url)),
  (it.page.rows || []).map((r) => row(r, xray)));

// a line of code: keys and strings coloured (the clinic's JSON-LD, the FAQ block)
function codeLine(line) {
  const out = []; let at = 0;
  for (const m of line.matchAll(/"(?:[^"\\]|\\.)*"(\s*:)?/g)) {
    if (m.index > at) out.push(line.slice(at, m.index));
    out.push(h('span', { class: m[1] ? 'm5-lz-ck' : 'm5-lz-cs' }, m[1] ? m[0].slice(0, -m[1].length) : m[0]));
    if (m[1]) out.push(m[1]);
    at = m.index + m[0].length;
  }
  if (at < line.length) out.push(line.slice(at));
  return h('span', { class: 'm5-lz-cl' }, out.length ? out : ' ');
}

const lens = {
  dom: true,
  mount(ctx, base) {
    const { screen, zones } = ctx;
    const ui = { ...base.ui };
    const list = base.list;
    const reduce = reducedMotion();
    const found = new Set(ctx.revisit ? list.map((d) => d.id) : ctx.flags.get('v') || []);
    let seenSum = ctx.revisit || !!ctx.flags.get('s');
    let alive = true;

    /* ---- the desk: the pages (plain + x-ray + key button) and the lens ---- */
    const pages = list.map((it, i) => {
      const xr = h('div', { class: 'm5-lz-xr', 'aria-hidden': 'true' }, pageBody(it, true));
      const done = h('span', { class: 'm5-lz-done', 'aria-hidden': 'true' }, glyph('g-check-b', { size: 13 }), h('span', {}, it.name));
      const key = h('button', { class: 'w-rg-key m5-lz-key', type: 'button', dataset: { item: it.id, open: 'false' } });
      const el = h('div', { class: 'm5-lz-page', dataset: { item: it.id } }, pageBody(it, false), xr, done, key);
      const p = { it, i, el, xr, key, box: { x: 0, y: 0, w: 0, h: 0 } };
      p.paint = () => {
        const open = found.has(it.id);
        el.dataset.open = String(open); key.dataset.open = String(open);
        key.setAttribute('aria-label', open ? fmt(ui.pageRead, { i: i + 1, name: it.name }) : fmt(ui.page, { i: i + 1, url: it.page.url }));
      };
      p.paint();
      key.addEventListener('click', () => keyOpen(p));
      return p;
    });
    const handle = h('i', { class: 'm5-lz-handle' });
    const lensEl = h('div', { class: 'm5-lz-lens', 'aria-hidden': 'true', dataset: { state: 'rest' } }, handle);
    const deskPages = h('div', { class: 'm5-lz-pages' }, pages.map((p) => p.el));
    const desk = h('div', { class: 'm5-lz-desk', role: 'group', 'aria-label': ui.desk, dataset: { interaction: '' } }, deskPages, lensEl);

    /* ---- the head's tools: the demo, the summary button, the progress ---- */
    const dots = list.map(() => h('i'));
    const count = h('span', { class: 'm5-lz-count' });
    const sumBtn = h('button', { class: 'm5-lz-sumbtn', type: 'button', hidden: true, dataset: { action: 'revealSummary' } }, icon('file-text', { size: 16 }), h('span', {}, ui.seeAll));
    const prog = h('div', { class: 'm5-lz-progress', 'aria-live': 'polite' }, sumBtn, h('span', { class: 'm5-lz-dots', 'aria-hidden': 'true' }, dots), count);

    /* ---- the summary view and the dialog ---- */
    const sumView = h('section', { class: 'm5-lz-sum', hidden: true });
    const titleId = nextId('m5-lz-title');
    const card = h('div', { class: 'm5-lz-card', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': titleId, tabindex: '-1' });
    const scrim = h('div', { class: 'm5-lz-scrim w-rg-scrim', hidden: true }, card);

    // the demo hand points at the lens, then at the first page still to read; it drags nothing (screen.ghost.act false)
    const g = !ctx.revisit ? ctx.ghost({ type: screen.ghost?.type || 'lens',
      steps: () => { const p = pages.find((x) => !found.has(x.it.id)) || pages[0]; return [{ el: lensEl, sweep: true, hold: 600 }, { el: p.el, sweep: true, hold: 1200 }]; } }) : null;

    frame(ctx, 'lens-desk', { kind: 'stage',
      head: { context: screen.context || null, action: screen.lead || null, tools: [g ? g.button : null, prog] },
      body: [desk, sumView], extra: [scrim] });
    zones.setHintVisible?.(false);
    if (screen.hint) zones.setFeedback({ state: 'hint', text: screen.hint });

    const left = () => list.length - found.size;
    const progress = () => {
      count.textContent = fmt(ui.count, { i: found.size, n: list.length });
      dots.forEach((d, i) => (d.dataset.on = String(i < found.size)));
      sumBtn.hidden = left() > 0;
      if (!left() && !ctx.revisit && !sumBtn.dataset.used) sumBtn.dataset.pulse = 'true'; // (INT-17: noticed until used)
      if (!left() && seenSum) { ctx.complete(); ctx.unlockNext({ focus: false }); } // (kit 0.3.8: after the summary was seen once)
      else if (!left()) ctx.need(fmt(ui.needSummary, { label: ui.seeAll }));
      else ctx.need(fmt(left() === 1 ? ctx.ui.footer.needLeft1 : ctx.ui.footer.needLeft, { n: left() }));
    };

    /* ---- geometry: everything in the desk's own px (the stage may be scaled) ---- */
    const scale = () => { const st = desk.closest('.w-stage'); return st ? st.getBoundingClientRect().width / st.offsetWidth || 1 : 1; };
    let lx = 0, ly = 0, restAt = { x: 0, y: 0 };
    function measure() {
      const k = scale(), D = desk.getBoundingClientRect();
      if (!D.width) return;
      pages.forEach((p) => { const r = p.el.getBoundingClientRect(); p.box = { x: (r.left - D.left) / k, y: (r.top - D.top) / k, w: r.width / k, h: r.height / k }; });
      const last = pages[pages.length - 1].box, W = D.width / k, H = D.height / k;
      restAt = { x: (last.x + last.w + W) / 2 - 18, y: H / 2 - 30 };
      if (lensEl.dataset.state === 'rest') place(restAt.x, restAt.y); else place(lx, ly);
    }
    function place(x, y) {
      lx = x; ly = y;
      lensEl.style.transform = `translate(${x - LENS / 2}px, ${y - LENS / 2}px)`;
      pages.forEach((p) => {
        const cx = x - p.box.x, cy = y - p.box.y;
        const near = cx > -R && cx < p.box.w + R && cy > -R && cy < p.box.h + R;
        p.xr.style.clipPath = near ? `circle(${R}px at ${cx}px ${cy}px)` : 'circle(0px at 0px 0px)';
      });
    }
    const pageAt = (x, y) => pages.find((p) => x >= p.box.x && x <= p.box.x + p.box.w && y >= p.box.y + 16 && y <= p.box.y + p.box.h - 16) || null;
    const ro = new ResizeObserver(measure); ro.observe(desk);

    /* ---- hold still on a page: a ring fills, then the card opens ---- */
    let holdRaf = 0, holdPage = null, anchor = null, spent = null;
    const setRing = (v) => { lensEl.style.setProperty('--hold', String(v)); lensEl.dataset.holding = String(v > 0); };
    function stopHold() { cancelAnimationFrame(holdRaf); holdRaf = 0; holdPage = null; setRing(0); }
    function startHold(p, ms, then) {
      stopHold(); holdPage = p;
      const t0 = performance.now();
      const step = (now) => {
        if (!alive || holdPage !== p) return;
        const v = Math.min(1, (now - t0) / ms);
        if (!reduce) setRing(v);
        if (v < 1) holdRaf = requestAnimationFrame(step); else { setRing(0); holdPage = null; then(); }
      };
      holdRaf = requestAnimationFrame(step);
    }
    function watchHold() {
      const p = pageAt(lx, ly);
      if (spent && p !== spent) spent = null; // (the lens left the page it just read: it may read it again)
      if (!p || found.has(p.it.id) || p === spent) { if (holdPage) stopHold(); anchor = null; return; }
      if (!anchor || holdPage !== p || Math.hypot(lx - anchor.x, ly - anchor.y) > STILL) { anchor = { x: lx, y: ly }; startHold(p, HOLD, () => reveal(p)); }
    }

    /* ---- the drag ---- */
    let drag = null, busy = false;
    const local = (e) => { const k = scale(), D = desk.getBoundingClientRect(); return { x: (e.clientX - D.left) / k, y: (e.clientY - D.top) / k }; };
    const clampX = (x) => Math.max(LENS / 2 - 40, Math.min(desk.offsetWidth - LENS / 2 + 20, x));
    const clampY = (y) => Math.max(LENS / 2 - 40, Math.min(desk.offsetHeight - LENS / 2 + 20, y));
    lensEl.addEventListener('pointerdown', (e) => {
      if (!scrim.hidden || busy) return;
      e.preventDefault();
      lensEl.setPointerCapture(e.pointerId);
      const q = local(e);
      drag = { dx: lx - q.x, dy: ly - q.y, x0: q.x, y0: q.y, moved: false };
      lensEl.dataset.state = 'drag'; desk.dataset.drag = 'true';
    });
    lensEl.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const q = local(e);
      if (Math.hypot(q.x - drag.x0, q.y - drag.y0) > 4) drag.moved = true;
      place(clampX(q.x + drag.dx), clampY(q.y + drag.dy));
      watchHold();
    });
    const drop = () => {
      if (!drag) return;
      const moved = drag.moved; drag = null;
      delete desk.dataset.drag;
      const p = pageAt(lx, ly);
      lensEl.dataset.state = p ? 'over' : 'free';
      stopHold();
      // letting go keeps the lens where it is (the labels stay to read); a tap on the lens over a page opens its card
      if (p && !moved) { if (found.has(p.it.id)) { spent = p; openCard(p); } else reveal(p); }
    };
    lensEl.addEventListener('pointerup', drop);
    lensEl.addEventListener('pointercancel', () => { drag = null; delete desk.dataset.drag; stopHold(); });

    /* ---- a page is read: kept, ticked, its card opens ---- */
    function reveal(p) {
      if (!alive) return;
      spent = p;
      if (!found.has(p.it.id)) {
        found.add(p.it.id);
        if (!ctx.revisit) ctx.flags.set('v', [...found]);
        p.paint(); progress();
      }
      openCard(p);
    }
    // the key button (Enter, a click on the page): a page read before reopens its card; a new one: the lens glides there,
    // reads it for a moment (the ring), then the card opens (reduced motion: the lens jumps there and the card opens at once)
    let glideRaf = 0;
    function keyOpen(p) {
      if (!scrim.hidden || busy || drag) return;
      lastFocus = p.key;
      if (found.has(p.it.id)) { openCard(p); return; }
      const to = { x: p.box.x + p.box.w / 2, y: p.box.y + p.box.h * 0.42 };
      lensEl.dataset.state = 'over';
      if (reduce) { place(to.x, to.y); reveal(p); return; }
      busy = true; stopHold();
      const from = { x: lx, y: ly }, t0 = performance.now();
      const step = (now) => {
        if (!alive) return;
        const t = Math.min(1, (now - t0) / GLIDE), e = ease(t);
        place(from.x + (to.x - from.x) * e, from.y + (to.y - from.y) * e);
        if (t < 1) { glideRaf = requestAnimationFrame(step); return; }
        startHold(p, READ, () => { busy = false; reveal(p); });
      };
      glideRaf = requestAnimationFrame(step);
    }

    /* ---- the card ---- */
    let lastFocus = null;
    function media(it) {
      if (it.shot) return h('figure', { class: 'm5-lz-media', dataset: { kind: 'picture' } }, h('img', { src: it.shot.src, alt: it.shot.alt || '' }), it.shot.caption ? h('figcaption', {}, it.shot.caption) : null);
      if (it.code) return h('figure', { class: 'm5-lz-media', dataset: { kind: 'code' } }, h('pre', { class: 'm5-lz-code', tabindex: '0', 'aria-label': it.code.label || null }, h('code', {}, it.code.lines.map(codeLine))), it.code.caption ? h('figcaption', {}, it.code.caption, it.code.download ? [' · ', h('a', { class: 'm5-dl', href: it.code.download.href, download: '', dataset: { action: 'download' } }, it.code.download.label)] : null) : null);
      return null;
    }
    function openCard(p) {
      const it = p.it;
      if (!lastFocus || !document.contains(lastFocus)) lastFocus = p.key;
      const all = !left();
      const btn = h('button', { class: 'w-btn m5-lz-back', type: 'button', dataset: { action: 'revealBack' } }, h('span', {}, all ? ui.seeAll : ui.back), all ? icon('arrow-right', { size: 18 }) : null);
      btn.addEventListener('click', () => { if (all) { sumBtn.dataset.used = 'true'; delete sumBtn.dataset.pulse; close(false); openSummary(); } else close(); });
      const props = h('dl', { class: 'm5-lz-props' }, (it.props || []).map(([c, says]) => h('div', {}, h('dt', {}, h('code', {}, c)), h('dd', {}, says))));
      card.dataset.item = it.id;
      card.replaceChildren(media(it) || h('span'),
        h('div', { class: 'm5-lz-txt' }, h('p', { class: 'm5-lz-kk' }, [it.n, ui.type].filter(Boolean).join(' · ')), h('h2', { id: titleId, class: 'm5-lz-big' }, it.name), props, btn));
      scrim.hidden = false; zones.main.dataset.card = 'open';
      btn.focus({ preventScroll: true });
    }
    // back to the desk: the lens returns to its place at the side (the read page keeps its tick), ready for the next page
    function goRest() {
      cancelAnimationFrame(glideRaf); stopHold(); spent = null;
      lensEl.dataset.state = 'rest';
      if (reduce) { place(restAt.x, restAt.y); return; }
      const from = { x: lx, y: ly }, t0 = performance.now();
      const step = (now) => {
        if (!alive || lensEl.dataset.state !== 'rest') return;
        const t = Math.min(1, (now - t0) / GLIDE), e = ease(t);
        place(from.x + (restAt.x - from.x) * e, from.y + (restAt.y - from.y) * e);
        if (t < 1) glideRaf = requestAnimationFrame(step);
      };
      glideRaf = requestAnimationFrame(step);
    }
    function close(refocus = true) {
      scrim.hidden = true; delete zones.main.dataset.card;
      goRest();
      if (refocus) (lastFocus && document.contains(lastFocus) ? lastFocus : (pages.find((x) => !found.has(x.it.id)) || pages[0]).key).focus({ preventScroll: true });
      lastFocus = null;
    }
    card.addEventListener('keydown', (e) => trapTab(e, card));

    /* ---- the summary: the schema.org picture and the eight types (the read ones ticked) ---- */
    const sum = screen.summary || {};
    const h1Text = zones.instruction.textContent;
    const readNames = () => new Set(list.filter((it) => found.has(it.id)).map((it) => it.name));
    function openSummary() {
      if (!seenSum) { seenSum = true; if (!ctx.revisit) ctx.flags.set('s', 1); progress(); }
      const back = h('button', { class: 'm5-lz-desk-btn', type: 'button', dataset: { action: 'revealCards' } }, icon('chevron-left', { size: 16 }), h('span', {}, ui.backToDesk || ui.back));
      back.addEventListener('click', closeSummary);
      const read = readNames();
      const types = h('ol', { class: 'm5-lz-types' }, (sum.types || []).map((t, i) => h('li', { dataset: { read: String(read.has(t)) } },
        h('b', { 'aria-hidden': 'true' }, String(i + 1)), h('span', {}, t), read.has(t) ? h('i', { class: 'm5-lz-tick', 'aria-hidden': 'true' }, glyph('g-check-b', { size: 13 })) : null)));
      sumView.replaceChildren(
        sum.shot ? h('figure', { class: 'm5-lz-sumfig' }, h('img', { src: sum.shot.src, alt: sum.shot.alt || '' }), sum.shot.caption ? h('figcaption', {}, sum.shot.caption) : null) : h('span'),
        h('div', { class: 'm5-lz-sumside' }, types, sum.note ? h('p', { class: 'm5-lz-note' }, sum.note) : null),
        h('div', { class: 'm5-lz-sumfoot' }, screen.keyLine ? h('p', { class: 'm5-lz-keyline' }, screen.keyLine) : h('span'), back));
      desk.hidden = true; sumView.hidden = false; zones.main.dataset.view = 'summary';
      if (sum.heading) zones.instruction.textContent = sum.heading;
      if (g) g.button.hidden = true;
      back.focus({ preventScroll: true });
    }
    function closeSummary() {
      sumView.hidden = true; desk.hidden = false; delete zones.main.dataset.view;
      zones.instruction.textContent = h1Text;
      if (g) g.button.hidden = false;
      measure();
      pages[0].key.focus({ preventScroll: true });
    }
    sumBtn.addEventListener('click', () => { sumBtn.dataset.used = 'true'; delete sumBtn.dataset.pulse; openSummary(); });
    const onKey = (e) => { if (e.key === 'Escape' && !scrim.hidden) { e.preventDefault(); close(); } };
    document.addEventListener('keydown', onKey);

    progress();
    requestAnimationFrame(measure);
    document.fonts?.ready.then(() => alive && measure());
    return { unmount() {
      alive = false; ro.disconnect(); cancelAnimationFrame(holdRaf); cancelAnimationFrame(glideRaf);
      document.removeEventListener('keydown', onKey); delete zones.main.dataset.view; delete zones.main.dataset.card;
    } };
  },
};

registerMechanic('lens', lens);
