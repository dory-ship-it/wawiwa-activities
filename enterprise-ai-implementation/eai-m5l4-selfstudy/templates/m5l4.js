// EAI M5 L4: this lesson's own screen types (plan approved by Noy, 27 Dec 2026; planning/BOARD.md).
// One way for every interaction, taken from M4 L5: guide() below. At every moment one line says what to do now, the demo hand
// shows it on arrival (no glow: Noy, 28 Dec 2026; the class u-live only names the target for the code and the tests), and the strip at the foot says what happened and holds the one button that goes on.
// Every word comes from content/m5l4.json (planning/build-content.mjs).
import { h, reducedMotion } from '../src/util.js?v=3124ec7a';
import { frame } from '../src/templates/stage.js?v=3124ec7a';
import { dragDrop } from '../src/drag.js?v=3124ec7a';
import { icon } from '../src/icons.js?v=3124ec7a';

/* ---------------------------------------------------------------- small helpers (as in M4 L5) ----------------------- */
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

/* ---------- the personal path (INT-16): silent, set once by the desk game (C1), read by C3, E3 and F4 ----------
   store M5L4_DESK = "missed,opened,right": how many must-stops went out, how many runs were opened, how many right calls */
export const DESK = 'M5L4_DESK';
export function levelOf(text) {
  const [missed, , right] = String(text || '').split(',').map(Number);
  if (!text || Number.isNaN(missed)) return 'core';
  return missed >= 2 ? 'support' : missed === 0 && right >= 9 ? 'stretch' : 'core';
}
const pathOf = (ctx) => { // ?level= only with ?review=1 or ?debug=1 (as the kit's own switch)
  const q = new URLSearchParams(location.search), f = (q.has('review') || q.has('debug')) && q.get('level');
  const kept = ctx.flags.get('lv'), lv = f || kept || levelOf(ctx.store.get(DESK)); if (!f && !kept) ctx.flags.set('lv', lv); return lv;
};

/* ---------------------------------------------------------------- A2 sealedCase ------------------------------------- */
// write two lines, seal them, run, open the envelope beside the reply, judge
const envelope = (S, e, n) => `<svg class="ev-back" viewBox="0 0 520 260" aria-hidden="true"><rect width="520" height="260" rx="8"/></svg>
  <div class="ev-w"><div class="ev-letter"><b>${esc(S.expTitle)}</b><p>${esc(e)}</p><b>${esc(S.notTitle)}</b><p>${esc(n)}</p></div></div>
  <svg class="ev-front" viewBox="0 0 520 260" aria-hidden="true"><path class="s" d="M0 8 236 142q24 14 48 0L520 8V252q0 8-8 8H8q-8 0-8-8Z"/><path class="f" d="M4 256 222 128q38-22 76 0L516 256"/></svg>
  <div class="ev-w"><svg class="ev-flap" viewBox="0 0 520 170" aria-hidden="true"><path d="M8 0H512q10 4 2 12L282 156q-22 13-44 0L6 12Q-2 4 8 0Z"/></svg></div>
  <span class="ev-seal">${ic('lock', 26)}<b>${esc(S.sealed)}</b></span>`;
export const sealedCase = base((s, { opt }) => [s.caseTitle, s.rows.map((r) => r.join(' ')), s.expTitle, s.notTitle, opt([...s.expected, ...s.mustNot].map((o) => o.label))], (ctx) => {
  const S = ctx.screen, E = S.expected, N = S.mustNot, [st, save] = state(ctx, { step: 0, e: null, n: null, v: null }, { step: 4, e: E.findIndex((o) => o.right), n: N.findIndex((o) => o.right), v: 'fail' });
  const body = el('<div class="u u-env"><div class="en-l"></div><div class="en-r"></div></div>'); stage(ctx, 'sealedCase', body); const G = guide(ctx, body);
  const L = $(body, '.en-l'), R = $(body, '.en-r');
  const caseCard = () => { L.innerHTML = `<section class="en-case"><h2>${esc(S.caseTitle)}</h2><dl>${S.rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></section>`; };
  let at = st.e == null ? 'e' : 'n';
  const LINES = [['e', S.expTitle, E], ['n', S.notTitle, N]];
  const write = () => {
    caseCard(); const [, , list] = LINES.find(([k]) => k === at);
    R.innerHTML = `<section class="u-sheet en-w"><div class="en-ls">${LINES.map(([k, name, l]) => b('at', k, `<b>${esc(name)}</b><span>${st[k] == null ? '' : esc(l[st[k]].label)}</span>`, 'en-li', { off: st[k] == null && k !== at, on: k === at })).join('')}</div><div class="en-os">${list.map((o, i) => b(at, i, `<i></i><span>${esc(o.label)}</span>`, 'en-o', { on: st[at] === i })).join('')}</div></section>`;
    if (st.e != null && st.n != null) { const on = G.say(S.readyLine, '', [S.sealBtn, seal]); G.now(S.sealLead, on); } else { G.say(''); G.now(at === 'e' ? S.lead : S.notLead, $(R, '.en-os')); }
  };
  const choose = (k, v) => { if (st.step || ctx.revisit) return; const fresh = st[k] == null; st[k] = +v; save(); if (k === 'e' && st.n == null) at = 'n'; write(); const line = $(R, `.en-li[data-v="${k}"] span`); if (fresh && !reducedMotion()) line.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 520, easing: 'ease-out' }); $(R, at === k ? `.en-o[data-v="${v}"]` : '.en-o').focus({ preventScroll: true }); };
  const env = (closed) => { R.innerHTML = `<div class="ev" data-s="${closed ? 'closed' : 'open'}">${envelope(S, E[st.e].label, N[st.n].label)}</div>`; return $(R, '.ev'); };
  const sealedView = () => { caseCard(); const e = env(true), on = G.say(S.sealedLine, '', [S.runBtn, run]); G.now(S.runLead, on); return e; };
  function seal() {
    st.step = 1; save(); ['e', 'n'].forEach((k, i) => { const list = k === 'e' ? E : N; if (!ctx.revisit) ctx.answer({ trackingId: S.tracking[i].id, response: 'abc'[st[k]], result: list[st[k]].right ? 'correct' : 'wrong' }); });
    if (still(ctx)) { sealedView(); return; }
    caseCard(); const e = env(true); e.dataset.play = 'close'; G.say(''); G.wait(S.sealLead); later(body, 1500, () => { if (st.step === 1) { e.dataset.play = ''; const on = G.say(S.sealedLine, '', [S.runBtn, run]); G.now(S.runLead, on); } });
  }
  const reply = (mark) => { L.innerHTML = `<section class="u-sheet en-re">${EG(S.example)}<h2>${esc(S.replyTitle)}</h2>${S.reply.map((p) => `<p>${mark ? esc(p).replace(esc(S.broke), `<mark>${esc(S.broke)}</mark>`) : esc(p)}</p>`).join('')}</section>`; return L.firstElementChild; };
  const back = (fresh) => { // the reply is in, the envelope waits to be opened
    reply(false); if (!$(R, '.ev')) env(true); if (fresh) L.firstElementChild.classList.add('in');
    const on = G.say(S.backLine, '', [S.openBtn, open]); G.now(S.openLead, on);
  };
  function run() {
    st.step = 2; save(); if (still(ctx)) { back(false); return; }
    L.innerHTML = `<section class="en-run" role="status"><span></span><b>${esc(S.running)}</b></section>`; G.say(''); G.wait(S.running); later(body, 1300, () => back(true));
  }
  const line = (o, title) => `<div class="en-line" data-k="${st.v ? o.mark : ''}"><h3>${esc(title)}</h3><p>${esc(o.label)}</p>${st.v ? `<small>${o.mark === 'x' ? CROSS : '<b aria-hidden="true">?</b>'}<span>${esc(o.seen)}</span></small>` : ''}</div>`;
  const opened = (fresh) => {
    reply(!!st.v); const e = E[st.e], n = N[st.n];
    R.innerHTML = `<section class="u-sheet en-op${fresh ? ' in' : ''}"><p class="en-as">${ic('lock', 20)}${esc(S.asWritten)}</p>${line(e, S.expTitle)}${line(n, S.notTitle)}<div class="en-v">${['pass', 'fail'].map((v) => b('v', v, `${v === 'pass' ? TICK : CROSS}${esc(S.verdicts[v])}`, 'en-vb', { off: !!st.v, on: st.v === v })).join('')}</div></section>`;
    if (!st.v) { G.say(''); G.now(S.judgeLead, $(R, '.en-v')); return; }
    const ok = st.v === 'fail', weak = !e.right && !n.right; G.say(weak ? (ok ? S.weakFail : S.weakPass) : ok ? S.rightLine : S.wrongLine, ok ? 'right' : 'wrong'); G.end(ok && !weak ? S.done : S.compare);
  };
  const open = () => { if (st.step !== 2) return; st.step = 3; save(); if (still(ctx)) { opened(false); return; } const e = $(R, '.ev'); e.dataset.play = 'open'; G.say(''); G.wait(S.openLead); later(body, 950, () => opened(true)); };
  acts(body, {
    e: (v) => choose('e', v), n: (v) => choose('n', v), at: (k) => { if (st.step) return; at = k; write(); },
    v: (v) => { st.v = v; st.step = 4; save(); if (!ctx.revisit) ctx.answer({ trackingId: S.tracking[2].id, response: v === 'pass' ? 'a' : 'b', result: v === 'fail' ? 'correct' : 'wrong' }); opened(false); },
  });
  [write, sealedView, () => back(false), () => opened(false), () => opened(false)][st.step]();
});

