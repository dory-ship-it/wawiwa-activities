// EAI M5 L5: the rest of the lesson's own screens (plan approved by Noy, 27 Dec 2026). One way for every interaction: guide() in m5l5.js.
// Every word comes from content/m5l5.json (planning/build-content.mjs).
import { h, reducedMotion } from '../src/util.js?v=33b2c0c8';
import { esc, el, $, $$, fmt, finish, base, stage, ic, TICK, CROSS, later, still, guide, acts, b, state, place, rise, alt, pathOf, PATH } from './m5l5.js?v=33b2c0c8';

const got = (ctx, k) => (ctx.store.get(k) || '').trim();
const abc = (i) => 'abcdefghij'[i];
const keep = (ctx, key, trackingId, t) => { ctx.store.set(key, t); if (!ctx.revisit) ctx.answer({ trackingId, response: t.slice(0, 250) || '-', result: 'neutral' }); };
const outLink = (ctx, S) => `<a class="u-btn u-main" href="${esc(ctx.content.links[S.link])}" target="_blank" rel="noopener noreferrer" data-action="open">${esc(S.open)}<span class="w-sr-only"> (${esc(ctx.ui.newTabNote)})</span></a>`;
const copyText = (t, btn, done) => {
  const ok = () => { const was = btn.textContent; btn.textContent = done; setTimeout(() => { if (btn.isConnected) btn.textContent = was; }, 1800); };
  const old = () => { const a = h('textarea', { class: 'w-sr-only' }); a.value = t; document.body.append(a); a.select(); try { document.execCommand('copy'); } catch { /* no clipboard */ } a.remove(); ok(); };
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(t).then(ok, old); else old();
};
const shake = (e) => { if (e && !reducedMotion()) e.animate([{ transform: 'none' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], { duration: 280 }); };
const pop = (e, d = 0) => { if (e && !reducedMotion()) e.animate([{ transform: 'scale(.6)', opacity: 0 }, { transform: 'scale(1.06)', opacity: 1, offset: 0.7 }, { transform: 'none' }], { duration: 340, delay: d, fill: 'backwards' }); };

/* ---------------------------------------------------------------- O4 fourAsks (read) -------------------------------- */
export const fourAsks = base((s) => [s.asks.map((x) => x.text), s.line], (ctx) => {
  const S = ctx.screen; stage(ctx, 'fourAsks', el(`<div class="u u-four"><ol>${S.asks.map((x) => `<li>${ic(x.icon, 40)}<b>${esc(x.text)}</b></li>`).join('')}</ol><p>${esc(S.line)}</p></div>`));
  $$(ctx.zones.main, '.u-four li').forEach((e, i) => rise(e, 150 + i * 160));
});

/* ---------------------------------------------------------------- A1 office ----------------------------------------- */
// six places in the photo; each one opens the question behind it
export const office = base((s, { opt }) => [opt(s.spots.map((x) => x.name)), s.spots[0].ask], (ctx) => {
  const S = ctx.screen, P = S.spots, [st, save] = state(ctx, { on: null, seen: [] }, { on: P.length - 1, seen: P.map((_, i) => i) });
  const body = el('<div class="u u-office"><div class="of-s"></div><section class="of-c" aria-live="polite"></section></div>'); stage(ctx, 'office', body); const G = guide(ctx, body); G.strip.remove();
  const paint = (fresh) => {
    $(body, '.of-s').innerHTML = P.map((p, i) => `<button type="button" class="of-b" data-do="s" data-v="${i}" data-seen="${st.seen.includes(i)}" aria-pressed="${st.on === i}" data-css="left:${p.at[0]}px;top:${p.at[1]}px"><i>${st.seen.includes(i) ? TICK : i + 1}</i><span>${esc(p.name)}</span></button>`).join(''); place(body);
    const c = $(body, '.of-c'); c.hidden = st.on == null; if (st.on != null) { c.innerHTML = `<h2>${esc(P[st.on].name)}</h2><p>${esc(P[st.on].ask)}</p>`; if (fresh) rise(c); }
    if (st.seen.length === P.length) { G.end(S.done); return; }
    G.now(st.seen.length ? fmt(S.moreLead, { n: st.seen.length, total: P.length }) : S.lead, $(body, `[data-v="${P.findIndex((_, i) => !st.seen.includes(i))}"]`));
  };
  acts(body, { s: (v) => { st.on = +v; if (!st.seen.includes(+v)) st.seen.push(+v); if (!ctx.revisit) save(); paint(true); $(body, `[data-v="${v}"]`).focus({ preventScroll: true }); } });
  paint(false);
});

/* ---------------------------------------------------------------- A2 smallPrint ------------------------------------- */
// a magnifier follows the pointer over the vendor's six promises; under it, what is not promised
export const smallPrint = base((s) => s.promises.map((x) => [x.name, x.gives]), (ctx) => {
  const S = ctx.screen, I = S.promises, [st, save] = state(ctx, { seen: [] }, { seen: I.map((_, i) => i) });
  const body = el(`<div class="u u-print"><div class="sp-g">${I.map((x, i) => `<button type="button" class="sp-c" data-do="r" data-v="${i}"><small>${esc(x.name)}</small><b>${esc(x.gives)}</b><span class="sp-n"></span></button>`).join('')}<div class="sp-l" aria-hidden="true"><i></i></div></div></div>`); stage(ctx, 'smallPrint', body);
  const G = guide(ctx, body), g = $(body, '.sp-g'), L = $(body, '.sp-l'), C = $$(body, '.sp-c'); let t = 0, over = -1;
  const paint = () => {
    C.forEach((c, i) => { const on = st.seen.includes(i); c.dataset.seen = String(on); $(c, '.sp-n').innerHTML = on ? `${CROSS}<span>${esc(I[i].not)}</span>` : '<i></i><i></i>'; });
    if (st.seen.length === I.length) { L.hidden = true; G.say(S.point, 'yes'); G.end(S.done); return; }
    G.say(st.seen.length ? fmt(S.count, { n: st.seen.length, total: I.length }) : '', 'count'); G.now(st.seen.length ? S.moreLead : S.lead, C.find((_, i) => !st.seen.includes(i)));
  };
  const read = (i) => { if (ctx.revisit || st.seen.includes(i)) return; st.seen.push(i); save(); paint(); pop($(C[i], '.sp-n')); };
  const lens = (x, y) => { L.dataset.on = 'true'; L.style.transform = `translate(${x - 74}px, ${y - 74}px)`; };
  g.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch' || L.hidden) return; const r = g.getBoundingClientRect(), k = r.width / g.offsetWidth || 1; lens((e.clientX - r.left) / k, (e.clientY - r.top) / k);
    const i = C.indexOf(e.target.closest('.sp-c')); if (i !== over) { over = i; clearTimeout(t); if (i >= 0) t = setTimeout(() => body.isConnected && read(i), 550); }
  });
  g.addEventListener('pointerleave', () => { over = -1; clearTimeout(t); });
  acts(body, { r: (v, e) => { clearTimeout(t); lens(e.offsetLeft + e.offsetWidth - 60, e.offsetTop + e.offsetHeight - 50); read(+v); } });
  lens(1090, 300); paint();
});

