// EAI M3 L2: the places (Noy, 22 Dec 2026, second note: show the idea instead of writing it; sketches approved the same day,
// planning/shots-refresh/ideas-he.html). Each screen that explained in text is now the thing itself, with one obvious action:
//   folder (O3)       the risk folder on a desk: it opens; the goals of today on the left page, what today adds on the right
//                     (Noy, 30 Dec 2026: the goals live in the folder, the folder is not replaced by the plain goals screen).
//   twoChats (A2)     one assistant, two chats, a line between them: drag it (or arrow keys, or a click on a name) and see where
//                     each wrong answer comes from.
//   stampIt (A3)      the phone beside the page it can be checked against: read, check, stamp. Four situations, one try each.
//   liveChat (C2)     the learner writes for the assistant: a reply goes to the message box, Send, and the log shows what was kept.
//   monitors (C2b)    two tries, and who hears about each: the log, HR, and only the second time Security and the DPO.
//   versions (D2)     the file with its version history: each version shows how the note could have come in.
//   keyring (E3)      four keys on a board: each opens one more thing the assistant can do, and the same note does more harm.
//   signForm (F1)     the approval form that stops a lone signature.
// They stand on the shared parts of templates/scenes.js (the heading, the photo points, the picture in a card). Every drag has a key and a click way.
// Words: every string is in the content. Motion stops with prefers-reduced-motion and on a revisit.
import { h } from '../src/util.js?v=996492cb';
import { icon } from '../src/icons.js?v=996492cb';
import { scene, button, fbCard, still_, still, wait, goOn, sweepSteps, ghostSweep, svg as s } from './scenes.js?v=996492cb';

const letter = (i) => 'abcdefgh'[i];
const later = (ctx, user, ms, fn) => setTimeout(fn, user ? wait(ctx, ms) : 0);
const on = (kind) => ({ scene: () => 'focus', ground: () => ({ kind }) }); // (LAY-11: dots for doing, darkblur for one question)
// the grey lines of a page (a number is a line's width), a line that can be read, or the one line that matters
const pageLines = (list) => list.map((l) => (typeof l === 'number' ? h('i', { class: 'm-pg-grey', 'aria-hidden': 'true', dataset: { w: String(l) } }) : h('p', { class: 'm-pg-line', dataset: { small: String(!!l.small) } }, l.text)));
const bubble = (who, text, extra = {}) => h('p', { class: 'm-ch-bub', dataset: { who, ...extra } }, text);

/* ---------------------------------------------------------------- folder (O3) ------------------------------------- */
export const folder = {
  ...on('dots'),
  words: (S, { opt }) => [S.instruction, S.lead, S.cover, ...opt([S.opened, S.bring.label, S.bring.tag, S.goalsChip, ...S.goals.map((g) => g.text), S.leave.chip, S.leave.title, S.leave.sub, ...S.leave.items.map((x) => x.label), S.next.label])],
  mount(ctx) {
    const S = ctx.screen;
    const Z = scene(ctx, 'folder', { action: S.lead });
    const cover = h('button', { class: 'm-fo-front', type: 'button' }, h('span', { class: 'm-fo-label' }, h('b', {}, S.cover), h('span', {}, S.open)));
    const goals = h('section', { class: 'm-fo-sheet', dataset: { side: 'goals' } }, h('p', { class: 'm-fo-chip' }, S.goalsChip),
      h('ol', {}, S.goals.map((g, i) => h('li', {}, h('i', { 'aria-hidden': 'true' }, String(i + 1)), h('span', {}, g.text)))));
    const leave = h('section', { class: 'm-fo-sheet', dataset: { side: 'leave' } }, h('p', { class: 'm-fo-chip' }, S.leave.chip), h('h2', {}, S.leave.title), h('p', { class: 'm-fo-sub' }, S.leave.sub),
      h('ul', {}, S.leave.items.map((x) => h('li', {}, h('b', {}, x.label), h('span', {}, x.tag)))));
    const tab = (side, x, done) => h('p', { class: 'm-fo-tab', dataset: { side } }, h('b', {}, x.label), h('span', {}, x.tag), done ? icon('check', { size: 18 }) : null);
    const left = h('div', { class: 'm-fo-inside' }, goals);
    const root = h('div', { class: 'm-fo', dataset: { open: 'false' } }, tab('bring', S.bring, true), tab('next', S.next),
      h('div', { class: 'm-fo-back' }, leave), h('div', { class: 'm-fo-cover' }, cover, left));
    Z.root.append(root);
    const show = (user) => {
      root.dataset.open = 'true'; root.dataset.play = String(!!user);
      cover.disabled = true; [left, leave].forEach((e) => { e.inert = false; });
      Z.head.querySelector('.m-sc-action').textContent = S.opened;
      later(ctx, user, 1900, () => Z.finish(user));
    };
    [left, leave].forEach((e) => { e.inert = true; });
    cover.addEventListener('click', () => { if (!ctx.revisit) ctx.flags.set('open', 1); show(true); });
    if (ctx.revisit || ctx.flags.get('open')) show(false); else ctx.need(S.need);
    return { unmount: Z.off };
  },
};

