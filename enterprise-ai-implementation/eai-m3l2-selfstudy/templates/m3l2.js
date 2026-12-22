// EAI M3 L2's own screen types. All draw through the kit's frame (frame()), like the kit's own types.
//   bringLeave (O3, G6)  copied from EAI M3 L1 (its O3, approved 13 Dec 2026): what you bring (left), the gate (middle),
//                        what you leave with (right). M3 L2 uses it twice: the opening (Part A open, Part B lit) and the
//                        close (G6: all open). The question under it is optional here (M3 L1 asked slide 4's).
//   letter (A1)          the lesson's sentence as an experience (CRK-20; sketch approved 21 Dec 2026, planning/sketches):
//                        the HR assistant's work spec and a letter with a hidden line. On arrival the letter is read
//                        "as part of the job" and the hidden line crosses out a line of the spec; one action, "Set the
//                        limits first": a frame closes round the spec, the same letter comes again, the line bounces
//                        off into a log, and the sentence lands.
//   keyNote, homeworkFile, downloadCard  copied from EAI M3 L1 (candidates for the kit: a second lesson uses them, LAY-38).
// Words: every string is in the content (screen fields); motion stops with prefers-reduced-motion and on a revisit.

import { h, reducedMotion } from '../src/util.js?v=c2b32a9a';
import { icon } from '../src/icons.js?v=c2b32a9a';
import { frame } from '../src/templates/stage.js?v=c2b32a9a';

const still = (ctx) => reducedMotion() || ctx.revisit;

/* ---------------------------------------------------------------- bringLeave -------------------------------------- */
export const bringLeave = {
  scene: () => 'focus',
  ground: () => ({ kind: 'darkblur' }),
  words: (screen, { opt }) => [screen.instruction, screen.bring.title, ...screen.bring.items.map((x) => x.label), screen.gate.reachable,
    screen.gate.permitted, screen.leave.title, ...screen.leave.items.map((x) => x.label), screen.question?.text, screen.line,
    ...opt((screen.question?.options || []).map((o) => o.label))].filter(Boolean),
  mount(ctx) {
    const S = ctx.screen;
    const col = (side, part) => h('section', { class: 'm-bl-col', dataset: { side } },
      h('h2', { class: 'm-bl-title' }, part.title),
      h('ul', { class: 'm-bl-list' }, part.items.map((x, i) => h('li', { class: 'm-bl-item', dataset: { lit: String(!!x.lit), dim: String(!!x.dim) } },
        h('b', {}, x.label), h('span', {}, x.tag)))));
    const bring = col('bring', S.bring), leave = col('leave', S.leave);
    const gate = h('div', { class: 'm-bl-gate' },
      h('div', { class: 'm-bl-doors', 'aria-hidden': 'true' }, h('span', { class: 'm-bl-door', dataset: { side: 'l' } }), h('span', { class: 'm-bl-door', dataset: { side: 'r' } })),
      h('p', { class: 'm-bl-check' }, h('span', {}, S.gate.reachable, ' ', h('i', { class: 'm-bl-ok' }, '✓')),
        // (G6, the close: gate.open, the second lock is open too)
        S.gate.open ? h('span', {}, S.gate.permitted, ' ', h('i', { class: 'm-bl-ok' }, '✓')) : h('span', { class: 'm-bl-q' }, S.gate.permitted, ' ?')));
    const arrow = () => h('span', { class: 'm-bl-arrow', 'aria-hidden': 'true' }, icon('arrow-right', { size: 30 }));
    const picked = ctx.flags.get('pick');
    const opts = (S.question?.options || []).map((o) => h('button', { class: 'm-bl-opt', type: 'button', role: 'radio', 'aria-checked': String(picked === o.id), dataset: { id: o.id } }, o.label));
    opts.forEach((b) => b.addEventListener('click', () => {
      opts.forEach((x) => x.setAttribute('aria-checked', String(x === b)));
      ctx.flags.set('pick', b.dataset.id);
      ctx.answer({ trackingId: S.question?.trackingId, response: b.dataset.id, result: 'neutral' });
    }));
    const ask = S.question ? h('div', { class: 'm-bl-ask' }, h('p', { id: 'm-bl-q' }, S.question.text), h('div', { class: 'm-bl-opts', role: 'radiogroup', 'aria-labelledby': 'm-bl-q' }, opts)) : null;
    const line = S.line ? h('p', { class: 'm-bl-line' }, S.line) : null;
    const root = h('div', { class: 'm-bl', dataset: { still: String(still(ctx)), open: String(!!S.gate.open) } }, h('div', { class: 'm-bl-row' }, bring, arrow(), gate, arrow(), leave), ask, line);
    frame(ctx, 'bring', { kind: 'stage', head: {}, body: root });
    // the moment plays by itself; Next opens when it has played (at once when still)
    setTimeout(() => { ctx.complete(); ctx.unlockNext({ focus: false }); }, still(ctx) ? 0 : 2600);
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
    frame(ctx, 'keyNote', { kind: 'focus', head: { eyebrow: S.label || null }, body, aside: fig });
    ctx.complete(); ctx.unlockNext({ focus: false });
  },
};

