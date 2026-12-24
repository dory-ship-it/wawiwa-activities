// EAI M4 L3's own screen types (board 22 Dec 2026; round 2 the same day, after Noy's notes on the first samples:
// "not clear what to do, a lot of text, everything looks the same, blue"). All draw through the kit's frame (frame()).
//   tracker()      the worked example, the request tracker, drawn once as a small app
//   laptop()       the app where the learner meets it: on the screen of a laptop on a desk (LAY-41), the scene's photo
//   briefBuild     (O3) the Lesson 2 brief sits in the tool's prompt box; Send; the app builds; four numbered points
//                  on it open one at a time: what the brief never said
//   trackerName    (C2) name the lit part: view, component or action (three rounds, one try each)
//   trackerTiers   (C5) switch off what the first version can live without, then Check (two Checks)
//   trackerField   (D1) choose the due date's type and watch the list sort
//   trackerRun     (E3) the acceptance run: do each check in the app, give a verdict, fix one gap, test again
//   specPage       (B2 ... F3, E5) the learner's object: one page, eight answers; a step shows only its own questions
//   promptDerive   (E1, F1) the first prompt built from the page, block by block
// Words: every string is in the content (screen fields and content.page / content.app); motion stops with
// prefers-reduced-motion and on a revisit. Every one of these stands on the light dots ground (round 2).

import { h, reducedMotion } from '../src/util.js?v=c88089a5';
import { icon } from '../src/icons.js?v=c88089a5';
import { frame } from '../src/templates/stage.js?v=c88089a5';

const still = (ctx) => reducedMotion() || ctx.revisit;
const done = (ctx) => { ctx.complete(); ctx.unlockNext({ focus: false }); };
const light = () => ({ kind: 'dots' });

/* ---------------------------------------------------------------- the tracker --------------------------------------
   view: { screen: 'list' | 'form' | 'prompt', rows: [ids], extra, cols, sortLabel, form: { subject, category, due },
           error, empty, mark: [row ids marked overdue], fresh, hotDue, lit: 'list' | 'add' | 'save', off: [capability ids] } */