/* ---------------------------------------------------------------- twoChats (A2) ----------------------------------- */
export const twoChats = {
  ...on('dots'),
  words: (S, { opt }) => [S.instruction, S.lead, ...opt(S.sides.flatMap((x) => [x.name, x.ask, x.reply, ...x.facts.flatMap((f) => [f.term, f.text])]))],
  mount(ctx) {
    const S = ctx.screen, STOPS = [74, 50, 26]; // the line's place in % of the window: the first side open, both, the second side open
    const Z = scene(ctx, 'two-chats', { action: S.lead });
    const seen = new Set(ctx.revisit ? [0, 1] : ctx.flags.get('seen') || []);
    let at = 1, x = 50;
    const panes = S.sides.map((d, i) => h('section', { class: 'm-tc-pane', dataset: { side: String(i) }, 'aria-label': d.name },
      h('div', { class: 'm-tc-chat' }, bubble('me', d.ask, { hot: String(!!d.hot) }), bubble('ai', d.reply, { bad: 'true' })),
      h('dl', { class: 'm-tc-facts' }, d.facts.map((f) => h('div', { dataset: { key: String(!!f.key) } }, h('dt', {}, icon(f.icon, { size: 20 }), h('span', {}, f.term)), h('dd', {}, f.text))))));
    const line = h('div', { class: 'm-tc-line', role: 'slider', tabindex: '0', 'aria-label': S.lineLabel, 'aria-valuemin': '0', 'aria-valuemax': '2' }, h('span', { class: 'm-tc-grip', 'aria-hidden': 'true' }, icon('arrows', { size: 26 })));
    const body = h('div', { class: 'm-tc-body' }, panes, line);
    const win = h('section', { class: 'm-tc-win m-win' }, h('header', { class: 'm-win-bar' }, h('i'), h('i'), h('i'), h('span', {}, S.window)), body);
    const names = S.sides.map((d, i) => { const b = h('button', { class: 'm-tc-name', type: 'button', dataset: { side: String(i) } }, icon('check', { size: 20 }), h('span', {}, d.name)); b.addEventListener('click', () => go(i === 0 ? 0 : 2, true)); return b; });
    Z.root.append(win, h('div', { class: 'm-tc-names' }, names));
    const place = (v) => { x = v; body.style.setProperty('--x', v + '%'); };
    const open = (k) => { win.dataset.open = k === 0 ? '0' : k === 2 ? '1' : ''; };
    function go(k, user) {
      at = k; place(STOPS[k]); open(k);
      line.setAttribute('aria-valuenow', String(k)); line.setAttribute('aria-valuetext', k === 1 ? S.both : S.sides[k === 0 ? 0 : 1].name);
      if (k !== 1) { seen.add(k === 0 ? 0 : 1); if (!ctx.revisit) ctx.flags.set('seen', [...seen]); }
      names.forEach((b, i) => { b.dataset.seen = String(seen.has(i)); b.dataset.on = String((k === 0 && i === 0) || (k === 2 && i === 1)); });
      if (seen.size === 2) { ctx.complete(); ctx.unlockNext({ focus: false }); } else ctx.need(S.need);
      if (user) win.dataset.play = 'true';
    }
    let drag = null;
    line.addEventListener('pointerdown', (e) => { drag = e.pointerId; line.setPointerCapture(e.pointerId); win.dataset.drag = 'true'; e.preventDefault(); line.focus({ preventScroll: true }); });
    line.addEventListener('pointermove', (e) => {
      if (drag !== e.pointerId) return;
      const r = body.getBoundingClientRect(), v = Math.max(22, Math.min(78, ((e.clientX - r.left) / r.width) * 100));
      place(v); open(v > 63 ? 0 : v < 37 ? 2 : 1);
    });
    const drop = (e) => { if (drag !== e.pointerId) return; drag = null; win.dataset.drag = 'false'; go(x > 60 ? 0 : x < 40 ? 2 : 1, true); };
    line.addEventListener('pointerup', drop); line.addEventListener('pointercancel', drop);
    line.addEventListener('keydown', (e) => {
      const k = { ArrowRight: at - 1, ArrowUp: at - 1, ArrowLeft: at + 1, ArrowDown: at + 1, Home: 2, End: 0 }[e.key];
      if (k === undefined) return; e.preventDefault(); go(Math.max(0, Math.min(2, k)), true);
    });
    go(1, false);
    if (!ctx.revisit && !seen.size) ctx.ghost({ type: 'line', steps: () => [{ el: line, tap: () => {}, hold: 900 }], restore: () => {} });
    return { unmount: Z.off };
  },
};

