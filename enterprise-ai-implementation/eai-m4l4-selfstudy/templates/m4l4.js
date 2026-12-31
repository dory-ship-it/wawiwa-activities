// EAI M4 L4: this lesson's own screen types (planning/BOARD.md, STOP 1 of 22 Dec 2026; built 23 Dec 2026).
//   saveApp     O3  press Save, nothing answers                    layersApp  A1  one handle pulls a screen into three layers
//   lookApp     A3  two seconds, then the five words               wordPin    A4  a colleague's complaint gets its word (scored)
//   windowPick  B2  three small app windows are the answers        realityNote B4 six situations, the note catches the findings
//   diffGame    C1  the difference game                            promptCut  C2  cross out a part, the tool's answer changes
//   slipGap     C3  put the missing strip into the request (scored) reportPick C4 circle three rows of a printed report (scored)
//   cardBox     C6  a box of eight audit cards (one scored)        driftApp   D1  the same save, three buttons
//   resizeApp   E1  drag the window down to a phone                wordsApp   E5  rewrite four small texts in place
//   promptBox   F1  three findings become three requests
//   noteParts   O4  the empty note, its three parts               toolPick   O5  my own build, or the example
//   fourAsk     B3  four questions before a pixel                 auditRun   C5  run the audit, write three rows
//   dressApp    D2  four variants on four buttons (scored)        turnApp    E2  the Arabic screen (scored)
//   detailList  E6  eight small details                           noteFinish F2  what stays and why, four sentences
//   coachAsks   F3  the coach as the partner                      packHome   F4  the way to the home practice
//   cycleLine   F5  the five steps on the learner's own page   firstDay   E4  write the empty screen, a colleague reacts (scored)
// Every word comes from content/m4l4.json. The product (the tracker) has its own look: Roboto, green, warm white.
import { icon } from '../src/icons.js?v=48579414';
import { h, reducedMotion } from '../src/util.js?v=48579414';
import { frame } from '../src/templates/stage.js?v=48579414';
import { checkButton } from '../src/templates/decision.js?v=48579414';

/* ---------------------------------------------------------------- small helpers ------------------------------------- */
const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const $ = (r, s) => r.querySelector(s);
const $$ = (r, s) => [...r.querySelectorAll(s)];
// back on a question with rounds: it opens on the first round that was missed
const backTo = (ctx, R, ans, k) => { const i = ctx.revisit ? R.findIndex((r, n) => ans[n] && ans[n] !== r.correct) : -1; return i < 0 ? k : i; };
const fmt = (t, o) => Object.entries(o).reduce((s, [k, v]) => s.replace(`{${k}}`, String(v)), t);
const finish = (ctx) => { ctx.complete(); ctx.unlockNext({ focus: false }); };
const setLead = (ctx, t) => { const p = ctx.zones.main.querySelector('.w-head-action'); if (p && p.textContent !== t) p.textContent = t; };
const ground = (screen) => ({ kind: screen?.ground?.kind || 'dots' });
const base = (words, mount) => ({ scene: () => 'focus', ground, words: (s, tools) => words(s, tools).flat(3).filter((x) => typeof x === 'string' && x), mount });
// the frame: head (h1 and one action line), the body; a scored type also gets the feedback card under it and a dock
function stage(ctx, name, body, { fb = false, dock = null } = {}) {
  const band = fb ? h('div', { class: 'w-float w-frame-fb u-fb' }, ctx.zones.band) : null;
  if (band) band.hidden = true;
  const f = frame(ctx, name, { kind: 'stage', head: { action: ctx.screen.lead }, body, feedback: band, extra: dock ? h('div', { class: 'w-check-dock' }, dock) : [] });
  return { ...f, say: (o) => { band.hidden = false; ctx.zones.setFeedback(o); } };
}
// (one feedback look for all, 30 Dec 2026: shown = the right answer is on the screen)
const verdictOf = (ctx, ok, shown = false) => (ok ? ctx.ui.feedback.correctPrefix : shown ? ctx.ui.feedback.revealed : ctx.ui.feedback.wrongPrefix);
// the thing to press: it carries the only turquoise glow on the screen until the first press, and the hand shows it on every screen (INT-08)
const point = (ctx, target, glow = true) => { if (ctx.revisit) return; const t = target(); if (!t) return; if (glow) t.classList.add('u-live'); const off = () => t.classList.remove('u-live'); ['pointerdown', 'click'].forEach((e) => ctx.zones.main.addEventListener(e, off, { once: true, capture: true })); if (!reducedMotion() && !ctx.screen.ghost?.obvious) ctx.ghost({ type: 'open', steps: () => [{ el: target(), tap: () => {}, hold: 900 }], restore: () => {} }); };
const later = (ctx, ms, fn) => { const t = setTimeout(() => { if (ctx.zones.main.isConnected) fn(); }, reducedMotion() ? Math.min(ms, 60) : ms); return t; };

