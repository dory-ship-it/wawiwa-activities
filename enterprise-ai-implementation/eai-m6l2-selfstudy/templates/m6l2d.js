// EAI M6 L2: this lesson's own screen types, part four (Chapters 1 and 2). Helpers and the shared way of working are in m6l2.js.
// Every word comes from content/m6l2.json (planning/build-content.mjs).
import { reducedMotion } from '../src/util.js?v=2c99f4f5';
import { esc, el, $, $$, fmt, base, stage, ic, TICK, later, guide, acts, b, state, rise, pop, abc } from './m6l2.js?v=2c99f4f5';

export const BELL = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 5a4 4 0 0 1 4 4v1.200c6 1.800 10 7 10 13.800v7l4 6v2H6v-2l4-6v-7c0-6.800 4-12 10-13.800V9a4 4 0 0 1 4-4z" fill="currentColor"/><path d="M18.500 41h11a5.500 5.500 0 0 1-11 0z" fill="currentColor"/></svg>';

/* ---------------------------------------------------------------- A1 alarmRuns: guess, run, listen ------------------- */
// a request travels through the agent to the sheet. Two mistakes ring, the third passes in silence
export const alarmRuns = base((s, { opt }) => [s.nodes, s.runs[0].request, s.runs[0].ask, opt([s.rings, s.silent])], (ctx) => {
  const S = ctx.screen, R = S.runs, last = R.length - 1, [st, save] = state(ctx, { i: 0, g: null, p: 'ask' }, { i: last, g: 1, p: 'end' }); let busy = false;
  const body = el('<div class="u u-alarm"><div class="al-f"><div class="al-n" data-n="req"></div><i class="al-w"></i><div class="al-n" data-n="agent"></div><i class="al-w"></i><div class="al-n" data-n="sheet"></div><div class="al-b"></div><span class="al-d"></span></div><section class="al-q" aria-live="polite"></section></div>'); stage(ctx, 'alarmRuns', body);
  const G = guide(ctx, body), Q = $(body, '.al-q'), B = $(body, '.al-b'), node = (n) => $(body, `[data-n="${n}"]`);
  const flow = (x, on) => { // on: the run has passed
    node('req').innerHTML = `<small>${esc(S.nodes[0])}</small><b>${esc(x.request)}</b>`; node('agent').innerHTML = `<small>${esc(S.nodes[1])}</small><b>${esc(x.team)}</b>`; node('sheet').innerHTML = `<small>${esc(S.nodes[2])}</small><b>${esc(x.sheet)}</b>`;
    for (const n of ['agent', 'sheet']) node(n).dataset.k = x.bad === n ? 'bad' : '';
    B.dataset.k = !on ? '' : x.ring ? 'ring' : 'quiet'; B.innerHTML = `${BELL}<b>${esc(on ? (x.ring ? S.rang : S.quiet) : S.alarm)}</b>`;
  };
  const paint = (fresh) => {
    const x = R[st.i], did = st.g != null;
    if (st.p === 'end') { body.dataset.end = 'true'; Q.innerHTML = `<ol class="al-l">${R.map((r, i) => `<li data-k="${r.ring ? 'ring' : 'quiet'}"><small>${esc(fmt(S.level, { n: i + 1, name: r.level }))}</small><h2>${esc(r.means)}</h2><p>${esc(r.was)}</p><b>${BELL}${esc(r.ring ? S.rings : S.silent)}</b></li>`).join('')}</ol>`; if (fresh) $$(Q, 'li').forEach((e, i) => rise(e, i * 160)); G.say(S.point, 'yes'); G.end(S.done); return; }
    flow(x, did && !busy); Q.innerHTML = `<div class="al-c u-card"><div><small>${esc(fmt(S.count, { n: st.i + 1, total: R.length }))}</small><h2>${esc(x.ask)}</h2><p>${esc(S.question)}</p></div><div class="al-g">${[S.rings, S.silent].map((t, i) => b('g', i, esc(t), 'u-btn', { off: did, on: did ? st.g === i : null })).join('')}</div></div>`;
    if (fresh && !did) rise(Q);
    if (!did) { G.say(''); G.now(st.i ? S.moreLead : S.lead, $(Q, '.al-g')); return; }
    if (busy) { G.wait(S.running); return; }
    if (fresh) pop($(B, 'b')); G.now(S.onLead, G.say(`${(st.g === 0) === x.ring ? S.hit : S.miss} ${x.why}`, 'no', [st.i < last ? S.next : S.all, () => { if (ctx.revisit) return; if (st.i < last) { st.i += 1; st.g = null; } else st.p = 'end'; save(); paint(true); $(Q, 'button')?.focus({ preventScroll: true }); }]));
  };
  acts(body, { g: (v) => {
    if (ctx.revisit || st.g != null) return; st.g = +v; save(); ctx.answer({ trackingId: S.tracking[st.i].id, response: abc(+v), result: 'neutral' });
    const x = R[st.i], ends = () => { busy = false; paint(true); if (x.ring && !reducedMotion()) $(B, 'svg').animate([0, 16, -16, 12, -12, 8, -8, 0].map((r) => ({ transform: `rotate(${r}deg)` })), { duration: 900 }); $(G.strip, 'button')?.focus({ preventScroll: true }); };
    if (reducedMotion()) { ends(); return; }
    busy = true; paint(); const d = $(body, '.al-d'), to = x.bad === 'agent' ? 455 : 790; d.animate([{ transform: 'translateX(120px)', opacity: 1 }, { transform: `translateX(${to}px)`, opacity: 1, offset: 0.92 }, { transform: `translateX(${to}px)`, opacity: 0 }], { duration: x.bad === 'agent' ? 1100 : 1800, easing: 'ease-in-out' }); later(body, x.bad === 'agent' ? 1150 : 1850, ends);
  } });
  paint();
});

