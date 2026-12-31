// EAI M6 L1: this lesson's own screen types, part four (Chapters 4 and 5). Helpers and the shared way of working are in m6l1.js.
// Every word comes from content/m6l1.json (planning/build-content.mjs).
import { reducedMotion } from '../src/util.js?v=adf873a2';
import { dragDrop } from '../src/drag.js?v=adf873a2';
import { esc, el, $, $$, fmt, base, stage, ic, TICK, CROSS, later, guide, acts, b, state, rise, pop, abc, voice, photoLayer, pathOf } from './m6l1.js?v=adf873a2';

/* ---------------------------------------------------------------- D1 vendorDocs: a question, a document, does it answer? (not scored) --- */
export const vendorDocs = base((s, { opt }) => [s.docs[0].ask, s.docs[0].doc, s.docs[0].say, opt([s.yes, s.no])], (ctx) => {
  const S = ctx.screen, Q = S.docs, last = Q.length - 1, [st, save] = state(ctx, { i: 0, a: null, p: 'ask' }, { i: last, a: Q[last].ok, p: 'end' });
  const body = el('<div class="u u-vendor"><section class="vd-q"></section><section class="vd-d" aria-live="polite"></section><blockquote class="vd-b"></blockquote><ul class="vd-e" hidden></ul></div>'); stage(ctx, 'vendorDocs', body);
  const G = guide(ctx, body), V = voice(), D = $(body, '.vd-d'), B = $(body, '.vd-b'); G.strip.hidden = true; photoLayer(ctx, S.photo.src, S.layer);
  const paint = (fresh) => {
    const x = Q[st.i], did = st.a != null, end = st.p === 'end'; body.dataset.end = String(end); $(body, '.vd-e').hidden = !end;
    if (end) { $(body, '.vd-e').innerHTML = Q.map((q) => `<li data-k="${q.ok ? 'yes' : 'no'}">${q.ok ? TICK : CROSS}<span><b>${esc(q.doc)}</b>${esc(q.short)}</span></li>`).join(''); if (fresh) $$(body, '.vd-e li').forEach((e, i) => rise(e, i * 110)); G.end(S.done); return; }
    $(body, '.vd-q').innerHTML = `<small>${esc(fmt(S.count, { n: st.i + 1, total: Q.length }))}</small><h2>${esc(x.ask)}</h2>`;
    B.innerHTML = `${b('hear', '', ic('volume', 24), '', { label: S.hear })}<p>“${esc(x.say)}”</p>`;
    D.dataset.k = did ? 'why' : 'doc';
    D.innerHTML = did ? `<h2>${esc(st.a === x.ok ? (x.ok ? S.rightYes : S.rightNo) : x.ok ? S.wrongNo : S.wrongYes)}</h2><p><b>${esc(S.says)}</b> ${esc(x.says)}</p><p><b>${esc(S.not)}</b> ${esc(x.not)}</p>${b('next', '', esc(st.i < last ? S.next : S.all), 'u-btn u-main')}`
      : `<div class="vd-p">${ic(x.icon, 44)}<small>${esc(S.gives)}</small><h3>${esc(x.doc)}</h3><p>${esc(x.short)}</p><i></i></div><div class="vd-a"><h2>${esc(S.asks)}</h2><div>${b('a', 1, esc(S.yes), 'u-btn')}${b('a', 0, esc(S.no), 'u-btn')}</div></div>`;
    if (fresh) { if (did) rise(D); else { pop(B, 120); rise($(D, '.vd-p'), 420); } }
    if (did) G.now(S.onLead, $(D, '.u-main')); else G.now(st.i ? S.nextLead : S.lead, st.i ? null : $(D, '.vd-a > div'));
  };
  acts(body, {
    hear: () => V.play(Q[st.i].audio),
    a: (v) => { if (ctx.revisit || st.a != null) return; st.a = !!+v; save(); ctx.answer({ trackingId: S.tracking[st.i].id, response: abc(+v ? 0 : 1), result: 'neutral' }); paint(true); $(D, 'button')?.focus({ preventScroll: true }); },
    next: () => { if (ctx.revisit) return; st.a = null; if (st.i < last) { st.i += 1; V.play(Q[st.i].audio); } else { V.stop(); st.p = 'end'; } save(); paint(true); },
  });
  paint(); return { unmount() { V.stop(); } };
});