// B4: a small drawing of each need, in the course's colours
const ART = {
  steps: '<path class="l" d="M52 64h396"/>' + [0, 1, 2, 3, 4].map((i) => (i === 2 ? '<circle class="h" cx="250" cy="64" r="34"/><path class="w" d="M234 54h32M234 64h32M234 74h18"/>' : `<circle class="d" cx="${52 + i * 99}" cy="64" r="22"/><path class="w" d="m${43 + i * 99} 65 6 6 12-13"/>`)).join(''),
  chat: '<rect class="p" x="70" y="22" width="150" height="38" rx="19"/><rect class="h" x="250" y="40" width="180" height="38" rx="19"/><rect class="p" x="70" y="78" width="110" height="34" rx="17"/><path class="n" d="M92 41h106M92 95h66"/><path class="w" d="M272 59h136"/>',
  news: '<rect class="p" x="96" y="16" width="78" height="96" rx="6"/><rect class="p" x="132" y="24" width="78" height="96" rx="6"/><path class="n" d="M146 46h50M146 62h50M146 78h50M146 94h34"/><path class="l" d="M232 66h52m-13-13 13 13-13 13"/><rect class="h" x="306" y="34" width="112" height="64" rx="10"/><path class="w" d="M324 56h76M324 74h48"/>',
  gate: '<path class="l" d="M40 30h130M40 64h130M40 98h130M330 64h130"/><path class="l" d="M40 30h1M40 64h1M40 98h1"/><rect class="h" x="186" y="14" width="128" height="100" rx="14"/><path class="w" d="M234 62V50a16 16 0 0 1 32 0v12"/><rect class="f" x="226" y="60" width="48" height="34" rx="6"/>',
};
/* ---------------------------------------------------------------- A3, B4, C3, E2 rounds (scored, one try each) ------- */
// one situation at a time and its answers. look: face (a person says it), need (a card), case (a card with its picture), cells (three cells of a table)
export const rounds = base((s, { opt }) => [s.sets[0].text, opt((s.sets[0].options).map((o) => [o.kicker, o.label, o.text]))], (ctx) => {
  const S = ctx.screen, Q = S.sets, right = (q) => q.options.findIndex((o) => o.correct), [st, save] = state(ctx, { i: 0, a: [] }, { i: 0, a: Q.map(right) }); if (ctx.revisit) st.i = 0;
  const body = el(`<div class="u u-rounds" data-look="${S.look}">${S.look === 'cells' ? '' : '<section class="ro-q"></section>'}<div class="ro-o"></div></div>`); stage(ctx, 'rounds', body); const G = guide(ctx, body);
  const paint = (fresh) => {
    const q = Q[st.i], a = st.a[st.i], did = a != null, last = st.i === Q.length - 1, P = $(body, '.ro-q');
    if (P) { P.innerHTML = q.paper ? `<div><h2>${ic('file-text', 26)}${esc(q.paper)}<small>${esc(fmt(S.count, { n: st.i + 1, total: Q.length }))}</small></h2><p>${esc(q.text)}</p></div><div class="cs-s" data-k="${!did ? '' : q.options[a].correct ? 'ok' : 'no'}"><small>${esc(S.by)}</small><b>${did ? esc(q.options[a].sign) : ''}</b></div>` : `${q.art ? `<svg viewBox="0 0 500 128" aria-hidden="true">${ART[q.art]}</svg>` : ''}${S.pic ? `<img src="${esc(S.pic)}" alt="">` : ''}<div>${Q.length > 1 ? `<small>${esc(fmt(S.count, { n: st.i + 1, total: Q.length }))}</small>` : ''}<p>${esc(q.text)}</p></div>`; if (fresh) rise($(P, 'div')); if (did && q.paper && !ctx.revisit) pop($(P, '.cs-s b')); }
    $(body, '.ro-o').innerHTML = q.options.map((o, i) => b('p', i, `${o.icon ? ic(o.icon, 28) : ''}<span>${o.kicker ? `<small>${esc(o.kicker)}</small>` : ''}<b>${esc(o.label)}</b>${o.text ? `<em>${esc(o.text)}</em>` : ''}</span><i${did ? '' : ' class="ro-r"'}>${did && (o.correct || i === a) ? (o.correct ? TICK : CROSS) : ''}</i>`, 'ro-b', { off: did, on: did ? i === a : null, r: !did ? '' : o.correct ? 'correct' : i === a ? 'wrong' : 'off' })).join('');
    if (!did) { G.say(''); G.now(S.lead, $(body, '.ro-o')); return; }
    const o = q.options[a], on = G.say(o.why, o.correct ? 'right' : 'wrong', last ? null : [S.next, () => { st.i += 1; if (!ctx.revisit) save(); paint(true); }]);
    if (last) G.end(S.done); else G.now(S.onLead, on);
  };
  acts(body, { p: (v) => {
    if (ctx.revisit) return; const q = Q[st.i], o = q.options[+v]; st.a[st.i] = +v; save(); ctx.answer({ trackingId: S.tracking[st.i].id, response: abc(+v), result: o.correct ? 'correct' : 'wrong' });
    // the personal path: A3 counts its right answers, B4 adds its own and sets the level
    if (S.path && st.a.length === Q.length) { const n = st.a.filter((x, i) => x === right(Q[i])).length; ctx.store.set(S.path === 'first' ? `${PATH}_A` : PATH, String(S.path === 'first' ? n : n + Number(ctx.store.get(`${PATH}_A`) || 0))); }
    paint(false);
  } });
  paint(false); if (ctx.revisit) finish(ctx);
});