function tracker(ctx, view = {}) {
  const A = ctx.content.app;
  const el = h('div', { class: 'm-app', dataset: { screen: view.screen || 'list', lit: view.lit || '', off: (view.off || A.coreOff).join(' ') } });
  const top = h('div', { class: 'm-app-top', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'), h('span', {}, A.name));
  const add = h('button', { class: 'm-app-add', type: 'button', dataset: { part: 'add', cap: 'create' } }, A.add);
  const pill = (cap, text) => h('span', { class: 'm-app-chip', dataset: { cap } }, text);
  const rows = (view.rows || A.rows.map((r) => r.id)).map((id) => A.rows.find((r) => r.id === id) || view.extra?.find((r) => r.id === id)).filter(Boolean);
  const cols = view.cols || ['subject', 'category', 'due', 'status'];
  const late = (r) => (view.mark || []).includes(r.id);
  const cell = (r, c) => c === 'status' ? h('td', {}, h('span', { class: 'm-app-pill', dataset: { part: 'status', s: String(A.statuses.indexOf(r.status || A.statuses[0])) } }, r.status || A.statuses[0], h('i', { dataset: { cap: 'status' } }, ' \u25BE')))
    : c === 'due' ? h('td', { dataset: { hot: String(!!view.hotDue) } }, r.due, late(r) ? h('b', { class: 'm-app-late' }, A.late) : null)
      : c === 'category' ? h('td', {}, h('span', { class: 'm-app-cat', dataset: { c: r.category } }, r.category))
        : h('td', {}, r[c] || (c === 'subject' ? h('i', { class: 'm-app-blank' }, A.noSubject) : ''));
  const table = h('table', { class: 'm-app-table', dataset: { part: 'list', cap: 'view' } },
    h('thead', {}, h('tr', {}, cols.map((c) => h('th', { dataset: { col: c } }, A.cols[c])), h('th', { dataset: { cap: 'edit' } }, ''))),
    h('tbody', {}, rows.map((r) => h('tr', { dataset: { row: r.id, fresh: String(view.fresh === r.id) } }, cols.map((c) => cell(r, c)), h('td', { dataset: { cap: 'edit' } }, h('span', { class: 'm-app-edit' }, A.edit))))));
  const empty = h('p', { class: 'm-app-empty' }, view.empty || '');
  const F = view.form || {};
  const field = (k, wide) => h('label', { class: 'm-app-field', dataset: { wide: String(!!wide), bad: String(view.error === k) } }, h('b', {}, A.cols[k]), h('span', { class: 'm-app-input' }, F[k] || ''),
    view.error === k ? h('em', {}, A.error) : null);
  const save = h('button', { class: 'm-app-add', type: 'button', dataset: { part: 'save' } }, A.save);
  const body = view.screen === 'form'
    ? [h('div', { class: 'm-app-hd' }, h('b', {}, A.addTitle), h('span', { class: 'm-app-back' }, A.back)), h('div', { class: 'm-app-form', dataset: { part: 'form' } }, field('subject', true), field('category'), field('due'), h('div', { class: 'm-app-actions' }, save))]
    : [h('div', { class: 'm-app-hd' }, h('b', {}, A.title), h('span', { class: 'm-app-tools' }, view.sortLabel ? h('span', { class: 'm-app-chip m-app-sort' }, view.sortLabel) : null, pill('notify', A.caps.notify), pill('share', A.caps.share), pill('calendar', A.caps.calendar), pill('filter', A.caps.filter), add)),
      rows.length ? table : empty];
  el.append(top, ...body);
  return { el, add, save, table };
}
// the laptop: the photo of the desk, the app on its screen; `screen` may be any element (the prompt box in O3)
function laptop(ctx, screenEl) {
  const A = ctx.content.app;
  const scr = h('div', { class: 'm-lap-screen' }, screenEl);
  const wrap = h('figure', { class: 'm-lap' }, h('img', { class: 'm-lap-bg', src: A.photo.src, alt: '' }), scr, h('figcaption', { class: 'm-lap-ex' }, A.example));
  return { wrap, scr, set: (el) => scr.replaceChildren(el) };
}

/* ---------------------------------------------------------------- briefBuild (O3) ---------------------------------- */
export const briefBuild = {
  scene: () => 'focus', ground: light,
  words: (screen, { opt }) => [screen.context, screen.lead, screen.keyLine, screen.before, ...opt([screen.promptLabel, screen.brief, ...screen.points.flatMap((t) => [t.name, t.text])])].filter(Boolean),
  mount(ctx) {
    const S = ctx.screen;
    let sent = ctx.revisit || !!ctx.flags.get('sent');
    const open = new Set(ctx.revisit ? S.points.map((t) => t.id) : ctx.flags.get('open') || []);
    let now = null;
    const send = h('button', { class: 'm-bb-send', type: 'button', dataset: { action: 'sendBrief' } }, h('span', {}, S.send), icon('arrow-right', { size: 18 }));
    const prompt = h('div', { class: 'm-bb-prompt' }, h('b', {}, S.promptLabel), h('p', {}, S.brief), send);
    const app = tracker(ctx, { cols: ['subject', 'category', 'due', 'status'], off: S.built.off });
    const dots = S.points.map((t, i) => {
      const b = h('button', { class: 'm-bb-dot', type: 'button', dataset: { at: t.at, open: String(open.has(t.id)) }, 'aria-label': t.name }, String(i + 1));
      b.addEventListener('click', () => { open.add(t.id); now = t.id; if (!ctx.revisit) ctx.flags.set('open', [...open]); paint(); });
      return b;
    });
    const built = h('div', { class: 'm-bb-built' }, app.el, dots);
    const lap = laptop(ctx, sent ? built : prompt);
    const card = h('div', { class: 'm-bb-card', 'aria-live': 'polite' });
    const board = h('div', { class: 'm-bb', dataset: { still: String(still(ctx)) } }, lap.wrap, card);
    frame(ctx, 'briefBuild', { kind: 'stage', head: { context: S.context, action: S.lead }, body: board });
    send.addEventListener('click', () => { sent = true; ctx.flags.set('sent', 1); lap.set(built); built.dataset.fresh = 'true'; paint(); });
    function paint() {
      const all = open.size === S.points.length;
      dots.forEach((d, i) => { d.dataset.open = String(open.has(S.points[i].id)); d.dataset.now = String(S.points[i].id === now); });
      const t = S.points.find((x) => x.id === now);
      card.dataset.state = !sent ? 'before' : all && !t ? 'key' : t ? 'point' : 'ask';
      card.replaceChildren(...(!sent ? [h('p', { class: 'm-bb-big' }, S.before)]
        : t ? [h('span', { class: 'm-bb-count' }, S.countLine.replace('{n}', String(open.size)).replace('{total}', String(S.points.length))), h('b', {}, t.name), h('p', {}, t.text), all ? h('p', { class: 'm-bb-key' }, S.keyLine) : null]
          : all ? [h('p', { class: 'm-bb-key' }, S.keyLine)] : [h('p', { class: 'm-bb-big' }, S.ask)]));
      if (all) done(ctx); else ctx.need(sent ? S.needPoints : S.needSend);
    }
    if (!ctx.revisit && !sent) ctx.ghost({ type: 'open', steps: () => [{ el: send, tap: () => {}, hold: 900 }], restore: () => {} });
    paint();
  },
};

/* ---------------------------------------------------------------- trackerName (C2) --------------------------------- */
export const trackerName = {
  scene: () => 'focus', ground: light,
  words: (screen, { opt }) => [screen.context, screen.lead, ...opt(screen.options.map((o) => o.label))].filter(Boolean),
  mount(ctx) {
    const S = ctx.screen, R = S.rounds; // (the decision type's rounds shape: options, and per round its correct id and a feedback line per option)
    const ans = [...(ctx.flags.get('ans') || [])];
    let k = Math.min(ans.length, R.length - 1);
    const lap = laptop(ctx, h('div'));
    const line = h('p', { class: 'm-side-line' });
    const fb = h('p', { class: 'm-side-fb', 'aria-live': 'polite' });
    const more = h('button', { class: 'm-btn m-btn-main', type: 'button', hidden: true }, S.next);
    const opts = S.options.map((o, i) => {
      const btn = h('button', { class: 'm-btn m-tn-opt', type: 'button', dataset: { id: o.id } }, o.label);
      btn.addEventListener('click', () => {
        if (ans[k] || ctx.revisit) return;
        ans[k] = o.id; ctx.flags.set('ans', [...ans]);
        ctx.answer({ trackingId: R[k].trackingId, response: String.fromCharCode(97 + i), result: o.id === R[k].correct ? 'correct' : 'wrong' });
        paint();
      });
      return btn;
    });
    const side = h('div', { class: 'm-side' }, line, h('div', { class: 'm-tn-opts', role: 'group' }, opts), fb, more);
    frame(ctx, 'trackerName', { kind: 'stage', head: { context: S.context, action: S.lead }, body: h('div', { class: 'm-two' }, lap.wrap, side) });
    more.addEventListener('click', () => { k += 1; paint(); });
    function paint() {
      const r = R[k], a = ans[k] || (ctx.revisit ? r.correct : null);
      lap.set(tracker(ctx, { ...r.view, ...(a && r.after ? r.after : {}) }).el);
      line.textContent = S.roundLine.replace('{n}', String(k + 1)).replace('{total}', String(R.length)) + ' ' + r.ask;
      opts.forEach((el) => { el.disabled = !!a; el.dataset.result = !a ? '' : el.dataset.id === r.correct ? 'correct' : el.dataset.id === a ? 'wrong' : ''; });
      fb.textContent = a ? r.feedback[a] : '';
      fb.dataset.result = !a ? '' : a === r.correct ? 'correct' : 'wrong';
      more.hidden = !a || k === R.length - 1;
      if (a && k === R.length - 1) done(ctx); else ctx.need(S.need);
    }
    paint();
  },
};

/* ---------------------------------------------------------------- trackerTiers (C5) --------------------------------
   Every capability is on. The learner switches off what the first version can live without, then Check (two Checks,
   INT-02): the first says how many are still wrong, the second sets them and names the three tiers.                   */
export const trackerTiers = {
  scene: () => 'focus', ground: light,
  words: (screen, { opt }) => [screen.context, screen.lead, screen.keyLine, screen.seam, ...opt([...screen.caps.map((c) => c.name), ...Object.values(screen.tierNames)])].filter(Boolean),
  mount(ctx) {
    const S = ctx.screen, C = S.caps;
    const st = ctx.revisit ? { off: C.filter((c) => c.tier !== 'core').map((c) => c.id), checks: 2 } : { off: [], checks: 0, ...(ctx.flags.get('st') || {}) };
    const lap = laptop(ctx, h('div'));
    const fb = h('p', { class: 'm-side-fb', 'aria-live': 'polite' });
    const check = h('button', { class: 'm-btn m-btn-main', type: 'button', dataset: { action: 'checkTiers' } }, S.check);
    const key = h('div', { class: 'm-side-key', hidden: true }, h('p', {}, S.seam), h('p', { class: 'm-key' }, S.keyLine));
    const togs = C.map((c) => {
      const b = h('button', { class: 'm-tt-tog', type: 'button', role: 'switch', dataset: { id: c.id } }, h('span', {}, c.name), h('em', {}), h('i', { 'aria-hidden': 'true' }));
      b.addEventListener('click', () => {
        if (st.checks >= 2) return;
        st.off = st.off.includes(c.id) ? st.off.filter((x) => x !== c.id) : [...st.off, c.id];
        if (!ctx.revisit) ctx.flags.set('st', { ...st }); fb.textContent = ''; paint();
      });
      return b;
    });
    const side = h('div', { class: 'm-side' }, h('div', { class: 'm-tt-list' }, togs), h('div', { class: 'm-tt-foot' }, check, fb), key);
    frame(ctx, 'trackerTiers', { kind: 'stage', head: { context: S.context, action: S.lead }, body: h('div', { class: 'm-two' }, lap.wrap, side) });
    const wrong = () => C.filter((c) => (c.tier === 'core') === st.off.includes(c.id));
    check.addEventListener('click', () => {
      const w = wrong();
      st.checks = w.length ? st.checks + 1 : 2;
      if (st.checks >= 2) st.off = C.filter((c) => c.tier !== 'core').map((c) => c.id);
      ctx.flags.set('st', { ...st });
      fb.textContent = st.checks >= 2 ? (w.length ? S.feedback.shown : S.feedback.correct) : S.feedback.retry.replace('{n}', String(w.length));
      fb.dataset.result = w.length ? 'wrong' : 'correct';
      paint();
    });
    function paint() {
      const fin = st.checks >= 2;
      lap.set(tracker(ctx, { off: st.off }).el);
      togs.forEach((b, i) => { const on = !st.off.includes(C[i].id); b.setAttribute('aria-checked', String(on)); b.disabled = fin; b.querySelector('em').textContent = fin ? S.tierNames[C[i].tier] : ''; b.dataset.tier = fin ? C[i].tier : ''; });
      check.hidden = fin; check.disabled = !st.off.length; key.hidden = !fin;
      if (fin) done(ctx); else ctx.need(S.need);
    }
    if (!ctx.revisit && !st.off.length && !st.checks) ctx.ghost({ type: 'open', steps: () => [{ el: togs[1], tap: () => {}, hold: 900 }], restore: () => {} });
    paint();
  },
};

/* ---------------------------------------------------------------- trackerField (D1) -------------------------------- */
export const trackerField = {
  scene: () => 'focus', ground: light,
  words: (screen, { opt }) => [screen.context, screen.lead, screen.keyLine, ...opt([screen.field.name, screen.field.typeLabel, ...screen.field.types.flatMap((t) => [t.name, t.note])])].filter(Boolean),
  mount(ctx) {
    const S = ctx.screen, T = S.field.types;
    const seen = new Set(ctx.revisit ? T.map((t) => t.id) : ctx.flags.get('seen') || []);
    let cur = ctx.revisit ? T[T.length - 1].id : ctx.flags.get('cur') || null;
    const lap = laptop(ctx, h('div'));
    const note = h('p', { class: 'm-side-fb', 'aria-live': 'polite' });
    const btns = T.map((t) => {
      const b = h('button', { class: 'm-tf-type', type: 'button', role: 'radio', 'aria-checked': 'false' }, t.name);
      b.addEventListener('click', () => { cur = t.id; seen.add(cur); if (!ctx.revisit) { ctx.flags.set('seen', [...seen]); ctx.flags.set('cur', cur); } paint(); });
      return b;
    });
    const key = h('p', { class: 'm-key', hidden: true }, S.keyLine);
    const side = h('div', { class: 'm-side' }, h('div', { class: 'm-tf-card' }, h('b', {}, S.field.name), h('small', {}, S.field.typeLabel), h('div', { class: 'm-tf-seg', role: 'radiogroup', 'aria-label': S.field.typeLabel }, btns)), note, key);
    frame(ctx, 'trackerField', { kind: 'stage', head: { context: S.context, action: S.lead }, body: h('div', { class: 'm-two' }, lap.wrap, side) });
    function paint() {
      const t = T.find((x) => x.id === cur);
      btns.forEach((b, i) => b.setAttribute('aria-checked', String(T[i].id === cur)));
      lap.set(tracker(ctx, { cols: ['subject', 'due', 'status'], rows: t ? t.order : S.field.start, sortLabel: t ? S.sorted : null, hotDue: !!t }).el);
      note.textContent = t ? t.note : ''; note.dataset.result = t ? (t.tone === 'bad' ? 'warn' : 'correct') : '';
      const all = seen.size === T.length; key.hidden = !all;
      if (all) done(ctx); else ctx.need(S.need);
    }
    if (!ctx.revisit && !cur) ctx.ghost({ type: 'open', steps: () => [{ el: btns[0], tap: () => {}, hold: 900 }], restore: () => {} });
    paint();
  },
};

/* ---------------------------------------------------------------- trackerRun (E3): the acceptance run -------------- */
export const trackerRun = {
  scene: () => 'focus', ground: light,
  words: (screen, { opt }) => [screen.context, screen.lead, screen.keyLine, ...opt([...screen.checks.flatMap((c) => [c.name, c.try, c.right, c.miss]), screen.fix.title, screen.fix.sent, screen.fix.again])].filter(Boolean),
  mount(ctx) {
    const S = ctx.screen, C = S.checks, U = S.labels;
    const st = ctx.revisit ? { v: C.map((c) => (c.passes ? 'yes' : 'no')), tried: C.length, fix: S.fix.options[0].id, retest: 1 } : { v: [], tried: 0, fix: null, retest: 0, ...(ctx.flags.get('st') || {}) };
    const save = () => { if (!ctx.revisit) ctx.flags.set('st', { ...st }); };
    const lap = laptop(ctx, h('div'));
        const list = h('ol', { class: 'm-tr-list' });
    const foot = h('div', { class: 'm-tr-foot', 'aria-live': 'polite' });
    frame(ctx, 'trackerRun', { kind: 'stage', head: { context: S.context, action: S.lead }, body: h('div', { class: 'm-two' }, lap.wrap, h('div', { class: 'm-side' }, list, foot)) });
    const btn = (label, cls, fn) => { const b = h('button', { class: cls, type: 'button' }, label); b.addEventListener('click', fn); return b; };
    function paint() {
      const k = st.v.length, running = k < C.length;
      const c = running ? C[k] : null;
      const view = running ? (st.tried > k ? c.after : c.before) : st.retest ? S.fix.options.find((o) => o.id === st.fix).fixed : C[C.length - 1].after;
      const app = tracker(ctx, view);
      lap.set(app.el);
      const target = running && st.tried <= k ? (c.before.lit === 'add' ? app.add : c.before.lit === 'save' ? app.save : null) : null;
      const go = () => { st.tried = k + 1; save(); paint(); };
      if (target) target.addEventListener('click', go);
      const fixedAt = st.retest ? C.indexOf(C.filter((x) => !x.passes)[S.fix.options.findIndex((o) => o.id === st.fix)]) : -1;
      list.replaceChildren(...C.map((x0, i) => {
        const x = i === fixedAt ? { ...x0, passes: true } : x0;
        const v = st.v[i];
        const row = h('li', { class: 'm-tr-check', dataset: { state: i < k ? 'done' : i === k ? 'now' : 'todo', pass: v ? String(x.passes) : '' } }, h('span', { class: 'm-tr-n' }, String(i + 1)), h('span', { class: 'm-tr-name' }, x.name),
          v ? h('b', { class: 'm-tr-v' }, x.passes ? U.passes : U.fails) : null);
        if (i === k) {
          row.append(h('p', { class: 'm-tr-try' }, st.tried > k ? U.verdict : x.try));
          if (st.tried <= k && !target) row.append(h('div', { class: 'm-tr-btns' }, btn(x.tryButton || U.look, 'm-btn m-btn-main', go)));
          if (st.tried > k) row.append(h('div', { class: 'm-tr-btns' }, ...['yes', 'no'].map((id) => btn(U[id], 'm-btn', () => {
            st.v[k] = id; save();
            ctx.answer({ trackingId: `${S.idBase}_${k + 1}`, response: id === 'yes' ? 'a' : 'b', result: 'neutral' });
            paint();
          }))));
        } else if (v && i === k - 1 && running) row.append(h('p', { class: 'm-tr-why' }, (v === 'yes') === x.passes ? x.right : x.miss));
        return row;
      }));
      foot.replaceChildren();
      if (!running && !st.fix) foot.append(h('p', { class: 'm-side-line' }, S.fix.title), h('div', { class: 'm-tr-btns' }, ...S.fix.options.map((o) => btn(o.label, 'm-btn', () => { st.fix = o.id; save(); paint(); }))));
      else if (!running && !st.retest) foot.append(h('p', { class: 'm-side-line' }, S.fix.sent.replace('{change}', S.fix.options.find((o) => o.id === st.fix).change)), btn(S.fix.retest, 'm-btn m-btn-main', () => { st.retest = 1; save(); paint(); }));
      else if (!running) foot.append(h('p', { class: 'm-side-line' }, S.fix.again), h('p', { class: 'm-key' }, S.keyLine));
      list.dataset.end = String(!running);
      if (st.retest) done(ctx); else ctx.need(S.need);
    }
    paint();
  },
};

/* ---------------------------------------------------------------- specPage: the learner's one-page specification ----
   content.page: { title, ideaKey, questions: [{ n, label, ask, store, trackingId, placeholder, max, rows }] }
   screen: { open: [n, ...], example: { button, title, lines: [{ n, text }] }, ideaField, note, need }
   A step shows only its own questions, large; the eight numbers at the page's head show where the learner is.          */
export const specPage = {
  scene: () => 'focus', ground: light,
  words: (screen, { opt }) => [screen.context, screen.lead, screen.note, ...opt([screen.example?.button, screen.example?.title, ...(screen.example?.lines || []).map((l) => l.text)])].filter(Boolean),
  mount(ctx) {
    const S = ctx.screen, P = ctx.content.page;
    const open = new Set(S.open || []);
    const Q = P.questions.filter((q) => open.has(q.n));
    const idea = S.ideaField ? h('input', { class: 'm-sp-in m-sp-idea-in', type: 'text', maxLength: '60', placeholder: S.ideaField.placeholder, 'aria-label': S.ideaField.label }) : null;
    if (idea) idea.value = ctx.store.get(P.ideaKey) || '';
    const track = h('ol', { class: 'm-sp-track', 'aria-label': P.trackLabel }, P.questions.map((q) => h('li', { dataset: { state: open.has(q.n) ? 'now' : ctx.store.get(q.store) ? 'done' : 'todo' } }, String(q.n))));
    const rows = Q.map((q) => {
      const ta = h('textarea', { class: 'm-sp-in', rows: String(q.rows || 2), maxLength: String(q.max || 220), placeholder: q.placeholder || '', 'aria-labelledby': `m-sp-l${q.n}`, dataset: { q: String(q.n) } });
      ta.value = ctx.store.get(q.store) || '';
      return h('div', { class: 'm-sp-q' }, h('span', { class: 'm-sp-n', 'aria-hidden': 'true' }, String(q.n)), h('div', {}, h('b', { id: `m-sp-l${q.n}` }, q.label), ta));
    });
    const paper = h('div', { class: 'm-sp-paper' }, h('div', { class: 'm-sp-top' }, h('b', {}, P.title), idea ? null : h('span', { class: 'm-sp-idea' }, ctx.store.get(P.ideaKey) || P.ideaFallback), track),
      idea ? h('label', { class: 'm-sp-q m-sp-idea-row' }, h('span', {}), h('div', {}, h('b', {}, S.ideaField.label), idea)) : null, rows,
      S.showAll ? h('ol', { class: 'm-sp-all' }, P.questions.map((q) => h('li', {}, q.label))) : null);
    const saved = h('span', { class: 'm-sp-saved', 'aria-live': 'polite' });
    const save = h('button', { class: 'm-btn m-btn-main', type: 'button', dataset: { action: 'save' } }, S.save || ctx.ui.buttons.save || 'Save');
    const fig = S.figure ? h('img', { class: 'm-sp-fig', src: S.figure.src, alt: '' }) : null;
    if (fig && S.figure.position) fig.style.objectPosition = S.figure.position;
    const exCard = S.example ? h('div', { class: 'm-sp-ex', hidden: true }, h('b', {}, S.example.title), S.example.lines.map((l) => h('p', {}, h('span', {}, String(l.n)), l.text))) : null;
    const exBtn = S.example ? h('button', { class: 'm-btn', type: 'button', 'aria-expanded': 'false' }, icon('learn', { size: 18 }), h('span', {}, S.example.button)) : null;
    exBtn?.addEventListener('click', () => { exCard.hidden = !exCard.hidden; exBtn.setAttribute('aria-expanded', String(!exCard.hidden)); if (fig) fig.hidden = !exCard.hidden; });
    const side = h('div', { class: 'm-side' }, h('div', { class: 'm-sp-act' }, save, saved), S.note ? h('p', { class: 'm-sp-note' }, S.note) : null, exBtn, exCard, fig);
    frame(ctx, 'specPage', { kind: 'stage', head: { context: S.context, action: S.lead }, body: h('div', { class: 'm-two m-sp' }, paper, side) });
    const inputs = [...paper.querySelectorAll('textarea')];
    const ready = () => inputs.every((t) => t.value.trim().length >= 8) && (!idea || idea.value.trim().length >= 3);
    const sync = () => { save.disabled = !ready(); };
    [...inputs, idea].filter(Boolean).forEach((t) => t.addEventListener('input', () => { saved.textContent = ''; sync(); }));
    save.addEventListener('click', () => {
      if (!ready()) return;
      if (idea) { ctx.store.set(P.ideaKey, idea.value.trim()); if (S.ideaField.trackingId) ctx.answer({ trackingId: S.ideaField.trackingId, response: idea.value.trim(), result: 'neutral' }); }
      inputs.forEach((t) => {
        const q = P.questions.find((x) => String(x.n) === t.dataset.q);
        ctx.store.set(q.store, t.value.trim());
        ctx.answer({ trackingId: q.trackingId, response: t.value.trim(), result: 'neutral' });
      });
      saved.textContent = S.savedLine || ctx.ui.feedback?.saved || 'Saved';
      done(ctx);
    });
    sync();
    if (ctx.revisit || (ready() && Q.every((q) => ctx.store.get(q.store)))) done(ctx); else ctx.need(S.need);
  },
};

/* ---------------------------------------------------------------- promptDerive (E1, F1) ---------------------------- */
export const promptDerive = {
  scene: () => 'focus', ground: light,
  words: (screen, { opt }) => [screen.context, screen.lead, screen.keyLine, ...opt([screen.pageTitle, ...screen.lines.map((l) => l.text), ...screen.blocks.flatMap((b) => [b.name, b.from, b.text, b.cta])])].filter(Boolean),
  mount(ctx) {
    const S = ctx.screen;
    const built = new Set(ctx.revisit ? S.blocks.map((b) => b.id) : ctx.flags.get('built') || []);
    let now = null;
    const lines = S.lines.map((l) => h('div', { class: 'm-pd-line', dataset: { n: String(l.n) } }, h('span', { class: 'm-sp-n', 'aria-hidden': 'true' }, String(l.n)), h('p', {}, l.text)));
    const paper = h('div', { class: 'm-sp-paper m-pd-paper' }, h('div', { class: 'm-sp-top' }, h('b', {}, S.pageTitle)), lines);
    const blocks = S.blocks.map((b) => {
      const el = h('div', { class: 'm-pd-block', dataset: { id: b.id } });
      const cta = h('button', { class: 'm-pd-cta', type: 'button' }, h('b', {}, b.name), h('span', {}, b.cta));
      cta.addEventListener('click', () => { built.add(b.id); now = b.id; if (!ctx.revisit) ctx.flags.set('built', [...built]); paint(); });
      el.append(cta, h('div', { class: 'm-pd-text' }, h('b', {}, b.name), h('small', {}, b.from), h('p', {}, b.text)));
      return el;
    });
    const key = h('p', { class: 'm-key', hidden: true }, S.keyLine);
    frame(ctx, 'promptDerive', { kind: 'stage', head: { context: S.context, action: S.lead }, body: h('div', { class: 'm-two m-pd', dataset: { still: String(still(ctx)) } }, paper, h('div', { class: 'm-side m-pd-right' }, h('p', { class: 'm-pd-label' }, S.promptLabel), blocks, key)) });
    function paint() {
      const src = new Set(S.blocks.filter((b) => b.id === now).flatMap((b) => b.lines));
      const used = new Set(S.blocks.filter((b) => built.has(b.id)).flatMap((b) => b.lines));
      lines.forEach((l) => { const n = Number(l.dataset.n); l.dataset.src = String(src.has(n)); l.dataset.used = String(used.has(n)); });
      const next = S.blocks.find((b) => !built.has(b.id));
      blocks.forEach((el, i) => { const b = S.blocks[i]; el.dataset.state = built.has(b.id) ? 'built' : next === b ? 'next' : 'wait'; el.dataset.now = String(b.id === now); el.querySelector('.m-pd-cta').disabled = next !== b; });
      const all = built.size === S.blocks.length; key.hidden = !all;
      if (all) done(ctx); else ctx.need(S.need);
    }
    if (!ctx.revisit && !built.size) ctx.ghost({ type: 'open', steps: () => [{ el: blocks[0].querySelector('.m-pd-cta'), tap: () => {}, hold: 900 }], restore: () => {} });
    paint();
  },
};

/* ---------------------------------------------------------------- ownPrompt (F1) ------------------------------------
   The learner's own first prompt: three blocks filled from their page (content.page stores), then one Copy.          */
export const ownPrompt = {
  scene: () => 'focus', ground: light,
  words: (screen, { opt }) => [screen.context, screen.lead, ...opt(screen.blocks.flatMap((b) => [b.name, ...b.rows.map((r) => r.label)]))].filter(Boolean),
  mount(ctx) {
    const S = ctx.screen, P = ctx.content.page;
    const val = (n) => ctx.store.get(P.questions.find((q) => q.n === n).store) || S.empty;
    const text = () => [S.opening + ' ' + (ctx.store.get(P.ideaKey) || P.ideaFallback) + '.', ...S.blocks.map((b) => [b.name.toUpperCase(), ...b.rows.map((r) => r.label + ' ' + val(r.q)), b.end].filter(Boolean).join('\n'))].join('\n\n');
    const blocks = S.blocks.map((b) => h('div', { class: 'm-op-block' }, h('b', {}, b.name), b.rows.map((r) => h('p', {}, h('span', {}, r.label + ' '), val(r.q))), b.end ? h('p', {}, b.end) : null));
    const said = h('span', { class: 'm-sp-saved', 'aria-live': 'polite' });
    const copy = h('button', { class: 'm-btn m-btn-main', type: 'button', dataset: { action: 'copyPrompt' } }, icon('file-check', { size: 18 }), h('span', {}, S.copy));
    copy.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(text()); } catch { /* (a blocked clipboard: the blocks stay selectable) */ }
      said.textContent = S.copied; ctx.flags.set('copied', 1);
      ctx.answer({ trackingId: S.tracking[0].id, response: 'a', result: 'neutral' }); done(ctx);
    });
    frame(ctx, 'ownPrompt', { kind: 'stage', head: { context: S.context, action: S.lead }, body: h('div', { class: 'm-op' }, h('div', { class: 'm-op-blocks' }, blocks), h('div', { class: 'm-sp-act' }, copy, said)) });
    if (ctx.revisit || ctx.flags.get('copied')) done(ctx); else ctx.need(S.need);
  },
};