/* ---------------------------------------------------------------- D2 chain: from a concern to evidence (not scored; the path changes it) - */
export const chain = base((s, { opt }) => [s.heads, s.example, s.concern, opt(s.pieces.map((p) => p.text))], (ctx) => {
  const S = ctx.screen, lv = pathOf(ctx), P = lv === 'stretch' ? [...S.pieces, S.extra] : S.pieces, given = lv === 'support' ? [0] : [], [st, save] = state(ctx, { at: [...given] }, { at: [0, 1, 2] });
  const body = el(`<div class="u u-chain"><ol class="ch-h">${S.heads.map((t) => `<li>${esc(t)}</li>`).join('')}</ol><ol class="ch-r ch-x">${S.example.map((t) => `<li>${esc(t)}</li>`).join('')}</ol><ol class="ch-r ch-y"></ol><div class="ch-t"></div><p class="w-sr-only" aria-live="assertive"></p></div>`); stage(ctx, 'chain', body);
  const G = guide(ctx, body), live = $(body, 'p.w-sr-only'), order = S.order.filter((i) => i < P.length);
  const paint = (now, msg) => {
    const left = order.filter((i) => !st.at.includes(i)), done = st.at.filter((i) => i < 3).length === 3;
    $(body, '.ch-y').innerHTML = `<li class="ch-c">${esc(S.concern)}</li>${[0, 1, 2].map((s) => `<li data-s="${s}" data-full="${st.at.includes(s)}">${st.at.includes(s) ? `${TICK}<span>${esc(S.pieces[s].text)}</span>` : ''}</li>`).join('')}`;
    $(body, '.ch-t').innerHTML = left.map((i) => (done ? `<div class="ch-p" data-out="true">${CROSS}<span>${esc(P[i].text)}</span></div>` : `<button type="button" class="ch-p" data-card="${i}" aria-pressed="false">${ic('g-grip', 20)}<span>${esc(P[i].text)}</span></button>`)).join(''); $(body, '.ch-t').hidden = !left.length;
    if (now != null) pop($(body, `.ch-y [data-s="${now}"]`));
    if (done) { G.say(left.length ? S.extra.out : S.point, 'yes'); G.end(S.done); return; }
    const slots = $$(body, '.ch-y [data-s]').filter((e) => e.dataset.full === 'false');
    const D = dragDrop({ ui: ctx.ui, live, nameOf: (e) => P[+e.dataset.card].text, targets: slots.map((e) => ({ id: +e.dataset.s, el: e, name: S.heads[+e.dataset.s + 1] })),
      onDrop: (e, s) => { const i = +e.dataset.card; if (i !== s) { G.say(P[i].no, 'no'); return 'returned'; } st.at.push(i); save(); queueMicrotask(() => { paint(s, P[i].yes); $(body, '.ch-t button')?.focus({ preventScroll: true }); }); return 'placed'; } });
    $$(body, '.ch-t button').forEach((e) => D.add(e));
    G.say(msg || '', 'yes'); const c = $(body, '.ch-t button'); G.now(st.at.length > given.length ? S.moreLead : S.lead, st.at.length > given.length ? null : { carry: c, to: (p) => ({ x: p.x + 40, y: p.y - 44 }) });
  };
  paint();
});

