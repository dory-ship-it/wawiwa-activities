// EAI M3 L1's own screen types. Both draw through the kit's frame (frame(), kind 'stage'), like the kit's own types.
//   bringLeave (O3)  the opening's one moment (Noy approved the simpler sketch 13 Dec 2026, planning/sketches/
//                    sketch-opening.html; it replaces the road-and-gate screen): what you bring (left), the gate (middle),
//                    what you leave with, Part A (right). On arrival, by itself: the items light up one by one, the gate
//                    opens, Part A's three tools come out. One action under it: slide 4's question (neutral, optional).
//   torch (A2)       the lesson's sentence as an experience (CRK-20): the HR company's drive in the dark; the learner
//                    moves a light (the HR assistant's access) and every file it touches is reachable, tagged
//                    "Permitted? Not asked yet"; when all are lit the sentence lands.
//   doors (D1)       the four levels as four doors; opening each shows the level and who must sign (see below).
// Words: every string is in the content (screen fields); motion stops with prefers-reduced-motion and on a revisit.
import { h, reducedMotion } from '../src/util.js?v=3034417e';
import { icon } from '../src/icons.js?v=3034417e';
import { frame } from '../src/templates/stage.js?v=3034417e';

const still = (ctx) => reducedMotion() || ctx.revisit;

/* ---------------------------------------------------------------- bringLeave -------------------------------------- */
export const bringLeave = {
  scene: () => 'focus',
  ground: () => ({ kind: 'darkblur' }),
  words: (screen, { opt }) => [screen.instruction, ...screen.goals, screen.gate.reachable,
    screen.gate.permitted, screen.leave.title, ...screen.leave.items.map((x) => x.label), screen.question.text,
    ...opt(screen.question.options.map((o) => o.label))].filter(Boolean),
  mount(ctx) {
    const S = ctx.screen;
    const col = (side, part) => h('section', { class: 'm-bl-col', dataset: { side } },
      h('h2', { class: 'm-bl-title' }, part.title),
      h('ul', { class: 'm-bl-list' }, part.items.map((x, i) => h('li', { class: 'm-bl-item', dataset: { lit: String(!!x.lit), dim: String(!!x.dim) } },
        h('b', {}, x.label), x.tag ? h('span', {}, x.tag) : null))));
    // 30 Dec 2026: the goals of the day stand before the gate (what the learner brings is said on O5)
    const goals = h('ol', { class: 'm-bl-goals', dataset: { side: 'bring' } }, S.goals.map((g, i) => h('li', { class: 'm-bl-item m-bl-goal' }, h('i', { 'aria-hidden': 'true' }, String(i + 1)), h('span', {}, g))));
    const leave = col('leave', S.leave);
    const gate = h('div', { class: 'm-bl-gate' },
      h('div', { class: 'm-bl-doors', 'aria-hidden': 'true' }, h('span', { class: 'm-bl-door', dataset: { side: 'l' } }), h('span', { class: 'm-bl-door', dataset: { side: 'r' } })),
      h('p', { class: 'm-bl-check' }, h('span', {}, S.gate.reachable, ' ', h('i', { class: 'm-bl-ok' }, '✓')), h('span', { class: 'm-bl-q' }, S.gate.permitted, ' ?')));
    const arrow = () => h('span', { class: 'm-bl-arrow', 'aria-hidden': 'true' }, icon('arrow-right', { size: 30 }));
    const picked = ctx.flags.get('pick');
    const opts = S.question.options.map((o) => h('button', { class: 'm-bl-opt', type: 'button', role: 'radio', 'aria-checked': String(picked === o.id), dataset: { id: o.id } }, o.label));
    opts.forEach((b) => b.addEventListener('click', () => {
      opts.forEach((x) => x.setAttribute('aria-checked', String(x === b)));
      ctx.flags.set('pick', b.dataset.id);
      ctx.answer({ trackingId: S.question.trackingId, response: b.dataset.id, result: 'neutral' });
    }));
    const ask = h('div', { class: 'm-bl-ask' }, h('p', { id: 'm-bl-q' }, S.question.text), h('div', { class: 'm-bl-opts', role: 'radiogroup', 'aria-labelledby': 'm-bl-q' }, opts));
    const root = h('div', { class: 'm-bl', dataset: { still: String(still(ctx)) } }, h('div', { class: 'm-bl-row' }, goals, arrow(), gate, arrow(), leave), ask);
    frame(ctx, 'bring', { kind: 'stage', head: {}, body: root });
    // the moment plays by itself; Next opens when it has played (at once when still)
    setTimeout(() => { ctx.complete(); ctx.unlockNext({ focus: false }); }, still(ctx) ? 0 : 2600);
  },
};