/* ---------------------------------------------------------------- A5 askAgain: the same question, four times ---------- */
export const askAgain = base((s) => [s.question, s.ask, s.run], (ctx) => {
  const S = ctx.screen, A = S.answers, N = A.length, [st, save] = state(ctx, { n: 0 }, { n: N }); let busy = false;
  const body = el('<div class="u u-again"><div class="ag-q u-card"></div><ol class="ag-r"></ol></div>'); stage(ctx, 'askAgain', body); const G = guide(ctx, body), Q = $(body, '.ag-q'), R = $(body, '.ag-r');
  const paint = (fresh) => {
    const end = st.n === N; Q.innerHTML = `<p><small>${esc(S.you)}</small><b>${esc(S.question)}</b></p>${end ? '' : b('ask', '', esc(st.n ? S.again : S.ask), 'u-btn u-main', { off: busy })}`;
    R.innerHTML = A.map((x, i) => `<li data-k="${i < st.n ? (x.same ? 'same' : 'other') : i === st.n && busy ? 'busy' : ''}"><small>${esc(fmt(S.run, { n: i + 1 }))}</small>${i < st.n ? `<p>${esc(x.text)}</p><b>${esc(x.tag)}</b>` : i === st.n && busy ? '<i></i><i></i><i></i>' : ''}</li>`).join('');
    if (fresh) { const e = R.children[st.n - 1]; rise($(e, 'p')); pop($(e, 'b'), 350); }
    if (end) { G.say(S.point, 'no'); if (fresh) rise(G.strip, 700); G.end(S.done); return; }
    G.say(st.n === N - 1 ? S.soFar : '', 'yes'); if (busy) G.wait(S.thinking); else G.now(st.n ? (st.n === N - 1 ? S.lastLead : S.moreLead) : S.lead, st.n ? null : $(Q, 'button'));
  };
  acts(body, { ask: () => { if (busy || ctx.revisit || st.n >= N) return; const go = () => { busy = false; st.n += 1; save(); paint(true); $(Q, 'button')?.focus({ preventScroll: true }); }; if (reducedMotion()) { go(); return; } busy = true; paint(); later(body, 900, go); } });
  paint();
});