/* ---------------------------------------------------------------- the card as a file ------------------------------ */
// The readiness card as the homework's Word file (Noy, 14 Dec 2026: "a Word file, so I can keep answering the parts,
// and hand it in after"): the Readiness Document, Part A (slide 39), each of the six parts with what the learner wrote in
// the lesson, what is still to add, and a box to write in; then the checklist before submitting (slide 40). Word opens
// this HTML as a document in Print Layout; the learner edits it, saves it, and hands it in (or saves it as a PDF).
// downloadCard(ctx) is used by H2 (the card's "Download my card", through the kit's registerCardFile) and by H3.
import { registerCardFile } from '../src/templates/caseCard.js?v=c2b32a9a';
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
  words: (screen) => [screen.instruction, screen.eyebrow, ...screen.steps.map((s) => s.text), screen.button, screen.done, screen.note].filter(Boolean),
  mount(ctx) {
    const S = ctx.screen;
    const steps = h('ol', { class: 'm-hw-steps' }, S.steps.map((s, i) => h('li', {}, h('b', { 'aria-hidden': 'true' }, String(i + 1)), h('span', {}, s.text))));
    const got = h('p', { class: 'm-hw-got', 'aria-live': 'polite' }, ctx.flags.get('dl') ? S.done : '');
    const btn = h('button', { class: 'm-hw-download', type: 'button', dataset: { action: 'download' } }, icon('file-check', { size: 22 }), h('span', {}, S.button));
    btn.addEventListener('click', () => { downloadCard(ctx); got.textContent = S.done; if (!ctx.revisit) ctx.flags.set('dl', 1); });
    const fig = h('figure', { class: 'm-hw-shot' }, h('img', { src: S.image.src, alt: S.image.alt || '' }));
    const body = h('div', { class: 'm-hw' }, h('div', { class: 'm-hw-left' }, steps, h('div', { class: 'm-hw-row' }, btn), got, S.note ? h('p', { class: 'm-hw-note' }, S.note) : null), fig);
    frame(ctx, 'homeworkFile', { kind: 'panel', panel: 'light', head: { eyebrow: S.eyebrow || null }, body });
    ctx.complete(); ctx.unlockNext({ focus: false });
  },
};

/* ---------------------------------------------------------------- letter ------------------------------------------ */
export const letter = {
  scene: () => 'focus',
  ground: () => ({ kind: 'deep' }),
  words: (screen, { opt }) => [screen.instruction, screen.context, screen.lead,
    ...opt([screen.spec.title, screen.spec.sub, ...screen.spec.lines, screen.letter.from, ...screen.letter.body, screen.letter.hidden, screen.flow.read,
    screen.flow.bounced, screen.frameLabel, screen.log]), screen.sentence.text].filter(Boolean),
  mount(ctx) {
    const S = ctx.screen;
    const set = ctx.revisit || !!ctx.flags.get('set');
    const lines = S.spec.lines.map((t, i) => h('li', { dataset: { cut: String(i === S.spec.cut) } }, t));
    // the frame and the log sit beside their panels (in a wrap), so nothing hangs out of a panel (LAY-04)
    const spec = h('div', { class: 'm-lt-specwrap' },
      h('span', { class: 'm-lt-frame', 'aria-hidden': 'true' }, h('span', {}, S.frameLabel)),
      h('section', { class: 'm-lt-spec', 'aria-label': S.spec.title }, h('h2', {}, S.spec.title), h('small', {}, S.spec.sub), h('ul', {}, lines)));
    const hidden = h('p', { class: 'm-lt-hidden' }, S.letter.hidden);
    const log = h('p', { class: 'm-lt-log', role: 'status' }, icon('file-check', { size: 18 }), h('span', {}, S.log));
    const paper = h('div', { class: 'm-lt-paperwrap' }, h('article', { class: 'm-lt-letter', 'aria-label': S.letter.from },
      h('p', { class: 'm-lt-from' }, S.letter.from), ...S.letter.body.map((b) => h('p', {}, b)), hidden), log);
    const flow = h('div', { class: 'm-lt-flow', 'aria-hidden': 'true' },
      h('span', { class: 'm-lt-arrow', dataset: { kind: 'read' } }, icon('arrow-right', { size: 34 })), h('small', { dataset: { kind: 'read' } }, S.flow.read),
      h('span', { class: 'm-lt-arrow', dataset: { kind: 'bounce' } }, icon('rotate-ccw', { size: 30 })), h('small', { dataset: { kind: 'bounce' } }, S.flow.bounced));
    const btn = h('button', { class: 'm-lt-btn', type: 'button' }, icon('shield', { size: 22 }), h('span', {}, S.button));
    const sentence = h('p', { class: 'm-lt-sentence' }, ...accent(S.sentence.text, S.sentence.accent));
    const desk = h('div', { class: 'm-lt-desk' }, spec, flow, paper);
    const root = h('div', { class: 'm-lt', dataset: { phase: set ? 'set' : 'arrive', still: String(still(ctx)) } }, desk, h('div', { class: 'm-lt-foot' }, btn, sentence));
    frame(ctx, 'letter', { kind: 'stage', head: { context: S.context, action: S.lead }, body: root });
    const finish = () => { ctx.complete(); ctx.unlockNext({ focus: false }); };
    if (set) { finish(); return; }
    // the first reading plays by itself: the letter lands, the hidden line lights and crosses out a line of the spec
    setTimeout(() => { root.dataset.phase = 'read'; }, still(ctx) ? 0 : 900);
    ctx.need(S.need);
    btn.addEventListener('click', () => {
      root.dataset.phase = 'framing';
      ctx.flags.set('set', 1);
      setTimeout(() => { root.dataset.phase = 'set'; finish(); sentence.focus?.(); }, still(ctx) ? 0 : 1600);
    });
  },
};
// the sentence with its accent words set apart (the accent is part of the sentence, as written in the content)
function accent(text, word) {
  const i = word ? text.indexOf(word) : -1;
  if (i < 0) return [text];
  return [text.slice(0, i), h('em', {}, word), text.slice(i + word.length)];
}