/* ---------------------------------------------------------------- the tracker, drawn as a product ------------------- */
const I = {
  logo: '<svg viewBox="0 0 28 28" aria-hidden="true"><rect width="28" height="28" rx="8" class="i-g"/><path d="M8 9h12M8 14h8M8 19h5" class="i-w" stroke-width="2.4" stroke-linecap="round"/><path d="m16 18.5 2.3 2.3 4-4.6" class="i-a" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  list: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 5h2M8 5h9M3 10h2M8 10h9M3 15h2M8 15h9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  box: '<svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M2.5 4h15v3.5h-15zM4 7.5V16h12V7.5M8 11h4"/></svg>',
  chart: '<svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 16V10M10 16V4M16 16v-8"/></svg>',
  search: '<svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="9" cy="9" r="5.5"/><path d="m13.5 13.5 3.5 3.5"/></svg>',
  cal: '<svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="4.5" width="14" height="12" rx="2"/><path d="M3 8.5h14M7 3v3M13 3v3"/></svg>',
  down: '<svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m6 8 4 4 4-4"/></svg>',
  tick: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
  cross: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>',
  arrow: '<svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10h12M11 5l5 5-5 5"/></svg>',
  sides: '<svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m7 5-5 5 5 5M13 5l5 5-5 5"/></svg>',
  person: '<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="21" r="11" class="i-p"/><path d="M8 58c1-15 10-22 22-22s21 7 22 22Z" class="i-p"/></svg>',
};
const status = (A, st) => `<span class="rt-st" data-s="${st}">${esc(A.st[st])}</span>`;
const table = (A, rows, cols = ['s', 'c', 'd', 'st']) => `<table class="rt-table"><thead><tr>${cols.map((c) => `<th scope="col" data-c="${c}">${esc(A.cols[c])}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr class="${r.hot ? 'is-hot' : ''}">${cols.map((c) => `<td data-c="${c}">${c === 'st' ? status(A, r.st) : esc(r[c])}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const product = (A, main, on = 'list', count = A.count) => `<div class="rt"><div class="rt-side"><div class="rt-logo">${I.logo}<b>${esc(A.name)}</b></div>${[['list', A.list, I.list, count], ['archive', A.archive, I.box, ''], ['reports', A.reports, I.chart, '']].map(([k, n, i, c]) => `<span class="rt-nav" data-on="${k === on}">${i}${esc(n)}${c ? `<em>${c}</em>` : ''}</span>`).join('')}</div><div class="rt-main">${main}</div></div>`;
const field = (l, v, icon = '', cls = '') => `<div class="rt-f ${cls}"><span class="rt-l">${esc(l)}</span><div class="rt-in">${esc(v)}${icon}</div></div>`;
const tag = (S, kind) => `<em class="u-tag" data-k="${kind}">${kind === 'right' ? I.tick : I.cross}${esc(kind === 'right' ? S.right : S.yours)}</em>`;

/* ---------------------------------------------------------------- O3 saveApp ----------------------------------------- */
export const saveApp = base((s) => [s.lead, s.cards.map((c) => [c.title, c.text]), s.keyLine], (ctx) => {
  const S = ctx.screen, A = ctx.content.app;
  const body = h('div', { class: 'u u-save' });
  stage(ctx, 'saveApp', body);
  const form = () => {
    body.replaceChildren(el(`<div>${product(A, `<header class="rt-hd"><b class="rt-h">${esc(A.add)}</b></header>
      <div class="rt-form">${field(A.f.subject, S.form.subject, '', 'wide')}${field(A.f.category, S.form.category)}${field(A.f.due, S.form.due)}${field(A.f.priority, S.form.priority)}${field(A.f.notes, S.form.notes, '', 'wide')}</div>
      <footer class="rt-foot"><span class="sv-ask" aria-live="polite"></span><button type="button" class="rt-btn rt-save" data-action="save">${esc(A.save)}</button></footer>`, '')}</div>`));
    ctx.need(S.need);
    $(body, '.rt-save').addEventListener('click', () => { if (ctx.flags.get('pressed')) return; ctx.flags.set('pressed', true); later(ctx, 900, ask); });
    if (ctx.flags.get('pressed')) ask();
  };
  const ask = () => {
    setLead(ctx, S.pressed);
    $(body, '.sv-ask').dataset.on = 'true'; $(body, '.sv-ask').replaceChildren(h('b', {}, S.ask), ...S.answers.map((a) => h('button', { type: 'button', class: 'u-btn', dataset: { action: 'say', id: a.id }, onclick: () => { ctx.flags.set('said', a.id); show(); } }, a.label)));
  };
  const show = () => {
    ctx.zones.main.querySelector('h1').textContent = S.endTitle;
    setLead(ctx, (S.answers.find((a) => a.id === ctx.flags.get('said')) || S.answers[2]).reply);
    const win = (c, ok) => `<figure class="sv-card" data-ok="${ok}"><figcaption>${esc(c.title)}</figcaption><div class="sv-win"><b class="rt-h">${esc(A.add)}</b>${field(A.f.subject, S.form.subject)}<div class="sv-foot">${ok ? `<span class="sv-ok">${I.tick}${esc(S.saved)}</span>` : `<span class="sv-none">${esc(S.nothing)}</span>`}<span class="sv-save">${esc(A.save)}</span></div></div><p>${esc(c.text)}</p></figure>`;
    body.replaceChildren(el(`<div><div class="sv-two">${win(S.cards[0], false)}${win(S.cards[1], true)}</div><p class="u-key">${esc(S.keyLine)}</p></div>`));
    finish(ctx);
  };
  if (ctx.flags.get('said') || ctx.revisit) show(); else { form(); if (!ctx.flags.get('pressed')) point(ctx, () => $(body, '.rt-save')); }
});

/* ---------------------------------------------------------------- A1 layersApp --------------------------------------- */
export const layersApp = base((s) => [s.open, s.layers.map((l) => [l.name, l.q, l.text]), s.keyLine], (ctx) => {
  const S = ctx.screen, A = ctx.content.app;
  const mini = (t, inner) => `<div class="ly-mini"><b>${esc(t)}</b>${inner}</div>`;
  const art = {
    look: `<div class="rt ly-app"><div class="rt-main"><header class="rt-hd"><b class="rt-h">${esc(A.list)}</b><span class="rt-btn rt-save is-small">${esc(A.add)}</span></header>${table(A, [A.rows[1], A.rows[2], A.rows[4]], ['s', 'st'])}</div></div>`,
    path: `<div class="ly-path">${S.layers[1].steps.map((t, i) => mini(t, ['<u></u><u></u><u></u>', '<s></s><s></s><q></q>', '<u></u><u class="hot"></u><u></u>'][i])).join(I.arrow)}</div>`,
    why: `<div class="ly-why">${I.person}<p>${esc(S.layers[2].text)}</p></div>`,
  };
  const body = el(`<div class="u u-layers"><div class="ly-scene">${S.layers.map((l, i) => `<div class="ly" data-l="${i}"><div class="ly-art">${art[l.id]}</div><p><b>${esc(l.name)}</b><span>${esc(l.q)}</span></p></div>`).join('')}
    <button type="button" class="ly-handle" aria-label="${esc(S.handle)}">${I.sides}</button></div><p class="u-key">${esc(S.keyLine)}</p></div>`);
  stage(ctx, 'layersApp', body);
  const hnd = $(body, '.ly-handle');
  let p = 0, from = null;
  const set = (v) => {
    p = Math.max(0, Math.min(1, v)); body.style.setProperty('--p', p); body.dataset.open = String(p === 1); body.dataset.rest = String(p === 0);
    if (p === 1) { hnd.hidden = true; setLead(ctx, S.open); ctx.flags.set('open', true); finish(ctx); }
  };
  hnd.addEventListener('pointerdown', (e) => { from = { x: e.clientX, p, moved: false }; hnd.setPointerCapture(e.pointerId); body.dataset.drag = 'true'; });
  hnd.addEventListener('pointermove', (e) => { if (from) { if (Math.abs(e.clientX - from.x) > 5) from.moved = true; const k = body.getBoundingClientRect().width / body.offsetWidth; set(Math.min(.98, from.p + (e.clientX - from.x) / k / 312)); } });
  hnd.addEventListener('pointerup', () => { if (!from) return; delete body.dataset.drag; if (from.moved) set(p > .35 ? 1 : 0); });
  hnd.addEventListener('click', () => { const moved = from?.moved; from = null; if (!moved) set(1); });
  if (ctx.flags.get('open') || ctx.revisit) set(1); else { set(0); ctx.need(S.need); point(ctx, () => hnd); }
});

/* ---------------------------------------------------------------- A3 lookApp ----------------------------------------- */
const crowded = (A, { small = false } = {}) => {
  const H = A.home;
  return `<div class="cr" data-small="${small}"><div class="cr-top"><span class="cr-logo">${I.logo}<b>${esc(A.name)}</b></span>${H.nav.slice(0, small ? 4 : 6).map((t) => `<span>${esc(t)}</span>`).join('')}<span class="rt-search">${I.search}${esc(H.search)}</span></div>
    <div class="cr-ban">${esc(H.banner)}</div><div class="cr-btns">${H.buttons.map((t, i) => `<span data-b="${i}">${esc(t)}</span>`).join('')}</div>
    <div class="cr-tiles">${H.tiles.map(([n, t], i) => `<div data-t="${i}"><b>${esc(n)}</b>${esc(t)}</div>`).join('')}</div>
    <div class="cr-list">${table(A, A.rows.slice(0, 4), small ? ['s', 'st'] : ['s', 'd', 'st'])}</div>
    <div class="cr-chart"><b>${esc(H.chart)}</b><span class="cr-bars">${[42, 68, 30, 82, 55, 96, 68, 82].map((v) => `<i data-v="${v}"></i>`).join('')}</span></div>
    <div class="cr-none"><b>${esc(H.late)}</b><em>${esc(H.none)}</em></div></div>`;
};
export const lookApp = base((s) => [s.wordsLead, s.words5.map((w) => [w.label, w.q])], (ctx) => {
  const S = ctx.screen, A = ctx.content.app, W = S.words5;
  const seen = new Set(ctx.flags.get('seen') || []);
  const body = el(`<div class="u u-look"><div class="lk-screen" data-m="wait">${crowded(A)}<button type="button" class="lk-cover" aria-label="${esc(S.cover)}" disabled></button>${W.map((w, i) => `<span class="lk-lit" data-i="${i}"><b>${i + 1}</b></span>`).join('')}</div><div class="lk-foot" aria-live="polite"></div></div>`);
  stage(ctx, 'lookApp', body);
  const scr = $(body, '.lk-screen'), foot = $(body, '.lk-foot'), cov = $(body, '.lk-cover');
  const mode = (m) => { scr.dataset.m = m; cov.disabled = m !== 'hidden'; };
  const start = () => {
    mode('wait'); foot.innerHTML = `<button type="button" class="u-btn u-main lk-go">${esc(S.start)}</button><span>${esc(S.stays)}</span>`;
    $(foot, '.lk-go').addEventListener('click', () => {
      mode('show'); foot.innerHTML = `<span class="lk-time"><i></i></span><span>${esc(S.watching)}</span>`;
      setTimeout(() => { if (!scr.isConnected) return; mode('hidden'); setLead(ctx, S.where); foot.innerHTML = `<span>${esc(S.gone)}</span>`; }, 2000);
    });
  };
  cov.addEventListener('click', (e) => {
    const r = scr.getBoundingClientRect(), k = r.width / scr.offsetWidth;
    const at = e.detail === 0 ? [scr.offsetWidth / 2, scr.offsetHeight / 2] : [(e.clientX - r.left) / k, (e.clientY - r.top) / k];
    const dot = ([x, y], me) => { const d = h('span', { class: 'lk-dot', dataset: { me: String(!!me) } }, me ? h('b', {}, S.you) : null); d.style.left = x + 'px'; d.style.top = y + 'px'; if (x > 1040) d.dataset.flip = 'true'; scr.append(d); };
    [[180, 58], [1050, 92], [520, 142], [840, 250]].forEach((p) => dot(p));
    dot(at, true); mode('marked'); setLead(ctx, S.marked);
    foot.innerHTML = `<p class="u-key">${esc(S.verdict)}</p><button type="button" class="u-btn u-main lk-words">${esc(S.toWords)}</button>`;
    $(foot, '.lk-words').addEventListener('click', words);
  });
  const words = () => {
    ctx.flags.set('looked', true); $$(scr, '.lk-dot').forEach((d) => d.remove());
    mode('words'); setLead(ctx, S.wordsLead);
    foot.replaceChildren(el(`<div class="lk-row">${W.map((w, i) => `<button type="button" data-i="${i}" aria-pressed="false"><b><i>${i + 1}</i>${esc(w.label)}</b><span>${esc(w.q)}</span></button>`).join('')}</div>`));
    const paint = (now) => {
      $$(foot, 'button').forEach((x, i) => { x.dataset.on = String(seen.has(i)); x.setAttribute('aria-pressed', String(i === now)); });
      $$(scr, '.lk-lit').forEach((x, i) => { x.dataset.on = String(i === now || (now == null && seen.size === W.length)); });
      if (seen.size === W.length) finish(ctx);
    };
    $$(foot, 'button').forEach((x, i) => x.addEventListener('click', () => { seen.add(i); ctx.flags.set('seen', [...seen]); paint(i); }));
    paint(null);
  };
  ctx.need(S.need);
  if (ctx.revisit) W.forEach((_, i) => seen.add(i));
  if (ctx.revisit || ctx.flags.get('looked')) words(); else { start(); point(ctx, () => $(foot, '.lk-go')); }
});

/* ---------------------------------------------------------------- A4 wordPin (scored, one try each) ------------------- */
export const wordPin = base((s, { opt }) => [s.lead, s.rounds[0].ask, opt(s.options.map((o) => o.label))], (ctx) => {
  const S = ctx.screen, R = S.rounds;
  const ans = [...(ctx.flags.get('ans') || [])];
  let k = backTo(ctx, R, ans, Math.min(ans.length, R.length - 1));
  const nextRound = () => ({ id: 'nextRound', label: S.next, onClick: () => { k += 1; paint(); opts[0].focus(); } });
  const many = (n, cls) => `<div class="wp-r ${cls}">${'<i></i>'.repeat(n)}</div>`;
  const body = el(`<div class="u u-pin"><div class="wp-said"><span class="wp-n"></span><blockquote></blockquote><div class="wp-mini" aria-hidden="true">${many(1, 'is-top')}${many(6, 'is-btns')}${many(5, 'is-tiles')}${many(3, 'is-cols')}</div></div><div class="wp-ask"><p>${esc(S.question)}</p><div class="wp-words" role="group" aria-label="${esc(S.question)}"></div></div></div>`);
  const opts = S.options.map((o, i) => {
    const b = h('button', { type: 'button', class: 'wp-word', dataset: { id: o.id } }, h('span', {}, o.label));
    b.addEventListener('click', () => {
      if (ans[k] || ctx.revisit) return;
      ans[k] = o.id; ctx.flags.set('ans', [...ans]);
      ctx.answer({ trackingId: R[k].trackingId, response: String.fromCharCode(97 + i), result: o.id === R[k].correct ? 'correct' : 'wrong' });
      paint();
    });
    return b;
  });
  $(body, '.wp-words').append(...opts);
  const f = stage(ctx, 'wordPin', body, { fb: true });
  function paint() {
    const r = R[k], a = ans[k] || (ctx.revisit ? r.correct : null), ok = a === r.correct;
    body.dataset.k = String(k); body.dataset.done = String(!!a);
    $(body, '.wp-n').textContent = fmt(S.count, { n: k + 1, total: R.length });
    $(body, 'blockquote').textContent = `\u201c${r.ask}\u201d`;
    opts.forEach((b) => {
      const id = b.dataset.id; b.setAttribute('aria-disabled', String(!!a)); b.dataset.result = !a ? '' : id === r.correct ? 'correct' : id === a ? 'wrong' : 'off';
      $(b, '.u-tag')?.remove(); if (a && (id === r.correct || id === a)) b.insertAdjacentHTML('beforeend', tag(S, id === r.correct ? 'right' : 'yours'));
    });
    if (a) f.say({ state: ok ? 'correct' : 'wrong', verdict: verdictOf(ctx, ok, true), text: r.feedback[a], actions: k < R.length - 1 ? [nextRound()] : [] }); else $(ctx.zones.main, '.u-fb').hidden = true;
    if (ctx.revisit || (a && k === R.length - 1)) finish(ctx); else ctx.need(S.need);
  }
  paint();
});

/* ---------------------------------------------------------------- B2 windowPick (scored, one try) --------------------- */
export const windowPick = base((s, { opt }) => [s.lead, opt(s.options.map((o) => o.label))], (ctx) => {
  const S = ctx.screen, A = ctx.content.app;
  const win = {
    clear: `<b class="rt-h">${esc(A.add)}</b><div class="wn-err">${esc(S.error)}</div>${field(A.f.subject, S.emptyField, '', 'is-empty')}<span class="rt-btn rt-save is-small wn-save">${esc(A.save)}</span>`,
    move: `<b class="rt-h">${esc(S.typed)}</b><div class="wn-ok">${esc(S.exists)}</div>${field(A.f.status, A.st.open)}<div class="wn-kept">${I.tick}<span>${esc(S.noteAdded)}<b>${esc(S.note)}</b></span></div>`,
    copy: `<b class="rt-h">${esc(A.list)}</b>${table(A, [{ s: S.typed, st: 'open', hot: true }, { s: S.typed, st: 'open', hot: true }, A.rows[1]], ['s', 'st'])}`,
  };
  let pick = null;
  const body = el(`<div class="u u-windows" role="group"></div>`);
  const btns = S.options.map((o) => {
    const b = el(`<button type="button" class="wn" data-id="${o.id}" aria-pressed="false"><span class="wn-win"><span class="wn-bar"><i></i><i></i><i></i></span><span class="wn-in">${win[o.id]}</span></span><span class="wn-cap"><i class="wn-mark"></i><b>${esc(o.label)}</b></span></button>`);
    b.addEventListener('click', () => { if (chosen()) return; pick = o.id; btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b))); check.disabled = false; });
    return b;
  });
  body.append(...btns);
  const chosen = () => ctx.flags.get('a') || (ctx.revisit ? S.options.find((o) => o.correct).id : null);
  const check = checkButton(ctx.ui, ctx.ui.buttons.check, () => {
    if (!pick || chosen()) return; ctx.flags.set('a', pick);
    const i = S.options.findIndex((o) => o.id === pick);
    ctx.answer({ trackingId: S.tracking[0].id, response: String.fromCharCode(97 + i), result: S.options[i].correct ? 'correct' : 'wrong' }); paint();
  }, ctx.ui.checkWhy.one || S.need);
  const f = stage(ctx, 'windowPick', body, { fb: true, dock: check });
  function paint() {
    const a = chosen();
    if (!a) { ctx.need(S.need); return; }
    check.hidden = true;
    btns.forEach((b, i) => { const o = S.options[i]; b.setAttribute('aria-disabled', 'true'); b.setAttribute('aria-pressed', String(o.id === a)); b.dataset.result = o.correct ? 'correct' : o.id === a ? 'wrong' : 'off'; $(b, '.u-tag')?.remove(); if (o.correct || o.id === a) $(b, '.wn-win').insertAdjacentHTML('beforeend', tag(S, o.correct ? 'right' : 'yours')); });
    const o = S.options.find((x) => x.id === a);
    f.say({ state: o.correct ? 'correct' : 'wrong', verdict: verdictOf(ctx, !!o.correct, true), text: o.why });
    finish(ctx);
  }
  paint();
});

/* ---------------------------------------------------------------- B4 realityNote -------------------------------------- */
export const realityNote = base((s) => [s.lead, s.tries[0].do, s.tries[0].q, s.yes, s.no, s.peek], (ctx) => {
  const S = ctx.screen, Q = S.tries, N = ctx.content.note;
  let v = [...(ctx.flags.get('v') || [])]; // true = it tells me
  const demo = typed(ctx, N.toolKey) === N.exampleTool;
  let peek = demo;
  const body = el(`<div class="u u-real"><div class="re-card" aria-live="polite"><p class="re-n"></p><p class="re-s"></p><p class="re-peek"></p><p class="re-q"></p><div class="re-btns"></div><div class="re-more"></div></div>
    <div class="u-sheet re-note"><header><b>${esc(N.title)}</b><span class="re-f">${esc(N.part)}</span></header><div class="re-cols"><span>${esc(N.cols.what)}</span><span>${esc(N.cols.where)}</span></div><div class="re-rows"></div></div></div>`);
  stage(ctx, 'realityNote', body);
  const save = () => {
    ctx.flags.set('v', v);
    const f = v.map((ok, i) => (ok ? null : Q[i])).filter(Boolean);
    N.findingKeys.forEach((key, i) => ctx.store.set(key, f[i] ? `${f[i].finding} (${f[i].where})` : ''));
  };
  const say = (ok) => { if (v.length >= Q.length) return; v = [...v, ok]; peek = demo; save(); paint(!ok); };
  function paint(fresh = false) {
    const k = v.length, end = k >= Q.length, found = v.map((ok, i) => (ok ? null : i)).filter((x) => x != null);
    $(body, '.re-card').dataset.end = String(end); setLead(ctx, end ? (found.length ? S.endLead : S.endLeadNone) : demo ? S.exampleLead : S.lead);
    $(body, '.re-n').textContent = end ? S.end : fmt(demo ? S.countExample : S.count, { n: k + 1, total: Q.length });
    $(body, '.re-s').textContent = end ? (found.length === 0 ? S.endNone : found.length === 1 ? S.endOne : fmt(S.endLine, { n: found.length })) : Q[k].do;
    $(body, '.re-q').textContent = end ? '' : Q[k].q; $(body, '.re-peek').replaceChildren(...(!end && peek ? [h('b', {}, S.peekLabel + ' '), Q[k].tracker] : []));
    const btns = $(body, '.re-btns'), more = $(body, '.re-more');
    btns.replaceChildren(...(end ? [] : [[S.yes, true], [S.no, false]].map(([t, ok]) => h('button', { type: 'button', class: 'u-btn re-b', dataset: { v: ok ? 'yes' : 'no' }, onclick: () => say(ok) }, t))));
    more.replaceChildren(...[
      !end && !peek ? h('button', { type: 'button', class: 'u-link', dataset: { action: 'peek' }, onclick: () => { peek = true; paint(); } }, S.peek) : null,
      k ? h('button', { type: 'button', class: 'u-link', dataset: { action: 'undo' }, onclick: () => { v = v.slice(0, -1); peek = demo; save(); paint(); } }, S.undo) : null].filter(Boolean));
    const show = found.slice(end ? 0 : -3), rows = Math.max(3, show.length);
    $(body, '.re-note').dataset.end = String(end); $(body, '.re-f').textContent = found.length ? `${N.part}: ${found.length}` : N.part;
    $(body, '.re-rows').innerHTML = Array.from({ length: rows }, (_, i) => { const q = Q[show[i]]; return `<div class="re-row" data-new="${fresh && i === show.length - 1}">${q ? `<span>${esc(q.finding)}</span><span>${esc(q.where)}</span>` : ''}</div>`; }).join('');
    if (end) finish(ctx); else ctx.need(S.need);
  }
  if (ctx.revisit && !v.length) v = [true, false, false, false, false, false];
  paint();
});

/* ---------------------------------------------------------------- C1 diffGame ----------------------------------------- */
export const diffGame = base((s) => [s.lead, s.before, s.afterLabel, s.asked, s.changes.map((c) => c.text), s.keyLine], (ctx) => {
  const S = ctx.screen, A = ctx.content.app, C = S.changes;
  let seq = [...(ctx.flags.get('seq') || [S.first])]; // the first change is marked, so the learner sees what a find looks like
  const rev = [...A.rows].reverse().slice(0, 4);
  const hs = (id, inner = '', cls = '') => `<button type="button" class="hs hs-${id} ${cls}" data-id="${id}" aria-label="${esc(C.find((c) => c.id === id).spot)}">${inner}</button>`;
  const body = el(`<div class="u u-diff"><div class="df-top"><b>${esc(S.before)}</b><b>${esc(S.afterLabel)} <q>${esc(S.asked)}</q></b></div>
    <div class="df-pair"><div class="df-win"><header class="rt-hd"><b class="rt-h">${esc(A.list)}</b><span class="rt-btn rt-save is-small">${esc(A.add)}</span></header>${table(A, A.rows, ['s', 'd', 'st'])}</div>
    <div class="df-win df-new"><header class="rt-hd"><b class="rt-h">${esc(A.list)}</b></header><div class="nw-head"><span>${esc(A.cols.s)}</span><span>${esc(A.cols.st)}</span></div><div class="nw-rows">${rev.map((r) => `<div class="nw-row"><b>${esc(r.s)}</b><span>${esc(A.st[r.st])}</span></div>`).join('')}</div><span class="nw-submit">${esc(S.submit)}</span><span class="nw-page">${esc(S.page)}</span>
      ${['place', 'order', 'date', 'colour', 'name', 'rows'].map((id) => hs(id)).join('')}</div></div>
    <div class="df-under"><ol class="df-list">${C.map((_, i) => `<li><i>${i + 1}</i><span></span></li>`).join('')}</ol><div class="df-end" aria-live="polite"></div></div></div>`);
  stage(ctx, 'diffGame', body);
  const end = $(body, '.df-end');
  const showBtn = h('button', { type: 'button', class: 'u-btn', dataset: { action: 'showOne' }, onclick: () => { const c = C.find((x) => !seq.includes(x.id)); if (c) find(c.id); } }, S.show);
  let line = '';
  const find = (id) => { if (seq.includes(id)) return; seq = [...seq, id]; ctx.flags.set('seq', seq); line = ''; paint(); };
  $$(body, '.hs').forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); const id = b.dataset.id; find(id === 'name' && seq.includes('name') ? 'place' : id); }));
  $(body, '.df-new').addEventListener('click', () => { if (seq.length < C.length) { line = S.same; paint(); } });
  function paint() {
    $$(body, '.hs').forEach((b) => { const i = seq.indexOf(b.dataset.id); if (i >= 0) b.dataset.found = String(i + 1); else delete b.dataset.found; });
    $$(body, '.df-list li').forEach((li, i) => { const c = C.find((x) => x.id === seq[i]); li.dataset.on = String(!!c); $(li, 'span').textContent = c ? c.text : ''; });
    const all = seq.length === C.length;
    end.replaceChildren(all ? h('p', { class: 'u-key' }, S.keyLine) : h('p', { class: 'df-count' }, fmt(S.count, { n: seq.length, total: C.length }), line ? h('span', {}, line) : null), all ? '' : showBtn);
    if (all) finish(ctx); else ctx.need(S.need);
  }
  if (ctx.revisit) seq = C.map((c) => c.id);
  paint();
});

/* ---------------------------------------------------------------- C2 promptCut ---------------------------------------- */
export const promptCut = base((s) => [s.lead, s.paperTitle, s.lines.map((l) => l.t.replace(/\[\w+\|(.*?)\]/g, '$1')), s.replies.whole.say, s.replies.whole.line], (ctx) => {
  const S = ctx.screen;
  const seen = new Set(ctx.flags.get('seen') || []);
  let now = '';
  const part = (id, t) => `<button type="button" class="pr-l" data-id="${id}" aria-pressed="false"><span>${esc(t)}</span></button>`;
  const line = (t) => { const m = /^(.*?)\[(\w+)\|(.*?)\](.*)$/.exec(t); return m ? esc(m[1]) + part(m[2], m[3]) + esc(m[4]) : esc(t); };
  const body = el(`<div class="u u-cut"><div class="u-sheet pr-paper"><span class="u-clip"></span><b class="pr-h">${esc(S.paperTitle)}</b>${S.lines.map((l) => `<p class="${l.in ? 'pr-in' : ''}">${line(l.t)}</p>`).join('')}</div>
    <div class="rp"><header><i></i>${esc(S.tool)}</header><div class="rp-body" aria-live="polite"></div></div></div>`);
  stage(ctx, 'promptCut', body);
  const paint = () => {
    const r = S.replies[now || 'whole'];
    $(body, '.rp').dataset.ok = String(!now);
    $(body, '.rp-body').innerHTML = `<p class="rp-t">${esc(r.say)}</p>${r.rows ? `<ul>${r.rows.map(([a, b]) => `<li><span>${esc(a)}</span>${b ? `<b>${esc(b)}</b>` : ''}</li>`).join('')}</ul>` : `<p class="rp-blob">${esc(r.text)}</p>`}<p class="rp-note">${esc(r.line)}</p>`;
    $$(body, '.pr-l').forEach((b) => { b.setAttribute('aria-pressed', String(b.dataset.id === now)); b.dataset.seen = String(seen.has(b.dataset.id)); });
    if (seen.size) setLead(ctx, seen.size >= S.minSeen ? S.doneLead : fmt(S.moreLead, { n: seen.size, total: S.minSeen }));
    if (seen.size >= S.minSeen) finish(ctx); else ctx.need(S.need);
  };
  $$(body, '.pr-l').forEach((b) => b.addEventListener('click', () => { now = now === b.dataset.id ? '' : b.dataset.id; seen.add(b.dataset.id); ctx.flags.set('seen', [...seen]); paint(); }));
  if (ctx.revisit) $$(body, '.pr-l').forEach((b) => seen.add(b.dataset.id));
  paint();
  if (!seen.size) point(ctx, () => $(body, '.pr-l'));
});

/* ---------------------------------------------------------------- C3 slipGap (scored, one try each) ------------------- */
export const slipGap = base((s, { opt }) => [s.lead, s.rounds[0].before, s.rounds[0].after, opt(s.options.map((o) => o.label))], (ctx) => {
  const S = ctx.screen, R = S.rounds;
  const ans = [...(ctx.flags.get('ans') || [])];
  let k = backTo(ctx, R, ans, Math.min(ans.length, R.length - 1)), pick = null;
  const nextRound = () => ({ id: 'nextRound', label: S.next, onClick: () => { k += 1; pick = null; paint(); } });
  const check = checkButton(ctx.ui, ctx.ui.buttons.check, () => {
    if (!pick || ans[k]) return; ans[k] = pick; ctx.flags.set('ans', [...ans]);
    ctx.answer({ trackingId: R[k].trackingId, response: String.fromCharCode(97 + S.options.findIndex((o) => o.id === pick)), result: pick === R[k].correct ? 'correct' : 'wrong' }); paint();
  }, ctx.ui.checkWhy.one || S.need);
  const body = el(`<div class="u u-slip"><div class="sl-paper"><header>${esc(S.head)}<span class="sl-n"></span></header><div class="sl-lines"></div></div><div class="sl-strips" role="group"></div></div>`);
  const strips = S.options.map((o) => { const b = h('button', { type: 'button', class: 'sl-strip', dataset: { id: o.id } }, h('span', {}, o.label)); b.addEventListener('click', () => { if (ans[k] || ctx.revisit) return; pick = pick === o.id ? null : o.id; paint(); }); return b; });
  $(body, '.sl-strips').append(...strips);
  const f = stage(ctx, 'slipGap', body, { fb: true, dock: check });
  function paint() {
    const r = R[k], a = ans[k] || (ctx.revisit ? r.correct : null), ok = a === r.correct, inSlot = a || pick;
    $(body, '.sl-n').textContent = fmt(S.count, { n: k + 1, total: R.length });
    const p = (t) => `<p>${esc(t)}</p>`;
    const lab = (id) => esc(S.options.find((o) => o.id === id).label);
    $(body, '.sl-lines').innerHTML = `${r.before.map(p).join('')}<div class="sl-slot" data-full="${!!inSlot}" data-result="${a ? (ok ? 'correct' : 'wrong') : ''}">${inSlot ? `<span>${lab(inSlot)}</span>` : `<em>${esc(S.slot)}</em>`}</div>${r.after.map(p).join('')}`;
    strips.forEach((b) => { const id = b.dataset.id; b.hidden = !r.show.includes(id); b.dataset.used = String(id === inSlot); b.setAttribute('aria-pressed', String(id === inSlot)); b.setAttribute('aria-disabled', String(!!a)); b.dataset.result = !a ? '' : id === r.correct ? 'correct' : id === a ? 'wrong' : 'off'; $(b, '.u-tag')?.remove(); if (a && (id === r.correct || id === a)) b.insertAdjacentHTML('beforeend', tag(S, id === r.correct ? 'right' : 'yours')); });
    check.disabled = !pick; check.hidden = !!a;
    if (a) f.say({ state: ok ? 'correct' : 'wrong', verdict: verdictOf(ctx, ok, true), text: r.feedback[a], actions: k < R.length - 1 ? [nextRound()] : [] }); else $(ctx.zones.main, '.u-fb').hidden = true;
    if (ctx.revisit || (a && k === R.length - 1)) finish(ctx); else ctx.need(S.need);
  }
  paint();
});

/* ---------------------------------------------------------------- C4 reportPick (scored, two Checks) ------------------ */
export const reportPick = base((s, { opt }) => [s.lead, opt(s.options.map((o) => [o.problem, o.where, o.sev]))], (ctx) => {
  const S = ctx.screen, D = S.options, right = D.filter((d) => d.correct).map((d) => d.id);
  const st = ctx.revisit && !ctx.flags.get('st') ? { on: right, checks: 2, ok: true } : { on: [], checks: 0, ok: false, ...(ctx.flags.get('st') || {}) };
  const isFin = () => st.ok || st.checks >= 2;
  const body = el(`<div class="u u-pick"><div class="u-sheet pk-paper"><span class="u-clip"></span><span class="pk-c w-sr-only" aria-live="polite"></span>
    ${D.map((d, i) => `<button type="button" class="pk-row" data-id="${d.id}" aria-pressed="false"><span class="pk-n">${i + 1}<svg viewBox="0 0 50 40" aria-hidden="true"><path d="M27 4C12 2 3 11 4 21s12 16 24 14 19-10 17-19S33 4 20 6"/></svg></span><span>${esc(d.problem)}</span><span>${esc(d.where)}</span><span class="pk-s" data-s="${d.sev[0]}">${esc(d.sev)}</span><i class="pk-ok">${I.tick}</i></button>`).join('')}<p class="pk-key">${S.sevKey.map(([n, t]) => `<span><b>${esc(n)}:</b> ${esc(t)}</span>`).join('')}</p></div></div>`);
  const check = checkButton(ctx.ui, ctx.ui.buttons.check, () => {
    const hit = st.on.filter((x) => right.includes(x)).length, ok = hit === right.length;
    st.checks += 1; st.ok = ok; const last = isFin(), miss = D.find((d) => !d.correct && st.on.includes(d.id));
    if (last) { ctx.answer({ trackingId: S.tracking[0].id, response: st.on.map((id) => D.findIndex((d) => d.id === id)).sort().map((i) => String.fromCharCode(97 + i)).join(','), result: ok ? 'correct' : 'wrong' }); }
    if (!last) st.on = st.on.filter((x) => right.includes(x));
    ctx.flags.set('st', { ...st }); if (!last) ctx.secondTry(); paint(ok ? 'correct' : last ? 'shown' : 'retry', hit, miss);
  }, S.whyCheck);
  const f = stage(ctx, 'reportPick', body, { fb: true, dock: check });
  if (!ctx.revisit && st.checks === 1 && !st.ok) queueMicrotask(() => ctx.secondTry()); // (back in the middle of the second try)
  $$(body, 'button.pk-row').forEach((b) => b.addEventListener('click', () => {
    if (isFin()) return; const id = b.dataset.id;
    if (st.on.includes(id)) st.on = st.on.filter((x) => x !== id); else if (st.on.length < S.pick) st.on = [...st.on, id]; else return;
    ctx.flags.set('st', { ...st }); paint();
  }));
  function paint(what = isFin() ? (st.ok ? 'correct' : 'shown') : '', hit = 0, miss = D.find((d) => !d.correct && st.on.includes(d.id))) {
    const fin = isFin(); body.dataset.fin = String(fin);
    $$(body, 'button.pk-row').forEach((b) => { const r = right.includes(b.dataset.id); b.dataset.result = !fin ? '' : r ? 'correct' : st.on.includes(b.dataset.id) ? 'wrong' : 'off'; $(b, '.pk-ok').innerHTML = fin && !r ? I.cross : I.tick; b.setAttribute('aria-pressed', String(st.on.includes(b.dataset.id))); b.setAttribute('aria-disabled', String(fin || (!st.on.includes(b.dataset.id) && st.on.length >= S.pick))); });
    $(body, '.pk-c').textContent = fin ? '' : fmt(S.count, { n: st.on.length, total: S.pick });
    check.disabled = st.on.length !== S.pick; check.hidden = fin;
    if (what) f.say({ state: what === 'correct' ? 'correct' : 'wrong', verdict: verdictOf(ctx, what === 'correct', what === 'shown'), text: `${what !== 'correct' && miss ? miss.off + ' ' : ''}${fmt(S.feedback[what], { n: hit })}` }); else $(ctx.zones.main, '.u-fb').hidden = true;
    if (fin) finish(ctx); else ctx.need(S.need);
  }
  paint();
  if (!st.on.length) point(ctx, () => $(body, '.pk-row[data-id="r7"]'), false);
});

/* ---------------------------------------------------------------- C6 cardBox (two practice questions, one scored) ------ */
export const cardBox = base((s, { opt }) => [s.lead, s.from, s.practice[0].q, opt(s.options.map((o) => o.label)), s.box], (ctx) => {
  const S = ctx.screen, C = S.cards;
  const Q = [...S.practice.map((p) => ({ ...p })), { q: S.q, correct: S.options.find((o) => o.correct).id, scored: true }];
  const st = ctx.revisit ? { k: 3, a: ctx.flags.get('st')?.a || 'language', lib: false } : { k: 0, a: '', lib: false, ...(ctx.flags.get('st') || {}) }; // k: the question (3 = the box is open)
  let out = null, note = '', missed = [];
  const save = () => { if (!ctx.revisit) ctx.flags.set('st', { ...st }); };
  const body = h('div', { class: 'u u-box' });
  stage(ctx, 'cardBox', body);
  const said = (left, o) => { left.append(h('div', { class: 'w-float w-frame-fb u-said' }, ctx.zones.band)); ctx.zones.setFeedback(o); };
  const card = (c) => {
    const e = el(`<article class="bx-open"><header><b>${esc(c.name)}</b><button type="button" class="u-btn bx-copy">${esc(S.copy)}</button></header><p class="bx-when"><b>${esc(S.when)}</b> ${esc(c.when)}</p><div class="bx-p">${c.prompt.map((t) => `<p>${esc(t)}</p>`).join('')}</div></article>`);
    $(e, '.bx-copy').addEventListener('click', (ev) => { const t = c.prompt.join('\n\n'), b = ev.currentTarget; const ok = () => { b.textContent = S.copied; setTimeout(() => { if (b.isConnected) b.textContent = S.copy; }, 2500); }; navigator.clipboard?.writeText(t).then(ok, ok) ?? ok(); });
    return e;
  };
  const draw = (id) => {
    const q = Q[st.k];
    if (q.scored) {
      st.a = id; const i = S.options.findIndex((o) => o.id === id);
      ctx.answer({ trackingId: S.tracking[0].id, response: String.fromCharCode(97 + i), result: id === q.correct ? 'correct' : 'wrong' });
      st.k = 3; out = q.correct; save(); paint(); return;
    }
    if (id !== q.correct) { missed.push(id); note = id === 'polish' ? q.wrongLast : fmt(q.wrong, { card: C.find((c) => c.id === id).name }); paint(); return; }
    out = id; note = ''; missed = []; paint();
  };
  function paint() {
    const lib = st.k >= Q.length, q = Q[Math.min(st.k, Q.length - 1)]; ctx.scoreOf(q.scored && !st.lib ? S.tracking[0].id : null); // (only the last question is scored)
    const left = el(`<div class="bx-left"><div class="bx-q"><span>${esc(S.from)}</span><b>${esc(q.q)}</b></div></div>`);
    if (!st.lib) left.prepend(el(`<p class="bx-n">${esc(fmt(S.countLine, { n: Math.min(st.k + 1, Q.length), total: Q.length }))}</p>`));
    if (st.lib) {
      left.replaceChildren(el(`<b class="bx-all">${esc(S.all)}</b>`), h('div', { class: 'bx-tabs', role: 'group', 'aria-label': S.all }, C.map((c) => h('button', { type: 'button', dataset: { id: c.id }, 'aria-pressed': String(c.id === out), onclick: () => { out = c.id; paint(); } }, c.name))));
      body.replaceChildren(left, card(C.find((c) => c.id === out)));
      body.dataset.mode = 'open'; ctx.zones.main.querySelector('h1').textContent = S.libTitle; setLead(ctx, S.libLead); finish(ctx); return;
    }
    if (lib) {
      const ok = st.a === q.correct;
      said(left, { state: ok ? 'correct' : 'wrong', verdict: verdictOf(ctx, ok, true), text: ok ? S.feedback.correct : `${fmt(S.chose, { card: C.find((c) => c.id === st.a)?.name || '' })} ${S.feedback.wrong}`,
        actions: [{ id: 'library', label: S.openAll, onClick: () => { st.lib = true; save(); paint(); } }] });
      body.replaceChildren(left, card(C.find((c) => c.id === out)));
      body.dataset.mode = 'open'; setLead(ctx, S.endLead); finish(ctx); return;
    }
    setLead(ctx, S.lead);
    if (out) {
      said(left, { state: 'correct', verdict: verdictOf(ctx, true), text: q.right, actions: [{ id: 'nextQ', label: S.next, onClick: () => { st.k += 1; out = null; note = ''; save(); paint(); } }] });
      body.replaceChildren(left, card(C.find((c) => c.id === out))); body.dataset.mode = 'open'; ctx.need(S.need); return;
    }
    if (note) said(left, { state: 'wrong', verdict: verdictOf(ctx, false), text: note });
    const box = el(`<div class="bx"><div class="bx-back"></div>${[...C].reverse().map((c) => `<div class="bx-card" data-i="${C.indexOf(c)}"><button type="button" data-id="${c.id}" ${missed.includes(c.id) ? 'disabled' : ''}>${esc(c.name)}</button></div>`).join('')}<div class="bx-front"><b>${esc(S.box)}</b></div></div>`);
    $$(box, '.bx-card button').forEach((b) => b.addEventListener('click', () => draw(b.dataset.id)));
    body.replaceChildren(left, box); body.dataset.mode = 'box'; ctx.need(S.need);
  }
  if (st.k >= Q.length) out = Q[2].correct;
  paint();
  if (!st.k && !out) point(ctx, () => $(body, '.bx-card[data-i="3"] button'), false);
});

/* ---------------------------------------------------------------- D1 driftApp ----------------------------------------- */
export const driftApp = base((s) => [s.lead, s.views[0].title, s.views[0].hit, s.keyLine], (ctx) => {
  const S = ctx.screen, A = ctx.content.app, V = S.views;
  const T = [...(ctx.flags.get('t') || [])];
  const body = h('div', { class: 'u u-drift' });
  stage(ctx, 'driftApp', body);
  let t0 = 0;
  const b = (v, t, hit) => `<button type="button" class="dr-b ${hit ? 'dr-' + v.id : 'dr-other'}" data-hit="${!!hit}">${esc(t)}</button>`;
  const go = () => {
    const k = T.length, v = V[k];
    const acts = `<div class="dr-act">${v.id === 'upd' ? b(v, v.hit, true) + v.others.map((t) => b(v, t)).join('') : v.id === 'sub' ? b(v, v.hit, true) + v.others.map((t) => b(v, t)).join('') : v.others.map((t) => b(v, t)).join('') + b(v, v.hit, true)}</div>`;
    body.replaceChildren(el(`<div><div class="dr-form" data-v="${v.id}" ${v.lang ? `lang="${v.lang}"` : ''}><b class="rt-h">${esc(v.title)}</b>${v.f.map(([l, t], i) => field(l, t, '', i ? '' : 'wide')).join('')}${acts}</div><div class="dr-foot"><b>${esc(fmt(S.count, { n: k + 1, total: V.length }))}</b><span aria-live="polite">${k ? esc(fmt(S.good, { n: k })) : ''}</span></div></div>`));
    t0 = performance.now(); ctx.need(S.need);
    $$(body, '.dr-b').forEach((x) => x.addEventListener('click', () => {
      if (x.dataset.hit !== 'true') { $$(body, '.dr-b').forEach((y) => { delete y.dataset.no; }); x.dataset.no = 'true'; $(body, '.dr-foot span').textContent = S.wrong; return; }
      T.push(Math.max(.1, (performance.now() - t0) / 1000)); ctx.flags.set('t', T); if (T.length < V.length) go(); else end();
    }));
  };
  const end = () => {
    setLead(ctx, S.endLead);
    body.replaceChildren(el(`<div class="dr-end"><p class="dr-cap">${esc(S.was)}</p><div class="dr-three" data-was="true">${V.map((v) => `<span data-v="${v.id}"><em>${esc(v.title)}</em><u class="dr-b dr-${v.id}">${esc(v.hit)}</u></span>`).join('')}</div>
      <p class="dr-cap">${esc(S.will)}</p><div class="dr-three">${V.map((v, i) => `<span><em>${esc(v.title)}</em><u class="dr-b dr-one">${esc(S.one[i])}</u></span>`).join('')}</div><p class="u-key">${esc(S.keyLine)}</p></div>`));
    finish(ctx);
  };
  if (T.length === V.length || ctx.revisit) end(); else go();
});

/* ---------------------------------------------------------------- E1 resizeApp ---------------------------------------- */
export const resizeApp = base((s) => [s.fit.lead, s.fit.a, s.fit.b], (ctx) => {
  const S = ctx.screen, A = ctx.content.app, F = S.form, WIDE = 1040, PHONE = 330;
  const page = product(A, `<header class="rt-hd"><b class="rt-h">${esc(A.edit)}</b></header><div class="rt-form">${field(A.f.subject, F.subject, '', 'wide')}${field(A.f.category, F.category, I.down)}${field(A.f.due, F.due, I.cal)}${field(A.f.status, F.status, I.down)}${field(A.f.notes, F.notes, '', 'wide')}</div><footer class="rt-foot"><span class="rt-btn rt-quiet">${esc(A.cancel)}</span><span class="rt-btn rt-save">${esc(A.save)}</span></footer>`);
  const phone = `<div class="ph"><header>${I.logo}<b>${esc(A.edit)}</b></header><div class="ph-f">${field(A.f.subject, F.subject)}${field(A.f.category, F.category, I.down)}${field(A.f.due, F.due, I.cal)}${field(A.f.status, F.status, I.down)}${field(A.f.notes, F.notes)}</div><div class="ph-act"><span>${esc(A.save)}</span></div></div>`;
  const body = el(`<div class="u u-resize" data-m="wide"><div class="rz-ghost" aria-hidden="true">${page}</div><div class="rz-win"><div class="rz-page">${page}</div><div class="rz-phone">${phone}</div></div><button type="button" class="rz-h" aria-label="${esc(S.handle)}">${I.sides}</button><div class="rz-say" aria-live="polite"></div></div>`);
  stage(ctx, 'resizeApp', body);
  const hnd = $(body, '.rz-h'), say = $(body, '.rz-say');
  let w = WIDE, from = null;
  const width = (v) => { w = Math.max(PHONE, Math.min(WIDE, v)); body.style.setProperty('--w', w + 'px'); };
  const cut = () => {
    width(PHONE); body.dataset.m = 'cut'; setLead(ctx, S.cut.lead); ctx.flags.set('m', 'cut'); delete body.dataset.drag;
    say.replaceChildren(h('p', { class: 'u-key' }, S.cut.key), h('p', {}, S.cut.text), h('button', { type: 'button', class: 'u-btn u-main', dataset: { action: 'restructure' }, onclick: fit }, S.cut.go));
  };
  const fit = () => {
    width(PHONE); body.dataset.m = 'fit'; setLead(ctx, S.fit.lead); ctx.flags.set('m', 'fit');
    say.innerHTML = `<div><b>${esc(S.fit.a[0])}</b><p>${esc(S.fit.a[1])}</p></div><div><b>${esc(S.fit.b[0])}</b><p>${esc(S.fit.b[1])}</p><span class="rz-mini">${'<i></i>'.repeat(9)}</span></div>`;
    finish(ctx);
  };
  hnd.addEventListener('pointerdown', (e) => { from = { x: e.clientX, w, moved: false }; hnd.setPointerCapture(e.pointerId); body.dataset.drag = 'true'; });
  hnd.addEventListener('pointermove', (e) => { if (!from) return; if (Math.abs(e.clientX - from.x) > 5) from.moved = true; const k = body.getBoundingClientRect().width / body.offsetWidth; width(from.w + (e.clientX - from.x) / k); if (w <= PHONE + 30) { from = null; cut(); } });
  hnd.addEventListener('pointerup', () => { delete body.dataset.drag; });
  hnd.addEventListener('click', () => { const moved = !!from?.moved; from = null; if (!moved && body.dataset.m === 'wide') cut(); });
  hnd.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') { width(w - 120); if (w <= PHONE + 30) cut(); } if (e.key === 'ArrowRight') width(w + 120); });
  ctx.need(S.need); width(WIDE);
  const m = ctx.revisit ? 'fit' : ctx.flags.get('m');
  if (m === 'fit') fit(); else if (m === 'cut') cut(); else point(ctx, () => hnd);
});

/* ---------------------------------------------------------------- E5 wordsApp ----------------------------------------- */
export const wordsApp = base((s) => [s.lead, s.spots.map((x) => x.was)], (ctx) => {
  const S = ctx.screen, A = ctx.content.app, by = Object.fromEntries(S.spots.map((x) => [x.id, x]));
  const mine = { ...(ctx.flags.get('mine') || {}) };
  let open = null;
  const spot = (id) => `<div class="wd-spot is-${id}" data-id="${id}"></div>`;
  const body = el(`<div class="u u-words"><div class="wd"><div class="wd-side" data-s="left"><span class="wd-today">${esc(S.today)}</span><b class="rt-h">${esc(A.add)}</b>${spot('err')}<div class="wd-g">${field(A.f.subject, S.form.subject, '', 'wide')}${field(A.f.category, S.form.category, I.down)}${field(A.f.due, S.form.due, I.cal, 'is-bad')}<div class="wd-inv">${spot('inv')}</div></div>${spot('sub')}</div>
    <div class="wd-side" data-s="right"><b class="rt-h">${esc(A.archive)}</b><div class="wd-empty">${I.box}${spot('non')}</div></div><aside class="wd-ours" hidden aria-live="polite"></aside></div></div>`);
  stage(ctx, 'wordsApp', body);
  const ours = $(body, '.wd-ours');
  const hide = () => { ours.hidden = true; delete $(body, '.wd').dataset.ours; };
  const count = () => Object.keys(mine).filter((k) => mine[k]).length;
  const state = () => { if (count()) setLead(ctx, count() < S.min ? S.oneLead : fmt(S.doneLead, { n: count() })); if (count() >= S.min || ctx.revisit) finish(ctx); else ctx.need(S.need); };
  const paint = (id) => {
    const box = $(body, `.wd-spot[data-id="${id}"]`), t = mine[id];
    box.dataset.mine = String(!!t); delete box.dataset.edit;
    box.replaceChildren(h('button', { type: 'button', class: 'wd-text', onclick: () => edit(id) }, t || by[id].was));
  };
  const edit = (id) => {
    if (open && open !== id) paint(open);
    open = id; hide(); setLead(ctx, fmt(S.editLead, { was: by[id].was }));
    const box = $(body, `.wd-spot[data-id="${id}"]`), ta = h('textarea', { rows: id === 'sub' ? '1' : '2', maxlength: id === 'sub' ? '24' : '110', placeholder: S.hintIn, 'aria-label': by[id].was });
    ta.value = mine[id] || '';
    const go = h('button', { type: 'button', class: 'u-btn u-main wd-go', disabled: ta.value.trim().length < 4, onclick: () => compare(id, ta.value.trim()) }, S.compare);
    ta.addEventListener('input', () => { go.disabled = ta.value.trim().length < 4; });
    ta.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); if (!go.disabled) go.click(); } });
    box.dataset.edit = 'true'; box.replaceChildren(ta, go); ta.focus();
  };
  const compare = (id, t) => {
    mine[id] = t; ctx.flags.set('mine', { ...mine }); paint(id); open = null;
    ours.dataset.over = by[id].side === 'left' ? 'right' : 'left'; ours.hidden = false; $(body, '.wd').dataset.ours = ours.dataset.over;
    ours.replaceChildren(h('b', { class: 'wd-t' }, S.ours), ...by[id].p.map(([k, x]) => h('p', { dataset: { k } }, h('span', {}, x), h('small', {}, S.parts[k]))),
      h('button', { type: 'button', class: 'u-btn', dataset: { action: 'closeOurs' }, onclick: () => { hide(); if (count() < S.min) setLead(ctx, S.nextLead); $(body, `.wd-spot[data-id="${id}"] button`)?.focus(); } }, count() < S.min ? S.closeMore : S.close));
    state();
  };
  S.spots.forEach((x) => paint(x.id));
  state();
  if (!count()) point(ctx, () => $(body, '.is-err'));
});

/* ---------------------------------------------------------------- F1 promptBox ---------------------------------------- */
export const promptBox = base((s) => [s.lead, s.mine, s.box, s.fill, s.add, s.example], (ctx) => {
  const S = ctx.screen, N = ctx.content.note;
  const every = findingsOf(ctx), own = chosenOf(ctx);
  let cur = own, F = own.length ? own.map(partsOf) : S.findings, K = F.map((_, i) => i);
  const get = (i) => ctx.store.get(N.requestKeys[i]) || '';
  let now = K.find((i) => !get(i)) ?? -1, note = '', ex = false, warned = '';
  const parts = () => `<div class="rq-left"><b class="rq-t">${esc(F === S.findings ? S.fallback : S.mine)}</b><div class="rq-cards"></div>${every.length > 3 && !isDemo(ctx) ? `<button type="button" class="u-link" data-action="again">${esc(S.again)}</button>` : ''}</div><div class="rq-box"><header>${esc(S.box)}</header><ol class="rq-lines"></ol><div class="rq-in"></div></div>`;
  const body = el(`<div class="u u-req">${parts()}</div>`);
  stage(ctx, 'promptBox', body);
  const paint = (focus = false) => {
    const re = $(body, '[data-action="again"]'); if (re) re.onclick = () => choose();
    $(body, '.rq-cards').replaceChildren(...F.map((f, i) => h('button', { type: 'button', class: 'rq-card', 'aria-pressed': String(i === now), dataset: { done: String(!!get(i)) }, onclick: () => { now = i; note = ''; ex = false; paint(true); } },
      el(`<i>${get(i) ? I.tick : i + 1}</i>`), h('span', {}, h('b', {}, f.what), f.where ? h('small', {}, f.where) : null))));
    $(body, '.rq-lines').replaceChildren(...F.map((_, i) => { const li = h('li', { dataset: { on: String(!!get(i)), now: String(i === now) } }, h('i', {}, String(i + 1)), h('span', {})); $(li, 'span').textContent = get(i); return li; }));
    const box = $(body, '.rq-in');
    if (now < 0) { box.replaceChildren(h('p', { class: 'u-key' }, S.done)); finish(ctx); return; }
    const ta = h('textarea', { rows: '2', maxlength: String(S.max), placeholder: S.placeholder, 'aria-label': S.fill }); ta.value = warned || get(now);
    const add = h('button', { type: 'button', class: 'u-btn u-main', dataset: { action: 'add' }, disabled: ta.value.trim().length < 8, onclick: () => {
      const t = ta.value.trim(), vague = (/^[\x20-\x7e]*$/.test(t) && t.split(/\s+/).length < 4 && t.length < 24) || (/\b(better|nicer|improve|modern|cleaner|friendlier|prettier)\b/i.test(t) && !/\b(show|say|keep|put|move|mark|open|when|if|add|remove|change|replace|display|hide|warn|tell|after|before)\b/i.test(t));
      if (vague) { note = S.vague; warned = t; ex = false; paint(true); return; }
      ctx.store.set(N.requestKeys[now], t); note = ''; warned = ''; ex = false; now = K.find((i) => !get(i)) ?? -1; paint(true);
    } }, get(now) ? S.update : S.add);
    ta.addEventListener('input', () => { add.disabled = ta.value.trim().length < 8; if (warned) warned = ta.value; });
    box.replaceChildren(h('p', { class: 'rq-fill' }, S.fill), ta, h('div', { class: 'rq-act' }, add, h('button', { type: 'button', class: 'u-link', dataset: { action: 'example' }, onclick: () => { warned = ta.value; ex = !ex; paint(); } }, S.example)),
      ex ? h('p', { class: 'rq-note' }, exampleFor(F[now])) : note ? h('p', { class: 'rq-note', dataset: { k: 'warn' } }, note) : '');
    if (focus) ta.focus({ preventScroll: true });
    if (K.every(get)) finish(ctx); else ctx.need(S.need);
  };
  const exampleFor = (f) => { const i = S.findings.findIndex((x) => x.what === f.what); return i >= 0 ? S.examples[i] : `${S.exampleFrom} ${S.examples[now] || S.examples[0]}`; };
  // more than three findings: first the learner's own choice of three
  const title = (t) => { ctx.zones.main.querySelector('h1').textContent = t; };
  const restOf = (fix) => every.filter((t) => !fix.includes(t)).slice(0, 3);
  // a new choice keeps every request and every reason with its own finding
  const rekey = (keys, was, is) => { const by = Object.fromEntries(was.map((t, i) => [t, ctx.store.get(keys[i]) || ''])); keys.forEach((k, i) => ctx.store.set(k, by[is[i]] || '')); };
  const choose = () => {
    let on = [...cur];
    const go = h('button', { type: 'button', class: 'u-btn u-main', disabled: true, dataset: { action: 'choose' }, onclick: () => { const mine = every.filter((t) => on.includes(t)); ctx.store.set(N.pickKey, mine.join('\n')); if (cur.length) { rekey(N.requestKeys, cur, mine); rekey(N.leftKeys, restOf(cur), restOf(mine)); } cur = mine; note = ''; warned = ''; ex = false; title(S.askTitle); F = mine.map(partsOf); K = F.map((_, i) => i); now = K.find((i) => !get(i)) ?? -1; delete body.dataset.pick; body.innerHTML = parts(); setLead(ctx, S.lead); paint(true); } }, S.pickGo);
    const count = h('span', { class: 'rq-count', 'aria-live': 'polite' }, fmt(S.pickCount, { n: 0 }));
    const cards = every.map((t) => { const f = partsOf(t), b = h('button', { type: 'button', class: 'rq-card rq-pick', 'aria-pressed': 'false', onclick: () => { on = on.includes(t) ? on.filter((x) => x !== t) : on.length < 3 ? [...on, t] : on; sync(); } }, h('i', {}), h('span', {}, h('b', {}, f.what), f.where ? h('small', {}, f.where) : null)); return b; });
    const sync = () => { cards.forEach((b, i) => { const at = on.indexOf(every[i]); b.setAttribute('aria-pressed', String(at >= 0)); b.setAttribute('aria-disabled', String(at < 0 && on.length >= 3)); $(b, 'i').innerHTML = at >= 0 ? I.tick : ''; }); count.textContent = fmt(S.pickCount, { n: on.length }); go.disabled = on.length !== 3; };
    body.dataset.pick = 'true'; body.replaceChildren(h('div', { class: 'rq-all' }, cards), h('div', { class: 'rq-go' }, go, count));
    title(S.instruction); setLead(ctx, S.pickLead); sync(); ctx.need(S.pickNeed);
  };
  if (ctx.revisit) now = -1;
  if (every.length > 3 && !own.length) choose(); else { title(S.askTitle); paint(); if (!K.some(get)) point(ctx, () => $(body, '.rq-in textarea')); }
});

/* ================================================================ the rest of the lesson (24 Dec 2026) =============== */
// the learner's own lines: a labelled field that keeps what is typed under a store key
const typed = (ctx, key) => (ctx.store.get(key) || '').trim();
const cell = (ctx, key, label, ph, on, { max = 140, rows = 2 } = {}) => {
  const e = h('textarea', { class: 'nt-in', rows: String(rows), maxlength: String(max), placeholder: ph, 'aria-label': label, dataset: { key } });
  e.value = ctx.store.get(key) || '';
  e.addEventListener('input', () => { ctx.store.set(key, e.value); on(); });
  return e;
};
// one way through a screen (Noy, 27 Dec 2026): the example learner finds the screen filled in, the learner with a tool of their own only writes
const isDemo = (ctx) => typed(ctx, ctx.content.note.toolKey) === ctx.content.note.exampleTool;
const seed = (ctx, key, text) => { const t = typed(ctx, key); if (isDemo(ctx)) { if (!t && text) ctx.store.set(key, text); } else if (t && t === text) ctx.store.set(key, ''); };
const fillIn = (ctx, trackingId, text) => { if (trackingId && !ctx.revisit) ctx.answer({ trackingId, response: text.slice(0, 250), result: 'neutral' }); };
const copyTo = (b, text, S) => { const was = b.textContent, ok = () => { b.textContent = S.copied; setTimeout(() => { if (b.isConnected) b.textContent = was; }, 2500); }; navigator.clipboard?.writeText(text).then(ok, ok) ?? ok(); };
// every finding of the note, in order: the audit's rows first (they carry a severity), then the six situations
const partsOf = (t) => { const m = /^(.*) \((.*)\)$/.exec(t); return m ? { what: m[1], where: m[2] } : { what: t, where: '' }; };
// the findings the learner fixes: all of them up to three, otherwise the three chosen on F1
const chosenOf = (ctx) => { const all = findingsOf(ctx); if (all.length <= 3) return all; if (isDemo(ctx)) return all.slice(0, 3); const on = typed(ctx, ctx.content.note.pickKey).split('\n').filter((t) => all.includes(t)); return on.length === 3 ? on : ctx.revisit ? all.slice(0, 3) : []; };
const findingsOf = (ctx) => { const N = ctx.content.note; return [...N.auditKeys, ...N.findingKeys].map((k) => typed(ctx, k)).filter(Boolean); };

/* ---------------------------------------------------------------- O4 noteParts: the empty note, its three parts -------- */
export const noteParts = base((s) => [s.lead, s.parts.map((p) => [p.name, p.text])], (ctx) => {
  const S = ctx.screen, N = ctx.content.note;
  const row = `<div class="np-row">${'<i></i>'.repeat(S.cols.length)}</div>`;
  stage(ctx, 'noteParts', el(`<div class="u u-parts"><div class="u-sheet np-paper" aria-hidden="true"><span class="u-clip"></span>
    <div class="np-a"><b>${esc(N.title)}</b><span></span></div>
    <div class="np-b"><div class="np-row np-cols">${S.cols.map((c) => `<b>${esc(c)}</b>`).join('')}</div>${row.repeat(3)}</div>
    <div class="np-c"><u></u><u></u><u></u><u></u></div></div>
    <ol class="np-list">${S.parts.map((p) => `<li><div><b>${esc(p.name)}</b><p>${esc(p.text)}</p></div></li>`).join('')}</ol></div>`));
});

/* ---------------------------------------------------------------- O5 toolPick: my own build, or the example ------------- */
export const toolPick = base((s, { opt }) => [s.lead, s.own.title, s.example.title, opt([s.own.tool, s.own.flow, s.own.text, s.example.text])], (ctx) => {
  const S = ctx.screen, N = ctx.content.note, K = [N.toolKey, N.flowKey];
  let which = ctx.flags.get('which') || '';
  const ready = () => typed(ctx, K[0]).length > 1 && typed(ctx, K[1]).length > 7;
  const send = () => S.tracking.forEach((t, i) => { if (typed(ctx, K[i])) fillIn(ctx, t.id, typed(ctx, K[i])); });
  const ins = [cell(ctx, K[0], S.own.tool, S.own.toolPh, () => state(), { max: 60, rows: 1 }), cell(ctx, K[1], S.own.flow, S.own.flowPh, () => state(), { max: 140, rows: 1 })];
  ins.forEach((e) => e.addEventListener('change', send));
  const card = (k, o, art, act) => h('button', { type: 'button', class: 'tp-card', role: 'radio', dataset: { k, action: act }, onclick: () => choose(k) }, h('i', { class: 'tp-dot', 'aria-hidden': 'true' }), h('span', {}, h('b', { class: 'tp-t' }, o.title), h('span', { class: 'tp-x' }, o.text)), art);
  const cards = [card('own', S.own, h('span', { class: 'tp-i', 'aria-hidden': 'true' }, icon('wrench', { size: 52 })), 'openOwn'), card('example', S.example, el(`<span class="tp-i" aria-hidden="true">${I.logo}</span>`), 'example')];
  const fields = h('div', { class: 'tp-in' }, h('label', {}, h('b', {}, S.own.tool), ins[0]), h('label', {}, h('b', {}, S.own.flow), ins[1]));
  const note = h('p', { class: 'tp-note' }, S.example.note);
  stage(ctx, 'toolPick', h('div', { class: 'u u-tool' }, h('div', { class: 'tp-two', role: 'radiogroup', 'aria-label': S.instruction }, cards), fields, note));
  function choose(w) {
    if (which === w) return;
    which = w; ctx.flags.set('which', w);
    const v = w === 'example' ? [S.example.tool, S.example.flow] : ['', ''];
    K.forEach((k, i) => { ctx.store.set(k, v[i]); ins[i].value = v[i]; });
    if (w === 'example') send();
    paint(); if (w === 'own') ins[0].focus();
  }
  const state = () => { if ((which && ready()) || ctx.revisit) finish(ctx); else ctx.need(which ? S.needOwn : S.need); };
  const paint = () => {
    cards.forEach((c) => c.setAttribute('aria-checked', String(c.dataset.k === which))); fields.hidden = which !== 'own'; note.hidden = which !== 'example';
    setLead(ctx, which === 'own' ? S.own.lead : which ? S.example.lead : S.lead); state();
  };
  paint();
});

/* ---------------------------------------------------------------- B3 fourAsk: four questions before a pixel ------------ */
export const fourAsk = base((s) => [s.lead, s.fields.map((f) => f.label)], (ctx) => {
  const S = ctx.screen;
  S.fields.forEach((f) => seed(ctx, f.store, f.example));
  const all = () => S.fields.every((f) => typed(ctx, f.store).length > 3);
  const ins = S.fields.map((f) => cell(ctx, f.store, f.label, `${S.eg} ${f.example}`, () => paint(), { max: 120 }));
  ins.forEach((e, i) => e.addEventListener('change', () => { if (e.value.trim()) fillIn(ctx, S.fields[i].trackingId, e.value.trim()); }));
  const cards = S.fields.map((f, i) => h('section', { class: 'fa-card' }, h('span', { class: 'fa-i', 'aria-hidden': 'true' }, icon(f.icon, { size: 26 })), h('b', {}, f.label), ins[i]));
  stage(ctx, 'fourAsk', h('div', { class: 'u u-four' }, h('div', { class: 'fa-grid' }, cards)));
  const paint = () => { cards.forEach((c, i) => { c.dataset.on = String(typed(ctx, S.fields[i].store).length > 3); }); if (all() || ctx.revisit) finish(ctx); else ctx.need(S.need); };
  if (isDemo(ctx)) setLead(ctx, S.exampleLead);
  paint(); if (!all()) point(ctx, () => ins[0]);
});

/* ---------------------------------------------------------------- C5 auditRun: run it, paste it, write the rows ------- */
export const auditRun = base((s) => [s.lead, s.steps, s.reportLabel], (ctx) => {
  const S = ctx.screen, N = ctx.content.note, prompt = S.prompt;
  let part = ctx.flags.get('part') || 1;
  const body = h('div', { class: 'u u-audit' });
  stage(ctx, 'auditRun', body);
  const saveRow = (i, r) => { ctx.store.set(N.auditKeys[i], r.what.trim() ? `${r.what.trim()}${r.where.trim() ? ` (${r.where.trim()})` : ''}` : ''); ctx.store.set(N.severityKeys[i], r.sev); };
  const rowOf = (i) => { const t = ctx.store.get(N.auditKeys[i]) || '', m = /^(.*) \((.*)\)$/.exec(t); return { what: m ? m[1] : t, where: m ? m[2] : '', sev: ctx.store.get(N.severityKeys[i]) || '' }; };
  const go = (n) => { part = n; ctx.flags.set('part', n); paint(); };
  const demo = isDemo(ctx), reportText = () => S.example.map((r, i) => `${i + 1}. ${r.what} (${r.where}, ${r.sev.toLowerCase()})`).join('\n');
  seed(ctx, N.reportKey, reportText());
  const given = () => typed(ctx, N.reportKey) === reportText(); // the example report brings its three rows with it
  function one() {
    const copy = h('button', { type: 'button', class: 'u-btn', dataset: { action: 'copy' }, onclick: () => copyTo(copy, prompt.join('\n\n'), S) }, S.copy);
    const next = h('button', { type: 'button', class: 'u-btn u-main', dataset: { action: 'rows' }, onclick: () => { fillIn(ctx, S.tracking[0].id, typed(ctx, N.reportKey)); go(2); } }, S.toRows);
    const paste = cell(ctx, N.reportKey, S.reportLabel, S.reportPh, () => { next.disabled = typed(ctx, N.reportKey).length < 20; }, { max: 4000, rows: 6 });
    next.disabled = typed(ctx, N.reportKey).length < 20;
    const ex = h('button', { type: 'button', class: 'u-link', dataset: { action: 'example' }, onclick: () => { ctx.store.set(N.reportKey, reportText()); go(2); } }, S.useExample);
    body.replaceChildren(h('div', { class: 'u-sheet au-paper' }, h('header', {}, h('b', {}, S.promptTitle), demo ? null : copy), ...prompt.map((p) => h('p', {}, p))),
      h('div', { class: 'au-do', dataset: { demo: String(demo) } }, demo ? null : h('ol', { class: 'au-steps' }, S.steps.map((s, i) => h('li', {}, h('i', {}, String(i + 1)), h('span', {}, s)))), h('label', { class: 'nt-l' }, S.reportLabel), paste, h('div', { class: 'au-act' }, next, demo ? null : ex)));
    setLead(ctx, demo ? S.exampleLead : S.lead);
  }
  function two() {
    if (given()) S.example.filter((r) => r.first).forEach((r, i) => { if (!rowOf(i).what) saveRow(i, demo ? r : { ...r, where: S.exampleTag }); });
    const R = [0, 1, 2].map(rowOf);
    const report = h('div', { class: 'au-report', tabindex: '0', role: 'region', 'aria-label': S.reportLabel }, h('b', {}, S.reportLabel), h('p', {}, typed(ctx, N.reportKey)));
    const rows = R.map((r, i) => {
      const inp = (k, ph) => { const e = h('input', { class: `nt-in au-${k === 'what' ? 'w' : 'p'}`, type: 'text', maxlength: k === 'what' ? '90' : '30', placeholder: ph, 'aria-label': `${ph} ${i + 1}` }); e.value = r[k]; e.addEventListener('input', () => { r[k] = e.value; saveRow(i, r); state(); }); return e; };
      const sev = h('select', { class: 'nt-in au-s', 'aria-label': `${S.sevLabel} ${i + 1}` }, h('option', { value: '' }, S.sevLabel), S.sevs.map((s) => h('option', { value: s }, s))); sev.value = r.sev; sev.addEventListener('change', () => { r.sev = sev.value; saveRow(i, r); state(); });
      return h('li', {}, h('i', {}, String(i + 1)), inp('what', S.whatPh), inp('where', S.wherePh), sev);
    });
    const back = h('button', { type: 'button', class: 'u-link', dataset: { action: 'back' }, onclick: () => go(1) }, S.back);
    body.replaceChildren(report, h('div', { class: 'u-sheet au-rows' }, h('b', { class: 'au-t' }, S.rowsTitle), h('ol', {}, rows), h('div', { class: 'au-act' }, back)));
    setLead(ctx, given() ? (demo ? S.givenLead : S.givenOwn) : S.lead2);
    const state = () => { if (R.some((r) => r.what.trim().length > 5 && r.sev)) finish(ctx); else ctx.need(S.need2); };
    state();
  }
  function paint() { body.dataset.part = String(part); if (part === 1) { one(); ctx.need(S.need); } else two(); if (ctx.revisit) finish(ctx); }
  paint(); if (part === 1) point(ctx, () => $(body, demo ? '[data-action="rows"]' : '[data-action="copy"]'));
});

/* ---------------------------------------------------------------- D2 dressApp: four buttons, four variants (scored) ---- */
export const dressApp = base((s, { opt }) => [s.lead, s.formTitle, opt([s.looks.map((v) => [v.name, v.line]), s.cards.map((b) => b.label)])], (ctx) => {
  const S = ctx.screen, V = S.looks, B = S.cards;
  const st = ctx.revisit && !ctx.flags.get('st') ? { on: Object.fromEntries(B.map((b) => [b.id, b.column])), checks: 1, ok: true } : { on: {}, checks: 0, ok: false, ...(ctx.flags.get('st') || {}) };
  const isFin = () => st.ok || st.checks >= 2;
  let pick = '';
  const rail = V.map((v) => h('button', { type: 'button', class: 'ds-v', 'aria-pressed': 'false', dataset: { id: v.id }, onclick: () => { if (isFin()) return; pick = pick === v.id ? '' : v.id; setLead(ctx, S.lead); paint(); } }, h('span', { class: 'ds-b', dataset: { v: v.id } }, v.name), h('span', { class: 'ds-line' }, v.line)));
  const btns = B.map((b) => h('button', { type: 'button', class: 'ds-b ds-slot', dataset: { id: b.id }, onclick: () => {
    if (isFin()) return;
    if (pick) { Object.keys(st.on).forEach((k) => { if (st.on[k] === pick) delete st.on[k]; }); st.on[b.id] = pick; pick = ''; } else if (st.on[b.id]) delete st.on[b.id]; else { setLead(ctx, S.pickFirst); return; }
    ctx.flags.set('st', { ...st }); paint();
  } }, b.label));
  const check = checkButton(ctx.ui, ctx.ui.buttons.check, () => {
    const bad = B.filter((b) => st.on[b.id] !== b.column), n = B.length - bad.length;
    st.checks += 1; st.ok = !bad.length;
    if (isFin()) { ctx.answer({ trackingId: S.tracking[0].id, response: B.map((b) => `${b.id}.${st.on[b.id]}`).join(','), result: st.ok ? 'correct' : 'wrong' }); st.bad = bad.map((b) => b.id); B.forEach((b) => { st.on[b.id] = b.column; }); } else bad.forEach((b) => delete st.on[b.id]);
    ctx.flags.set('st', { ...st, on: { ...st.on } }); if (!isFin()) ctx.secondTry(); paint(st.ok ? 'correct' : isFin() ? 'shown' : 'retry', n);
  }, S.whyCheck);
  const app = h('div', { class: 'ds-app' }, h('p', { class: 'rt-h' }, S.formTitle), h('p', { class: 'ds-sum' }, S.formText), h('div', { class: 'ds-row' }, btns));
  const f = stage(ctx, 'dressApp', h('div', { class: 'u u-dress' }, h('div', { class: 'ds-rail', role: 'group', 'aria-label': S.railLabel }, rail), app), { fb: true, dock: check });
  if (!ctx.revisit && st.checks === 1 && !st.ok) queueMicrotask(() => ctx.secondTry()); // (back in the middle of the second try)
  function paint(what = isFin() ? (st.ok ? 'correct' : 'shown') : '', n = 0) {
    const fin = isFin(), used = Object.values(st.on);
    rail.forEach((r) => { r.setAttribute('aria-pressed', String(r.dataset.id === pick)); r.dataset.used = String(used.includes(r.dataset.id)); r.setAttribute('aria-disabled', String(fin)); });
    btns.forEach((b) => { const v = st.on[b.dataset.id] || ''; b.dataset.v = v; b.dataset.ready = String(!!pick && !fin); if (fin && st.bad?.includes(b.dataset.id)) b.dataset.tag = S.right; b.setAttribute('aria-disabled', String(fin || (!pick && !v))); b.setAttribute('aria-label', `${b.textContent}${v ? `, ${V.find((x) => x.id === v).name}` : ''}`); });
    check.disabled = used.length !== B.length; check.hidden = fin;
    if (what) f.say({ state: what === 'correct' ? 'correct' : 'wrong', verdict: verdictOf(ctx, what === 'correct', what === 'shown'), text: fmt(S.feedback[what], { n }) }); else $(ctx.zones.main, '.u-fb').hidden = true;
    if (fin) finish(ctx); else ctx.need(S.need);
  }
  paint();
  if (!used0(st)) point(ctx, () => rail[0]);
});
const used0 = (st) => Object.keys(st.on).length;

/* ---------------------------------------------------------------- E2 turnApp: the Arabic screen, turned too fast (scored) */
export const turnApp = base((s, { opt }) => [s.lead, opt(s.options.map((o) => o.label))], (ctx) => {
  const S = ctx.screen, D = S.options, T = S.ar, right = D.filter((d) => d.correct).map((d) => d.id);
  const st = ctx.revisit && !ctx.flags.get('st') ? { on: right, checks: 1, ok: true } : { on: [], checks: 0, ok: false, ...(ctx.flags.get('st') || {}) };
  const isFin = () => st.ok || st.checks >= 2;
  const ar = (t, c = '') => `<span class="${c}" lang="ar" dir="rtl">${esc(t)}</span>`;
  const spot = (id, html) => `<button type="button" class="tn-s is-${id}" data-id="${id}" aria-pressed="false" aria-label="${esc(D.find((d) => d.id === id).label)}"><span class="tn-in">${html}</span><em class="tn-l">${esc(D.find((d) => d.id === id).label)}</em></button>`;
  const body = el(`<div class="u u-turn"><div class="tn-app">
    ${spot('back', `${I.arrow}${ar(T.back)}`)}${spot('logo', `${I.logo}<b>Request tracker</b>`)}
    ${spot('menu', T.menu.map((m, i) => ar(m, i ? '' : 'is-on')).join(''))}
    ${spot('cols', `<span class="tn-r tn-hd">${T.cols.map((c) => ar(c)).join('')}</span>${T.rows.map((r) => `<span class="tn-r">${r.map((c) => ar(c)).join('')}</span>`).join('')}`)}
    ${spot('steps', T.steps.map((s) => ar(s, 'tn-chip')).join(I.arrow))}${spot('phone', `${ar(T.phone)}<b dir="ltr">${esc(T.number)}</b>`)}</div></div>`);
  const check = checkButton(ctx.ui, ctx.ui.buttons.check, () => {
    const hit = st.on.filter((x) => right.includes(x)).length;
    st.checks += 1; st.ok = hit === right.length; const fin = isFin(), miss = D.find((d) => !d.correct && st.on.includes(d.id));
    if (fin) ctx.answer({ trackingId: S.tracking[0].id, response: st.on.map((id) => D.findIndex((d) => d.id === id)).sort().map((i) => String.fromCharCode(97 + i)).join(','), result: st.ok ? 'correct' : 'wrong' });
    else st.on = st.on.filter((x) => right.includes(x));
    ctx.flags.set('st', { ...st }); if (!fin) ctx.secondTry(); paint(st.ok ? 'correct' : fin ? 'shown' : 'retry', hit, miss);
  }, S.whyCheck);
  const f = stage(ctx, 'turnApp', body, { fb: true, dock: check });
  if (!ctx.revisit && st.checks === 1 && !st.ok) queueMicrotask(() => ctx.secondTry()); // (back in the middle of the second try)
  const spots = $$(body, '.tn-s');
  spots.forEach((b) => b.addEventListener('click', () => { if (isFin()) return; const id = b.dataset.id; if (st.on.includes(id)) st.on = st.on.filter((x) => x !== id); else if (st.on.length < right.length) st.on = [...st.on, id]; else return; ctx.flags.set('st', { ...st }); paint(); }));
  function paint(what = isFin() ? (st.ok ? 'correct' : 'shown') : '', n = 0, miss = null) {
    const fin = isFin(); body.dataset.fin = String(fin);
    spots.forEach((b) => { const id = b.dataset.id, on = st.on.includes(id); b.setAttribute('aria-pressed', String(on)); b.dataset.result = !fin ? '' : right.includes(id) ? 'correct' : on ? 'wrong' : 'off'; b.setAttribute('aria-disabled', String(fin || (!on && st.on.length >= right.length))); });
    check.disabled = st.on.length !== right.length; check.hidden = fin;
    if (what) f.say({ state: what === 'correct' ? 'correct' : 'wrong', verdict: verdictOf(ctx, what === 'correct', what === 'shown'), text: what === 'shown' && miss ? miss.off : fmt(S.feedback[what], { n, why: miss?.stay || '' }) }); else $(ctx.zones.main, '.u-fb').hidden = true;
    if (fin) finish(ctx); else ctx.need(S.need);
  }
  paint();
  if (!st.on.length) point(ctx, () => $(body, '.tn-s[data-id="logo"]'), false);
});

/* ---------------------------------------------------------------- E6 detailList: eight small details ------------------- */
export const detailList = base((s, { opt }) => [s.lead, s.yes, s.no, opt(s.details.map((d) => d.text))], (ctx) => {
  const S = ctx.screen, key = ctx.content.note.detailKey;
  const v = [...(ctx.flags.get('v') || (isDemo(ctx) ? S.exampleV : []))];
  const foot = h('p', { class: 'dt-foot', 'aria-live': 'polite' });
  const items = S.details.map(({ text: t, icon: ic }, i) => {
    const mk = (val, label) => h('button', { type: 'button', class: 'dt-b', role: 'radio', 'aria-checked': 'false', dataset: { v: val }, onclick: () => { v[i] = val; ctx.flags.set('v', [...v]); save(); paint(); } }, label);
    return h('li', { class: 'dt-tile' }, icon(ic, { size: 34 }), h('span', { class: 'dt-n', id: `dt-${i}` }, t), h('span', { class: 'dt-two', role: 'radiogroup', 'aria-labelledby': `dt-${i}` }, mk('yes', S.yes), mk('no', S.no)));
  });
  const save = () => ctx.store.set(key, S.details.filter((_, i) => v[i] === 'no').map((d) => d.text).join('; '));
  stage(ctx, 'detailList', h('div', { class: 'u u-detail' }, h('ul', { class: 'dt-tiles' }, items), foot));
  const paint = () => {
    items.forEach((li, i) => $$(li, '.dt-b').forEach((b) => b.setAttribute('aria-checked', String(v[i] === b.dataset.v))));
    const done = S.details.filter((_, i) => v[i]).length, no = v.filter((x) => x === 'no').length;
    foot.textContent = done < S.details.length ? fmt(S.count, { n: done, total: S.details.length }) : no ? fmt(no === 1 ? S.endOne : S.endMany, { n: no }) : S.endNone;
    if (done === S.details.length || ctx.revisit) finish(ctx); else ctx.need(S.need);
  };
  if (isDemo(ctx)) { setLead(ctx, S.exampleLead); save(); }
  paint();
});

/* ---------------------------------------------------------------- F2 noteFinish: what stays, and four sentences -------- */
export const noteFinish = base((s) => [s.lead, s.leftTitle, s.sentTitle, s.fields.slice(3).map((f) => f.label)], (ctx) => {
  const S = ctx.screen, N = ctx.content.note, demo = isDemo(ctx), fix = chosenOf(ctx), own = fix.length ? findingsOf(ctx).filter((t) => !fix.includes(t)).slice(0, 3) : [];
  const none = !!fix.length && !own.length && !demo, rest = own.length ? own : none ? [] : S.exampleLeft; // everything found gets fixed: nothing to leave
  const reason = (f) => { const i = S.fields.indexOf(f); return i < 3 ? (rest[i] && S.reasons[partsOf(rest[i]).what]) || (demo ? '' : f.example) : f.example; };
  const R = S.fields.slice(0, 3), Q = S.fields.slice(3), used = R.slice(0, rest.length), all = [...used, ...Q];
  all.forEach((f) => seed(ctx, f.store, reason(f)));
  const ins = Object.fromEntries(all.map((f, i) => [f.store, cell(ctx, f.store, i < used.length ? `${S.whyLabel} ${rest[i]}` : f.label, i < used.length ? S.whyPh : `${S.eg} ${f.example}`, () => paint(), { max: 140, rows: i < used.length ? 1 : 2 })]));
  all.forEach((f) => ins[f.store].addEventListener('change', () => { const t = ins[f.store].value.trim(); if (t) fillIn(ctx, f.trackingId, t); }));
  const left = h('section', {}, h('b', { class: 'nf-t' }, own.length || none ? S.leftTitle : S.leftExample), none ? h('p', { class: 'nf-none' }, S.leftNone) : h('ol', { class: 'nf-left' }, rest.slice(0, 3).map((t, i) => h('li', {}, h('span', {}, t), ins[R[i].store]))));
  const right = h('section', {}, h('b', { class: 'nf-t' }, S.sentTitle), h('div', { class: 'nf-four' }, Q.map((f) => h('label', {}, h('span', {}, f.label), ins[f.store]))));
  stage(ctx, 'noteFinish', h('div', { class: 'u u-finish' }, h('div', { class: 'u-sheet nf-paper' }, h('span', { class: 'u-clip' }), left, right)));
  setLead(ctx, demo ? S.exampleLead : none ? S.noneLead : S.lead);
  const paint = () => { const ok = (none || used.some((f) => typed(ctx, f.store).length > 5)) && Q.every((f) => typed(ctx, f.store).length > 5); if (ok || ctx.revisit) finish(ctx); else ctx.need(S.need); };
  paint(); if (!all.some((f) => typed(ctx, f.store))) point(ctx, () => ins[all[0].store]);
});

/* ---------------------------------------------------------------- F3 coachAsks: the coach takes the partner's seat ----- */
// after EAI M3 L2 G3 and M4 L3 F2 (COA-07): one button opens the coach here; the same questions stand as a self-check
export const coachAsks = base((s, { opt }) => [s.lead, s.coachText, opt(s.rows.map((r) => r.text))], (ctx) => {
  const S = ctx.screen, ans = { ...(ctx.flags.get('ans') || {}) };
  const ask = h('button', { type: 'button', class: 'u-btn', dataset: { action: 'coachReview' }, onclick: () => { const l = document.querySelector('.w-coach-launcher'); if (l && l.getAttribute('aria-expanded') !== 'true') l.click(); } }, h('span', {}, S.button));
  const rows = S.rows.map((r, i) => {
    const mk = (c, label) => h('button', { type: 'button', class: 'dt-b', role: 'radio', dataset: { v: c }, onclick: () => { ans[r.id] = c; ctx.flags.set('ans', { ...ans }); if (!ctx.revisit) ctx.answer({ trackingId: r.trackingId, response: c === 'yes' ? 'a' : 'b', result: 'neutral' }); paint(); } }, label);
    return h('li', { class: 'dt-row' }, h('span', { id: `ck-${i}` }, r.text), h('span', { class: 'dt-two', role: 'radiogroup', 'aria-labelledby': `ck-${i}` }, mk('yes', S.yes), mk('no', S.no)));
  });
  stage(ctx, 'coachAsks', h('div', { class: 'u u-coach' }, h('section', { class: 'ck-right' }, h('ol', { class: 'dt-list' }, rows)), h('p', { class: 'ck-help' }, h('span', { class: 'ck-face', 'aria-hidden': 'true' }, icon('coach', { size: 48 })), h('span', {}, S.coachText), ask)));
  const paint = () => {
    rows.forEach((li, i) => $$(li, '.dt-b').forEach((b) => b.setAttribute('aria-checked', String(ans[S.rows[i].id] === b.dataset.v))));
    if (S.rows.every((r) => ans[r.id])) setLead(ctx, S.rows.some((r) => ans[r.id] === 'no') ? S.someNo : S.allYes);
    if (S.rows.every((r) => ans[r.id]) || ctx.revisit) finish(ctx); else ctx.need(S.need);
  };
  paint(); if (!Object.keys(ans).length) point(ctx, () => rows[0].querySelector('.dt-b'), false);
});

/* ---------------------------------------------------------------- F4 packHome: to the home practice -------------------- */
export const packHome = base((s, { opt }) => [s.lead, s.steps.map((x) => [x.name, x.text]), opt([s.copyNote, s.copyPolish, s.open])], (ctx) => {
  const S = ctx.screen, N = ctx.content.note, get = (k) => typed(ctx, k);
  // the copied note stands under the home practice page's own four headings, every request and reason beside its finding
  const text = () => {
    const all = findingsOf(ctx), fix = chosenOf(ctx), rest = all.filter((t) => !fix.includes(t)), left = rest.length || !isDemo(ctx) ? rest : N.exampleLeft;
    const sev = (t) => { const k = N.auditKeys.findIndex((x) => get(x) === t); return k >= 0 && get(N.severityKeys[k]) ? `, ${get(N.severityKeys[k]).toLowerCase()}` : ''; };
    const part = (n, t, L) => (L.filter(Boolean).length ? ['', `${n}. ${t}`, ...L.filter(Boolean)] : []);
    return [`${N.title}: ${get(N.toolKey)}`, get(N.flowKey), ...N.userRows.map((u) => (get(u.key) ? `${u.label} ${get(u.key)}` : '')).filter(Boolean),
      ...part(1, S.t.report, [get(N.reportKey)]), ...part(2, S.t.requests, fix.map((t, i) => `- ${t}${sev(t)}${get(N.requestKeys[i]) ? `\n  ${S.t.request}: ${get(N.requestKeys[i])}` : ''}`)),
      ...part(3, S.t.left, left.map((t, i) => `- ${t}${sev(t)}${i < 3 && get(N.leftKeys[i]) ? `: ${get(N.leftKeys[i])}` : ''}`)), ...part(4, S.t.four, N.sentenceKeys.map(get)), ...(get(N.detailKey) ? ['', `${S.t.details}: ${get(N.detailKey)}`] : [])].join('\n');
  };
  const a = h('button', { type: 'button', class: 'u-btn', dataset: { action: 'copyNote' }, onclick: () => { copyTo(a, text(), S); ctx.flags.set('c', 1); state(); } }, S.copyNote);
  const b = h('button', { type: 'button', class: 'u-btn', dataset: { action: 'copyPolish' }, onclick: () => copyTo(b, S.polish.join('\n\n'), S) }, S.copyPolish);
  const open = h('a', { class: 'u-btn u-main ph-open', href: ctx.content.links.homework, target: '_blank', rel: 'noopener noreferrer', dataset: { action: 'open' }, onclick: () => { ctx.flags.set('o', 1); state(); } }, h('span', {}, S.open), icon('external-link', { size: 20 }), h('span', { class: 'w-sr-only' }, ` (${ctx.ui.newTabNote})`));
  stage(ctx, 'packHome', h('div', { class: 'u u-pack' }, h('ol', { class: 'pa-steps' }, S.steps.map((x) => h('li', {}, h('span', { class: 'fa-i', 'aria-hidden': 'true' }, icon(x.icon, { size: 28 })), h('b', {}, x.name), h('p', {}, x.text)))),
    h('div', { class: 'pa-take' }, h('b', {}, S.take), a, b, open), h('p', { class: 'pa-note' }, S.note)));
  function state() { const c = ctx.flags.get('c'); if (ctx.revisit || (c && ctx.flags.get('o'))) finish(ctx); else ctx.need(c ? S.needOpen : S.need); }
  state(); if (!ctx.flags.get('c')) point(ctx, () => a);
});

/* ---------------------------------------------------------------- F5 cycleLine: the method in five words --------------- */
export const cycleLine = base((s) => [s.lead, s.steps.map((x) => [x.name, x.text]), s.next], (ctx) => {
  const S = ctx.screen, N = ctx.content.note, fix = chosenOf(ctx), all = findingsOf(ctx), demo = !fix.length;
  // a finding of the audit carries its severity, one of the six situations does not
  const sevOf = (f) => { const k = N.auditKeys.findIndex((x) => typed(ctx, x) === f); return k >= 0 ? typed(ctx, N.severityKeys[k]) : ''; };
  const mine = (f) => ({ ...partsOf(f), sev: sevOf(f) });
  const rest = all.filter((f) => !fix.includes(f)).slice(0, 3);
  const rows = demo ? S.exampleRows : fix.map((f, k) => ({ ...mine(f), change: typed(ctx, N.requestKeys[k]) }));
  const left = demo ? S.exampleLeft.slice(0, 1) : (rest.length ? rest.map(mine) : S.exampleLeft).map((r, k) => ({ ...r, change: typed(ctx, N.leftKeys[k]) })).filter((r) => r.change).slice(0, 1);
  const cell5 = (c, ...x) => h('td', { class: c }, ...x);
  const two = (x) => h('div', { class: 'cy-2' }, x); // the page shows two lines of a long text; the note keeps it whole
  const row = (r, on, k) => h('tr', { dataset: { fix: String(on) } }, cell5('cy-p', two(r.what)), cell5('', h('span', {}, r.where), r.sev ? h('b', {}, r.sev) : null), cell5('cy-k', on ? S.fix : S.left), cell5(r.change ? '' : 'cy-none', two(r.change || S.none)), on && !k ? h('td', { class: 'cy-v', rowspan: String(rows.length) }, S.home) : on ? null : cell5('', ''));
  const head = S.steps.map((x) => h('th', { scope: 'col' }, h('span', { class: 'cy-i', 'aria-hidden': 'true' }, icon(x.icon, { size: 32 })), h('b', {}, x.name), h('span', { class: 'cy-t' }, x.text)));
  stage(ctx, 'cycleLine', h('div', { class: 'u u-cycle' }, h('table', { class: 'cy-page' }, h('thead', {}, h('tr', {}, head)), h('tbody', {}, rows.map((r, k) => row(r, true, k)), left.map((r) => row(r, false, 0)))), h('p', { class: 'cy-next' }, h('span', {}, S.nextLabel), ' ', h('b', {}, S.next))));
  if (demo) setLead(ctx, S.exampleLead);
});

/* ---------------------------------------------------------------- E4 firstDay (scored on the first check) ------------- */
// the learner writes the empty screen of the film's tool; the new colleague reacts; the right words start the first request
export const firstDay = base((s, { opt }) => [s.lead, s.before, s.slot, opt(s.options.map((o) => o.label))], (ctx) => {
  const S = ctx.screen, A = ctx.content.app, D = S.options, right = D.find((o) => o.correct).id;
  const st = ctx.revisit && !ctx.flags.get('st')?.ok ? { tried: [right], ok: true } : { tried: [], ok: false, ...(ctx.flags.get('st') || {}) };
  let pick = st.ok ? right : null, seen = st.ok;
  const body = el(`<div class="u u-first"><div class="fd-opts" role="group" aria-label="${esc(S.instruction)}">${D.map((o) => `<button type="button" class="fd-o" data-id="${o.id}" aria-pressed="false"><i></i><span>${esc(o.label)}</span></button>`).join('')}</div>
    <div class="fd-app"><header>${I.logo}<b>${esc(A.list)}</b></header><div class="fd-main" aria-live="polite"></div></div>
    <figure class="fd-man"><img src="${esc(S.person.src)}" alt="${esc(S.person.alt)}"><figcaption aria-live="polite"><small>${esc(S.thinks)}</small><b></b></figcaption></figure></div>`);
  const main = $(body, '.fd-main'), says = $(body, 'figcaption b'), btns = $$(body, '.fd-o');
  const check = checkButton(ctx.ui, ctx.ui.buttons.check, () => {
    if (!pick || st.ok || st.tried.includes(pick)) return;
    const k = D.findIndex((o) => o.id === pick);
    if (!st.tried.length) ctx.answer({ trackingId: S.tracking[0].id, response: String.fromCharCode(97 + k), result: D[k].correct ? 'correct' : 'wrong' });
    st.tried = [...st.tried, pick]; st.ok = !!D[k].correct; seen = true; ctx.flags.set('st', { tried: st.tried, ok: st.ok }); paint();
    if (st.ok) later(ctx, 1500, first);
  }, ctx.ui.checkWhy.one || S.need);
  const f = stage(ctx, 'firstDay', body, { fb: true, dock: check });
  btns.forEach((b) => b.addEventListener('click', () => { if (st.ok || st.tried.includes(b.dataset.id)) return; pick = b.dataset.id; seen = false; paint(); }));
  const screen = (o) => { main.innerHTML = !o ? `<p class="fd-slot">${esc(S.slot)}</p>` : `<div class="fd-msg" data-k="${o.id}">${o.id === 'a' ? '<span class="fd-spin" aria-hidden="true"></span>' : I.box}<b>${esc(o.head)}</b><span>${esc(o.line)}</span>${o.correct ? `<em class="rt-btn rt-save is-small">${esc(A.add)}</em>` : ''}</div>`; };
  const first = () => { main.innerHTML = `<div class="fd-list">${table(A, [{ ...S.first, hot: true }], ['s', 'st'])}</div>`; };
  function paint() {
    const o = D.find((x) => x.id === pick);
    btns.forEach((b) => { const id = b.dataset.id, bad = st.tried.includes(id) && id !== right; b.setAttribute('aria-pressed', String(id === pick)); b.dataset.result = st.ok && id === right ? 'correct' : bad ? 'wrong' : st.ok ? 'off' : ''; b.setAttribute('aria-disabled', String(st.ok || bad)); $(b, 'i').innerHTML = b.dataset.result === 'correct' ? I.tick : bad ? I.cross : ''; });
    screen(o); says.textContent = seen && o ? o.thought : S.before; body.dataset.mood = !seen ? '' : st.ok ? 'good' : 'lost';
    check.disabled = !pick || st.tried.includes(pick); check.hidden = st.ok;
    const late = ctx.revisit && st.tried.length > 1; // back on a question whose first answer, the one that counts, was wrong
    if (seen && o) f.say({ state: st.ok && !late ? 'correct' : 'wrong', verdict: verdictOf(ctx, st.ok && !late, late), text: late ? S.lateText : o.feedback }); else $(ctx.zones.main, '.u-fb').hidden = true;
    if (st.ok) finish(ctx); else ctx.need(S.need);
  }
  paint(); if (st.ok) first();
});
