// EAI M6 L1: this lesson's own screen types (plan approved by Noy, 28 Dec 2026; planning/BOARD.md, planning/GAME-A4.md).
// One way for every interaction, the family of M5 L4 and M5 L5: guide() below. At every moment one line says what to do now,
// and the strip at the foot says what happened and holds the button that goes on.
// Every word comes from content/m6l1.json (planning/build-content.mjs).
import { h, reducedMotion } from '../src/util.js?v=4cdf5bb5';
import { frame } from '../src/templates/stage.js?v=4cdf5bb5';
import { icon, glyph } from '../src/icons.js?v=4cdf5bb5';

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
  const steps = () => (live?.carry ? (live.carry.isConnected ? [{ point: () => mid(live.carry), carry: live.carry, hold: 200 }, { point: () => live.to(mid(live.carry)), sweep: true, slow: true, hold: 500 }] : []) : live?.press ? (live.press.isConnected ? [{ el: live.press, tap: () => {}, hold: 700 }] : []) : !live?.isConnected ? [] : live.matches('button, a, input, textarea') ? [{ el: live, tap: () => {}, hold: 700 }]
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
      const face = kind === 'count' ? null : h('span', { class: 'u-res-i', 'aria-hidden': 'true' }, glyph(kind === 'right' ? 'g-ok-disc' : kind.startsWith('wrong') ? 'g-no-disc' : 'guess', { size: 28 })); // the kit's one feedback look (0.3.43)
      strip.replaceChildren(face || '', h('p', {}, v ? h('b', {}, `${v} `) : null, text || ''), next ? h('button', { type: 'button', class: 'u-btn u-main', dataset: { do: 'on' }, onclick: next[1] }, next[0]) : '');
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

/* ---------- the personal path (INT-16): silent, set by the ten items of A3, A5 and B2, read by D2, E2, E4 and F1 ----------
   store M6L1_PATH = how many of the ten were right */
export const PATH = 'M6L1_PATH';
export function levelOf(text) { const n = Number(text); return text == null || text === '' || Number.isNaN(n) ? 'core' : n <= 5 ? 'support' : n >= 9 ? 'stretch' : 'core'; }
export const pathOf = (ctx) => { // ?level= only with ?review=1 or ?debug=1 (as the kit's own switch)
  const q = new URLSearchParams(location.search), f = (q.has('review') || q.has('debug')) && q.get('level');
  const kept = ctx.flags.get('lv'), lv = f || kept || levelOf(ctx.store.get(PATH)); if (!f && !kept) ctx.flags.set('lv', lv); return lv;
};

export { esc, el, $, $$, fmt, finish, base, stage, ic, TICK, CROSS, later, wait, still, guide, acts, b, state, place, rise, pop, abc, slot, voice, onPhoto, photoLayer };

/* ---------------------------------------------------------------- O3 and F5 fridayMonday ---------------------------- */
// Friday night: sign. Monday morning: three people ask, and the form answers. mode 'again' (F5) starts on Monday, with a full form.
const SIGN = '<svg class="fm-s" viewBox="0 0 190 54" aria-hidden="true"><path d="M8 36c14-34 26-34 22-6-3 20-14 18-8 2 7-18 20-20 20-4 0 12 10 10 16-4 4-10 10-8 8 2-2 9 8 8 14 0 7-10 14-10 13 0-1 8 9 8 18-2 12-13 22-14 40-10 12 3 20 1 30-6"/></svg>';
export const fridayMonday = base((s) => (s.mode === 'again' ? [s.formTitle, s.asks.map((a) => a.text)] : [s.formTitle, s.friday, s.sign]), (ctx) => {
  const S = ctx.screen, again = S.mode === 'again', A = S.asks, [st, save] = state(ctx, { p: again ? 'mon' : 'fri', seen: [] }, { p: 'mon', seen: [0, 1, 2] });
  const main = ctx.zones.main, bg = el('<div class="fm-bg" aria-hidden="true"><i></i><u></u></div>'); bg.firstChild.style.backgroundImage = `url("${S.photo.src}")`; main.prepend(bg);
  const body = el('<div class="u u-fm"><div class="fm-q"></div><section class="fm-f" aria-live="polite"></section></div>'); stage(ctx, 'fridayMonday', body); const G = guide(ctx, body), V = voice(); G.strip.hidden = true;
  const F = $(body, '.fm-f'), row = (k, v, c = '') => `<div class="fm-l" data-k="${c}"><dt>${esc(k)}</dt><dd>${v}</dd></div>`;
  const pin = onPhoto(body, () => bg.firstChild, 0, (p) => $$(body, '.fm-b').forEach((e, i) => { const [x, y] = p(...A[i].head); const up = st.seen.length > 0, c = up ? 190 + i * 386 : x; e.style.left = `${Math.max(0, Math.min(1152 - e.offsetWidth, c - e.offsetWidth / 2))}px`; e.style.top = up ? '0px' : `${y - e.offsetHeight - 24}px`; }));
  const day = () => { main.dataset.day = st.p === 'mon' ? 'mon' : 'fri'; };
  const friday = () => {
    const signed = st.p === 'signed'; day(); $(body, '.fm-q').innerHTML = '';
    F.dataset.look = 'fri'; F.innerHTML = `<h2>${esc(S.formTitle)}</h2><dl>${S.friday.map(([k, v]) => row(k, esc(v))).join('')}${row(S.signature, signed ? SIGN : b('sign', '', esc(S.sign), 'u-btn u-main'), signed ? 'signed' : 'sign')}</dl>${signed ? b('mon', '', `${esc(S.toMonday)}${ic('arrow-right', 22)}`, 'u-btn u-main fm-go') : ''}`;
    G.now(signed ? S.signedLead : S.lead, $(F, 'button'));
  };
  const monday = (fresh) => {
    const all = st.seen.length === A.length; day();
    if (!$(body, '.fm-b')) { ctx.zones.instruction.textContent = S.monday || S.instruction; $(body, '.fm-q').innerHTML = A.map((a, i) => b('ask', i, `<span>${esc(a.text)}</span>`, 'fm-b')).join(''); pin.again(); if (fresh) $$(body, '.fm-b').forEach((e, i) => pop(e, 500 + i * 260)); }
    $$(body, '.fm-b').forEach((e, i) => { e.dataset.seen = String(st.seen.includes(i)); e.setAttribute('aria-pressed', String(st.seen.includes(i))); });
    main.dataset.form = String(st.seen.length > 0); F.dataset.look = again ? 'full' : 'mon'; F.hidden = !st.seen.length;
    F.innerHTML = `<h2>${esc(S.formTitle)}</h2><dl>${A.map((a, i) => row(a.line, st.seen.includes(i) ? `<b>${esc(a.value)}</b>` : '', st.seen.includes(i) ? (again ? 'good' : 'bad') : '')).join('')}${again ? '' : row(S.signature, SIGN, 'signed')}</dl>${all ? `<p>${esc(S.point)}</p>` : ''}`;
    pin.again(); if (all) { G.end(S.done); return; }
    G.now(st.seen.length ? S.moreLead : S.askLead, $$(body, '.fm-b').find((_, i) => !st.seen.includes(i)));
  };
  acts(body, {
    sign: () => { if (ctx.revisit) return; st.p = 'signed'; save(); friday(); const x = $(F, '.fm-s path'); if (!reducedMotion()) { const n = x.getTotalLength(); x.animate([{ strokeDasharray: n, strokeDashoffset: n }, { strokeDasharray: n, strokeDashoffset: 0 }], { duration: 900, easing: 'ease-in-out' }); rise($(F, '.fm-go'), 900); } },
    mon: () => { if (ctx.revisit) return; st.p = 'mon'; save(); monday(true); ctx.zones.instruction.focus({ preventScroll: true }); },
    ask: (v) => {
      const i = +v, first = !st.seen.length, fresh = !st.seen.includes(i); V.play(A[i].audio); if (!fresh || ctx.revisit) return; st.seen.push(i); save(); monday();
      if (first) rise(F); pop($$(F, 'dd')[i].firstChild, first ? 380 : 80); if (st.seen.length === A.length) rise($(F, 'p'), 650);
    },
  });
  if (st.p === 'mon') monday(); else friday();
  return { unmount() { V.stop(); pin.stop(); delete main.dataset.day; delete main.dataset.form; } };
});

/* ---------------------------------------------------------------- A4 nightShift (the game) -------------------------- */
// a building at night, a room for every team. Two limits, then the agent works; its mistake goes as far as the limits let it
const sec = (t) => { const [hh, m] = t.split(':').map(Number); return (hh < 12 ? hh + 24 : hh) * 60 + m; };
const clock = (m) => { const x = Math.round(m) % 1440; return `${String(Math.floor(x / 60)).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}`; };
export const nightShift = base((s, { opt }) => [s.nights[0].name, s.nights[0].can, s.nights[0].undo, opt(s.limits.map((l) => [l.name, l.text]))], (ctx) => {
  const S = ctx.screen, N = S.nights, L = S.limits, R = S.rooms, [st, save] = state(ctx, { n: 0, pick: [], p: 'pick' }, { n: 2, pick: [], p: 'morning' });
  const body = el(`<div class="u u-night"><div class="ns-r">${R.map((r, i) => `<div class="ns-w" data-i="${i}" data-on="true"><span>${esc(r.name)}</span></div>`).join('')}</div><div class="ns-k" role="timer" aria-live="off"></div><div class="ns-d"></div></div>`); stage(ctx, 'nightShift', body);
  const G = guide(ctx, body), D = $(body, '.ns-d'), K = $(body, '.ns-k'), W = $$(body, '.ns-w'); G.strip.hidden = true; let busy = false;
  const off = new Audio(S.sound); off.preload = 'auto'; const click = ctx.sound(off);
  const bg = photoLayer(ctx, S.photo.src, S.layer), pin = onPhoto(body, () => bg, 0, (p, s) => { W.forEach((e, i) => { const [x, y, w, hh] = R[i].at, [X, Y] = p(x, y); Object.assign(e.style, { left: `${X}px`, top: `${Y}px`, width: `${w * s}px`, height: `${hh * s}px` }); }); const [X, Y] = p(...S.door); K.style.left = `${X - K.offsetWidth / 2}px`; K.style.top = `${Y - K.offsetHeight / 2}px`; });
  const lights = (dark = []) => W.forEach((e, i) => { e.dataset.on = String(!dark.includes(i)); });
  const time = (t) => { K.textContent = t; };
  const lim = (k) => L.find((x) => x.id === k), out = () => N[st.n].out.find((o) => o.with.every((k) => st.pick.includes(k)));
  const kicker = (more) => `<small>${esc(fmt(S.count, { n: st.n + 1, total: N.length }))}${more ? `<span>${esc(st.pick.map((k) => lim(k).name).join(' · '))}</span>` : ''}</small>`;
  const pick = (fresh) => {
    const x = N[st.n], full = st.pick.length === 2; lights(); time(S.start);
    slot(body, '.ns-d', `<section class="ns-a">${kicker()}<h2>${esc(x.name)}</h2><p>${esc(x.can)}</p><p><b>${esc(S.undo)}</b> ${esc(x.undo)}</p></section>
      ${[0, 1].map((i) => (st.pick[i] ? b('out', st.pick[i], `${ic(lim(st.pick[i]).icon, 30)}<b>${esc(lim(st.pick[i]).name)}</b>`, 'ns-s', { label: `${lim(st.pick[i]).name}. ${S.takeOut}` }) : `<div class="ns-s" data-empty="true">${esc(fmt(S.slot, { n: i + 1 }))}</div>`)).join('')}
      <div class="ns-g" data-full="${full}">${full ? b('go', '', esc(S.go), 'u-btn u-main ns-go') : L.map((l) => b('lim', l.id, `${ic(l.icon, 26)}<span><b>${esc(l.name)}</b>${esc(l.text)}</span>`, 'ns-l', { off: st.pick.includes(l.id) })).join('')}</div>`);
    if (fresh) rise($(D, '.ns-a'));
    G.now(full ? S.goLead : st.pick.length ? S.oneLead : S.lead, $(D, full ? '.ns-go' : '.ns-l:not([aria-disabled="true"])'));
  };
  const run = async () => { // the night passes; the rooms that the mistake reaches go dark, one after another
    const o = out(), end = sec(o.time), from = sec(S.start), total = 1500 + o.dark.length * 420, t0 = performance.now(); busy = true;
    slot(body, '.ns-d', `<section class="ns-a ns-t">${kicker()}<h2>${esc(N[st.n].name)}</h2><p>${esc(st.pick.map((k) => lim(k).name).join(' · '))}</p></section>`); G.wait(S.running);
    if (!reducedMotion()) {
      let shown = 0; await new Promise((done) => { const f = (t) => { if (!body.isConnected) return; const q = Math.min(1, (t - t0) / total); time(clock(from + (end - from) * q)); const due = q < 0.4 ? 0 : Math.min(o.dark.length, Math.ceil(((q - 0.4) / 0.55) * o.dark.length)); while (shown < due) { W[o.dark[shown]].dataset.on = 'false'; off.currentTime = 0; click.play(); shown += 1; } if (q < 1) requestAnimationFrame(f); else done(); }; requestAnimationFrame(f); }); await wait(350);
    }
    busy = false; if (!body.isConnected) return; st.p = 'res'; save(); result(true);
  };
  const result = (fresh) => {
    const o = out(), bad = o.dark.length > 1, last = st.n === N.length - 1; lights(o.dark); time(o.time);
    slot(body, '.ns-d', `<section class="ns-o" data-bad="${bad}">${kicker(true)}<h2>${esc(o.title)}</h2><p>${esc(o.text)}</p></section><div class="ns-b">${bad ? b('again', '', esc(S.again), 'u-btn u-main') : ''}${b('next', '', esc(last ? S.toMorning : S.next), `u-btn${bad ? '' : ' u-main'}`)}</div>`);
    if (fresh) rise($(D, '.ns-o')); G.now(bad ? S.badLead : S.okLead, $(D, '.u-main'));
  };
  const morning = (fresh) => {
    lights(); time(S.morning.time); body.dataset.day = 'true';
    slot(body, '.ns-d', `<section class="ns-m"><h2>${esc(S.morning.title)}</h2><ul>${L.map((l) => `<li>${ic(l.icon, 30)}<span><b>${esc(l.name)}</b>${esc(l.text)}</span></li>`).join('')}</ul></section>`);
    if (fresh) { rise($(D, '.ns-m')); $$(D, 'li').forEach((e, i) => pop($(e, 'svg'), 400 + i * 180)); } G.end(S.done);
  };
  const focus = (s) => $(D, s)?.focus({ preventScroll: true });
  acts(body, {
    lim: (v) => { if (busy || ctx.revisit || st.pick.length > 1 || st.pick.includes(v)) return; st.pick.push(v); save(); pick(); pop($$(D, '.ns-s')[st.pick.length - 1]); focus(st.pick.length === 2 ? '.ns-go' : '.ns-l:not([aria-disabled="true"])'); },
    out: (v) => { if (busy || ctx.revisit) return; st.pick = st.pick.filter((k) => k !== v); save(); pick(); focus(`.ns-l[data-v="${v}"]`); },
    go: () => { if (busy || ctx.revisit) return; ctx.answer({ trackingId: S.tracking[st.n].id, response: L.map((l, i) => (st.pick.includes(l.id) ? abc(i) : '')).filter(Boolean).join(','), result: 'neutral' }); run(); },
    again: () => { if (busy || ctx.revisit) return; st.pick = []; st.p = 'pick'; save(); pick(true); },
    next: () => { if (busy || ctx.revisit) return; st.pick = []; if (st.n < N.length - 1) { st.n += 1; st.p = 'pick'; save(); pick(true); } else { st.p = 'morning'; save(); morning(true); } },
  });
  ({ pick: () => pick(), res: () => result(), morning: () => morning() })[st.p]();
  return { unmount() { pin.stop(); } };
});

/* ---------------------------------------------------------------- B4 comic ------------------------------------------ */
const panel = (p) => `<img src="${esc(p.img)}" alt="${esc(p.alt || '')}"><p>${esc(p.text)}</p>`;
const turn = (li) => { if (reducedMotion()) return; li.animate([{ opacity: 0, transform: 'scale(.9) rotate(-1.2deg)' }, { opacity: 1, transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.2,.9,.3,1)' }); $(li, 'img').animate([{ transform: 'scale(1.18)' }, { transform: 'none' }], { duration: 1500, easing: 'cubic-bezier(.2,.7,.3,1)' }); };
export const comic = base((s) => [s.panels.map((p) => p.text), s.next], (ctx) => {
  const S = ctx.screen, P = S.panels, [st, save] = state(ctx, { n: 1 }, { n: P.length });
  const body = el(`<div class="u u-comic"><ol class="co-g">${P.map(() => '<li class="co-p"></li>').join('')}</ol></div>`); stage(ctx, 'comic', body); const G = guide(ctx, body); G.strip.remove();
  const paint = (fresh) => {
    $$(body, '.co-p').forEach((li, i) => {
      const on = i < st.n; if (on && li.dataset.on !== 'true') { li.innerHTML = panel(P[i]); li.dataset.on = 'true'; if (fresh && i === st.n - 1) turn(li); }
      if (!on) { li.dataset.on = 'false'; li.innerHTML = i === st.n ? b('next', '', `${ic('arrow-right', 34)}<b>${esc(S.next)}</b>`, 'co-n') : ''; }
    });
    if (st.n === P.length) { G.end(S.done); return; } const x = $(body, '.co-n'); G.now(S.lead, x); if (fresh) x.focus({ preventScroll: true });
  };
  acts(body, { next: () => { if (ctx.revisit || st.n >= P.length) return; st.n += 1; save(); paint(true); } });
  paint(false);
});

/* ---------------------------------------------------------------- B5 endings: the learner finishes the comic --------- */
// two panels, a decision, two endings. Next opens when the ending with the path was seen: the other one is the learner's to open
export const endings = base((s, { opt }) => [s.panels.map((p) => p.text), s.ask, opt(s.ends.map((e) => e.label))], (ctx) => {
  const S = ctx.screen, E = S.ends, [st, save] = state(ctx, { on: null, seen: [] }, { on: 1, seen: [0, 1] });
  const body = el(`<div class="u u-comic u-ends"><ol class="co-g">${S.panels.map((p) => `<li class="co-p" data-on="true">${panel(p)}</li>`).join('')}<li class="co-c"></li><li class="co-p" data-on="none"></li><li class="co-p" data-on="none"></li><li class="co-c" data-on="none"></li></ol></div>`); stage(ctx, 'endings', body); const G = guide(ctx, body); G.strip.remove();
  const C = $$(body, '.co-g > li'); body.dataset.open = 'false';
  const paint = (fresh) => {
    if (st.on == null) { C[2].innerHTML = `<h2>${esc(S.ask)}</h2>${E.map((e, i) => b('end', i, esc(e.label), 'u-btn u-main')).join('')}`; G.now(S.lead, $(C[2], 'button')); return; }
    const e = E[st.on]; body.dataset.open = 'true'; C[2].innerHTML = `<h2>${esc(e.chosen)}</h2>${b('end', 1 - st.on, esc(st.seen.length < 2 ? S.other : S.back), `u-btn${st.seen.length < 2 ? ' u-main' : ''}`)}`;
    e.panels.forEach((p, i) => { const li = C[3 + i]; li.dataset.on = 'true'; li.innerHTML = panel(p); if (fresh) { li.style.visibility = 'hidden'; later(body, 150 + i * 750, () => { li.style.visibility = ''; turn(li); }); } });
    C[5].dataset.on = 'true'; C[5].dataset.k = e.kind; C[5].innerHTML = `<h2>${esc(e.title)}</h2><p>${e.big ? `<b>${esc(e.big)}</b> ` : ''}${esc(e.text)}</p>${e.source ? `<small>${esc(e.source)}</small>` : ''}`; if (fresh) rise(C[5], 1650);
    if (st.seen.includes(S.need1)) G.end(S.done); else G.now(S.otherLead, $(C[2], 'button'));
  };
  acts(body, { end: (v) => { if (ctx.revisit && st.on === +v) return; if (!ctx.revisit && st.on == null) ctx.answer({ trackingId: S.tracking[0].id, response: abc(+v), result: 'neutral' }); st.on = +v; const fresh = !st.seen.includes(+v); if (fresh) st.seen.push(+v); if (!ctx.revisit) save(); paint(fresh); $(C[2], 'button').focus({ preventScroll: true }); } });
  paint(false);
});