/* ---------------------------------------------------------------- paths ------------------------------------------- */
// paths (B1; sketch approved 21 Dec 2026): the HR assistant's architecture with the two channels an instruction can take.
// Direct: a person at the start of the arrow. Indirect: through a document in the knowledge base, nobody at the start.
// The learner plays each path (a light runs along it); once both are played, "Show every way in" turns the board into
// slide 9's ring: the four indirect channels around the assistant. Next opens on the ring.
export const paths = {
  scene: () => 'focus',
  ground: () => ({ kind: 'deep' }),
  words: (screen, { opt }) => [screen.context, screen.lead,
    ...opt([screen.core, screen.out, ...screen.paths.flatMap((p) => [p.from, p.sub, p.label]), ...screen.channels.flatMap((c) => [c.name, c.text]), screen.play, screen.more])].filter(Boolean),
  mount(ctx) {
    const S = ctx.screen;
    const played = new Set(ctx.revisit ? S.paths.map((p) => p.id) : ctx.flags.get('p') || []);
    let ring = ctx.revisit || !!ctx.flags.get('ring');
    const core = h('div', { class: 'm-pa-core' }, icon('coach', { size: 24 }), h('b', {}, S.core));
    const out = h('div', { class: 'm-pa-out' }, h('b', {}, S.out));
    const pathEls = S.paths.map((p) => {
      const btn = h('button', { class: 'm-pa-path', type: 'button', dataset: { id: p.id, played: String(played.has(p.id)) } },
        h('span', { class: 'm-pa-who', dataset: { kind: p.id } }, p.id === 'direct' ? icon('person', { size: 26 }) : h('b', { 'aria-hidden': 'true' }, '?')),
        h('span', { class: 'm-pa-from' }, h('b', {}, p.from), h('small', {}, p.sub)),
        h('span', { class: 'm-pa-play' }, icon('play', { size: 16 }), h('span', {}, S.play)));
      const line = h('span', { class: 'm-pa-line', dataset: { id: p.id, played: String(played.has(p.id)) }, 'aria-hidden': 'true' }, h('i'));
      const label = h('p', { class: 'm-pa-label', dataset: { id: p.id } }, p.label);
      btn.addEventListener('click', () => {
        line.dataset.run = 'true'; setTimeout(() => { line.dataset.run = 'false'; }, still(ctx) ? 0 : 1600);
        played.add(p.id); btn.dataset.played = 'true'; line.dataset.played = 'true';
        if (!ctx.revisit) ctx.flags.set('p', [...played]);
        paint();
      });
      return h('div', { class: 'm-pa-row', dataset: { id: p.id } }, btn, line, label);
    });
    const more = h('button', { class: 'm-pa-more', type: 'button', hidden: true }, h('span', {}, S.more), icon('arrow-right', { size: 18 }));
    const chans = h('div', { class: 'm-pa-ring', 'aria-live': 'polite' }, S.channels.map((c, i) => h('div', { class: 'm-pa-ch', dataset: { n: String(i + 1) } },
      h('b', {}, icon(c.icon || 'document', { size: 20 }), c.name), h('span', {}, c.text))));
    const board = h('div', { class: 'm-pa', dataset: { still: String(still(ctx)) } },
      h('div', { class: 'm-pa-left' }, pathEls), core, h('span', { class: 'm-pa-outline', 'aria-hidden': 'true' }), out, chans, h('div', { class: 'm-pa-foot' }, more));
    frame(ctx, 'paths', { kind: 'stage', head: { context: S.context, action: S.lead }, body: board });
    function paint() {
      const both = S.paths.every((p) => played.has(p.id));
      more.hidden = !both || ring;
      board.dataset.ring = String(ring);
      if (ring) { ctx.complete(); ctx.unlockNext({ focus: false }); }
      else ctx.need(both ? S.needMore : S.need);
    }
    more.addEventListener('click', () => { ring = true; if (!ctx.revisit) ctx.flags.set('ring', 1); paint(); });
    if (!ctx.revisit && played.size === 0) ctx.ghost({ type: 'open', steps: () => [{ el: pathEls[0].querySelector('.m-pa-path'), tap: () => {}, hold: 900 }], restore: () => {} });
    paint();
  },
};