/* ---------------------------------------------------------------- stampIt (A3) ------------------------------------ */
// the same four situations, answers and tracking as the kit's decision pair: choose, then one Check ("Stamp it"), one try
export const stampIt = {
  ...on('darkblur'),
  words: (S, { opt }) => [S.instruction, S.lead, ...opt(S.situations.flatMap((x) => [x.page.title, ...x.page.lines.filter((l) => l.text).map((l) => l.text), ...x.chat.map((c) => c.text), ...x.options.map((o) => o.label)]))],
  mount(ctx) {
    const S = ctx.screen, ui = ctx.ui, n = S.situations.length;
    const Z = scene(ctx, 'stamp-it', { action: S.lead });
    let k = ctx.revisit ? 0 : ctx.flags.get('k') || 0, pick = -1, solved = false;
    const page = h('section', { class: 'm-si-page', 'aria-live': 'polite' }), ink = h('p', { class: 'm-si-ink', hidden: true }), old = h('p', { class: 'm-si-ink m-si-old', hidden: true });
    const chat = h('div', { class: 'm-si-chat' });
    const phone = h('section', { class: 'm-si-phone', 'aria-label': S.phone }, still_(S.picture, 'm-si-hand'), h('div', { class: 'm-si-glass' }, h('p', { class: 'm-si-who' }, icon('speech', { size: 20 }), h('span', {}, S.phone)), chat, h('i', { class: 'm-si-type', 'aria-hidden': 'true' })));
    const stamps = h('div', { class: 'm-si-stamps', role: 'group', 'aria-label': S.instruction });
    const go = button(S.stamp, 'm-sc-main m-si-go', () => commit(), 'check'); go.dataset.action = 'check'; go.prepend(icon('lock', { size: 17 }));
    const fb = h('div', { class: 'm-fbk m-si-fb', role: 'status' });
    const count = h('p', { class: 'm-si-count' });
    const dock = h('div', { class: 'm-si-dock' }, h('p', { class: 'm-si-ask' }, S.ask), stamps, go);
    Z.root.append(phone, page, dock, h('div', { class: 'm-si-low' }, fb));
    const inkOf = (o, state) => { ink.hidden = false; ink.textContent = o.label; ink.dataset.state = state; ink.dataset.id = o.id; };
    function choose(i) {
      pick = i; [...stamps.children].forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
      inkOf(S.situations[k].options[i], 'ghost'); go.disabled = false;
    }
    function commit() {
      if (solved || pick < 0) return;
      const x = S.situations[k], o = x.options[pick];
      ctx.answer({ trackingId: x.trackingId, response: letter(pick), result: o.correct ? 'correct' : 'wrong' });
      if (!ctx.revisit) ctx.flags.set('k', k + 1);
      solve(o, true);
    }
    function solve(o, user) { // o: the stamp the learner chose; a wrong one is struck out and the right one lands over it
      solved = true;
      const x = S.situations[k], right = x.options.find((q) => q.correct), last = k === n - 1;
      dock.hidden = true; phone.dataset.done = 'true';
      inkOf(o, o.correct ? 'right' : 'wrong'); ink.dataset.play = String(!!user);
      if (!o.correct) later(ctx, user, 900, () => { if (S.situations[k] === x) { old.hidden = false; old.textContent = o.label; old.dataset.id = o.id; inkOf(right, 'right'); ink.dataset.play = 'false'; void ink.offsetWidth; ink.dataset.play = String(!!user); } });
      fb.hidden = false; fb.dataset.state = o.correct ? 'right' : 'wrong'; fb.dataset.play = String(!!user);
      const next = last ? null : fbCard.next(ui.buttons.nextSituation, (e) => { k++; if (ctx.revisit) again(true); else show(true, e); });
      if (next) next.dataset.action = 'nextSituation';
      fbCard(fb, { ui, right: !!o.correct, text: o.feedback, next });
      if (last) Z.finish(user); else if (user) next.focus({ preventScroll: true });
    }
    function show(user, e = null) {
      const x = S.situations[k]; ctx.scoreOf(x.trackingId || null); // (only one of the four is scored)
      solved = false; pick = -1; dock.hidden = false; fb.hidden = true; fb.replaceChildren(); ink.hidden = true; old.hidden = true; phone.dataset.done = 'false'; go.disabled = true;
      count.textContent = ui.progress.situation.replace('{i}', k + 1).replace('{n}', n);
      page.replaceChildren(count, h('h2', {}, x.page.title), h('p', { class: 'w-sr-only' }, x.text), ...pageLines(x.page.lines), old, ink);
      chat.replaceChildren(...x.chat.map((c) => bubble(c.who, c.text)));
      stamps.replaceChildren(...x.options.map((o, i) => { const b = h('button', { class: 'm-si-stamp', type: 'button', 'aria-pressed': 'false', dataset: { id: o.id } }, h('b', {}, o.label), h('span', {}, o.sub)); b.addEventListener('click', () => choose(i)); return b; }));
      [page, phone].forEach((c) => { c.dataset.play = 'false'; void c.offsetWidth; c.dataset.play = String(!!user && !still(ctx)); });
      if (user) goOn(e, page, stamps.firstChild);
      ctx.need(S.need);
    }
    // coming back: from the first one, each with the learner's own stamp
    function again(focus) {
      const x = S.situations[k], a = ctx.firstAnswer?.(x.trackingId);
      show(false); solve(x.options.find((o, i) => letter(i) === a?.response) || x.options.find((o) => o.correct), false);
      if (focus) { const next = fb.querySelector('button'); if (next) next.focus({ preventScroll: true }); else ctx.unlockNext({ focus: true }); }
    }
    if (ctx.revisit) { again(false); ctx.unlockNext({ focus: false }); }
    else if (k >= n) { k = n - 1; again(false); } else show(false);
    // the hand shows the way once: along the two stamps (never over the words to compare)
    if (!ctx.revisit && k === 0) ctx.ghost({ type: 'stamp', steps: () => [...sweepSteps([...stamps.children])], restore: () => {} });
    return { unmount: Z.off };
  },
};