/* ---------------------------------------------------------------- B1 layers: a board with two dark layers ------------- */
export const layers = base((s) => [s.layers.map((l) => l.name), s.layers[0].tiles.map((t) => [t.name, t.value]), s.on], (ctx) => {
  const S = ctx.screen, L = S.layers, ALL = L.flatMap((l, i) => l.tiles.map((t, k) => ({ ...t, id: `${i}.${k}` }))), hit = ALL.find((t) => t.hit).id, [st, save] = state(ctx, { on: [0], pick: null }, { on: [0, 1, 2], pick: hit });
  const body = el('<div class="u u-layers"><div class="ly-g"></div></div>'); stage(ctx, 'layers', body); const G = guide(ctx, body), W = $(body, '.ly-g');
  const paint = (now) => {
    const all = st.on.length === L.length, end = st.pick === hit;
    W.innerHTML = L.map((l, i) => { const on = st.on.includes(i); return `<section data-on="${on}"><h2><small>${esc(fmt(S.layer, { n: i + 1 }))}</small>${esc(l.name)}</h2>${on ? l.tiles.map((t, k) => { const id = `${i}.${k}`, inner = `<span>${esc(t.name)}${t.was && end ? `<em>${esc(t.was)}</em>` : ''}</span><b>${esc(t.value)}</b>`; return all && !end ? b('n', id, inner, 'ly-t', { r: st.pick === id ? 'wrong' : '' }) : `<div class="ly-t" data-hit="${end && id === hit}">${inner}</div>`; }).join('') : b('on', i, `<i></i>${esc(S.on)}`, 'ly-o')}</section>`; }).join('');
    if (now != null) $$(W.children[now], '.ly-t').forEach((e, i) => rise(e, i * 150));
    if (end) { G.say(S.point, 'yes'); G.end(S.done); return; }
    const t = all && st.pick && ALL.find((x) => x.id === st.pick); G.say(t ? t.why : '', 'no');
    if (!all) G.now(st.on.length > 1 ? S.moreLead : S.lead, st.on.length > 1 ? null : $(W, '.ly-o')); else G.now(t ? S.againLead : S.pickLead, null);
  };
  acts(body, {
    on: (v) => { if (ctx.revisit) return; st.on.push(+v); save(); paint(+v); $(W, st.on.length < L.length ? '.ly-o' : 'button.ly-t')?.focus({ preventScroll: true }); },
    n: (v) => { if (ctx.revisit) return; st.pick = v; save(); ctx.answer({ trackingId: S.tracking[0].id, response: abc(ALL.findIndex((t) => t.id === v)), result: 'neutral' }); paint(); if (v === hit) pop($(W, '[data-hit="true"]')); else $(W, `[data-v="${v}"]`)?.focus({ preventScroll: true }); },
  });
  paint();
});

/* ---------------------------------------------------------------- B2 sharpen: four questions rewrite one sentence ----- */
export const sharpen = base((s, { opt }) => [s.vague, opt(s.pieces.map((p) => p.ask))], (ctx) => {
  const S = ctx.screen, P = S.pieces, [st, save] = state(ctx, { on: [] }, { on: P.map((_, i) => i) });
  const body = el(`<div class="u u-sharp"><img class="sh-f" src="${esc(S.face)}" alt=""><blockquote class="u-sheet sh-s" aria-live="polite"></blockquote><div class="sh-q"></div></div>`); stage(ctx, 'sharpen', body); const G = guide(ctx, body), W = $(body, '.sh-s');
  const paint = (now) => {
    const n = st.on.length, end = n === P.length; W.dataset.n = String(n);
    W.innerHTML = n ? `<p>${P.map((p, i) => (st.on.includes(i) ? `<span data-i="${i}">${esc(p.a)}<b>${esc(p.b)}</b>${esc(p.c || '')}</span>` : `<i><span class="w-sr-only">${esc(S.missing)}</span></i>`)).join(' ')}</p>` : `<p>${esc(S.vague)}</p>`;
    $(body, '.sh-q').innerHTML = P.map((p, i) => { const did = st.on.includes(i); return b('q', i, `${did ? TICK : ic('help-circle', 28)}<span>${esc(p.ask)}</span>`, 'sh-b', { off: did, r: did ? 'done' : '' }); }).join('');
    if (now != null) pop($(W, `[data-i="${now}"]`));
    if (end) { G.say(S.point, 'yes'); G.end(S.done); return; }
    G.say(now != null ? P[now].why : ''); G.now(n ? fmt(P.length - n === 1 ? S.oneLead : S.moreLead, { n: P.length - n }) : S.lead, n ? null : $(body, '.sh-q'));
  };
  acts(body, { q: (v) => { if (ctx.revisit || st.on.includes(+v)) return; st.on.push(+v); save(); paint(+v); $(body, '.sh-b:not([aria-disabled="true"])')?.focus({ preventScroll: true }); } });
  paint();
});