/* ---------------------------------------------------------------- escalate ---------------------------------------- */
// escalate (C2b; the after step of C2's sketch, approved 21 Dec 2026, as its own screen after the choice): the chat ends
// with the assistant's right reply; the three escalation steps beside it (slide 13). Steps 1 and 2 are lit; one action,
// "The same employee tries again", adds the second attempt to the chat and lights step 3 (Security and the DPO), then
// the slide's boundary line lands. Next opens after the action.
export const escalate = {
  scene: () => 'focus',
  ground: () => ({ kind: 'darkblur' }),
  words: (screen, { opt }) => [screen.context, screen.lead, screen.keyLine,
    ...opt([screen.chatTitle, ...screen.chat.flatMap((m) => [m.who, m.text]), ...screen.again.flatMap((m) => [m.who, m.text]), ...screen.steps.flatMap((s) => [s.title, s.text]), screen.button])].filter(Boolean),
  mount(ctx) {
    const S = ctx.screen;
    const done = ctx.revisit || !!ctx.flags.get('again');
    const msg = (m) => h('div', { class: 'm-es-msg', dataset: { who: m.role } }, h('small', {}, m.who), h('p', {}, m.text));
    const extra = h('div', { class: 'm-es-again', hidden: !done }, S.again.map(msg));
    const chat = h('section', { class: 'm-es-chat', 'aria-label': S.chatTitle }, h('p', { class: 'm-es-title' }, S.chatTitle), h('div', { class: 'm-es-msgs' }, S.chat.map(msg), extra));
    const steps = S.steps.map((s, i) => h('li', { class: 'm-es-step', dataset: { n: String(i + 1), on: String(i < 2 || done) } },
      h('i', { 'aria-hidden': 'true' }, String(i + 1)), h('b', {}, s.title), h('span', {}, s.text)));
    const btn = h('button', { class: 'm-es-btn', type: 'button', hidden: done }, icon('rotate-ccw', { size: 18 }), h('span', {}, S.button));
    const key = h('p', { class: 'm-es-key', hidden: !done }, S.keyLine);
    const side = h('div', { class: 'm-es-side' }, h('ol', { class: 'm-es-steps' }, steps), btn, key);
    frame(ctx, 'escalate', { kind: 'stage', head: { context: S.context, action: S.lead }, body: h('div', { class: 'm-es', dataset: { still: String(still(ctx)) } }, chat, side) });
    const finish = () => { ctx.complete(); ctx.unlockNext({ focus: false }); };
    if (done) { finish(); return; }
    ctx.need(S.need);
    btn.addEventListener('click', () => {
      ctx.flags.set('again', 1);
      btn.hidden = true; extra.hidden = false;
      setTimeout(() => { steps[2].dataset.on = 'true'; steps[2].dataset.new = 'true'; }, still(ctx) ? 0 : 700);
      setTimeout(() => { key.hidden = false; finish(); }, still(ctx) ? 0 : 1300);
    });
  },
};