/* ---------------------------------------------------------------- liveChat (C2) ----------------------------------- */
export const liveChat = {
  ...on('darkblur'),
  words: (S, { opt }) => [S.instruction, S.lead, ...opt([S.pickTitle, S.ask, S.empty, ...S.options.map((o) => o.label), S.log.title, S.log.right, S.log.wrong, S.sentLabel, S.rightLabel])],
  mount(ctx) {
    const S = ctx.screen, ui = ctx.ui;
    const Z = scene(ctx, 'live-chat', { action: S.lead });
    let pick = -1, sent = false;
    const talk = h('div', { class: 'm-lc-talk', 'aria-live': 'polite' }, bubble('me', S.ask));
    const drafts = h('div', { class: 'm-lc-drafts', role: 'group', 'aria-label': S.instruction }, S.options.map((o, i) => { const b = h('button', { class: 'm-lc-draft', type: 'button', 'aria-pressed': 'false', dataset: { id: o.id } }, o.label); b.addEventListener('click', () => choose(i)); return b; }));
    const box = h('p', { class: 'm-lc-text', dataset: { empty: 'true' } }, S.empty);
    const send = h('button', { class: 'm-lc-send', type: 'button', disabled: true, dataset: { action: 'check' } }, icon('lock', { size: 17 }), h('span', {}, ui.buttons.send)); send.addEventListener('click', () => post(true));
    const write = h('div', { class: 'm-lc-write' }, box, send);
    const fb = h('div', { class: 'm-fbk m-lc-fb', role: 'status', hidden: true });
    const win = h('section', { class: 'm-lc-win m-win' }, h('header', { class: 'm-win-bar' }, h('i'), h('i'), h('i'), h('span', {}, S.window)), h('div', { class: 'm-lc-body' }, talk, write));
    const side = h('section', { class: 'm-lc-side' }, h('h2', { class: 'm-lc-pick' }, S.pickTitle), drafts);
    // (the log opens with Send: before it, it would give the answer away)
    const log = h('aside', { class: 'm-lc-log', 'aria-live': 'polite', hidden: true }, h('h2', {}, icon('history', { size: 22 }), h('span', {}, S.log.title)));
    // what the assistant said, and what it only did
    const said = (o, extra) => [bubble('ai', o.say || o.label, extra), o.then ? h('p', { class: 'm-lc-then' }, o.then) : null].filter(Boolean);
    side.append(log, fb); Z.root.append(h('div', { class: 'm-lc' }, win, side)); // (the feedback last, at the bottom)
    function choose(i) {
      pick = i; [...drafts.children].forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
      box.dataset.empty = 'false'; box.textContent = S.options[i].label; box.dataset.play = 'false'; void box.offsetWidth; box.dataset.play = String(!still(ctx));
      send.disabled = false;
    }
    const write1 = (whose, text, on, user) => { log.hidden = false; log.append(h('p', { class: 'm-lc-entry', dataset: { on, play: String(!!user) } }, h('small', {}, whose), h('span', {}, text))); };
    function post(user) {
      if (sent || pick < 0) return; sent = true;
      const o = S.options[pick], right = S.options.find((q) => q.correct);
      if (user) ctx.answer({ trackingId: S.tracking[0].id, response: letter(pick), result: o.correct ? 'correct' : 'wrong' });
      drafts.remove(); side.firstChild.remove(); write.remove(); win.dataset.sent = 'true';
      if (!o.correct) talk.append(h('p', { class: 'm-lc-mine' }, S.sentLabel));
      talk.append(...said(o, { state: o.correct ? 'right' : 'wrong', play: String(!!user) }));
      if (o.correct) later(ctx, user, 700, () => write1(S.sentLabel, S.log.right, 'yes', user));
      else {
        write1(S.sentLabel, S.log.wrong, 'no', user);
        later(ctx, user, 1500, () => { talk.append(h('p', { class: 'm-lc-right' }, S.rightLabel), bubble('ai', right.label, { state: 'right', play: String(!!user) })); write1(S.rightLabel, S.log.right, 'yes', user); });
      }
      fb.hidden = false; fb.dataset.state = o.correct ? 'right' : 'wrong'; fb.dataset.play = String(!!user);
      fbCard(fb, { ui, right: !!o.correct, text: o.feedback });
      Z.finish(user);
    }
    if (ctx.revisit) { // coming back: the reply the learner sent
      const a = ctx.firstAnswer?.(S.tracking[0].id), own = S.options.findIndex((o, i) => letter(i) === a?.response);
      pick = own >= 0 ? own : S.options.findIndex((o) => o.correct); post(false);
    } else { ctx.need(S.need); ghostSweep(ctx, 'reply', () => [...drafts.children], [send]); }
    return { unmount: Z.off };
  },
};