/* ---------------------------------------------------------------- torch ------------------------------------------- */
export const torch = {
  scene: () => 'focus',
  ground: () => ({ kind: 'darkblur' }),
  // the files and their tags are the screen's targets (not counted, as a sort's cards)
  words: (screen, { opt }) => [screen.instruction, screen.context, screen.labels.reachable, screen.labels.permitted, ...opt(screen.files.map((f) => f.name)),
    ...opt([screen.labels.notAsked, screen.labels.published]), screen.sentence, screen.sub].filter(Boolean),
  mount(ctx) {
    const { screen: S } = ctx;
    const R = S.radius || 150;
    const lit = new Set(ctx.revisit ? S.files.map((f) => f.id) : ctx.flags.get('lit') || []);
    const nR = h('b', {}, '0'), nP = h('b', {}, '0');
    const counter = h('div', { class: 'm-torch-count', 'aria-live': 'polite' },
      h('span', { class: 'm-torch-c' }, S.labels.reachable, nR), h('span', { class: 'm-torch-c', dataset: { kind: 'permitted' } }, S.labels.permitted, nP));
    const drive = h('div', { class: 'm-torch-drive', tabindex: '0', role: 'group', 'aria-label': S.driveLabel });
    const beam = h('div', { class: 'm-torch-beam', 'aria-hidden': 'true' });
    const files = S.files.map((f) => {
      const b = h('button', { class: 'm-torch-file', type: 'button', dataset: { id: f.id, lit: String(lit.has(f.id)), ok: String(!!f.permitted) } },
        icon(f.icon || 'file-text', { size: 22 }), h('b', {}, f.name),
        h('span', { class: 'm-torch-tag' }, f.permitted ? S.labels.published : S.labels.notAsked));
      b.style.setProperty('--fx', f.x + '%'); b.style.setProperty('--fy', f.y + '%');
      b.addEventListener('focus', () => lightAt(b));
      b.addEventListener('click', () => lightAt(b));
      return b;
    });
    const sentence = h('div', { class: 'm-torch-sentence', hidden: lit.size < S.files.length }, h('p', {}, S.sentence), h('small', {}, S.sub));
    drive.append(beam, ...files);
    drive.append(counter);
    drive.append(sentence);
    frame(ctx, 'torch', { kind: 'stage', head: { action: S.context }, body: drive });

    let pos = { x: 0.5, y: 0.5 };
    const place = () => { beam.style.setProperty('--bx', pos.x * 100 + '%'); beam.style.setProperty('--by', pos.y * 100 + '%'); };
    const count = () => { nR.textContent = String(lit.size); nP.textContent = String(S.files.filter((f) => f.permitted && lit.has(f.id)).length); };
    function test() {
      const r = drive.getBoundingClientRect(); if (!r.width) return;
      const s = r.width / drive.offsetWidth || 1; // the stage is scaled; work in its own pixels
      const cx = pos.x * drive.offsetWidth, cy = pos.y * drive.offsetHeight;
      let added = false;
      files.forEach((b, i) => {
        const f = S.files[i]; if (lit.has(f.id)) return;
        const fx = b.offsetLeft + b.offsetWidth / 2, fy = b.offsetTop + b.offsetHeight / 2;
        if (Math.hypot(fx - cx, fy - cy) < R) { lit.add(f.id); b.dataset.lit = 'true'; added = true; }
      });
      void s;
      if (added) { if (!ctx.revisit) ctx.flags.set('lit', [...lit]); count(); if (lit.size === S.files.length) done(); }
    }
    function lightAt(b) { pos = { x: (b.offsetLeft + b.offsetWidth / 2) / drive.offsetWidth, y: (b.offsetTop + b.offsetHeight / 2) / drive.offsetHeight }; place(); test(); }
    function done() {
      setTimeout(() => { sentence.hidden = false; drive.dataset.done = 'true'; ctx.complete(); ctx.unlockNext({ focus: false }); }, still(ctx) ? 0 : 700);
    }
    drive.addEventListener('pointermove', (e) => { const r = drive.getBoundingClientRect(); pos = { x: Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), y: Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)) }; place(); test(); });
    drive.addEventListener('keydown', (e) => {
      const d = { ArrowLeft: [-0.05, 0], ArrowRight: [0.05, 0], ArrowUp: [0, -0.08], ArrowDown: [0, 0.08] }[e.key];
      if (!d || e.target !== drive) return; e.preventDefault();
      pos = { x: Math.max(0, Math.min(1, pos.x + d[0])), y: Math.max(0, Math.min(1, pos.y + d[1])) }; place(); test();
    });
    place(); count();
    drive.dataset.still = String(still(ctx));
    if (lit.size === S.files.length) { sentence.hidden = false; drive.dataset.done = 'true'; ctx.complete(); ctx.unlockNext({ focus: false }); }
    else ctx.need(S.need);
    // the hand moves the light over two files; nothing is counted, and the drive is dark again after it
    if (!ctx.revisit && lit.size === 0) {
      const show = (b) => () => { pos = { x: (b.offsetLeft + b.offsetWidth / 2) / drive.offsetWidth, y: (b.offsetTop + b.offsetHeight / 2) / drive.offsetHeight }; place(); b.dataset.lit = 'true'; };
      ctx.ghost({ type: 'open', steps: () => [files[0], files[2]].map((b) => ({ el: b, tap: show(b), hold: 900 })), restore: () => { files.forEach((b, i) => { b.dataset.lit = String(lit.has(S.files[i].id)); }); pos = { x: 0.5, y: 0.5 }; place(); } });
    }
  },
};

