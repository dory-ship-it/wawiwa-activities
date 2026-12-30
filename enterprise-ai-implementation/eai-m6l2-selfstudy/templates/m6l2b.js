// EAI M6 L2: this lesson's own screen types, part two (Chapters 2, 4 and 5). Helpers and the shared way of working are in m6l2.js.
// Every word comes from content/m6l2.json (planning/build-content.mjs).
import { reducedMotion } from '../src/util.js?v=547f818f';
import { esc, el, $, $$, fmt, base, stage, ic, TICK, CROSS, wait, guide, acts, b, state, place, rise, pop, abc, pathOf } from './m6l2.js?v=547f818f';

const shake = (e) => { if (e && !reducedMotion()) e.animate([{ transform: 'none' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], { duration: 280 }); };
const LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.200"><rect x="4" y="10.500" width="16" height="10.500" rx="2.500"/><path d="M8 10.500V7a4 4 0 0 1 8 0v3.500"/></svg>';

/* ---------------------------------------------------------------- B3 twoLines: two lines before the weeks begin ------- */
// the learner pulls the lines down on an empty chart (mouse, touch, arrow keys, or a click on the chart), and only then the weeks run
const REST = 17; // where the alert waits, so that the two lines never lie on top of each other
const PX = 13.5, FLOOR = 318; // one correction = 13.5 px; the chart's floor in the card
export const twoLines = base((s) => [s.axis, s.lines.map((l) => l.name), s.weeks.map((w) => w.name)], (ctx) => {
  const S = ctx.screen, W = S.weeks, MAX = S.max, [st, save] = state(ctx, { v: [MAX, MAX], p: 'set' }, { v: S.lines.map((l) => l.at), p: 'one' }); let busy = false;
  const body = el(`<div class="u u-lines"><section class="tl-c u-card"><p class="tl-y">${esc(S.axis)}</p><div class="tl-g">${[0, 5, 10, 15, 20].map((n) => `<i data-css="top:${FLOOR - n * PX}px"><b>${n}</b></i>`).join('')}<ol>${W.map((w) => `<li><div class="tl-b"><b></b></div><span>${esc(w.name)}</span></li>`).join('')}</ol></div>${S.lines.map((l, i) => `<div class="tl-l" data-l="${i}"><button type="button" role="slider" aria-orientation="vertical" aria-valuemin="1" aria-valuemax="${MAX}" aria-label="${esc(l.name)}" data-l="${i}">${ic('chevron-right', 20)}<span></span></button></div>`).join('')}${S.lines.map((l, i) => `<div class="tl-k" data-l="${i}" data-css="top:${FLOOR - l.at * PX}px" hidden><span>${esc(l.set)}</span></div>`).join('')}<div class="tl-o" hidden></div></section></div>`); place(body); stage(ctx, 'twoLines', body);
  const G = guide(ctx, body), L = $$(body, '.tl-l'), H = $$(body, '.tl-l button'), B = $$(body, '.tl-b'), box = $(body, '.tl-c'), moved = (i) => st.v[i] < MAX;
  const line = (i) => { const v = st.v[i]; L[i].style.top = `${FLOOR - (i === 0 && !moved(0) ? REST : v) * PX}px`; L[i].dataset.set = String(moved(i)); $(H[i], 'span').textContent = moved(i) ? fmt(S.lines[i].above, { n: v }) : S.lines[i].name; H[i].setAttribute('aria-valuenow', v); H[i].setAttribute('aria-valuetext', $(H[i], 'span').textContent); };
  const bar = (i, v, on) => { B[i].style.height = `${v * PX}px`; B[i].dataset.on = String(on); $(B[i], 'b').textContent = on ? v : ''; const [a, s] = st.p === 'company' ? S.lines.map((l) => l.at) : st.v; B[i].dataset.k = st.p === 'one' && on ? 'stop' : v > s ? 'stop' : v > a ? 'alert' : ''; };
  const verdict = () => { const [a, s] = st.v, top = Math.max(...W.map((w) => w.v)); return a < S.normal ? S.said.early : a >= top ? S.said.never : a >= W[W.length - 2].v ? S.said.late : s < W[W.length - 2].v ? S.said.soon : s >= top ? S.said.open : S.said.good; };
  const paint = (fresh) => {
    body.dataset.p = st.p; L.forEach((_, i) => line(i)); const ran = st.p !== 'set', one = st.p === 'one';
    W.forEach((w, i) => bar(i, one ? (i === 1 ? 1 : 0) : ran ? w.v : 0, one ? i === 1 : ran)); H.forEach((e) => { e.setAttribute('aria-disabled', String(ran)); e.tabIndex = ran ? -1 : 0; });
    $$(body, '.tl-k').forEach((e) => { e.hidden = st.p !== 'company' && !one; }); L.forEach((e) => { e.hidden = one || st.p === 'company'; });
    const o = $(body, '.tl-o'); o.hidden = !one; if (one) { o.innerHTML = `<p>${esc(S.one.text)}</p>`; if (fresh) { pop(B[1], 0); rise(o, 500); } G.say(S.one.point, 'yes'); if (fresh) rise(G.strip, 900); G.end(S.done); return; }
    if (st.p === 'set') { const n = [0, 1].filter(moved).length; G.now(n === 2 ? S.goLead : n ? S.moreLead : S.lead, n === 2 ? G.say(S.ready, '', [S.go, run]) : (G.say(''), n ? null : { carry: H[0], to: (p) => ({ x: p.x, y: p.y + 70 }) })); return; }
    if (st.p === 'ran') { G.now(S.ranLead, G.say(verdict(), 'no', [S.seeCompany, () => next('company')])); return; }
    if (fresh) $$(body, '.tl-k').forEach((e, i) => rise(e, i * 260)); G.now(S.companyLead, G.say(S.company, 'no', [S.oneMore, () => next('one')]));
  };
  const next = (p) => { if (ctx.revisit || busy) return; st.p = p; save(); paint(true); $(G.strip, 'button')?.focus({ preventScroll: true }); };
  const run = async () => { // the weeks come one after the other; a bar that crosses a line takes its colour
    if (ctx.revisit || busy) return; busy = true; G.say(''); G.wait(S.running); H.forEach((e) => e.setAttribute('aria-disabled', 'true'));
    if (!reducedMotion()) for (let i = 0; i < W.length; i += 1) { bar(i, W[i].v, true); const d = B[i].dataset.k; await wait(d ? 1100 : 750); if (!body.isConnected) return; }
    busy = false; st.p = 'ran'; save(); paint(true); $(G.strip, 'button')?.focus({ preventScroll: true });
  };
  // the alert stays below the stop
  const set = (i, v) => { if (ctx.revisit || busy || st.p !== 'set') return; const lo = i === 1 ? (moved(0) ? st.v[0] + 1 : 2) : 1, hi = i === 0 && moved(1) ? st.v[1] - 1 : MAX - 1, x = Math.max(lo, Math.min(hi, Math.round(v))); if (x === st.v[i]) return; const was = [0, 1].filter(moved).length; st.v[i] = x; save(); if ([0, 1].filter(moved).length !== was) paint(); else line(i); };
  const at = (e) => { const r = box.getBoundingClientRect(), k = r.width / box.offsetWidth; return (FLOOR - (e.clientY - r.top) / k) / PX; };
  H.forEach((e, i) => {
    e.addEventListener('pointerdown', (x) => { if (st.p !== 'set') return; x.preventDefault(); e.focus({ preventScroll: true }); e.setPointerCapture(x.pointerId); e.dataset.drag = 'true'; const off = at(x) - (i === 0 && !moved(0) ? REST : st.v[i]), mv = (y) => set(i, at(y) - off), up = () => { e.removeEventListener('pointermove', mv); delete e.dataset.drag; }; e.addEventListener('pointermove', mv); e.addEventListener('pointerup', up, { once: true }); e.addEventListener('pointercancel', up, { once: true }); });
    e.addEventListener('keydown', (x) => { const d = { ArrowDown: -1, ArrowLeft: -1, ArrowUp: 1, ArrowRight: 1, PageDown: -5, PageUp: 5 }[x.key]; if (!d) return; x.preventDefault(); set(i, (i === 0 && !moved(0) && d < 0 ? REST : st.v[i]) + d); });
  });
  // a click on the chart puts there the line that still waits, or the nearer one
  $(body, '.tl-g').addEventListener('click', (x) => { if (st.p !== 'set') return; const v = at(x), i = !moved(0) ? 0 : !moved(1) ? 1 : Math.abs(v - st.v[0]) <= Math.abs(v - st.v[1]) ? 0 : 1; set(i, v); });
  paint();
});

/* ---------------------------------------------------------------- D4 stopClock: when is the outage over? -------------- */
const clock = (m) => `${Math.floor(m / 60)}:${String(Math.round(m) % 60).padStart(2, '0')}`;
export const stopClock = base((s) => [s.system, s.down, s.targets.map((t) => [t.name, t.max]), s.go], (ctx) => {
  const S = ctx.screen, E = S.events, D = E.findIndex((e) => e.down), last = E.length - 1, [st, save] = state(ctx, { i: D, no: false, end: false }, { i: last, no: false, end: true }); let busy = false, raf = 0;
  const x = (m) => 4 + (m - S.from) / (S.to - S.from) * 92; // per cent of the day's line
  const body = el(`<div class="u u-clock"><section class="ck-w u-card"><h2>${esc(S.system)}</h2><div class="ck-s"></div></section><section class="ck-r u-card" aria-live="polite"></section><div class="ck-d u-card"><i class="ck-l"></i><i class="ck-n"></i><ol>${E.map((e, i) => `<li data-i="${i}" data-side="${i % 2 ? 'up' : 'dn'}" data-css="left:${x(e.at)}%"><b>${esc(e.time)}</b><span>${esc(e.text)}</span></li>`).join('')}</ol></div></div>`); place(body); stage(ctx, 'stopClock', body);
  const G = guide(ctx, body), R = $(body, '.ck-r'), N = $(body, '.ck-n'), t0 = E[D].at;
  const rows = (k) => S.rows.map((r) => `<tr><th scope="row">${esc(r[0])}</th>${r.slice(1).map((c) => `<td>${k === 'full' ? esc(c) : ''}</td>`).join('')}</tr>`).join('');
  const win = () => { const k = E[st.i].state; $(body, '.ck-w').dataset.k = k; $(body, '.ck-s').innerHTML = k === 'down' ? `<p>${ic('x', 40)}<b>${esc(S.down)}</b></p>` : `<table><tr><td></td>${S.days.map((d) => `<th scope="col">${esc(d)}</th>`).join('')}</tr>${rows(k)}</table>${k === 'empty' ? `<p class="ck-e">${esc(S.empty)}</p>` : ''}`; };
  const day = (m) => { N.style.left = `${x(t0)}%`; N.style.width = `${x(m) - x(t0)}%`; $$(body, '.ck-d li').forEach((e, i) => { e.dataset.on = String(i <= st.i); e.dataset.now = String(i === st.i && !st.end); }); };
  const paint = (fresh) => {
    win(); day(E[st.i].at); const e = E[st.i], T = S.targets; $(body, '.ck-l').hidden = !st.end; if (st.end) { $(body, '.ck-l').style.left = `${x(E[0].at)}%`; $(body, '.ck-l').style.width = `${x(t0) - x(E[0].at)}%`; }
    R.dataset.end = String(st.end);
    if (st.end) { R.innerHTML = T.map((t) => `<div data-ok="${t.ok}"><small>${esc(t.name)}</small><b>${esc(t.got)}</b><span>${esc(t.max)}</span><p>${t.ok ? TICK : CROSS}${esc(t.said)}</p></div>`).join(''); if (fresh) $$(R, ':scope > div').forEach((y, i) => rise(y, i * 500)); G.say(S.point, 'yes'); if (fresh) rise(G.strip, 1200); G.end(S.done); return; }
    const ask = st.i > D && !st.no, start = st.i === D;
    R.innerHTML = `<div class="ck-t"><small>${esc(S.clock)}</small><b role="timer" aria-live="off">${clock(e.at - t0)}</b><span>${T.map((t) => esc(t.limit)).join('<br>')}</span></div><div class="ck-q">${ask ? `<p>${esc(e.ask)}</p>${b('stop', '', esc(S.stop), 'u-btn')}${b('run', '', esc(S.run), 'u-btn')}` : start ? `<p>${esc(e.said)}</p>${b('on', '', esc(S.go), 'u-btn u-main')}` : ''}</div>`;
    if (start) { G.say(''); G.now(S.lead, $(R, '.ck-q button')); return; }
    if (st.no) { G.now(S.noLead, G.say(e.no, 'no', [S.on, () => go()])); return; }
    if (fresh) { rise($(R, '.ck-q')); G.say(''); } G.now(S.askLead, $(R, '.ck-q'));
  };
  const go = async () => {
    if (busy || ctx.revisit || st.i === last) return; busy = true; const a = E[st.i].at; st.i += 1; st.no = false; save(); const z = E[st.i].at, T = $(R, '.ck-t b'); $(R, '.ck-q').innerHTML = ''; G.say(''); G.wait(S.running);
    if (!reducedMotion()) await new Promise((ok) => { const dur = 700 + (z - a) * 5, s = performance.now(), f = (t) => { if (!body.isConnected) return; const q = Math.min(1, (t - s) / dur), m = a + (z - a) * q; T.textContent = clock(m - t0); N.style.width = `${x(m) - x(t0)}%`; if (q < 1) raf = requestAnimationFrame(f); else ok(); }; raf = requestAnimationFrame(f); });
    busy = false; if (!body.isConnected) return; paint(true); $(R, 'button')?.focus({ preventScroll: true });
  };
  acts(body, {
    on: (_, e) => { if (R.contains(e)) go(); },
    stop: () => { if (ctx.revisit || busy) return; ctx.answer({ trackingId: S.tracking[0].id, response: abc(st.i - D - 1), result: 'neutral' }); if (st.i === last) st.end = true; else st.no = true; save(); paint(true); $(G.strip, 'button')?.focus({ preventScroll: true }); },
    run: () => { if (st.i === last) { G.say(S.over, 'no'); shake($(R, '.ck-t')); return; } go(); },
  });
  paint(); return { unmount() { cancelAnimationFrame(raf); } };
});

/* ---------------------------------------------------------------- B5 takeKeys: keys that turn into locks --------------- */
export const takeKeys = base((s, { opt }) => opt(s.keys.map((k) => k.can)), (ctx) => {
  const S = ctx.screen, K = S.keys, need = K.filter((k) => k.lock).length, [st, save] = state(ctx, { did: [], kept: [] }, { did: K.flatMap((k, i) => (k.lock ? [i] : [])), kept: [] }); st.kept ||= [];
  const body = el('<div class="u u-keys"><ul></ul></div>'); stage(ctx, 'takeKeys', body); const G = guide(ctx, body), U = $(body, 'ul');
  const paint = (now) => {
    U.innerHTML = K.map((k, i) => (st.did.includes(i) ? `<li data-k="lock"><i>${LOCK}</i><span><b>${esc(k.lock)}</b><em>${esc(k.text)}</em></span></li>` : `<li>${b('take', i, `<i>${ic('key', 34)}</i><span><b>${esc(k.can)}</b>${st.kept.includes(i) || st.did.length === need ? `<em>${TICK}${esc(S.kept)}</em>` : ''}</span>`, 'ky-b', { off: st.did.length === need || st.kept.includes(i) })}</li>`)).join('');
    if (now != null) { const li = U.children[now]; if (!reducedMotion()) li.animate([{ transform: 'rotateX(80deg)' }, { transform: 'none' }], { duration: 360, easing: 'ease-out' }); }
    if (st.did.length === need) { G.say(S.point, 'yes'); if (now != null) rise(G.strip, 500); G.end(S.done); return; }
    G.now(st.did.length ? fmt(S.moreLead, { n: need - st.did.length }) : S.lead, st.did.length ? null : U);
  };
  acts(body, { take: (v, e) => {
    const k = K[+v]; if (ctx.revisit) return; ctx.answer({ trackingId: S.tracking[0].id, response: abc(+v), result: 'neutral' });
    if (!k.lock) { if (!st.kept.includes(+v)) st.kept.push(+v); save(); G.say(k.no, 'no'); paint(); shake(U.children[+v]); $(U, 'button:not([aria-disabled="true"])')?.focus({ preventScroll: true }); return; }
    st.did.push(+v); save(); G.say(st.did.length < need ? k.why : '', 'no'); paint(+v); U.querySelector('button')?.focus({ preventScroll: true });
  } });
  paint();
});

/* ---------------------------------------------------------------- E3 stagesOut: where would you want to find it? ------- */
const MAN = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="7" r="4.600" fill="currentColor"/><path d="M3 23c0-6 4-9 9-9s9 3 9 9z" fill="currentColor"/></svg>';
export const stagesOut = base((s, { opt }) => opt(s.stages.map((x) => x.name)), (ctx) => {
  const S = ctx.screen, T = S.stages, lv = pathOf(ctx), [st, save] = state(ctx, { on: null, seen: [], g: null }, { on: 0, seen: T.map((_, i) => i), g: null }); if (ctx.revisit) st.g = null;
  const body = el(`<div class="u u-out"><ol class="so-r"></ol><section class="so-c u-card"><div>${MAN.repeat(100)}</div><p>${esc(S.each)}</p></section><section class="so-t u-card" aria-live="polite"></section></div>`); stage(ctx, 'stagesOut', body);
  const G = guide(ctx, body), P = $$(body, '.so-c svg'), X = $(body, '.so-t');
  const paint = (fresh) => {
    const all = st.seen.length === T.length, on = st.on == null ? null : T[st.on], hide = st.g != null;
    $(body, '.so-r').innerHTML = T.map((t, i) => { const seen = st.seen.includes(i), open = seen || lv !== 'support' || i <= st.seen.length; return `<li>${b('go', i, `<small>${i + 1}</small><b>${esc(t.name)}</b><em>${seen ? esc(t.people ? fmt(S.people, { n: t.people }) : S.nobody) : ''}</em>`, 'so-b', { on: i === st.on, off: !open })}</li>`; }).join('');
    const n = on && !hide ? Math.round(on.people / 4) : 0; P.forEach((e, i) => { e.dataset.on = String(i < n); if (fresh && i < n && !reducedMotion()) e.animate([{ transform: 'scale(1.500)' }, { transform: 'none' }], { duration: 300, delay: i * 9, fill: 'backwards' }); });
    X.innerHTML = !on ? `<p class="so-a">${esc(S.start)}</p>` : hide ? `<h2>${esc(on.name)}</h2><p>${esc(S.guess)}</p><div>${S.guesses.map((g) => b('guess', g, String(g), 'u-btn')).join('')}</div>` : `<h2>${esc(on.name)}</h2><p class="so-n" data-k="${on.people ? 'no' : 'ok'}">${on.people}</p><p class="so-w">${esc(on.unit)}</p><p>${esc(on.text)}</p>`;
    if (fresh && on) rise(X.lastElementChild);
    if (hide) { G.now(S.guessLead, $(X, 'div')); return; }
    if (all) { G.say(S.point, 'yes'); G.end(S.done); return; }
    G.now(st.seen.length ? S.moreLead : lv === 'support' ? S.leadFirst : S.lead, st.seen.length ? null : $(body, lv === 'support' ? '.so-b' : '.so-r'));
  };
  const see = (i) => { st.g = null; st.on = i; if (!st.seen.includes(i)) st.seen.push(i); if (!ctx.revisit) save(); paint(true); };
  acts(body, {
    go: (v) => { const i = +v; if (!st.seen.length) ctx.answer({ trackingId: S.tracking[0].id, response: abc(i), result: 'neutral' }); if (lv === 'stretch' && !ctx.revisit && !st.seen.includes(i)) { st.on = i; st.g = i; save(); paint(true); $(X, 'button').focus({ preventScroll: true }); return; } see(i); $$(body, '.so-b')[i].focus({ preventScroll: true }); },
    guess: (v) => { const i = st.g; see(i); if (st.seen.length < T.length) G.say(fmt(S.guessed, { g: v, n: T[i].people }), 'no'); $$(body, '.so-b')[i].focus({ preventScroll: true }); },
  });
  paint();
});
