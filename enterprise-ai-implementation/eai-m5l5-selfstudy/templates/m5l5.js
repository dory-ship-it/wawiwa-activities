// EAI M5 L5: this lesson's own screen types (plan approved by Noy, 27 Dec 2026; planning/BOARD.md).
// One way for every interaction, the family of M4 L5 and M5 L4: guide() below. At every moment one line says what to do now,
// one thing glows, and the strip at the foot says what happened and holds the button that goes on.
// Every word comes from content/m5l5.json (planning/build-content.mjs).
import { h, reducedMotion } from '../src/util.js?v=f47c2ba5';
import { frame } from '../src/templates/stage.js?v=f47c2ba5';
import { icon } from '../src/icons.js?v=f47c2ba5';

/* ---------------------------------------------------------------- small helpers (as in M5 L4) ----------------------- */
const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const $ = (r, s) => r.querySelector(s);
const $$ = (r, s) => [...r.querySelectorAll(s)];
const fmt = (t, o) => Object.entries(o).reduce((s, [k, v]) => s.replaceAll(`{${k}}`, String(v)), String(t ?? ''));
const finish = (ctx) => { ctx.complete(); ctx.unlockNext({ focus: false }); };
const ground = (screen) => ({ kind: screen?.ground?.kind || 'dots' });
const base = (words, mount) => ({ scene: () => 'focus', ground, words: (s, tools) => words(s, tools).flat(3).filter((x) => typeof x === 'string' && x), mount });
const stage = (ctx, name, body) => {
  const f = frame(ctx, name, { kind: 'stage', head: { action: ctx.screen.lead || ' ' }, body, feedback: null });
  if (ctx.screen.scoreNote) $(f.main, '.w-head-tools')?.append(h('span', { class: 'u-count' }, ctx.screen.scoreNote));
  return f;
};
const ic = (name, size = 24, cls = '') => icon(name, { size, className: cls }).outerHTML; // the kit's own icons
const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
const CROSS = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"><path d="M6.500 6.500l11 11M17.500 6.500l-11 11"/></svg>';
const mid = (e, x = 0.5, y = 0.5) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width * x, y: r.top + r.height * y }; };
const still = (ctx) => ctx.revisit || reducedMotion();
const later = (body, ms, fn) => setTimeout(() => { if (body.isConnected) fn(); }, ms);