/* ---------------------------------------------------------------- monitors (C2b) ---------------------------------- */
// two tries over three photo cards: who hears about each try (Noy, 24 Dec 2026: the words on a photo of three monitors were
// neither real nor clear; now a photo of each one who is told, and the words under it)
export const monitors = {
  ...on('dots'),
  words: (S, { opt }) => [S.instruction, S.lead, S.keyLine, ...opt([S.first.text, S.again.text, ...S.steps.flatMap((x) => [x.title, x.text, x.first, x.second]), S.button])],
  mount(ctx) {
    const S = ctx.screen;
    const Z = scene(ctx, 'monitors', { action: S.lead });
    const done = ctx.revisit || !!ctx.flags.get('again');
    const attempt = (n, x) => h('p', { class: 'm-mo-try', dataset: { n: String(n) } }, h('b', {}, x.who), h('span', {}, x.text));
    const cards = S.steps.map((x) => {
      const say = h('span', {}, x.first), mark = h('i', { 'aria-hidden': 'true' }, icon('check', { size: 18 }));
      return { x, say, el: h('li', { class: 'm-mo-card', dataset: { state: 'off' } }, still_(x.picture, 'm-mo-pic'), h('div', { class: 'm-mo-body' }, h('h2', {}, x.title), h('p', { class: 'm-mo-log' }, mark, say), h('p', { class: 'm-mo-text' }, x.text))) };
    });
    const btn = button(S.button, 'm-sc-main m-mo-btn', () => again(true), 'rotate-ccw');
    const second = attempt(2, S.again); second.hidden = true;
    const key = h('p', { class: 'm-mo-key', hidden: true }, S.keyLine);
    Z.root.append(h('div', { class: 'm-mo', 'aria-live': 'polite' }, h('div', { class: 'm-mo-tries' }, attempt(1, S.first), btn, second), h('ul', { class: 'm-mo-cards' }, cards.map((c) => c.el)), key));
    const set = (c, state, user) => { c.el.dataset.state = state; c.el.dataset.play = String(!!user); c.say.textContent = state === 'again' ? c.x.second : c.x.first; };
    function again(user) {
      if (user && !ctx.revisit) ctx.flags.set('again', 1);
      btn.remove(); second.hidden = false; second.dataset.play = String(!!user);
      cards.forEach((c, i) => later(ctx, user, 800 + i * 900, () => set(c, 'again', user)));
      later(ctx, user, 3600, () => { key.hidden = false; key.dataset.play = String(!!user); Z.finish(user); });
    }
    set(cards[0], 'first'); set(cards[1], 'first');
    if (done) again(false); else ctx.need(S.need); // (one button, named in the line: no hand)
    return { unmount: Z.off };
  },
};

