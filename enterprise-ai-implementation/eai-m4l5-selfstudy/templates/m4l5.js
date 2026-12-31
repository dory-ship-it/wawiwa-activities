// EAI M4 L5: this lesson's own screen types (planning/tools/frames.mjs, plan approved 24 Dec 2026).
// One way for every interaction (Noy, 27 Dec 2026, "very intuitive"): guide() below. At every moment one line says what to
// do now, one thing glows, and the strip at the foot says what happened and holds the one button that goes on.
// Every word comes from content/m4l5.json. The product (the orders app) has its own look: Roboto, in the course colours.
import { h, reducedMotion } from '../src/util.js?v=efc45255';
import { frame } from '../src/templates/stage.js?v=efc45255';
import { checkButton } from '../src/templates/decision.js?v=efc45255';
import { dragDrop } from '../src/drag.js?v=efc45255';
import { icon, glyph } from '../src/icons.js?v=efc45255';

/* ---------------------------------------------------------------- small helpers ------------------------------------- */
const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const $ = (r, s) => r.querySelector(s);
const $$ = (r, s) => [...r.querySelectorAll(s)];
const fmt = (t, o) => Object.entries(o).reduce((s, [k, v]) => s.replace(`{${k}}`, String(v)), t);
const finish = (ctx) => { ctx.complete(); ctx.unlockNext({ focus: false }); };
const ground = (screen) => ({ kind: screen?.ground?.kind || 'dots' });
const base = (words, mount) => ({ scene: () => 'focus', ground, words: (s, tools) => words(s, tools).flat(3).filter((x) => typeof x === 'string' && x), mount });
const stage = (ctx, name, body, { dock = null } = {}) => frame(ctx, name, { kind: 'stage', head: { action: ctx.screen.lead || ' ' }, body, feedback: null, extra: dock ? h('div', { class: 'w-check-dock' }, dock) : [] });
const btn = (label, action, onclick, main = false) => h('button', { type: 'button', class: `u-btn${main ? ' u-main' : ''}`, dataset: { action }, onclick }, label);
const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
const PIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 2.5 21.5 9.5l-2 .8-3.6 3.6.3 4.1-1.7 1.7-4.4-4.4L4.5 21 3 21l0-1.5 5.7-5.6-4.4-4.4L6 7.8l4.1.3 3.6-3.6Z" fill="currentColor"/></svg>';
const LINK = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M10 14a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.700-5.700l-1.500 1.500M14 10a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.700 5.700l1.500-1.500"/></svg>';
const table = (cols, rows, cls = '') => `<table class="ap-t ${cls}"><thead><tr>${cols.map((c) => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr data-k="${r.k || ''}">${(r.c || r).map((c) => `<td>${c && c.html ? c.html : esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const win = (title, inner, cls = '') => `<section class="ap ${cls}"><header class="ap-bar"><i></i><i></i><i></i><b>${esc(title)}</b></header><div class="ap-in">${inner}</div></section>`;
const field = (l, v, cls = '') => `<div class="ap-f ${cls}"><span>${esc(l)}</span><b>${esc(v)}</b></div>`;

// guide(): what to do now (the head's line), the one thing that glows, and the strip that says what happened
//   now(text, ...els)  the line, and the glow on els   say(text, kind, next)  the strip; next = [label, fn]   end(text)  done: a tick, no glow
//   the kit's own hand (src/ghost.js) shows the move once: a press on a button, a slow pass over a group of answers (never a stop
//   on one of them), and for a drag the whole way: now(..., { drag: [from, ...points], carry: el }); then "Show me how" plays it again
const mid = (e, x = 0.5, y = 0.5) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width * x, y: r.top + r.height * y }; };
function guide(ctx, body) {
  let hand = null;
  const show = (e, o) => {
    hand?.cancel(); hand?.button.remove(); hand = null; if (ctx.revisit) return;
    const steps = () => {
      if (o) return [{ point: () => mid(o.carry), carry: o.carry, hold: 260 }, ...o.drag().map((q, i, a) => ({ point: () => q, slow: true, sweep: true, hold: i === a.length - 1 ? 650 : 0 }))];
      if (!e.isConnected) return [];
      return e.matches('button, a, input, textarea') ? [{ el: e, tap: () => {}, hold: 900 }] : [{ point: () => mid(e, 0.08, 0.92), sweep: true, hold: 60 }, { point: () => mid(e, 0.92, 0.92), sweep: true, slow: true, hold: 500 }];
    };
    hand = ctx.ghost({ type: o ? 'drag' : 'open', steps, restore: () => {} });
    if (o) { hand.button.classList.add('u-how'); $(ctx.zones.main, '.w-head')?.append(hand.button); hand.button.hidden = false; }
  };
  const strip = h('div', { class: 'u-res', 'aria-live': 'polite', dataset: { on: 'false' } }); body.append(strip); body.tabIndex = -1;
  // a button that was just redrawn never leaves the keyboard nowhere
  body.addEventListener('click', () => setTimeout(() => { if (body.isConnected && (!document.activeElement || document.activeElement === document.body)) body.focus({ preventScroll: true }); }, 0));
  let first = true;
  const dim = () => $$(ctx.zones.main, '.u-live').forEach((e) => e.classList.remove('u-live'));
  const lead = (t, done) => { const p = $(ctx.zones.main, '.w-head-action'); if (!p) return; if (p.textContent !== t) { p.textContent = t; if (!first && !reducedMotion()) p.animate([{ opacity: 0, transform: 'translateX(-14px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'ease-out' }); } p.dataset.done = String(!!done); };
  return {
    now(text, ...els) {
      const o = els.find((e) => e?.drag); dim(); lead(text, false); const on = els.filter((e) => e !== o).flat().filter(Boolean); if (ctx.revisit) return; on.forEach((e) => e.classList.add('u-live'));
      if (o) show(on[0], o); else { if (hand && !first) { hand.cancel(); hand.button.remove(); hand = null; } if (first && on[0] && !reducedMotion() && !ctx.screen.ghost?.obvious) show(on[0]); }
      first = false; ctx.need(ctx.screen.need);
    },
    say(text, kind = '', next = null) {
      strip.dataset.on = String(!!text); strip.dataset.k = kind;
      // the kit's feedback: a grey card, its round icon, what it is in words. wrong: the right answer is on the screen; again: the learner chooses again
      const F = ctx.ui.feedback, v = !text ? '' : kind === 'right' ? F.correctPrefix : kind === 'wrong' ? F.revealed : kind === 'again' ? F.wrongPrefix : '';
      strip.replaceChildren(v ? h('span', { class: 'u-res-i' }, glyph(kind === 'right' ? 'g-ok-disc' : 'g-no-disc', { size: 28 })) : '', h('p', {}, v ? h('b', {}, `${v} `) : null, text || ''), next ? h('button', { type: 'button', class: 'u-btn u-on', dataset: { do: 'on' }, onclick: next[1] }, next[0]) : '');
      return $(strip, 'button');
    },
    end(text) { hand?.cancel(); hand?.button.remove(); hand = null; dim(); lead(text, true); first = false; finish(ctx); },
    strip,
  };
}
// one listener for a screen's own buttons: data-do names the action, data-v its value
const acts = (body, map) => body.addEventListener('click', (e) => { const b = e.target.closest('[data-do]'); if (!b || b.disabled || b.getAttribute('aria-disabled') === 'true' || !map[b.dataset.do]) return; map[b.dataset.do](b.dataset.v, b); });
const b = (act, v, inner, cls = '', o = {}) => `<button type="button" class="${cls}" data-do="${act}" data-v="${esc(v)}"${o.off ? ' aria-disabled="true"' : ''}${o.on == null ? '' : ` aria-pressed="${o.on}"`}${o.r ? ` data-result="${o.r}"` : ''}${o.label ? ` aria-label="${esc(o.label)}"` : ''}>${inner}</button>`;
const got = (ctx, k) => (ctx.store.get(k) || '').trim();
const keep = (ctx, key, trackingId, t) => { ctx.store.set(key, t); if (!ctx.revisit) ctx.answer({ trackingId, response: t.slice(0, 250) || '-', result: 'neutral' }); };
const ic = (name, size = 24, cls = '') => icon(name, { size, className: cls }).outerHTML; // the kit's own icons: they say what a thing is, never which answer is right
const big = (name) => `<i class="u-big" aria-hidden="true">${ic(name, 52)}</i>`;
const shot = (src, cls = '') => `<img class="u-shot ${cls}" src="${esc(src)}" alt="">`; // a photo of what this screen is about
const vals = (ctx, l) => l.keys.map((k) => got(ctx, k)).filter((v) => v && v !== l.drop).join(l.join || ', ');
// the words on a marked answer, as in the kit: the learner's own, and the right one
const tagOf = (S, a, v, right) => (a == null || a === '' || (v !== a && v !== right) ? '' : `<em class="u-tag" data-k="${v === right ? 'right' : 'yours'}">${esc(v === right ? S.rightTag : S.yoursTag)}</em>`);
const letter = (i) => String.fromCharCode(97 + i);
// own: coming back shows the learner's own answer (kept in the flags), not the right one as if it were theirs
const state = (ctx, init, end, own = false) => { const st = ctx.revisit ? { ...init, ...end, ...(own ? JSON.parse(JSON.stringify(ctx.flags.get('st') || {})) : {}), ...(own && 'i' in init ? { i: 0 } : {}) } : { ...init, ...(ctx.flags.get('st') || {}) }; return [st, () => { if (!ctx.revisit) ctx.flags.set('st', JSON.parse(JSON.stringify(st))); }]; };
const copyText = (t, btnEl, done) => { const ok = () => { const was = btnEl.textContent; btnEl.textContent = done; setTimeout(() => { if (btnEl.isConnected) btnEl.textContent = was; }, 1800); }; const old = () => { const a = h('textarea', { style: 'position:fixed;opacity:0' }); a.value = t; document.body.append(a); a.select(); try { document.execCommand('copy'); } catch { /* no clipboard */ } a.remove(); ok(); }; if (navigator.clipboard?.writeText) navigator.clipboard.writeText(t).then(ok, old); else old(); };

/* ---------------------------------------------------------------- O3 fourHonest --------------------------------------- */
export const fourHonest = base((s) => [s.lead, s.items.map((i) => i.ask), s.yes, s.no, s.sheet], (ctx) => {
  const S = ctx.screen, Q = S.items, body = el(`<div class="u u-four"><ol class="fo-l"></ol><aside class="u-sheet fo-s"><b>${esc(S.sheet)}</b><ul></ul></aside></div>`);
  stage(ctx, 'fourHonest', body); const G = guide(ctx, body);
  const paint = () => {
    const now = Q.findIndex((q) => !got(ctx, q.key));
    $(body, '.fo-l').innerHTML = Q.map((q, i) => { const v = got(ctx, q.key); return `<li data-now="${i === now}"><i class="u-ic">${ic(['database', 'x-square', 'rotate-ccw', 'route'][i], 26)}</i><span>${esc(q.ask)}</span><div role="group" aria-label="${esc(q.ask)}">${b('a', `${i}|yes`, esc(S.yes), 'fo-b', { on: v === 'yes' })}${b('a', `${i}|no`, esc(S.no), 'fo-b', { on: v === 'no' })}</div></li>`; }).join('');
    $(body, 'ul').innerHTML = Q.map((q) => { const v = got(ctx, q.key); return `<li data-v="${v}">${v === 'no' ? `<small>${esc(S.open)}</small>` : ''}<span>${v ? esc(v === 'no' ? q.line : q.known) : ''}</span></li>`; }).join('');
    if (now >= 0) { G.now(S.lead, $$(body, '.fo-l li')[now].querySelector('div')); return; }
    const n = Q.filter((q) => got(ctx, q.key) === 'no').length; G.say(n ? fmt(S.after, { n }) : S.afterAll); G.end(S.done);
  };
  acts(body, { a: (v) => { const [i, t] = v.split('|'); keep(ctx, Q[i].key, Q[i].trackingId, t); paint(); } });
  paint();
});

/* ---------------------------------------------------------------- A1 beSystem ---------------------------------------- */
export const beSystem = base((s) => [s.userTitle, s.steps, s.idle], (ctx) => {
  const S = ctx.screen, F = S.form;
  let k = ctx.revisit ? 7 : ctx.flags.get('k') || 1, done = false; // the step in hand, 7 = the end
  const body = el(`<div class="u u-sys"><ol class="sy-rail">${S.steps.map((t, i) => `<li><i>${i + 1}</i><span>${esc(t)}</span></li>`).join('')}</ol>
    <div class="sy-two"><div><p class="sy-cap">${esc(S.userTitle)}</p><div class="sy-app"></div></div><div><p class="sy-cap">${esc(S.jobTitle)}</p><div class="sy-job"></div></div></div><p class="w-sr-only sy-live" aria-live="polite"></p></div>`);
  stage(ctx, 'beSystem', body); const G = guide(ctx, body);
  const app = $(body, '.sy-app'), job = $(body, '.sy-job'), live = $(body, '.sy-live');
  const rail = () => $$(body, '.sy-rail li').forEach((li, i) => { const n = i + 1; li.dataset.s = n < k || (n === k && done) ? 'done' : n === k ? 'now' : ''; $(li, 'i').innerHTML = li.dataset.s === 'done' ? TICK : String(n); });
  const user = () => {
    if (k === 7) { app.innerHTML = win(S.list.title, `<p class="ap-ok">${TICK}${esc(S.list.msg)}</p>${table(S.list.cols, S.list.rows.map((r, i) => ({ k: i ? '' : 'new', c: r })))}`); return; }
    const good = k > 2 || (k === 2 && done), told = (k === 5 && done) || k === 6;
    app.innerHTML = win(F.title, `${field(F.customer, F.v.customer)}${field(F.amount, F.v.amount)}${field(F.due, good ? F.v.good : F.v.bad, good && k === 2 ? 'is-fixed' : '')}${told ? `<p class="ap-ok">${TICK}${esc(S.list.msg)}</p>` : `<button type="button" class="ap-btn" data-do="save"${k === 1 ? '' : ' disabled'}>${k === 1 ? '' : '<i class="sy-spin"></i>'}${esc(k === 1 ? F.save : F.saving)}</button>`}`);
  };
  const go = (n) => { k = n; done = false; ctx.flags.set('k', k); paint(); };
  const right = (text) => { done = true; user(); rail(); $$(job, '.sy-opt').forEach((x) => x.setAttribute('aria-disabled', 'true')); const on = G.say(text, '', [S.next, () => go(k + 1)]); G.now(S.onLead, on); };
  acts(body, {
    save: () => go(2), refresh: () => go(7),
    pick: (v, x) => { const o = S.jobs[k].options.find((y) => y.id === v); x.dataset.r = o.ok ? 'ok' : 'no'; if (o.ok) right(o.say); else G.say(o.say, 'again'); },
  });
  const jobs = {
    fields: (J) => { const v = { customer: [F.customer, F.v.customer], amount: [F.amount, F.v.amount], due: [F.due, F.v.bad] }; return el(`<div class="sy-opts">${J.options.map((o) => b('pick', o.id, `<small>${esc(v[o.id][0])}</small><b>${esc(v[o.id][1])}</b>`, 'sy-opt')).join('')}</div>`); },
    choice: (J) => el(`<div class="sy-opts" data-long="${J.options[0].label.length > 12}">${J.options.map((o) => b('pick', o.id, `<b>${esc(o.label)}</b>`, 'sy-opt')).join('')}</div>`),
    press: (J) => el(`<div class="sy-press">${b('refresh', '', esc(J.go), 'u-btn u-main')}</div>`),
    drag: (J) => {
      const card = h('button', { type: 'button', class: 'sy-ticket', 'aria-label': J.card }, h('span', {}, J.card));
      const tabs = J.tables.map((t) => el(`<div class="sy-table" data-id="${t.id}"><b>${esc(t.name)}</b>${table(t.cols, t.rows)}</div>`));
      const dd = dragDrop({ ui: ctx.ui, live, targets: J.tables.map((t, i) => ({ id: t.id, el: tabs[i], name: t.name })), nameOf: () => J.card, picked: ctx.ui.drag.pickedPlace, onDrop: (c, id) => {
        const t = J.tables.find((x) => x.id === id); if (done) return 'returned';
        if (!t.ok) { G.say(t.say, 'again'); return 'returned'; }
        $(tabs[J.tables.indexOf(t)], 'tbody').insertAdjacentHTML('beforeend', `<tr data-k="new">${t.row.map((x) => `<td>${esc(x)}</td>`).join('')}</tr>`);
        card.hidden = true; right(t.say); return 'placed';
      } });
      dd.add(card); return h('div', { class: 'sy-drag' }, card, h('div', { class: 'sy-tables' }, tabs));
    },
  };
  function paint() {
    rail(); user(); G.say('');
    job.dataset.kind = k === 1 ? 'pic' : ''; if (k === 1) { job.replaceChildren(el(`<div class="u-pic">${shot(S.art)}<p>${esc(S.idle)}</p></div>`)); G.now(S.lead, $(app, '.ap-btn')); return; }
    if (k === 7) { job.replaceChildren(el(`<div class="sy-end">${S.end.map((t) => `<b>${esc(t)}</b>`).join('')}</div>`)); G.say(S.endText); G.end(S.after); return; }
    const J = S.jobs[k]; job.dataset.kind = J.kind; job.replaceChildren(jobs[J.kind](J));
    if (J.kind === 'drag') { const t = $(job, '.sy-ticket'), w = $(job, '.sy-tables'); G.now(J.ask, t, { carry: t, drag: () => [mid(w, 0.3, 0.25)] }); return; }
    G.now(J.ask, J.kind === 'press' ? $(job, '.u-btn') : $(job, '.sy-opts'));
  }
  paint();
});

/* ---------------------------------------------------------------- A2 suspects ---------------------------------------- */
// also C4 flagRows: mark N, two Checks, the wrong marks come off, the right ones stay
function markN(ctx, { init, need, right, draw, G, feedback, answer, same = {} }) {
  const [st, save] = state(ctx, { m: [], n: 0, ok: false }, { m: right, n: 1, ok: true }, true);
  const fin = () => st.ok || st.n >= 2;
  const check = checkButton(ctx.ui, ctx.ui.buttons.check, () => {
    st.m = [...new Set(st.m.map((x) => (same[x] && !st.m.includes(same[x]) ? same[x] : x)))]; // either of two equal rows counts as the copy
    const hit = st.m.filter((x) => right.includes(x)); st.n += 1; st.ok = hit.length === right.length;
    if (fin()) { answer?.(st.m, st.ok); if (!st.ok) st.own = st.m.filter((x) => !right.includes(x)); }
    const n = hit.length, w = st.ok ? 'correct' : fin() ? 'shown' : 'retry'; st.m = fin() ? [...right] : hit; save(); if (w === 'retry') ctx.secondTry(); paint(w, n);
  }, feedback.why);
  const paint = (w = fin() ? (st.ok ? 'correct' : 'shown') : '', n = 0) => {
    draw(st, fin()); check.disabled = st.m.length !== need; check.hidden = fin();
    if (w) G.say(fmt(feedback[w], { n }), w === 'correct' ? 'right' : w === 'shown' ? 'wrong' : 'again'); else G.say('');
  };
  const toggle = (id) => { if (fin()) return; st.m = st.m.includes(id) ? st.m.filter((x) => x !== id) : st.m.length < need ? [...st.m, id] : [...st.m.slice(1), id]; save(); paint(); };
  if (!ctx.revisit && st.n === 1 && !st.ok) queueMicrotask(() => ctx.secondTry()); // (back in the middle of the second try)
  return { check, paint, toggle, fin, st };
}
export const suspects = base((s, { opt }) => [s.said, s.saw, opt(s.options.map((x) => x.name))], (ctx) => {
  const S = ctx.screen, body = el(`<div class="u u-sus"><div class="su-top"><blockquote>${shot(S.art)}<span>${esc(S.said)}</span></blockquote><div class="su-app">${win(S.list, `<p class="ap-ok">${TICK}${esc(S.msg)}</p><p class="su-none">${esc(S.empty)}</p>`)}</div></div><div class="su-row"></div></div>`);
  const G0 = {}; const M = markN(ctx, { need: 2, right: S.options.filter((x) => x.correct).map((x) => x.id), feedback: S.feedback, G: { say: (...a) => G0.g.say(...a) },
    answer: (m, ok) => ctx.answer({ trackingId: S.tracking[0].id, response: m.map((x) => letter(S.options.findIndex((y) => y.id === x))).sort().join(','), result: ok ? 'correct' : 'wrong' }),
    draw: (st, fin) => {
      $(body, '.su-row').innerHTML = S.options.map((x, i) => b('m', x.id, `<i>${i + 1}</i>${ic(['person', 'shield-check', 'route', 'database', 'speech', 'forms'][i], 30)}<b>${esc(x.name)}</b>${fin && x.correct ? `<span>${esc(x.why)}</span>` : st.own?.includes(x.id) ? `<span>${esc(x.no || S.yours)}</span>` : ''}`, 'su-b', { on: st.m.includes(x.id), off: fin, r: fin && x.correct ? 'sus' : st.own?.includes(x.id) ? 'wrong' : '' })).join('');
      if (fin) G0.g.end(S.done); else G0.g.now(st.m.length === 2 ? S.checkLead : S.lead, st.m.length === 2 ? null : $(body, '.su-row'));
    } });
  stage(ctx, 'suspects', body, { dock: M.check }); G0.g = guide(ctx, body); acts(body, { m: M.toggle }); M.paint();
});

/* ---------------------------------------------------------------- A3 twoWeeks ---------------------------------------- */
export const twoWeeks = base((s) => [s.faults.map((f) => f.name), s.days], (ctx) => {
  const S = ctx.screen, [st, save] = state(ctx, { g: [null, null], run: false }, { g: [0, 8], run: true });
  const body = el('<div class="u u-weeks"><div class="wk-f"></div><div class="wk-c"></div></div>');
  stage(ctx, 'twoWeeks', body); const G = guide(ctx, body);
  const paint = (fresh = false) => {
    const now = st.g.findIndex((x) => x == null); body.dataset.run = String(st.run); body.dataset.fresh = String(fresh);
    $(body, '.wk-f').innerHTML = S.faults.map((f, i) => `<div data-f="${i}" data-now="${i === now}"><i>${i + 1}</i>${ic(['forms', 'speech'][i], 34)}<b>${esc(f.name)}</b><p>${esc(st.run ? f.real : '')}</p></div>`).join('');
    $(body, '.wk-c').innerHTML = [0, 1].map((w) => `<b class="wk-w">${esc(S.weeks[w])}</b>${S.days.map((d, i) => { const k = w * 5 + i; return b('d', k, `<span>${esc(d)}</span><em>${S.faults.map((f, n) => `${st.g[n] === k ? `<i class="wk-p" data-f="${n}">${n + 1}</i>` : ''}`).join('')}</em>${st.run ? S.faults.map((f, n) => (f.at === k ? `<strong data-f="${n}">${esc(f.mark)}</strong>` : '')).join('') : ''}`, 'wk-d', { off: st.run || now < 0, label: [`${S.weeks[w]}, ${d}`, ...S.faults.map((f, n) => (st.g[n] === k ? n + 1 : '')), ...S.faults.map((f) => (st.run && f.at === k ? f.mark : ''))].filter(Boolean).join(' ') }); }).join('')}`).join('');
    $$(body, '.wk-d').forEach((x, i) => x.style.setProperty('--n', i));
    if (st.run) { G.say(S.keyLine); G.end(S.done); return; }
    if (now >= 0) { G.say(''); G.now(S.faults[now].lead, $(body, '.wk-c')); return; }
    G.now(S.runLead, G.say(S.ready, '', [S.run, () => { st.run = true; save(); paint(true); }]));
  };
  acts(body, { d: (v) => { const n = st.g.findIndex((x) => x == null); st.g[n] = +v; save(); paint(); } });
  paint();
});

/* ---------------------------------------------------------------- A5 layerPick (scored, one try each) ---------------- */
export const layerPick = base((s, { opt }) => [s.reports[0].text, opt(s.options.map((o) => [o.label, o.sub]))], (ctx) => {
  const S = ctx.screen, R = S.reports, O = S.options, [st, save] = state(ctx, { i: 0, a: [] }, { i: R.length - 1, a: R.map((r) => r.correct) }, true);
  const body = el('<div class="u u-layer"><div class="la-r"></div><div class="la-b"></div></div>');
  stage(ctx, 'layerPick', body); const G = guide(ctx, body);
  const paint = () => {
    const r = R[st.i], a = st.a[st.i];
    $(body, '.la-r').innerHTML = `<small>${esc(fmt(S.count, { n: st.i + 1, total: R.length }))}</small><p>${esc(r.text)}</p>`;
    $(body, '.la-b').innerHTML = O.map((o) => b('p', o.id, `${ic({ ui: 'forms', logic: 'route', data: 'database', files: 'folder', host: 'cloud' }[o.id] || (o.all ? 'users' : 'route'), 30)}<b>${esc(o.label)}</b><span>${esc(o.sub)}</span>${tagOf(S, a, o.id, r.correct)}`, `la-o${o.all ? ' la-all' : ''}`, { off: !!a, r: !a ? '' : o.id === r.correct ? 'correct' : o.id === a ? 'wrong' : 'off' })).join('');
    if (!a) { G.say(''); G.now(S.lead, $(body, '.la-b')); return; }
    const last = st.i === R.length - 1, on = G.say(a === r.correct ? r.why : `${fmt(S.chose, { m: O.find((o) => o.id === a).label })} ${r.why}`, a === r.correct ? 'right' : 'wrong', last ? null : [S.next, () => { st.i += 1; save(); paint(); }]);
    if (last) G.end(S.done); else G.now(S.onLead, on);
  };
  acts(body, { p: (v) => { const r = R[st.i]; st.a[st.i] = v; save(); ctx.answer({ trackingId: r.trackingId, response: letter(O.findIndex((o) => o.id === v)), result: v === r.correct ? 'correct' : 'wrong' }); paint(); } });
  paint(); if (ctx.revisit) finish(ctx);
});

/* ---------------------------------------------------------------- B1 cardsToTable ------------------------------------ */
export const cardsToTable = base((s) => [s.cards.map((c) => c.join(' ')), s.drop], (ctx) => {
  const S = ctx.screen, n = S.cards.length, [st, save] = state(ctx, { p: [], w: [], at: '' }, { p: S.cards.map((_, i) => i), w: S.terms.map((w) => w.id), at: '' });
  const body = el('<div class="u u-cards"><div class="ca-l"></div><section class="ca-d"></section><p class="w-sr-only ca-live" aria-live="polite"></p></div>');
  stage(ctx, 'cardsToTable', body); const G = guide(ctx, body), box = $(body, '.ca-d');
  const place = (i) => { if (!st.p.includes(i)) { st.p.push(i); save(); } };
  const paint = (fresh = false) => {
    const full = st.p.length === n; body.dataset.full = String(full); body.dataset.at = st.at; body.dataset.fresh = String(fresh);
    box.innerHTML = st.p.length ? `<b class="ca-e">${esc(S.entity)}</b>${table(S.cols, st.p.map((i) => S.cards[i]))}` : `<div class="u-pic">${shot(S.art)}<p>${esc(S.drop)}</p></div>`; box.dataset.pic = String(!st.p.length);
    if (!full) {
      const dd = dragDrop({ ui: ctx.ui, live: $(body, '.ca-live'), targets: [{ id: 'd', el: box, name: S.entity }], nameOf: (c) => c.dataset.n, picked: ctx.ui.drag.pickedPlace, onDrop: (c) => { place(+c.dataset.i); setTimeout(() => paint(true), 0); return 'placed'; } });
      $(body, '.ca-l').replaceChildren(...S.cards.map((c, i) => { if (st.p.includes(i)) return h('div', { class: 'ca-gone' }); const x = el(`<button type="button" class="ca-c" data-i="${i}" data-n="${esc(c[0])}"><b>${esc(c[0])}</b>${c.slice(1).map((t, j) => `<span><small>${esc(S.cols[j + 1])}</small>${esc(t)}</span>`).join('')}</button>`); dd.add(x); return x; }));
      G.say(st.p.length ? S.landed[st.p.length - 1] : ''); { const c = $(body, '.ca-c'); G.now(S.leads[st.p.length], c, st.p.length ? null : { carry: c, drag: () => [mid(box)] }); } return;
    }
    $(body, '.ca-l').innerHTML = S.terms.map((w) => b('w', w.id, `<b>${esc(w.name)}</b><span>${esc(w.text)}</span>`, 'ca-w', { on: st.at === w.id })).join('');
    const next = S.terms.find((w) => !st.w.includes(w.id)), at = S.terms.find((w) => w.id === st.at);
    G.say(at ? at.say : S.landed[n - 1]);
    if (next) G.now(fmt(S.wordLead, { w: next.name }), $(body, `[data-v="${next.id}"]`)); else G.end(S.done);
  };
  acts(body, { w: (v) => { st.at = v; if (!st.w.includes(v)) st.w.push(v); save(); paint(); } });
  paint();
});

/* ---------------------------------------------------------------- B2 typeColumns (scored when the Checks are done) --------- */
export const typeColumns = base((s) => [s.cards.map((c) => c.name), s.types.map((t) => t.label), s.rows], (ctx) => {
  const S = ctx.screen, C = S.cards, T = Object.fromEntries(S.types.map((t) => [t.id, t.label]));
  const [st, save] = state(ctx, { a: C.map(() => null), n: 0, ok: false }, { a: C.map((c) => c.column), n: 1, ok: true }, true);
  const body = el('<div class="u u-types"><section class="ap ty-t"></section><div class="ty-c"></div></div>');
  const check = checkButton(ctx.ui, ctx.ui.buttons.check, () => {
    const hit = C.filter((c, i) => st.a[i] === c.column).length; st.n += 1; st.ok = hit === C.length;
    if (st.ok || st.n >= 2) ctx.answer({ trackingId: S.tracking[0].id, response: C.map((c, i) => `${c.id}.${st.a[i]}`).join(','), result: st.ok ? 'correct' : 'wrong' });
    const w = st.ok ? 'correct' : st.n >= 2 ? 'shown' : 'retry'; if (w === 'shown') st.own = C.map((c, i) => st.a[i] !== c.column); st.a = st.a.map((x, i) => (w !== 'retry' || x === C[i].column ? C[i].column : null)); save(); if (w === 'retry') ctx.secondTry(); paint(w, hit);
  }, S.feedback.why);
  stage(ctx, 'typeColumns', body, { dock: check }); const G = guide(ctx, body);
  if (!ctx.revisit && st.n === 1 && !st.ok) queueMicrotask(() => ctx.secondTry()); // (back in the middle of the second try)
  function paint(w = '', hit = 0) {
    const fin = st.ok || st.n >= 2, now = st.a.findIndex((x) => x == null); body.dataset.live = String(fin); body.style.setProperty('--at', String(now));
    const rows = fin ? S.liveRows : S.rows;
    $(body, '.ty-t').innerHTML = `<table class="ap-t"><thead><tr>${C.map((c, i) => `<th scope="col" data-now="${i === now}"><b>${esc(c.name)}</b>${st.a[i] ? (fin ? `<span class="ty-s"${st.own?.[i] ? ' data-own="true"' : ''}>${esc(T[st.a[i]])}</span>` : b('x', i, esc(T[st.a[i]]), 'ty-s', { label: `${c.name}: ${T[st.a[i]]}` })) : `<span class="ty-s is-e">${esc(S.asText)}</span>`}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => `<td data-now="${i === now}">${fin ? liveCell(c, i) : esc(c)}</td>`).join('')}</tr>`).join('')}${fin ? `<tr class="ty-sum">${S.sums.map((x) => `<td>${esc(x)}</td>`).join('')}</tr>` : ''}</tbody></table>`;
    $(body, '.ty-c').innerHTML = fin ? '' : S.types.map((t) => b('t', t.id, esc(t.label), 'ty-b', { off: now < 0 || st.a.includes(t.id) })).join('');
    check.hidden = fin; check.disabled = now >= 0;
    if (fin) { G.say(S.feedback[w || (st.ok ? 'correct' : 'shown')], st.ok ? 'right' : 'wrong'); G.end(S.done); return; }
    G.say(w === 'retry' ? fmt(S.feedback.retry, { n: hit }) : '', w === 'retry' ? 'again' : '');
    if (now >= 0) G.now(fmt(S.lead, { c: C[now].name }), $(body, '.ty-c')); else G.now(st.n ? S.lastTry : S.checkLead);
  }
  const liveCell = (c, i) => (i === 0 || i === 4 ? `<span class="ty-a">${i ? '' : LINK}${esc(c)}</span>` : i === 3 ? `<span class="ty-k" data-on="${c === 'yes'}">${c === 'yes' ? TICK : ''}</span><span class="w-sr-only">${esc(c)}</span>` : i === 2 && c.includes('|') ? `${esc(c.split('|')[0])}<em>${esc(c.split('|')[1])}</em>` : esc(c));
  acts(body, { t: (v) => { const i = st.a.findIndex((x) => x == null); if (i < 0) return; st.a[i] = v; save(); paint(); }, x: (v) => { st.a[+v] = null; save(); paint(); } });
  paint();
});

/* ---------------------------------------------------------------- B3 tieThreads -------------------------------------- */
export const tieThreads = base((s) => [s.pairs[0].left, s.pairs[0].right.map((r) => [r.name, r.note])], (ctx) => {
  const S = ctx.screen, P = S.pairs, [st, save] = state(ctx, { i: 0, t: [] }, { i: P.length - 1, t: P[P.length - 1].right.flatMap((r, i) => r.to.map((x) => `${i}.${x}`)) });
  const body = el('<div class="u u-ties"><div class="ti-b"><svg class="ti-l" viewBox="0 0 760 300" aria-hidden="true"></svg><svg class="ti-l ti-r" viewBox="0 0 760 300" aria-hidden="true"><path/><circle r="13"/></svg><p class="ti-h"></p><p class="ti-h ti-h2"></p><div class="ti-x"></div><div class="ti-y"></div></div><ol class="ti-s"></ol><p class="w-sr-only ti-live" aria-live="polite"></p></div>');
  stage(ctx, 'tieThreads', body); const G = guide(ctx, body);
  const at = (n, k) => ((k + 0.5) * 300) / n;
  const paint = (fresh = '') => {
    const p = P[st.i], need = p.right.flatMap((r, i) => r.to.map((x) => `${i}.${x}`)), full = need.every((x) => st.t.includes(x));
    const L = p.left.map((t, i) => el(`<div class="ti-n" data-x="${i}"><span>${ic(['person', 'map-pin', 'person'][st.i], 34)}${esc(t)}</span><i class="ti-o" data-on="${st.t.some((k) => k.endsWith(`.${i}`))}"></i></div>`));
    const dd = dragDrop({ ui: ctx.ui, live: $(body, '.ti-live'), targets: L.map((e, i) => ({ id: String(i), el: e, name: p.left[i] })), nameOf: (c) => c.dataset.n, picked: ctx.ui.drag.pickedPlace, onDrop: (c, id) => {
      const k = `${c.dataset.i}.${id}`; if (st.t.includes(k)) return 'returned';
      if (!need.includes(k)) { G.say(fmt(S.no, { a: c.dataset.n, b: p.left[+id] }), 'again'); return 'returned'; }
      st.t.push(k); save(); setTimeout(() => paint(k), 0); return 'returned';
    } });
    const done = (r, i) => r.to.every((x) => st.t.includes(`${i}.${x}`));
    const Y = p.right.map((r, i) => { const x = h('button', { type: 'button', class: 'ti-n ti-d', dataset: { i: String(i), n: r.name, done: String(done(r, i)) }, 'aria-disabled': String(done(r, i)) }, el(ic(['key', 'document', 'workbook'][st.i], 30)), h('b', {}, r.name), h('small', {}, r.note), h('i', { class: 'ti-k' })); dd.add(x); return x; });
    $$(body, '.ti-h').forEach((e, i) => { e.innerHTML = `${ic('database', 22)}${esc(p.tables[i])}`; });
    $(body, '.ti-x').replaceChildren(...L); $(body, '.ti-y').replaceChildren(...Y);
    $(body, '.ti-l').innerHTML = st.t.map((k) => { const [i, x] = k.split('.').map(Number), a = at(p.left.length, x), c = at(p.right.length, i); return `<path pathLength="1" class="${k === fresh ? 'is-new' : ''}" d="M250 ${a}C380 ${a} 380 ${c} 510 ${c}"/>`; }).join('');
    $(body, '.ti-s').innerHTML = P.map((q, i) => `<li data-on="${i < st.i || (i === st.i && full)}">${i < st.i || (i === st.i && full) ? `<svg viewBox="0 0 120 64" aria-hidden="true">${q.icon.map(([a, c]) => `<path d="M16 ${a}L104 ${c}"/>`).join('')}${[...new Set(q.icon.map((z) => z[0]))].map((y) => `<circle cx="14" cy="${y}" r="7"/>`).join('')}${[...new Set(q.icon.map((z) => z[1]))].map((y) => `<circle cx="106" cy="${y}" r="7"/>`).join('')}</svg><b>${esc(q.shape)}</b>` : `<i>${i + 1}</i>`}</li>`).join('');
    if (!full) { if (!fresh && !st.t.length) G.say(''); else if (fresh) G.say(''); { const c = $(body, '.ti-d[data-done="false"]'), k = $(c, '.ti-k'), brd = $(body, '.ti-b'); G.now(p.lead, c, st.i || st.t.length ? null : { carry: k, drag: () => [mid(brd, 292 / 870, 0.5)] }); } return; }
    const last = st.i === P.length - 1, on = G.say(p.say, '', last ? null : [S.next, () => { st.i += 1; st.t = []; save(); paint(); }]);
    if (last) G.end(S.done); else G.now(S.onLead, on);
  };
  // the line itself: it hangs from the card with a loose end, and follows the pointer (or the hand) until it is connected
  const board = $(body, '.ti-b'), wire = $(body, '.ti-r path'), tip = $(body, '.ti-r circle'); let ptr = null;
  body.addEventListener('pointermove', (e) => { ptr = { x: e.clientX, y: e.clientY }; });
  const draw = () => {
    if (!body.isConnected && body.dataset.up) return; if (body.isConnected) body.dataset.up = '1';
    const c = $(body, '.ti-d.w-dragging') || $(body, '.ti-d[aria-pressed="true"]'), moved = $$(body, '.ti-k').find((x) => getComputedStyle(x).transform !== 'none');
    const from = c || moved?.closest('.ti-d'), to = c ? ptr : moved ? mid(moved) : null;
    if (from && to) { const r = board.getBoundingClientRect(), z = r.width / 870, y = at(P[st.i].right.length, +from.dataset.i), X = Math.min(500, (to.x - r.left) / z), Y = (to.y - r.top) / z - 32, m = (510 + X) / 2; wire.setAttribute('d', `M510 ${y}C${m} ${y} ${m} ${Y} ${X} ${Y}`); tip.setAttribute('cx', X); tip.setAttribute('cy', Y); from.dataset.wire = 'true'; } else if (wire.hasAttribute('d')) { wire.removeAttribute('d'); $$(body, '[data-wire]').forEach((x) => delete x.dataset.wire); }
    requestAnimationFrame(draw);
  };
  paint(); requestAnimationFrame(draw);
});

/* ---------------------------------------------------------------- B4 renameTwo --------------------------------------- */
export const renameTwo = base((s) => [s.label, s.old, s.save, s.systems.map((x) => x.name), s.cols], (ctx) => {
  const S = ctx.screen; let p = ctx.revisit ? 2 : ctx.flags.get('p') || 0; // 0 start, 1 renamed, 2 searched
  const body = el('<div class="u u-ren"><div class="rn-top"></div><div class="rn-two"></div></div>');
  stage(ctx, 'renameTwo', body); const G = guide(ctx, body);
  const go = (n) => { p = n; ctx.flags.set('p', p); paint(true); };
  acts(body, { save: () => go(1) });
  function paint(fresh = false) {
    body.dataset.s = ['start', 'saved', 'found'][p]; body.dataset.fresh = String(fresh);
    $(body, '.rn-top').innerHTML = `<span>${esc(S.label)}</span><b data-new="${p > 0}">${esc(p ? S.name : S.old)}</b>${p ? '' : b('save', '', esc(S.save), 'u-btn u-main')}`;
    $(body, '.rn-two').innerHTML = S.systems.map((x) => {
      const link = x.id === 'link', shown = link && p ? S.name : S.old;
      const rows = S.rows.map(([n, a]) => ({ k: p ? (link ? 'new' : 'old') : '', c: [n, { html: p && link ? `<span class="rn-link">${LINK}${esc(shown)}</span>` : esc(shown) }, a] }));
      return `<section class="ap rn-sys" data-id="${x.id}"><header class="ap-bar"><i></i><i></i><i></i><b>${esc(x.name)}</b></header><div class="ap-in">${p > 1 ? `<p class="rn-found" data-ok="${link}">${esc(S.found[x.id])}</p>` : ''}${p > 1 && !link ? `<p class="rn-none">${esc(S.none)}</p>` : table(S.cols, rows)}</div>${p > 1 ? `<footer>${esc(x.after)}</footer>` : ''}</section>`;
    }).join('');
    if (p === 0) { G.say(''); G.now(S.lead, $(body, '[data-do="save"]')); } else if (p === 1) G.now(S.savedLead, G.say(S.saved, '', [S.find, () => go(2)])); else { G.say(S.keyLine); G.end(S.foundLead); }
  }
  paint();
});

/* ---------------------------------------------------------------- B5 crudLife ---------------------------------------- */
export const crudLife = base((s) => [s.ops.map((o) => o.name), s.rows, s.under], (ctx) => {
  const S = ctx.screen; let k = ctx.revisit ? 4 : ctx.flags.get('k') || 0;
  const body = el('<div class="u u-crud"><ol class="cr-o"></ol><div class="cr-a"></div><div class="cr-d"></div></div>');
  stage(ctx, 'crudLife', body); const G = guide(ctx, body);
  acts(body, { op: () => { k += 1; ctx.flags.set('k', k); paint(true); } });
  function paint(fresh = false) {
    body.dataset.fresh = String(fresh); const o = S.ops[k];
    $(body, '.cr-o').innerHTML = S.ops.map((x, i) => `<li data-s="${i < k ? 'done' : i === k ? 'now' : ''}"><b>${esc(x.name)}</b><span>${esc(x.word)}</span></li>`).join('');
    const mine = k === 0 ? null : k < 4 ? { k: 'new', c: [S.mine[0], S.mine[1], k >= 3 ? { html: `<mark>${esc(S.done)}</mark>` } : S.mine[2]] } : null;
    $(body, '.cr-a').innerHTML = win(S.app, `<p>${esc(o ? o.scene : S.gone)}</p>${o ? b('op', '', esc(o.btn), 'ap-btn') : ''}`);
    $(body, '.cr-d').innerHTML = `<p>${esc(S.under)}</p>${table(S.cols, [...S.rows.map((r) => ({ k: '', c: r })), ...(mine ? [mine] : [])], k === 2 ? 'is-found' : '')}`;
    G.say(k ? S.ops[k - 1].say : ''); if (k === 4) G.end(S.last); else G.now(o.lead, $(body, '.ap-btn'));
  }
  paint();
});

/* ---------------------------------------------------------------- one question at a time, answered into a page (B6, D4) */
function askInto(ctx, { name, cls, page }) {
  const S = ctx.screen, Q = S.items, get = (q) => got(ctx, q.key), one = S.single, lone = () => !!one && got(ctx, one.key) === one.value, open = (q) => !get(q) && !(q.unless && lone()), asked = () => Q.filter((q) => !(q.unless && lone())); let now = Q.findIndex(open);
  // "only one thing": the questions about a connection are not asked, and the sheet says so
  const tie = (q) => { if (!one || q.key !== one.key) return; if (lone()) { ctx.store.set(one.sets, one.to); ctx.store.set(one.clears, ''); } else if (got(ctx, one.sets) === one.to) ctx.store.set(one.sets, ''); };
  const body = el(`<div class="u u-own ${cls}"><section class="ow-ask"></section><aside class="u-sheet ow-sheet"></aside></div>`);
  stage(ctx, name, body); const G = guide(ctx, body), card = $(body, '.ow-ask'), side = $(body, '.ow-sheet'); G.strip.remove();
  acts(body, { line: (v) => { if (Q[+v].unless && lone()) return; now = +v; paint(-1, true); } });
  function paint(fresh = -1, focus = false) {
    side.innerHTML = page({ get, now, fresh, Q });
    if (now < 0) { card.dataset.end = 'true'; const ph = S.photo?.src || S.photo; card.replaceChildren(ph ? h('img', { src: ph, alt: '' }) : '', h('p', { class: 'u-key' }, S.all)); G.end(S.done); return; }
    delete card.dataset.end; const q = Q[now], multi = !!q.fields; let val = get(q);
    const ta = h('textarea', { rows: '2', maxlength: '90', placeholder: S.placeholder, 'aria-label': q.ask }); ta.value = multi ? '' : val;
    const picked = () => (multi ? val.split('; ').filter(Boolean) : []);
    const add = btn(S.add, 'add', () => { const t = multi ? val : ta.value.trim(); if (t.length < 2) return; keep(ctx, q.key, q.trackingId, t); tie(q); const was = now; now = Q.findIndex(open); paint(was, now >= 0); }, true);
    const quick = h('div', { class: 'ow-quick', role: 'group', 'aria-label': q.ask }, (q.fields || q.quick).map((t) => h('button', { type: 'button', class: 'ow-q', dataset: { q: t }, onclick: () => { if (multi) { const p = picked(); val = (p.includes(t) ? p.filter((x) => x !== t) : [...p, t]).join('; '); } else ta.value = t; sync(); } }, multi ? [h('b', {}, t.split(': ')[0]), h('small', {}, t.split(': ')[1])] : t)));
    const eg = h('button', { type: 'button', class: 'u-link', dataset: { action: 'example' }, onclick: () => { if (multi) val = q.example; else ta.value = q.example; sync(); } }, S.example);
    const own = multi ? h('div', { class: 'ow-add' }, h('input', { type: 'text', maxlength: '24', placeholder: S.fieldPh, 'aria-label': S.fieldPh }), h('select', { 'aria-label': S.typePh }, S.types.map((t) => h('option', {}, t))), btn(S.addField, 'addField', () => { const i = $(card, '.ow-add input'), t = i.value.trim().replace(/[;:]/g, ''); if (t.length < 2) return; val = [...picked(), `${t}: ${$(card, 'select').value}`].join('; '); i.value = ''; sync(); })) : ta;
    card.replaceChildren(h('small', {}, fmt(S.count, { n: asked().indexOf(q) + 1, total: asked().length })), h('b', { class: 'ow-h' }, q.ask), q.how ? h('p', { class: 'ow-how' }, q.how) : '', quick, h('p', { class: 'ow-or' }, multi ? S.orField : S.or), own, multi ? h('p', { class: 'ow-sum' }) : '', h('div', { class: 'ow-act' }, add, eg));
    const sync = () => {
      const ok = multi ? picked().length >= 3 : ta.value.trim().length > 1; add.disabled = !ok;
      $$(card, '.ow-q').forEach((x) => x.setAttribute('aria-pressed', String(multi ? picked().includes(x.dataset.q) : x.dataset.q === ta.value)));
      if (multi) $(card, '.ow-sum').textContent = picked().filter((x) => !q.fields.includes(x)).join(', ');
      G.now(ok ? S.addLead : q.lead || S.lead, ok ? add : quick);
    };
    ta.addEventListener('input', sync); sync(); if (focus) body.focus({ preventScroll: true });
    if (ctx.revisit) finish(ctx);
  }
  paint();
}
export const lookOwn = base((s) => [s.items[0].ask, s.items[0].how, s.items[0].quick, s.add, s.example, s.sheet, s.items.map((i) => i.short)], (ctx) => askInto(ctx, { name: 'lookOwn', cls: 'is-look', page: ({ get, now, fresh, Q }) => `<b>${esc(ctx.screen.sheet)}</b><ol>${Q.map((q, i) => `<li data-on="${!!get(q)}" data-now="${i === now}" data-fresh="${i === fresh}">${b('line', i, `<small>${esc(q.short)}</small><span>${esc(get(q))}</span>`)}</li>`).join('')}</ol>` }));

/* ---------------------------------------------------------------- B6 drawSystem -------------------------------------- */
export const drawSystem = base((s) => [s.items[0].ask, s.items[0].quick, s.add, s.example, s.sheet], (ctx) => {
  const S = ctx.screen;
  askInto(ctx, { name: 'drawSystem', cls: 'is-draw', page: ({ get, now, fresh, Q }) => {
    const v = Q.map(get), at = (i) => (now === i ? 'now' : fresh === i ? 'fresh' : ''), cap = (i, t) => `<button type="button" class="dr-t" data-do="line" data-v="${i}" data-at="${at(i)}">${esc(v[i] || t)}</button>`;
    const kind = /^yes/i.test(v[4]) ? 'link' : v[4] ? 'text' : '', two = v[2] && v[2] !== S.single.value;
    return `<b>${esc(S.sheet)}</b><div class="dr-b" data-at="${at(1)}">${cap(0, S.ph[0])}<ul>${v[1] ? v[1].split('; ').slice(0, 6).map((f) => `<li><span>${esc(f.split(': ')[0])}</span><em>${esc(f.split(': ')[1] || '')}</em></li>`).join('') : `<li class="is-e">${esc(S.ph[1])}</li>`}</ul></div>
      <div class="dr-l" data-one="${!!v[2] && !two}" data-k="${kind}" data-at="${at(3) || at(4)}"><i></i><span>${esc(v[3] || S.ph[2])}</span>${v[4] ? `<small>${esc(v[4])}</small>` : ''}</div>
      <div class="dr-b dr-2" data-off="${!!v[2] && !two}">${cap(2, S.ph[3])}</div>${v[5] ? `<p class="dr-n"><small>${esc(S.added)}</small>${esc(v[5])}</p>` : ''}`;
  } });
});

/* ---------------------------------------------------------------- C1 wakeRule ---------------------------------------- */
export const wakeRule = base((s) => [s.apps[0].title, s.apps[0].label, s.apps[0].out[0], s.sleeping], (ctx) => {
  const S = ctx.screen, A = S.apps, [st, save] = state(ctx, { i: 0, v: 0 }, { i: A.length - 1, v: A[A.length - 1].values.length - 1 });
  const body = el('<div class="u u-wake"><div class="wa-a"></div><div class="wa-r"></div></div>');
  stage(ctx, 'wakeRule', body); const G = guide(ctx, body);
  const paint = (fresh = false) => {
    const x = A[st.i], on = st.v === x.values.length - 1; body.dataset.on = String(on); body.dataset.fresh = String(fresh);
    $(body, '.wa-a').innerHTML = win(x.title, `<div class="wa-v"><span>${esc(x.label)}</span><b>${esc(x.values[st.v])}</b></div><div class="wa-o" data-on="${on}"><span>${on ? ic('lightning', 26) : ''}${esc(x.out[0])}</span><b>${esc(x.out[on ? 2 : 1])}</b></div>${b('up', '', esc(x.plus), 'ap-btn', { off: on })}`);
    $(body, '.wa-r').innerHTML = `<small>${esc(fmt(S.count, { n: st.i + 1, total: A.length }))}</small>${on ? `<p><em>${esc(S.if)}</em> ${esc(x.rule[0])},<br><em>${esc(S.then)}</em> ${esc(x.rule[1])}.</p><span>${esc(x.who)}</span>` : `${big('search')}<p class="is-e">${esc(S.sleeping)}</p>`}`;
    if (!on) { G.say(''); G.now(fmt(S.lead, { b: x.plus }), $(body, '.ap-btn')); return; }
    const last = st.i === A.length - 1, go = G.say(last ? S.keyLine : x.say, '', last ? null : [S.next, () => { st.i += 1; st.v = 0; save(); paint(); }]);
    if (last) G.end(S.done); else G.now(S.onLead, go);
  };
  acts(body, { up: () => { st.v += 1; save(); paint(true); const x = $(body, '.ap-btn'); if (x.getAttribute('aria-disabled') !== 'true') x.focus({ preventScroll: true }); } });
  paint();
});

/* ---------------------------------------------------------------- C2 gateWalk ---------------------------------------- */
// The board is 1152 x 340: three zones, 352 wide, 48 apart. The rule is a bar: at the form's end, or across the server.
// One move at every step: drag the glowing thing, or press it (the press makes the same move).
const HOME = [26, 106], ROAD = 270, TW = 150, TH = 58, BH = 340;
export const gateWalk = base((s) => [s.zones.map((z) => [z.name, z.sub]), s.plate, s.disc, s.rows, s.drop], (ctx) => {
  const S = ctx.screen; let p = ctx.revisit ? 4 : ctx.flags.get('p') || 0, busy = false; // 0 start, 1 the form stopped it, 2 it went around, 3 the rule moved, 4 refused
  const body = el(`<div class="u u-gate"><div class="gt-board">${S.zones.map((z, i) => `<section class="gt-z" data-z="${i}"><b>${ic(['forms', 'cloud', 'database'][i], 28)}${esc(z.name)}</b><small></small></section>`).join('')}
    <div class="gt-form"><i></i><i></i><i></i></div><i class="gt-was"></i><b class="gt-stay">${esc(S.plate)}</b>${shot(S.art, 'gt-rack')}<span class="gt-side">${esc(S.side)}</span>
    <svg class="gt-road" viewBox="0 0 1152 340" aria-hidden="true"><path class="is-out" d="M60 299H396"/><path d="M412 299H800"/><path d="m786 286 16 13-16 13"/></svg>
    <ul class="gt-rows"></ul><p class="gt-drop">${esc(S.drop)}</p><p class="gt-slot">${esc(S.slot)}</p><div class="gt-bar"></div><button type="button" class="gt-plate">${esc(S.plate)}</button></div></div>`);
  stage(ctx, 'gateWalk', body); const G = guide(ctx, body);
  const board = $(body, '.gt-board'), plate = $(body, '.gt-plate'), card = h('button', { type: 'button', class: 'gt-card' }); board.append(card);
  let pos = [...HOME];
  const put = (at) => { pos = at; card.style.left = `${at[0]}px`; card.style.top = `${at[1]}px`; };
  const run = (pts, then) => { // the order moves along points at a calm, even pace
    busy = true; card.classList.remove('u-live'); const all = [pos, ...pts], len = all.slice(1).map((q, i) => Math.hypot(q[0] - all[i][0], q[1] - all[i][1])), sum = len.reduce((a, c) => a + c, 0) || 1; put(pts[pts.length - 1]);
    const end = () => { busy = false; then?.(); }; if (reducedMotion()) { end(); return; }
    let acc = 0; card.animate(all.map((q, i) => { if (i) acc += len[i - 1]; return { left: `${q[0]}px`, top: `${q[1]}px`, offset: Math.min(1, acc / sum) }; }), { duration: Math.max(260, sum * 1.7), easing: 'ease-in-out' }).finished.then(end, () => {});
  };
  const onServer = () => p >= 3, bar = () => (onServer() ? { x: 408, y0: 0, y1: BH } : { x: 330, y0: 60, y1: 226 }), stopX = () => bar().x - TW - 2;
  const set = (n) => { p = n; ctx.flags.set('p', p); };
  const hit = () => { const was = p; if (onServer()) set(4); else if (p === 0) set(1); board.dataset.hit = 'true'; setTimeout(() => { delete board.dataset.hit; }, 500); const back = () => paint(); if (was < 3) run([HOME], back); else run([[190, ROAD]], back); paint(); if (busy) card.classList.remove('u-live'); }; // no glow while the order is still moving
  const inside = () => { set(2); paint(); };
  const send = () => { if (busy || p === 2 || p === 4) return; if (p === 0) run([[stopX(), HOME[1]]], hit); else if (p === 1) run([[HOME[0], ROAD], [800, ROAD], [816, 200]], inside); else run([[HOME[0], ROAD], [stopX(), ROAD]], hit); };
  let d = null; card.style.touchAction = 'none';
  card.addEventListener('pointerdown', (e) => { if (e.button || busy || p === 2 || p === 4) return; if (e.pointerType !== 'touch') { e.preventDefault(); card.focus({ preventScroll: true }); } d = { k: board.getBoundingClientRect().width / 1152, x: e.clientX, y: e.clientY, at: [...pos], moved: false }; card.setPointerCapture(e.pointerId); card.dataset.drag = 'true'; });
  card.addEventListener('pointermove', (e) => {
    if (!d) return;
    const to = [Math.max(0, Math.min(1152 - TW, d.at[0] + (e.clientX - d.x) / d.k)), Math.max(52, Math.min(BH - TH, d.at[1] + (e.clientY - d.y) / d.k))]; if (Math.hypot(to[0] - d.at[0], to[1] - d.at[1]) > 4) d.moved = true;
    const w = bar(), n = Math.max(1, Math.ceil(Math.hypot(to[0] - pos[0], to[1] - pos[1]) / 8)), a = [...pos];
    for (let i = 1; i <= n; i++) {
      const q = [a[0] + ((to[0] - a[0]) * i) / n, a[1] + ((to[1] - a[1]) * i) / n];
      if (q[0] < w.x + 20 && q[0] + TW > w.x && q[1] < w.y1 && q[1] + TH > w.y0) { d = null; delete card.dataset.drag; card.dataset.dragged = 'true'; hit(); return; } // the bar is solid
      put(q);
    }
  });
  const up = () => { if (!d) return; const m = d.moved; d = null; delete card.dataset.drag; if (!m) return; card.dataset.dragged = 'true'; if (pos[0] + TW / 2 > 400) run([[816, 200]], inside); else run([HOME]); };
  card.addEventListener('pointerup', up); card.addEventListener('pointercancel', up);
  card.addEventListener('click', () => { if (card.dataset.dragged) { delete card.dataset.dragged; return; } send(); });
  const move = () => { if (p !== 2) return; set(3); put([...HOME]); paint(); };
  let g = null; plate.style.touchAction = 'none';
  plate.addEventListener('pointerdown', (e) => { if (p !== 2 || e.button) return; e.preventDefault(); plate.focus({ preventScroll: true }); g = { x: e.clientX, y: e.clientY, k: board.getBoundingClientRect().width / 1152 }; plate.setPointerCapture(e.pointerId); });
  plate.addEventListener('pointermove', (e) => { if (g) plate.style.transform = `translate(${(e.clientX - g.x) / g.k}px, ${(e.clientY - g.y) / g.k}px)`; });
  plate.addEventListener('pointerup', (e) => { if (!g) return; const far = (e.clientX - g.x) / g.k > 60; g = null; plate.style.transform = ''; if (far) move(); });
  plate.addEventListener('pointercancel', () => { g = null; plate.style.transform = ''; }); plate.addEventListener('click', move);
  function paint() {
    const n = p >= 3 ? 1051 : 1050; body.dataset.p = String(p);
    card.innerHTML = `<b>${esc(fmt(S.order, { n }))}</b><span>${esc(p === 4 ? S.refused : S.disc)}</span>`; card.hidden = p === 2; card.dataset.no = String(p === 4);
    if (p === 4 && !busy) put([190, ROAD]);
    card.setAttribute('aria-disabled', String(p === 2 || p === 4)); plate.disabled = p !== 2;
    $$(board, '.gt-z small').forEach((s, i) => { s.textContent = i === 1 && onServer() ? S.zones[1].sub2 : S.zones[i].sub; });
    $(board, '.gt-rows').innerHTML = [...S.rows, ...(p >= 2 ? [[fmt(S.order, { n: 1050 }), '40%']] : [])].map(([a, c], i) => `<li data-bad="${i === 2}"><span>${esc(a)}</span><b>${esc(c)}</b></li>`).join('');
    G.say(S.says[p], p === 1 ? 'no' : ''); if (p === 4) G.end(S.leads[4]); else { const q = (x, y) => mid(board, x / 1152, y / BH); G.now(S.leads[p], p === 2 ? plate : card, p === 3 ? null : { carry: p === 2 ? plate : card, drag: () => (p === 0 ? [q(252, 135)] : p === 1 ? [q(100, 299), q(880, 299)] : [q(560, 107)]) }); }
  }
  put([...HOME]); paint();
});

/* ---------------------------------------------------------------- C3 quietFaults ------------------------------------- */
export const quietFaults = base((s) => [s.under, s.cols, s.rows, s.tasks[0].task, s.tasks[0].btn], (ctx) => {
  const S = ctx.screen, T = S.tasks; let n = ctx.revisit ? T.length : ctx.flags.get('n') || 0, shown = n, press = 0, open = ctx.revisit || !!ctx.flags.get('open');
  const body = el(`<div class="u u-quiet"><div class="qf-left"><div class="qf-app"></div><div class="qf-data"></div></div><aside class="u-sheet qf-list"><b class="qf-n"></b><ol>${T.map(() => '<li></li>').join('')}</ol></aside></div>`);
  stage(ctx, 'quietFaults', body); const G = guide(ctx, body);
  const mark = (t) => ({ html: `<mark>${esc(t)}</mark>` });
  const data = () => { // the table under the app, after n tasks; blue = what the last task did
    const has = (i) => n > i, hot = (i) => n === i + 1, [a, c] = S.rows, city = 'London';
    const rows = [{ k: hot(1) ? 'bad' : '', c: [a[0], hot(1) ? mark(S.nobody) : has(1) ? S.nobody : a[1], ...a.slice(2)] }, { k: hot(4) || hot(5) ? 'bad' : '', c: [c[0], c[1], hot(5) ? mark(c[2]) : c[2], c[3], hot(4) ? mark(c[4]) : c[4], c[5]] }];
    if (has(0)) for (const [no, t] of [['1043', '09:14:02'], ['1044', '09:14:05']]) rows.push({ k: hot(0) ? 'bad' : '', c: [no, hot(3) ? mark('Harbour Cafe') : 'Harbour Cafe', city, '90', 'New', hot(0) ? mark(t) : t] });
    if (has(2)) rows.push({ k: hot(2) || hot(5) ? 'bad' : '', c: ['1045', 'Luna Studio', hot(5) ? mark(city) : city, hot(2) ? mark(S.empty) : S.empty, 'New', '09:31'] });
    if (has(3)) for (const [no, who, amt, t] of [['1046', 'Harbor Cafe', '40', '09:40'], ['1047', 'Harbour Caffe', '60', '09:41']]) rows.push({ k: hot(3) ? 'bad' : '', c: [no, hot(3) ? mark(who) : who, city, amt, 'New', t] });
    return table(S.cols, rows, 'qf-t');
  };
  acts(body, { do: () => { const t = T[shown]; if (n > shown) return; if (t.slow && !press) press = 1; else { n = shown + 1; ctx.flags.set('n', n); } paint(true); $(body, '.qf-app .ap-btn')?.focus({ preventScroll: true }); } });
  const list = (m) => { $(body, '.qf-n').textContent = fmt(S.count, { n: m, total: T.length }); $$(body, '.qf-list li').forEach((li, i) => { li.dataset.on = String(i < m); li.dataset.now = String(i === m - 1 && !open); li.textContent = i < m ? T[i].name : ''; }); };
  function paint(fresh = false) {
    body.dataset.fresh = String(fresh); body.dataset.open = String(open);
    if (open) {
      const R = S.report; list(T.length);
      $(body, '.qf-app').innerHTML = win(R.title, `<div class="qf-rep"><p>${esc(R.app)}</p><ul>${R.a.map((x) => `<li>${TICK}<b>${esc(x)}</b></li>`).join('')}</ul></div>`);
      $(body, '.qf-data').innerHTML = `<div class="qf-rep is-real"><p>${esc(R.real)}</p><ul>${R.b.map((x) => `<li><b>${esc(x)}</b></li>`).join('')}</ul></div>`; G.say(R.ends); G.end(R.lead); return;
    }
    const fin = n > shown, t = T[Math.min(shown, T.length - 1)], F = fin && t.done ? t.done : t.screen;
    $(body, '.qf-app').innerHTML = win(S.app, `<p class="qf-task">${esc(t.task)}</p><div class="qf-row">${F.map(([l, v]) => field(l, v, v ? '' : 'is-empty')).join('')}${fin ? `<p class="ap-ok">${TICK}${esc(t.msg)}</p>` : b('do', '', esc(t.btn), 'ap-btn')}</div>`);
    $(body, '.qf-data').innerHTML = `<p>${esc(S.under)}</p>${data()}`; list(n);
    if (!fin) { G.say(''); G.now(press ? t.slow : fmt(S.lead, { b: t.btn }), $(body, '.ap-btn')); return; }
    const end = n === T.length; G.now(end ? S.report.go : S.onLead, G.say(t.text, 'no', end ? [S.report.open, () => { open = true; ctx.flags.set('open', true); paint(true); }] : [S.next, () => { shown = n; press = 0; paint(); }]));
  }
  if (n === T.length) shown = T.length - 1;
  paint();
});

/* ---------------------------------------------------------------- C4 flagRows (scored on the last Check) ------------- */
export const flagRows = base((s, { opt }) => [s.cols, opt(s.options.map((o) => o.row.join(' ')))], (ctx) => {
  const S = ctx.screen, body = el('<div class="u u-flag"><section class="ap"></section></div>'); const G0 = {};
  const M = markN(ctx, { same: S.same, need: 3, right: S.options.filter((o) => o.correct).map((o) => o.id), feedback: S.feedback, G: { say: (...a) => G0.g.say(...a) },
    answer: (m, ok) => ctx.answer({ trackingId: S.tracking[0].id, response: m.map((x) => letter(S.options.findIndex((y) => y.id === x))).sort().join(','), result: ok ? 'correct' : 'wrong' }),
    draw: (st, fin) => {
      $(body, '.ap').innerHTML = `<div class="fl-h">${S.cols.map((c) => `<span>${esc(c)}</span>`).join('')}<span></span></div>${S.options.map((o) => b('m', o.id, `${o.row.map((c) => `<span>${c ? esc(c) : `<i>${esc(S.empty)}</i>`}</span>`).join('')}<span class="fl-f">${fin && o.correct ? esc(o.fault) : st.own?.includes(o.id) ? esc(S.yours) : st.m.includes(o.id) ? esc(S.flagged) : ''}</span>`, 'fl-r', { on: st.m.includes(o.id), off: fin, r: fin && o.correct ? 'sus' : st.own?.includes(o.id) ? 'wrong' : '' })).join('')}`;
      if (fin) G0.g.end(st.ok ? S.done : S.missed); else G0.g.now(st.m.length === 3 ? (st.n ? S.lastTry : S.checkLead) : fmt(S.lead, { n: st.m.length }), st.m.length === 3 ? null : $(body, '.ap'));
    } });
  stage(ctx, 'flagRows', body, { dock: M.check }); G0.g = guide(ctx, body); acts(body, { m: M.toggle }); M.paint();
});

/* ---------------------------------------------------------------- D1 twoDash (the second tool is scored) ------------- */
export const twoDash = base((s, { opt }) => [s.asks[0].ask, opt(s.tools[0].menu)], (ctx) => {
  const S = ctx.screen, R = S.asks, [st, save] = state(ctx, { i: 0, a: [] }, { i: R.length - 1, a: R.map((r) => r.right) }, true);
  const body = el('<div class="u u-dash"><div class="da-q"></div><div class="da-w"></div></div>'); stage(ctx, 'twoDash', body); const G = guide(ctx, body);
  const paint = () => {
    const r = R[st.i], a = st.a[st.i], t = S.tools[r.tool]; ctx.scoreOf(r.trackingId || null); // (only the second tool's questions are scored)
    $(body, '.da-q').innerHTML = `<small>${esc(fmt(S.count, { n: st.i + 1, total: R.length }))}</small><b>${esc(r.ask)}</b>`;
    $(body, '.da-w').dataset.tool = String(r.tool);
    $(body, '.da-w').innerHTML = `<header><b>${esc(t.name)}</b></header><nav aria-label="${esc(t.name)}">${t.menu.map((m) => b('p', m, `${t.icons ? ic(t.icons[t.menu.indexOf(m)], 26) : ''}${esc(m)}${tagOf(S, a, m, r.right)}`, 'da-m', { off: !!a, r: !a ? '' : m === r.right ? 'correct' : m === a ? 'wrong' : 'off' })).join('')}</nav><div class="da-c">${a ? `<b>${esc(r.right)}</b>${r.lines.map((l) => `<code>${esc(l)}</code>`).join('')}` : `<p>${big('search')}${esc(S.closed)}</p>`}</div>`;
    if (!a) { G.say(''); G.now(r.lead || S.lead, $(body, 'nav')); return; }
    const last = st.i === R.length - 1, on = G.say(a === r.right ? r.why : `${fmt(S.chose, { m: a })} ${r.why}`, a === r.right ? 'right' : 'wrong', last ? null : [r.next || S.next, () => { st.i += 1; save(); paint(); }]);
    if (last) G.end(S.done); else G.now(S.onLead, on);
  };
  acts(body, { p: (v) => { const r = R[st.i]; st.a[st.i] = v; save(); if (r.trackingId) ctx.answer({ trackingId: r.trackingId, response: letter(S.tools[r.tool].menu.indexOf(v)), result: v === r.right ? 'correct' : 'wrong' }); paint(); } });
  paint(); if (ctx.revisit) finish(ctx);
});

/* ---------------------------------------------------------------- D2 fieldTrace -------------------------------------- */
export const fieldTrace = base((s) => [s.inputs.map((f) => [f.name, f.value]), s.cols, s.under], (ctx) => {
  const S = ctx.screen, F = S.inputs, [st, save] = state(ctx, { d: [], at: -1 }, { d: F.map((_, i) => i), at: F.findIndex((f) => f.to < 0) });
  const body = el('<div class="u u-trace"><div class="tr-f"></div><svg viewBox="0 0 1152 84" aria-hidden="true"></svg><div class="tr-t"></div></div>'); stage(ctx, 'fieldTrace', body); const G = guide(ctx, body);
  const X = (i) => 153 + i * 282;
  const paint = (fresh = false) => {
    const f = F[st.at]; body.dataset.fresh = String(fresh);
    $(body, '.tr-f').innerHTML = win(S.form, `<div class="tr-r">${F.map((x, i) => b('f', i, `<small>${esc(x.name)}</small><b>${esc(x.value)}</b>`, 'tr-b', { on: st.at === i }).replace('data-do', `data-seen="${st.d.includes(i)}" data-lost="${st.d.includes(i) && x.to < 0}" data-do`)).join('')}</div>`);
    $(body, 'svg').innerHTML = !f ? '' : f.to < 0 ? `<path class="is-lost" pathLength="1" d="M${X(st.at)} 0V44"/><path class="is-x" d="m${X(st.at) - 13} 50 26 26m0-26-26 26"/>` : `<path pathLength="1" d="M${X(st.at)} 0C${X(st.at)} 50 ${X(f.to)} 34 ${X(f.to)} 84"/>`;
    $(body, '.tr-t').innerHTML = `<p>${esc(S.under)}</p><div class="tr-r">${S.cols.map((c, i) => { const k = F.findIndex((x) => x.to === i), on = st.d.includes(k); return `<div data-on="${!!f && f.to === i}"><small>${esc(c)}</small><b>${esc(k < 0 ? S.auto : on ? F[k].value : '')}</b></div>`; }).join('')}</div>`;
    const next = F.findIndex((_, i) => !st.d.includes(i)); G.say(f ? f.say : '', f && f.to < 0 ? 'no' : '');
    if (next >= 0) G.now(fmt(S.lead, { f: F[next].name }), $$(body, '.tr-b')[next]); else { G.say(S.keyLine); G.end(S.done); }
  };
  acts(body, { f: (v) => { st.at = +v; if (!st.d.includes(+v)) st.d.push(+v); save(); paint(true); } });
  paint();
});

/* ---------------------------------------------------------------- D3 weekPick ---------------------------------------- */
export const weekPick = base((s) => [s.lines.map((l) => l.name), s.week], (ctx) => {
  const S = ctx.screen, [st, save] = state(ctx, { a: null }, { a: S.right }, true), n = S.lines[0].v.length, W = 88, x = (i) => 40 + i * W + W / 2, y = (v) => 268 - v * 1.24;
  const body = el(`<div class="u u-week"><div class="we-c"><svg viewBox="0 0 860 320" role="img" aria-label="${esc(S.alt)}"><path class="we-base" d="M40 270H744"/>${S.lines.map((l, k) => `<polyline data-l="${k}" points="${l.v.map((v, i) => `${x(i)},${y(v)}`).join(' ')}"/>${l.v.map((v, i) => `<circle data-l="${k}" cx="${x(i)}" cy="${y(v)}" r="6"/>`).join('')}<text data-l="${k}" x="${x(n - 1) + 18}" y="${y(l.v[n - 1]) + 6}">${esc(l.name)}</text>`).join('')}${S.lines[0].v.map((_, i) => `<text class="we-n" x="${x(i)}" y="300">${i + 1}</text>`).join('')}<text class="we-n" x="${x(n - 1) + 52}" y="300">${esc(S.weeksName)}</text></svg><div class="we-b"></div></div><aside class="we-a"></aside></div>`);
  stage(ctx, 'weekPick', body); const G = guide(ctx, body);
  const paint = () => {
    const a = st.a; $(body, '.we-b').innerHTML = S.lines[0].v.map((_, i) => b('w', i + 1, tagOf(S, a, i + 1, S.right), 'we-w', { off: a != null, r: a == null ? '' : i + 1 === S.right ? 'correct' : i + 1 === a ? 'wrong' : 'off', label: `${S.week} ${i + 1}: ${S.lines.map((l) => `${l.name} ${l.v[i]}`).join(', ')}${tagOf(S, a, i + 1, S.right).replace(/<[^>]*>/g, (t) => (t[1] === '/' ? '' : '. '))}` })).join('');
    $(body, '.we-a').innerHTML = a == null ? `<b>${esc(S.howTitle)}</b>${S.how.map((t) => `<p>${esc(t)}</p>`).join('')}` : `<b>${esc(S.whyTitle)}</b>${S.whys.map((t) => `<p>${esc(t)}</p>`).join('')}`;
    if (a == null) { G.now(S.lead, $(body, '.we-c')); return; } G.say(a === S.right ? S.yes : `${fmt(S.chose, { m: a })} ${S.no}`, a === S.right ? 'right' : 'wrong'); G.end(S.done);
  };
  acts(body, { w: (v) => { st.a = +v; save(); ctx.answer({ trackingId: S.tracking[0].id, response: letter(+v - 1), result: +v === S.right ? 'correct' : 'wrong' }); paint(); } });
  paint();
});

/* ---------------------------------------------------------------- E3 sendMsg (scored, one try) ----------------------- */
export const sendMsg = base((s, { opt }) => [opt(s.options.map((o) => o.label)), s.send], (ctx) => {
  const S = ctx.screen, O = S.options, good = O.find((o) => o.correct), [st, save] = state(ctx, { a: '' }, { a: good.id }, true);
  const body = el('<div class="u u-send"></div>'); stage(ctx, 'sendMsg', body); const box = el('<div class="se-b"></div>'); body.append(box); const G = guide(ctx, body);
  const map = (o, t) => `<section class="se-m" data-k="${o.correct ? 'right' : 'wrong'}"><b>${esc(t)}</b><q>${esc(o.label)}</q><ul>${S.parts.map((p, i) => `<li data-h="${o.touch.includes(i)}" data-x="${o.broke === i}">${esc(p)}${o.broke === i ? `<small>${esc(S.broke)}</small>` : ''}</li>`).join('')}</ul><p>${esc(o.result)}</p></section>`;
  const paint = () => {
    const a = O.find((o) => o.id === st.a); box.dataset.done = String(!!a);
    if (!a) { box.innerHTML = O.map((o) => `<div class="se-c"><p>${esc(o.label)}</p>${b('s', o.id, esc(S.send), 'u-btn')}</div>`).join(''); G.now(S.lead, box); return; }
    const other = a.correct ? O.find((o) => !o.correct) : a; box.innerHTML = map(good, a.correct ? S.yours : S.better) + map(other, a.correct ? S.otherT : S.yours);
    G.say(a.why, a.correct ? 'right' : 'wrong'); G.end(S.done);
  };
  acts(body, { s: (v) => { st.a = v; save(); ctx.answer({ trackingId: S.tracking[0].id, response: letter(O.findIndex((o) => o.id === v)), result: v === good.id ? 'correct' : 'wrong' }); paint(); } });
  paint();
});

/* ---------------------------------------------------------------- E4 alwaysList -------------------------------------- */
export const alwaysList = base((s) => [s.title, s.ideasTitle, s.ideas, s.refuseTitle], (ctx) => {
  const S = ctx.screen, F = S.fields, last = F.length - 1;
  const body = el(`<div class="u u-always"><section class="u-sheet al-s"><b>${esc(S.title)}</b><ol></ol></section><section class="al-i"><b></b><div></div>${shot(S.art)}</section></div>`); stage(ctx, 'alwaysList', body); const G = guide(ctx, body);
  $(body, 'ol').replaceChildren(...F.map((f, i) => { const x = h('input', { type: 'text', maxlength: '60', placeholder: f.placeholder, 'aria-label': f.label, value: got(ctx, f.store) }); x.addEventListener('input', () => { ctx.store.set(f.store, x.value.trim()); paint(true); }); x.addEventListener('change', () => { if (x.value.trim()) keep(ctx, f.store, f.trackingId, x.value.trim()); }); return h('li', { dataset: { no: String(i === last) } }, i === last ? h('b', {}, S.refuseTitle) : h('i', {}, String(i + 1)), x); }));
  const inputs = $$(body, 'input');
  const paint = (typing = false) => {
    const now = F.findIndex((f) => !got(ctx, f.store)), no = now === last || now < 0, used = F.map((f) => got(ctx, f.store));
    inputs.forEach((x, i) => { if (!typing) x.value = used[i]; x.parentElement.dataset.now = String(i === now); });
    $(body, '.al-i').dataset.no = String(no); $(body, '.al-i > b').textContent = no ? S.noTitle : S.ideasTitle; $(body, '.al-i > div').innerHTML = (no ? S.noIdeas : S.ideas).map((t) => b('i', t, esc(t), 'ow-q', { off: used.includes(t) || now < 0 })).join('');
    if (now < 0) { G.say(S.keyLine); G.end(S.done); } else { G.say(''); if (!typing) G.now(no ? S.noLead : S.lead, $(body, '.al-i > div')); ctx.need(S.need); }
  };
  acts(body, { i: (t) => { const k = F.findIndex((f) => !got(ctx, f.store)); if (k < 0) return; keep(ctx, F[k].store, F[k].trackingId, t); paint(); } });
  paint();
});

/* ---------------------------------------------------------------- F1 buildRequest ------------------------------------ */
export const buildRequest = base((s) => [s.fields.map((f) => f.label), s.yours, s.copy], (ctx) => {
  const S = ctx.screen, F = S.fields, body = el(`<div class="u u-req"><section class="re-f"></section><section class="re-m"><b>${esc(S.yours)}</b><p></p><div class="re-c"></div></section></div>`); stage(ctx, 'buildRequest', body); const G = guide(ctx, body);
  const pre = (f) => { const v = got(ctx, f.store) || (f.from ? got(ctx, f.from) : ''); return f.skip?.includes(v) ? '' : v; };
  $(body, '.re-f').replaceChildren(...F.map((f, i) => { const x = h('textarea', { rows: '2', maxlength: '110', 'aria-label': f.label, placeholder: f.placeholder }); x.value = pre(f); x.addEventListener('input', () => { ctx.store.set(f.store, x.value.trim()); paint(); }); x.addEventListener('change', () => { if (x.value.trim()) keep(ctx, f.store, f.trackingId, x.value.trim()); }); return h('label', { dataset: { i: String(i) } }, h('b', {}, f.label), h('button', { type: 'button', class: 'u-link', onclick: (e) => { e.preventDefault(); x.value = f.example; keep(ctx, f.store, f.trackingId, f.example); paint(); } }, S.example), x); }));
  const T = $$(body, 'textarea'); T.forEach((x, i) => { if (x.value && !got(ctx, F[i].store)) keep(ctx, F[i].store, F[i].trackingId, x.value); });
  const text = () => { const v = F.map((f) => got(ctx, f.store).replace(/[.\s]+$/, '')); return [`${v[0]}. ${S.t.log} ${v[1]}.`, `${S.t.ask} ${S.t.keep} ${v[2].charAt(0).toLowerCase()}${v[2].slice(1)}.`]; };
  const copy = btn(S.copy, 'copy', () => copyText(text().join('\n\n'), copy, S.copied), true); $(body, '.re-c').append(copy);
  const paint = () => {
    const now = F.findIndex((f) => got(ctx, f.store).length < 3), p = $(body, '.re-m p'); T.forEach((x, i) => { x.parentElement.dataset.now = String(i === now); });
    if (now >= 0) { p.innerHTML = `${F.map((f, i) => `<span data-e="${!got(ctx, f.store)}">${esc(got(ctx, f.store) || f.slot)}</span>`).join('')}`; copy.disabled = true; G.say(''); const n = T[now]; if (document.activeElement !== n) G.now(F[now].lead, n); ctx.need(S.need); return; }
    p.innerHTML = text().map((t) => `<span>${esc(t)}</span>`).join(''); copy.disabled = false; G.say(S.keyLine); G.end(S.done); ctx.store.set(S.storeAll, text().join(' '));
  };
  paint();
});

/* ---------------------------------------------------------------- F2 systemSheet ------------------------------------- */
export const systemSheet = base((s) => [s.cols.map((c) => c.name), s.asks[0].ask, s.asks[0].quick], (ctx) => {
  const S = ctx.screen, A = S.asks, body = el('<div class="u u-page"><section class="u-sheet pg-s"></section><section class="pg-a"></section></div>'); stage(ctx, 'systemSheet', body); const G = guide(ctx, body);
  const put = (t) => { const q = A.find((x) => !got(ctx, x.store)); if (!q || t.length < 2) return; keep(ctx, q.store, q.trackingId, t); paint(q.store); };
  acts(body, { q: put, own: () => put($(body, '.pg-a input').value.trim()), redo: (v) => { ctx.store.set(v, ''); paint(); } });
  const sys = (d) => { const v = (k) => got(ctx, d[k]), alone = v('second') === d.single, f = v('details').split('; ').filter(Boolean).map((x) => x.split(': ')[0]); return `<div class="pg-d" data-one="${alone}"><div><b>${esc(v('main') || d.none)}</b><span>${esc(f.join(', ') || d.none)}</span></div><i><em>${esc(v('shape') || d.link)}</em></i>${alone ? '' : `<div><b>${esc(v('second') || d.none)}</b></div>`}</div>`; };
  function paint(fresh = '') {
    const q = A.find((x) => !got(ctx, x.store));
    $(body, '.pg-s').innerHTML = S.cols.map((c) => `<div><b>${esc(c.name)}</b>${c.draw ? sys(c.draw) : ''}<ul>${c.lines.map((l) => { const v = vals(ctx, l), ask = A.some((x) => x.store === l.keys[0]); return `<li data-e="${!v}" data-now="${!!q && q.store === l.keys[0]}" data-fresh="${fresh === l.keys[0]}"><small>${esc(l.name)}</small>${ask && v ? b('redo', l.keys[0], esc(v), 'pg-r') : `<span>${esc(v || (ask ? '' : l.none))}</span>`}</li>`; }).join('')}</ul></div>`).join('');
    const box = $(body, '.pg-a');
    if (q) { box.dataset.done = 'false'; box.innerHTML = `<b>${esc(q.ask)}</b><div class="ow-quick">${q.quick.map((t) => b('q', t, esc(t), 'ow-q')).join('')}</div><div class="pg-o"><input type="text" maxlength="60" placeholder="${esc(q.placeholder)}" aria-label="${esc(q.ask)}">${b('own', '', esc(S.add), 'u-btn')}</div>`; $(box, 'input').addEventListener('keydown', (e) => { if (e.key === 'Enter') put(e.target.value.trim()); }); G.now(q.lead, $(box, '.ow-quick')); return; }
    box.dataset.done = 'true'; box.innerHTML = `<b>${esc(S.four)}</b><ul>${S.answers.map((x) => `<li>${TICK}<span>${esc(x)}</span></li>`).join('')}</ul>`; G.end(S.done);
  }
  paint(); G.strip.remove();
});

/* ---------------------------------------------------------------- F3 coachTwo ---------------------------------------- */
export const coachTwo = base((s) => [s.asks[0].ask, s.asks[0].quick], (ctx) => {
  const S = ctx.screen, A = S.asks, body = el('<div class="u u-chat"><div class="ch-l" aria-live="polite"></div><div class="ch-w"></div></div>'); body.prepend(el(shot(S.art))); const reply = (x) => { const v = got(ctx, x.store); return x.backs?.[v] || (x.backOwn && !x.quick.includes(v) ? x.backOwn : x.back); }; stage(ctx, 'coachTwo', body); const G = guide(ctx, body); G.strip.remove();
  const send = (t) => { const q = A.find((x) => !got(ctx, x.store)); if (!q || t.length < 2) return; keep(ctx, q.store, q.trackingId, t); paint(true); };
  acts(body, { q: (t) => { $(body, 'input').value = t; $(body, 'input').dispatchEvent(new Event('input')); }, send: () => send($(body, 'input').value.trim()), coach: () => { const l = document.querySelector('.w-coach-launcher'); if (l && l.getAttribute('aria-expanded') !== 'true') l.click(); } });
  function paint(fresh = false) {
    const k = A.findIndex((x) => !got(ctx, x.store)), upto = k < 0 ? A.length : k; body.dataset.fresh = String(fresh);
    $(body, '.ch-l').innerHTML = [...A.slice(0, upto).map((x) => `<p class="ch-c">${esc(x.ask)}</p><p class="ch-m">${esc(got(ctx, x.store))}</p>${x === A[upto - 1] ? `<p class="ch-c is-last">${esc(reply(x))}</p>` : ''}`), k >= 0 ? `<p class="ch-c is-last">${esc(A[k].ask)}</p>` : ''].join('');
    const w = $(body, '.ch-w');
    if (k < 0) { w.innerHTML = `<p>${esc(S.more)}</p>${b('coach', '', esc(S.open), 'u-btn')}`; G.end(S.done); return; }
    w.innerHTML = `<div class="ow-quick">${A[k].quick.map((t) => b('q', t, esc(t), 'ow-q')).join('')}</div><div class="pg-o"><input type="text" maxlength="90" placeholder="${esc(S.placeholder)}" aria-label="${esc(A[k].ask)}">${b('send', '', esc(S.send), 'u-btn u-main')}</div>`;
    const x = $(w, 'input'), s = $(w, '[data-do="send"]'), sync = () => { const ok = x.value.trim().length > 1; s.disabled = !ok; G.now(ok ? S.sendLead : S.lead, ok ? s : $(w, '.ow-quick')); }; x.addEventListener('input', sync); x.addEventListener('keydown', (e) => { if (e.key === 'Enter') send(x.value.trim()); }); sync();
  }
  paint();
});

/* ---------------------------------------------------------------- F4 packHome ---------------------------------------- */
export const packHome = base((s) => [s.steps, s.parts.map((p) => p.name), s.open, s.note], (ctx) => {
  const S = ctx.screen, text = (p) => p.lines.map((l) => `${l.name}: ${vals(ctx, l) || S.none}`).join('\n');
  const body = el(`<div class="u u-home"><section class="ho-l"><ol>${S.steps.map((t, i) => `<li><i>${i + 1}</i><span>${esc(t)}</span></li>`).join('')}</ol><a class="u-btn u-main" href="${esc(ctx.content.links.homework)}" target="_blank" rel="noopener noreferrer" data-action="open">${esc(S.open)}<span class="w-sr-only"> (${esc(ctx.ui.newTabNote)})</span></a><p>${esc(S.note)}</p></section><section class="u-sheet ho-r"><b>${esc(S.ready)}</b>${S.parts.map((p, i) => `<div><span><small>${esc(p.n)}</small>${esc(p.name)}</span>${b('copy', i, esc(S.copy), 'u-btn', { label: `${S.copy}: ${p.name}` })}</div>`).join('')}</section></div>`);
  stage(ctx, 'packHome', body); const G = guide(ctx, body); G.strip.remove();
  acts(body, { copy: (v, x) => copyText(text(S.parts[+v]), x, S.copied) });
  const link = $(body, 'a'); link.addEventListener('click', () => { ctx.flags.set('o', 1); G.end(S.done); });
  if (ctx.revisit || ctx.flags.get('o')) G.end(S.done); else G.now(S.lead, link);
});

/* ---------------------------------------------------------------- F5 closeLine --------------------------------------- */
export const closeLine = base((s) => [s.lines, s.next], (ctx) => {
  const S = ctx.screen; stage(ctx, 'closeLine', el(`<div class="u u-close"><ol>${S.lines.map((t, i) => `<li>${shot(S.art[i])}<b>${esc(t)}</b></li>`).join('')}</ol><p><span>${esc(S.nextLabel)}</span> <b>${esc(S.next)}</b></p></div>`)); $(ctx.zones.main, '.w-head-action')?.remove();
});

/* ---------------------------------------------------------------- E2 logCase (scored: the pins, then the check) ------- */
export const logCase = base((s, { opt }) => [s.said, s.tabs, s.log.map((l) => l.join(' ')), opt(s.questions.map((q) => q.ask)), s.slot], (ctx) => {
  const S = ctx.screen, Q = S.questions;
  const st = ctx.revisit ? { pin: [1, 3, 4], checks: 1, ok: true, two: true, seen: true, a: 'no', ...(ctx.flags.get('st') || {}) } : { pin: [null, null, null], checks: 0, ok: false, two: false, seen: false, a: '', ...(ctx.flags.get('st') || {}) };
  const fin = () => st.ok || st.checks >= 2, good = (i) => Q[i].right.includes(st.pin[i]);
  const save = () => { if (!ctx.revisit) ctx.flags.set('st', { ...st }); };
  let now = st.pin.findIndex((x) => x == null), tab = st.two && st.seen ? 1 : 0;
  const body = el(`<div class="u u-case"><section class="ap lc-win"><header class="ap-bar"><i></i><i></i><i></i><div class="lc-tabs" role="group"></div></header><div class="ap-in lc-in"></div></section><div class="lc-side"><blockquote>${esc(S.said)}</blockquote><div class="lc-qs"></div></div></div>`);
  const check = checkButton(ctx.ui, ctx.ui.buttons.check, () => {
    const hit = Q.filter((_, i) => good(i)).length; st.checks += 1; st.ok = hit === Q.length;
    if (fin()) { ctx.answer({ trackingId: S.tracking[0].id, response: Q.map((q, i) => String.fromCharCode(97 + (good(i) ? q.right[q.right.length - 1] : st.pin[i]))).join(','), result: st.ok ? 'correct' : 'wrong' }); if (!st.ok) { st.own = st.pin.map((x, i) => (good(i) ? null : x)); st.pin = Q.map((q) => q.right[q.right.length - 1]); } } else st.pin = st.pin.map((x, i) => (good(i) ? x : null));
    now = st.pin.findIndex((x) => x == null); save(); if (!fin()) ctx.secondTry(); paint(st.ok ? 'correct' : fin() ? 'shown' : 'retry', hit);
  }, S.whyCheck);
  stage(ctx, 'logCase', body, { dock: check }); const G = guide(ctx, body);
  if (!ctx.revisit && !st.two && (st.checks > 1 || (st.checks === 1 && !st.ok))) queueMicrotask(() => ctx.secondTry()); // (back in the middle of the second try)
  const pinLine = (i) => { if (fin() || now < 0) return; const was = st.pin.indexOf(i); if (was >= 0) st.pin[was] = null; st.pin[now] = i; now = st.pin.findIndex((x) => x == null); save(); paint(); };
  const answer = (o, i) => { if (st.a || !st.seen) return; st.a = o.id; save(); ctx.answer({ trackingId: S.tracking[1].id, response: String.fromCharCode(97 + i), result: o.correct ? 'correct' : 'wrong' }); paint(); };
  function paint(what = '', hit = 0) {
    body.dataset.two = String(st.two); ctx.scoreOf(st.two ? null : S.tracking[0].id); // (the pins, two Checks; the question after them has one try, and the kit's line has one number a screen)
    $(body, '.lc-tabs').replaceChildren(...S.tabs.map((t, i) => h('button', { type: 'button', 'aria-pressed': String(i === tab), 'aria-disabled': String(i === 1 && !st.two), dataset: { i: String(i) }, onclick: () => { if (i === 1 && !st.two) return; tab = i; if (i === 1) { st.seen = true; save(); } paint(); } }, t)));
    if (tab === 1) $(body, '.lc-in').innerHTML = table(S.dataCols, S.data.map((r) => r.map((c, i) => (c ? c : { html: `<mark>${esc(S.empty)}</mark>` }))), 'lc-data');
    else $(body, '.lc-in').replaceChildren(h('div', { class: 'lc-log' }, S.log.map((l, i) => { const at = st.pin.indexOf(i), b = el(`<button type="button" class="lc-line" data-i="${i}" data-pin="${at >= 0}" aria-pressed="${at >= 0}" aria-disabled="${fin()}"><code>${esc(l[0])}</code><span>${esc(l[1])}</span><em data-s="${l[2]}">${esc(l[2])}</em></button>`); b.addEventListener('click', () => pinLine(i)); return b; })));
    if (!st.two) $(body, '.lc-qs').replaceChildren(...Q.map((q, i) => { const p = st.pin[i], b = h('button', { type: 'button', class: 'lc-q', 'aria-pressed': String(i === now && !fin()), dataset: { full: String(p != null), result: fin() ? 'correct' : p != null && st.checks && good(i) ? 'correct' : '' }, onclick: () => { if (fin()) return; if (st.pin[i] != null && !(st.checks && good(i))) st.pin[i] = null; if (st.pin[i] == null) now = i; save(); paint(); } }, h('b', {}, q.ask), el(p != null ? `<span>${PIN}${esc(S.log[p][0])} ${esc(S.log[p][1])}${fin() && st.own?.[i] != null ? `<em class="lc-own">${esc(S.yours)}: ${esc(S.log[st.own[i]][0])}</em>` : ''}</span>` : `<span class="lc-e">${i === now ? esc(S.slot) : ''}</span>`)); return b; }));
    else $(body, '.lc-qs').replaceChildren(h('p', { class: 'lc-ask' }, S.ask), ...S.verdicts.map((o, i) => { const b = h('button', { type: 'button', class: 'lc-o', dataset: { id: o.id, result: !st.a ? '' : o.correct ? 'correct' : o.id === st.a ? 'wrong' : 'off' }, 'aria-disabled': String(!!st.a || !st.seen), onclick: () => answer(o, i) }, h('span', {}, o.label)); if (st.a && (o.correct || o.id === st.a)) b.append(h('em', { class: 'u-tag', dataset: { k: o.correct ? 'right' : 'yours' } }, o.correct ? S.right : S.yours)); return b; }), st.seen ? '' : h('p', { class: 'lc-lock' }, S.locked));
    const F = fin(); check.disabled = st.pin.some((x) => x == null); check.hidden = F;
    if (st.a) { const o = S.verdicts.find((x) => x.id === st.a); G.say(o.why, o.correct ? 'right' : 'wrong'); G.end(S.keyLine); return; }
    if (st.two) { G.say(''); if (st.seen) G.now(S.verdictLead, $(body, '.lc-qs')); else G.now(S.leadData, $(body, '.lc-tabs [data-i="1"]')); return; }
    if (F) { const w = st.ok ? 'correct' : 'shown'; G.now(S.moreLead, G.say(S.feedback[w], st.ok ? 'right' : 'wrong', [S.toData, () => { st.two = true; save(); paint(); }])); return; }
    G.say(what === 'retry' ? fmt(S.feedback.retry, { n: hit }) : '', what === 'retry' ? 'again' : '');
    if (now < 0) G.now(st.checks ? S.lastTry : S.checkLead); else G.now(fmt(S.lead, { n: now + 1 }), $(body, '.lc-log'));
  }
  paint();
});
