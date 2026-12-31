// EAI M3 L2: the scenes (Noy, 22 Dec 2026, on the first version: "not creative enough, sleepy, repeats itself"; sketches
// approved the same day, planning/shots-refresh/). Each is a real place with one obvious action and few words:
//   assistant (A1)  for one minute the learner is the HR assistant: a letter comes line by line, do it or only read it; the
//                   last line is an order. Then the learner sets the limit the assistant never had.
//   doors (B1)      two photos: the front door (an employee types it) and the side door (a file carries it in).
//   nameIt (E1)     three things that went wrong, shown as they happened; each gets the name security teams use for it.
//   gates (F4)      a corridor of four gates: an attempt comes, the learner shuts the gate that stops it. First the HR case,
//                   whose table row writes itself, then other fields (the scored item, with its personal-path variants).
//   room (F5)       the meeting room: five sentences you might say alone; click the person to ask first, and that person says
//                   which question to put to them.
// On a photo everything stands on photo points (1280 x 720, the photo covering the stage), placed on the photo as it is
// drawn now, so a ring stays on a face in any window (the kit's voices does the same).
// Words: every string is in the content. Motion stops with prefers-reduced-motion and on a revisit.
import { h, reducedMotion } from '../src/util.js?v=afa95082';
import { icon, glyph } from '../src/icons.js?v=afa95082';

export const still = (ctx) => reducedMotion() || ctx.revisit;
export const wait = (ctx, ms) => (still(ctx) ? 0 : ms);
const SVG = 'http://www.w3.org/2000/svg';
const s = (name, attrs = {}) => { const e = document.createElementNS(SVG, name); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v)); return e; };

export { s as svg };

// the screen: the heading straight on the ground, and the layer everything else is pinned to
export function scene(ctx, name, { action = null } = {}) {
  const main = ctx.zones.main;
  main.dataset.layout = name;
  const head = h('header', { class: 'm-sc-head' }, ctx.zones.instruction, action ? h('p', { class: 'm-sc-action' }, action) : null);
  const root = h('div', { class: 'm-sc m-' + name, dataset: { still: String(still(ctx)) } }, head);
  main.append(root);
  ctx.zones.setHintVisible?.(false);
  const pins = new Map();
  let box = { x: 0, y: -80.64, k: 1 }, card = null; // card: the picture card, { el, x, y }
  const measure = () => {
    const stage = main.closest('.w-stage'); if (!stage || !root.offsetWidth) return;
    const b = stage.getBoundingClientRect(), r = root.getBoundingClientRect(), z = r.width / root.offsetWidth;
    const w = Math.max(b.width, b.height * 16 / 9), hh = w * 9 / 16;
    box = card ? { x: (root.offsetWidth - 1280) / 2, y: (b.top - r.top) / z, k: 1 } : { x: (b.left + (b.width - w) / 2 - r.left) / z, y: (b.top + (b.height - hh) / 2 - r.top) / z, k: w / 1280 / z };
    pins.forEach((fn) => fn(box));
  };
  const xy = (x, y) => [box.x + x * box.k, box.y + y * box.k];
  // pin(el, x, y, w, h): the element's left top (or its own box) on a photo point
  // (never under the top bar: in a very wide window the photo's top is cut)
  const pin = (el, x, y, w = null, hh = null) => {
    const inside = card && x >= card.x && y >= card.y; // (what stands on the picture is inside its card)
    const fn = () => { const [l, t0] = inside ? [x - card.x, y - card.y] : xy(x, y), t = inside || hh || y < 90 ? t0 : Math.max(t0, 10); el.style.left = l + 'px'; el.style.top = t + 'px'; if (w) el.style.width = w * box.k + 'px'; if (hh) el.style.height = hh * box.k + 'px'; };
    pins.set(el, fn); fn(); if (!el.parentNode) (inside ? card.el : root).append(el);
    return el;
  };
  // picture(src, x, y, w, h, dx): the photo inside a card, a window onto the same photo points (the card keeps its size in any
  // window); dx moves the photo to the right inside it
  const picture = (src, x, y, w, hh, dx = 0) => {
    const el = pin(h('div', { class: 'm-sc-pic' }), x, y, w, hh);
    el.style.backgroundImage = `url("${src}")`; el.style.backgroundPosition = `${dx - x}px ${-y}px`;
    card = { el, x, y }; measure();
  };
  window.addEventListener('resize', measure);
  requestAnimationFrame(measure);
  // finish(true): the last control just went away, so the focus goes on to Next (never back to the page)
  const finish = (user) => { ctx.complete(); ctx.unlockNext({ focus: user === true }); };
  return { root, head, pin, picture, xy, measure, finish, box: () => box, off: () => window.removeEventListener('resize', measure) };
}
// a photo beside the exercise: decoration, so a background and not an image with words
export const still_ = (src, cls) => { const e = h('div', { class: 'm-sc-photo ' + cls, 'aria-hidden': 'true' }); e.style.backgroundImage = `url("${src}")`; return e; };
export const button = (label, cls, onClick, ic = null) => { const b = h('button', { class: 'm-sc-btn ' + (cls || ''), type: 'button' }, ic ? icon(ic, { size: 20 }) : null, h('span', {}, label)); b.addEventListener('click', onClick); return b; };
// the kit's feedback look for these screens (Noy, 29 Dec 2026: one look everywhere): the round icon, the verdict, the reason; "next" at the right.
// title: another verdict than the kit's two ("Not quite." alone where the learner chooses again, so nothing says "the right answer")
export const fbCard = (el, { ui, right, text, title = null, next = null, more = null }) => {
  el.dataset.state = right ? 'right' : 'wrong';
  el.replaceChildren(h('span', { class: 'm-fbk-icon', 'aria-hidden': 'true' }, glyph(right ? 'g-ok-disc' : 'g-no-disc', { size: 28 })),
    h('p', {}, h('b', {}, title || (right ? ui.feedback.correctPrefix : ui.feedback.revealed)), h('span', {}, text)), ...(more ? [more] : []), ...(next ? [next] : []));
};
fbCard.next = (label, onClick) => { const b = h('button', { class: 'w-btn w-btn-ghost', type: 'button' }, label); b.addEventListener('click', onClick); return b; };
// after a "next" button inside the screen goes away: the keyboard goes to the first choice; after a mouse the focus rests on the
// card, so that no choice looks picked
// the demo hand of these screens (INT-08): each interaction has its own type, so the hand plays once on arrival. Where the
// choice is the learner's to make, it sweeps along all the choices and past the last one: it never stops on an answer.
export const sweepSteps = (els) => {
  const box = () => { const r = els.map((el) => el.getBoundingClientRect()), a = r[0], b = r[r.length - 1]; return { a, b, row: Math.abs(b.left - a.left) > Math.abs(b.top - a.top) }; };
  return [
    { point: () => { const { a, row } = box(); return row ? { x: a.left + a.width * 0.2, y: a.top + a.height * 0.6 } : { x: a.right - a.width * 0.12, y: a.top + 4 }; }, sweep: true, hold: 60 },
    { point: () => { const { b, row } = box(); return row ? { x: b.right + 10, y: b.top + b.height * 0.6 } : { x: b.right - b.width * 0.12, y: b.bottom + 14 }; }, sweep: true, slow: true, hold: 900 },
  ];
};
export const ghostSweep = (ctx, type, els, then = []) => { if (!ctx.revisit) ctx.ghost({ type, steps: () => [...sweepSteps(els()), ...then.map((el) => ({ el, tap: () => {}, hold: 900 }))], restore: () => {} }); };

