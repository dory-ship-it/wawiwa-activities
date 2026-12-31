// EAI M6 L2: this lesson's own screen types, part five (Chapters 3 to 6). Helpers and the shared way of working are in m6l2.js.
// Every word comes from content/m6l2.json (planning/build-content.mjs).
import { reducedMotion, resolveLink } from '../src/util.js?v=2c99f4f5';
import { cfg } from '../src/config.js?v=2c99f4f5';
import { esc, el, $, $$, fmt, finish, base, stage, ic, TICK, CROSS, later, guide, acts, b, state, rise, pop, abc, pathOf } from './m6l2.js?v=2c99f4f5';
import { copy } from './m6l2d.js?v=2c99f4f5';

/* ---------------------------------------------------------------- C1 stopStory: one story, three places to stop it ---- */
export const stopStory = base((s, { opt }) => [s.start, opt(s.points.map((p) => [p.text, s.stop]))], (ctx) => {
  const S = ctx.screen, P = S.points, [st, save] = state(ctx, { seen: [] }, { seen: [0, 1, 2] });
  const body = el(`<div class="u u-story"><p class="st-0"><b>${esc(S.startLabel)}</b> ${esc(S.start)}</p><ol class="st-g"></ol></div>`); stage(ctx, 'stopStory', body); const G = guide(ctx, body), W = $(body, '.st-g');
  const paint = (now) => {
    const n = st.seen.length, all = n === P.length;
    W.innerHTML = P.map((p, i) => { const did = st.seen.includes(i); return `<li data-k="${did ? p.k : ''}"><figure><img src="${esc(p.pic)}" alt="">${did ? `<h2>${esc(p.name)}</h2>` : ''}</figure><p>${esc(p.text)}</p>${did ? `<p class="st-w">${esc(p.why)}</p>` : b('stop', i, esc(S.stop), 'u-btn u-main', { label: `${S.stop}: ${p.text}` })}</li>`; }).join('');
    if (now != null) { const e = W.children[now]; pop($(e, 'h2')); rise($(e, '.st-w'), 250); }
    if (all) { G.say(S.point, 'yes'); if (now != null) rise(G.strip, 700); G.end(S.done); return; }
    G.now(n ? S.moreLead : S.lead, n ? null : $(W, 'button'));
  };
  acts(body, { stop: (v) => { if (ctx.revisit || st.seen.includes(+v)) return; st.seen.push(+v); save(); paint(+v); $(W, 'button')?.focus({ preventScroll: true }); } });
  paint();
});