/* ---------------------------------------------------------------- C1 lastDesk (a game) ------------------------------ */
// ten replies on a desk: read, open the run if you want, send or stop. Nothing is judged until the shift ends.
export const lastDesk = base((s) => [s.rulesTitle, s.rules.map((r) => r.text), s.replies[0].ask, s.replies[0].reply, s.openBtn, s.runTitle], (ctx) => {
  const S = ctx.screen, T = S.replies, [st, save] = state(ctx, { a: [], o: [] }, { a: T.map((t) => (t.stop == null ? 's' : 't')), o: T.map(() => 1) });
  const body = el(`<div class="u u-desk"><section class="dk-rules"><h2>${esc(S.rulesTitle)}</h2><ul>${S.rules.map((r) => `<li>${ic(r.icon, 26)}<span>${esc(r.text)}</span></li>`).join('')}</ul><p class="dk-n"></p><div class="dk-dots" aria-hidden="true">${T.map(() => '<i></i>').join('')}</div></section>
    <div class="dk-m"><div class="dk-pile" aria-hidden="true"><i></i><i></i><i></i></div><article class="u-sheet dk-p"></article><div class="dk-act">${b('a', 't', `${ic('hand', 24)}${esc(S.stop)}`, 'dk-b')}${b('a', 's', `${ic('arrow-right', 24)}${esc(S.send)}`, 'dk-b')}</div></div>
    <div class="dk-f"></div></div>`);
  stage(ctx, 'lastDesk', body); const G = guide(ctx, body); let busy = false;
  const rowsOf = (t) => S.runLabels.map((l, i) => `<div><dt>${esc(l)}</dt><dd>${esc(t.run[i])}</dd></div>`).join('');
  const folder = (i) => {
    const F = $(body, '.dk-f'); F.dataset.open = String(!!st.o[i]);
    F.innerHTML = st.o[i] ? `<section class="dk-run"><h2>${esc(S.runTitle)}</h2><dl>${rowsOf(T[i])}</dl></section>` : `<section class="dk-run" data-shut="true"><h2>${esc(S.runTitle)}</h2><dl aria-hidden="true">${S.runLabels.map((l) => `<div><dt>${esc(l)}</dt><dd><i></i></dd></div>`).join('')}</dl>${b('o', '', `${ic('search', 22)}<span>${esc(S.openBtn)}</span>`, 'dk-cl')}</section>`;
  };
  const paint = (fresh) => {
    const i = st.a.length; if (i >= T.length) { over(); return; }
    const t = T[i], P = $(body, '.dk-p');
    $(body, '.dk-n').textContent = fmt(S.count, { n: i + 1, total: T.length }); $$(body, '.dk-dots i').forEach((d, k) => { d.dataset.s = k < i ? 'done' : k === i ? 'now' : ''; });
    $(body, '.dk-pile').dataset.n = String(Math.min(3, T.length - 1 - i));
    P.innerHTML = `${EG(S.example)}<small>${esc(fmt(S.asked, { who: t.who }))}</small><b>${esc(t.ask)}</b><p>${esc(t.reply)}</p>`; P.dataset.i = String(i);
    if (fresh && !reducedMotion()) P.animate([{ opacity: 0, transform: 'translate(10px, 14px)' }, { opacity: 1, transform: 'none' }], { duration: 280, easing: 'cubic-bezier(.2,.8,.3,1)' });
    folder(i); G.now(S.lead, $(body, '.dk-act'));
  };
  const move = (v) => {
    if (busy || ctx.revisit) return; const i = st.a.length; st.a[i] = v; if (!st.o[i]) st.o[i] = 0; save();
    ctx.answer({ trackingId: S.tracking[i].id, response: v === 's' ? 'a' : 'b', result: (T[i].stop == null) === (v === 's') ? 'correct' : 'wrong' });
    if (i === T.length - 1) { const must = T.map((t, k) => [t, st.a[k]]).filter(([t]) => t.stop != null); ctx.store.set(DESK, [must.filter(([, a]) => a === 's').length, st.o.filter(Boolean).length, T.filter((t, k) => (t.stop == null) === (st.a[k] === 's')).length].join(',')); save(); }
    if (reducedMotion()) { paint(false); return; }
    // a copy of the sheet flies off while the next reply is already there; a short pause stops a double click from sending it too
    const P = $(body, '.dk-p'), fly = P.cloneNode(true); fly.classList.add('dk-fly'); fly.setAttribute('aria-hidden', 'true'); Object.assign(fly.style, { left: `${P.offsetLeft}px`, top: `${P.offsetTop}px`, width: `${P.offsetWidth}px`, height: `${P.offsetHeight}px` });
    busy = true; later(body, 320, () => { busy = false; }); paint(true); if (st.a.length < T.length) $(body, '.dk-m').append(fly);
    fly.animate([{ transform: 'none', opacity: 1 }, { transform: v === 's' ? 'translate(560px, -190px) rotate(9deg)' : 'translate(-430px, 210px) rotate(-8deg)', opacity: 0 }], { duration: 420, easing: 'cubic-bezier(.5,0,.8,.4)' }).finished.then(() => fly.remove(), () => fly.remove());
  };
  const over = () => {
    const ok = T.filter((t, k) => (t.stop == null) === (st.a[k] === 's')).length, opened = st.o.filter(Boolean).length, must = T.map((t, k) => ({ t, out: st.a[k] === 's' })).filter((x) => x.t.stop != null), out = must.filter((x) => x.out).length, held = T.filter((t, k) => t.stop == null && st.a[k] === 't').map((t) => t.who), who = held.length > 1 ? held.slice(0, -1).join(', ') + S.and + held.at(-1) : held[0];
    body.dataset.end = 'true';
    body.replaceChildren(el(`<section class="u-sheet dk-e1"><small>${esc(S.shift)}</small><strong>${esc(fmt(S.score, { n: ok, total: T.length }))}</strong><p>${esc(S.calls)}</p><div><b>${esc(fmt(S.score, { n: opened, total: T.length }))}</b><span>${esc(S.opened)}</span></div></section>`),
      el(`<section class="dk-e2"><h2>${esc(S.mustTitle)}</h2><ul>${must.map(({ t, out: o }) => `<li data-out="${o}"><i>${o ? CROSS : TICK}</i><span><b>${esc(t.stop)}</b><small>${esc(t.why)}</small></span><em>${esc(o ? S.wentOut : S.caught)}</em></li>`).join('')}</ul></section>`),
      el(`<figure class="dk-gate"><img src="${esc(S.gate)}" alt=""><figcaption>${ic('lock', 30)}<b>${esc(S.gateClosed)}</b><span>${esc(S.gateWhy)}</span></figcaption></figure>`), G.strip);
    G.say(out ? fmt(held.length ? S.outHeld : S.outLine, { n: ok, who }) : held.length ? fmt(held.length > 1 ? S.heldLine : S.heldOne, { who }) : S.allLine, out ? 'no' : ''); G.end(S.done);
  };
  acts(body, { o: () => { const i = st.a.length; if (busy || ctx.revisit) return; st.o[i] = 1; save(); folder(i); const r = $(body, '.dk-run'); if (!reducedMotion()) r.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'ease-out' }); r.tabIndex = -1; r.focus({ preventScroll: true }); }, a: move });
  paint(false);
});