/* ---------------------------------------------------------------- E2 loop: run, fix, run again (not scored; the path changes it) -------- */
export const loop = base((s, { opt }) => [s.steps, s.lamps, opt(s.play.core[0].options.map((o) => o.label))], (ctx) => {
  const S = ctx.screen, lv = pathOf(ctx), R = S.play[lv === 'stretch' ? 'stretch' : 'core'], lastR = R.length - 1, okOf = (r) => R[r].options.findIndex((o) => o.right), [st, save] = state(ctx, { r: 0, pick: null, tried: [] }, { r: lastR, pick: okOf(lastR), tried: [] });
  const body = el(`<div class="u u-loop"><ol class="lo-r">${S.steps.map((t) => `<li><b></b>${esc(t)}</li>`).join('')}</ol><svg class="lo-a" viewBox="0 0 1152 26" aria-hidden="true"><path d="M905 2v16H576V4M568 11l8-9 8 9"/></svg><ul class="lo-l">${S.lamps.map((t) => `<li><i aria-hidden="true"></i><b>${esc(t)}</b><span></span></li>`).join('')}</ul><section class="lo-q"></section></div>`); stage(ctx, 'loop', body);
  const G = guide(ctx, body), Q = $(body, '.lo-q'), lamps = $$(body, '.lo-l li'), rail = $$(body, '.lo-r li'); let busy = false;
  const at = (k) => rail.forEach((e, i) => { e.dataset.k = i < k ? 'done' : i === k ? 'now' : ''; $(e, 'b').innerHTML = i < k ? TICK : String(i + 1); if (i === k) e.setAttribute('aria-current', 'step'); else e.removeAttribute('aria-current'); });
  const light = (i, l) => { const e = lamps[i]; e.dataset.k = l ? (l[1] ? 'ok' : 'no') : 'run'; $(e, 'i').innerHTML = l ? (l[1] ? TICK : CROSS) : ''; $(e, 'span').textContent = l ? l[0] : S.running; };
  const show = (list) => list.forEach((l, i) => light(i, l));
  const ask = (all) => { const x = R[st.r]; Q.innerHTML = `<h2>${esc(x.ask)}</h2>${x.options.map((o, i) => { const t = st.tried.includes(`${st.r}.${i}`); return b('p', i, `${ic(o.icon, 28)}<span><b>${esc(o.label)}</b>${t ? `<small>${esc(o.tag)}</small>` : lv === 'support' && o.help ? `<small>${esc(o.help)}</small>` : ''}</span>`, 'lo-b', { off: busy || all || t }); }).join('')}`; };
  const result = (fresh) => {
    const x = R[st.r], o = x.options[st.pick]; show(o.lamps || x.lamps); at(o.rail);
    if (!o.right) { ask(); G.say(o.line, 'wrong2'); G.now(S.againLead, null); return; }
    if (st.r < lastR) { ask(true); G.now(S.readLead, G.say(o.line, 'no', [S.on, () => { if (ctx.revisit) return; st.r += 1; st.pick = null; save(); start(); $(Q, 'button').focus({ preventScroll: true }); }])); return; }
    Q.innerHTML = `<h2>${esc(S.endTitle)}</h2><p>${esc(S.endText)}</p>`; Q.dataset.end = 'true'; if (fresh) rise(Q); at(S.steps.length - 1); G.say(o.line, 'yes'); G.end(S.done);
  };
  const start = () => { const x = R[st.r]; show(x.lamps); at(3); ask(); G.say(''); G.now(st.r ? x.lead : S.lead, st.r ? null : $(Q, '.lo-b').parentNode && $$(Q, '.lo-b')[1]); };
  const pick = (v) => {
    if (busy || ctx.revisit) return; const x = R[st.r], o = x.options[+v]; st.pick = +v; if (!st.tried.includes(`${st.r}.${v}`)) st.tried.push(`${st.r}.${v}`); save();
    if (!ctx.flags.get('sent')) { ctx.flags.set('sent', 1); ctx.answer({ trackingId: S.tracking[0].id, response: abc(+v), result: 'neutral' }); }
    if (!o.lamps || reducedMotion()) { result(true); if (!o.right) $(Q, '.lo-b:not([aria-disabled="true"])')?.focus({ preventScroll: true }); return; }
    busy = true; ask(); G.say(''); G.wait(S.rerun); at(4); lamps.forEach((_, i) => light(i, null)); later(body, 700, () => at(5)); o.lamps.forEach((l, i) => later(body, 1300 + i * 450, () => { light(i, l); pop($(lamps[i], 'i')); })); later(body, 1300 + o.lamps.length * 450 + 300, () => { busy = false; result(true); $(Q, '.lo-b:not([aria-disabled="true"])')?.focus({ preventScroll: true }); });
  };
  acts(body, { p: pick }); if (st.pick != null) result(); else start();
});