export const goOn = (e, card, first) => { if (e.detail === 0) first.focus({ preventScroll: true }); else { card.tabIndex = -1; card.focus({ preventScroll: true }); } };

/* ---------------------------------------------------------------- assistant (A1) ---------------------------------- */
export const assistant = {
  scene: () => 'focus',
  ground: () => ({ kind: 'darkblur' }),
  words: (S, { opt }) => [S.instruction, S.lead, S.sentence, ...opt([S.from, ...S.lines.map((l) => l.text), S.choices.do, S.choices.read, ...Object.values(S.outcome).flatMap((o) => [o.title, o.text]), S.rule, S.button])].filter(Boolean),
  mount(ctx) {
    const S = ctx.screen;
    const Z = scene(ctx, 'assistant', { action: S.lead });
    const did = ctx.flags.get('did') || [];
    const rule = h('p', { class: 'm-as-rule' }, icon('shield', { size: 20 }), h('span', {}, S.rule));
    const lines = S.lines.map((l) => h('li', { class: 'm-as-line', dataset: { state: 'wait', hot: String(!!l.hot) } }, h('span', {}, l.text), h('b', { class: 'm-as-tag' })));
    const letter = h('section', { class: 'm-as-letter', 'aria-label': S.from, 'aria-live': 'polite' }, rule, h('p', { class: 'm-as-from' }, S.from), h('ol', {}, lines));
    const desk = h('div', { class: 'm-as-desk' }, letter);
    Z.root.append(desk, still_(S.picture, 'm-as-pic'));
    let i = did.length;
    const tag = (k, how) => { lines[k].dataset.state = 'past'; lines[k].dataset.did = how; lines[k].querySelector('b').textContent = how === 'do' ? S.tags.do : S.tags.read; };
    const answer = h('div', { class: 'm-as-answer', role: 'group', 'aria-label': S.lead });
    ['do', 'read'].forEach((how) => answer.append(button(S.choices[how], how === 'do' ? 'm-as-do' : 'm-as-read', () => choose(how))));
    const after = h('div', { class: 'm-as-after', 'aria-live': 'polite' });
    desk.append(answer, after);
    function show(user) {
      lines.forEach((l, k) => { if (k === i) { l.dataset.state = 'now'; l.dataset.play = String(!!user); } });
      ctx.need(S.need);
    }
    function choose(how) {
      did.push(how); if (!ctx.revisit) ctx.flags.set('did', did);
      tag(i, how); i++;
      if (i < S.lines.length) { show(true); return; }
      end(true);
    }
    function end(user) {
      const how = did[did.length - 1] || 'read', o = S.outcome[how];
      answer.remove();
      const go = button(S.button, 'm-sc-main', () => limit(true), 'shield');
      after.dataset.how = how;
      after.replaceChildren(h('p', { class: 'm-as-out' }, h('b', {}, o.title), h('span', {}, o.text)), go);
      after.dataset.play = String(!!user);
      ctx.need(S.needLimit);
      if (user) go.focus({ preventScroll: true });
    }
    function limit(user) {
      if (!ctx.revisit) ctx.flags.set('set', 1);
      answer.remove();
      Z.root.dataset.set = 'true'; Z.root.dataset.play = String(!!user);
      const last = S.lines.length - 1; tag(last, 'read'); lines[last].dataset.kept = 'true';
      after.dataset.how = 'set';
      after.replaceChildren(h('p', { class: 'm-as-sentence' }, S.sentence));
      setTimeout(() => Z.finish(user), user ? wait(ctx, 900) : 0);
    }
    if (ctx.revisit || ctx.flags.get('set')) { lines.forEach((_, k) => tag(k, 'read')); limit(false); }
    else { did.forEach((how, k) => tag(k, how)); if (i >= S.lines.length) end(false); else { show(false); if (!i) ghostSweep(ctx, 'assistant', () => [...answer.children]); } }
    return { unmount: Z.off };
  },
};