/* ---------------------------------------------------------------- A4, F2 ownLines (the learner writes) --------------- */
// no Save button: a line is kept as it is written (a tick beside its name); after the third one the screen answers by itself.
// F2: the lines that wait for the home practice, and one button that copies everything the learner takes there
export const ownLines = base((s) => [s.title, s.lines.map((f) => f.label), s.rest], (ctx) => {
  const S = ctx.screen, F = S.lines, [st, save] = state(ctx, { ok: 0 }, { ok: 1 }); let t = 0;
  const body = el(`<div class="u u-own" data-look="${S.rest ? 'card' : 'lines'}"><section class="ow-c">${S.pic ? `<img src="${esc(S.pic)}" alt="">` : ''}<div class="ow-f">${S.title ? `<h2>${ic('file-text', 26)}${esc(S.title)}</h2>` : ''}<div class="ow-l"></div>${S.rest ? `<div class="ow-r"><b>${esc(S.restTitle)}</b><ul>${S.rest.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}</div></section></div>`); stage(ctx, 'ownLines', body); const G = guide(ctx, body);
  if (S.quiet) $(ctx.zones.main, '.w-head-action')?.classList.add('u-quiet');
  const full = (x) => x.value.trim().length > 2, all = () => B.every(full), mark = (x) => { x.parentElement.dataset.full = String(full(x)); };
  const B = F.map((f) => {
    const x = h('textarea', { rows: '1', maxlength: '180', 'aria-label': f.label, placeholder: f.placeholder }); x.value = got(ctx, f.store);
    x.addEventListener('input', () => { ctx.store.set(f.store, x.value.trim()); if (!full(x)) mark(x); clearTimeout(t); t = setTimeout(() => { if (!body.isConnected) return; mark(x); step(); }, 1000); });
    x.addEventListener('change', () => { clearTimeout(t); mark(x); if (full(x)) keep(ctx, f.store, f.trackingId, x.value.trim()); step(); });
    $(body, '.ow-l').append(h('label', {}, h('b', {}, f.label, el(`<i class="ow-t">${TICK}</i>`)), x)); mark(x); return x;
  });
  const copy = () => { const x = $(G.strip, 'button'); copyText(S.copy.parts.map((p) => `${p.label}: ${got(ctx, p.store) || S.copy.none}`).join('\n'), x, S.copy.done); };
  const done = () => { G.say(S.point, 'yes', S.copy ? [S.copy.label, copy] : null); G.end(S.done); };
  const step = () => {
    if (st.ok) return; const x = B.find((y) => !full(y)); if (x) { G.now(S.lead, x); return; }
    F.forEach((f, i) => keep(ctx, f.store, f.trackingId, B[i].value.trim())); st.ok = 1; save(); done();
  };
  if (st.ok) done(); else step();
});

/* ---------------------------------------------------------------- B1 threeSame -------------------------------------- */
// one request goes through three solutions; all three stop for a person; then the table of what is different
export const threeSame = base((s) => [s.ways.map((w) => [w.name, w.sub, w.steps]), s.req], (ctx) => {
  const S = ctx.screen, [st, save] = state(ctx, { p: 0 }, { p: 2 });
  const body = el('<div class="u u-same"><div class="sm-c"></div></div>'); stage(ctx, 'threeSame', body); const G = guide(ctx, body), C = $(body, '.sm-c');
  const lanes = (k) => { C.innerHTML = `<ol class="sm-w">${S.ways.map((w) => `<li><p><b>${esc(w.name)}</b><small>${esc(w.sub)}</small></p><i class="sm-q">${ic('speech', 22)}<span>“${esc(S.req)}”</span></i>${w.steps.map((x, i) => `<i class="sm-n" data-k="${k ? (i < 2 ? 'ok' : i === 2 ? 'wait' : '') : ''}"><u>${i === 2 ? ic('person', 22) : ''}</u><span>${esc(x)}</span></i>`).join('')}</li>`).join('')}</ol>`; };
  const table = (fresh) => { C.innerHTML = `<table class="sm-t"><thead><tr><td></td>${S.ways.map((w) => `<th scope="col">${esc(w.name)}</th>`).join('')}</tr></thead><tbody>${S.rows.map((r) => `<tr><th scope="row">${esc(r[0])}</th>${r.slice(1).map((x) => `<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>`; if (fresh) $$(C, 'tbody tr').forEach((r, i) => rise(r, i * 170)); G.say(S.point, 'yes'); G.end(S.done); };
  const stopped = () => { lanes(1); const on = G.say(S.stopped, 'yes', [S.compare, () => { if (ctx.revisit) return; st.p = 2; save(); table(true); }]); G.now(S.compareLead, on); };
  const send = async () => {
    if (st.p || ctx.revisit) return; st.p = 1; save(); if (reducedMotion()) { stopped(); return; } lanes(0); G.say(''); G.wait(S.waitLead); const L = $$(C, 'li');
    for (let i = 0; i < 3; i += 1) { await new Promise((r) => setTimeout(r, i ? 750 : 300)); if (!body.isConnected) return; L.forEach((l) => { const n = $$(l, '.sm-n')[i]; n.dataset.k = i === 2 ? 'wait' : 'ok'; $(n, 'u').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.08)' }, { transform: 'none' }], { duration: 320 }); }); }
    later(body, 900, stopped);
  };
  if (st.p === 2) { table(false); return; } if (st.p === 1) { stopped(); return; }
  lanes(0); const on = G.say(S.ready, '', [S.send, send]); G.now(S.lead, on);
});

/* ---------------------------------------------------------------- B3 buildScale ------------------------------------- */
// four options on one line, from ready to use to yours to build; one at a time
export const buildScale = base((s) => [s.from, s.to, s.points[0].name, s.points[0].eg, s.when, s.points[0].when], (ctx) => {
  const S = ctx.screen, O = S.points, [st, save] = state(ctx, { k: 0, top: 0 }, { k: O.length - 1, top: O.length - 1 });
  const body = el('<div class="u u-scale"><div class="sc-t"></div><section class="sc-c"></section></div>'); stage(ctx, 'buildScale', body); const G = guide(ctx, body);
  const paint = (fresh) => {
    const { k } = st, x = O[k];
    $(body, '.sc-t').innerHTML = `<span>${esc(S.from)}</span><ol>${O.map((o, i) => `<li data-on="${i <= st.top}">${b('g', i, `<span class="w-sr-only">${esc(o.name)}</span>`, 'sc-d', { on: i === k, off: i > st.top })}</li>`).join('')}</ol><span>${esc(S.to)}</span>`;
    const c = $(body, '.sc-c'); c.innerHTML = `${ic(x.icon, 60)}<div><h2>${esc(x.name)}</h2><p>${esc(x.eg)}</p><p class="sc-w"><b>${esc(S.when)}</b> ${esc(x.when)}</p></div>`; if (fresh && !reducedMotion()) c.animate([{ opacity: 0, transform: 'translateX(60px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.3,1)' });
    if (st.top === O.length - 1) { G.say(S.point, 'yes'); G.end(S.done); return; }
    const on = G.say(fmt(S.count, { n: k + 1, total: O.length }), '', [S.next, () => { if (ctx.revisit) return; st.top += 1; st.k = st.top; save(); paint(true); }]); G.now(k ? S.moreLead : S.lead, on);
  };
  acts(body, { g: (v) => { st.k = +v; if (!ctx.revisit) save(); paint(true); $(body, `.sc-d[data-v="${v}"]`).focus({ preventScroll: true }); } });
  paint(false);
});

/* ---------------------------------------------------------------- B5 waitStep ---------------------------------------- */
// one request runs through five tools. In each it stops at the step that waits for a person, and the learner is that person:
// only the Approve button lets it go on. The step's own name and its plan land in the list beside it.
export const waitStep = base((s) => [s.tools[0].name, s.tools[0].steps, s.head, s.tools.map((t) => t.name)], (ctx) => {
  const S = ctx.screen, T = S.tools, [st, save] = state(ctx, { i: 0, p: 0 }, { i: T.length - 1, p: 2 }); let busy = false; // p: 0 ready, 1 stopped, 2 went on
  const body = el('<div class="u u-wait"><section class="wa-w"></section><section class="wa-s"></section></div>'); stage(ctx, 'waitStep', body); const G = guide(ctx, body), W = $(body, '.wa-w');
  const rest = (ms) => new Promise((r) => setTimeout(r, reducedMotion() ? 0 : ms));
  const list = (fresh) => {
    $(body, '.wa-s').innerHTML = `<h2>${esc(S.head)}</h2><ul>${T.map((t, i) => { const on = i < st.i || (i === st.i && st.p === 2); return `<li data-on="${on}" data-now="${i === st.i}"><b>${esc(t.name)}</b>${on ? `<span>${esc(t.steps[t.wait])}<small>${esc(t.plan)}</small></span>` : ''}</li>`; }).join('')}</ul>`; if (fresh) rise($(body, `.wa-s li:nth-child(${st.i + 1}) span`));
  };
  // k: how far the light is: every step before k is done; the step k is waiting when it is the person's
  const flow = (k) => { const t = T[st.i]; W.innerHTML = `<h2>${esc(t.name)}</h2><ol>${t.steps.map((s, i) => `<li data-k="${i < k ? 'ok' : i === k && i === t.wait ? 'wait' : ''}"><i>${i < k ? TICK : ic(t.icons[i], 34)}</i><span>${esc(s)}</span></li>`).join('')}</ol><div class="wa-a" data-at="${t.wait}">${k === t.wait ? `<p>${esc(S.ask)}</p>${b('yes', '', esc(S.approve), 'u-btn u-main')}` : ''}</div>`; };
  const lit = (i, k) => { const x = $$(W, 'li')[i]; x.dataset.k = k; if (k === 'ok') $(x, 'i').innerHTML = TICK; if (!reducedMotion()) $(x, 'i').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.16)' }, { transform: 'none' }], { duration: 320 }); };
  const ready = () => { flow(-1); list(); const on = $(W, '.wa-a'); on.innerHTML = b('run', '', esc(S.run), 'u-btn u-main'); on.dataset.at = '0'; G.say(''); G.now(S.lead, $(on, 'button')); };
  const stopped = (fresh) => { flow(T[st.i].wait); list(); if (fresh) pop($(W, '.wa-a')); G.say(''); G.now(S.stopLead, $(W, '.wa-a button')); if (fresh) $(W, '.wa-a button').focus({ preventScroll: true }); };
  const gone = (fresh) => { flow(9); list(fresh); if (st.i === T.length - 1) { G.say(S.point, 'yes'); G.end(S.done); return; } G.say(''); $(W, '.wa-a').innerHTML = b('next', '', esc(S.next), 'u-btn u-main'); $(W, '.wa-a').dataset.at = '3'; G.now(S.nextLead, $(W, '.wa-a button')); if (fresh) $(W, '.wa-a button').focus({ preventScroll: true }); };
  const run = async () => {
    if (busy || ctx.revisit) return; busy = true; flow(-1); list(); G.wait(S.waitLead);
    for (let i = 0; i < T[st.i].wait; i += 1) { await rest(i ? 620 : 350); if (!body.isConnected) return; lit(i, 'ok'); } await rest(620); if (!body.isConnected) return;
    busy = false; st.p = 1; save(); stopped(true);
  };
  acts(body, {
    run, next: () => { if (busy || ctx.revisit) return; st.i += 1; st.p = 0; save(); run(); },
    yes: async () => { if (busy || ctx.revisit) return; busy = true; const t = T[st.i]; $(W, '.wa-a').innerHTML = ''; G.wait(S.goLead); for (let i = t.wait; i < t.steps.length; i += 1) { lit(i, 'ok'); await rest(480); if (!body.isConnected) return; } busy = false; st.p = 2; save(); gone(true); },
  });
  if (st.p === 2) gone(); else if (st.p === 1) stopped(); else ready();
});

/* ---------------------------------------------------------------- C2 howFar (the path changes it) -------------------- */
// for each action: decides, recommends, or doesn't touch; beside each pick, the course's bound
export const howFar = base((s, { opt }) => [s.acts.slice(0, 4).map((a) => a.name), opt(s.marks)], (ctx) => {
  const S = ctx.screen, lv = pathOf(ctx), A = S.acts.slice(0, lv === 'stretch' ? 5 : 4), given = lv === 'support' ? 0 : -1, [st, save] = state(ctx, { a: given === 0 ? [S.acts[0].model] : [] }, { a: A.map((x) => x.model) });
  const body = el(`<div class="u u-far" data-n="${A.length}"><ol></ol></div>`); stage(ctx, 'howFar', body); const G = guide(ctx, body), full = () => A.every((_, i) => st.a[i] != null);
  const paint = (hit = -1) => {
    $(body, 'ol').innerHTML = A.map((x, i) => { const v = st.a[i]; return `<li data-i="${i}" data-on="${v != null}"><b>${esc(x.name)}</b><span class="fa-m" role="group" aria-label="${esc(x.name)}">${S.marks.map((m, k) => b('m', `${i}.${k}`, esc(m), '', { on: v === k, off: i === given })).join('')}</span><p data-far="${v != null && v < x.min}">${v == null ? '' : `${i === given ? `<b>${esc(S.example)}</b> ` : ''}${esc(x.say[v])}`}</p></li>`; }).join('');
    if (hit >= 0) rise($(body, `[data-i="${hit}"] p`));
    if (full()) { G.say(S.point, 'yes'); G.end(S.done); return; }
    G.now(S.lead, $(body, `[data-i="${A.findIndex((_, i) => st.a[i] == null)}"] .fa-m`));
  };
  acts(body, { m: (v) => { if (ctx.revisit) return; const [i, k] = v.split('.').map(Number); st.a[i] = k; save(); if (full()) ctx.answer({ trackingId: S.tracking[0].id, response: st.a.map(abc).join(','), result: 'neutral' }); paint(i); $(body, `[data-v="${v}"]`).focus({ preventScroll: true }); } });
  paint();
});

/* ---------------------------------------------------------------- D2 sixVoices (scored, one try each) ---------------- */
// the meeting room fills the stage; one person speaks at a time; does that reason justify an agent?
export const sixVoices = base((s, { opt }) => [s.voices[0].text, s.ask, opt(s.answers)], (ctx) => {
  const S = ctx.screen, V = S.voices, [st, save] = state(ctx, { i: 0, a: [] }, { a: V.map((x) => x.right) }); if (ctx.revisit) st.i = 0;
  const body = el('<div class="u u-six"><i class="sv-r" aria-hidden="true"></i><blockquote class="sv-b"></blockquote><section class="sv-a"></section></div>'); stage(ctx, 'sixVoices', body); const G = guide(ctx, body), sound = new Audio(); sound.preload = 'none';
  const B = $(body, '.sv-b'), R = $(body, '.sv-r'), play = () => { sound.currentTime = 0; sound.play().catch(() => {}); };
  ['play', 'pause', 'ended'].forEach((e) => sound.addEventListener(e, () => { const x = $(B, 'button'); if (!x) return; const on = !sound.paused && !sound.ended; x.innerHTML = ic(on ? 'pause' : 'volume', 24); x.setAttribute('aria-label', on ? S.stop : S.hear); }));
  // faces are measured on the photo (its own pixels). The photo covers the window, and the window has many shapes, so the place
  // is worked out from where the photo really is, again on every frame in which it moved
  const ground = () => [...document.querySelectorAll('.w-g-full')].reverse().find((e) => getComputedStyle(e).backgroundImage.includes('meet-room')); let at = '', bg = null, raf = 0;
  const put = () => {
    if (!bg?.isConnected) bg = ground(); if (!bg) return; const g = bg.getBoundingClientRect(), r = body.getBoundingClientRect(), key = [g.left, g.top, g.width, g.height, r.left, r.top, r.width].map((n) => n.toFixed(1)).join(); if (key === at || !r.width) return; at = key;
    const k = r.width / body.offsetWidth, s = Math.max(g.width / 1344, g.height / 768) / k, f = V[st.i].face, side = V[st.i].side, w = f[2] * s, X = (g.left + g.width / 2 - r.left) / k + (f[0] - 672) * s, Y = (g.top + g.height / 2 - r.top) / k + (f[1] - 384) * s;
    R.style.cssText = `left:${X}px;top:${Y}px;width:${w}px;height:${w}px`; B.style.cssText = ''; const bw = B.offsetWidth, bh = B.offsetHeight;
    const L = side === 'right' ? X + w / 2 + 26 : side === 'left' ? X - w / 2 - 26 - bw : Math.max(0, Math.min(1152 - bw, side === 'start' ? X - 60 : side === 'end' ? X - bw + 60 : X - bw / 2)), t = side === 'right' || side === 'left' ? Y - w * 0.5 : Y - w / 2 - bh - 24;
    B.style.cssText = `left:${L}px;top:${Math.max(-6, t)}px;--tail:${Math.max(20, Math.min(bw - 40, X - L - 10))}px`;
  };
  const follow = () => { if (!body.isConnected && at) return; put(); raf = requestAnimationFrame(follow); };
  const paint = (fresh) => {
    const x = V[st.i], a = st.a[st.i], did = a != null, last = st.i === V.length - 1;
    if (B.dataset.i !== String(st.i)) { B.dataset.i = String(st.i); B.dataset.side = x.side || ''; B.innerHTML = `${b('hear', '', ic('volume', 24), '', { label: S.hear })}<p>“${esc(x.text)}”</p>`; at = ''; put(); pop(R); sound.src = x.audio; if (fresh) { pop(B); if (!reducedMotion()) play(); } }
    $(body, '.sv-a').innerHTML = `<h2>${esc(S.ask)}</h2><div>${S.answers.map((t, k) => b('p', k, `${did && (k === x.right || k === a) ? (k === x.right ? TICK : CROSS) : ''}${esc(t)}`, 'u-btn', { off: did, on: did ? k === a : null, r: !did ? '' : k === x.right ? 'correct' : k === a ? 'wrong' : 'off' })).join('')}</div><small>${esc(fmt(S.count, { n: st.i + 1, total: V.length }))}</small>`;
    if (!did) { G.say(''); G.now(S.lead, $(body, '.sv-a > div')); return; }
    const on = G.say(x.why[a], a === x.right ? 'right' : 'wrong', last ? null : [S.next, () => { sound.pause(); st.i += 1; if (!ctx.revisit) save(); paint(true); }]); if (last) G.end(S.done); else G.now(S.onLead, on);
  };
  acts(body, { hear: () => { if (sound.paused || sound.ended) play(); else sound.pause(); }, p: (v) => { if (ctx.revisit) return; st.a[st.i] = +v; save(); ctx.answer({ trackingId: S.tracking[st.i].id, response: abc(+v), result: +v === V[st.i].right ? 'correct' : 'wrong' }); paint(false); } });
  paint(false); follow(); if (ctx.revisit) finish(ctx);
  return { unmount() { sound.pause(); cancelAnimationFrame(raf); } };
});

/* ---------------------------------------------------------------- D3 fillTable (scored, two checks) ------------------ */
export const fillTable = base((s, { opt }) => [s.heads, s.rows.map((r) => [r.name, r.given]), opt(s.options)], (ctx) => {
  const S = ctx.screen, R = S.rows, Q = R.map((r, i) => (r.given ? -1 : i)).filter((i) => i >= 0), key = Object.fromEntries(Q.map((i) => [i, R[i].right])), [st, save] = state(ctx, { at: {}, n: 0, fin: 0, lock: [], own: {} }, { at: key, fin: 1, own: key });
  const body = el('<div class="u u-fill"><table class="ft-t"></table></div>'); stage(ctx, 'fillTable', body); const G = guide(ctx, body);
  const paint = (back) => {
    $(body, 'table').innerHTML = `<thead><tr>${S.heads.map((x) => `<th scope="col">${esc(x)}</th>`).join('')}</tr></thead><tbody>${R.map((r, i) => {
      const lock = st.fin || st.lock.includes(i), v = st.at[i], miss = st.fin && !r.given && st.own[i] !== r.right;
      return `<tr data-i="${i}"><th scope="row">${esc(r.name)}</th><td>${r.given ? `<span class="ft-g">${esc(r.given)}</span>` : lock ? `<span class="ft-k" data-miss="${miss}">${TICK}<span>${esc(S.options[r.right])}${miss && st.own[i] != null ? `<small>You chose: ${esc(S.options[st.own[i]])}</small>` : ''}</span></span>` : `<select aria-label="${esc(r.name)}" data-i="${i}"><option value="">${esc(S.choose)}</option>${S.options.map((o, k) => `<option value="${k}"${v === k ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select>`}</td><td class="ft-w">${r.given || lock ? esc(r.why) : ''}</td></tr>`;
    }).join('')}</tbody>`;
    if (st.fin) { const n = Q.filter((i) => st.own[i] === R[i].right).length; G.say(n === Q.length ? S.point : fmt(S.shown, { n }), n === Q.length ? 'right' : 'no'); G.end(S.done); return; }
    ask(back);
  };
  const ask = (back) => {
    const next = Q.find((i) => !st.lock.includes(i) && st.at[i] == null);
    if (next != null) { G.say(back || '', 'no'); G.now(S.lead, $(body, `select[data-i="${next}"]`)); return; }
    const on = G.say(st.n ? S.lastLine : S.ready, '', [S.check, check]); G.now(S.checkLead, on);
  };
  const check = () => {
    if (ctx.revisit) return; const ok = Q.filter((i) => st.at[i] === R[i].right); st.n += 1;
    if (ok.length === Q.length || st.n > 1) { st.own = { ...st.at }; Q.forEach((i, k) => ctx.answer({ trackingId: S.tracking[k].id, response: abc(st.at[i]), result: st.at[i] === R[i].right ? 'correct' : 'wrong' })); st.fin = 1; st.at = key; save(); paint(); return; }
    ctx.triesLeft?.(); st.lock = ok; st.at = Object.fromEntries(ok.map((i) => [i, st.at[i]])); save(); paint(fmt(S.back, { n: ok.length }));
  };
  body.addEventListener('change', (e) => { const i = e.target.dataset.i; if (i == null || ctx.revisit) return; if (e.target.value === '') delete st.at[i]; else st.at[i] = +e.target.value; save(); ask(); });
  paint(st.n && !st.fin ? fmt(S.back, { n: st.lock.length }) : '');
});

/* ---------------------------------------------------------------- E1 markNotes (the path changes it) ----------------- */
// the sheet asks for one line at a time; the learner clicks the sentence in the notes that proves it
export const markNotes = base((s) => [s.notesTitle, s.lines.slice(0, 6).map((l) => l.text), s.sheetTitle, s.rows.map((r) => r.name), s.cols], (ctx) => {
  const S = ctx.screen, lv = pathOf(ctx), N = S.lines.filter((l) => (!l.only || l.only === lv) && l.not !== lv), R = S.rows, start = lv === 'support' ? 1 : 0, [st, save] = state(ctx, { n: start }, { n: R.length });
  const body = el('<div class="u u-mark"><section class="u-sheet mk-n"></section><section class="mk-s"></section></div>'); stage(ctx, 'markNotes', body); const G = guide(ctx, body);
  const paint = (fresh) => {
    const owner = (l) => R.slice(0, st.n).findIndex((r) => r.id === l.row), end = st.n >= R.length;
    $(body, '.mk-n').innerHTML = `<h2>${esc(S.notesTitle)}</h2><p>${N.map((l, i) => { const o = owner(l); return b('m', i, `${esc(l.text)}`, '', { off: end || o >= 0, r: o >= 0 ? `r${o}` : end ? 'out' : '' }); }).join(' ')}</p>`;
    $(body, '.mk-s').innerHTML = `<h2>${esc(S.sheetTitle)}</h2><table><thead><tr><td></td>${S.cols.map((c) => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${R.map((r, i) => `<tr data-now="${!end && i === st.n}" data-r="${i < st.n ? `r${i}` : ''}"><th scope="row">${esc(r.name)}</th>${[0, 1].map((k) => `<td>${i < st.n && r.col === k ? esc(r.note) : ''}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    if (fresh) $$(body, '.mk-s tbody tr')[st.n - 1]?.querySelectorAll('td').forEach((x) => x.textContent && pop(x));
    if (end) { G.say(S.point, 'yes'); G.end(S.done); return; }
    if (!fresh) G.say(start && st.n === 1 ? S.first : ''); G.now(R[st.n].ask, $(body, '.mk-n p'));
  };
  acts(body, { m: (v, x) => { if (ctx.revisit) return; const l = N[+v]; if (l.row !== R[st.n].id) { G.say(l.no || S.no, 'no'); shake(x); return; } st.n += 1; save(); G.say(R[st.n - 1].yes, 'yes'); paint(true); $(body, '.mk-n button:not([aria-disabled="true"])')?.focus({ preventScroll: true }); } });
  paint(false);
});

/* ---------------------------------------------------------------- E3, F4 goOut (to Dor's pages) ---------------------- */
export const goOut = base((s) => [s.steps.map((x) => [x.name, x.text]), s.time, s.open, s.note], (ctx) => {
  const S = ctx.screen, body = el(`<div class="u u-go"><section class="go-l"><ol>${S.steps.map((x, i) => `<li><b>${i + 1}</b><p><strong>${esc(x.name)}</strong>${esc(x.text)}</p></li>`).join('')}</ol></section><section class="go-r"><img src="${esc(S.pic)}" alt=""><div><p>${esc(S.time)}</p>${S.copy ? b('copy', '', esc(S.copy.label), 'u-btn u-main') : ''}${outLink(ctx, S)}<small>${esc(S.note)}</small></div></section></div>`); stage(ctx, 'goOut', body);
  const G = guide(ctx, body); G.strip.remove(); const link = $(body, 'a'), copy = $(body, '[data-do="copy"]'), opened = () => ctx.revisit || ctx.flags.get('o'), turn = (on) => { if (!copy) return; copy.classList.toggle('u-main', !on); link.classList.toggle('u-main', on); }; turn(!!opened());
  acts(body, { copy: (v, x) => { copyText(S.copy.parts.map((p) => `${p.label}: ${got(ctx, p.store) || S.copy.none}`).join('\n'), x, S.copy.done); turn(true); if (!opened()) G.now(S.openLead, link); } });
  link.addEventListener('click', () => { ctx.flags.set('o', 1); turn(true); G.end(S.done); });
  if (opened()) G.end(S.done); else G.now(S.lead, copy || link);
});

/* ---------------------------------------------------------------- E5 defend (the coach takes the partner's seat) ------ */
// nothing to press: when a way is chosen and both lines are written, the coach reads them and asks its question
export const defend = base((s) => [s.routeTitle, s.routes.map((r) => r.name), s.fields.map((f) => f.label), s.coachTitle, s.wait], (ctx) => {
  const S = ctx.screen, F = S.fields, [st, save] = state(ctx, { sent: 0 }, { sent: 1 }); let t = 0, reading = false;
  const body = el(`<div class="u u-def"><section class="df-f"><h2>${esc(S.routeTitle)}</h2><div class="df-r" role="group" aria-label="${esc(S.routeTitle)}">${S.routes.map((r, i) => b('r', i, `${esc(r.name)}<small>${esc(r.sub || '')}</small>`, 'u-btn')).join('')}</div></section><section class="df-c" aria-live="polite"></section></div>`); stage(ctx, 'defend', body); const G = guide(ctx, body);
  const route = () => S.routes.findIndex((r) => r.name === got(ctx, S.store)), full = (x) => x.value.trim().length > 2, mark = (x) => { x.parentElement.dataset.full = String(full(x)); };
  const B = F.map((f) => {
    const x = h('textarea', { rows: '2', maxlength: '200', 'aria-label': f.label, placeholder: f.placeholder }); x.value = got(ctx, f.store);
    x.addEventListener('input', () => { ctx.store.set(f.store, x.value.trim()); if (!full(x)) mark(x); clearTimeout(t); t = setTimeout(() => { if (!body.isConnected) return; mark(x); step(); }, 1200); });
    x.addEventListener('change', () => { clearTimeout(t); mark(x); if (full(x)) keep(ctx, f.store, f.trackingId, x.value.trim()); step(); });
    $(body, '.df-f').append(h('label', {}, h('b', {}, f.label, el(`<i class="ow-t">${TICK}</i>`)), x)); mark(x); return x;
  });
  const marks = () => $$(body, '.df-r button').forEach((x, i) => x.setAttribute('aria-pressed', String(i === route())));
  const coach = (fresh) => { $(body, '.df-c').innerHTML = `<h2>${ic('speech', 24)}${esc(S.coachTitle)}</h2>${reading ? `<div class="df-d" aria-label="${esc(S.typing)}"><i></i><i></i><i></i></div>` : st.sent ? `<blockquote>${esc((S.routes[route()] || S.routes[1]).ask)}</blockquote><p>${esc(S.then)}</p>${b('coach', '', esc(S.openCoach), 'u-btn u-main')}` : `<p>${esc(S.wait)}</p><div class="df-e" aria-hidden="true">${ic('speech', 110)}</div>`}`; if (fresh) pop($(body, 'blockquote')); };
  const end = (fresh) => { coach(fresh); G.say(S.point); G.end(S.done); };
  const step = () => {
    marks(); if (st.sent || reading) return; if (route() < 0) { G.now(S.routeLead, $(body, '.df-r')); return; }
    const x = B.find((y) => !full(y)); if (x) { G.now(S.lead, x); return; }
    reading = true; coach(); G.wait(S.typing); later(body, reducedMotion() ? 0 : 1300, () => { reading = false; st.sent = 1; save(); end(true); });
  };
  acts(body, { r: (v) => { if (ctx.revisit || reading) return; keep(ctx, S.store, S.tracking[0].id, S.routes[+v].name); if (st.sent) { coach(true); marks(); } else step(); }, coach: () => { const l = document.querySelector('.w-coach-launcher'); if (l && l.getAttribute('aria-expanded') !== 'true') l.click(); } });
  coach(false); marks(); if (st.sent) end(); else step();
});

/* ---------------------------------------------------------------- F1 switchOff -------------------------------------- */
// drag the date from October to December 2026: each platform meets its announced date
export const switchOff = base((s) => [s.platforms.map((x) => x.name), s.on, s.from, s.to], (ctx) => {
  const S = ctx.screen, I = S.platforms, MAX = 66, [st, save] = state(ctx, { d: 0 }, { d: MAX });
  const body = el(`<div class="u u-off"><div class="so-s"><span>${esc(S.from)}</span><input type="range" min="0" max="${MAX}" step="1" aria-label="${esc(S.slider)}"><span>${esc(S.to)}</span></div><p class="so-d" aria-live="polite"></p><ul>${I.map((x) => `<li>${ic(x.icon, 38)}<h2>${esc(x.name)}</h2><p></p></li>`).join('')}</ul></div>`); stage(ctx, 'switchOff', body); const G = guide(ctx, body), r = $(body, 'input'), L = $$(body, 'li');
  const day = (d) => new Date(Date.UTC(2026, 9, 1 + d)).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' });
  const paint = () => {
    r.value = String(st.d); r.setAttribute('aria-valuetext', day(st.d)); $(body, '.so-d').textContent = day(st.d);
    L.forEach((l, i) => { const x = I[i], off = x.day != null && st.d >= x.day, moving = x.day == null && st.d >= MAX, k = off ? 'off' : moving ? 'move' : 'on'; if (l.dataset.k === k) return; const was = l.dataset.k; l.dataset.k = k; $(l, 'p').innerHTML = k === 'on' ? esc(S.on) : `${esc(x.note)}${x.date ? `<b>${esc(x.date)}</b>` : ''}`; if (was) pop($(l, 'p')); });
    if (st.d >= MAX || st.end) { st.end = 1; G.say(S.point, 'yes'); G.end(S.done); } else G.now(S.lead, r);
  };
  r.addEventListener('input', () => { st.d = +r.value; paint(); }); r.addEventListener('change', () => { if (!ctx.revisit) save(); });
  paint();
});

/* ---------------------------------------------------------------- F3 guess100 --------------------------------------- */
export const guess100 = base((s, { opt }) => [opt(s.options.map((o) => o.label))], (ctx) => {
  const S = ctx.screen, [st, save] = state(ctx, { a: null }, { a: S.options.findIndex((o) => o.n === S.real) });
  const body = el(`<div class="u u-hun"><div class="hu-d" aria-hidden="true">${'<i></i>'.repeat(100)}</div><section class="hu-r"></section></div>`); stage(ctx, 'guess100', body); const G = guide(ctx, body);
  const paint = (fresh) => {
    const did = st.a != null, X = $(body, '.hu-r'); $$(body, '.hu-d i').forEach((e, i) => { e.dataset.on = String(did && i < S.real); if (fresh && i < S.real && !reducedMotion()) e.animate([{ transform: 'scale(.2)' }, { transform: 'scale(1.25)', offset: 0.7 }, { transform: 'none' }], { duration: 300, delay: i * 28, fill: 'backwards' }); });
    if (!did) { X.innerHTML = `<div class="hu-o">${S.options.map((o, i) => b('g', i, esc(o.label), 'u-btn')).join('')}</div>`; G.say(''); G.now(S.lead, $(X, '.hu-o')); return; }
    X.innerHTML = `<ul>${S.facts.map((f) => `<li><b>${esc(f.n)}</b><p>${esc(f.text)}<small>${esc(f.sub || '')}</small></p></li>`).join('')}</ul><small>${esc(S.source)}</small>`; if (fresh) $$(X, 'li').forEach((e, i) => rise(e, 500 + i * 400));
    G.say(`${fmt(S.yours, { label: S.options[st.a].label.toLowerCase() })} ${S.point}`, 'yes'); G.end(S.done);
  };
  acts(body, { g: (v) => { if (ctx.revisit || st.a != null) return; st.a = +v; save(); ctx.answer({ trackingId: S.tracking[0].id, response: abc(+v), result: 'neutral' }); paint(true); } });
  paint(false);
});

/* ---------------------------------------------------------------- F5 lastLine --------------------------------------- */
export const lastLine = base((s) => [s.lines, s.next], (ctx) => {
  const S = ctx.screen; stage(ctx, 'lastLine', el(`<div class="u u-last">${S.lines.map((l) => `<p>${esc(l)}</p>`).join('')}<small>${esc(S.next)}</small></div>`)); $(ctx.zones.main, '.w-head-action')?.remove(); $$(ctx.zones.main, '.u-last > *').forEach((e, i) => rise(e, 300 + i * 900));
});
