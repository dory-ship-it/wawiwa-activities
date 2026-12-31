// EAI M6 L1: this lesson's own screen types, part two (Chapters 3, 5 and 6). Helpers and the shared way of working are in m6l1.js.
import { cfg } from '../src/config.js?v=adf873a2';
import { esc, el, $, $$, fmt, base, stage, ic, TICK, CROSS, later, guide, acts, b, state, rise, pop, abc, voice, onPhoto, photoLayer, pathOf } from './m6l1.js?v=adf873a2';

/* ---------------------------------------------------------------- C3 lab (three scored questions, one try each) ------ */
// the agent on one side, the target system on the other. Run a step, then click what proves it: the evidence is on the screen itself
export const lab = base((s) => [s.names, s.windows, s.setting, s.steps[0].ask, s.rows], (ctx) => {
  const S = ctx.screen, X = S.steps, last = X.length - 1, [st, save] = state(ctx, { i: 0, p: 'run', a: {} }, { i: last, p: 'done', a: Object.fromEntries(X.map((x, i) => [i, x.key]).filter((x) => x[1])) });
  const body = el('<div class="u u-lab"><ol class="lb-t"></ol><div class="lb-w"><section class="lb-a"></section><section class="lb-s"></section></div></div>'); stage(ctx, 'lab', body); const G = guide(ctx, body);
  const Q = X.map((x, i) => (x.key ? i : -1)).filter((i) => i >= 0);
  // a thing on the screen that can be the evidence: plain text until the question comes, then a button
  const ev = (k, inner, cls = '') => {
    const x = X[st.i], a = st.a[st.i], live = st.p === 'ask' && x.why[k], did = a != null && x.why[k] && (k === x.key || k === a);
    if (live) return b('ev', k, `<span>${inner}</span>`, `lb-e ${cls}`);
    return `<div class="lb-e ${cls}"${did ? ` data-result="${k === x.key ? 'correct' : 'wrong'}"` : ''}>${did ? (k === x.key ? TICK : CROSS) : ''}<span>${inner}</span></div>`;
  };
  const paint = (fresh) => {
    const x = X[st.i], ran = st.p !== 'run', y = st.p === 'fixed' || (st.p === 'done' && x.after) ? { ...x, ...x.after } : x, seen = X.slice(0, st.i).flatMap((q) => [...q.log, ...(q.after?.log || [])]).slice(-1), prev = X[st.i - 1], was = prev ? { ...prev, ...prev.after } : null, now = ran ? y : was || S;
    $(body, '.lb-t').innerHTML = S.names.map((n, i) => `<li data-k="${i < st.i || st.p === 'done' ? 'done' : i === st.i ? 'now' : ''}"${i === st.i ? ' aria-current="step"' : ''}><b>${i < st.i || st.p === 'done' ? TICK : i + 1}</b>${esc(n)}</li>`).join('');
    $(body, '.lb-a').innerHTML = `<h2>${esc(S.windows[0])}</h2>${ev('mode', esc(S.setting), 'lb-m')}<p class="lb-me">${esc(x.ask)}</p>${ran ? ev('say', esc(y.say), `lb-r${x.bad ? ' lb-bad' : ''}`) : ''}`;
    $(body, '.lb-s').innerHTML = `<h2>${esc(S.windows[1])}</h2><table><tr>${S.heads.map((t) => `<th scope="col">${esc(t)}</th>`).join('')}</tr>${S.rows.map((r, i) => { const v = i === S.rows.length - 1 && now.status ? now.status : r[2]; return `<tr${v !== r[2] ? ' data-bad="true"' : ''}>${[r[0], r[1], v].map((t) => `<td>${esc(t)}</td>`).join('')}</tr>`; }).join('')}</table>
      ${ev('hist', esc(now.hist || S.hist), 'lb-h')}<div class="lb-l"><h3>${esc(S.logTitle)}</h3>${(ran ? [...(y.log.length > 1 ? [] : seen), ...y.log.slice(0, -1)] : seen).map((t) => `<p>${esc(t)}</p>`).join('')}${ran ? ev('log', esc(y.log.at(-1)), `lb-g${x.bad && st.p === 'ran' ? ' lb-bad' : ''}`) : seen.length ? '' : `<p>${esc(S.logEmpty)}</p>`}</div>`;
    if (fresh) { rise($(body, '.lb-r')); rise($(body, '.lb-g'), 550); if (now.status) pop($(body, 'tr[data-bad] td:last-child'), 1000); }
    body.dataset.p = st.p;
    if (st.p === 'done') { G.say(y.end, 'yes'); G.end(S.done); return; }
    if (st.p === 'run') { G.now(st.i ? S.runLead : S.lead, G.say(x.before, 'no', [x.run, run])); return; }
    if (st.p === 'ask') { G.say(x.q, 'no'); G.now(S.askLead, null); return; }
    if (x.fix && st.p === 'ran') { G.now(S.fixLead, G.say(x.found, 'wrong2', [x.fix, () => { st.p = 'fixed'; save(); paint(true); }])); return; }
    const a = st.a[st.i]; G.now(a ? S.onLead : S.goLead, G.say(a ? x.why[a] : x.fix ? x.fixed : x.then, a ? (a === x.key ? 'right' : 'wrong') : 'yes', [S.next, () => { if (ctx.revisit) return; st.i += 1; st.p = 'run'; save(); paint(); rise($(body, '.lb-me')); }]));
  };
  const run = () => { if (ctx.revisit) return; st.p = X[st.i].key ? 'ask' : st.i === last ? 'done' : 'ran'; save(); paint(true); };
  acts(body, { ev: (v) => { if (ctx.revisit || st.p !== 'ask') return; const x = X[st.i]; st.a[st.i] = v; st.p = 'ran'; save(); ctx.answer({ trackingId: S.tracking[Q.indexOf(st.i)].id, response: abc(Object.keys(x.why).indexOf(v)), result: v === x.key ? 'correct' : 'wrong' }); paint(); } });
  paint();
});

