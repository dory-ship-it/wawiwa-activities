// EAI M6 L2: this lesson's own screen types, part three (Chapter 4, and the scored rounds). Helpers and the shared way of working are in m6l2.js.
// Every word comes from content/m6l2.json (planning/build-content.mjs).
import { reducedMotion, resolveLink } from '../src/util.js?v=12d5c5a6';
import { esc, el, $, $$, fmt, base, stage, ic, TICK, CROSS, guide, acts, b, state, place, rise, pop, abc, PATH } from './m6l2.js?v=12d5c5a6';
import { BELL } from './m6l2d.js?v=12d5c5a6';

const ROBOT = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="8" width="16" height="12" rx="3.500" fill="currentColor"/><path d="M12 8V4M1.800 12v4M22.200 12v4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="3.200" r="1.900" fill="currentColor"/><circle class="e" cx="9" cy="13.500" r="1.700"/><circle class="e" cx="15" cy="13.500" r="1.700"/></svg>';

/* ---------------------------------------------------------------- D1 agentMap: seven switches on the agent's own map --- */
// each switch shows its own effect: what goes dark, what is cut, and how far the requests get
export const agentMap = base((s) => [s.nodes.map((n) => [n.name, n.small]), s.switches.map((x) => x.name)], (ctx) => {
  const S = ctx.screen, W = S.switches, [st, save] = state(ctx, { on: null, seen: [] }, { on: W.length - 1, seen: W.map((_, i) => i) }); let runs = [];
  const line = (l) => `<path data-l="${l.id}" d="M${l.at.map((p) => p.join(' ')).join('L')}"/>`;
  const body = el(`<div class="u u-map"><div class="mp-m"><svg class="mp-s" viewBox="0 0 1152 262" aria-hidden="true">${S.lines.map(line).join('')}</svg><div class="mp-a" data-css="${S.agent.at}"><span>${ROBOT}${esc(S.agent.name)}</span></div>${S.nodes.map((n) => `<div class="mp-n" data-n="${n.id}" data-css="${n.at}"><b>${esc(n.name)}</b></div>`).join('')}<div class="mp-t" hidden></div>${'<i class="mp-d"></i>'.repeat(3)}</div><ul class="mp-w"></ul></div>`); place(body); stage(ctx, 'agentMap', body);
  const G = guide(ctx, body), M = $(body, '.mp-m'), D = $$(body, '.mp-d');
  const flow = (route, slow) => { // three requests set out and get as far as this switch lets them
    runs.forEach((r) => r.cancel()); runs = []; if (reducedMotion() || !route) return;
    const len = route.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - route[i][0], p[1] - route[i][1]), 0); let c = 0;
    const K = route.map((p, i) => { if (i) c += Math.hypot(p[0] - route[i - 1][0], p[1] - route[i - 1][1]); return { transform: `translate(${p[0]}px, ${p[1]}px)`, offset: len ? c / len : i, opacity: 1 }; });
    runs = D.map((d, i) => d.animate([...K.map((k) => ({ ...k, offset: k.offset * 0.94 })), { ...K[K.length - 1], opacity: 0, offset: 1 }], { duration: Math.max(500, len * (slow ? 6 : 1.8)), delay: 250 + i * (slow ? 1200 : 420), easing: 'linear', fill: 'backwards' }));
  };
  const paint = (fresh) => {
    const x = st.on == null ? null : W[st.on], all = st.seen.length === W.length;
    M.dataset.off = String(!!x?.off); $$(body, '.mp-n').forEach((e) => { const id = e.dataset.n; e.dataset.k = x?.bad?.includes(id) ? 'bad' : x?.lit?.includes(id) ? 'lit' : ''; }); $$(body, '.mp-s path').forEach((e) => { const id = e.dataset.l; e.dataset.k = x?.cut?.includes(id) ? 'cut' : x?.lit?.includes(id) ? 'lit' : S.lines.find((l) => l.id === id).quiet ? 'quiet' : ''; });
    const t = $(body, '.mp-t'); t.hidden = !x?.tag; if (x?.tag) { t.style.cssText = x.tag.at; t.textContent = x.tag.text; if (fresh) pop(t, 300); }
    $(body, '.mp-w').innerHTML = W.map((w, i) => `<li>${b('sw', i, `<i></i><span>${esc(w.name)}</span>`, 'mp-b', { on: i === st.on })}</li>`).join(''); $$(body, '.mp-b').forEach((e, i) => { e.dataset.seen = String(st.seen.includes(i)); });
    if (fresh) flow(x.route, x.slow);
    if (x) { G.say(x.text, 'no'); G.strip.firstChild.prepend(Object.assign(document.createElement('b'), { textContent: `${x.name}. ` })); }
    if (all) { G.end(S.done); return; }
    G.now(!st.seen.length ? S.lead : fmt(st.seen.length === W.length - 1 ? S.oneLead : S.moreLead, { n: W.length - st.seen.length }), st.seen.length ? null : $(body, '.mp-w'));
  };
  acts(body, { sw: (v) => { st.on = +v; if (!st.seen.includes(+v)) st.seen.push(+v); if (!ctx.revisit) save(); paint(true); $$(body, '.mp-b')[+v].focus({ preventScroll: true }); } });
  paint(); return { unmount() { runs.forEach((r) => r.cancel()); } };
});