/* ---------------------------------------------------------------- packPage (F4) -------------------------------------
   The one screen of the file (BRD-25): the learner's whole page, one Copy, the home practice link and what is left.   */
export const packPage = {
  scene: () => 'focus', ground: light,
  words: (screen, { opt }) => [screen.context, screen.lead, screen.note, ...opt(screen.steps)].filter(Boolean),
  mount(ctx) {
    const S = ctx.screen, P = ctx.content.page;
    const val = (q) => ctx.store.get(q.store) || '';
    const text = () => [P.title + ': ' + (ctx.store.get(P.ideaKey) || P.ideaFallback), ...P.questions.map((q) => q.n + '. ' + q.label + '\n' + (val(q) || S.empty))].join('\n\n');
    const paper = h('div', { class: 'm-sp-paper m-pk-paper' }, h('div', { class: 'm-sp-top' }, h('b', {}, P.title), h('span', { class: 'm-sp-idea' }, ctx.store.get(P.ideaKey) || P.ideaFallback)),
      P.questions.map((q) => h('div', { class: 'm-pk-row', dataset: { empty: String(!val(q)) } }, h('span', { class: 'm-sp-n', 'aria-hidden': 'true' }, String(q.n)), h('p', {}, h('b', {}, q.label + ' '), val(q) || S.empty))));
    const said = h('span', { class: 'm-sp-saved', 'aria-live': 'polite' });
    const copy = h('button', { class: 'm-btn', type: 'button', dataset: { action: 'copyPage' } }, icon('file-check', { size: 18 }), h('span', {}, S.copy));
    copy.addEventListener('click', async () => { try { await navigator.clipboard.writeText(text()); } catch { /* selectable text stays */ } said.textContent = S.copied; });
    const open = h('a', { class: 'm-btn m-btn-main m-pk-open', href: ctx.content.links.homework, target: '_blank', rel: 'noopener' }, h('span', {}, S.open), icon('external-link', { size: 18 }));
    open.addEventListener('click', () => { ctx.flags.set('opened', 1); done(ctx); });
    const side = h('div', { class: 'm-side' }, h('ol', { class: 'm-pk-steps' }, S.steps.map((s) => h('li', {}, s))), h('div', { class: 'm-sp-act' }, copy, said), open, h('p', { class: 'm-sp-note' }, S.note));
    frame(ctx, 'packPage', { kind: 'stage', head: { context: S.context, action: S.lead }, body: h('div', { class: 'm-two m-pk' }, paper, side) });
    if (ctx.revisit || ctx.flags.get('opened')) done(ctx); else ctx.need(S.need);
  },
};