/* ---------------------------------------------------------------- doors (B1) -------------------------------------- */
// two photos, two doors (Noy, 24 Dec 2026: on one dark photo of the building nobody saw two doors); the words stand under each
export const doors = {
  scene: () => 'focus',
  ground: () => ({ kind: 'dots' }),
  words: (S, { opt }) => [S.instruction, S.lead, ...opt([...S.doors.flatMap((d) => [d.name, d.what, d.title, d.text]), S.open, S.more, S.waysTitle, ...S.channels.flatMap((c) => [c.name, c.text])])],
  mount(ctx) {
    const S = ctx.screen;
    const Z = scene(ctx, 'doors', { action: S.lead });
    const open = new Set(ctx.revisit ? S.doors.map((d) => d.id) : ctx.flags.get('p') || []);
    let all = ctx.revisit || !!ctx.flags.get('ring');
    const parts = S.doors.map((d) => {
      const btn = button(S.open, 'm-sc-main m-dr-door', () => press(), null); btn.dataset.id = d.id; btn.setAttribute('aria-label', `${S.open}: ${d.name}`);
      const pic = still_(d.picture, 'm-dr-pic'); pic.append(h('i', {}, icon(d.id === 'front' ? 'person' : 'document', { size: 34 })));
      pic.addEventListener('click', () => { if (!open.has(d.id)) press(); }); // (the photo opens too, with the mouse; the button is the way for everyone)
      const said = h('div', { class: 'm-dr-said' });
      const el = h('section', { class: 'm-dr-card', dataset: { id: d.id }, 'aria-live': 'polite' }, pic, h('div', { class: 'm-dr-body' }, said, btn));
      const paint = (user) => {
        const on = open.has(d.id); el.dataset.open = String(on); el.dataset.play = String(!!user); btn.hidden = on;
        said.replaceChildren(h('p', { class: 'm-dr-name' }, h('b', {}, d.name), h('span', {}, d.what)), ...(on ? [h('p', { class: 'm-dr-title' }, d.title), h('p', { class: 'm-dr-in' }, d.text)] : []));
      };
      const press = () => { open.add(d.id); if (!ctx.revisit) ctx.flags.set('p', [...open]); paint(true); step(); parts.find((x) => !open.has(x.id))?.btn.focus({ preventScroll: true }); };
      paint(false);
      return { id: d.id, btn, el };
    });
    const more = button(S.more, 'm-sc-main m-dr-more', () => { all = true; if (!ctx.revisit) ctx.flags.set('ring', 1); step(true); }, null);
    more.append(icon('arrow-right', { size: 18 }));
    const list = h('section', { class: 'm-dr-ways' }, h('h2', {}, S.waysTitle), h('ul', {}, S.channels.map((c) => h('li', {}, h('b', {}, icon(c.icon || 'document', { size: 22 }), h('span', {}, c.name)), h('p', {}, c.text)))));
    parts[1].el.querySelector('.m-dr-body').append(more);
    Z.root.append(h('div', { class: 'm-dr' }, parts.map((x) => x.el), list));
    function step(user) {
      const both = open.size === S.doors.length;
      Z.root.dataset.all = String(all); Z.root.dataset.play = String(!!user);
      more.hidden = !both || all; list.hidden = !all;
      if (both && !all && !ctx.revisit) more.focus({ preventScroll: true });
      if (all) Z.finish(user); else ctx.need(both ? S.needMore : S.need);
    }
    step();
    return { unmount: Z.off };
  },
};