/* ---------------------------------------------------------------- E4 fourPeople (the path changes it) --------------- */
// four people at the table; a job comes up, and the learner clicks who does it. Whoever is clicked answers
export const fourPeople = base((s, { opt }) => [s.jobs[0].text, opt(s.people.map((p) => p.name))], (ctx) => {
  const S = ctx.screen, P = S.people, lv = pathOf(ctx), J = lv === 'stretch' ? [...S.jobs, S.extra] : S.jobs, none = lv === 'stretch', [st, save] = state(ctx, { i: 0, who: null, p: 'ask' }, { i: J.length - 1, p: 'end' });
  const body = el(`<div class="u u-four"><section class="fp-q" aria-live="polite"></section>${P.map((p, i) => b('who', i, `<b>${esc(p.name)}</b>${lv === 'support' ? `<small>${esc(p.hint)}</small>` : ''}`, 'fp-p')).join('')}<ul class="fp-c"></ul></div>`); stage(ctx, 'fourPeople', body);
  const G = guide(ctx, body), V = voice(), C = $(body, '.fp-q'), F = $$(body, '.fp-p'); G.strip.hidden = true;
  const bg = photoLayer(ctx, S.photo.src, S.layer), pin = onPhoto(body, () => bg, 0, (p) => F.forEach((e, i) => { const [x, y] = p(...P[i].at); e.style.left = `${x - e.offsetWidth / 2}px`; e.style.top = `${y}px`; }));
  const paint = (fresh) => {
    const j = J[st.i], w = st.who, ok = w === j.who, end = st.p === 'end'; body.dataset.end = ctx.zones.main.dataset.end = String(end);
    $$(body, '.fp-p').forEach((e, i) => { e.dataset.k = w === i ? (ok ? 'right' : 'no') : ''; });
    if (end) { C.innerHTML = ''; $(body, '.fp-c').innerHTML = P.map((p) => `<li><h2>${esc(p.name)}</h2><p>${esc(p.does)}</p></li>`).join(''); if (fresh) $$(body, '.fp-c li').forEach((e, i) => rise(e, i * 140)); G.end(S.done); return; }
    const say = w == null ? '' : ok ? j.say : w === P.length ? S.notNone : P[w].no;
    C.innerHTML = `<small>${esc(fmt(S.count, { n: st.i + 1, total: J.length }))}</small><div class="fp-h"><h2>${esc(j.text)}</h2>${none && !ok ? b('who', P.length, esc(S.none), 'u-btn', { on: w === P.length }) : ''}</div>${w == null ? '' : `<div class="fp-a" data-k="${ok ? 'right' : 'no'}"><p><b>${esc(say)}</b>${ok ? ` ${esc(j.note)}` : ''}</p>${ok ? b('next', '', esc(st.i === J.length - 1 ? S.all : S.next), 'u-btn u-main') : ''}</div>`}`;
    if (fresh) rise($(C, '.fp-a') || C);
    if (ok) G.now(S.onLead, $(C, '.u-main')); else G.now(w == null ? S.lead : S.againLead, w == null && !st.i ? F[0] : null);
  };
  acts(body, {
    who: (v) => { if (ctx.revisit || st.p !== 'ask' || st.who === J[st.i].who) return; st.who = +v; save(); V.play(+v === J[st.i].who ? J[st.i].audio : P[+v]?.audio); paint(true); },
    next: () => { if (ctx.revisit) return; V.stop(); st.who = null; if (st.i < J.length - 1) st.i += 1; else st.p = 'end'; save(); paint(true); },
  });
  paint(); return { unmount() { V.stop(); pin.stop(); delete ctx.zones.main.dataset.end; } };
});