/* ---------------------------------------------------------------- A3, A4, B4, D2, D5, E5 rounds (scored, one try each; as in M6 L1) */
// look: pic (a picture with the question on it), rule (a sentence with a gap), phone (alerts on a phone), chat (a colleague's message),
// day (a morning on a line, two targets), switch (a wall of switches)
const LOOK = {
  pic: ({ S, q, n }) => `<img src="${esc(S.pic)}" alt=""><div>${n}<p>${esc(q.text)}</p></div>`,
  rule: ({ S, q, a, n }) => `<div class="al-b" data-k="${a == null ? '' : q.options[a].correct ? 'ring' : 'quiet'}">${BELL}<b>${esc(a == null ? S.alarm : q.options[a].correct ? S.rang : S.quiet)}</b></div><div>${n}<p>${esc(q.text)}</p></div><p class="rl-s">${esc(S.before)} <span data-k="${a == null ? '' : q.options[a].correct ? 'ok' : 'no'}">${a == null ? `<span class="w-sr-only">${esc(S.gap)}</span>` : esc(q.options[a].label)}</span>${esc(S.after)}</p>`,
  phone: ({ S, Q, i, q, n, st }) => `<div class="ph-t"><span>${esc(S.clock)}</span>${n}</div><p class="ph-r">${esc(S.rule)}</p><div class="ph-n"><small>${esc(S.app)} · ${esc(q.time)}</small><p>${esc(q.text)}</p></div>${i ? `<div class="ph-o"><small>${esc(S.app)} · ${esc(Q[i - 1].time)}</small><b>${esc(Q[i - 1].options.find((o) => o.correct).label)}</b></div>` : ''}`,
  chat: ({ S, q, a, n }) => `<div class="ct-h"><b>${esc(S.app)}</b>${n}</div><div class="ct-m"><img src="${esc(q.face)}" alt=""><p>${esc(q.text)}</p></div>${a == null ? '' : `<div class="ct-m ct-y"><p>${esc(q.options[a].label)}</p></div>`}`,
  day: ({ S, q, a, n }) => `<div class="dy-q">${n}<p>${esc(q.text)}</p></div><h2>${esc(S.system)}</h2><ol class="dy-e">${S.day.map((e) => `<li><b>${esc(e.time)}</b><span>${esc(e.text)}</span></li>`).join('')}${a == null ? '' : `<li class="dy-s" data-seg="${q.seg}" aria-hidden="true"><b>${esc(q.span)}</b></li>`}</ol>`,
  switch: ({ q, n }) => `<i class="sw-i">${ic(q.icon, 48)}</i><div>${n}<p>${esc(q.text)}</p></div>`,
};
// the silent path: A3, A4 and B4 are nine items; the level is set only when all of them were answered
const keepPath = (ctx, part, right) => { const k = (p) => `${PATH}_${p}`; ctx.store.set(k(part), String(right)); const all = ['A', 'R', 'B'].map((p) => ctx.store.get(k(p))); if (all.every((x) => x != null && x !== '')) ctx.store.set(PATH, String(all.reduce((x, y) => x + Number(y), 0))); };
export const rounds = base((s, { opt }) => [s.sets[0].text, opt(s.sets[0].options.map((o) => [o.label, o.text]))], (ctx) => {
  const S = ctx.screen, Q = S.sets, right = (q) => q.options.findIndex((o) => o.correct), [st, save] = state(ctx, { i: 0, a: [] }, { i: 0, a: Q.map(right) }); if (ctx.revisit) st.i = 0;
  const body = el(`<div class="u u-rounds" data-look="${S.look}"><section class="ro-q"></section><div class="ro-o"></div></div>`); stage(ctx, 'rounds', body); const G = guide(ctx, body), P = $(body, '.ro-q');
  const paint = (fresh) => {
    const q = Q[st.i], a = st.a[st.i], did = a != null, last = st.i === Q.length - 1, n = Q.length > 1 ? `<small>${q.topic ? `${esc(q.topic)} · ` : ''}${esc(fmt(S.count, { n: st.i + 1, total: Q.length }))}</small>` : '';
    P.innerHTML = LOOK[S.look]({ S, Q, i: st.i, q, a, n, st });
    if (S.look === 'pic' && S.picAt) $(P, 'img').style.objectPosition = S.picAt;
    if (fresh) rise($(P, { phone: '.ph-n', chat: '.ct-m', day: '.dy-q' }[S.look] || 'div')); if (did && !ctx.revisit && !fresh) pop($(P, '.ct-y, .rl-s span'));
    $(body, '.ro-o').innerHTML = q.options.map((o, i) => b('p', i, `${o.icon ? ic(o.icon, 30) : ''}<span><b>${esc(o.label)}</b>${o.text ? `<em>${esc(o.text)}</em>` : ''}</span><i${did ? '' : ' class="ro-r"'}>${did && (o.correct || i === a) ? (o.correct ? TICK : CROSS) : ''}</i>`, 'ro-b', { off: did, on: did ? i === a : null, r: !did ? '' : o.correct ? 'correct' : i === a ? 'wrong' : 'off' })).join('');
    if (!did) { G.say(''); G.now(S.lead, $(body, S.look === 'switch' ? '.ro-b' : '.ro-o')); return; }
    const o = q.options[a], on = G.say(o.why, o.correct ? 'right' : 'wrong', last ? null : [S.next, () => { st.i += 1; if (!ctx.revisit) save(); paint(true); }]);
    if (last) G.end(S.done); else G.now(S.onLead, on);
  };
  acts(body, { p: (v) => {
    if (ctx.revisit) return; const q = Q[st.i], o = q.options[+v]; if (st.a[st.i] != null) return; st.a[st.i] = +v; save(); if (S.path && st.a.filter((x) => x != null).length === Q.length) keepPath(ctx, S.path, Q.filter((x, i) => x.options[st.a[i]].correct).length); ctx.answer({ trackingId: S.tracking[st.i].id, response: abc(+v), result: o.correct ? 'correct' : 'wrong' });
    paint(false);
  } });
  paint(false); if (ctx.revisit) G.end(S.done);
});