/* ---------------------------------------------------------------- E5 threeMaps: one request in three organizations; the choice is kept --- */
const unit = (x, t, on = '') => `<g class="mu${on}"><rect x="${x - 44}" y="133" width="88" height="38" rx="8"/><text x="${x}" y="158">${t}</text></g>`;
const seal = (x, y) => `<g class="md"><circle cx="${x}" cy="${y}" r="16"/><path d="M${x - 7} ${y}l5 5 9-10"/></g>`;
const MAPS = {
  committee: ([top, ...u]) => `<path class="ml" d="M160 62 60 133M160 62v71M160 62l100 71"/><path class="mp" d="M60 133 160 62"/>${unit(60, u[0], ' go')}${unit(160, u[1])}${unit(260, u[2])}<g class="mt full"><rect x="95" y="20" width="130" height="46" rx="9"/><text x="160" y="50">${top}</text></g>${seal(228, 22)}`,
  center: ([top, ...u]) => `<path class="ml" d="M160 62 60 112M160 62v50M160 62l100 50"/><path class="mp" d="M60 126 60 112 160 62"/>${unit(60, u[0], ' go')}${unit(160, u[1])}${unit(260, u[2])}<g class="mt"><rect x="95" y="20" width="130" height="46" rx="9"/><text x="160" y="50">${top}</text></g>${[60, 160, 260].map((x) => `<g class="mr"><circle cx="${x}" cy="114" r="6"/><path d="M${x - 11} 132c0-7 5-11 11-11s11 4 11 11z"/></g>`).join('')}${seal(100, 116)}`,
  units: ([top, ...u]) => `<path class="ml" d="M60 54v79M160 54v79M260 54v79"/><path class="mp" d="M60 133V54"/>${unit(60, u[0], ' go')}${unit(160, u[1])}${unit(260, u[2])}<g class="mt"><rect x="16" y="20" width="288" height="36" rx="8"/><text x="160" y="45">${top}</text></g>${seal(102, 134)}`,
};
export const threeMaps = base((s) => [s.maps.map((m) => m.name)], (ctx) => {
  const S = ctx.screen, M = S.maps, [st, save] = state(ctx, { sent: false, on: null }, { sent: true, on: Math.max(0, M.findIndex((m) => m.id === ctx.store.get(S.store))) });
  const body = el(`<div class="u u-maps"><div class="tm-r"><span>${ic('file-text', 24)}<b>${esc(S.request)}</b></span>${b('send', '', esc(S.send), 'u-btn u-main')}</div><ul class="tm-g">${M.map((m, i) => `<li data-i="${i}"><h2>${esc(m.name)}</h2><svg viewBox="0 0 320 180" role="img" aria-label="${esc(m.alt)}">${MAPS[m.id](m.words.map(esc))}</svg><p>${esc(m.text)}</p>${b('own', i, esc(S.own), 'u-btn')}</li>`).join('')}</ul></div>`); stage(ctx, 'threeMaps', body); const G = guide(ctx, body);
  const paint = () => {
    body.dataset.sent = String(st.sent); $(body, '.tm-r').hidden = st.sent; $$(body, '.tm-g li').forEach((e, i) => { const x = $(e, 'button'); e.dataset.on = String(st.on === i); x.innerHTML = st.on === i ? `${TICK}${esc(S.mine)}` : esc(S.own); x.classList.toggle('u-main', st.on == null); x.setAttribute('aria-pressed', String(st.on === i)); });
    if (!st.sent) { G.say(''); G.now(S.lead, $(body, '.tm-r button')); return; }
    if (st.on == null) { G.say(S.point, 'no', [S.unsure, () => own(-1)]); G.now(S.ownLead, null); return; }
    G.say(st.on < 0 ? S.unsureKept : M[st.on].kept, 'yes'); G.end(st.on < 0 ? S.unsureDone : S.done);
  };
  // not sure (-1): no map is marked, and the committee of the next chapter is the central one
  const own = (v) => { if (ctx.revisit) return; st.on = +v; save(); ctx.store.set(S.store, M[Math.max(0, +v)].id); ctx.answer({ trackingId: S.tracking[0].id, response: abc(+v < 0 ? M.length : +v), result: 'neutral' }); paint(); };
  acts(body, {
    send: () => { if (ctx.revisit) return; st.sent = true; save(); paint(); if (!reducedMotion()) $$(body, '.tm-g li').forEach((li, i) => { const p = $(li, '.mp'), n = p.getTotalLength(), d = 250 + i * 700; p.animate([{ strokeDasharray: n, strokeDashoffset: n }, { strokeDasharray: n, strokeDashoffset: 0 }], { duration: 800, delay: d, fill: 'backwards', easing: 'ease-in-out' }); pop($(li, '.md'), d + 800); rise($(li, 'p'), d + 850); rise($(li, 'button'), 2600); }); $(body, '.tm-g button').focus({ preventScroll: true }); },
    own,
  });
  paint();
});