/* ---------------------------------------------------------------- F1 committee (the model of E5 and the path change it) */
// three people, one question each. An answer that is only a promise gets one more question; "no evidence yet" is an honest answer.
// The page reads the words with simple rules and says only what is true for every answer of that kind
const HONEST = /no evidence|not (yet )?test|n[o']t yet|haven.?t|have not|did(n.?t| not) (test|try|check|measure)|don.?t know|not sure|never (tried|tested|checked)/i;
export const committee = base((s, { opt }) => [s.members.map((m) => m.name), s.intro, s.lineLabel, s.canLabel, opt(s.can)], (ctx) => {
  const S = ctx.screen, lv = pathOf(ctx), model = S.models[ctx.store.get(S.modelStore)] || S.models.committee, M = S.members.map((m, i) => ({ ...m, ...model[i] })), [st, save] = state(ctx, { p: 'agent', i: 0, a: [], line: ctx.store.get(S.lineStore) || '', can: ((k) => (k < 0 ? null : k))(S.can.indexOf(ctx.store.get(S.canStore))) }, { p: 'end', i: 2 });
  // the live coach plays the committee: its button is there only when the coach can really answer
  const live = !!cfg().coach?.url && !ctx.review && !/[?&](live=0|review=1)/.test(location.search), more = lv === 'stretch'; // one more question, from the person who was not asked it
  const body = el('<div class="u u-com"><div class="cm-l"><ul class="cm-f"></ul><section class="cm-q" aria-live="polite"></section></div><section class="cm-r"></section></div>'); stage(ctx, 'committee', body); const G = guide(ctx, body), Q = $(body, '.cm-q'), R = $(body, '.cm-r'); G.strip.hidden = true;
  // evidence: numbers to compare (times), a result with an attempt or a record (also), or a role that can stop it (role: it wins over
  // "not sure" words). One number is enough on the second answer
  const proven = (i, t) => (t.match(new RegExp(M[i].proof, 'gi')) || []).length >= (st.a[i] ? 1 : M[i].times || 1) && (!M[i].also || new RegExp(M[i].also, 'i').test(t));
  const judge = (i, t) => { const ok = proven(i, t); return ok && M[i].role ? 'yes' : HONEST.test(t) ? 'open' : ok ? 'yes' : 'push'; };
  const field = (label, v, ph, rows) => `<label class="cm-t"><span>${esc(label)}</span><textarea rows="${rows}" placeholder="${esc(ph)}">${esc(v)}</textarea></label>`;
  const said = (label, t) => `<div class="cm-d"><small>${esc(label)}</small><p>${esc(t)}</p></div>`;
  const ready = () => { const t = $(R, 'textarea'), go = $(R, '[data-do="send"], [data-do="meet"]'); if (!t || !go) return; const on = t.value.trim().length > 7 && (st.p !== 'agent' || st.can != null); go.setAttribute('aria-disabled', String(!on)); };
  const paint = (fresh) => {
    const m = M[st.i], a = st.a[st.i], end = st.p === 'end', k = a?.k;
    R.dataset.p = end || a?.fin ? 'read' : ''; $(body, '.cm-f').innerHTML = M.map((x, i) => `<li data-on="${!end && st.p !== 'agent' && i === st.i}" data-i="${i}"><i data-face="${i}"></i><b>${esc(x.name)}</b><small>${esc(x.for)}</small>${st.a[i]?.fin ? `<u data-k="${st.a[i].k}">${st.a[i].k === 'yes' ? TICK : ic('flag', 18)}</u>` : ''}</li>`).join('');
    if (st.p === 'agent') {
      Q.innerHTML = `<h2>${esc(S.intro)}</h2><p>${esc(S.introLine)}</p>`;
      R.innerHTML = `${field(S.lineLabel, st.line, S.linePlaceholder, 2)}<fieldset><legend><b>${esc(S.canLabel)}</b> ${esc(S.canNote)}</legend><div>${S.can.map((t, i) => b('can', i, esc(t), 'cm-c', { on: st.can === i })).join('')}</div></fieldset>${b('meet', '', esc(S.meet), 'u-btn u-main')}`; ready(); G.now(S.lead, $(R, 'textarea')); return;
    }
    if (end) {
      const open = M.map((x, i) => [x, st.a[i]]).filter(([, y]) => y && y.k !== 'yes');
      Q.innerHTML = `<h2>${esc(open.length ? S.openTitle : S.allTitle)}</h2><p>${esc(open.length ? S.openLine : S.allLine)}</p>${live ? b('coach', '', `${ic('coach', 24)}${esc(S.liveLabel)}`, 'u-btn') : ''}${b('copy', '', esc(S.copyLabel), 'u-btn')}`;
      R.innerHTML = `<h2>${esc(S.sumTitle)}</h2><ul class="cm-s">${M.map((x, i) => { const y = st.a[i] || { k: 'yes', t: S.sample[i] }; return `<li data-k="${y.k}">${y.k === 'yes' ? TICK : ic('flag', 22)}<span><b>${esc(x.name)}</b><small>${esc(y.k === 'yes' ? x.kept || S.kept : S.open)}</small><q>${esc(y.t2 || y.t)}</q></span></li>`; }).join('')}</ul>`;
      if (fresh) { rise(Q); $$(R, 'li').forEach((e, i) => rise(e, 150 + i * 130)); } G.end(S.done); return;
    }
    const q = a?.fu ? m.follow : m.ask;
    if (a?.fin) { // the person's reaction, and on to the next one
      Q.innerHTML = `<small>${esc(m.name)}</small><h2>${esc(k === 'yes' ? m.got : a.vague ? S.vague : S.honest)}</h2><p>${esc(k === 'yes' ? m.yes : a.vague ? S.vagueLine : S.honestLine)}</p>`;
      R.innerHTML = `${said(S.asked, a.fu && a.t2 ? m.follow : m.ask)}${said(S.said, a.t2 || a.t)}${b('next', '', esc(st.i < M.length - 1 ? S.next : S.see), 'u-btn u-main')}`; if (fresh) { rise(Q); pop($$(body, '.cm-f u')[st.i]); } G.now(S.onLead, $(R, '.u-main')); return;
    }
    Q.innerHTML = `<small>${esc(fmt(a ? S.pushTitle : S.askTitle, { name: m.name, n: st.i + 1, total: M.length }))}</small><h2>${esc(q)}</h2>${a ? '' : more && m.more ? `<p>${esc(m.more)}</p>` : ''}`;
    R.innerHTML = `${a ? said(S.said, a.t) : said(S.agent, `${st.line} (${S.can[st.can]})`)}${field(a ? m.addLabel || S.addLabel : S.answerLabel, '', lv === 'support' ? m.opener : S.answerPlaceholder, a ? 3 : 4)}${b('send', '', esc(a ? S.again : S.send), 'u-btn u-main', { off: true })}`;
    if (fresh) rise(Q); G.now(a ? m.pushLead || S.pushLead : S.askLead, $(R, 'textarea'));
  };
  body.addEventListener('input', () => { if (st.p === 'agent') { st.line = $(R, 'textarea').value; save(); } ready(); });
  const move = (s) => later(body, 0, () => $(R, s)?.focus({ preventScroll: true }));
  acts(body, {
    copy: async () => {
      const t = [`${S.agent}: ${st.line || ctx.store.get(S.lineStore) || ''} (${S.can[st.can] || ''})`, ...M.map((x, i) => `${x.name}\n${st.a[i]?.fu ? x.follow : x.ask}\n${st.a[i]?.t2 || st.a[i]?.t || ctx.store.get(x.store) || ''}`)].join('\n\n'), e = $(Q, '[data-do="copy"]');
      let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch { const a = document.createElement('textarea'); a.value = t; a.className = 'cm-copy'; document.body.append(a); a.select(); ok = document.execCommand('copy'); a.remove(); } // an LMS frame may block the clipboard
      e.textContent = ok ? S.copied : S.copyFail;
    },
    coach: () => { const l = document.querySelector('.w-coach-launcher'); if (l && l.getAttribute('aria-expanded') !== 'true') l.click(); },
    can: (v) => { if (ctx.revisit) return; st.can = +v; st.line = $(R, 'textarea').value; save(); $$(R, '.cm-c').forEach((e, i) => e.setAttribute('aria-pressed', String(i === st.can))); ready(); },
    meet: () => { if (ctx.revisit) return; st.line = st.line.trim(); st.p = 'ask'; ctx.store.set(S.lineStore, st.line); ctx.store.set(S.canStore, S.can[st.can]); /* in words: the coach reads it */ ctx.answer({ trackingId: S.tracking[0].id, response: st.line, result: 'neutral' }); save(); paint(true); move('textarea'); },
    send: () => {
      if (ctx.revisit) return; const t = $(R, 'textarea').value.trim(), k = judge(st.i, t), a = st.a[st.i]; if (!t) return;
      if (!a) st.a[st.i] = k === 'push' ? { t, fu: 1 } : { t, k, fin: 1 }; else Object.assign(a, { t2: t, k: k === 'yes' ? 'yes' : 'open', vague: k === 'push', fin: 1 });
      const x = st.a[st.i]; if (x.fin) { ctx.store.set(M[st.i].store, x.t2 || x.t); ctx.answer({ trackingId: S.tracking[st.i + 1].id, response: x.t2 || x.t, result: 'neutral' }); } save(); paint(true); move(x.fin ? '.u-main' : 'textarea');
    },
    next: () => { if (ctx.revisit) return; if (st.i < M.length - 1) st.i += 1; else st.p = 'end'; save(); paint(true); move('textarea'); },
  });
  paint();
});