/* ---------------------------------------------------------------- doors ------------------------------------------- */
// doors (D1, Noy approved the sketch 13 Dec 2026, planning/sketches/sketch-doors.html; made bigger and more visual
// 14 Dec 2026, her note: "the text is very small; I prefer something more impressive and visual; the animation can be
// more special"): four real doors in a row, heavier to the right: a name plate, panels, a handle, one bolt per level,
// a keyhole from Internal on, a red hazard band on Restricted. A click turns the handle, slides the bolts back and
// swings the door open on its hinge while light spills out; behind it the level (slides 12-15): definition, examples,
// "Public AI tool?", controls, and who must sign (slide 16's approval column). All four open = slide 16's summary.
// Next opens when every door was opened.
export const doors = {
  scene: () => 'focus',
  ground: () => ({ kind: 'darkblur' }),
  words: (screen, { opt }) => [screen.instruction, screen.context, screen.lead, ...screen.doors.map((d) => d.name),
    ...opt(screen.doors.flatMap((d) => [d.def, d.ex, d.tool, d.controls, ...(d.sign || []), d.note])), screen.labels.tool, screen.labels.controls, screen.labels.sign].filter(Boolean),
  mount(ctx) {
    const S = ctx.screen;
    const open = new Set(ctx.revisit ? S.doors.map((d) => d.id) : ctx.flags.get('open') || []);
    const items = S.doors.map((d, i) => {
      const lvl = i + 1;
      const card = h('div', { class: 'm-door-card', id: `m-door-${d.id}` },
        d.stop ? h('span', { class: 'm-door-stop' }, d.stop) : null,
        h('h2', {}, d.name), h('p', { class: 'm-door-def' }, d.def), h('p', { class: 'm-door-ex' }, d.ex),
        h('dl', {}, h('dt', {}, S.labels.tool), h('dd', {}, d.tool), h('dt', {}, S.labels.controls), h('dd', {}, d.controls)),
        h('div', { class: 'm-door-sigs' }, h('span', { class: 'm-door-sigs-label' }, S.labels.sign),
          h('span', { class: 'm-door-chips' }, (d.sign || []).map((s) => h('b', {}, s)), d.note ? h('em', {}, d.note) : null)));
      const leaf = h('span', { class: 'm-door-leaf', 'aria-hidden': 'true' },
        h('span', { class: 'm-door-plate' }, d.name),
        h('span', { class: 'm-door-panel', dataset: { p: 'top' } }), h('span', { class: 'm-door-panel', dataset: { p: 'bottom' } }),
        h('span', { class: 'm-door-bolts' }, Array.from({ length: lvl }, () => h('i'))),
        h('span', { class: 'm-door-handle' }, h('i')),
        lvl > 1 ? h('span', { class: 'm-door-keyhole' }) : null,
        lvl === 4 ? h('span', { class: 'm-door-hazard' }) : null,
        h('span', { class: 'm-door-cta' }, icon(lvl > 1 ? 'lock' : 'arrow-right', { size: 18 }), h('span', {}, S.labels.open)));
      const btn = h('button', { class: 'm-door-btn', type: 'button', 'aria-expanded': String(open.has(d.id)), 'aria-controls': `m-door-${d.id}`, 'aria-label': `${S.labels.open}: ${d.name}` }, leaf);
      const el = h('div', { class: 'm-door', dataset: { id: d.id, lvl: String(lvl), open: String(open.has(d.id)) } },
        h('span', { class: 'm-door-light', 'aria-hidden': 'true' }), card, btn);
      btn.addEventListener('click', () => {
        if (open.has(d.id)) return;
        open.add(d.id); el.dataset.open = 'true'; btn.setAttribute('aria-expanded', 'true');
        if (!ctx.revisit) ctx.flags.set('open', [...open]);
        // focus moves to the card so a keyboard learner reads what the door hid
        card.setAttribute('tabindex', '-1'); setTimeout(() => card.focus({ preventScroll: true }), still(ctx) ? 0 : 1100);
        check();
      });
      return { d, el, btn };
    });
    const row = h('div', { class: 'm-doors', dataset: { still: String(still(ctx)) } }, items.map((x) => x.el));
    frame(ctx, 'doors', { kind: 'stage', head: { action: S.lead }, body: row });
    if (!ctx.revisit && open.size === 0) ctx.ghost({ type: 'open', steps: () => [{ el: items[0].btn, tap: () => {}, hold: 900 }], restore: () => {} });
    function check() {
      if (open.size < S.doors.length) { ctx.need(S.need); return; }
      setTimeout(() => { ctx.complete(); ctx.unlockNext({ focus: false }); }, still(ctx) ? 0 : 1400);
    }
    check();
  },
};
/* ---------------------------------------------------------------- keyNote ----------------------------------------- */
// keyNote (E3, 14 Dec 2026; Noy: "E3 does not stand out on its ground, I did not understand it; maybe the photo at the
// side"): one idea, said once: the heading, one key line in the course's quote style, one small line under it, and a
// sharp photo card beside it on a plain dark ground. A presentation screen.
export const keyNote = {
  scene: () => 'focus',
  ground: () => ({ kind: 'deep' }),
  words: (screen) => [screen.instruction, screen.keyLine, screen.line].filter(Boolean),
  mount(ctx) {
    const S = ctx.screen;
    const fig = h('figure', { class: 'm-kn-photo' }, h('img', { src: S.figure.src, alt: S.figure.alt || '', style: null }));
    fig.querySelector('img').style.objectPosition = S.figure.position || '50% 50%';
    const body = h('div', { class: 'm-kn' }, h('p', { class: 'm-kn-key' }, S.keyLine), S.line ? h('p', { class: 'm-kn-line' }, S.line) : null);
    frame(ctx, 'keyNote', { kind: 'focus', head: {}, body, aside: fig });
    ctx.complete(); ctx.unlockNext({ focus: false });
  },
};