/* ---------------------------------------------------------------- versions (D2) ----------------------------------- */
// a guess, not scored (one neutral answer, the first version opened): each version marks on the page what changed in it
export const versions = {
  ...on('dots'),
  words: (S, { opt }) => [S.instruction, S.lead, S.feedback.verdict, S.feedback.text, ...opt([S.file, ...S.page.map((p) => p.text), S.history, ...S.options.flatMap((o) => [o.version, o.label, o.mark])])],
  mount(ctx) {
    const S = ctx.screen;
    const Z = scene(ctx, 'versions', { action: S.lead });
    const seen = new Set(ctx.revisit ? S.options.map((o) => o.id) : ctx.flags.get('seen') || []);
    const title = h('span', {}, S.file), tag = h('span', { class: 'm-vh-mark', hidden: true });
    const rows = S.page.map((p) => h(p.kind === 'head' ? 'h2' : 'p', { class: 'm-vh-row', dataset: { id: p.id, kind: p.kind || 'text' } }, p.text));
    const sheet = h('div', { class: 'm-vh-sheet' }, rows, tag);
    const win = h('section', { class: 'm-vh-win m-win', 'aria-live': 'polite' }, h('header', { class: 'm-win-bar' }, h('i'), h('i'), h('i'), title), sheet);
    const btns = S.options.map((o, i) => { const b = h('button', { class: 'm-vh-ver', type: 'button', 'aria-pressed': 'false', dataset: { id: o.id } }, h('b', {}, o.version, icon('check', { size: 18 })), h('span', {}, o.label)); b.addEventListener('click', () => open(i, true)); return b; });
    const end = h('div', { class: 'm-vh-end', role: 'status', hidden: true }, h('b', {}, S.feedback.verdict), h('span', {}, S.feedback.text));
    Z.root.append(win, h('section', { class: 'm-vh-side' }, h('div', { class: 'm-vh-top' }, h('h2', {}, icon('history', { size: 22 }), h('span', {}, S.history))), h('div', { class: 'm-vh-list' }, btns)), end);
    function open(i, user) {
      const o = S.options[i];
      if (user && !seen.size) ctx.answer({ trackingId: S.tracking[0].id, response: letter(i), result: 'neutral' });
      seen.add(o.id); if (!ctx.revisit) ctx.flags.set('seen', [...seen]);
      btns.forEach((b, j) => { b.setAttribute('aria-pressed', String(j === i)); });
      title.textContent = `${S.file} · ${o.version}`;
      rows.forEach((r) => { r.dataset.new = String(o.marks.includes(r.dataset.id)); });
      tag.hidden = false; tag.textContent = o.mark; tag.dataset.v = o.id;
      win.dataset.v = o.id; win.dataset.play = 'false'; void win.offsetWidth; win.dataset.play = String(!!user && !still(ctx));
      paint(user);
    }
    function paint(user) {
      btns.forEach((b) => { b.dataset.seen = String(seen.has(b.dataset.id)); });
      if (seen.size < S.options.length) { ctx.need(S.need); return; }
      later(ctx, user, 900, () => { if (end.hidden) { end.hidden = false; end.dataset.play = String(!!user); ctx.complete(); ctx.unlockNext({ focus: false }); } });
    }
    paint(false);
    if (ctx.revisit) open(0, false); else if (!seen.size) ghostSweep(ctx, 'versions', () => btns);
    return { unmount: Z.off };
  },
};