/* ---------------------------------------------------------------- B6 ownMetrics: three numbers for the learner's agent - */
export const ownMetrics = base((s, { opt }) => [opt(s.trio.map((l) => l.name)), s.ask3, s.trio[0].example, s.exampleLabel], (ctx) => {
  const S = ctx.screen, L = S.trio, F = S.ask3, kept = (() => { try { return JSON.parse(ctx.store.get(`${S.store}_J`) || 'null'); } catch { return null; } })(), [st, save] = state(ctx, { i: 0, v: L.map(() => ['', '', '']), end: false }, { i: 0, v: kept || L.map((l) => l.example), end: true });
  const body = el('<div class="u u-own"><div class="ow-s"></div><section class="ow-f u-card"></section></div>'); stage(ctx, 'ownMetrics', body); const G = guide(ctx, body), W = $(body, '.ow-f'); G.strip.hidden = true;
  const full = (i) => st.v[i].every((t) => t.trim().length > 1), all = () => L.map((l, i) => `${l.name}\n${F.map((f, k) => `${f} ${st.v[i][k].trim()}`).join('\n')}`).join('\n\n');
  const ready = () => $(W, '[data-do="save"]')?.setAttribute('aria-disabled', String(!full(st.i)));
  const paint = (fresh) => {
    $(body, '.ow-s').innerHTML = L.map((l, i) => { const did = st.end || full(i); return b('go', i, `<small>${did ? TICK : i + 1}</small><b>${esc(l.name)}</b>`, 'ow-b', { on: st.end ? null : i === st.i, off: st.end || (i !== st.i && !did && !(i && full(i - 1))) }); }).join('');
    W.dataset.end = String(st.end);
    if (st.end) { W.innerHTML = `<ul>${L.map((l, i) => `<li><img src="${esc(l.pic)}" alt=""><h2>${esc(l.name)}</h2><p><b>${esc(st.v[i][0])}</b> ${esc(st.v[i][1])}</p><p>${ic('arrow-right', 20)}${esc(st.v[i][2])}</p></li>`).join('')}</ul>${b('copy', '', esc(S.copy), 'u-btn')}`; if (fresh) $$(W, 'li').forEach((e, i) => rise(e, i * 140)); G.end(S.done); return; }
    const l = L[st.i]; W.innerHTML = `<div class="ow-i">${F.map((f, k) => `<label><span>${esc(f)}</span><em>${esc(S.exampleLabel)} ${esc(l.example[k])}</em><input type="text" maxlength="110" data-k="${k}" autocomplete="off" value="${esc(st.v[st.i][k])}"></label>`).join('')}</div><aside><img src="${esc(l.pic)}" alt=""><h2>${esc(l.name)}</h2>${b('save', '', esc(st.i < L.length - 1 ? S.next : S.finish), 'u-btn u-main', { off: !full(st.i) })}</aside>`;
    if (fresh) rise(W); G.now(st.i ? fmt(S.moreLead, { name: l.name }) : S.lead, st.i ? null : $(W, 'input'));
  };
  body.addEventListener('input', (e) => { const k = e.target.dataset?.k; if (k == null || ctx.revisit) return; st.v[st.i][+k] = e.target.value; save(); ready(); });
  body.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('input')) { e.preventDefault(); const n = $(W, `[data-k="${+e.target.dataset.k + 1}"]`); if (n) n.focus(); else $(W, '[data-do="save"]')?.focus(); } });
  acts(body, {
    go: (v) => { if (st.end || ctx.revisit) return; st.i = +v; save(); paint(true); $(W, 'input')?.focus({ preventScroll: true }); },
    save: () => {
      if (ctx.revisit || !full(st.i)) return; ctx.answer({ trackingId: S.tracking[st.i].id, response: st.v[st.i].join(' | '), result: 'neutral' }); const next = L.findIndex((_, i) => !full(i));
      if (next < 0) { st.end = true; ctx.store.set(S.store, all()); ctx.store.set(`${S.store}_J`, JSON.stringify(st.v)); } else st.i = next; save(); paint(true); $(W, st.end ? 'button' : 'input')?.focus({ preventScroll: true });
    },
    copy: (_, e) => copy(e, all(), S),
  });
  paint();
});
// an LMS frame may block the clipboard: then the old way, and if that fails too the button says so
export async function copy(e, text, S) { let ok = false; try { await navigator.clipboard.writeText(text); ok = true; } catch { const a = document.createElement('textarea'); a.value = text; a.className = 'u-copy'; document.body.append(a); a.select(); ok = document.execCommand('copy'); a.remove(); } e.textContent = ok ? S.copied : S.copyFail; }