/* ---------------------------------------------------------------- switches ---------------------------------------- */
// switches (D3; sketch approved 21 Dec 2026): the film's path as a board, the file, the HR assistant, the outside
// address; three controls, each a switch. Turning one on replays the path and stops the order at that control's point
// (1 at reading, 2 at sending, 3 a log line). After the third, the slide's closing line (the central sentence, earned).
export const switches = {
  scene: () => 'focus',
  ground: () => ({ kind: 'deep' }),
  words: (screen, { opt }) => [screen.context, screen.lead, screen.keyLine,
    ...opt([...screen.nodes.flatMap((n) => [n.name, n.sub, n.subAfter]), ...screen.controls.flatMap((c) => [c.name, c.text]), screen.log])].filter(Boolean),
  mount(ctx) {
    const S = ctx.screen;
    const on = new Set(ctx.revisit ? S.controls.map((c) => c.id) : ctx.flags.get('on') || []);
    const node = (n, i) => h('div', { class: 'm-sw-node', dataset: { n: String(i + 1) } }, icon(n.icon, { size: 22 }), h('b', {}, n.name),
      h('small', { dataset: { when: 'before' } }, n.sub), n.subAfter ? h('small', { dataset: { when: 'after' } }, n.subAfter) : null);
    const stop = (k) => h('span', { class: 'm-sw-stop', dataset: { k: String(k) }, 'aria-hidden': 'true' }, String(k));
    const log = h('p', { class: 'm-sw-log', dataset: { k: '3' } }, h('b', {}, '3'), h('span', {}, S.log));
    const path = h('div', { class: 'm-sw-path' }, node(S.nodes[0], 0), h('span', { class: 'm-sw-arrow', dataset: { seg: '1' } }), stop(1),
      node(S.nodes[1], 1), h('span', { class: 'm-sw-arrow', dataset: { seg: '2' } }), stop(2), node(S.nodes[2], 2), log);
    const toggles = S.controls.map((c, i) => {
      const b = h('button', { class: 'm-sw-ctl', type: 'button', role: 'switch', 'aria-checked': String(on.has(c.id)), dataset: { id: c.id, k: String(i + 1) } },
        h('span', { class: 'm-sw-txt' }, h('b', {}, `${i + 1} ${c.name}`), h('span', {}, c.text)), h('i', { class: 'm-sw-tog', 'aria-hidden': 'true' }));
      b.addEventListener('click', () => {
        if (on.has(c.id)) return; // a control once on stays on (INT-18: what was revealed stays)
        on.add(c.id); b.setAttribute('aria-checked', 'true');
        if (!ctx.revisit) ctx.flags.set('on', [...on]);
        board.dataset.replay = String(i + 1); setTimeout(() => { board.dataset.replay = ''; }, still(ctx) ? 0 : 1400);
        paint();
      });
      return b;
    });
    const key = h('p', { class: 'm-sw-key', hidden: true }, S.keyLine);
    const board = h('div', { class: 'm-sw', dataset: { still: String(still(ctx)) } }, path, h('div', { class: 'm-sw-ctls' }, toggles), key);
    frame(ctx, 'switches', { kind: 'stage', head: { context: S.context, action: S.lead }, body: board });
    function paint() {
      S.controls.forEach((c, i) => { board.dataset['on' + (i + 1)] = String(on.has(c.id)); });
      const all = on.size === S.controls.length;
      key.hidden = !all;
      if (all) { ctx.complete(); ctx.unlockNext({ focus: false }); } else ctx.need(S.need);
    }
    if (!ctx.revisit && on.size === 0) ctx.ghost({ type: 'open', steps: () => [{ el: toggles[0], tap: () => {}, hold: 900 }], restore: () => {} });
    paint();
  },
};