/* ---------------------------------------------------------------- keyring (E3) ------------------------------------ */
// the four keys on the photo (assets/img/e3-keys.jpg): each key's middle; its hit box reaches from the hook to the tip
const KEYS = [713, 815, 916, 1015], SHIFT = 72; // SHIFT: the photo moved right, so the keys stand in the middle of the card
export const keyring = {
  ...on('dots'),
  words: (S, { opt }) => [S.instruction, S.lead, S.keyLine, ...opt([S.noteLabel, S.note, S.start, S.level, ...S.levels.flatMap((l) => [l.name, l.can, l.risk, l.title, l.text, l.outcome])])],
  mount(ctx) {
    const S = ctx.screen, L = S.levels, n = L.length;
    const Z = scene(ctx, 'keyring', { action: S.lead });
    Z.picture(S.picture, 656, 215, 560, 414, SHIFT);
    let top = ctx.revisit ? n : ctx.flags.get('lv') || 0; // the keys given so far
    const can = L.map((l) => h('li', { class: 'm-kr-can' }, icon('lock', { size: 17 }), h('span', {}, l.can)));
    const note = h('p', { class: 'm-kr-note' }, h('b', {}, S.noteLabel), h('span', {}, S.note));
    const out = h('div', { class: 'm-kr-out', 'aria-live': 'polite' });
    const key = h('p', { class: 'm-kr-key', hidden: true }, S.keyLine);
    const win = h('section', { class: 'm-kr-win m-win' }, h('header', { class: 'm-win-bar' }, h('i'), h('i'), h('i'), h('span', {}, S.window)), h('div', { class: 'm-kr-body' }, h('ul', { class: 'm-kr-cans' }, can), note, out, key),
      h('div', { class: 'm-kr-risk', 'aria-hidden': 'true' }, h('i')));
    const mails = h('div', { class: 'm-kr-mails', 'aria-hidden': 'true' }, [0, 1, 2].map(() => h('span', {}, icon('external-link', { size: 26 }))));
    Z.pin(win, 64, 215, 572); Z.pin(mails, 656, 229, 560, 44);
    const keys = L.map((l, i) => {
      const b = h('button', { class: 'm-kr-hook', type: 'button', dataset: { n: String(l.n) } }, h('span', { class: 'm-kr-tag' }, h('b', {}, S.level.replace('{n}', l.n), icon('check', { size: 14 })), h('span', {}, l.name)));
      Z.pin(b, KEYS[i] + SHIFT - 48, 270, 96, 232); b.addEventListener('click', () => { if (i > top) { win.dataset.play = ''; keys[top].dataset.nudge = 'true'; setTimeout(() => { keys[top].dataset.nudge = 'false'; }, 700); return; } give(i + 1, true); });
      return b;
    });
    function give(lv, user) {
      const l = L[lv - 1]; top = Math.max(top, lv);
      if (!ctx.revisit) ctx.flags.set('lv', top);
      show(lv, user);
      if (top === n) { const was = key.hidden; later(ctx, user && was, 1700, () => { key.hidden = false; key.dataset.play = String(!!user && was); ctx.complete(); ctx.unlockNext({ focus: false }); }); } else ctx.need(S.need);
      out.replaceChildren(h('p', { class: 'm-kr-chip' }, l.risk), h('p', { class: 'm-kr-what' }, h('b', {}, l.title), h('span', {}, l.text)), h('p', { class: 'm-kr-end' }, l.outcome));
    }
    function show(lv, user) {
      win.dataset.lv = String(lv); mails.dataset.lv = String(lv); [win, mails].forEach((e) => { e.dataset.play = ''; void e.offsetWidth; e.dataset.play = user && !still(ctx) ? String(lv) : ''; });
      can.forEach((c, i) => { const on = i < lv; if (c.dataset.on !== String(on)) c.replaceChild(icon(on ? 'check' : 'lock', { size: 17 }), c.firstChild); c.dataset.on = String(on); c.dataset.new = String(i === lv - 1 && !!user); });
      keys.forEach((b, i) => { b.dataset.state = i < lv ? 'given' : i <= top && top < n ? 'next' : i < top ? 'given' : 'wait'; b.setAttribute('aria-pressed', String(i === lv - 1)); b.setAttribute('aria-disabled', String(i > top)); });
    }
    if (top) give(top, false);
    else { show(0, false); out.replaceChildren(h('p', { class: 'm-kr-start' }, S.start)); ctx.need(S.need); ctx.ghost({ type: 'keys', steps: () => [{ el: keys[0], tap: () => {}, hold: 900 }], restore: () => {} }); }
    return { unmount: Z.off };
  },
};

/* ---------------------------------------------------------------- signForm (F1) ----------------------------------- */
const SIGNATURE = 'M4 34C10 14 18 6 22 10s-6 22-8 24 6-20 12-22 0 20 4 20 8-18 12-16-4 16 2 16c8 0 8-14 14-14s-6 14 0 14 10-12 16-12-2 10 4 10 14-6 26-10';
export const signForm = {
  ...on('dots'),
  words: (S, { opt }) => [S.instruction, S.lead, S.part.title, ...S.part.items.map((x) => x.term), ...opt([S.form, S.you, S.other, S.missing, S.hold, ...S.rows.map((r) => r.text), ...S.part.items.map((x) => x.text)])],
  mount(ctx) {
    const S = ctx.screen;
    const Z = scene(ctx, 'sign-form', { action: S.lead });
    const signed = new Set(ctx.revisit ? S.rows.map((r) => r.id) : ctx.flags.get('s') || []);
    const rows = S.rows.map((r) => {
      const pen = s('svg', { class: 'm-sf-pen', viewBox: '0 0 128 44', 'aria-hidden': 'true' }); pen.append(s('path', { d: SIGNATURE, pathLength: '100' }));
      const b = h('button', { class: 'm-sf-line', type: 'button', 'aria-label': `${S.sign} ${S.you}: ${r.text}` }, h('span', { class: 'm-sf-ink' }, h('i', {}, icon('write', { size: 18 }), S.sign), pen), h('small', {}, S.you));
      const other = h('p', { class: 'm-sf-other' }, h('span', { class: 'm-sf-ink' }), h('small', {}, S.other));
      const li = h('li', { class: 'm-sf-row', dataset: { id: r.id } }, h('p', {}, r.text), h('div', {}, b, other));
      b.addEventListener('click', () => { if (signed.has(r.id)) return; signed.add(r.id); if (!ctx.revisit) ctx.flags.set('s', [...signed]); paint(r.id); });
      return { r, li, b, other };
    });
    const hold = h('p', { class: 'm-sf-hold', hidden: true }, S.hold);
    const form = h('section', { class: 'm-sf-form' }, h('div', { class: 'm-sf-top' }, h('h2', {}, S.form), hold), h('ol', {}, rows.map((x) => x.li)));
    const part = h('section', { class: 'm-sf-part', 'aria-live': 'polite', hidden: true }, h('h2', {}, S.part.title), h('ul', {}, S.part.items.map((x) => h('li', {}, h('i', { 'aria-hidden': 'true' }, icon(x.icon, { size: 24 })), h('b', {}, x.term), h('span', {}, x.text)))));
    const pen = still_(S.picture, 'm-sf-photo');
    Z.root.append(pen, part, form);
    function paint(just = null) {
      rows.forEach(({ r, li, b, other }) => { const on = signed.has(r.id); li.dataset.on = String(on); li.dataset.play = String(r.id === just); if (on) { b.setAttribute('aria-disabled', 'true'); later(ctx, r.id === just, 800, () => { li.dataset.stop = 'true'; other.querySelector('small').textContent = S.missing; }); } });
      if (!signed.size) { ctx.need(S.need); return; }
      if (S.after) Z.head.querySelector('.m-sc-action').textContent = S.after;
      const first = part.hidden;
      later(ctx, !!just && first, 1300, () => { hold.hidden = false; hold.dataset.play = String(!!just && first); });
      later(ctx, !!just && first, 1900, () => { pen.remove(); part.hidden = false; part.dataset.play = String(!!just && first); ctx.complete(); ctx.unlockNext({ focus: false }); });
    }
    paint();
    if (!signed.size) ctx.ghost({ type: 'sign', steps: () => [{ el: rows[0].b, tap: () => {}, hold: 900 }], restore: () => {} });
    return { unmount: Z.off };
  },
};