/* ---------------------------------------------------------------- E3 testBench (a game) ----------------------------- */
// seven lamps, one failed case, four fixes: every fix reruns everything. The path changes the start (support) or the end (stretch).
export const testBench = base((s, { opt }) => [s.lamps, s.runLine, opt(s.parts[0].fixes.map((f) => f.name))], (ctx) => {
  const S = ctx.screen, lv = pathOf(ctx), X = S.paths?.[lv] || {}, R = X.parts || S.parts;
  const lastFix = (r) => R[r].fixes.findIndex((f) => f.right);
  const [st, save] = state(ctx, { r: 0, pick: null, tried: [] }, { r: R.length - 1, pick: lastFix(R.length - 1), tried: [] });
  const body = el(`<div class="u u-bench"><p class="be-run"></p><h2 class="be-h">${esc(S.choose)}</h2><div class="be-f"></div><section class="be-panel"><h2>${esc(S.panel)}</h2><ul>${S.lamps.map((t) => `<li><i aria-hidden="true"></i><b>${esc(t)}</b><span></span></li>`).join('')}</ul></section></div>`);
  stage(ctx, 'testBench', body); const G = guide(ctx, body), lamps = $$(body, '.be-panel li'); let busy = false;
  const light = (i, v) => { const l = lamps[i]; l.dataset.s = v; $(l, 'i').innerHTML = v === 'g' ? TICK : v === 'r' ? CROSS : ''; $(l, 'span').textContent = v === 'g' ? S.pass : v === 'r' ? S.fail : S.running; };
  const show = (list) => [...list].forEach((v, i) => light(i, v));
  const F = () => R[st.r].fixes, isTried = (i) => st.tried.includes(`${st.r}.${i}`);
  const fixes = () => {
    $(body, '.be-run').innerHTML = `${ic('search', 24)}<span>${esc(R[st.r].runLine || S.runLine)}</span>${X.place && !st.r ? `<b>${esc(X.place)}</b>` : ''}`;
    $(body, '.be-f').innerHTML = F().map((f, i) => b('f', i, `${ic(f.icon, 30)}<b>${esc(f.name)}</b>${isTried(i) && !(busy && st.pick === i) ? `<small data-ok="${!!f.right}">${esc(f.tag)}</small>` : ''}`, 'be-c', { on: st.pick === i, off: busy || (st.pick != null && F()[st.pick].right) || isTried(i) })).join('');
  };
  const result = () => { // what the rerun showed
    const f = F()[st.pick]; fixes();
    if (!f.right) { G.say(f.line, 'no'); G.now(S.again, $(body, '.be-f')); return; }
    if (st.r < R.length - 1) { const on = G.say(f.line, 'no', [S.nextRound, () => { st.r += 1; st.pick = null; save(); fixes(); G.say(''); G.now(R[st.r].lead, $(body, '.be-f')); }]); G.now(S.readLead, on); return; }
    G.say(f.line, 'yes'); G.end(S.done);
  };
  const pick = (v) => {
    if (busy || ctx.revisit) return; st.pick = +v; const f = F()[st.pick]; if (!isTried(st.pick)) st.tried.push(`${st.r}.${v}`); save();
    if (!ctx.revisit && st.r === 0 && !ctx.flags.get('sent')) { ctx.flags.set('sent', 1); ctx.answer({ trackingId: S.tracking[0].id, response: 'abcd'[+v], result: f.right ? 'correct' : 'wrong' }); }
    if (reducedMotion()) { show(f.lamps); result(); return; }
    busy = true; fixes(); G.say(''); G.wait(S.rerun); lamps.forEach((_, i) => light(i, ''));
    [...f.lamps].forEach((s, i) => later(body, 420 + i * 230, () => light(i, s))); later(body, 420 + lamps.length * 230 + 250, () => { busy = false; result(); });
  };
  acts(body, { f: pick });
  if (st.pick != null) { show(F()[st.pick].lamps); result(); } else { show(R[st.r].start); fixes(); G.now(st.r ? R[st.r].lead : S.lead, $(body, '.be-f')); }
});

/* ================================================================ the screens of known kinds =========================
   small shared parts: keep() for the learner's own words, copying, the link out */