// guide(): now() = what to do now and the one thing that glows; say() = the strip at the foot; end() = done
function guide(ctx, body) {
  let hand = null, first = true;
  const show = (e) => {
    hand?.cancel(); hand?.button.remove(); hand = null; if (ctx.revisit) return;
    const steps = () => (!e.isConnected ? [] : e.matches('button, a, input, textarea') ? [{ el: e, tap: () => {}, hold: 900 }]
      : [{ point: () => mid(e, 0.08, 0.92), sweep: true, hold: 60 }, { point: () => mid(e, 0.92, 0.92), sweep: true, slow: true, hold: 500 }]);
    hand = ctx.ghost({ type: 'open', steps, restore: () => {} });
  };
  const strip = h('div', { class: 'u-res', 'aria-live': 'polite', dataset: { on: 'false' } }); body.append(strip); body.tabIndex = -1;
  // a button that was just redrawn never leaves the keyboard nowhere
  body.addEventListener('click', () => setTimeout(() => { if (body.isConnected && (!document.activeElement || document.activeElement === document.body)) body.focus({ preventScroll: true }); }, 0));
  const dim = () => $$(ctx.zones.main, '.u-live').forEach((e) => e.classList.remove('u-live'));
  const lead = (t, done) => { const p = $(ctx.zones.main, '.w-head-action'); if (!p) return; if (p.textContent !== t) { p.textContent = t; if (!first && !reducedMotion()) p.animate([{ opacity: 0, transform: 'translateX(-14px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'ease-out' }); } p.dataset.done = String(!!done); };
  return {
    // point: the element the hand shows on arrival, when it is not the one that glows
    now(text, on = null, point = null) {
      dim(); lead(text, false); const els = [].concat(on || []).filter(Boolean); if (ctx.revisit) return; els.forEach((e) => e.classList.add('u-live'));
      if (hand && !first) { hand.cancel(); hand.button.remove(); hand = null; } if (first && (point || els[0]) && !reducedMotion()) show(point || els[0]);
      first = false; ctx.need(ctx.screen.need);
    },
    wait(text) { dim(); hand?.cancel(); hand?.button.remove(); hand = null; lead(text, false); first = false; },
    say(text, kind = '', next = null) {
      strip.dataset.on = String(!!text); strip.dataset.k = kind;
      const v = kind === 'right' ? ctx.ui.feedback.correctPrefix : kind === 'wrong' ? ctx.ui.feedback.wrongPrefix : '';
      strip.replaceChildren(h('p', {}, v ? h('b', {}, `${v} `) : null, text || ''), next ? h('button', { type: 'button', class: 'u-btn u-main', dataset: { do: 'on' }, onclick: next[1] }, next[0]) : '');
      return $(strip, 'button');
    },
    end(text) { hand?.cancel(); hand?.button.remove(); hand = null; dim(); lead(text, true); first = false; finish(ctx); },
    strip,
  };
}
// one listener for a screen's own buttons: data-do names the action, data-v its value
const acts = (body, map) => body.addEventListener('click', (e) => { const b = e.target.closest('[data-do]'); if (!b || b.disabled || b.getAttribute('aria-disabled') === 'true' || !map[b.dataset.do]) return; map[b.dataset.do](b.dataset.v, b); });
const b = (act, v, inner, cls = '', o = {}) => `<button type="button" class="${cls}" data-do="${act}" data-v="${esc(v)}"${o.off ? ' aria-disabled="true"' : ''}${o.on == null ? '' : ` aria-pressed="${o.on}"`}${o.r ? ` data-result="${o.r}"` : ''}${o.label ? ` aria-label="${esc(o.label)}"` : ''}>${inner}</button>`;
// coming back shows the learner's own answers, kept in the flags; `end` = the finished state when nothing was kept
const state = (ctx, init, end) => { const kept = ctx.flags.get('st'), st = { ...init, ...(ctx.revisit && !kept ? end : {}), ...(kept ? JSON.parse(JSON.stringify(kept)) : {}) }; return [st, () => ctx.flags.set('st', JSON.parse(JSON.stringify(st)))]; };
const EG = (t) => `<span class="u-eg">${esc(t)}</span>`;

// a second, quieter button beside the strip's main one
const alt = (G, label, fn) => { const x = h('button', { type: 'button', class: 'u-btn u-alt', dataset: { do: 'alt' }, onclick: fn }, label); $(G.strip, 'button')?.before(x); return x; };
// places are set from code: the page's CSP allows no style attributes
const place = (root) => $$(root, '[data-css]').forEach((e) => { e.style.cssText = e.dataset.css; e.removeAttribute('data-css'); });
const rise = (e, d = 0) => { if (e && !reducedMotion()) e.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: d, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' }); };

/* ---------- the personal path (INT-16): silent, set by the eight items of A3 and B4, read by C2, E1 and E4 ----------
   store M5L5_PATH = how many of the eight were right */
export const PATH = 'M5L5_PATH';
export function levelOf(text) { const n = Number(text); return text == null || text === '' || Number.isNaN(n) ? 'core' : n <= 4 ? 'support' : n >= 8 ? 'stretch' : 'core'; }
const pathOf = (ctx) => { // ?level= only with ?review=1 or ?debug=1 (as the kit's own switch)
  const q = new URLSearchParams(location.search), f = (q.has('review') || q.has('debug')) && q.get('level');
  const kept = ctx.flags.get('lv'), lv = f || kept || levelOf(ctx.store.get(PATH)); if (!f && !kept) ctx.flags.set('lv', lv); return lv;
};

// the bill: a printed shop receipt that comes out of a slot (O3, E4). A line is 'what | how much'
const receipt = (S, title, rows, total) => `<section class="rc"><div class="rc-p"><h3>${esc(S.billTitle)}</h3><p class="rc-n">${esc(title)}</p><ul>${rows.map((x) => { const [a, z] = x.split('|'); return `<li><span>${esc(a)}</span><i></i><span>${esc(z)}</span></li>`; }).join('')}</ul><p class="rc-t"><b>${esc(S.totalLabel)}</b><b>${esc(total)}</b></p><div class="rc-c" aria-hidden="true"></div></div></section>`;

/* ---------------------------------------------------------------- O3 twoBills --------------------------------------- */
// one reminder, sent by a fixed rule and by an agent: the same result, then each one's bill prints line by line
const WAY = {
  rule: '<svg class="tb-g" viewBox="0 0 390 150" aria-hidden="true"><path d="M60 75H330"/><circle cx="60" cy="75" r="15"/><circle cx="195" cy="75" r="15"/><circle cx="330" cy="75" r="15"/><circle class="t" r="9" cx="60" cy="75"/></svg>',
  agent: '<svg class="tb-g" viewBox="0 0 390 150" aria-hidden="true"><path d="M50 75H165"/><path class="w" d="M165 75 265 25 345 75"/><path class="w" d="M165 75H345"/><path class="w" d="M165 75 265 125 345 75"/><circle cx="50" cy="75" r="15"/><circle class="w" cx="265" cy="25" r="15"/><circle class="w" cx="265" cy="75" r="15"/><circle class="w" cx="265" cy="125" r="15"/><circle cx="345" cy="75" r="15"/><circle class="a" cx="165" cy="75" r="29"/><circle class="t" r="9" cx="50" cy="75"/></svg>',
};
export const twoBills = base((s) => [s.message, s.ready, s.ways.map((w) => [w.title, w.bill]), s.point], (ctx) => {
  const S = ctx.screen, [st, save] = state(ctx, { on: 0 }, { on: 1 });
  const body = el('<div class="u u-bills"><div class="tb-c"></div></div>'); stage(ctx, 'twoBills', body); const G = guide(ctx, body), C = $(body, '.tb-c');
  const before = (run) => { C.innerHTML = S.ways.map((w) => `<section class="tb-w" data-k="${w.kind}" data-run="${!!run}"><h2>${esc(w.title)}</h2>${WAY[w.kind]}<p>${esc(S.message)}</p></section>`).join(''); };
  const after = (fresh) => {
    C.innerHTML = S.ways.map((w) => `<div class="tb-o" data-fresh="${!!fresh}"><section class="tb-s"><h2>${esc(w.title)}</h2><p>${TICK}${esc(S.sent)}</p></section>${receipt(S, S.billFor, w.bill, w.total)}</div>`).join('');
    const end = () => { G.say(''); G.end(S.done); };
    if (fresh) { G.say(''); G.wait(S.point); later(body, 2500, end); } else end();
  };
  const send = () => { if (st.on || ctx.revisit) return; st.on = 1; save(); if (still(ctx)) { after(false); return; } before(true); G.say(''); G.wait(S.waitLead); later(body, 2100, () => after(true)); };
  if (st.on) { after(false); return; }
  before(false); const on = G.say(S.ready, '', [S.send, send]); G.now(S.lead, on);
});

/* ---------------------------------------------------------------- C1 comic ------------------------------------------ */
// five panels open one by one; a guess waits before the last one; the sixth cell holds the move
export const comic = base((s, { opt }) => [s.panels.map((p) => p.text), s.ask, opt(s.answers.map((a) => a.label)), s.point, s.source], (ctx) => {
  const S = ctx.screen, P = S.panels, [st, save] = state(ctx, { n: 1, a: null }, { n: P.length, a: 1 });
  const body = el(`<div class="u u-comic"><ol class="co-g">${P.map((p, i) => `<li class="co-p" data-n="${i}"></li>`).join('')}</ol><section class="co-m"></section></div>`); stage(ctx, 'comic', body);
  const G = guide(ctx, body), M = $(body, '.co-m');
  const paint = (fresh) => {
    $$(body, '.co-p').forEach((li, i) => {
      const on = i < st.n; if (on && !li.firstChild) li.innerHTML = `<img src="${esc(P[i].img)}" alt="" data-css="object-position:${esc(P[i].at)}"><p>${esc(P[i].text)}</p>`; place(li);
      li.dataset.on = String(on); if (on && fresh && i === st.n - 1 && !reducedMotion()) { li.animate([{ opacity: 0, transform: 'scale(.9) rotate(-1.2deg)' }, { opacity: 1, transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.2,.9,.3,1)' }); $(li, 'img').animate([{ transform: 'scale(1.18)' }, { transform: 'none' }], { duration: 1500, easing: 'cubic-bezier(.2,.7,.3,1)' }); }
    });
    if (st.n < P.length - 1) { M.innerHTML = `<small>${esc(fmt(S.count, { n: st.n, total: P.length }))}</small>${b('next', '', esc(S.next), 'u-btn u-main')}`; G.now(S.lead, $(M, 'button')); return; }
    if (st.a == null) { M.innerHTML = `<h2>${esc(S.ask)}</h2><div class="co-a">${S.answers.map((a, i) => b('guess', i, esc(a.label), 'u-btn')).join('')}</div>`; G.now(S.askLead, $(M, '.co-a')); return; }
    M.innerHTML = `<p class="co-s">${esc(S.answers[st.a].said)}</p><h2>${esc(S.point)}</h2><small>${esc(S.source)}</small>`; if (fresh) rise(M, 700); G.end(S.done);
  };
  acts(body, {
    next: () => { if (ctx.revisit || st.n >= P.length - 1) return; st.n += 1; save(); paint(true); },
    guess: (v) => { if (ctx.revisit || st.a != null) return; st.a = +v; st.n = P.length; save(); ctx.answer({ trackingId: S.tracking[0].id, response: 'ab'[+v], result: 'neutral' }); paint(true); },
  });
  paint(false);
});

/* ---------------------------------------------------------------- D1 pathGame (a game) ------------------------------ */
// write one path for the Service Desk and it holds; write a path for HR questions and every new question breaks it
const W = 1152, H = 346;
const link = (x1, y1, x2, y2) => (Math.abs(y1 - y2) < 1 ? `M${x1} ${y1}H${x2}` : `M${x1} ${y1}C${x1 + (x2 - x1) * 0.55} ${y1} ${x1 + (x2 - x1) * 0.45} ${y2} ${x2} ${y2}`);
export const pathGame = base((s) => [s.order.ask, s.order.steps, s.order.first, s.hr.questions.slice(0, 2).map((q) => q.text), Object.values(s.hr.names), s.hr.stop], (ctx) => {
  const S = ctx.screen, O = S.order, R = S.hr, A = S.agent, Q = R.questions;
  // p: order, ran, two, hr, ok, stuck, built, choice, agent. n = the paths that exist; add = the steps chosen for the one being written
  const [st, save] = state(ctx, { p: 'order', ord: [], n: 0, add: [] }, { p: 'agent', ord: O.steps, n: 6, add: [] });
  const body = el('<div class="u u-path"><section class="pg-c"><svg class="pg-l" viewBox="0 0 1152 346" aria-hidden="true"></svg><div class="pg-n"></div><div class="pg-t"></div></section></div>'); stage(ctx, 'pathGame', body);
  const G = guide(ctx, body), C = $(body, '.pg-c'), L = $(body, '.pg-l'), N = $(body, '.pg-n'), T = $(body, '.pg-t'); let busy = false, trip = 0;
  const go = (p) => { st.p = p; save(); };
  const node = (id, x, y, w, hh, text, k = '') => `<div class="pg-b" data-id="${id}" data-k="${k}" data-css="left:${x}px;top:${y}px;width:${w}px;height:${hh}px"><span>${esc(text)}</span></div>`;
  const line = (id, d, k = '') => `<path data-id="${id}" data-k="${k}" d="${d}"/>`;
  const nodeOf = (id) => $(N, `[data-id="${id}"]`), lineOf = (id) => $(L, `[data-id="${id}"]`);
  // a light travels along the lines; every step it reaches lights up
  const travel = async (ids, reach) => {
    const me = ++trip; $$(C, '.pg-dot').forEach((x) => x.remove()); const dot = h('i', { class: 'pg-dot' }), gone = () => me !== trip || !body.isConnected; C.append(dot);
    for (const id of ids) {
      const p = lineOf(id); if (!p) continue; const len = p.getTotalLength(), frames = Array.from({ length: 13 }, (_, i) => { const q = p.getPointAtLength((len * i) / 12); return { transform: `translate(${q.x - 11}px, ${q.y - 11}px)` }; });
      await dot.animate(frames, { duration: Math.max(330, Math.min(620, len * 2.4)), easing: 'ease-in-out', fill: 'forwards' }).finished.catch(() => {}); if (gone()) return false;
      p.dataset.k = 'on'; reach?.(id); await new Promise((r) => setTimeout(r, 170)); if (gone()) return false;
    }
    dot.remove(); return true;
  };
  const light = (id, k = 'ok') => { const x = nodeOf(id); if (x) x.dataset.k = k; };

  /* part 1: one path for the Service Desk */
  const X = (i) => 340 + i * 206;
  const wrongAt = () => (st.ord[0] !== 'Draft' ? 0 : st.ord[1] !== 'Approval' ? 1 : -1);
  const orderBoard = (cy, reqs, k) => {
    const ys = reqs.length === 1 ? [cy] : [cy - 92, cy, cy + 92];
    N.innerHTML = reqs.map((t, i) => node(`q${i}`, 24, ys[i] - 31, 262, 62, t, 'q')).join('') + node('s0', X(0), cy - 38, 156, 76, O.first, k)
      + [0, 1, 2].map((i) => (st.ord[i] ? node(`s${i + 1}`, X(i + 1), cy - 38, 156, 76, st.ord[i], k) : node(`s${i + 1}`, X(i + 1), cy - 38, 156, 76, '', 'slot'))).join(''); place(N);
    L.innerHTML = reqs.map((_, i) => line(`q${i}`, link(286, ys[i], X(0), cy), k === 'ok' && reqs.length > 1 ? 'on' : '')).join('') + [0, 1, 2].filter((i) => st.ord[i]).map((i) => line(`s${i}`, link(X(i) + 156, cy, X(i + 1), cy), k === 'ok' ? 'on' : '')).join('');
  };
  const order = () => {
    orderBoard(128, [O.ask], 'set');
    T.hidden = false; T.innerHTML = `<b>${esc(O.trayTitle)}</b><div>${O.tray.map((s) => b('step', s, esc(s), 'pg-s', { off: st.ord.includes(s) })).join('')}</div>`;
    if (st.ord.length < 3) { G.say(''); G.now(O.lead, $(T, 'div')); return; }
    const on = G.say(O.full, '', [O.run, runOne]); G.now(O.runLead, on);
  };
  const stopped = () => { // the first step that cannot work yet
    const w = wrongAt(), k = w === 0 ? st.ord[0] : st.ord.slice(0, 2).join(); for (let i = 0; i <= w; i += 1) light(`s${i}`); light(`s${w + 1}`, 'no'); ['q0', 's0', 's1', 's2'].forEach((id, i) => { lineOf(id).dataset.k = i <= w ? 'on' : i === w + 1 ? 'no' : ''; });
    const on = G.say(O.wrong[k], 'no', [O.back, () => { st.ord = st.ord.slice(0, w); save(); order(); }]); G.now(O.fixLead, on);
  };
  const ran = () => { orderBoard(128, [O.ask], 'ok'); L.querySelectorAll('path').forEach((p) => { p.dataset.k = 'on'; }); T.hidden = true; const on = G.say(O.more, 'yes', [O.runMore, runTwo]); G.now(O.moreLead, on); };
  async function runOne() {
    if (busy || ctx.revisit) return; busy = true; const w = wrongAt(); G.say(''); G.wait(O.wait);
    if (!reducedMotion()) { const ids = ['q0', 's0', 's1', 's2'].slice(0, w < 0 ? 4 : w + 2); if (!(await travel(ids, (id) => { const i = id === 'q0' ? 0 : +id[1] + 1; light(`s${i}`, w >= 0 && i === w + 1 ? 'no' : 'ok'); }))) return; }
    busy = false; if (w >= 0) { stopped(); return; } go('ran'); ran();
  }
  const two = () => { orderBoard(173, [O.ask, ...O.others], 'ok'); T.hidden = true; const on = G.say(O.point, 'yes', [O.next, () => { st.n = 1; go('hr'); hr(); }]); G.now(O.pointLead, on); };
  async function runTwo() {
    if (busy || ctx.revisit) return; busy = true; go('two'); orderBoard(173, [O.ask, ...O.others], 'ok'); T.hidden = true; G.say(''); G.wait(O.wait);
    if (!reducedMotion()) for (const q of ['q1', 'q2']) { rise(nodeOf(q)); if (!(await travel([q, 's0', 's1', 's2'], (id) => { const x = nodeOf(id === 'q1' || id === 'q2' ? 's0' : `s${+id[1] + 1}`); x?.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.07)' }, { transform: 'scale(1)' }], { duration: 260 }); }))) return; }
    busy = false; two();
  }

  /* part 2: a path for every kind of HR question */
  const NX = (i) => 380 + i * 176, NW = 154;
  // rows: the paths that are written, and the one on the table (open: its steps so far, stop: where it breaks)
  const rows = (n, open, idle) => { // idle: written, not run yet
    const k = idle ? '' : 'on';
    const list = Q.slice(0, n).map((q, i) => ({ q, i, path: q.path, ok: true })); if (open) list.push({ q: Q[n], i: n, path: open.path, ok: false, stop: open.stop });
    const area = T.hidden ? H : 266, gap = Math.min(76, (area - 14) / list.length), hh = Math.min(56, gap - 9), top = (area - gap * list.length) / 2, cy = (i) => top + gap * i + gap / 2, ay = top + (gap * Math.max(1, n)) / 2;
    C.dataset.rows = String(list.length);
    N.innerHTML = list.map((r) => node(`q${r.i}`, 24, cy(r.i) - hh / 2, 306, hh, r.q.text, 'q') + r.path.map((s, j) => node(`r${r.i}.${j}`, NX(j), cy(r.i) - hh / 2, NW, hh, R.names[s], idle ? 'set' : 'ok')).join('') + (r.stop ? node('stop', NX(r.path.length), cy(r.i) - hh / 2, NW, hh, R.noStep, 'no') : '')).join('') + node('ans', 1000, ay - 38, 126, 76, R.answer, idle ? 'set' : 'ok'); place(N);
    L.innerHTML = list.map((r) => { const y = cy(r.i), seg = [...r.path.map((_, j) => line(`l${r.i}.${j}`, link(j ? NX(j - 1) + NW : 330, y, NX(j), y), k))];
      const end = r.path.length ? NX(r.path.length - 1) + NW : 330; if (r.ok) seg.push(line(`e${r.i}`, `M${end} ${y}H890${link(890, y, 1000, ay).replace(/^M[\d.]+ [\d.]+/, '')}`, k)); else if (r.stop) seg.push(line('stop', link(end, y, NX(r.path.length), y), 'no')); return seg.join(''); }).join('');
  };
  const run1 = async (i, stop) => { // question i runs; stop = it ends at the red step
    if (reducedMotion()) return true; const ids = [...L.querySelectorAll(`[data-id^="l${i}."]`)].map((p) => p.dataset.id), last = stop ? 'stop' : `e${i}`, keep = [...ids, last];
    keep.forEach((id) => { const p = lineOf(id); if (p) p.dataset.k = ''; }); const red = nodeOf('stop'); if (stop) red.style.visibility = 'hidden';
    return travel(keep, (id) => { light(id[0] === 'e' ? 'ans' : id.replace('l', 'r')); if (id === 'stop') { red.style.visibility = ''; lineOf('stop').dataset.k = 'no'; red.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], { duration: 300 }); } });
  };
  const tray = () => { T.hidden = false; T.innerHTML = `<b>${esc(R.trayTitle)}</b><div>${Object.entries(R.names).map(([k, v]) => b('need', k, esc(v), 'pg-s', { off: st.add.includes(k) })).join('')}</div>`; };
  const paths = (n) => (n === 1 ? R.countOne : fmt(R.count, { n }));
  const hr = () => { T.hidden = true; rows(1, null, true); const on = G.say(paths(1) + '.', '', [R.run, async () => { if (busy || ctx.revisit) return; busy = true; G.say(''); G.wait(R.wait); if (!(await run1(0))) return; busy = false; go('ok'); ok(); }]); G.now(R.runLead, on); };
  const ok = () => { T.hidden = true; rows(st.n); const on = G.say(st.n === 1 ? R.firstOk : `${R.works} ${paths(st.n)}.`, 'yes', [R.again, arrive]); G.now(R.againLead, on); };
  async function arrive() { // the next question comes in and gets stuck
    if (busy || ctx.revisit) return; busy = true; const i = st.n; st.add = i === 1 ? ['leave'] : []; go('stuck'); tray(); $$(T, 'button').forEach((x) => x.setAttribute('aria-disabled', 'true')); rows(i, { path: st.add, stop: true }); rise(nodeOf(`q${i}`)); G.say(''); G.wait(R.wait);
    if (!(await run1(i, true))) return; busy = false; stuck();
  }
  const stuck = (note) => { tray(); rows(st.n, { path: st.add, stop: true }); G.say(note || Q[st.n].stop, 'no'); G.now(R.addLead, $(T, 'div')); };
  const need = (v) => {
    if (busy || ctx.revisit || st.p !== 'stuck' || st.add.includes(v)) return; const q = Q[st.n];
    if (!q.path.includes(v)) { G.say(q.extra[v], 'no'); const x = $(T, `[data-v="${v}"]`); if (!reducedMotion()) x.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], { duration: 260 }); return; }
    st.add = q.path.filter((s) => s === v || st.add.includes(s)); if (st.add.length < q.path.length) { save(); stuck(q.missing[v]); $(T, '.pg-s:not([aria-disabled="true"])')?.focus({ preventScroll: true }); return; }
    st.n += 1; st.add = []; go(st.n < 4 ? 'ok' : 'choice'); if (st.n < 4) { ok(); run1(st.n - 1); } else { choice(); run1(3); }
  };
  const choice = (fresh) => { // write another path, or let an agent choose
    T.hidden = true; const more = st.n < Q.length; rows(st.n, more ? { path: [], stop: true } : null); if (fresh) { rise(nodeOf(`q${st.n - 1}`)); run1(st.n - 1); } rise(more && nodeOf(`q${st.n}`), 900);
    const on = G.say(R.choice[st.n - 4], '', [R.agent, () => { if (ctx.revisit) return; go('agent'); agent(true); }]); let other = null;
    if (more) other = alt(G, fmt(R.write, { n: st.n + 1 }), () => { if (ctx.revisit) return; st.n += 1; save(); choice(true); });
    if (other) on.classList.remove('u-main'); G.now(R.choiceLead, [other, on]);
  };

  /* part 3: the agent chooses the step */
  const agent = async (fresh) => {
    T.hidden = true; C.dataset.rows = 'agent'; const keys = Object.keys(R.names), sy = (i) => 28 + i * 77;
    N.innerHTML = node('any', 24, 133, 244, 80, A.any, 'q') + node('ag', 326, 118, 148, 110, A.name, 'ag') + keys.map((k, i) => node(k, 548, sy(i), 190, 58, R.names[k], '')).join(''); place(N);
    L.innerHTML = line('in', link(268, 173, 326, 173), 'on') + keys.map((k, i) => line(k, link(474, 173, 548, sy(i) + 29))).join('');
    $(C, '.pg-w')?.remove(); const card = el(`<section class="pg-w"><h2>${esc(A.title)}</h2><ul>${A.reasons.map((r) => `<li>${TICK}<span>${esc(r)}</span></li>`).join('')}</ul><p>${esc(A.note)}</p></section>`);
    const end = () => { C.append(card); if (fresh) rise(card); G.say(A.point); G.end(S.done); };
    const last = A.show.at(-1), rest = () => { $(nodeOf('any'), 'span').textContent = Q[last].text; keys.forEach((k) => { const on = Q[last].path.includes(k); light(k, on ? 'ok' : ''); lineOf(k).dataset.k = on ? 'on' : ''; }); end(); }; // one question stays lit
    if (!fresh || still(ctx)) { rest(); return; }
    G.say(''); G.wait(A.wait); await new Promise((r) => setTimeout(r, 900));
    for (const i of A.show) {
      if (!body.isConnected) return; keys.forEach((k) => { light(k, ''); lineOf(k).dataset.k = ''; }); $(nodeOf('any'), 'span').textContent = Q[i].text;
      if (!(await travel(['in']))) return; nodeOf('ag').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.08)' }, { transform: 'scale(1)' }], { duration: 320 });
      for (const k of Q[i].path) if (!(await travel([k], () => light(k)))) return; await new Promise((r) => setTimeout(r, 800));
    }
    if (body.isConnected) rest();
  };

  acts(body, { step: (v) => { if (busy || ctx.revisit || st.p !== 'order' || st.ord.length > 2) return; st.ord.push(v); save(); order(); if (!reducedMotion()) nodeOf(`s${st.ord.length}`).animate([{ transform: 'scale(.7)', opacity: 0 }, { transform: 'scale(1.05)', opacity: 1, offset: 0.7 }, { transform: 'none' }], { duration: 300 }); $(T, '.pg-s:not([aria-disabled="true"])')?.focus({ preventScroll: true }); }, need });
  ({ order, ran, two, hr, ok, stuck: () => stuck(), choice: () => choice(), agent: () => agent(false) })[st.p]();
});

/* ---------------------------------------------------------------- E4 takeAway --------------------------------------- */
// a request goes in, the solution is a tower of parts, a filled form comes out: take the top part off and see if the form is still right;
// the bill gets shorter; one part too many, and it goes back. k = parts taken off; back = the last one was put back; g = the stretch prediction
export const takeAway = base((s) => [s.from, s.request, s.parts.map((p) => p.text), s.take, s.formTitle, s.right, s.filled, s.approve, s.billTitle, s.steps[0].bill, s.steps[0].total], (ctx) => {
  const S = ctx.screen, lv = pathOf(ctx), V = S.paths?.[lv] || {}, last = S.steps.length - 1, [st, save] = state(ctx, { k: 0, back: 0, g: null }, { k: last - 1, back: 1, g: last - 1 });
  const body = el(`<div class="u u-tower"><section class="tw-q"><small>${esc(S.from)}</small><p>${esc(S.request)}</p></section><ol class="tw-t"></ol><i class="tw-a" aria-hidden="true">${ic('arrow-right', 38)}</i><section class="tw-m"></section><div class="tw-b"></div></div>`); stage(ctx, 'takeAway', body); const G = guide(ctx, body); let busy = false;
  const move = (e, frames, o) => (e && !reducedMotion() ? e.animate(frames, { fill: 'backwards', easing: 'cubic-bezier(.2,.8,.3,1)', ...o }) : null);
  const say = (name, text, kind) => { G.say(text, kind); $(G.strip, 'p').prepend(h('b', {}, `${name}: `)); }; // the version's name first
  const paint = (fresh) => {
    const { k } = st, X = S.steps[k], asking = V.guess && st.g == null;
    $(body, '.tw-t').innerHTML = S.parts.map((p, i) => {
      const inner = `${ic(p.icon, 26)}<b>${esc(p.text)}</b>`;
      if (i < k) return `<li data-s="off">${i === last - 1 ? b('back', i, `${inner}<span>${esc(S.putBack)}</span>`, 'tw-p') : `<div class="tw-p">${inner}</div>`}</li>`;
      if (asking && i < last) return `<li data-s="on" data-i="${i}">${b('g', i, inner, 'tw-p')}</li>`;
      if (i === k && !st.back && i < last) return `<li data-s="on" data-i="${i}">${b('take', i, `${inner}<span>${esc(S.take)}</span>`, 'tw-p')}</li>`;
      return `<li data-s="on" data-i="${i}"><div class="tw-p">${inner}${st.back ? `<em>${TICK}${esc(S.needed)}</em>` : ''}</div></li>`;
    }).join('');
    const M = $(body, '.tw-m'); M.dataset.ok = String(!!X.ok);
    M.innerHTML = `<h2>${esc(S.formTitle)}<strong>${X.ok ? TICK : CROSS}${esc(X.ok ? S.right : S.empty)}</strong></h2><dl>${S.filled.map(([a, z]) => `<div><dt>${esc(a)}</dt><dd>${X.ok ? `<span>${esc(z)}</span>` : '<span>?</span>'}</dd></div>`).join('')}</dl><p>${ic('person', 24)}${esc(X.ok ? S.approve : S.stuck)}</p>`;
    $(body, '.tw-b').innerHTML = receipt(S, S.billFor, X.bill, X.total);
    if (fresh) { // the request goes in, passes the parts that are left, and the form fills in; the new bill is printed
      move($(body, '.tw-q p'), [{ transform: 'translateX(-40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380 });
      $$(body, '[data-s="on"] .tw-p').forEach((e, i) => move(e, [{ filter: 'none' }, { filter: 'brightness(1.16) drop-shadow(0 0 10px rgba(90,179,170,.9))' }, { filter: 'none' }], { duration: 420, delay: 380 + i * 200 }));
      $$(M, 'dd span').forEach((e, i) => move(e, [{ opacity: 0, transform: 'translateX(-14px)' }, { opacity: 1, transform: 'none' }], { duration: 300, delay: 1000 + i * 260 }));
      move($(M, 'strong'), [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1.2)', opacity: 1, offset: 0.7 }, { transform: 'none' }], { duration: 400, delay: 1800 }); $(body, '.rc').dataset.fresh = 'true';
    }
    if (st.back) { say(X.name, S.point, 'yes'); G.end(S.done); return; }
    if (asking) { G.say(V.guess); G.now(V.guessLead, $(body, '.tw-t'), $(body, '[data-i="0"] button')); return; }
    if (k === last) { say(X.name, !V.guess || st.g === last - 1 ? X.say : V.guessWrong, 'no'); if (V.guess && st.g === last - 1) $(G.strip, 'p').prepend(V.guessRight); G.now(S.failLead, $(body, '[data-do="back"]')); return; }
    say(X.name, V.hint && k === last - 1 ? V.hint : X.say, k ? 'yes' : ''); G.now(k ? S.moreLead : S.lead, $(body, '[data-do="take"]'));
  };
  acts(body, {
    take: async (v, e) => { // the part is lifted off the tower
      if (busy || ctx.revisit) return; busy = true;
      await move(e, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-26px) rotate(-2deg)', opacity: 1, offset: 0.4 }, { transform: 'translate(-90px, -70px) rotate(-9deg)', opacity: 0 }], { duration: 520, fill: 'forwards' })?.finished.catch(() => {});
      busy = false; if (!body.isConnected) return; st.k += 1; save(); paint(true);
    },
    back: () => { if (busy || ctx.revisit) return; st.k = last - 1; st.back = 1; save(); paint(true); move($(body, `[data-i="${last - 1}"] .tw-p`), [{ transform: 'translateY(-60px)', opacity: 0 }, { transform: 'translateY(5px)', opacity: 1, offset: 0.75 }, { transform: 'none' }], { duration: 480 }); },
    g: (v) => { if (ctx.revisit) return; st.g = +v; save(); paint(false); },
  });
  paint(false);
});