/* ---------------------------------------------------------------- D3 twoTools: rollback and restore on one sheet ------ */
// core: guess, Rollback, Restore. support: what happened is told again first. stretch: the learner chooses which tool comes first
export const twoTools = base((s, { opt }) => [s.sheet, s.head, s.rows.map((r) => [r.id, r.text]), s.ask, opt(s.guesses)], (ctx) => {
  const S = ctx.screen, lv = pathOf(ctx), free = lv === 'stretch', [st, save] = state(ctx, { g: null, did: [] }, { g: 1, did: ['roll', 'back'] });
  const body = el('<div class="u u-tools"><section class="u-sheet tt-s"></section><section class="tt-p u-card" aria-live="polite"></section></div>'); stage(ctx, 'twoTools', body); const G = guide(ctx, body), T = $(body, '.tt-s'), P = $(body, '.tt-p'); G.strip.hidden = true;
  const sheet = (fresh) => {
    const roll = st.did.includes('roll'), back = st.did.includes('back');
    const rows = S.rows.filter((r) => !r.late || free || roll).map((r) => { const gone = r.late && back, bad = r.moved ? !back : r.late ? free && !gone : false, team = gone ? S.gone : bad ? S.wrongTeam : r.team; return { ...r, team, k: gone ? 'gone' : bad ? 'bad' : r.moved && back ? 'good' : r.late ? 'good' : '' }; });
    T.innerHTML = `<h2>${esc(S.sheet)}<small>${esc(S.versions[+roll])}</small></h2><table><thead><tr>${S.head.map((t) => `<th scope="col">${esc(t)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr data-k="${r.k}" data-id="${r.id}"><td>${esc(r.id)}</td><td>${esc(r.text)}</td><td><b>${esc(r.team)}</b></td><td>${esc(r.time)}</td></tr>`).join('')}</tbody></table>`;
    if (fresh) (st.did.at(-1) === 'back' ? $$(T, '[data-k="good"] b, [data-k="gone"] b') : $$(T, '[data-id="R34"]')).forEach((e, i) => pop(e, 200 + i * 200));
  };
  const paint = (fresh) => {
    sheet(fresh); const n = st.did.length, last = st.did.at(-1), end = n === 2;
    if (end) { P.innerHTML = `<h2>${esc(S.after[last][n - 1 || 0] || S.after[last][0])}</h2><dl>${S.tools.map((t) => `<div><dt>${esc(t.name)}</dt><dd>${esc(t.text)}</dd></div>`).join('')}</dl>`; if (fresh) rise($(P, 'dl'), 900); G.end(S.done); return; }
    if (n) { const to = last === 'roll' ? 'back' : 'roll'; P.innerHTML = `<h2>${esc(free ? S.afterFree[last] : `${st.g === 1 ? S.hit : S.miss} ${S.after.roll[0]}`)}</h2>${b('do', to, esc(S.then[to]), 'u-btn u-main')}`; if (fresh) rise(P); G.now(S.thenLead[to], $(P, 'button')); return; }
    if (free) { P.innerHTML = `<h2>${esc(S.askFree)}</h2><div class="tt-b">${S.tools.map((t) => b('do', t.id, `${ic(t.icon, 24)}${esc(t.name)}`, 'u-btn')).join('')}</div>`; G.now(S.leadFree, $(P, '.tt-b')); return; }
    P.innerHTML = `${lv === 'support' ? `<p class="tt-h">${esc(S.help)}</p>` : ''}<h2>${esc(S.ask)}</h2><div class="tt-b">${S.guesses.map((t, i) => b('g', i, esc(t), 'u-btn')).join('')}</div>`; G.now(S.lead, $(P, '.tt-b'));
  };
  const use = (id) => { if (ctx.revisit || st.did.includes(id)) return; st.did.push(id); save(); paint(true); $(P, 'button')?.focus({ preventScroll: true }); };
  acts(body, { g: (v) => { if (ctx.revisit || st.g != null) return; st.g = +v; ctx.answer({ trackingId: S.tracking[0].id, response: abc(+v), result: 'neutral' }); use('roll'); }, do: (v) => { if (free && !st.did.length) ctx.answer({ trackingId: S.tracking[0].id, response: v === 'roll' ? 'c' : 'd', result: 'neutral' }); use(v); } });
  paint();
});

/* ---------------------------------------------------------------- E1 twoDoors: the vendor's, or yours ----------------- */
export const twoDoors = base((s, { opt }) => [s.faults[0].text, opt(s.doors)], (ctx) => {
  const S = ctx.screen, I = S.faults, last = I.length - 1, [st, save] = state(ctx, { i: 0, a: [], end: false }, { i: last, a: I.map((x) => x.door), end: true });
  const body = el('<div class="u u-doors"><section class="dr-c u-card" aria-live="polite"></section><div class="dr-g"></div></div>'); stage(ctx, 'twoDoors', body); const G = guide(ctx, body), C = $(body, '.dr-c'), W = $(body, '.dr-g');
  const paint = (fresh) => {
    const x = I[st.i], did = st.a[st.i] != null; C.dataset.end = String(st.end);
    C.innerHTML = st.end ? `<h2>${esc(S.twist.title)}</h2><p>${esc(S.twist.text)}</p><small>${esc(S.twist.source)}</small>` : `<small>${esc(fmt(S.count, { n: st.i + 1, total: I.length }))}</small><h2>${esc(x.text)}</h2>`;
    W.innerHTML = S.doors.map((d, k) => { const mine = I.filter((y, i) => y.door === k && st.a[i] != null), inner = `<img src="${esc(S.pics[k])}" alt=""><b>${esc(d)}</b><ul>${mine.map((y) => `<li${y === x && did ? ' data-now="true"' : ''}>${esc(y.short)}</li>`).join('')}</ul>`; return did || st.end ? `<div class="dr-d">${inner}</div>` : b('a', k, inner, 'dr-d'); }).join('');
    if (fresh) { if (did && !st.end) pop($(W, '[data-now]')); else rise(C); }
    if (st.end) { G.say(S.point, 'yes'); G.end(S.done); return; }
    if (!did) { G.say(''); G.now(st.i ? S.moreLead : S.lead, st.i ? null : W); return; }
    G.now(S.onLead, G.say(`${st.a[st.i] === x.door ? S.hit : S.miss} ${x.why}`, 'no', [st.i < last ? S.next : S.see, () => { if (ctx.revisit) return; if (st.i < last) st.i += 1; else st.end = true; save(); paint(true); $(W, 'button')?.focus({ preventScroll: true }); }]));
  };
  acts(body, { a: (v) => { if (ctx.revisit || st.a[st.i] != null) return; st.a[st.i] = +v; save(); ctx.answer({ trackingId: S.tracking[st.i].id, response: abc(+v), result: 'neutral' }); paint(true); $(G.strip, 'button')?.focus({ preventScroll: true }); } });
  paint();
});

/* ---------------------------------------------------------------- E2 leaveInTime: what to copy, when to move, what to write -- */
export const leaveInTime = base((s, { opt }) => [s.life.map((x) => x), s.email.title, s.email.text, opt(s.things.map((t) => t.name))], (ctx) => {
  const S = ctx.screen, A = S.things, need = A.filter((t) => !t.no).length, [st, save] = state(ctx, { on: [], bad: [], p: 0, a: null, no: [] }, { on: A.flatMap((t, i) => (t.no ? [] : [i])), bad: [], p: 3, a: null, no: [] });
  const body = el(`<div class="u u-leave"><ol class="lv-l">${S.life.map(([n, t], i) => `<li data-on="${i === S.now}"><b>${esc(n)}</b><span>${esc(t)}</span></li>`).join('')}</ol><section class="lv-m u-card"></section><section class="lv-r" aria-live="polite"></section></div>`); stage(ctx, 'leaveInTime', body);
  const G = guide(ctx, body), M = $(body, '.lv-m'), R = $(body, '.lv-r');
  const bar = (t, n) => `<div class="lv-b"><p>${esc(t)}<b>${n}</b></p><svg viewBox="0 0 500 22" preserveAspectRatio="none" aria-hidden="true"><rect width="500" height="22" rx="6"/><rect class="f" width="${n * 10}" height="22" rx="6"/></svg></div>`;
  const next = () => { if (ctx.revisit) return; st.p += 1; st.a = null; st.no = []; save(); paint(true); $(M, 'button')?.focus({ preventScroll: true }); };
  const paint = (fresh, last) => {
    const e = S.email, p = st.p;
    if (p === 0) {
      const all = st.on.length === need; M.innerHTML = `<small>${esc(e.from)}</small><h2>${esc(e.title)}</h2><p>${esc(e.text)}</p>`;
      R.dataset.p = 'save'; R.innerHTML = A.map((t, i) => { const did = st.on.includes(i), bad = st.bad.includes(i); return b('copy', i, `${ic(t.icon, 34)}<b>${esc(t.name)}</b><span>${did ? `${TICK}${esc(S.saved)}` : bad ? esc(S.leave) : ''}</span>`, 'lv-c', { off: did || bad || all, r: did ? 'done' : bad ? 'off' : '' }); }).join('');
      if (all) { G.now(S.savedLead, G.say(S.allSaved, 'right', [S.test, next])); return; }
      G.say(last == null ? '' : A[last].no || '', 'wrong'); G.now(st.on.length || st.bad.length ? fmt(S.moreLead, { n: need - st.on.length }) : S.lead, st.on.length || st.bad.length ? null : R); return;
    }
    const q = S.asks[Math.min(p, 2) - 1], end = p === 3, right = q.answers.findIndex((x) => !x.no), ok = end || st.a === right, file = p >= 2;
    R.dataset.p = 'test'; R.innerHTML = file ? `<div class="u-card lv-f"><h2>${esc(S.file)}</h2><p>${esc(S.fileLine)} <b data-k="${ok ? 'ok' : ''}">${ok ? esc(q.answers[right].text) : ''}</b></p></div>` : `<div class="u-card"><h2>${esc(S.setTitle)}</h2>${bar(S.models[0], S.scores[0])}${bar(S.models[1], S.scores[1])}</div>`;
    M.innerHTML = `<h2>${esc(q.ask)}</h2><div class="lv-q">${q.answers.map((x, i) => b('a', i, `<span>${esc(x.text)}</span><i>${ok && i === right ? TICK : st.no.includes(i) ? CROSS : ''}</i>`, 'lv-a', { off: ok || st.no.includes(i), r: ok && i === right ? 'correct' : st.no.includes(i) ? 'wrong' : '' })).join('')}</div>`;
    if (fresh && st.a == null && !end) { $$(R, '.f').forEach((r, i) => { if (!reducedMotion()) r.animate([{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 900, delay: i * 500, fill: 'backwards', easing: 'ease-out' }); }); rise(M, file ? 0 : 1200); }
    if (end) { G.say(S.point, 'yes'); G.end(S.done); return; }
    if (ok && p === 2) { if (fresh) pop($(R, 'p b')); st.p = 3; save(); G.say(q.yes, 'right'); G.end(S.done); return; }
    if (ok) { G.now(S.onLead, G.say(q.yes, 'right', [S.next, next])); return; }
    G.say(st.a == null ? '' : q.answers[st.a].no, 'wrong'); G.now(st.a == null ? q.lead : S.againLead, null);
  };
  acts(body, {
    copy: (v) => { if (ctx.revisit || st.p || st.on.includes(+v) || st.bad.includes(+v)) return; const bad = !!A[+v].no; (bad ? st.bad : st.on).push(+v); save(); ctx.answer({ trackingId: S.tracking[0].id, response: abc(+v), result: 'neutral' }); paint(false, +v); pop($$(R, '.lv-c span')[+v]); ($(R, '.lv-c:not([aria-disabled="true"])') || $(G.strip, 'button'))?.focus({ preventScroll: true }); },
    a: (v) => { if (ctx.revisit || st.p > 2) return; const q = S.asks[st.p - 1]; ctx.answer({ trackingId: S.tracking[st.p].id, response: abc(+v), result: 'neutral' }); st.a = +v; if (q.answers[+v].no) st.no.push(+v); save(); paint(true); ($(G.strip, 'button') || $(M, 'button:not([aria-disabled="true"])'))?.focus({ preventScroll: true }); },
  });
  paint();
});

/* ---------------------------------------------------------------- E4 smallChanges: six messages, what each one needs -- */
export const smallChanges = base((s, { opt }) => [s.window, opt(s.changes.map((c) => c.text))], (ctx) => {
  const S = ctx.screen, C = S.changes, [st, save] = state(ctx, { on: null, seen: [] }, { on: null, seen: C.map((_, i) => i) });
  const body = el(`<div class="u u-small"><section class="sm-l u-card"><h2>${ic('speech', 24)}${esc(S.window)}</h2><div></div></section><section class="sm-r u-card" aria-live="polite"></section></div>`); stage(ctx, 'smallChanges', body); const G = guide(ctx, body), L = $(body, '.sm-l div'), R = $(body, '.sm-r'); G.strip.hidden = true;
  const paint = (fresh) => {
    const all = st.seen.length === C.length, x = st.on == null ? null : C[st.on];
    L.innerHTML = C.map((c, i) => b('go', i, `<span>${esc(c.text)}</span>${st.seen.includes(i) ? TICK : ic('chevron-right', 22)}`, 'sm-b', { on: i === st.on })).join('');
    R.dataset.k = x?.again ? 'again' : ''; R.innerHTML = `${x ? `<dl><div><dt>${ic('file-check', 40)}${esc(S.test)}</dt><dd>${esc(x.test)}</dd></div><div><dt>${ic('person', 40)}${esc(S.who)}</dt><dd>${esc(x.who)}</dd></div></dl>` : all ? '' : `<p class="sm-e">${ic('pointer', 40)}${esc(S.empty)}</p>`}${all ? `<p class="sm-p"><b>${esc(S.rule)}</b>${esc(S.then)}</p>` : ''}`;
    if (fresh) $$(R, 'dl > div, .sm-p').forEach((e, i) => rise(e, i * 180));
    if (all) G.end(S.done); else G.now(st.seen.length ? fmt(C.length - st.seen.length === 1 ? S.oneLead : S.moreLead, { n: C.length - st.seen.length }) : S.lead, st.seen.length ? null : L);
  };
  acts(body, { go: (v) => { st.on = +v; if (!st.seen.includes(+v)) st.seen.push(+v); if (!ctx.revisit) save(); paint(true); $$(L, 'button')[+v].focus({ preventScroll: true }); } });
  paint();
});

/* ---------------------------------------------------------------- E6 whenToTest: a quarter, and one change in it ------ */
export const whenToTest = base((s) => [s.months.map((m) => m.name), s.marks.map((m) => m.text)], (ctx) => {
  const S = ctx.screen, M = S.months, [st, save] = state(ctx, { pick: null, tried: [] }, { pick: S.change, tried: [] }), day = (id) => { const [m, d] = id.split('.').map(Number); return M.slice(0, m).reduce((n, x) => n + x.n, 0) + d; }, from = day(S.change);
  const body = el('<div class="u u-when"><div class="wn-g"></div><ul class="wn-k"></ul></div>'); stage(ctx, 'whenToTest', body); const G = guide(ctx, body), W = $(body, '.wn-g');
  $(body, '.wn-k').innerHTML = S.marks.map((m) => `<li data-k="${m.k}"><i></i>${esc(m.text)}</li>`).join('');
  const kind = (m, d) => { const id = `${m}.${d}`; return id === S.change ? 'change' : id === S.quarter ? 'quarter' : (M[m].first + d - 1) % 7 === 4 ? 'week' : ''; };
  const said = (id) => { const n = day(id) - from; return n < 0 ? S.before : id === S.quarter ? fmt(S.atQuarter, { n }) : fmt(n === 1 ? S.oneLate : S.late, { n }); };
  W.innerHTML = M.map((m, i) => `<section class="u-card"><h2>${esc(m.name)}</h2><div class="wn-w" aria-hidden="true">${S.week.map((t) => `<b>${esc(t)}</b>`).join('')}</div><div class="wn-d" data-first="${m.first}">${Array.from({ length: m.n }, (_, d) => b('d', `${i}.${d + 1}`, `<span>${d + 1}</span>`, '', { label: `${m.name} ${d + 1}${kind(i, d + 1) ? `, ${S.marks.find((x) => x.k === kind(i, d + 1)).text}` : ''}` })).join('')}</div></section>`).join('');
  $$(W, '.wn-d').forEach((e, i) => { e.firstElementChild.style.gridColumnStart = M[i].first + 1; }); $$(W, 'button').forEach((e) => { const [m, d] = e.dataset.v.split('.').map(Number); e.dataset.k = kind(m, d); });
  // one stop for the Tab key; the arrow keys walk through the days
  const D = $$(W, 'button'), stop = (e) => D.forEach((x) => { x.tabIndex = x === e ? 0 : -1; }); stop(D[from - 1]);
  W.addEventListener('keydown', (x) => { const n = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 7, ArrowUp: -7 }[x.key], e = n && D[D.indexOf(document.activeElement) + n]; if (!n) return; x.preventDefault(); if (e) { stop(e); e.focus({ preventScroll: true }); } });
  const paint = () => {
    const end = st.pick === S.change; $$(W, 'button').forEach((e) => { const v = e.dataset.v; e.dataset.result = end ? (v === S.change ? 'correct' : '') : st.tried.includes(v) ? 'no' : ''; e.setAttribute('aria-disabled', String(end)); const n = day(v); e.dataset.gap = String(!end && !!st.pick && n > from && n <= day(st.pick)); });
    if (end) { G.say(S.point, 'right'); G.end(S.done); return; }
    G.say(st.pick ? said(st.pick) : '', 'wrong'); G.now(st.pick ? S.againLead : S.lead, st.pick ? null : { over: W, y: 0.62 });
  };
  acts(body, { d: (v, e) => { if (ctx.revisit || st.pick === S.change) return; st.pick = v; if (v !== S.change && !st.tried.includes(v)) st.tried.push(v); save(); ctx.answer({ trackingId: S.tracking[0].id, response: v === S.change ? 'a' : 'b', result: 'neutral' }); paint(); pop(e); } });
  paint();
});

/* ---------------------------------------------------------------- F1 opsFile: find the answer in the file (scored) ---- */
export const opsFile = base((s, { opt }) => [s.asks[0].text, opt(s.rows.map((r) => r.name))], (ctx) => {
  const S = ctx.screen, Q = S.asks, P = S.rows, last = Q.length - 1, [st, save] = state(ctx, { i: 0, a: [] }, { i: 0, a: Q.map((q) => q.at) }); if (ctx.revisit) st.i = 0;
  const body = el('<div class="u u-ops"><section class="of-q" aria-live="polite"></section><div class="of-g"></div></div>'); stage(ctx, 'opsFile', body); const G = guide(ctx, body), C = $(body, '.of-q'), W = $(body, '.of-g');
  let all = false; // after the last question the learner can open all eight parts
  const why = (q, a) => (a === q.at ? q.why : fmt(S.wrong, { about: P[a].about, n: q.at + 1, name: P[q.at].name }));
  const paint = (fresh) => {
    const q = Q[st.i], a = st.a[st.i], did = a != null;
    C.innerHTML = `<b class="of-c">${esc(S.clock)}</b><div>${all ? '' : `<small>${esc(fmt(S.count, { n: st.i + 1, total: Q.length }))}</small>`}<h2>${esc(all ? S.allTitle : q.text)}</h2></div>`; if (fresh) rise($(C, 'div'));
    W.innerHTML = P.map((p, i) => b('p', i, `<b><small>${i + 1}</small>${esc(p.name)}</b>${all || (did && i === q.at) ? `<span>${esc(p.text)}</span>` : ic(p.icon, 40)}<i>${did && !all && (i === q.at || i === a) ? (i === q.at ? TICK : CROSS) : ''}</i>`, 'of-b', { off: did, on: did ? i === a : null, r: !did || all ? '' : i === q.at ? 'correct' : i === a ? 'wrong' : 'off' })).join('');
    if (!did) { G.say(''); G.now(S.lead, st.i ? null : W); return; }
    const on = G.say(all ? S.allPoint : why(q, a), all ? 'yes' : a === q.at ? 'right' : 'wrong', st.i === last ? (all ? null : [S.all, () => { all = true; paint(); body.focus({ preventScroll: true }); }]) : [S.next, () => { st.i += 1; if (!ctx.revisit) save(); paint(true); $(W, 'button')?.focus({ preventScroll: true }); }]);
    if (st.i === last) G.end(S.done); else G.now(S.onLead, on);
  };
  acts(body, { p: (v) => { if (ctx.revisit || st.a[st.i] != null) return; st.a[st.i] = +v; save(); ctx.answer({ trackingId: S.tracking[st.i].id, response: abc(+v), result: +v === Q[st.i].at ? 'correct' : 'wrong' }); paint(); $(G.strip, 'button')?.focus({ preventScroll: true }); } });
  paint(); if (ctx.revisit) G.end(S.done);
});

/* ---------------------------------------------------------------- F3 onCall: a colleague who has only the text -------- */
// the colleague asks, the learner looks in their own text: it is there, or they add it. The page never judges the text itself.
// The live coach can go on in the same role; its button is there only when it can really answer. support: an example under every
// question; stretch: one more question
export const onCall = base((s, { opt }) => [s.name, s.intro, s.label, opt([s.hand])], (ctx) => {
  const S = ctx.screen, lv = pathOf(ctx), Q = lv === 'stretch' ? [...S.calls, S.extra] : S.calls, N = Q.length, [st, save] = state(ctx, { p: 'write', t: ctx.store.get(S.store) || '', i: 0, a: [], add: false }, { p: 'end', t: ctx.store.get(S.store) || S.sample, a: [] });
  const live = !!cfg().coach?.url && !ctx.review && !/[?&](live=0|review=1)/.test(location.search);
  const body = el('<div class="u u-oncall"><section class="oc-l"><i></i><div class="oc-s u-card" aria-live="polite"></div></section><section class="oc-r u-card"></section></div>'); stage(ctx, 'onCall', body); const G = guide(ctx, body), L = $(body, '.oc-s'), R = $(body, '.oc-r'); G.strip.hidden = true;
  $(body, '.oc-l i').style.cssText = `background-image:url("${S.face}")`;
  const added = () => st.a.filter((x) => x && x !== true), text = () => [st.t.trim(), ...added()].join('\n');
  const ready = () => { const t = $(R, 'textarea'), go = $(R, '.u-main'); if (t && go) go.setAttribute('aria-disabled', String(t.value.trim().length < 8)); };
  const paint = (fresh) => {
    const q = Q[st.i], mine = `<h2>${esc(S.yours)}</h2><div class="oc-t"><p>${esc(st.t)}</p>${added().map((x) => `<p class="oc-n">${ic('plus', 18)}<span>${esc(x)}</span></p>`).join('')}</div>`;
    if (st.p === 'write') { L.innerHTML = `<small>${esc(S.name)}</small><h2>${esc(S.intro)}</h2>`; R.innerHTML = `<label><span>${esc(S.label)}</span><textarea rows="5" maxlength="600" placeholder="${esc(S.placeholder)}">${esc(st.t)}</textarea></label>${lv === 'support' ? `<p class="oc-e">${esc(S.sampleLabel)} ${esc(S.sample)}</p>` : ''}${b('hand', '', esc(S.hand), 'u-btn u-main', { off: st.t.trim().length < 8 })}`; G.now(S.lead, $(R, 'textarea')); return; }
    if (st.p === 'end') {
      const n = added().length; L.innerHTML = `<small>${esc(S.name)}</small><h2>${esc(n ? S.endAdded : S.endFull)}</h2>${live ? b('coach', '', `${ic('coach', 24)}${esc(S.liveLabel)}`, 'u-btn') : ''}`; R.innerHTML = `${mine}${b('copy', '', esc(S.copy), 'u-btn u-main')}`; if (fresh) { rise(L); $$(R, '.oc-n').forEach((e, i) => rise(e, i * 150)); } G.end(S.done); return;
    }
    L.innerHTML = `<small>${esc(fmt(S.count, { name: S.name, n: st.i + 1, total: N }))}</small><h2>${esc(q.ask)}</h2>${lv === 'support' ? `<p>${esc(S.sampleLabel)} ${esc(q.example)}</p>` : ''}`;
    R.innerHTML = st.add ? `${mine}<label><span>${esc(q.add)}</span><textarea rows="2" maxlength="200"></textarea></label>${b('put', '', esc(S.put), 'u-btn u-main', { off: true })}` : `${mine}<h3>${esc(S.isIt)}</h3><div class="oc-b">${b('yes', '', esc(S.yes), 'u-btn')}${b('no', '', esc(S.no), 'u-btn')}</div>`;
    if (fresh) rise(L); G.now(st.add ? S.addLead : st.i ? S.moreLead : S.askLead, st.add || st.i ? null : $(R, '.oc-b'));
  };
  const on = (v) => { st.a[st.i] = v; ctx.answer({ trackingId: S.tracking[1].id, response: abc(v === true ? 0 : 1), result: 'neutral' }); st.add = false; if (st.i < N - 1) st.i += 1; else { st.p = 'end'; ctx.store.set(S.store, text()); } save(); paint(true); $(R, 'button')?.focus({ preventScroll: true }); };
  body.addEventListener('input', () => { if (st.p === 'write') { st.t = $(R, 'textarea').value; if (!ctx.revisit) save(); } ready(); });
  acts(body, {
    hand: () => { if (ctx.revisit) return; st.t = $(R, 'textarea').value.trim(); if (st.t.length < 8) return; st.p = 'call'; ctx.store.set(S.store, st.t); ctx.answer({ trackingId: S.tracking[0].id, response: st.t, result: 'neutral' }); save(); paint(true); $(R, 'button')?.focus({ preventScroll: true }); },
    yes: () => { if (!ctx.revisit) on(true); }, no: () => { if (ctx.revisit) return; st.add = true; save(); paint(); $(R, 'textarea')?.focus({ preventScroll: true }); }, put: () => { const t = $(R, 'textarea').value.trim(); if (!ctx.revisit && t) on(t); },
    copy: (_, e) => copy(e, text(), S), coach: () => { const l = document.querySelector('.w-coach-launcher'); if (l && l.getAttribute('aria-expanded') !== 'true') l.click(); },
  });
  paint();
});

/* ---------------------------------------------------------------- A2V caseStory: the case in three sentences, until its film is ready -- */
export const caseStory = base((s) => [s.lead, s.story, s.soon], (ctx) => {
  const S = ctx.screen, body = el(`<div class="u u-case"><section class="cs-c u-card"><img src="${esc(S.image.src)}" alt="${esc(S.image.alt)}"><div>${S.story.map((p) => `<p>${esc(p)}</p>`).join('')}</div></section></div>`); stage(ctx, 'caseStory', body);
  const G = guide(ctx, body); G.say(S.soon); finish(ctx); if (!ctx.revisit) $$(body, '.cs-c p').forEach((e, i) => rise(e, 250 + i * 350));
});

/* ---------------------------------------------------------------- TK takeAway: what was written here, and where it goes -- */
export const takeAway = base((s) => s.steps.map((x) => [x.name, x.to]), (ctx) => {
  const S = ctx.screen, has = (x) => (x.store ? (ctx.store.get(x.store) || '').trim() : '');
  const body = el(`<div class="u u-take"><ol>${S.steps.map((x, i) => `<li class="u-card"><i>${ic(x.icon, 44)}</i><h2>${esc(x.name)}</h2><p>${esc(x.store && !has(x) ? S.none : x.to)}</p>${x.href ? `<a class="u-btn u-main" href="${esc(resolveLink(ctx.content, x.href))}" target="_blank" rel="noopener noreferrer">${esc(x.act)}${ic('external-link', 20)}</a>` : has(x) ? b('copy', i, esc(x.act), 'u-btn u-main') : ''}</li>`).join('')}</ol></div>`); stage(ctx, 'takeAway', body);
  const G = guide(ctx, body); G.say(S.point, 'yes'); finish(ctx); if (!ctx.revisit) $$(body, 'li').forEach((e, i) => rise(e, i * 160));
  acts(body, { copy: (v, e) => copy(e, has(S.steps[+v]), S) });
});
