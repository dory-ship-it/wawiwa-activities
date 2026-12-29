// EAI M6 L1: this lesson's own screen types, part three (Chapters 1 to 4). Helpers and the shared way of working are in m6l1.js.
// Every word comes from content/m6l1.json (planning/build-content.mjs).
import { reducedMotion } from '../src/util.js?v=44cfca03';
import { dragDrop } from '../src/drag.js?v=44cfca03';
import { esc, el, $, $$, fmt, base, stage, ic, TICK, CROSS, still, later, guide, acts, b, state, rise, pop, abc, photoLayer, PATH } from './m6l1.js?v=44cfca03';

export const ROBOT = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="8" width="16" height="12" rx="3.500" fill="currentColor"/><path d="M12 8V4M1.800 12v4M22.200 12v4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="3.200" r="1.900" fill="currentColor"/><circle class="e" cx="9" cy="13.500" r="1.700"/><circle class="e" cx="15" cy="13.500" r="1.700"/></svg>';
const PERSON = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="7.200" r="4.500" fill="currentColor"/><path d="M3 22c0-5 4-8 9-8s9 3 9 8z" fill="currentColor"/></svg>';
const shake = (e) => { if (e && !reducedMotion()) e.animate([{ transform: 'none' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], { duration: 280 }); };

/* ---------------------------------------------------------------- A3, A5, D3, E3 rounds (scored, one try each; as in M5 L5) ---------- */
// one situation at a time and its answers. look: pic (a picture with the question on it), limits (four things to choose from), case (a paper that gets a decision)
export const rounds = base((s, { opt }) => [s.sets[0].text, opt(s.sets[0].options.map((o) => [o.label, o.text]))], (ctx) => {
  const S = ctx.screen, Q = S.sets, right = (q) => q.options.findIndex((o) => o.correct), [st, save] = state(ctx, { i: 0, a: [] }, { i: 0, a: Q.map(right) }); if (ctx.revisit) st.i = 0;
  const body = el(`<div class="u u-rounds" data-look="${S.look}"><section class="ro-q"></section><div class="ro-o"></div></div>`); stage(ctx, 'rounds', body); const G = guide(ctx, body), P = $(body, '.ro-q');
  const paint = (fresh) => {
    const q = Q[st.i], a = st.a[st.i], did = a != null, last = st.i === Q.length - 1, n = Q.length > 1 ? `<small>${q.topic ? `${esc(q.topic)} · ` : ''}${esc(fmt(S.count, { n: st.i + 1, total: Q.length }))}</small>` : '';
    P.innerHTML = S.look === 'pic' ? `<img src="${esc(S.pic)}" alt=""><div>${n}<p>${esc(q.text)}</p></div>`
      : `${S.by ? `<img src="${esc(q.pic)}" alt="">` : ''}<div>${n}<p>${esc(q.text)}</p></div>${S.by ? `<div class="cs-s" data-k="${!did ? '' : q.options[a].correct ? 'ok' : 'no'}"><small>${esc(S.by)}</small><b>${did ? esc(q.options[a].label) : ''}</b></div>` : `<img src="${esc(q.pic)}" alt="">`}`;
    if (S.look === 'pic' && S.picAt) $(P, 'img').style.objectPosition = S.picAt;
    if (fresh) rise($(P, 'div')); if (did && S.by && !still(ctx)) $(P, '.cs-s').animate([{ transform: 'rotate(-14deg) scale(1.9)', opacity: 0 }, { transform: 'rotate(-3deg) scale(.95)', opacity: 1, offset: 0.7 }, { transform: 'rotate(-4deg)' }], { duration: 380, easing: 'ease-in' }); // the answer lands on the file like a stamp
    $(body, '.ro-o').innerHTML = q.options.map((o, i) => b('p', i, `${o.icon ? ic(o.icon, 30) : ''}<span><b>${esc(o.label)}</b>${o.text ? `<em>${esc(o.text)}</em>` : ''}</span><i${did ? '' : ' class="ro-r"'}>${did && (o.correct || i === a) ? (o.correct ? TICK : CROSS) : ''}</i>`, 'ro-b', { off: did, on: did ? i === a : null, r: !did ? '' : o.correct ? 'correct' : i === a ? 'wrong' : 'off' })).join('');
    if (!did) { G.say(''); G.now(S.lead, $(body, '.ro-o')); return; }
    const o = q.options[a], on = G.say(o.why, o.correct ? 'right' : 'wrong', last ? null : [S.next, () => { st.i += 1; if (!ctx.revisit) save(); paint(true); }]);
    if (last) G.end(S.done); else G.now(S.onLead, on);
  };
  acts(body, { p: (v) => {
    if (ctx.revisit) return; const q = Q[st.i], o = q.options[+v]; if (st.a[st.i] != null) return; st.a[st.i] = +v; save(); ctx.answer({ trackingId: S.tracking[st.i].id, response: abc(+v), result: o.correct ? 'correct' : 'wrong' });
    // the personal path: A3 and A5 keep how many were right, B2 adds its own five and sets the level
    if (S.path && st.a.length === Q.length) ctx.store.set(`${PATH}_${S.path}`, String(st.a.filter((x, i) => x === right(Q[i])).length));
    paint(false);
  } });
  paint(false); if (ctx.revisit) G.end(S.done);
});

/* ---------------------------------------------------------------- A1 twoChairs: one line between two views ----------- */
// the same agent, drawn twice; the line shows how much of each view is seen. A real slider: mouse, touch, arrow keys, or a click
export const twoChairs = base((s) => s.sides.map((x) => [x.title, x.cards.map((c) => [c.title, c.text])]), (ctx) => {
  const S = ctx.screen, [A, B] = S.sides, [st, save] = state(ctx, { at: 96, seen: false }, { at: 4, seen: true });
  const side = (x, k) => `<section class="tc-s" data-side="${k}"><h2>${ic(x.icon, 30)}${esc(x.title)}</h2><ul>${x.cards.map((c) => `<li>${ic(c.icon, 40)}<h3>${esc(c.title)}</h3><p>${esc(c.text)}</p></li>`).join('')}</ul></section>`;
  const body = el(`<div class="u u-chairs"><div class="tc-b">${side(B, 'b')}${side(A, 'a')}<i class="tc-l" aria-hidden="true"><b>${ic('chevron-left', 22)}${ic('chevron-right', 22)}</b></i><input type="range" min="4" max="96" step="1" aria-label="${esc(S.slider)}"></div></div>`); stage(ctx, 'twoChairs', body);
  const G = guide(ctx, body), box = $(body, '.tc-b'), R = $(body, 'input'), top = $(body, '[data-side="a"]'), low = $(body, '[data-side="b"]'), grip = $(body, '.tc-l b'); let raf = 0;
  const draw = (v) => { box.style.setProperty('--at', `${v}%`); R.value = String(v); R.setAttribute('aria-valuetext', v > 50 ? A.title : B.title); top.setAttribute('aria-hidden', String(v < 50)); low.setAttribute('aria-hidden', String(v > 50)); box.dataset.at = v >= 96 ? 'a' : v <= 4 ? 'b' : ''; };
  const slide = (to) => { cancelAnimationFrame(raf); if (reducedMotion()) { draw(to); return; } const from = +R.value, t0 = performance.now(), f = (t) => { const q = Math.min(1, (t - t0) / 420), e = 1 - (1 - q) ** 3; draw(from + (to - from) * e); if (q < 1 && body.isConnected) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); };
  const done = () => { G.say(S.point, 'yes'); G.end(S.done); };
  R.addEventListener('input', () => { cancelAnimationFrame(raf); draw(+R.value); });
  R.addEventListener('change', () => { const to = +R.value < (st.seen ? 50 : 70) ? 4 : 96; slide(to); if (to === 4 && !st.seen) { st.seen = true; if (!ctx.revisit) save(); done(); } });
  R.addEventListener('keydown', (e) => { const go = { ArrowLeft: 4, ArrowDown: 4, Home: 4, ArrowRight: 96, ArrowUp: 96, End: 96 }[e.key]; if (go == null) return; e.preventDefault(); slide(go); if (go === 4 && !st.seen) { st.seen = true; save(); done(); } });
  draw(st.seen ? 4 : 96); if (st.seen) done(); else G.now(S.lead, { carry: grip, to: (p) => ({ x: p.x - 260, y: p.y }) });
  return { unmount() { cancelAnimationFrame(raf); } };
});

/* ---------------------------------------------------------------- B1 levels: the same agent, five levels of freedom --- */
export const levels = base((s) => [s.levels.map((l) => l.name), s.levels[0].path.map((p) => p[1])], (ctx) => {
  const S = ctx.screen, L = S.levels, last = L.length - 1, [st, save] = state(ctx, { i: 0, max: 0 }, { i: last, max: last });
  const body = el('<div class="u u-levels"><ol class="lv-r"></ol><section class="lv-p" aria-live="polite"></section></div>'); stage(ctx, 'levels', body); const G = guide(ctx, body);
  const paint = (fresh) => {
    const x = L[st.i];
    $(body, '.lv-r').innerHTML = L.map((l, i) => `<li data-on="${i === st.i}"${i === st.i ? ' aria-current="step"' : ''}>${i <= st.max && i !== st.i ? b('go', i, `<b>${i + 1}</b><span>${esc(l.name)}</span>`) : `<div><b>${i + 1}</b><span>${esc(l.name)}</span></div>`}</li>`).join('');
    $(body, '.lv-p').innerHTML = `<h2 class="w-sr-only">${esc(x.name)}</h2><ol>${x.path.map(([who, t, pic]) => `<li data-who="${who}"><img src="${esc(pic)}" alt=""><span>${who === 'agent' ? ROBOT : who === 'person' ? PERSON : ic('file-text', 26)}${esc(t)}</span></li>`).join('')}</ol>`;
    if (fresh) $$(body, '.lv-p li').forEach((e, i) => rise(e, i * 170));
    const done = st.max === last, on = G.say(x.line, '', st.i < last ? [st.i < st.max ? S.nextSeen : S.next, () => { st.i += 1; st.max = Math.max(st.max, st.i); if (!ctx.revisit) save(); paint(true); $(G.strip, 'button')?.focus({ preventScroll: true }); }] : null);
    if (done) G.end(S.done); else G.now(st.i ? S.onLead : S.lead, on);
  };
  acts(body, { go: (v) => { st.i = +v; if (!ctx.revisit) save(); paint(true); } });
  paint();
});

/* ---------------------------------------------------------------- B2 stairs: five agents, five steps (scored, two Checks) ---------- */
export const stairs = base((s, { opt }) => [s.steps, opt(s.cards.map((c) => c.text))], (ctx) => {
  const S = ctx.screen, C = S.cards, N = S.steps.length, key = C.map((c) => c.step), [st, save] = state(ctx, { at: {}, n: 0, lock: [], fin: 0, own: {} }, { at: Object.fromEntries(key.map((k, i) => [i, k])), fin: 1, own: Object.fromEntries(key.map((k, i) => [i, k])) });
  const body = el('<div class="u u-stairs"><section class="sr-t"></section><ol class="sr-s"></ol><p class="w-sr-only" aria-live="assertive"></p></div>'); stage(ctx, 'stairs', body); const G = guide(ctx, body), live = $(body, 'p.w-sr-only');
  const cardOn = (s) => { const i = Object.keys(st.at).find((k) => st.at[k] === s); return i == null ? null : +i; };
  const card = (i, cls = '') => `<button type="button" class="sr-c ${cls}" data-card="${i}" aria-pressed="false">${ic('g-grip', 20)}<span>${esc(C[i].text)}</span></button>`;
  const paint = (msg, kind) => {
    const tray = C.map((_, i) => i).filter((i) => st.at[i] == null);
    $(body, '.sr-t').dataset.end = String(!!st.fin);
    $(body, '.sr-t').innerHTML = st.fin ? `<ol>${[...S.steps.keys()].reverse().map((s) => `<li>${esc(C[key.indexOf(s)].why)}</li>`).join('')}</ol>` : `<h2>${esc(S.tray)}</h2>${tray.map((i) => card(i)).join('')}`;
    $(body, '.sr-s').innerHTML = [...S.steps.keys()].reverse().map((s) => {
      const i = cardOn(s), lock = i != null && (st.fin || st.lock.includes(i)), miss = st.fin && st.own[i] !== s;
      return `<li data-s="${s}" data-full="${i != null}"><b>${s + 1}</b><span>${esc(S.steps[s])}</span><div class="sr-d">${i == null ? '' : lock ? `<div class="sr-c" data-ok="${miss ? 'shown' : 'true'}">${TICK}<span>${esc(C[i].text)}${miss && st.own[i] != null ? `<small>${esc(fmt(S.chose, { n: st.own[i] + 1 }))}</small>` : ''}</span></div>` : card(i)}</div></li>`;
    }).join('');
    if (st.fin) { const n = key.filter((k, i) => st.own[i] === k).length; G.say(n === N ? S.point : fmt(S.shown, { n }), n === N ? 'right' : 'no'); G.end(S.done); return; }
    const rows = $$(body, '.sr-s li'), D = dragDrop({ ui: ctx.ui, live, nameOf: (e) => C[+e.dataset.card].text, targets: rows.map((e) => ({ id: +e.dataset.s, el: e, name: S.steps[+e.dataset.s] })).sort((x, y) => x.id - y.id),
      onDrop: (e, s) => { const i = +e.dataset.card, was = cardOn(s); if (was === i) return 'returned'; if (was != null && st.lock.includes(was)) return 'returned'; const from = st.at[i]; if (was != null) { if (from == null) delete st.at[was]; else st.at[was] = from; } st.at[i] = s; save(); queueMicrotask(() => { paint(); ($(body, '.sr-t .sr-c') || $(G.strip, 'button'))?.focus({ preventScroll: true }); }); return 'placed'; } });
    if (!ctx.revisit) $$(body, 'button.sr-c').forEach((e) => D.add(e));
    if (tray.length) { G.say(msg || '', kind || 'no'); const c = $(body, '.sr-t .sr-c'); G.now(st.n ? S.againLead : S.lead, st.n ? null : { carry: c, to: (p) => ({ x: p.x + c.getBoundingClientRect().width * 0.62, y: p.y + 6 }) }); return; }
    G.now(S.checkLead, G.say(S.ready, '', [ctx.ui.buttons.check, check]));
  };
  const check = () => {
    if (ctx.revisit || st.fin) return; const ok = key.map((k, i) => (st.at[i] === k ? i : -1)).filter((i) => i >= 0); st.n += 1;
    if (ok.length === N || st.n > 1) {
      st.own = { ...st.at }; key.forEach((k, i) => ctx.answer({ trackingId: S.tracking[i].id, response: abc(st.at[i]), result: st.at[i] === k ? 'correct' : 'wrong' })); st.fin = 1; st.at = Object.fromEntries(key.map((k, i) => [i, k]));
      ctx.store.set(PATH, String(ok.length + Number(ctx.store.get(`${PATH}_A`) || 0) + Number(ctx.store.get(`${PATH}_B`) || 0))); save(); paint(); if (!ctx.revisit) $$(body, '.sr-t li').forEach((e, i) => rise(e, i * 90)); return;
    }
    st.lock = ok; st.at = Object.fromEntries(ok.map((i) => [i, st.at[i]])); save(); ctx.secondTry(); paint(fmt(ok.length ? S.back : S.backNone, { n: ok.length })); shake($(body, '.sr-t'));
  };
  paint(st.n && !st.fin && Object.keys(st.at).length === st.lock.length ? fmt(st.lock.length ? S.back : S.backNone, { n: st.lock.length }) : '');
  if (!ctx.revisit && st.n === 1 && !st.fin) queueMicrotask(() => ctx.secondTry()); // (back in the middle of the second try)
});

/* ---------------------------------------------------------------- B3, D0 guess: a guess first, then what happened (not scored) ----- */
// look: log (one line of a log), doors (a photo of a corridor; the way of one key, door after door)
export const guess = base((s, { opt }) => [s.ask, opt(s.options.map((o) => o.label))], (ctx) => {
  const S = ctx.screen, O = S.options, W = S.way || [], [st, save] = state(ctx, { a: null, n: 0 }, { a: O.findIndex((o) => o.right), n: W.length });
  const body = el(`<div class="u u-guess" data-look="${S.look}">${S.log ? `<section class="gs-l"><h2>${esc(S.log.title)}</h2><table><tr>${S.log.heads.map((t) => `<th scope="col">${esc(t)}</th>`).join('')}</tr><tr>${S.log.row.map((t, i) => `<td>${i === 1 ? `<b>${esc(t)}</b>` : esc(t)}</td>`).join('')}</tr></table></section>` : ''}<section class="gs-q"></section>${W.length ? '<ol class="gs-w"></ol>' : ''}</div>`); stage(ctx, 'guess', body);
  const G = guide(ctx, body), Q = $(body, '.gs-q'); if (S.layer) photoLayer(ctx, S.photo.src, S.layer);
  const paint = (fresh) => {
    const did = st.a != null; body.dataset.did = String(did);
    Q.innerHTML = `<h2>${esc(S.ask)}</h2><div>${O.map((o, i) => b('g', i, `${did && o.right ? TICK : ''}<span>${esc(o.label)}</span>${did && i === st.a ? `<small>${esc(S.yours)}</small>` : ''}`, 'gs-b', { off: did, on: did ? i === st.a : null, r: !did ? '' : o.right ? 'right' : 'off' })).join('')}</div>`;
    if (!did) { G.say(''); G.now(S.lead, $(Q, 'div')); return; }
    if (W.length) {
      $(body, '.gs-w').innerHTML = W.map((w, i) => (i < st.n ? `<li>${ic(w.icon, 40)}<h2>${esc(w.title)}</h2><p>${esc(w.text)}</p></li>` : '')).join(''); if (fresh && st.n) rise($$(body, '.gs-w li')[st.n - 1]);
      if (st.n < W.length) { G.now(st.n ? S.wayLead : S.openLead, G.say(st.n ? W[st.n - 1].next : O[st.a].why, 'no', [st.n ? S.next : S.open, () => { if (ctx.revisit) return; st.n += 1; save(); paint(true); $(G.strip, 'button')?.focus({ preventScroll: true }); }])); return; }
      G.say(S.point, 'yes'); if (S.source) G.strip.firstChild.append(Object.assign(document.createElement('small'), { textContent: S.source })); G.end(S.done); return;
    }
    G.say(O[st.a].why || S.point, 'yes'); G.end(S.done);
  };
  acts(body, { g: (v) => { if (ctx.revisit || st.a != null) return; st.a = +v; save(); ctx.answer({ trackingId: S.tracking[0].id, response: abc(+v), result: 'neutral' }); paint(true); } });
  paint();
});

/* ---------------------------------------------------------------- C1 fourWays: press Delete four times ---------------- */
export const fourWays = base((s) => s.ways.map((w) => [w.name, w.says]), (ctx) => {
  const S = ctx.screen, W = S.ways, [st, save] = state(ctx, { did: [] }, { did: W.map((_, i) => i) });
  const body = el('<div class="u u-ways"><ul class="wy-g"></ul><ul class="wy-t" hidden></ul></div>'); stage(ctx, 'fourWays', body); const G = guide(ctx, body);
  const paint = (now) => {
    const all = st.did.length === W.length; body.dataset.all = String(all);
    $(body, '.wy-g').innerHTML = W.map((w, i) => { const d = st.did.includes(i); return `<li data-d="${d ? (w.holds ? 'held' : 'gone') : ''}">${ic(w.icon, 34)}<h2>${esc(w.name)}</h2><p>${esc(w.says)}</p><div class="wy-r">${ic(d ? (w.holds ? 'lock' : 'x') : 'file-text', 24)}<span>${esc(S.record)}</span></div>${d ? `<b>${esc(w.holds ? S.held : S.gone)}</b><p>${esc(w.why)}</p>` : b('del', i, esc(S.del), 'u-btn u-main', { label: `${S.del}: ${w.name}` })}</li>`; }).join('');
    if (now != null) { const li = $$(body, '.wy-g li')[now]; if (W[now].holds) shake($(li, '.wy-r')); else pop($(li, '.wy-r')); pop($(li, ':scope > b'), 220); }
    const T = $(body, '.wy-t'); T.hidden = !all; G.strip.hidden = all;
    if (all) { T.innerHTML = S.terms.map((t) => `<li><b>${esc(t.name)}</b><span>${esc(t.text)}</span></li>`).join(''); if (now != null) $$(T, 'li').forEach((e, i) => rise(e, 500 + i * 260)); G.end(S.done); return; }
    G.say(st.did.length ? S.left[st.did.length - 1] : '', 'no'); G.now(st.did.length ? S.moreLead : S.lead, st.did.length ? null : $(body, '.wy-g button'));
  };
  acts(body, { del: (v) => { if (ctx.revisit || st.did.includes(+v)) return; st.did.push(+v); save(); paint(+v); later(body, 0, () => $(body, '.wy-g button')?.focus({ preventScroll: true })); } });
  paint();
});