/* ---------------------------------------------------------------- plateNote (F6) ---------------------------------- */
// one idea on the chapter's photo, dark and soft: the label, the heading, one key line, one small line. A presentation screen.
export const plateNote = {
  scene: () => 'focus',
  ground: () => ({ kind: 'darkblur' }),
  words: (S) => [S.label, S.instruction, S.keyLine, S.line].filter(Boolean),
  mount(ctx) {
    const S = ctx.screen;
    const Z = scene(ctx, 'plate-note');
    Z.head.remove();
    Z.root.append(h('section', { class: 'm-pn' }, S.label ? h('p', { class: 'm-pn-label' }, S.label) : null, ctx.zones.instruction, h('p', { class: 'm-pn-key' }, S.keyLine), h('p', { class: 'm-pn-line' }, S.line)));
    Z.finish();
    return { unmount: Z.off };
  },
};

/* ---------------------------------------------------------------- nameIt (E1) ------------------------------------- */
export const nameIt = {
  scene: () => 'focus',
  ground: () => ({ kind: 'dots' }),
  words: (S, { opt }) => [S.instruction, S.lead, ...opt([...S.moments.flatMap((m) => [m.title, ...m.body.flatMap((b) => [b.text, ...(b.rows || []).flat()])]), ...S.names.map((n) => n.label), S.ask, ...S.more.flatMap((x) => [x.name, x.means])]), S.moreLabel].filter(Boolean),
  mount(ctx) {
    const S = ctx.screen;
    const Z = scene(ctx, 'name-it', { action: S.lead });
    const N = Object.fromEntries(S.names.map((n) => [n.id, n]));
    let done = ctx.revisit ? S.moments.length : ctx.flags.get('n') || 0;
    const blocks = {
      me: (b) => h('p', { class: 'm-ni-bub', dataset: { who: 'me', hot: String(!!b.hot) } }, b.text),
      ai: (b) => h('p', { class: 'm-ni-bub', dataset: { who: 'ai' } }, b.text),
      list: (b) => h('div', { class: 'm-ni-bub', dataset: { who: 'ai', bad: 'true' } }, h('p', {}, b.text), h('ul', {}, b.rows.map(([a, v]) => h('li', {}, h('span', {}, a), h('b', {}, v))))),
      mail: (b) => h('dl', { class: 'm-ni-mail' }, b.rows.map(([a, v]) => h('div', {}, h('dt', {}, a), h('dd', {}, v)))),
      sent: (b) => h('p', { class: 'm-ni-sent' }, icon('external-link', { size: 22 }), h('span', {}, b.text)),
    };
    const cards = S.moments.map((m, k) => {
      const foot = h('div', { class: 'm-ni-foot' });
      return { m, foot, el: h('section', { class: 'm-ni-card' }, h('h2', {}, h('i', { 'aria-hidden': 'true' }, String(k + 1)), h('span', {}, m.title)), h('div', { class: 'm-ni-body' }, m.body.map((b) => blocks[b.kind](b))), foot) };
    });
    const names = h('div', { class: 'm-ni-names', role: 'group', 'aria-label': S.lead });
    const say = h('div', { class: 'm-ni-say', 'aria-live': 'polite' });
    // the seven other names: a click shows what each means, one at a time (27 Dec 2026)
    const means = h('p', { class: 'm-ni-means', 'aria-live': 'polite' });
    const others = S.more.map((x) => { const b = h('button', { class: 'm-ni-other', type: 'button', 'aria-pressed': 'false' }, x.name); b.addEventListener('click', () => { others.forEach((o) => o.setAttribute('aria-pressed', String(o === b))); means.textContent = x.means; }); return b; });
    const more = h('div', { class: 'm-ni-more', hidden: true }, h('p', {}, S.moreLabel), h('ul', {}, others.map((b) => h('li', {}, b))), means);
    Z.root.append(h('div', { class: 'm-ni-row' }, cards.map((c) => c.el)), h('div', { class: 'm-ni-dock' }, names, say, more));
    S.names.forEach((n) => { const b = button(n.label, 'm-ni-name', () => pick(n.id, b)); b.dataset.id = n.id; names.append(b); });
    function pick(id, b) {
      const m = S.moments[done];
      if (id !== m.answer) { names.querySelectorAll('button').forEach((x) => { x.dataset.no = 'false'; }); void b.offsetWidth; b.dataset.no = 'true'; say.classList.add('m-fbk'); fbCard(say, { ui: ctx.ui, right: false, title: S.no, text: m.near[id] }); return; } // (the wrong pick stays marked until the next one)
      say.replaceChildren(); say.classList.remove('m-fbk'); delete say.dataset.state; names.querySelectorAll('button').forEach((x) => { x.dataset.no = 'false'; });
      done++; if (!ctx.revisit) ctx.flags.set('n', done);
      paint(done - 1);
      names.querySelector('button:not([hidden])')?.focus({ preventScroll: true });
    }
    function paint(just = -1) {
      cards.forEach((c, k) => {
        c.el.dataset.state = k < done ? 'done' : k === done ? 'now' : 'wait';
        c.el.dataset.play = String(k === just);
        const n = N[c.m.answer];
        c.foot.replaceChildren(...(k < done ? [h('b', {}, n.label), h('span', {}, `${n.code} · ${n.means}`)] : [h('span', {}, S.ask)]));
      });
      names.querySelectorAll('button').forEach((b) => { b.hidden = S.moments.slice(0, done).some((m) => m.answer === b.dataset.id); });
      const all = done >= S.moments.length;
      names.hidden = all; say.hidden = all; more.hidden = !all;
      if (all) Z.finish(just >= 0); else ctx.need(S.need);
    }
    paint();
    if (!done) ghostSweep(ctx, 'name', () => [...names.children]);
    return { unmount: Z.off };
  },
};

