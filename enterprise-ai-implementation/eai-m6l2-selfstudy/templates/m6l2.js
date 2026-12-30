// EAI M6 L2: this lesson's own screen types (plan approved by Noy, 28 Dec 2026; planning/BOARD.md).
// The shared way of working is M6 L1's: at every moment one line says what to do now (guide), the strip at the foot says what happened.
// Every word comes from content/m6l2.json (planning/build-content.mjs).
import { h, reducedMotion } from '../src/util.js?v=0af0ed89';
import { frame } from '../src/templates/stage.js?v=0af0ed89';
import { icon } from '../src/icons.js?v=0af0ed89';

/* ---------------------------------------------------------------- small helpers (as in M5 L5) ----------------------- */
const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const $ = (r, s) => r.querySelector(s);
const $$ = (r, s) => [...r.querySelectorAll(s)];
const fmt = (t, o) => Object.entries(o).reduce((s, [k, v]) => s.replaceAll(`{${k}}`, String(v)), String(t ?? ''));
const finish = (ctx) => { ctx.complete(); ctx.unlockNext({ focus: false }); };
const ground = (screen) => ({ kind: screen?.ground?.kind || 'dots' });
const base = (words, mount) => ({ scene: () => 'focus', ground, words: (s, tools) => words(s, tools).flat(3).filter((x) => typeof x === 'string' && x), mount });
const stage = (ctx, name, body) => frame(ctx, name, { kind: 'stage', head: { action: ctx.screen.lead || ' ' }, body, feedback: null });
const ic = (name, size = 24, cls = '') => icon(name, { size, className: cls }).outerHTML;
const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
const CROSS = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"><path d="M6.500 6.500l11 11M17.500 6.500l-11 11"/></svg>';
const mid = (e, x = 0.5, y = 0.5) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width * x, y: r.top + r.height * y }; };
const still = (ctx) => ctx.revisit || reducedMotion();
const later = (body, ms, fn) => setTimeout(() => { if (body.isConnected) fn(); }, ms);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// guide(): now() = what to do now and what the hand shows; say() = the strip at the foot; end() = done
function guide(ctx, body) {
  let live = null, first = true, hand = null;
  // a thing to drag: { carry: element, to: (point) => point }; the hand stops before any place, so it never shows an answer
  // { over: element, y } = along the middle of it, not its lower edge (the calendar has its legend there)
  const steps = () => (live?.over ? (live.over.isConnected ? [{ point: () => mid(live.over, 0.06, live.y), sweep: true, hold: 60 }, { point: () => mid(live.over, 0.94, live.y), sweep: true, slow: true, hold: 500 }] : []) : live?.carry ? (live.carry.isConnected ? [{ point: () => mid(live.carry), carry: live.carry, hold: 200 }, { point: () => live.to(mid(live.carry)), sweep: true, slow: true, hold: 500 }] : []) : !live?.isConnected ? [] : live.matches('button, a, input, textarea') ? [{ el: live, tap: () => {}, hold: 700 }]
    : [{ point: () => mid(live, 0.06, 1), sweep: true, hold: 60 }, { point: () => mid(live, 0.94, 1), sweep: true, slow: true, hold: 500 }]);
  const showHand = () => { if (hand || ctx.revisit) return; hand = ctx.ghost({ type: 'open', steps, restore: () => {} }); $(ctx.zones.main, '.w-head-tools')?.append(hand.button); };
  const noHand = () => { hand?.cancel(); hand?.button.remove(); hand = null; };
  const strip = h('div', { class: 'u-res', 'aria-live': 'polite', dataset: { on: 'false' } }); body.append(strip); body.tabIndex = -1;
  // a button that was just redrawn never leaves the keyboard nowhere
  body.addEventListener('click', () => setTimeout(() => { if (body.isConnected && (!document.activeElement || document.activeElement === document.body)) body.focus({ preventScroll: true }); }, 0));
  const lead = (t, done) => { const p = $(ctx.zones.main, '.w-head-action'); if (!p) return; if (p.textContent !== t) { p.textContent = t; if (!first && !reducedMotion()) p.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 380, easing: 'ease-out' }); } p.dataset.done = String(!!done); };
  return {
    now(text, on = null) { lead(text, false); if (ctx.revisit) return; live = on; if (live) showHand(); if (hand) hand.button.disabled = !live; first = false; ctx.need(ctx.screen.need); },
    wait(text) { live = null; if (hand) hand.button.disabled = true; lead(text, false); first = false; },
    say(text, kind = '', next = null) {
      strip.dataset.on = String(!!text); strip.dataset.k = kind;
      const v = kind === 'right' ? ctx.ui.feedback.correctPrefix : kind === 'wrong' ? ctx.ui.feedback.wrongPrefix : '';
      strip.replaceChildren(h('p', {}, v ? h('b', {}, `${v} `) : null, text || ''), next ? h('button', { type: 'button', class: 'u-btn u-main', dataset: { do: 'on' }, onclick: next[1] }, next[0]) : '');
      return $(strip, 'button');
    },
    end(text) { noHand(); lead(text, true); first = false; finish(ctx); },
    strip,
  };
}
// one listener for a screen's own buttons: data-do names the action, data-v its value
const acts = (body, map) => body.addEventListener('click', (e) => { const b = e.target.closest('[data-do]'); if (!b || b.disabled || b.getAttribute('aria-disabled') === 'true' || !map[b.dataset.do]) return; map[b.dataset.do](b.dataset.v, b); });
const b = (act, v, inner, cls = '', o = {}) => `<button type="button" class="${cls}" data-do="${act}" data-v="${esc(v)}"${o.off ? ' aria-disabled="true"' : ''}${o.on == null ? '' : ` aria-pressed="${o.on}"`}${o.r ? ` data-result="${o.r}"` : ''}${o.label ? ` aria-label="${esc(o.label)}"` : ''}>${inner}</button>`;
// coming back shows the learner's own answers, kept in the flags; `end` = the finished state when nothing was kept
const state = (ctx, init, end) => { const kept = ctx.flags.get('st'), st = { ...init, ...(ctx.revisit && !kept ? end : {}), ...(kept ? JSON.parse(JSON.stringify(kept)) : {}) }; return [st, () => ctx.flags.set('st', JSON.parse(JSON.stringify(st)))]; };
// places are set from code: the page's CSP allows no style attributes
const place = (root) => $$(root, '[data-css]').forEach((e) => { e.style.cssText = e.dataset.css; e.removeAttribute('data-css'); });
const rise = (e, d = 0) => { if (e && !reducedMotion()) e.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: d, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' }); };
const pop = (e, d = 0) => { if (e && !reducedMotion()) e.animate([{ transform: 'scale(.6)', opacity: 0 }, { transform: 'scale(1.06)', opacity: 1, offset: 0.7 }, { transform: 'none' }], { duration: 340, delay: d, fill: 'backwards' }); };
const abc = (i) => 'abcdefghij'[i];
const slot = (root, sel, v) => { const x = $(root, sel); x.innerHTML = v; place(x); return x; };

// a voice the learner starts by a click; one at a time, silent when the screen goes
const voice = () => { const a = new Audio(); a.preload = 'none'; return { play(src) { if (!src) return; a.src = src; a.currentTime = 0; a.play().catch(() => {}); }, stop() { a.pause(); } }; };

// onPhoto(): marks sit on the photo's own pixels (LAY-47). The photo covers the window, and windows have many shapes, so the
// place is worked out from where the photo really is, again on every frame in which it moved.
//   find() -> the element that carries the photo; at = its background-position in y (0 to 1);
//   put(p, s): p(x, y) turns photo pixels into the body's own pixels, s = the photo's scale
function onPhoto(body, find, at, put, [w, hh] = [1344, 768]) {
  let was = '', raf = 0, bg = null;
  const go = () => {
    if (!bg?.isConnected) bg = find(); if (!bg) return; const g = bg.getBoundingClientRect(), r = body.getBoundingClientRect(); if (!r.width || !g.width) return;
    const key = [g.left, g.top, g.width, g.height, r.left, r.top, r.width].map((n) => n.toFixed(1)).join(); if (key === was) return; was = key;
    const k = r.width / body.offsetWidth, s = Math.max(g.width / w, g.height / hh) / k, x0 = (g.left - r.left) / k + (g.width / k - w * s) * 0.5, y0 = (g.top - r.top) / k + (g.height / k - hh * s) * at;
    put((x, y) => [x0 + x * s, y0 + y * s], s);
  };
  const follow = () => { if (!body.isConnected && was) return; go(); raf = requestAnimationFrame(follow); }; follow();
  return { again() { was = ''; go(); }, stop() { cancelAnimationFrame(raf); } };
}
// photoLayer(): a scene of this screen's own. The photo keeps one size on every window, so people and rooms never run under the
// cards; a wider window gets the dark of the room on both sides. o = { w, h, s: scale, y: top }
function photoLayer(ctx, src, o) {
  const e = el('<div class="pl" aria-hidden="true"><i></i><u></u></div>'), i = e.firstChild, W = o.w * o.s;
  i.style.cssText = `width:${W}px;height:${o.h * o.s}px;top:${o.y}px;margin-left:${-W / 2}px;background-image:url("${src}")`; e.style.setProperty('--pl', `${W}px`); ctx.zones.main.prepend(e); return i;
}

/* ---------- the personal path (INT-16): silent, set by the nine items of A3, A4 and B4, read by C3, D3, E3 and F3 ----------
   store M6L2_PATH = how many of the nine were right */
export const PATH = 'M6L2_PATH';
export function levelOf(text) { const n = Number(text); return text == null || text === '' || Number.isNaN(n) ? 'core' : n <= 4 ? 'support' : n >= 8 ? 'stretch' : 'core'; }
export const pathOf = (ctx) => { // ?level= only with ?review=1 or ?debug=1 (as the kit's own switch)
  const q = new URLSearchParams(location.search), f = (q.has('review') || q.has('debug')) && q.get('level');
  const kept = ctx.flags.get('lv'), lv = f || kept || levelOf(ctx.store.get(PATH)); if (!f && !kept) ctx.flags.set('lv', lv); return lv;
};

export { esc, el, $, $$, fmt, finish, base, stage, ic, TICK, CROSS, later, wait, still, guide, acts, b, state, place, rise, pop, abc, slot, voice, onPhoto, photoLayer };

/* ---------------------------------------------------------------- O3 seasons: the window and the board --------------- */
// the board on the desk stays green while the months pass in the window; the vendor's message waits in the inbox all along
const MAIL = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.500 7 8.500 6.500L20.500 7"/></svg>';
export const seasons = base((s) => [s.board, s.days[0].month, s.days[0].day, s.labels, s.go], (ctx) => {
  const S = ctx.screen, D = S.days, last = D.length - 1, [st, save] = state(ctx, { i: 0, mail: false }, { i: last, mail: true }); let busy = false;
  const body = el('<div class="u u-seasons"><section class="se-m" aria-live="polite"></section><aside class="se-c"><div class="se-d"></div><div class="se-g"></div></aside></div>'); stage(ctx, 'seasons', body);
  const G = guide(ctx, body), M = $(body, '.se-m'), C = $(body, '.se-d'), first = photoLayer(ctx, S.photo.src, S.layer);
  const skies = S.skies.map((src, k) => { if (!k) return first; const c = first.cloneNode(); c.style.backgroundImage = `url("${src}")`; c.style.opacity = '0'; first.parentElement.insertBefore(c, first.nextSibling); return c; });
  const pin = onPhoto(body, () => first, 0, (p, s) => { const [x, y, w, hh] = S.monitor, [X, Y] = p(x, y); Object.assign(M.style, { left: `${X}px`, top: `${Y}px`, width: `${w * s}px`, height: `${hh * s}px` }); });
  const board = (i) => {
    const d = D[i], down = !!d.failed; skies.forEach((e, k) => { e.style.opacity = k === d.sky || !k ? '1' : '0'; });
    C.innerHTML = `<small>${esc(d.month)}</small><b>${esc(d.day)}</b>`;
    const mail = `${MAIL}<b>${d.mail}</b>`;
    M.innerHTML = `<header><h2>${esc(S.board)}</h2>${i === last ? b('mail', '', mail, 'se-i', { label: fmt(S.inbox, { n: d.mail }) }) : `<span class="se-i">${mail}</span>`}</header><p class="se-s" data-k="${down ? 'no' : 'ok'}"><i></i>${esc(down ? S.down : S.up)}</p><dl><div><dt>${esc(S.labels[0])}</dt><dd>${d.runs}</dd></div><div><dt>${esc(S.labels[1])}</dt><dd>${d.failed || 0}</dd></div></dl>`;
  };
  const paint = (fresh) => {
    board(st.i); const g = $(body, '.se-g');
    g.innerHTML = st.i < last ? b('go', '', esc(S.go), 'u-btn u-main') : '';
    if (st.mail) {
      const e = S.email; M.innerHTML = `<header><h2>${esc(S.inboxTitle)}</h2><span>${esc(e.count)}</span></header><p class="se-f">${esc(e.from)}</p><p class="se-t">${esc(e.title)}</p><p>${esc(e.text)}</p><p class="se-w">${esc(e.waited)}</p>`;
      if (fresh) $$(M, 'p').forEach((x, i) => rise(x, i * 220)); G.say(S.point, 'yes'); if (fresh) rise(G.strip, 1100); G.end(S.done); return;
    }
    if (st.i === last) { if (fresh) pop($(M, '.se-s'), 200); G.now(S.mailLead, $(M, 'button.se-i')); } else G.now(st.i ? S.moreLead : S.lead, $(g, 'button'));
  };
  const go = async () => { // the calendar turns page by page to the next stop
    busy = true; const to = S.halts.find((x) => x > st.i); $(body, '.se-g').innerHTML = ''; G.wait(S.passing);
    if (!reducedMotion()) for (let i = st.i + 1; i < to; i += 1) { board(i); C.animate([{ transform: 'rotateX(70deg)', opacity: 0.4 }, { transform: 'none', opacity: 1 }], { duration: 300, easing: 'ease-out' }); await wait(560); if (!body.isConnected) return; }
    st.i = to; save(); busy = false; paint(true); $(body, st.i === last ? 'button.se-i' : '.se-g button')?.focus({ preventScroll: true });
  };
  acts(body, { go: () => { if (busy || ctx.revisit) return; go(); }, mail: () => { if (busy || ctx.revisit || st.mail) return; st.mail = true; save(); paint(true); } });
  paint(); return { unmount() { pin.stop(); } };
});

/* ---------------------------------------------------------------- C3 serviceDesk (the game) -------------------------- */
// the wall screen of a service desk. Five decisions; every wrong one moves the clock and shows its price, and the learner goes back.
// The track gives a step its name only after it is done, so it never tells what to do next
const mins = (t) => { const [a, c] = t.split(':').map(Number); return a * 60 + c; };
const hhmm = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(Math.round(m) % 60).padStart(2, '0')}`;
export const serviceDesk = base((s, { opt }) => [s.start.left.label, s.start.left.state[1], s.start.left.lines, s.start.right.label, s.start.right.rows.map((r) => r[1]), opt(s.steps[0].options.map((o) => o.text))], (ctx) => {
  const S = ctx.screen, X = S.steps, lv = pathOf(ctx), [st, save] = state(ctx, { i: 0, p: 'ask', a: null }, { i: X.length, p: 'end', a: null }); let busy = false;
  const body = el('<div class="u u-desk"><section class="sd-w" aria-live="polite"><div class="sd-p"></div><div class="sd-p"></div><b class="sd-k" role="timer" aria-live="off"></b></section><div class="sd-c"></div><ol class="sd-t"></ol></div>'); stage(ctx, 'serviceDesk', body);
  const G = guide(ctx, body), W = $(body, '.sd-w'), K = $(body, '.sd-k'), C = $(body, '.sd-c'), [L, R] = $$(body, '.sd-p'); G.strip.hidden = true;
  const bg = photoLayer(ctx, S.photo.src, S.layer), pin = onPhoto(body, () => bg, 0, (p, s) => { const [x, y, w, hh] = S.wall, [X0, Y0] = p(x, y); Object.assign(W.style, { left: `${X0}px`, top: `${Y0}px`, width: `${w * s}px`, height: `${hh * s}px` }); });
  const panel = (e, d) => { e.innerHTML = `<h2>${esc(d.label)}</h2>${d.big ? `<p class="sd-n" data-k="${d.big[1]}">${esc(d.big[0])}</p>` : ''}${d.state ? `<p class="sd-s" data-k="${d.state[0]}"><i></i>${esc(d.state[1])}</p>` : ''}${(d.lines || []).map((t) => `<p>${esc(t)}</p>`).join('')}${d.rows ? `<ul>${d.rows.map(([id, t, k]) => `<li data-k="${k || ''}"><b>${esc(id)}</b><span>${esc(t)}</span></li>`).join('')}</ul>` : ''}${d.more ? `<p class="sd-m">${esc(d.more)}</p>` : ''}`; };
  const scene = (d, time) => { panel(L, d.left); panel(R, d.right); K.textContent = time; };
  const now = () => (st.i ? X[st.i - 1].after : S.start), options = (x) => (lv === 'stretch' && x.extra ? [...x.options, x.extra] : x.options);
  const track = () => { $(body, '.sd-t').innerHTML = [S.first, ...X.map((x) => x.name)].map((n, k) => { const did = k <= st.i; return `<li data-k="${did ? 'done' : k === st.i + 1 ? 'now' : ''}">${did ? `${TICK}<span>${esc(n)}</span>` : k === st.i + 1 ? `<b>${k + 1}</b><span>${esc(S.move)}</span>` : `<b>${k + 1}</b>`}</li>`; }).join(''); };
  // the clock runs to a time, and what went wrong meanwhile comes in line by line
  const run = async (from, to) => {
    const bad = $$(R, 'li[data-k="new"], .sd-m'); if (reducedMotion() || from === to || !/^\d/.test(to)) { K.textContent = to; return; }
    const a = mins(from), z = mins(to), dur = 500 + bad.length * 330, t0 = performance.now(); bad.forEach((e, i) => rise(e, 200 + i * 330));
    await new Promise((done) => { const f = (t) => { if (!body.isConnected) return; const q = Math.min(1, (t - t0) / dur); K.textContent = hhmm(a + (z - a) * q); if (q < 1) requestAnimationFrame(f); else done(); }; requestAnimationFrame(f); });
  };
  const paint = (fresh) => {
    track(); const end = st.p === 'end';
    if (end) { scene(S.end, S.end.time); W.dataset.k = 'end'; C.innerHTML = `<div class="sd-r" data-k="yes"><div><h2>${esc(S.end.title)}</h2><p>${esc(S.end.text)}</p></div></div>`; if (fresh) { pop($(L, '.sd-n'), 200); pop($(R, '.sd-n'), 700); rise($(C, '.sd-r'), 1100); } G.end(S.done); return; }
    const x = X[st.i], time = st.i ? X[st.i - 1].after.time : S.start.time;
    if (st.p === 'bad') {
      const o = options(x)[st.a]; scene({ left: o.left, right: o.right || now().right }, o.time); W.dataset.k = 'bad';
      C.innerHTML = `<div class="sd-r" data-k="no"><div><h2>${esc(o.title)}</h2><p>${esc(o.why)}</p></div>${b('back', '', esc(fmt(S.back, { t: time })), 'u-btn u-main')}</div>`; G.now(S.badLead, $(C, 'button')); if (fresh) rise($(C, '.sd-r')); return;
    }
    scene(now(), time); W.dataset.k = ''; const list = options(x);
    C.innerHTML = `<div class="sd-o" data-n="${list.length}">${list.map((o, i) => b('pick', i, esc(o.text), 'sd-b')).join('')}</div>`;
    if (lv === 'support') L.insertAdjacentHTML('beforeend', `<p class="sd-g"><b>${esc(S.aim)}</b> ${esc(x.goal)}</p>`);
    G.now(x.ask, st.i ? null : $(C, '.sd-o')); if (fresh) { rise(L); rise($(C, '.sd-o'), 250); }
  };
  const focus = (s) => $(body, s)?.focus({ preventScroll: true });
  acts(body, {
    pick: async (v) => {
      if (busy || ctx.revisit || st.p !== 'ask') return; const x = X[st.i], o = options(x)[+v], from = K.textContent; busy = true;
      ctx.answer({ trackingId: S.tracking[st.i].id, response: abc(+v), result: 'neutral' });
      if (o.ok) { st.i += 1; st.p = st.i === X.length ? 'end' : 'ask'; } else { st.p = 'bad'; st.a = +v; }
      save(); paint(true); const to = K.textContent; await run(from, to); busy = false; if (body.isConnected) focus(st.p === 'bad' ? '.sd-r button' : '.sd-b');
    },
    back: () => { if (busy || ctx.revisit) return; st.p = 'ask'; st.a = null; save(); paint(true); focus('.sd-b'); },
  });
  paint(); return { unmount() { pin.stop(); } };
});

/* ---------------------------------------------------------------- C4 videoCall: six people, one lead ------------------ */
export const videoCall = base((s, { opt }) => [s.join, opt(s.people.map((p) => [p.name, p.line]))], (ctx) => {
  const S = ctx.screen, P = S.people, right = P.findIndex((p) => p.lead), [st, save] = state(ctx, { p: 'ring', a: null }, { p: 'end', a: right });
  const body = el(`<div class="u u-call"><div class="vc-g">${P.map((p, i) => b('who', i, `<img src="${esc(p.img)}" alt=""><q></q><b>${esc(p.name)}</b><em></em>`, 'vc-t')).join('')}</div><div class="vc-b" aria-live="polite"></div></div>`); stage(ctx, 'videoCall', body);
  const G = guide(ctx, body), T = $$(body, '.vc-t'), B = $(body, '.vc-b'); G.strip.hidden = true; let audio = [];
  T.forEach((e, i) => { $(e, 'img').style.objectPosition = P[i].at || '50% 30%'; });
  const hush = () => { audio.forEach((a) => a.pause()); audio = []; }, say = (src, d = 0, vol = 1) => { if (!src) return; const a = new Audio(src); a.volume = vol; audio.push(a); setTimeout(() => { if (audio.includes(a)) a.play().catch(() => {}); }, d); };
  const paint = (fresh) => {
    const end = st.p === 'end', all = st.p === 'all'; body.dataset.p = st.p;
    T.forEach((e, i) => {
      const p = P[i], mine = st.a === i; e.dataset.k = end ? (i === right ? 'lead' : 'mute') : all ? (mine ? 'no' : 'talk') : 'wait';
      if (all) e.removeAttribute('aria-disabled'); else e.setAttribute('aria-disabled', 'true');
      $(e, 'q').textContent = st.p === 'ring' ? '' : end ? (i === right ? p.yes : '') : mine ? p.no : p.line; $(e, 'em').textContent = end ? p.role : '';
      if (fresh && all && st.a == null) pop($(e, 'q'), i * 260); if (fresh && mine && all) pop($(e, 'q')); if (fresh && end) pop($(e, 'em'), 300 + i * 160);
    });
    if (st.p === 'ring') { B.innerHTML = `<p>${esc(S.ringing)}</p>${b('join', '', `${ic('phone', 22)}${esc(S.join)}`, 'u-btn u-main')}`; G.now(S.lead, $(B, 'button')); return; }
    if (end) { B.dataset.k = ''; B.innerHTML = `<p><b>${esc(S.you)}</b> ${esc(S.youDo)}</p>`; G.end(S.done); return; }
    B.innerHTML = `<p>${st.a == null ? `<b>${esc(S.pick)}</b>` : `<b data-no>${esc(ctx.ui.feedback.wrongPrefix)}</b> ${esc(P[st.a].why)} <b>${esc(S.again)}</b>`}</p>`; if (fresh && st.a == null) rise(B, P.length * 260 + 300); B.dataset.k = st.a == null ? '' : 'no'; G.now(st.a == null ? S.pickLead : S.againLead, st.a == null ? $(body, '.vc-g') : null);
  };
  acts(body, {
    join: () => { if (ctx.revisit) return; st.p = 'all'; save(); paint(true); P.forEach((p, i) => say(p.audio, i * 260, 0.75)); T[0].focus({ preventScroll: true }); },
    who: (v) => {
      if (ctx.revisit || st.p !== 'all' || st.a === +v) return; hush(); const ok = +v === right; ctx.answer({ trackingId: S.tracking[0].id, response: abc(+v), result: 'neutral' });
      st.a = +v; if (ok) { st.p = 'end'; say(P[right].yesAudio); } save(); paint(true);
    },
  });
  paint(); return { unmount: hush };
});