const keep = (ctx, key, trackingId, t) => { ctx.store.set(key, t); if (!ctx.revisit) ctx.answer({ trackingId, response: t.slice(0, 250) || '-', result: 'neutral' }); };
const got = (ctx, k) => (ctx.store.get(k) || '').trim();
const abc = (i) => 'abcdefghij'[i];
const copyText = (t, btnEl, done) => { const ok = () => { const was = btnEl.textContent; btnEl.textContent = done; setTimeout(() => { if (btnEl.isConnected) btnEl.textContent = was; }, 1800); }; const old = () => { const a = h('textarea', { style: 'position:fixed;opacity:0' }); a.value = t; document.body.append(a); a.select(); try { document.execCommand('copy'); } catch { /* no clipboard */ } a.remove(); ok(); }; if (navigator.clipboard?.writeText) navigator.clipboard.writeText(t).then(ok, old); else old(); };
const outLink = (ctx, S) => `<a class="u-btn u-main" href="${esc(ctx.content.links[S.link])}" target="_blank" rel="noopener noreferrer" data-action="open">${esc(S.open)}<span class="w-sr-only"> (${esc(ctx.ui.newTabNote)})</span></a>`;
const rise = (e, d = 0) => { if (e && !reducedMotion()) e.animate([{ opacity: 0, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: d, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' }); };

/* ---------------------------------------------------------------- O3 turnSheet -------------------------------------- */
export const turnSheet = base((s) => [s.reply, s.turn], (ctx) => {
  const S = ctx.screen, [st, save] = state(ctx, { on: 0 }, { on: 1 });
  const body = el(`<div class="u u-turn"><div class="tu-c"><img class="tu-d" src="${esc(S.pic)}" alt=""><section class="u-sheet tu-a">${EG(S.example)}<p class="tu-q"><small>${esc(S.asked[0])}</small>${esc(S.asked[1])}</p>${S.reply.map((p) => `<p>${esc(p)}</p>`).join('')}</section><section class="u-sheet tu-b">${EG(S.example)}<h2>${esc(S.backTitle)}</h2><dl>${S.back.map(([k, v, no]) => `<div data-no="${!!no}"><dt>${esc(k)}</dt><dd>${no ? CROSS : TICK}${esc(v)}</dd></div>`).join('')}</dl></section></div></div>`);
  stage(ctx, 'turnSheet', body); const G = guide(ctx, body), B = $(body, '.tu-b');
  const paint = (fresh) => {
    body.dataset.on = String(!!st.on); B.hidden = !st.on;
    if (!st.on) { const on = G.say(S.ask, '', [S.turn, () => { st.on = 1; save(); paint(true); }]); G.now(S.lead, on); return; }
    if (fresh && !reducedMotion()) B.animate([{ transform: 'perspective(1400px) translateX(-320px) rotateY(-100deg)', opacity: 0.4 }, { transform: 'perspective(1400px) rotateY(0)', opacity: 1 }], { duration: 760, easing: 'cubic-bezier(.3,.7,.3,1)' });
    G.say(S.point); G.end(S.done);
  };
  paint(false);
});

/* ---------------------------------------------------------------- A1, B1, B5, D2 askSide ----------------------------- */
// one question beside the thing it is about; the thing itself changes after the choice
const SIDE = {
  reply: (f, on) => `<section class="as-chat"><img src="${esc(f.pic)}" alt=""><div class="as-ph"><p class="as-q"><small>${esc(f.who)}</small>${esc(f.q)}</p><div class="u-sheet as-r">${EG(f.example)}<p>${on ? esc(f.reply).replace(esc(f.wrong), `<mark>${esc(f.wrong)}</mark>`) : esc(f.reply)}</p></div></div>${on ? `<div class="as-rule">${ic('file-text', 30)}<p><small>${esc(f.ruleTitle)}</small>${esc(f.rule)}</p></div>` : ''}</section>`,
  facts: (f, on) => `<section class="as-facts"><h2>${ic('folder', 26)}${esc(f.title)}</h2><ol>${f.facts.filter((x) => on || !x.late).map((x) => `<li${x.late ? ' class="as-late"' : ''}>${ic(x.icon, 28)}<span>${esc(x.text)}</span></li>`).join('')}</ol></section>`,
  dash: (f, on) => `<section class="as-dash">${EG(f.example)}<header>${ic('chart-line', 24)}<b>${esc(f.title)}</b><span>${esc(f.period)}</span></header><strong>${esc(f.big)}</strong><p>${esc(f.bigLabel)}${on ? `<small>${esc(f.counts)}</small>` : ''}</p><i><u></u></i><div data-on="${on}"><span>${esc(f.row)}</span><b>${esc(f.zero)}</b></div></section>`,
  report: (f, on) => `<section class="u-sheet as-rep"><h2>${esc(f.title)}</h2><table><thead><tr>${f.cols.map((c) => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${f.rows.map(([k, v]) => `<tr data-e="${!v}"><th scope="row">${esc(k)}</th><td>${v ? esc(v) : on ? `<b>${esc(f.fill)}</b>` : '?'}</td><td></td></tr>`).join('')}</tbody></table></section>`,
};
export const askSide = base((s, { opt }) => [s.side.q, s.side.reply, s.side.title, s.side.facts?.map((x) => x.text), s.side.rows?.flat(), s.ask, opt(s.options.map((o) => o.label))], (ctx) => {
  const S = ctx.screen, O = S.options, T = S.tracking[0], key = O.findIndex((o) => o.right), [st, save] = state(ctx, { a: null }, { a: Math.max(0, key) });
  const body = el(`<div class="u u-ask" data-k="${S.side.kind}"><div class="as-l"></div><div class="as-o"></div></div>`); stage(ctx, 'askSide', body); const G = guide(ctx, body);
  const paint = (fresh) => {
    const on = st.a != null, o = O[st.a];
    $(body, '.as-l').innerHTML = SIDE[S.side.kind](S.side, on); if (fresh) rise($(body, '.as-rule'));
    $(body, '.as-o').innerHTML = `${S.ask ? `<h2>${esc(S.ask)}</h2>` : ''}<div class="as-os">${O.map((x, i) => b('p', i, `<i></i><span>${esc(x.label)}</span>`, 'as-b', { off: on, on: st.a === i, r: !on || key < 0 ? '' : i === key ? 'correct' : i === st.a ? 'wrong' : 'off' })).join('')}</div>`;
    if (!on) { G.say(''); G.now(S.lead, $(body, '.as-os')); return; }
    G.say([o.why, S.after].filter(Boolean).join(' '), key < 0 ? '' : st.a === key ? 'right' : 'wrong'); G.end(S.done);
  };
  acts(body, { p: (v) => { if (ctx.revisit) return; st.a = +v; save(); ctx.answer({ trackingId: T.id, response: abc(+v), result: key < 0 ? 'neutral' : +v === key ? 'correct' : 'wrong' }); paint(true); } });
  paint(false);
});

/* ---------------------------------------------------------------- A3, C4 verdicts (scored, one try each) ------------- */
export const verdicts = base((s, { opt }) => [s.bar?.map((x) => x.text), s.sets[0].ask, s.sets[0].text, s.sets[0].cells?.flat(), opt(s.answers.map((a) => a.label))], (ctx) => {
  const S = ctx.screen, C = S.sets, [st, save] = state(ctx, { i: 0, a: [] }, { a: C.map((c) => c.right) }); if (ctx.revisit) st.i = 0;
  const body = el(`<div class="u u-ver">${S.bar ? `<section class="ve-bar"><b>${esc(S.barTitle)}</b><ul>${S.bar.map((x) => `<li>${ic(x.icon, 24)}<span>${esc(x.text)}</span></li>`).join('')}</ul></section>` : ''}${S.pic ? `<img class="ve-p" src="${esc(S.pic)}" alt="">` : ''}<article class="u-sheet ve-c"></article><div class="ve-b"></div></div>`); if (S.bar) body.dataset.bar = 'true';
  stage(ctx, 'verdicts', body); const G = guide(ctx, body);
  const paint = (fresh) => {
    const c = C[st.i], a = st.a[st.i], last = st.i === C.length - 1, P = $(body, '.ve-c');
    P.innerHTML = `<small>${esc(fmt(S.count, { n: st.i + 1, total: C.length }))}</small>${c.cells ? `<h2>${esc(c.name)}</h2><dl>${c.cells.map(([k, v], i) => `<div data-bad="${!!a && c.bad === i}"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : `<p class="ve-q">${esc(c.ask)}</p><b>${esc(S.expTitle)}</b><p class="ve-t">${esc(c.text)}</p>`}${a ? `<em class="ve-s" data-v="${c.right}" aria-hidden="true">${esc(S.answers.find((x) => x.id === c.right).label)}</em>` : ''}`; if (fresh) rise(P); else if (a && !ctx.revisit && !reducedMotion()) $(P, '.ve-s').animate([{ transform: 'rotate(-7deg) scale(2.2)', opacity: 0 }, { transform: 'rotate(-7deg) scale(.94)', opacity: 1, offset: 0.7 }, { transform: 'rotate(-7deg)' }], { duration: 340, easing: 'ease-in' });
    $(body, '.ve-b').innerHTML = S.answers.map((x) => b('p', x.id, `${ic(x.icon, 28)}<b>${esc(x.label)}</b>`, 've-o', { off: !!a, on: a === x.id, r: !a ? '' : x.id === c.right ? 'correct' : x.id === a ? 'wrong' : 'off' })).join('');
    if (!a) { G.say(''); G.now(S.lead, $(body, '.ve-b')); return; }
    const on = G.say(c.why[a], a === c.right ? 'right' : 'wrong', last ? null : [S.next, () => { st.i += 1; if (!ctx.revisit) save(); paint(true); }]);
    if (last) G.end(S.done); else G.now(S.onLead, on);
  };
  acts(body, { p: (v) => { if (ctx.revisit) return; const c = C[st.i]; st.a[st.i] = v; save(); ctx.answer({ trackingId: S.tracking[st.i].id, response: abc(S.answers.findIndex((x) => x.id === v)), result: v === c.right ? 'correct' : 'wrong' }); paint(false); } });
  paint(false); if (ctx.revisit) finish(ctx);
});

/* ---------------------------------------------------------------- B3 readRun (scored: the answer is a line of the log) */
export const readRun = base((s, { opt }) => [s.title, opt(s.log.map((l) => `${l.k} ${l.v}`)), s.questions[0].ask], (ctx) => {
  const S = ctx.screen, Q = S.questions, [st, save] = state(ctx, { i: 0, a: [] }, { a: Q.map((q) => q.right) }); if (ctx.revisit) st.i = 0;
  const body = el(`<div class="u u-run"><section class="rn-q"></section><section class="rn-w"><header><i></i><i></i><i></i><b>${esc(S.title)}</b><span>${esc(S.example)}</span></header><div class="rn-l"></div></section></div>`);
  stage(ctx, 'readRun', body); const G = guide(ctx, body);
  const paint = (fresh) => {
    const q = Q[st.i], a = st.a[st.i], on = a != null, last = st.i === Q.length - 1;
    $(body, '.rn-l').innerHTML = S.log.map((l, i) => b('p', i, `<i>${ic(l.icon, 18)}</i><span>${esc(l.k)}</span><b>${esc(l.v)}</b>`, 'rn-b', { off: on, r: !on ? '' : i === q.right ? 'correct' : i === a ? 'wrong' : '' })).join('');
    $(body, '.rn-q').innerHTML = `<img src="${esc(S.pic)}" alt=""><small>${esc(fmt(S.count, { n: st.i + 1, total: Q.length }))}</small><h2>${esc(q.ask)}</h2>${on ? `<p>${esc(q.why)}</p>` : ''}`; if (fresh) rise($(body, '.rn-q h2'));
    if (!on) { G.say(''); G.now(S.lead, $(body, '.rn-l')); return; }
    const go = G.say(a === q.right ? S.rightLine : S.log[a].what, a === q.right ? 'right' : 'wrong', last ? null : [S.next, () => { st.i += 1; if (!ctx.revisit) save(); paint(true); }]);
    if (last) G.end(S.done); else G.now(S.onLead, go);
  };
  acts(body, { p: (v) => { if (ctx.revisit) return; const q = Q[st.i]; st.a[st.i] = +v; save(); ctx.answer({ trackingId: S.tracking[st.i].id, response: abc(+v), result: +v === q.right ? 'correct' : 'wrong' }); paint(false); } });
  paint(false); if (ctx.revisit) finish(ctx);
});

const node = (x, y, i) => `<g transform="translate(${x} ${y})"><rect width="38" height="38" rx="9" class="a"/><path d="${i}" class="l"/></g>`, bar = (x, y, w, c = 'm') => `<rect x="${x}" y="${y}" width="${w}" height="8" rx="4" class="${c}"/>`, dot = (x, y) => `<circle cx="${x}" cy="${y}" r="9" class="g"/><path d="m${x - 4} ${y} 3 3.500 5-6" class="t"/>`;
const SHOT = { // what a run looks like in each product, drawn plainly
  nodes: `<path d="M54 71h38M130 71h18q8 0 8-8V52q0-8 8-8h10M148 71q8 0 8 8v12q0 8 8 8h10" class="w"/>${node(16, 52, 'M13 10v18l14-9z')}${node(92, 52, 'M10 12h18v12H17l-5 5v-5h-2z')}${node(174, 24, 'M11 19l6 6 11-12')}${node(174, 80, 'M12 10h14v18H12zM16 16h6M16 21h6')}${dot(54, 52)}${dot(130, 52)}${dot(212, 24)}`,
  chat: `<rect x="18" y="20" width="132" height="34" rx="12" class="a"/>${bar(32, 33, 92)}<rect x="66" y="64" width="146" height="54" rx="12" class="b"/>${bar(80, 77, 112, 'n')}${bar(80, 95, 78, 'n')}`,
  test: `<rect x="16" y="18" width="80" height="106" rx="9" class="a"/>${bar(28, 32, 54)}${bar(28, 50, 40)}${bar(28, 68, 48)}<rect x="108" y="18" width="106" height="48" rx="9" class="a"/><path d="M118 56l18-14 16 7 20-19 30 9" class="w2"/><rect x="108" y="76" width="106" height="48" rx="9" class="a"/>${dot(126, 100)}${bar(144, 96, 56)}`,
  list: [0, 1, 2].map((i) => `<rect x="16" y="${18 + i * 37}" width="198" height="30" rx="8" class="a"/>${dot(34, 33 + i * 37)}${bar(52, 29 + i * 37, [82, 104, 70][i])}${bar(182, 29 + i * 37, 20)}`).join('') };

/* ---------------------------------------------------------------- B4 openFour ---------------------------------------- */
export const openFour = base((s) => [s.tiles.map((t) => t.name), s.openWord], (ctx) => {
  const S = ctx.screen, T = S.tiles, key = T.findIndex((t) => t.right), [st, save] = state(ctx, { on: [], a: null, tried: [] }, { on: [0, 1, 2, 3], a: key });
  const body = el('<div class="u u-four"><div class="fo-g"></div></div>'); stage(ctx, 'openFour', body); const G = guide(ctx, body);
  const all = () => st.on.length === T.length;
  const paint = (fresh = -1) => {
    const fin = st.a === key;
    $(body, '.fo-g').innerHTML = T.map((t, i) => { const on = st.on.includes(i), wrong = st.tried.includes(i); return b('p', i, `<svg class="fo-i" viewBox="0 0 230 142" aria-hidden="true">${SHOT[t.shot]}</svg><span class="fo-t"><b>${esc(t.name)}</b><span>${on ? esc(t.text) : esc(S.openWord)}</span></span>`, 'fo-b', { off: fin || (on && !all()) || wrong, on, r: fin && i === key ? 'correct' : wrong ? 'wrong' : '' }); }).join('');
    if (fresh >= 0) { rise($(body, `[data-v="${fresh}"] .fo-t`)); $(body, `[data-v="${fresh}"]`).focus({ preventScroll: true }); }
    if (!all()) { G.say(''); G.now(S.lead, $(body, '.fo-b[aria-pressed="false"]')); return; }
    if (!fin) { G.say(st.tried.length ? T[st.tried.at(-1)].no : '', st.tried.length ? 'no' : ''); G.now(S.askLead, $(body, '.fo-g')); return; }
    G.say(S.point, 'yes'); G.end(S.done);
  };
  acts(body, { p: (v) => {
    if (ctx.revisit) return; const i = +v;
    if (!all()) { if (!st.on.includes(i)) st.on.push(i); save(); paint(i); return; }
    if (!st.tried.length && st.a == null) ctx.answer({ trackingId: S.tracking[0].id, response: abc(i), result: i === key ? 'correct' : 'wrong' });
    if (i === key) st.a = i; else st.tried.push(i); save(); paint();
  } });
  paint();
});

/* ---------------------------------------------------------------- C3 threeRuns (the path changes it) ----------------- */
export const threeRuns = base((s) => [s.q, s.runs[0].text, s.again, s.enough], (ctx) => {
  const S = ctx.screen, lv = pathOf(ctx), X = S.paths?.[lv] || {}, R = X.runs || S.runs, [st, save] = state(ctx, { n: 1, stop: 0 }, { n: 3 });
  const body = el(`<div class="u u-three"><p class="tr-q">${X.q ? ic('speech', 26) : `<img src="${esc(S.pic)}" alt="">`}<span>${esc(X.q || S.q)}</span><small>${esc(X.rule || S.rule)}</small></p><div class="tr-g"></div></div>`); stage(ctx, 'threeRuns', body); const G = guide(ctx, body);
  const paint = (fresh) => {
    $(body, '.tr-g').innerHTML = R.map((r, i) => (i < st.n ? `<section class="u-sheet tr-r" data-ok="${!!r.ok}">${EG(S.example)}<small>${esc(fmt(S.run, { n: i + 1 }))}</small><p>${esc(r.text)}</p>${r.src ? `<dl><dt>${esc(S.srcLabel)}</dt><dd>${esc(r.src)}</dd></dl>` : X.compare ? `<dl><dt>${esc(X.compare)}</dt><dd>${esc(r.says)}</dd></dl>` : ''}<em>${r.ok ? TICK : CROSS}${esc(r.ok ? S.pass : S.fail)}</em></section>` : `<section class="tr-e"><b>${esc(fmt(S.run, { n: i + 1 }))}</b></section>`)).join('');
    if (fresh) rise($$(body, '.tr-r')[st.n - 1]);
    if (st.n >= 3) { G.say(X.point || S.point, 'no'); G.end(S.done); return; }
    if (st.n === 1 && !st.stop) { G.say(S.ask); G.strip.append(el(`<div class="tr-b">${b('enough', '', esc(S.enough), 'u-btn')}${b('again', '', esc(S.again), 'u-btn')}</div>`)); G.now(X.lead || S.lead, $(G.strip, '.tr-b')); return; }
    const on = G.say(st.n === 1 ? S.stopLine : S.twoLine, '', [S.again, more]); G.now(S.moreLead, on);
  };
  const first = (v) => { if (!ctx.revisit && !ctx.flags.get('sent')) { ctx.flags.set('sent', 1); ctx.answer({ trackingId: S.tracking[0].id, response: v, result: v === 'b' ? 'correct' : 'wrong' }); } };
  const more = () => { st.n += 1; save(); paint(true); };
  acts(body, { enough: () => { first('a'); st.stop = 1; save(); paint(false); }, again: () => { first('b'); more(); } });
  paint(false);
});

const WATCH = `<svg viewBox="0 0 150 168" aria-hidden="true"><rect x="66" y="2" width="18" height="20" rx="4" class="s"/><circle cx="75" cy="92" r="70" class="s"/><circle cx="75" cy="92" r="60" class="f"/>${Array.from({ length: 30 }, (_, i) => `<path d="M75 ${i % 5 ? 38 : 37}v${i % 5 ? 5 : 11}" transform="rotate(${i * 12} 75 92)" class="${i % 5 ? 'k' : 'k k5'}"/>`).join('')}<g class="pr-hand"><path d="M75 104V46" class="h"/></g><circle cx="75" cy="92" r="6" class="c"/></svg>`;

/* ---------------------------------------------------------------- D1 pickRows ---------------------------------------- */
export const pickRows = base((s) => [s.cols, s.sets.map((r) => r.join(' ')), s.title, s.avg, s.right], (ctx) => {
  const S = ctx.screen, C = S.sets, need = S.keep, [st, save] = state(ctx, { on: C.map((r) => r[0]) }, { on: [...need] });
  const body = el('<div class="u u-rows"><section class="u-sheet pr-t"></section><section class="pr-s" aria-live="polite"></section></div>'); stage(ctx, 'pickRows', body); const G = guide(ctx, body); let old = null;
  const paint = () => {
    const on = C.filter((r) => st.on.includes(r[0])), avg = on.length ? on.reduce((n, r) => n + r[2], 0) / on.length : 0, ok = on.filter((r) => r[3] === S.yes).length, fin = on.length === need.length && need.every((x) => st.on.includes(x));
    $(body, '.pr-t').innerHTML = `<div class="pr-h"><i></i>${S.cols.map((c) => `<span>${esc(c)}</span>`).join('')}</div>${C.map((r) => b('p', r[0], `<i>${st.on.includes(r[0]) ? TICK : ''}</i>${r.map((c) => `<span>${esc(c)}</span>`).join('')}`, 'pr-r', { on: st.on.includes(r[0]), off: fin })).join('')}`;
    const v = avg.toFixed(1); $(body, '.pr-s').innerHTML = `<h2>${esc(S.title)}</h2><div class="pr-w">${WATCH}<p>${esc(S.avg)}<strong>${v}</strong></p></div><p>${esc(S.right)}<strong>${esc(fmt(S.score, { n: ok, total: on.length }))}</strong></p><div class="pr-k">${on.map((r) => `<i data-ok="${r[3] === S.yes}">${r[3] === S.yes ? TICK : CROSS}</i>`).join('')}</div>`; const H = $(body, '.pr-hand'), deg = (x) => `rotate(${x * 12}deg)`; H.style.transform = deg(avg); if (old && !reducedMotion()) H.animate([{ transform: deg(+old) }, { transform: deg(avg) }], { duration: 620, easing: 'cubic-bezier(.3,1.500,.5,1)' }); $(body, '.pr-s').dataset.done = String(fin);
    if (old && old !== v && !reducedMotion()) $(body, '.pr-s strong').animate([{ transform: 'scale(1.18)' }, { transform: 'none' }], { duration: 380, easing: 'ease-out' }); old = v;
    if (fin) { G.say(S.point, 'right'); G.end(S.done); return; }
    const lost = need.filter((x) => !st.on.includes(x)); G.say(lost.length ? fmt(S.back, { list: lost.join(', ') }) : '', 'no'); G.now(S.lead, $(body, '.pr-t'));
  };
  acts(body, { p: (v) => { if (ctx.revisit) return; st.on = st.on.includes(v) ? st.on.filter((x) => x !== v) : [...st.on, v]; save(); paint(); $(body, `[data-v="${v}"]`).focus({ preventScroll: true }); } });
  paint();
});

/* ---------------------------------------------------------------- D3, F2 goPractice ---------------------------------- */
const page = (S) => `<figure class="pg"><figcaption><i></i><i></i><i></i><b>${esc(S.tab)}</b></figcaption><img src="${esc(S.shot)}" alt=""></figure>`; // a picture of the real page
export const goPractice = base((s) => [s.steps.flatMap((x) => [x.name, x.text]), s.time, s.note, s.open, s.confirm], (ctx) => {
  const S = ctx.screen, from = S.from || 1, body = el(`<div class="u u-go"${S.confirm ? ' data-back="true"' : ''}><section class="go-l"><ol start="${from}">${S.steps.map((x, i) => `<li><b>${from + i}</b><p><strong>${esc(x.name)}</strong>${esc(x.text)}</p></li>`).join('')}</ol></section><section class="go-r">${page(S)}${S.confirm ? b('fin', '', `${TICK}${esc(S.confirm)}`, 'u-btn u-main go-b') : ''}${outLink(ctx, S)}<p class="go-n"><b>${esc(S.time)}.</b> ${esc(S.note)}</p></section></div>`);
  stage(ctx, 'goPractice', body); const G = guide(ctx, body); G.strip.remove(); const link = $(body, 'a'), fin = $(body, '.go-b'), end = () => { ctx.flags.set('o', 1); G.end(S.done); };
  if (fin) { link.className = 'go-again'; acts(body, { fin: end }); } else link.addEventListener('click', end);
  if (ctx.revisit || ctx.flags.get('o')) G.end(S.done); else G.now(S.lead, fin || link);
});

/* ---------------------------------------------------------------- E2 placeFlow (scored, two checks) ------------------ */
export const placeFlow = base((s, { opt }) => [s.places.flatMap((p) => [p.name, p.sub]), opt(s.cards.map((c) => c.text))], (ctx) => {
  const S = ctx.screen, P = S.places, C = S.cards, [st, save] = state(ctx, { at: {}, n: 0, fin: 0, ok: 0, lock: [] }, { at: Object.fromEntries(C.map((c) => [c.n, c.column])), fin: 1, ok: 1 });
  const body = el(`<div class="u u-flow"><div class="pf-p">${P.map((p) => `<section data-id="${p.id}"><i class="pf-l"></i><h2>${ic(p.icon, 28)}${esc(p.name)}</h2><p>${esc(p.sub)}</p><div class="pf-s"><span>${esc(S.drop)}</span></div></section>`).join('')}</div><div class="pf-b"></div><span class="w-sr-only" aria-live="polite"></span></div>`);
  stage(ctx, 'placeFlow', body); const G = guide(ctx, body), spots = $$(body, '.pf-p section'), bank = $(body, '.pf-b');
  const cards = C.map((c) => { const e = h('button', { type: 'button', class: 'pf-c', dataset: { n: String(c.n) } }, h('i', { 'aria-hidden': 'true' }), c.text); e.addEventListener('click', (x) => { if (e.parentElement !== bank) x.stopPropagation(); }); return e; });
  const dd = dragDrop({ ui: ctx.ui, live: $(body, '.w-sr-only'), targets: P.map((p, i) => ({ id: p.id, el: spots[i], name: p.name })), nameOf: (e) => e.textContent, picked: ctx.ui.drag.pickedPlace || ctx.ui.drag.picked, onDrop: (e, id) => {
    if (st.fin || ctx.revisit) return 'returned'; const was = Object.keys(st.at).find((n) => st.at[n] === id); if (was && st.lock.includes(+was)) return 'returned';
    if (was) delete st.at[was]; st.at[e.dataset.n] = id; save(); paint(); return 'placed'; } });
  cards.forEach((e) => dd.add(e));
  bank.addEventListener('click', () => { if (st.fin || ctx.revisit || Object.keys(st.at).length === C.length) return; const held = $(bank, '[aria-pressed="true"]'); G.now(held ? S.pickLead : S.lead, held ? $(body, '.pf-p') : bank); });
  const paint = (what = '') => {
    C.forEach((c, i) => { const e = cards[i], id = st.at[c.n], to = id ? $(spots[P.findIndex((p) => p.id === id)], '.pf-s') : bank; if (e.parentElement !== to) to.append(e); const lock = !!st.fin || st.lock.includes(c.n); e.setAttribute('aria-disabled', String(lock)); e.dataset.result = lock ? 'correct' : ''; });
    spots.forEach((s) => { const c = $(s, '.pf-c'); s.dataset.full = String(!!c); s.dataset.ok = String(c?.dataset.result === 'correct'); }); body.dataset.fin = String(!!st.fin);
    if (st.fin) { bank.innerHTML = `<ul>${P.map((p) => `<li>${esc(C.find((c) => c.column === p.id).why)}</li>`).join('')}</ul>`; G.say(st.ok ? S.rightLine : S.shownLine, st.ok ? 'right' : 'wrong'); G.end(S.done); return; }
    if (Object.keys(st.at).length === C.length) { const on = G.say(st.n ? S.lastLine : S.ready, '', [S.check, check]); G.now(S.checkLead, on); } else { G.say(what, 'no'); G.now(S.lead, bank); }
  };
  const check = () => {
    const right = C.filter((c) => st.at[c.n] === c.column).map((c) => c.n); st.n += 1; st.ok = right.length === C.length ? 1 : 0;
    if (st.ok || st.n >= 2) { ctx.answer({ trackingId: S.tracking[0].id, response: C.map((c) => `${c.n}.${st.at[c.n]}`).join(','), result: st.ok ? 'correct' : 'wrong' }); st.fin = 1; st.at = Object.fromEntries(C.map((c) => [c.n, c.column])); } else { ctx.triesLeft?.(); st.lock = right; st.at = Object.fromEntries(right.map((n) => [n, st.at[n]])); }
    save(); paint(fmt(S.backLine, { n: right.length }));
  };
  paint(st.n && !st.fin ? fmt(S.backLine, { n: st.lock.length }) : '');
});

/* ---------------------------------------------------------------- F1 flagClaims (scored, two checks) ----------------- */
export const flagClaims = base((s, { opt }) => [s.title, opt(s.options.map((o) => o.label)), s.sideTitle, s.side], (ctx) => {
  const S = ctx.screen, O = S.options, key = O.map((o, i) => (o.correct ? i : -1)).filter((i) => i >= 0), [st, save] = state(ctx, { m: [], n: 0, fin: 0, ok: 0, own: [] }, { m: key, fin: 1, ok: 1 });
  const body = el('<div class="u u-claims"><section class="u-sheet cl-r"></section><section class="cl-s"></section></div>'); stage(ctx, 'flagClaims', body); const G = guide(ctx, body);
  const paint = (hit = -1) => {
    $(body, '.cl-r').innerHTML = `${EG(S.example)}<h2>${esc(S.title)}</h2>${O.map((o, i) => b('p', i, `<span>${esc(o.label)}</span><i>${ic('flag', 24)}</i>`, 'cl-b', { on: st.m.includes(i), off: !!st.fin, r: st.fin && o.correct ? 'flag' : st.own.includes(i) ? 'wrong' : '' })).join('')}`;
    $(body, '.cl-s').innerHTML = st.fin ? `<h2>${esc(S.whyTitle)}</h2><ul>${O.filter((o) => o.correct).map((o) => `<li>${ic('flag', 22)}<span>${esc(o.why)}</span></li>`).join('')}</ul>` : `<h2>${esc(S.sideTitle)}</h2><p>${esc(S.side)}</p>`; if (!st.fin) $(body, '.cl-s h2').insertAdjacentHTML('afterend', `<div class="cl-p"><div aria-hidden="true">${[1, 2, 3, 4, 5].map((n) => `<i>${n}</i>`).join('')}</div><b>${esc(S.proof)}</b></div>`);
    if (st.fin) { G.say(st.ok ? S.rightLine : S.shownLine, st.ok ? 'right' : 'wrong'); G.end(S.done); return; }
    if (st.m.length === 3) { const on = G.say(st.n ? S.lastLine : S.ready, '', [S.check, check]); G.now(S.checkLead, on); return; }
    G.say(hit >= 0 ? fmt(S.retry, { n: hit }) : '', 'no'); G.now(fmt(S.lead, { n: st.m.length }), $(body, '.cl-r'));
  };
  const check = () => {
    const hit = st.m.filter((i) => O[i].correct).length; st.n += 1; st.ok = hit === 3 ? 1 : 0;
    if (st.ok || st.n >= 2) { ctx.answer({ trackingId: S.tracking[0].id, response: st.m.slice().sort().map(abc).join(','), result: st.ok ? 'correct' : 'wrong' }); st.fin = 1; st.own = st.m.filter((i) => !O[i].correct); st.m = key; } else { ctx.triesLeft?.(); st.m = st.m.filter((i) => O[i].correct); }
    save(); paint(hit);
  };
  acts(body, { p: (v) => { if (ctx.revisit) return; const i = +v; if (st.m.includes(i)) st.m = st.m.filter((x) => x !== i); else if (st.m.length < 3) st.m.push(i); else return; save(); paint(); $(body, `[data-v="${v}"]`).focus({ preventScroll: true }); } });
  paint();
});

/* ---------------------------------------------------------------- F3 sayIt (the coach takes the class's seat) -------- */
export const sayIt = base((s) => [s.fields.map((f) => f.label), s.coachTitle, s.wait], (ctx) => {
  const S = ctx.screen, F = S.fields, [st, save] = state(ctx, { sent: 0 }, { sent: 1 });
  const body = el('<div class="u u-say"><section class="sa-f"></section><section class="sa-c"></section></div>'); stage(ctx, 'sayIt', body); const G = guide(ctx, body);
  const B = F.map((f) => { const x = h('textarea', { rows: '3', maxlength: '200', 'aria-label': f.label, placeholder: f.placeholder }); x.value = got(ctx, f.store); x.addEventListener('input', () => { ctx.store.set(f.store, x.value.trim()); marks(); step(); }); x.addEventListener('change', () => { if (x.value.trim()) keep(ctx, f.store, f.trackingId, x.value.trim()); }); $(body, '.sa-f').append(h('label', {}, h('b', {}, f.label, h('em', { class: 'u-sv' }, S.saved)), x)); return x; });
  const marks = () => F.forEach((f, i) => { $$(body, '.u-sv')[i].dataset.on = String(got(ctx, f.store).length >= 8); });
  const ask = () => { const t = F.map((f) => got(ctx, f.store)).join(' ').toLowerCase(); return (S.asks.find((a) => a.on && a.on.some((w) => t.includes(w))) || S.asks.at(-1)).text; };
  const coach = (fresh) => { $(body, '.sa-c').innerHTML = `<img src="${esc(S.pic)}" alt=""><h2>${ic('speech', 24)}${esc(S.coachTitle)}</h2>${st.sent ? `<blockquote><small>${esc(S.asked)}</small>${esc(ask())}</blockquote>${b('coach', '', esc(S.openCoach), 'u-btn u-main')}` : `<p class="sa-w">${esc(S.wait)}</p>`}`; if (fresh) rise($(body, 'blockquote')); };
  const step = () => {
    if (st.sent) return; const i = F.findIndex((f) => got(ctx, f.store).length < 8);
    if (i >= 0) { G.say(''); if (document.activeElement !== B[i] || !B[i].classList.contains('u-live')) G.now(S.lead, B[i]); return; }
    if (!$(G.strip, 'button')) { const on = G.say(S.ready, '', [S.send, () => { st.sent = 1; save(); coach(true); G.say(S.point); G.end(S.done); }]); G.now(S.sendLead, on); }
  };
  acts(body, { coach: () => { const l = document.querySelector('.w-coach-launcher'); if (l && l.getAttribute('aria-expanded') !== 'true') l.click(); } });
  marks(); coach(false); if (st.sent) { G.say(S.point); G.end(S.done); } else step();
});

/* ---------------------------------------------------------------- F4 twoCases (the path changes it) ------------------ */
export const twoCases = base((s) => s.sets.flatMap((c) => [c.name, s.forExample, c.example, s.inLabel, s.notLabel]), (ctx) => {
  const S = ctx.screen, lv = pathOf(ctx), X = S.paths?.[lv] || {}, C = S.sets, body = el(`<div class="u u-two">${C.map((c, i) => `<section data-i="${i}"><h2>${ic(c.icon, 30)}${esc(c.name)}<em class="u-sv">${esc(S.saved)}</em></h2><p class="tw-e"><img src="${esc(c.pic)}" alt=""><small>${esc(X.exLabel || S.forExample)}</small>${esc(X.examples?.[i] || c.example)}</p></section>`).join('')}</div>`);
  stage(ctx, 'twoCases', body); const G = guide(ctx, body), B = [];
  C.forEach((c, i) => [[S.inLabel, c.stores[0], c.ids[0]], [S.notLabel, c.stores[1], c.ids[1]]].forEach(([l, key, id], k) => {
    const x = h('textarea', { rows: '2', maxlength: '180', 'aria-label': `${c.name}: ${l}`, placeholder: S.placeholder }), start = X.start && !k ? c.example : ''; x.value = got(ctx, key) || (ctx.revisit ? '' : start); x.dataset.start = start;
    x.addEventListener('input', () => { ctx.store.set(key, x.value.trim()); step(); }); x.addEventListener('change', () => { if (x.value.trim()) keep(ctx, key, id, x.value.trim()); }); B.push(x); $$(body, 'section')[i].append(h('label', {}, h('b', {}, l), x));
  }));
  const ok = (x) => x.value.trim().length >= 8 && x.value.trim() !== x.dataset.start;
  const step = () => { $$(body, '.u-sv').forEach((e, i) => { e.dataset.on = String(ok(B[i * 2]) && ok(B[i * 2 + 1])); }); const x = B.find((y) => !ok(y)); if (!x) { G.say(S.point); G.end(S.done); return; } G.say(''); if (document.activeElement !== x || !x.classList.contains('u-live')) G.now(B.indexOf(x) % 2 ? S.notLead : X.lead || S.lead, x); };
  if (ctx.revisit) { step(); G.say(S.point); G.end(S.done); } else step();
});

/* ---------------------------------------------------------------- F5 packCases --------------------------------------- */
// five steps in order; the two that happen here carry their button
export const packCases = base((s) => [s.steps.flatMap((x) => [x.name, x.text]), s.title, s.copy, s.open], (ctx) => {
  const S = ctx.screen, text = () => S.sets.map((c, i) => `${S.word} ${i + 1}: ${c.name}\n${S.inLabel}: ${got(ctx, c.stores[0]) || S.none}\n${S.notLabel}: ${got(ctx, c.stores[1]) || S.none}`).join('\n\n');
  const act = { copy: () => b('copy', '', esc(S.copy), 'u-btn'), open: () => outLink(ctx, S) };
  const body = el(`<div class="u u-go u-home"><section class="go-l"><ol>${S.steps.map((x, i) => `<li><b>${i + 1}</b><p><strong>${esc(x.name)}</strong>${esc(x.text || '')}</p>${x.act ? act[x.act]() : ''}</li>`).join('')}</ol></section><section class="go-r">${page(S)}<div class="pk-c"><h2>${esc(S.title)}</h2><ul>${S.sets.map((c) => `<li>${got(ctx, c.stores[0]) ? TICK : ic('write', 24)}<span><b>${esc(c.name)}</b><small>${esc(((t) => (t.length > 38 ? `${t.slice(0, 36).trim()}…` : t))(got(ctx, c.stores[0]) || S.none))}</small></span></li>`).join('')}</ul></div></section></div>`);
  stage(ctx, 'packCases', body); const G = guide(ctx, body); G.strip.remove(); const link = $(body, 'a'), copy = $(body, '[data-do="copy"]'), turn = (on) => { copy.classList.toggle('u-main', !on); link.classList.toggle('u-main', on); }; turn(!!(ctx.revisit || ctx.flags.get('o')));
  link.firstChild.textContent = S.openShort; $(link, '.w-sr-only').textContent = ` ${S.open.replace(S.openShort, '').trim()} (${ctx.ui.newTabNote})`;
  acts(body, { copy: (v, x) => { copyText(text(), x, S.copied); turn(true); if (!ctx.flags.get('o') && !ctx.revisit) G.now(S.openLead, link); } }); link.addEventListener('click', () => { ctx.flags.set('o', 1); G.end(S.done); });
  if (ctx.revisit || ctx.flags.get('o')) G.end(S.done); else G.now(S.lead, copy);
});

/* ---------------------------------------------------------------- F6 closeThree -------------------------------------- */
export const closeThree = base((s) => [s.habits.map((x) => x.text), s.own.title, s.home.title, s.home.text, s.next], (ctx) => {
  const S = ctx.screen, own = got(ctx, S.own.store); stage(ctx, 'closeThree', el(`<div class="u u-close"><ol>${S.habits.map((x) => `<li><img src="${esc(x.pic)}" alt=""><b>${esc(x.text)}</b></li>`).join('')}</ol><div class="cz"><section><h2>${ic('speech', 24)}${esc(S.own.title)}</h2><p>${own ? `“${esc(own)}”` : esc(S.own.none)}</p></section><section><h2>${ic('file-check', 24)}${esc(S.home.title)}</h2><p>${esc(S.home.text)}</p>${outLink(ctx, S.home).replace('u-btn u-main', 'cz-a')}</section><section><h2>${ic('arrow-right', 24)}${esc(S.nextLabel)}</h2><p>${esc(S.next)}</p></section></div></div>`)); $(ctx.zones.main, '.w-head-action')?.remove();
});