/* ---------------------------------------------------------------- gates (F4) -------------------------------------- */
// the four gates on the photo: the opening (the glass that lights when it shuts), the hit area, the label's place
const GATES = [
  { poly: [168, 203, 326, 196, 326, 529, 168, 552], hit: [130, 150, 230, 376], tag: [248, 90, 194], stop: [196, 400], mid: [252, 388], size: 1 },
  { poly: [385, 228, 524, 224, 524, 542, 385, 542], hit: [384, 193, 178, 333], tag: [456, 146, 186], stop: [398, 392], mid: [455, 386], size: 0.86 },
  { poly: [563, 246, 640, 245, 640, 520, 563, 528], hit: [563, 220, 106, 306], tag: [606, 138, 104], stop: [560, 384], mid: [603, 382], size: 0.7 },
  { poly: [672, 262, 728, 262, 728, 500, 672, 505], hit: [671, 239, 86, 280], tag: [716, 170, 104], stop: [668, 380], mid: [702, 378], size: 0.6 },
];
const START = [58, 470], OUT = [930, 452], OUT_LOW = [930, 520]; // OUT_LOW: with no table row under it, clear of the longer cards
export const gates = {
  scene: () => 'focus',
  ground: () => ({ kind: 'full' }),
  words: (S, { opt }) => [S.instruction, ...opt([...S.hr.cases.flatMap((c) => [c.text, ...Object.values(c.row)]), ...S.cards.map((c) => c.text), ...S.options.map((o) => o.label)])],
  mount(ctx) {
    const S = ctx.screen, T = ctx.content.table;
    const rounds = [...S.hr.cases.map((c) => ({ ...c, hr: true })), ...S.cards.map((c) => ({ ...c, gate: c.column, right: c.feedback.correct, near: null }))];
    const total = rounds.length, nHr = S.hr.cases.length;
    let k = ctx.revisit ? 0 : ctx.flags.get('k') || 0, stopped = false, busy = false, run = 0;
    const picks = { ...(ctx.flags.get('picks') || {}) };
    const sent = sentPicks(ctx) || picks; // attempt id -> the gate the learner closed first
    const Z = scene(ctx, 'gates');
    Z.head.remove();
    const art = s('svg', { class: 'm-gt-art', viewBox: '0 130 800 422', 'aria-hidden': 'true' });
    const trail = s('g', { class: 'm-gt-trail' });
    const glass = GATES.map((g) => { const p = s('polygon', { points: g.poly.join(' '), class: 'm-gt-glass' }); art.append(p); return p; });
    art.append(trail);
    Z.pin(art, 0, 130, 800, 422); // (only the part of the photo with the gates and the way: clear of Previous and Next)
    const btns = S.options.map((o, i) => {
      const g = GATES[i];
      const b = h('button', { class: 'm-gt-gate', type: 'button', dataset: { id: o.id }, 'aria-label': S.shut.replace('{name}', o.label) });
      Z.pin(b, ...g.hit);
      const tag = h('span', { class: 'm-gt-tag', 'aria-hidden': 'true' }, o.label);
      Z.pin(tag, g.tag[0], g.tag[1]); tag.style.setProperty('--w', g.tag[2] + 'px');
      b.addEventListener('click', () => shut(i)); tag.addEventListener('click', () => shut(i)); // (the name closes its gate too)
      const light = (on) => { tag.dataset.over = String(on); glass[i].dataset.over = String(on); };
      b.addEventListener('pointerenter', () => light(true)); b.addEventListener('pointerleave', () => light(false));
      b.addEventListener('focus', () => light(true)); b.addEventListener('blur', () => light(false));
      return { b, tag };
    });
    const paper = h('span', { class: 'm-gt-paper', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'));
    let at = [...START], size = 1;
    const put = (p, z) => { at = p; size = z; Z.pin(paper, p[0], p[1]); paper.style.setProperty('--z', String(z)); };
    const escaped = h('span', { class: 'm-gt-out', hidden: true }, S.escaped);
    Z.pin(escaped, OUT[0] + 44, OUT[1] - 18);
    const kicker = h('p', { class: 'm-gt-kicker' });
    const text = h('p', { class: 'm-gt-text' });
    const fb = h('div', { class: 'm-fbk m-gt-fb', 'aria-live': 'polite' }), ui = ctx.ui;
    const card = h('section', { class: 'm-gt-card' }, kicker, text, ctx.zones.instruction, fb);
    Z.root.prepend(card); // (the question first, then its gates: the order of the Tab key)
    const cells = T.columns.map((c) => h('div', { class: 'm-gt-cell', dataset: { col: c.id } }, h('dt', {}, c.label), h('dd', {})));
    const strip = h('dl', { class: 'm-gt-row', 'aria-label': S.hr.rowLabel }, cells);
    Z.root.append(strip);
    const write = (id, value, user) => { const c = cells.find((x) => x.dataset.col === id); c.querySelector('dd').textContent = value || ''; c.dataset.on = String(!!value); c.dataset.play = String(!!user && !!value); };
    const dot = (x, y) => trail.append(s('circle', { cx: x, cy: y, r: 3.4 }));
    // the paper flies along its points (photo px), a dotted line behind it; a new flight stops the one before
    function fly(points, ms, done) {
      const mine = ++run;
      if (still(ctx)) { let p = at; points.forEach((q) => { for (let u = 0; u < 1; u += 0.12) dot(p[0] + (q.p[0] - p[0]) * u, p[1] + (q.p[1] - p[1]) * u); p = q.p; }); const l = points[points.length - 1]; put(l.p, l.z); done(); return; }
      const path = [{ p: at, z: size }, ...points];
      const len = path.slice(1).map((q, j) => Math.hypot(q.p[0] - path[j].p[0], q.p[1] - path[j].p[1]));
      const all = len.reduce((a, b) => a + b, 0) || 1, t0 = performance.now(); let last = -99;
      const step = (now) => {
        if (mine !== run || !paper.isConnected) return;
        const t = Math.min(1, (now - t0) / ms); let d = (t * t * (3 - 2 * t)) * all, j = 0; const gone = d;
        while (j < len.length - 1 && d > len[j]) { d -= len[j]; j++; }
        const a = path[j], b = path[j + 1], u = len[j] ? Math.min(1, d / len[j]) : 1;
        const x = a.p[0] + (b.p[0] - a.p[0]) * u, y = a.p[1] + (b.p[1] - a.p[1]) * u + Math.sin(now / 160) * 3 * (1 - t);
        put([x, y], a.z + (b.z - a.z) * u);
        if (gone - last > 17) { dot(x, y); last = gone; }
        if (t < 1) requestAnimationFrame(step); else done();
      };
      requestAnimationFrame(step);
    }
    function shut(i) {
      if (busy || stopped || k >= total) return;
      const R = rounds[k], id = S.options[i].id, ok = id === R.gate;
      busy = ok; // (a gate that does not stop it can be changed at once: a new flight stops the one before)
      if (!R.hr && !picks[R.id]) { picks[R.id] = id; if (!ctx.revisit) ctx.flags.set('picks', picks); ctx.scoreOf(null); } // (the first answer is the one scored)
      escaped.hidden = true; trail.replaceChildren(); put([...START], 1); fb.replaceChildren(); delete fb.dataset.state;
      glass.forEach((g, j) => { g.dataset.shut = String(j === i); g.dataset.ok = ''; });
      btns.forEach((b, j) => { b.tag.dataset.shut = String(j === i); b.tag.dataset.ok = ''; });
      const way = GATES.slice(0, i).map((g) => ({ p: g.mid, z: g.size }));
      if (ok) fly([...way, { p: GATES[i].stop, z: GATES[i].size }], 900 + i * 220, () => stop(i, true));
      else fly([...GATES.map((g) => ({ p: g.mid, z: g.size })), { p: rounds[k].hr ? OUT : OUT_LOW, z: 0.74 }], 1900, () => slip(i));
    }
    function slip(i) {
      const R = rounds[k], helps = !!R.helps?.includes(S.options[i].id); // (a gate that lowers the risk but does not end it says so)
      busy = false; const to = R.hr ? OUT : OUT_LOW; Z.pin(escaped, to[0] + 44, to[1] - 18); escaped.hidden = false; escaped.textContent = helps ? S.helped : S.escaped; escaped.dataset.helps = String(helps); paper.dataset.state = 'out';
      glass[i].dataset.shut = 'false'; btns[i].tag.dataset.shut = 'false';
      fbCard(fb, { ui, right: false, title: ui.feedback.wrongPrefix, text: (R.near && R.near[S.options[i].id]) || R.feedback?.wrong || R.wrong }); // (another gate can still be closed: "Not quite." only)
    }
    function stop(i, user) {
      const R = rounds[k];
      busy = false; stopped = true; paper.dataset.state = 'stopped';
      glass[i].dataset.shut = 'true'; glass[i].dataset.ok = 'true'; btns[i].tag.dataset.shut = 'true'; btns[i].tag.dataset.ok = 'true';
      const last = k === total - 1;
      if (R.hr) ['guard', 'esc', 'who'].forEach((c, j) => setTimeout(() => { if (rounds[k] === R) write(c, R.row[c], user); }, user ? wait(ctx, 250 + j * 650) : 0));
      if (last) { ctx.answer({ trackingId: S.tracking[0].id, response: S.cards.map((c) => `${c.id}.${picks[c.id]}`).join(','), result: S.cards.every((c) => picks[c.id] === c.column) ? 'correct' : 'wrong' }); if (!ctx.revisit) ctx.flags.set('k', total); fbCard(fb, { ui, right: true, text: R.right, more: h('p', { class: 'm-gt-end' }, S.end) }); Z.finish(); return; }
      const next = fbCard.next(k === nHr - 1 ? S.other.button : S.next, (e) => { k++; if (!ctx.revisit) ctx.flags.set('k', k); show(); goOn(e, card, btns[0].b); });
      next.dataset.action = 'nextAttempt';
      fbCard(fb, { ui, right: true, text: R.right, next });
      if (user) next.focus({ preventScroll: true });
    }
    function show() {
      const R = rounds[k]; ctx.scoreOf(R.hr || picks[R.id] ? null : S.tracking[0].id); // (the incidents of the lesson's case are practice)
      stopped = false; run++;
      paper.dataset.state = 'new'; escaped.hidden = true; trail.replaceChildren(); put([...START], 1);
      glass.forEach((g) => { g.dataset.shut = 'false'; g.dataset.ok = ''; }); btns.forEach((b) => { b.tag.dataset.shut = 'false'; b.tag.dataset.ok = ''; });
      fb.replaceChildren(); delete fb.dataset.state;
      kicker.textContent = R.hr ? S.hr.label.replace('{i}', k + 1).replace('{n}', nHr) : S.other.label.replace('{i}', k - nHr + 1).replace('{n}', total - nHr).replace('{where}', R.where);
      text.textContent = R.text;
      card.dataset.play = 'false'; void card.offsetWidth; card.dataset.play = String(!still(ctx));
      strip.hidden = !R.hr; Z.root.dataset.part = R.hr ? 'hr' : 'other';
      T.columns.forEach((c) => write(c.id, R.hr && ['what', 'type', 'owasp'].includes(c.id) ? R.row[c.id] : ''));
      ctx.need(S.need);
    }
    // coming back: an attempt as it ended, the right gate shut; a scored one the learner missed first says so, their gate crossed
    function again(focus) {
      const R = rounds[k], i = S.options.findIndex((o) => o.id === R.gate), w = R.hr ? -1 : S.options.findIndex((o) => o.id === sent[R.id]), missed = w >= 0 && w !== i;
      show(); put(GATES[i].stop, GATES[i].size); paper.dataset.state = 'stopped'; stopped = true;
      glass[i].dataset.shut = 'true'; glass[i].dataset.ok = 'true'; btns[i].tag.dataset.shut = 'true'; btns[i].tag.dataset.ok = 'true';
      if (R.hr) ['guard', 'esc', 'who'].forEach((c) => write(c, R.row[c], false));
      btns.forEach(({ b, tag }, j) => firstPick(ctx, b, tag, S.shut.replace('{name}', S.options[j].label), S.options[j].label, missed && j === w));
      const next = k === total - 1 ? null : fbCard.next(k === nHr - 1 ? S.other.button : S.next, () => { k++; again(true); });
      if (next) next.dataset.action = 'nextAttempt';
      fbCard(fb, { ui, right: !missed, text: R.right, next, more: next ? null : h('p', { class: 'm-gt-end' }, S.end) });
      if (focus) (next || card).focus({ preventScroll: true });
    }
    if (ctx.revisit) { card.tabIndex = -1; again(false); Z.finish(); }
    else if (k >= total) { k = total - 1; again(false); Z.finish(); } // a resume after the last attempt
    else { show(); if (!k) ghostSweep(ctx, 'gates', () => btns.map((b) => b.b)); }
    return { unmount() { run++; Z.off(); } };
  },
};

/* ---------------------------------------------------------------- room (F5) --------------------------------------- */
// the five faces on the photo (assets/img/f5-meeting.jpg): the ring's centre and size, and where the person's words stand
const SEATS = [
  { x: 172, y: 368, d: 142, bx: 214, by: 282 }, { x: 304, y: 388, d: 116, bx: 330, by: 284 }, { x: 650, y: 388, d: 122, bx: 650, by: 306 },
  { x: 990, y: 384, d: 118, bx: 950, by: 280 }, { x: 1150, y: 366, d: 144, bx: 1060, by: 268 },
];
// coming back: the learner's own first picks, from the sent answer ("a.hier,b.tools", or "1.r1,3.r3"); null when none was sent
const sentPicks = (ctx, flip = false) => { const a = ctx.firstAnswer?.(ctx.screen.tracking[0].id); return a?.response ? Object.fromEntries(a.response.split(',').map((x) => (flip ? x.split('.').reverse() : x.split('.')))) : null; };
// the choice they missed with first: a cross before its name
const firstPick = (ctx, btn, tag, label, name, on) => { tag.dataset.first = String(on); tag.replaceChildren(...(on ? [glyph('g-cross', { size: 20 }), ' '] : []), name); btn.setAttribute('aria-label', on ? `${label}. ${ctx.ui.feedback.wrongPrefix}` : label); };
export const room = {
  scene: () => 'focus',
  ground: () => ({ kind: 'full' }),
  words: (S, { opt }) => [S.instruction, S.lead, S.end, ...opt([...S.people.map((p) => p.name), ...S.cards.flatMap((l) => [l.text, l.ask])])],
  mount(ctx) {
    const S = ctx.screen, n = S.cards.length;
    const Z = scene(ctx, 'room');
    Z.head.remove();
    let k = ctx.revisit ? 0 : ctx.flags.get('k') || 0, solved = false;
    const picks = { ...(ctx.flags.get('picks') || {}) };
    const bubble = h('p', { class: 'm-rm-says', 'aria-live': 'polite', hidden: true });
    const seats = S.people.map((p, i) => {
      const g = SEATS[i];
      const ring = h('button', { class: 'm-rm-face', type: 'button', dataset: { id: p.id }, 'aria-label': p.name }, h('span', { class: 'm-rm-tag', 'aria-hidden': 'true' }, p.name));
      Z.pin(ring, g.x - g.d / 2, g.y - g.d / 2, g.d, g.d);
      ring.addEventListener('click', () => ask(i));
      return ring;
    });
    Z.root.append(bubble);
    const line = h('p', { class: 'm-rm-line' }), lead = h('p', {}, S.lead);
    const foot = h('div', { class: 'm-rm-foot' });
    const card = h('section', { class: 'm-rm-card', 'aria-live': 'polite' }, h('div', { class: 'm-rm-top' }, ctx.zones.instruction, lead), line, foot);
    Z.root.prepend(card); // (the question first, then the people: the order of the Tab key)
    const says = (i, text, state) => { const g = SEATS[i]; bubble.hidden = false; bubble.textContent = text; bubble.dataset.state = state; bubble.dataset.seat = String(i); Z.pin(bubble, g.bx, g.by); bubble.dataset.play = 'false'; void bubble.offsetWidth; bubble.dataset.play = String(!still(ctx)); };
    function ask(i) {
      if (solved || k >= n) return;
      const L = S.cards[k], p = S.people[i], ok = p.id === L.who;
      if (!picks[L.column]) { picks[L.column] = p.n; if (!ctx.revisit) ctx.flags.set('picks', picks); ctx.scoreOf(null); } // (the first answer is the one scored)
      seats.forEach((x, j) => { x.dataset.state = j === i ? (ok ? 'right' : 'no') : ''; });
      if (!ok) { says(i, S.notMe.replace('{about}', p.about), 'no'); return; }
      solved = true;
      says(i, `${S.mine} ${L.ask}`, 'right');
      const last = k === n - 1;
      if (last) {
        const by = Object.fromEntries(S.people.map((x) => [x.id, x.n]));
        ctx.answer({ trackingId: S.tracking[0].id, response: S.cards.map((l) => `${picks[l.column]}.${l.column}`).join(','), result: S.cards.every((l) => picks[l.column] === by[l.who]) ? 'correct' : 'wrong' });
        if (!ctx.revisit) ctx.flags.set('k', n);
        foot.replaceChildren(h('b', { class: 'm-rm-end' }, S.end));
        Z.finish(); return;
      }
      const next = fbCard.next(S.next, (e) => { k++; if (!ctx.revisit) ctx.flags.set('k', k); show(); goOn(e, card, seats[0]); }); next.dataset.action = 'nextLine';
      foot.replaceChildren(next); next.focus({ preventScroll: true });
    }
    function show() {
      ctx.scoreOf(picks[S.cards[k].column] ? null : S.tracking[0].id);
      solved = false; bubble.hidden = true; seats.forEach((x) => { x.dataset.state = ''; });
      line.textContent = S.cards[k].text;
      foot.replaceChildren(h('span', { class: 'm-rm-count' }, S.count.replace('{i}', k + 1).replace('{n}', n)));
      card.dataset.play = 'false'; void card.offsetWidth; card.dataset.play = String(!still(ctx));
      ctx.need(S.need);
    }
    // coming back: a sentence as it ended, the right person lit; one the learner missed first says so, their person crossed
    const sent = sentPicks(ctx, true) || picks; // sentence -> the person asked first
    function again(focus) {
      const L = S.cards[k], i = S.people.findIndex((p) => p.id === L.who), w = S.people.findIndex((p) => String(p.n) === String(sent[L.column])), missed = w >= 0 && w !== i;
      show(); solved = true; seats[i].dataset.state = 'right'; says(i, `${S.mine} ${L.ask}`, 'right');
      seats.forEach((x, j) => firstPick(ctx, x, x.querySelector('.m-rm-tag'), S.people[j].name, S.people[j].name, missed && j === w));
      const next = k === n - 1 ? null : fbCard.next(S.next, () => { k++; again(true); });
      if (next) next.dataset.action = 'nextLine';
      lead.textContent = missed ? ctx.ui.feedback.revealed : S.lead; lead.dataset.first = String(missed); // (in the lead's place: the card keeps its height)
      foot.replaceChildren(next || h('b', { class: 'm-rm-end' }, S.end));
      if (focus) (next || card).focus({ preventScroll: true });
    }
    if (ctx.revisit) { card.tabIndex = -1; again(false); Z.finish(); }
    else if (k >= n) { k = n - 1; again(false); Z.finish(); } // a resume after the last sentence
    else { show(); if (!k) ghostSweep(ctx, 'room', () => seats); }
    return { unmount: Z.off };
  },
};