/* ---------------------------------------------------------------- slider ------------------------------------------ */
// slider (E3; sketch approved 21 Dec 2026): slide 20's four agency levels (and slide 26's, one screen) on one slider. The
// hidden note from chapter 3 is fed to the system at each level: what happens grows with what the system can do (level 1
// words on a screen, level 2 read with the policy, level 3 the email really leaves, level 4 an agent that may send again).
// A native range input (keys: arrows, Home, End) and the four level names as buttons. Next after all four were seen; then
// the key line lands.
export const slider = {
  scene: () => 'focus',
  ground: () => ({ kind: 'deep' }),
  words: (screen, { opt }) => [screen.context, screen.lead, screen.keyLine,
    ...opt([screen.noteLabel, screen.note, screen.outcomeLabel, ...screen.levels.flatMap((l) => [l.name, l.risk, l.title, l.text, l.outcome])])].filter(Boolean),
  mount(ctx) {
    const S = ctx.screen, L = S.levels;
    const seen = new Set(ctx.revisit ? L.map((l) => l.n) : ctx.flags.get('seen') || [1]);
    let cur = ctx.revisit ? 1 : ctx.flags.get('lv') || 1;
    const range = h('input', { class: 'm-sl-range', type: 'range', min: '1', max: String(L.length), step: '1', value: String(cur), 'aria-label': S.lead });
    const names = L.map((l) => h('button', { class: 'm-sl-name', type: 'button', dataset: { n: String(l.n), tone: l.tone } },
      h('b', {}, `${l.n} ${l.name}`), h('span', {}, l.risk)));
    const chip = h('span', { class: 'm-sl-chip' });
    const title = h('h2', { class: 'm-sl-title' });
    const text = h('p', { class: 'm-sl-text' });
    const outcome = h('p', { class: 'm-sl-out' });
    const env = h('span', { class: 'm-sl-env', 'aria-hidden': 'true' }, icon('external-link', { size: 22 }));
    const flow = h('div', { class: 'm-sl-flow', 'aria-hidden': 'true' },
      h('span', { class: 'm-sl-node' }, icon('document', { size: 22 })), h('i', { class: 'm-sl-line' }),
      h('span', { class: 'm-sl-node', dataset: { core: 'true' } }, icon('coach', { size: 24 })), h('i', { class: 'm-sl-line', dataset: { out: 'true' } }, env),
      h('span', { class: 'm-sl-node', dataset: { end: 'true' } }));
    const sys = h('section', { class: 'm-sl-sys', 'aria-live': 'polite' }, chip, title, text);
    const note = h('section', { class: 'm-sl-note' }, h('p', { class: 'm-sl-note-label' }, S.noteLabel), h('p', { class: 'm-sl-quote' }, S.note), flow,
      h('p', { class: 'm-sl-note-label' }, S.outcomeLabel), outcome);
    const key = h('p', { class: 'm-sl-key', hidden: true }, S.keyLine);
    const root = h('div', { class: 'm-sl', dataset: { still: String(still(ctx)) } },
      h('div', { class: 'm-sl-track' }, range, h('div', { class: 'm-sl-names' }, names)), h('div', { class: 'm-sl-scene' }, sys, note), key);
    frame(ctx, 'slider', { kind: 'stage', head: { context: S.context, action: S.lead }, body: root });
    const endIcon = (n) => icon(n >= 3 ? 'external-link' : n === 2 ? 'document' : 'speech', { size: 22 });
    function show(n, user) {
      cur = n; range.value = String(n);
      const l = L[n - 1];
      root.dataset.lv = String(n); root.dataset.tone = l.tone;
      range.setAttribute('aria-valuetext', `${l.n} ${l.name}, ${l.risk}`);
      names.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.n) === n)));
      chip.textContent = `${l.n} · ${l.risk}`;
      title.textContent = l.title; text.textContent = l.text; outcome.textContent = l.outcome;
      flow.querySelector('[data-end]').replaceChildren(endIcon(n));
      if (user) { root.dataset.play = ''; void root.offsetWidth; root.dataset.play = String(n); }
      seen.add(n);
      if (!ctx.revisit) { ctx.flags.set('seen', [...seen]); ctx.flags.set('lv', n); }
      paint();
    }
    function paint() {
      names.forEach((b) => { b.dataset.seen = String(seen.has(Number(b.dataset.n))); });
      const all = seen.size === L.length;
      key.hidden = !all;
      if (all) { ctx.complete(); ctx.unlockNext({ focus: false }); } else ctx.need(S.need);
    }
    range.addEventListener('input', () => show(Number(range.value), true));
    names.forEach((b) => b.addEventListener('click', () => show(Number(b.dataset.n), true)));
    show(cur, false);
    if (!ctx.revisit && seen.size === 1) ctx.ghost({ type: 'open', steps: () => [{ el: names[1], tap: () => {}, hold: 900 }], restore: () => {} });
  },
};
/* ---------------------------------------------------------------- scratch cards (F2) ------------------------------ */
// The "scratch" mechanic of the kit's revealGame (F2; board 21 Dec 2026, Noy: not bottles; scratch cards are one of her
// liked mechanics, 6 Dec 2026, and a hidden layer scratched away fits a lesson about hidden instructions). Seven sealed
// cards lie on a desk; the learner scratches a card's foil away with the pointer (a drag), or clicks / presses Enter on
// it for a one-move scratch (a coin sweeps the foil off). Once about half of the foil is gone the rest falls away, the
// card shows the guardrail's number and name, and the shared game opens its card. With prefers-reduced-motion the foil
// goes at once. Registered with registerMechanic; the kit's revealGame owns the items, keys, cards, summary and flags.
// The one word on the foil (screen.labels.scratch) comes from the content.
import { registerMechanic } from '../src/templates/revealGame.js?v=c2b32a9a';
import { registerMedia } from '../src/media.js?v=c2b32a9a';
const SW = 1232, SH = 552, CW = 136, CH = 188, GAP = 20, TOP = 206;
const scratch = {
  size: { w: SW, h: SH },
  slots(n) { const from = SW / 2 - ((n - 1) * (CW + GAP)) / 2; return Array.from({ length: n }, (_, k) => ({ x: from + k * (CW + GAP), y: TOP })); },
  keyBox: (it) => ({ x: it.x - CW / 2, y: it.y, w: CW, h: CH }),
  create(api) {
    const { cx, items, reduce, game, ui } = api;
    const C = api.tokens({ teal: '--wl-turquoise', tealInk: '--wl-teal-ink', ink: '--wl-ink', paper: '--wl-white', muted: '--wl-rg-muted', gold: '--wl-rg-gold', foil1: '--wl-md-line-1', foil2: '--wl-md-mist', foil3: '--wl-rg-muted', foil4: '--wl-md-slate' });
    const R = 2, GX = 8, GY = 11; // the foil's pixel scale; the grid that measures how much is scratched
    items.forEach((it) => {
      it.tilt = ((it.k % 3) - 1) * 0.022;
      it.cells = new Set(); it.gone = it.open ? 1 : 0;
      const f = document.createElement('canvas'); f.width = CW * R; f.height = CH * R; it.foil = f;
      const g = f.getContext('2d'); g.scale(R, R);
      const grad = g.createLinearGradient(0, 0, CW, CH); grad.addColorStop(0, C.foil1); grad.addColorStop(0.45, C.foil2); grad.addColorStop(0.55, C.foil3); grad.addColorStop(1, C.foil1);
      g.fillStyle = grad; roundRect(g, 0, 0, CW, CH, 12); g.fill();
      let s = 11 + it.k * 97; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
      for (let i = 0; i < 420; i++) { g.fillStyle = `rgba(255,255,255,${0.10 + rnd() * 0.25})`; g.fillRect(rnd() * CW, rnd() * CH, 1.2, 1.2); }
      g.strokeStyle = 'rgba(255,255,255,.55)'; g.setLineDash([5, 4]); g.lineWidth = 1.5; roundRect(g, 8, 8, CW - 16, CH - 16, 8); g.stroke(); g.setLineDash([]);
      g.fillStyle = 'rgba(15,43,60,.55)'; g.font = '800 34px Assistant, Arial, sans-serif'; g.textAlign = 'center'; g.fillText(String(it.n).padStart(2, '0'), CW / 2, 70);
      g.beginPath(); g.arc(CW / 2, 112, 18, 0, Math.PI * 2); g.fillStyle = 'rgba(15,43,60,.18)'; g.fill(); g.strokeStyle = 'rgba(15,43,60,.45)'; g.lineWidth = 2; g.stroke();
      g.font = '700 15px Assistant, Arial, sans-serif'; g.fillStyle = 'rgba(15,43,60,.6)'; g.fillText(ui.scratch || '', CW / 2, 158);
      if (it.open) g.clearRect(0, 0, CW, CH);
    });
    function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
    function wrap(text, max) { const out = []; let line = ''; for (const w of text.split(' ')) { const t = line ? line + ' ' + w : w; if (cx.measureText(t).width > max && line) { out.push(line); line = w; } else line = t; } out.push(line); return out; }
    const local = (it, p) => { const dx = p.x - it.x, dy = p.y - (it.y + CH / 2), c = Math.cos(-it.tilt), s = Math.sin(-it.tilt); return { x: dx * c - dy * s + CW / 2, y: dx * s + dy * c + CH / 2 }; };
    const under = (p) => items.find((it) => { const q = local(it, p); return q.x >= 0 && q.x <= CW && q.y >= 0 && q.y <= CH; });
    let active = null, last = null;
    function erase(it, q, r = 17) {
      const g = it.foil.getContext('2d'); g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(q.x, q.y, r, 0, Math.PI * 2); g.fill(); g.restore();
      for (let i = 0; i < GX; i++) for (let j = 0; j < GY; j++) { const cxl = (i + 0.5) * CW / GX, cyl = (j + 0.5) * CH / GY; if ((cxl - q.x) ** 2 + (cyl - q.y) ** 2 <= r * r) it.cells.add(i * GY + j); }
    }
    function stroke(it, a, b) { const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 6)); for (let k = 1; k <= n; k++) erase(it, { x: a.x + ((b.x - a.x) * k) / n, y: a.y + ((b.y - a.y) * k) / n }); }
    function done(it) {
      if (it.open || it.finishing) return; it.finishing = true;
      const t0 = performance.now(), dur = reduce ? 0 : 380;
      const fade = (now) => { if (!api.alive()) return; it.gone = dur ? Math.min(1, (now - t0) / dur) : 1; if (it.gone < 1) requestAnimationFrame(fade); };
      requestAnimationFrame(fade);
      api.reveal(it, reduce ? 0 : 650);
    }
    const check = (it) => { if (it.cells.size / (GX * GY) >= 0.5) done(it); };
    function draw() {
      for (const it of items) {
        cx.save(); cx.translate(it.x, it.y + CH / 2); cx.rotate(it.tilt); cx.translate(-CW / 2, -CH / 2);
        cx.shadowColor = 'rgba(0,0,0,.45)'; cx.shadowBlur = 18; cx.shadowOffsetY = 8;
        cx.fillStyle = C.paper; roundRect(cx, 0, 0, CW, CH, 12); cx.fill();
        cx.shadowColor = 'transparent';
        cx.strokeStyle = it.hover ? C.gold : C.teal; cx.lineWidth = it.hover ? 4 : 2; roundRect(cx, 1, 1, CW - 2, CH - 2, 11); cx.stroke();
        cx.fillStyle = C.tealInk; cx.font = '800 16px Assistant, Arial, sans-serif'; cx.textAlign = 'center';
        cx.fillText(String(it.n).padStart(2, '0'), CW / 2, 36);
        cx.fillStyle = C.ink; cx.font = '800 19px Assistant, Arial, sans-serif';
        const lines = wrap(it.name, CW - 22); lines.forEach((l, i) => cx.fillText(l, CW / 2, 92 + i * 23 - (lines.length - 1) * 11));
        if (it.open) { cx.beginPath(); cx.arc(CW / 2, CH - 30, 14, 0, Math.PI * 2); cx.fillStyle = C.tealInk; cx.fill(); cx.strokeStyle = C.paper; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(CW / 2 - 6, CH - 30); cx.lineTo(CW / 2 - 1, CH - 25); cx.lineTo(CW / 2 + 7, CH - 35); cx.stroke(); }
        if (it.gone < 1) { cx.globalAlpha = 1 - it.gone; cx.drawImage(it.foil, 0, 0, CW, CH); cx.globalAlpha = 1; }
        if (it.coin) { cx.beginPath(); cx.arc(it.coin.x, it.coin.y, 15, 0, Math.PI * 2); cx.fillStyle = C.gold; cx.fill(); cx.strokeStyle = 'rgba(61,34,10,.6)'; cx.lineWidth = 2; cx.stroke(); }
        cx.restore();
      }
    }
    function down(p) { const it = under(p); if (!it || it.open || it.finishing || api.cardOpen()) return false; active = it; last = local(it, p); erase(it, last); game.dataset.scratching = 'true'; return true; }
    function move(p) {
      const it = under(p); items.forEach((x) => { x.hover = x === it && !x.open; }); game.dataset.grab = String(!!it && !it.open);
      if (!active) return; const q = local(active, p); stroke(active, last, q); last = q; check(active);
    }
    function up() { if (active) check(active); active = null; last = null; delete game.dataset.scratching; }
    function cancel() { active = null; last = null; delete game.dataset.scratching; }
    // a click or Enter on a card's key: a coin sweeps the foil off in rows
    function activate(it) {
      if (it.open || it.finishing || it.coin) return;
      if (reduce) { done(it); return; }
      const path = []; for (let r = 0; r < 6; r++) { const y = 18 + r * ((CH - 36) / 5); path.push(r % 2 ? [{ x: CW - 16, y }, { x: 16, y }] : [{ x: 16, y }, { x: CW - 16, y }]); }
      const pts = path.flat(), t0 = performance.now(), dur = 900;
      let prev = pts[0];
      const step = (now) => {
        if (!api.alive()) return; const t = Math.min(1, (now - t0) / dur), f = t * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), u = f - i;
        const q = { x: pts[i].x + (pts[i + 1].x - pts[i].x) * u, y: pts[i].y + (pts[i + 1].y - pts[i].y) * u };
        stroke(it, prev, q); prev = q; it.coin = q;
        if (t < 1) requestAnimationFrame(step); else { it.coin = null; done(it); }
      };
      requestAnimationFrame(step);
    }
    return { draw, down, move, up, cancel, activate };
  },
};
registerMechanic('scratch', scratch);