/* ---------------------------------------------------------------- D6 morning: six messages, one at a time -------------- */
// the learner writes each step on the practice page; the next message opens only then. No answer is ever shown here
export const morning = base((s) => [s.window, s.messages[0].text, s.messages[0].ask], (ctx) => {
  const S = ctx.screen, Q = [...S.messages, S.log], last = Q.length - 2, [st, save] = state(ctx, { i: 0, max: 0, end: false }, { i: 0, max: last + 1, end: true }); if (ctx.revisit) st.i = 0;
  const LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.200"><rect x="4" y="10.500" width="16" height="10.500" rx="2.500"/><path d="M8 10.500V7a4 4 0 0 1 8 0v3.500"/></svg>';
  const body = el(`<div class="u u-morning" data-open="${!!st.open}"><ol class="mo-r"></ol><section class="mo-w u-card"><header><i></i><i></i><i></i><h2>${esc(S.window)}</h2><a class="mo-p" href="${esc(resolveLink(ctx.content, S.page.href))}" target="_blank" rel="noopener noreferrer">${esc(S.page.label)}${ic('external-link', 20)}</a></header><div class="mo-m" aria-live="polite"></div></section></div>`); stage(ctx, 'morning', body); const G = guide(ctx, body);
  const paint = (fresh) => {
    const m = Q[st.i];
    $(body, '.mo-r').innerHTML = Q.map((q, i) => `<li>${i > st.max ? `<div>${LOCK}<span class="w-sr-only">${esc(S.locked)}</span></div>` : b('go', i, `${esc(q.time)}${i < st.max || st.end ? TICK : ''}`, '', { on: i === st.i })}</li>`).join('');
    // the seventh entry: before the learner fills in the log, the scale it asks for
    $(body, '.mo-m').innerHTML = m.levels ? `<table class="mo-l"><caption>${esc(m.title)}</caption><tbody>${m.levels.map(([n, name, what, act]) => `<tr><th scope="row"><b>${esc(n)}</b>${esc(name)}</th><td>${esc(what)}</td><td>${esc(act)}</td></tr>`).join('')}</tbody></table><p class="mo-n">${esc(m.note)}</p>` : `<div class="mo-b">${m.img ? `<img src="${esc(m.img)}" alt="">` : `<i>${ic(m.icon, 34)}</i>`}<div><small>${esc(m.time)} · ${esc(m.from)}</small><p>${esc(m.text)}</p></div></div><p class="mo-q">${esc(m.ask)}</p>`;
    if (fresh && m.levels) $$(body, '.mo-l tr').forEach((e, i) => rise(e, i * 220)); else if (fresh) { rise($(body, '.mo-b')); rise($(body, '.mo-q'), 350); }
    if (st.end) { G.say(S.point, 'yes'); G.end(S.done); return; }
    if (st.i < st.max) { G.now(S.backLead, G.say(S.back, '', [fmt(S.toLast, { t: Q[st.max].time }), () => { st.i = st.max; save(); paint(true); }])); return; }
    G.now(st.i ? S.moreLead : S.lead, G.say(st.i === last ? S.writeLast : S.write, '', [st.i === last ? S.finish : S.next, () => { if (ctx.revisit) return; if (st.i === last) st.end = true; st.i += 1; st.max = st.i; save(); paint(true); $(G.strip, 'button')?.focus({ preventScroll: true }); }]) && (st.open || st.i ? $(G.strip, 'button') : $(body, '.mo-p')));
  };
  $(body, '.mo-p').addEventListener('click', () => { st.open = true; body.dataset.open = 'true'; if (!ctx.revisit) save(); });
  acts(body, { go: (v) => { st.i = +v; if (!ctx.revisit) save(); paint(true); $$(body, '.mo-r li')[+v].firstChild.focus({ preventScroll: true }); } });
  paint();
});