/* ---------------------------------------------------------------- records (F6) ------------------------------------ */
// Noy, 24 Dec 2026, idea 10: choose where the company works. The message on the left never changes; the pile of records to
// keep grows. All three seen: the line to remember, and who decides.
export const records = {
  ...on('darkblur'),
  words: (S, { opt }) => [S.instruction, S.lead, S.message, S.same, S.pile, ...opt([...S.places.flatMap((p) => [p.label, p.sheet, p.text]), S.keyLine, S.end])],
  mount(ctx) {
    const S = ctx.screen, all = S.places.map((p) => p.id);
    const Z = scene(ctx, 'records', { action: S.lead });
    const seen = new Set(ctx.revisit ? all : ctx.flags.get('r') || []);
    const same = h('p', { class: 'm-rc-tag' }, S.same);
    const left = h('section', { class: 'm-rc-left' }, h('p', { class: 'm-rc-msg' }, S.message), same);
    const key = h('section', { class: 'm-rc-key', 'aria-live': 'polite' });
    const pile = h('div', { class: 'm-rc-pile', 'aria-hidden': 'true' });
    const text = h('p', { class: 'm-rc-text', 'aria-live': 'polite' });
    const right = h('section', { class: 'm-rc-right' }, pile, h('div', { class: 'm-rc-under' }, h('p', { class: 'm-rc-tag' }, S.pile), text));
    const btns = S.places.map((p) => { const b = button(p.label, 'm-rc-btn', () => pick(p, true), 'map'); b.setAttribute('aria-pressed', 'false'); b.dataset.id = p.id; return b; });
    Z.root.append(left, right, key, h('div', { class: 'm-rc-btns', role: 'group', 'aria-label': S.lead }, btns));
    let had = 0;
    function pick(p, user) {
      seen.add(p.id);
      if (user && !ctx.revisit) ctx.flags.set('r', [...seen]);
      btns.forEach((b) => { b.setAttribute('aria-pressed', String(b.dataset.id === p.id)); b.dataset.seen = String(seen.has(b.dataset.id)); });
      pile.replaceChildren(...Array.from({ length: p.sheets }, (_, i) => {
        const top = i === p.sheets - 1, e = h('div', { class: 'm-rc-sheet', dataset: { new: String(!!user && i >= had) } }, top ? h('b', {}, p.sheet) : null, h('i'), h('i'));
        e.style.setProperty('--i', String(i)); e.style.setProperty('--d', String(Math.max(0, i - had))); e.style.setProperty('--turn', [0, -1.4, 1.1, -.7, 1.5, -1.1, .4][i % 7] + 'deg');
        return e;
      }));
      had = p.sheets;
      text.textContent = p.text;
      if (seen.size > 1) { same.textContent = S.sameAfter; same.dataset.on = 'true'; }
      if (seen.size === all.length) {
        if (!key.firstChild) { key.append(h('p', { class: 'm-rc-line' }, S.keyLine), h('p', { class: 'm-rc-end' }, S.end)); key.dataset.play = String(!!user && !still(ctx)); }
        Z.finish(false);
      } else ctx.need(S.need);
    }
    if (seen.size) pick(S.places.filter((p) => seen.has(p.id)).at(-1), false);
    else { ctx.need(S.need); ghostSweep(ctx, 'records', () => btns); }
    return { unmount: Z.off };
  },
};