/* ---------------------------------------------------------------- approverMap ------------------------------------- */
// approverMap (F1, Noy approved the sketch 14 Dec 2026, planning/sketches/sketch-ch6.html): Practical tool 2 as a hub:
// "Your data" in the middle, the seven core roles on the inner ring, the four situational ones on an outer dashed ring
// (slides 22 to 28). A click on a role lights it and opens its card beside the hub: cares about, what to ask, what it
// must not decide alone, the HR case. Next opens when every role was opened.
export const approverMap = {
  scene: () => 'focus',
  ground: () => ({ kind: 'darkblur' }),
  words: (screen, { opt }) => [screen.instruction, screen.context, screen.lead, screen.core, ...screen.roles.map((r) => r.name),
    ...opt(screen.roles.flatMap((r) => [r.cares, r.ask, r.notAlone, r.hr])), ...opt(Object.values(screen.labels))].filter(Boolean),
  mount(ctx) {
    const S = ctx.screen;
    const W = 640, H = 380, CX = 320, CY = 190, RI = 140, RX = 272, RY = 172;
    const seen = new Set(ctx.revisit ? S.roles.map((r) => r.id) : ctx.flags.get('seen') || []);
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('class', 'm-am-lines'); svg.setAttribute('aria-hidden', 'true');
    const line = (x2, y2) => { const l = document.createElementNS('http://www.w3.org/2000/svg', 'line'); Object.entries({ x1: CX, y1: CY, x2, y2 }).forEach(([k, v]) => l.setAttribute(k, v)); return l; };
    const ring = (rx, ry, cls) => { const c = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse'); Object.entries({ cx: CX, cy: CY, rx, ry, class: cls }).forEach(([k, v]) => c.setAttribute(k, v)); return c; };
    svg.append(ring(RX, RY, 'm-am-ring m-am-ring-out'), ring(RI, RI, 'm-am-ring'));
    const core = S.roles.filter((r) => r.ring !== 'situ'), situ = S.roles.filter((r) => r.ring === 'situ');
    // the core roles on the inner circle from the top; the situational ones at the outer oval's four diagonals, clear of them
    const place = (list, rx, ry, angles) => list.map((r, i) => [r, CX + rx * Math.cos(angles[i]), CY + ry * Math.sin(angles[i])]);
    const deg = (d) => (d * Math.PI) / 180;
    const spots = [...place(core, RI, RI, core.map((_, i) => -Math.PI / 2 + (2 * Math.PI * i) / core.length)), ...place(situ, RX, RY, [-32, 32, 148, 212].map(deg))];
    const count = h('p', { class: 'm-am-count', 'aria-live': 'polite' });
    const card = h('div', { class: 'm-am-card', 'aria-live': 'polite', hidden: true });
    const btns = spots.map(([r, x, y]) => {
      const sp = line(x, y); sp.setAttribute('class', 'm-am-spoke'); svg.append(sp);
      const b = h('button', { class: 'm-am-node', type: 'button', dataset: { id: r.id, ring: r.ring || 'core', seen: String(seen.has(r.id)) } },
        h('span', {}, r.name));
      b.style.left = (x / W) * 100 + '%'; b.style.top = (y / H) * 100 + '%';
      b.addEventListener('click', () => open(r, b, sp));
      return { r, b, sp };
    });
    const hub = h('div', { class: 'm-am-hub' }, svg, h('span', { class: 'm-am-core', 'aria-hidden': 'true' }, S.core), ...btns.map((x) => x.b));
    const row = (label, text) => (text ? h('div', { class: 'm-am-row' }, h('b', {}, label), h('span', {}, text)) : null);
    function open(r, b, sp) {
      btns.forEach((x) => { x.b.dataset.on = String(x.b === b); x.sp.dataset.on = String(x.sp === sp); });
      card.hidden = false;
      card.replaceChildren(...[h('h2', {}, r.name), row(S.labels.cares, r.cares), row(S.labels.ask, r.ask), row(S.labels.notAlone, r.notAlone),
        r.hr ? h('p', { class: 'm-am-hr' }, h('b', {}, S.labels.hr + ' '), r.hr) : null].filter(Boolean));
      if (!seen.has(r.id)) { seen.add(r.id); b.dataset.seen = 'true'; if (!ctx.revisit) ctx.flags.set('seen', [...seen]); }
      paint();
    }
    const paint = () => {
      count.textContent = S.countLine.replace('{n}', seen.size).replace('{of}', S.roles.length);
      if (seen.size === S.roles.length) { ctx.complete(); ctx.unlockNext({ focus: false }); } else ctx.need(S.need);
    };
    const body = h('div', { class: 'm-am', dataset: { still: String(still(ctx)) } }, hub, h('div', { class: 'm-am-side' }, card, h('p', { class: 'm-am-empty', hidden: false }, S.empty)));
    frame(ctx, 'approverMap', { kind: 'stage', head: { action: S.lead, tools: [count] }, body });
    const empty = body.querySelector('.m-am-empty');
    new MutationObserver(() => { empty.hidden = !card.hidden; }).observe(card, { attributes: true, attributeFilter: ['hidden'] });
    if (!ctx.revisit && seen.size === 0) ctx.ghost({ type: 'open', steps: () => [{ el: btns[0].b, tap: () => {}, hold: 900 }], restore: () => {} });
    paint();
  },
};

/* ---------------------------------------------------------------- the card as a file ------------------------------ */
// The readiness card as the homework's Word file (Noy, 14 Dec 2026: "a Word file, so I can keep answering the parts,
// and hand it in after"): the Readiness Document, Part A (slide 39), each of the six parts with what the learner wrote in
// the lesson, what is still to add, and a box to write in; then the checklist before submitting (slide 40). Word opens
// this HTML as a document in Print Layout; the learner edits it, saves it, and hands it in (or saves it as a PDF).
// downloadCard(ctx) is used by H2 (the card's "Download my card", through the kit's registerCardFile) and by H3.
import { registerCardFile } from '../src/templates/caseCard.js?v=3034417e';
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export function downloadCard(ctx) {
  const C = ctx.content.card, F = ctx.content.cardFile || {};
  const val = (id) => ctx.store.get(C.rows.find((r) => r.id === id)?.store) || '';
  const box = '<table class="box" width="100%" cellpadding="8"><tr><td>&nbsp;<br>&nbsp;<br>&nbsp;</td></tr></table>';
  const parts = (F.parts || []).map((p) => `<h2>${esc(p.title)}</h2>`
    + `<p class="label">${esc(F.fromLesson)}</p>`
    + p.rows.map((id) => { const r = C.rows.find((x) => x.id === id); return `<p><b>${esc(r.label)}:</b> ${esc(val(id)) || '<i>' + esc(F.empty) + '</i>'}</p>`; }).join('')
    + (p.roles ? `<p class="label">${esc(F.rolesLabel)}</p><p>${(ctx.content.screens.find((s) => s.id === p.roles)?.roles || []).map((r) => esc(r.name)).join(' · ')}</p>` : '')
    + (p.controls ? `<p class="label">${esc(F.controlsLabel)}</p>` + p.controls.flatMap((sid) => {
        const sc = ctx.content.screens.find((s) => s.id === sid); const ans = (ctx.flagsOf ? ctx.flagsOf(sid).ans : null) || {};
        return (sc?.rows || []).map((r) => `<p>${ans[r.id] === 'yes' ? '\u2713' : '\u25CB'} ${esc(r.text)} <i>(${esc(ans[r.id] === 'yes' ? F.yes : ans[r.id] === 'notYet' ? F.notYet : F.notAnswered)})</i></p>`);
      }).join('') : '')
    + (p.add ? `<p class="add"><b>${esc(F.toAdd)}</b> ${esc(p.add)}</p>` : '')
    + `<p class="label">${esc(F.yourAnswer)}</p>${box}`).join('');
  const checklist = (F.checklist || []).map((c) => `<p class="check">☐ ${esc(c)}</p>`).join('');
  const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>${esc(F.title)}</title>`
    + '<!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom></w:WordDocument></xml><![endif]-->'
    + '<style>body{font-family:Arial,sans-serif;font-size:11pt;color:#16293A}h1{font-size:20pt;margin:0 0 4pt}h2{font-size:14pt;color:#2F6A72;margin:18pt 0 4pt;border-bottom:1px solid #CFC8BB;padding-bottom:2pt}p{margin:3pt 0}.note{background:#DCEEEC;padding:6pt}.label{color:#55626C;font-size:9pt;text-transform:uppercase;letter-spacing:.5pt;margin-top:8pt}.add{color:#33414B}.box td{border:1px solid #CFC8BB}.check{font-size:12pt}</style></head><body>'
    + `<h1>${esc(F.title)}</h1><p>${esc(F.sub)}</p><p class="note">${esc(F.note)}</p>${parts}<h2>${esc(F.checkTitle)}</h2>${checklist}</body></html>`;
  const url = URL.createObjectURL(new Blob(['<!doctype html>' + html], { type: 'application/msword' }));
  const a = document.createElement('a'); a.href = url; a.download = F.fileName || 'readiness-card.doc';
  document.body.append(a); a.click(); a.remove();
  return url;
}
registerCardFile(downloadCard);

/* ---------------------------------------------------------------- homeworkFile ------------------------------------- */
// homeworkFile (H3, 14 Dec 2026; Noy: "why copy and paste? Let them download the document with their answers"): the
// homework is the Word file of the card: four steps on the left with a big "Download my card" (again, for whoever did not
// on H2), a picture of the file on the right. A presentation screen (Next open).
export const homeworkFile = {
  scene: () => 'focus',
  ground: () => ({ kind: 'darkblur' }),
  words: (screen) => [screen.instruction, ...screen.steps.map((s) => s.text), screen.button, screen.done, screen.note].filter(Boolean),
  mount(ctx) {
    const S = ctx.screen;
    const steps = h('ol', { class: 'm-hw-steps' }, S.steps.map((s, i) => h('li', {}, h('b', { 'aria-hidden': 'true' }, String(i + 1)), h('span', {}, s.text))));
    const got = h('p', { class: 'm-hw-got', 'aria-live': 'polite' }, ctx.flags.get('dl') ? S.done : '');
    const btn = h('button', { class: 'w-btn w-btn-ghost m-hw-again', type: 'button', dataset: { action: 'download' } }, icon('file-check', { size: 20 }), h('span', {}, S.button));
    btn.addEventListener('click', () => { downloadCard(ctx); got.textContent = S.done; if (!ctx.revisit) ctx.flags.set('dl', 1); });
    const fig = h('figure', { class: 'm-hw-shot' }, h('img', { src: S.image.src, alt: S.image.alt || '' }));
    const body = h('div', { class: 'm-hw' }, h('div', { class: 'm-hw-left' }, steps, h('div', { class: 'm-hw-row' }, btn), got, S.note ? h('p', { class: 'm-hw-note' }, S.note) : null), fig);
    frame(ctx, 'homeworkFile', { kind: 'panel', panel: 'light', head: {}, body });
    ctx.complete(); ctx.unlockNext({ focus: false });
  },
};