/* ---------------------------------------------------------------- E6 sendBack: flag four lines of a card (scored, two Checks) ---------- */
export const sendBack = base((s, { opt }) => [s.title, opt(s.lines.map((l) => [l.name, l.text]))], (ctx) => {
  const S = ctx.screen, L = S.lines, bad = L.map((l, i) => (l.fix ? i : -1)).filter((i) => i >= 0), N = bad.length, [st, save] = state(ctx, { on: [], lock: [], back: [], n: 0, fin: 0, own: [] }, { fin: 1, own: bad, n: 1 });
  const body = el(`<div class="u u-back"><aside class="sb-p"><h2 id="sb-t">${esc(S.title)}</h2><img src="${esc(S.pic)}" alt=""><div aria-hidden="true"><b>${esc(S.flagged)}</b><p></p></div></aside><section class="sb-c" aria-labelledby="sb-t"><ul></ul></section></div>`); stage(ctx, 'sendBack', body); const G = guide(ctx, body), U = $(body, 'ul'); let had = -1;
  // four places beside the card: every line that goes back fills one
  const slots = () => { const on = st.fin ? bad.map((i) => st.own.includes(i)).sort((x, y) => y - x) : bad.map((_, k) => k < st.on.length), n = on.filter(Boolean).length; $(body, '.sb-p p').innerHTML = on.map((x, k) => `<i data-on="${x}" data-lock="${!!st.fin || k < st.lock.length}">${x && (st.fin || k < st.lock.length) ? TICK : ic('flag', 26)}</i>`).join(''); if (had >= 0 && n > had) pop($$(body, '.sb-p i')[n - 1]); had = n; };
  const paint = (msg) => {
    slots();
    U.innerHTML = L.map((l, i) => {
      const f = st.on.includes(i), lock = st.lock.includes(i);
      if (st.fin) return `<li data-k="${l.fix ? 'fixed' : ''}"><b>${esc(l.name)}</b><span>${esc(l.fix || l.text)}</span>${l.fix ? `<em data-miss="${!st.own.includes(i)}">${st.own.includes(i) ? TICK : `${ic('flag', 18)}${esc(S.missed)}. `}${esc(l.why)}</em>` : st.back?.includes(i) ? `<em class="sb-keep">${esc(l.keep)}</em>` : ''}</li>`;
      const inner = `<b>${esc(l.name)}</b><span>${esc(l.text)}</span>${!f && st.back?.includes(i) ? `<em class="sb-keep">${esc(l.keep)}</em>` : `<em class="sb-b">${lock ? TICK : ic('flag', 20)}${esc(S.flagged)}</em>`}`;
      return `<li>${lock ? `<div data-on="true" data-lock="true">${inner}</div>` : b('f', i, inner, '', { on: f })}</li>`;
    }).join('');
    if (st.fin) { const n = bad.filter((i) => st.own.includes(i)).length; G.say(n === N ? S.point : fmt(S.shown, { n }), n === N ? 'right' : 'no'); G.end(S.done); return; }
    const left = N - st.on.length;
    if (left) { G.say(msg || (st.on.length ? fmt(left === 1 ? S.oneLeft : S.left, { n: left }) : ''), 'no'); G.now(st.n ? S.againLead : S.lead, !st.n && !st.on.length ? { press: $(U, '.sb-b') } : null); } else G.now(S.checkLead, G.say(S.ready, '', [ctx.ui.buttons.check, check]));
  };
  const check = () => {
    if (ctx.revisit || st.fin) return; const ok = st.on.filter((i) => bad.includes(i)); st.n += 1;
    if (ok.length === N || st.n > 1) { st.own = ok; st.back = st.on.filter((i) => !bad.includes(i)); bad.forEach((i, k) => ctx.answer({ trackingId: S.tracking[k].id, response: ok.includes(i) ? 'a' : 'b', result: ok.includes(i) ? 'correct' : 'wrong' })); st.fin = 1; save(); paint(); if (!reducedMotion()) $$(U, '[data-k="fixed"]').forEach((e, i) => rise(e, i * 200)); return; }
    st.lock = ok; st.back = st.on.filter((i) => !bad.includes(i)); st.on = [...ok]; /* a line that can stay says why */ save(); ctx.secondTry(); paint(fmt(ok.length ? S.back : S.backNone, { n: ok.length }));
  };
  acts(body, { f: (v) => {
    if (ctx.revisit || st.fin) return; const i = +v; if (st.on.includes(i)) st.on = st.on.filter((x) => x !== i); else if (st.on.length < N) st.on.push(i); else { G.say(S.full, '', [ctx.ui.buttons.check, check]); return; } save(); paint(); $(U, `[data-v="${i}"]`)?.focus({ preventScroll: true });
  } });
  paint(st.n && !st.fin && st.on.length === st.lock.length ? fmt(st.lock.length ? S.back : S.backNone, { n: st.lock.length }) : ''); if (!ctx.revisit && st.n === 1 && !st.fin) queueMicrotask(() => ctx.secondTry());
});