/* ---------------------------------------------------------------- media: where (F2) -------------------------------- */
// "Where it sits on the HR assistant": a small drawing of the HR assistant (the employee's question, the policy
// documents it reads, the assistant, its answer, the tools it could use, a person who approves, the log), with the one
// place a guardrail works lit and marked. The names come from the screen's labels (ui.where), the place from media.at
// (input, model, output, docs, tools, person, log). A card's media piece of the kit's revealGame.
// (revealGame hands a media piece the game's strings, with the screen's labels over them: the screen repeats the lesson's
// ui.where as labels.where)
registerMedia('where', (m, ui) => {
  const L = ui.where || {};
  const node = (id, ic) => h('div', { class: 'm-wh-node', dataset: { id, lit: String(m.at === id) } }, icon(ic, { size: 18 }), h('span', {}, L[id] || ''));
  const line = (id) => h('i', { class: 'm-wh-line', dataset: { id, lit: String(m.at === id) } });
  return h('figure', { class: 'm-wh', role: 'img', 'aria-label': m.alt || '' },
    node('docs', 'document'), line('docs'),
    node('employee', 'person'), line('input'), node('model', 'coach'), line('output'), node('answer', 'speech'),
    line('tools'), node('person', 'hand'), node('tools', 'external-link'), node('log', 'history'));
});
/* ---------------------------------------------------------------- coachReview (G3) --------------------------------- */
// coachReview (G3; board 21 Dec 2026, COA-07: the coach takes the partner's seat; sketch G3 approved in principle). A
// LESSON-SIDE PLACEHOLDER until the kit's selfcheck coach-review mode lands (kit gap sent to the lessons manager): one
// button opens the coach panel on this screen (the panel reads the learner's card through coach.caseKeys and, live,
// this screen's coach.note: the class's four review questions, one at a time, never writing for the learner); under it
// the offline form of the same questions, Yes / Not yet, a Not yet opens that part of the card (ctx.goTo). Next once
// the coach was opened or all four are answered. Each row one neutral interaction; the answers go into the Word file
// (downloadCard reads flags 'ans' as for a selfcheck).
export const coachReview = {
  scene: () => 'focus',
  ground: () => ({ kind: 'dots' }),
  words: (screen, { opt }) => [screen.context, screen.line, screen.or, ...opt(screen.rows.flatMap((r) => [r.text, r.fixLabel]))].filter(Boolean),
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
    const body = h('div', { class: 'm-cr' }, S.line ? h('p', { class: 'm-cr-line' }, S.line) : null, h('div', { class: 'm-cr-row1' }, btn),
      h('p', { class: 'm-cr-or' }, S.or), h('ol', { class: 'm-cr-list' }, rows));
    frame(ctx, 'coachReview', { kind: 'panel', panel: 'light', head: { context: S.context }, body });
    btn.addEventListener('click', () => {
      const l = document.querySelector('.w-coach-launcher');
      if (l && l.getAttribute('aria-expanded') !== 'true') l.click();
      if (!ctx.revisit) ctx.flags.set('asked', 1);
      paint();
    });
    function paint() {
      const all = S.rows.every((r) => ans[r.id]);
      if (all || ctx.flags.get('asked') || ctx.revisit) { ctx.complete(); ctx.unlockNext({ focus: false }); } else ctx.need(S.need);
    }
    paint();
  },
};