/* ---------------------------------------------------------------- coachReview (F2) ----------------------------------
   Copied from EAI M3 L2 (its G3; COA-07: the coach takes the partner's seat), a lesson-side placeholder until the kit
   has it: one button opens the coach on this screen; under it the same questions as a self-check, Yes / Not yet.      */
export const coachReview = {
  scene: () => 'focus', ground: light,
  words: (screen, { opt }) => [screen.context, screen.or, ...opt(screen.rows.flatMap((r) => [r.text, r.fixLabel]))].filter(Boolean),
  mount(ctx) {
    const S = ctx.screen;
    const ans = { ...(ctx.flags.get('ans') || {}) };
    const btn = h('button', { class: 'm-cr-btn', type: 'button', dataset: { action: 'coachReview' } }, icon('coach', { size: 24 }), h('span', {}, S.button));
    const rows = S.rows.map((r, i) => {
      const yes = h('button', { class: 'm-cr-tog', type: 'button', role: 'radio', 'aria-checked': String(ans[r.id] === 'yes'), dataset: { choice: 'yes' } }, ctx.ui.buttons.yes || 'Yes');
      const no = h('button', { class: 'm-cr-tog', type: 'button', role: 'radio', 'aria-checked': String(ans[r.id] === 'notYet'), dataset: { choice: 'notYet' } }, ctx.ui.buttons.notYet || 'Not yet');
      const fix = r.fix ? h('button', { class: 'm-cr-fix', type: 'button', hidden: ans[r.id] !== 'notYet', dataset: { fix: r.fix } }, icon('arrow-right', { size: 16 }), h('span', {}, r.fixLabel)) : null;
      fix?.addEventListener('click', () => ctx.goTo(r.fix));
      const row = h('li', { class: 'm-cr-row', dataset: { row: r.id } }, h('span', { class: 'm-cr-n', 'aria-hidden': 'true' }, String(i + 1)), h('p', { id: `m-cr-q${i}` }, r.text),
        h('div', { class: 'm-cr-tools', role: 'radiogroup', 'aria-labelledby': `m-cr-q${i}` }, yes, no), fix);
      [yes, no].forEach((b) => b.addEventListener('click', () => {
        const c = b.dataset.choice; ans[r.id] = c;
        yes.setAttribute('aria-checked', String(c === 'yes')); no.setAttribute('aria-checked', String(c === 'notYet'));
        if (fix) fix.hidden = c !== 'notYet';
        if (!ctx.revisit) ctx.flags.set('ans', { ...ans });
        ctx.answer({ trackingId: r.trackingId, response: c === 'yes' ? 'a' : 'b', result: 'neutral' });
        paint();
      }));
      return row;
    });
    const body = h('div', { class: 'm-cr' }, h('div', { class: 'm-cr-row1' }, btn), h('p', { class: 'm-cr-or' }, S.or), h('ol', { class: 'm-cr-list' }, rows));
    frame(ctx, 'coachReview', { kind: 'panel', panel: 'light', head: { context: S.context }, body });
    btn.addEventListener('click', () => {
      const l = document.querySelector('.w-coach-launcher');
      if (l && l.getAttribute('aria-expanded') !== 'true') l.click();
      if (!ctx.revisit) ctx.flags.set('asked', 1);
      paint();
    });
    function paint() {
      const all = S.rows.every((r) => ans[r.id]);
      if (all || ctx.flags.get('asked') || ctx.revisit) done(ctx); else ctx.need(S.need);
    }
    paint();
  },
};
