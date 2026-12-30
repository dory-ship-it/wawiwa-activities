// highlight: mark the source's own words to fill a card (first built for EAI M2 L3 I1, kit 0.2.9; Noy, 2 Dec 2026:
// "not multiple choice, a real highlighter marker"). Choose it when the learner pulls fields out of a source (an
// interview, an email, a document) into an artifact: they work on the source itself, not on questions about it.
// Left: one drawn highlighter per open field over the source on lined paper. Take a marker, drag it over a sentence (or
// click it, or Enter): the stroke follows the pointer and the sentence lands in its row of the card on the right. The
// next unused marker comes into the hand. A marked sentence clicked with no marker (or with its own) is wiped. The
// model link opens a finished model card over the learner's. A placement type (DECISIONS.md, kit 0.2.3): two Checks,
// nothing judged while marking. Kit 0.2.12 (Noy, 6 Dec 2026: "it is not clear what it kept"): the first Check
// locks every right mark where it shows (a check badge at the end of the words, a solid edge, its pen used) and
// flashes each wrong one red for 0.6 s before wiping it; its row says "Mark again" with its marker lit, and the
// feedback names what to redo ("2 right and kept. Mark Pain again, then Check."). The second Check (or a first with
// all right) sets every field from its sentence; a wrong last pick shows struck through above the right words, the
// feedback gives each wrong field's why, and the right sentence pulses once in its marker's colour. Coming back: the same final state
// (from the sent answer), no motion. One graded matching interaction, sent once ("pain.s3,root.s2,opp.s5,donot.s6").
// Marker colours: data-tone 1 to 6 in the profile. Strings: ui.highlight (src/ui-defaults.json).
// Content: instruction, context { lead, rest }, notesLabel, penLabel, labels [{ id, name, answer, why }] (the markers),
// targets [{ id, text, card }] (the sentences; card: the line on the card), card { title, sub, done, code, rows:
// [{ marker, note } or { label, value, note }], foot { text, note } }, model { link, title, sub, close, rows: [{ label,
// value }] } (optional), feedback { correct }, after, hint.
// (feedback.retry is no longer read since 0.2.12: the first Check's line is built from ui.highlight.)
// Kit 0.3.19 (DM M5 L3 B1, Noy's board 21 Dec 2026: a web page beside its empty JSON-LD block):
//   mode "neutral": not scored, no Check, no tracking. A marker lands only on its own sentence (labels[].answer); on
//     another one the stroke flashes red and goes (ui.highlight.notThis names the marker), the marker stays in the hand.
//     A landed mark is kept at once (badge, solid edge, its row ticked). Once every marker is used: the card's sub
//     becomes card.done, `after` shows under the notes, Next opens.
//   card.code: true: the card's keys and values in monospace (a code block: the values carry their own quotes);
//   a row's note: a small tag under its value; card.foot: a monospace line under the rows, with its own note.
import { h, fmt, reducedMotion } from '../util.js?v=08689160';
import { glyph } from '../icons.js?v=08689160';
import { frame } from '../templates/stage.js?v=08689160';
import { checkButton } from '../templates/decision.js?v=08689160';

const NS = 'http://www.w3.org/2000/svg';
// the highlighter, drawn: a coloured cap, the navy body with a coloured band, the chisel tip (colours from CSS)
function pen() {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 132 34'); svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('class', 'w-hl-svg');
  svg.innerHTML = '<rect class="w-hl-c" x="2" y="7" width="22" height="20" rx="4"/><rect class="w-hl-body" x="22" y="5" width="84" height="24" rx="6"/>'
    + '<rect class="w-hl-c" x="30" y="5" width="10" height="24"/><path class="w-hl-c" d="M106 8 L126 13 L126 21 L106 26 Z"/><path class="w-hl-shade" d="M106 8 L126 13 L126 21 L106 26 Z"/>';
  return svg;
}

export const highlight = {
  scene: () => 'focus',
  mount(ctx) {
    const { screen, ui, zones } = ctx;
    const still = reducedMotion() || ctx.revisit;
    const neutral = screen.mode === 'neutral';
    const L = Object.fromEntries(screen.labels.map((m) => [m.id, m]));
    // each marker's colour goes by its place in the list (data-tone 1 to 6, the profile's marker tints), never by its id
    const TONE = Object.fromEntries(screen.labels.map((m, i) => [m.id, String(i + 1)]));
    const T = Object.fromEntries(screen.targets.map((t) => [t.id, t]));
    const at = {};              // marker id -> sentence id
    const locked = new Set();   // marker ids right at the first Check
    const again = new Set();    // marker ids wrong at the first Check (their pen lit, their row "Mark again")
    const timers = new Set();
    const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };
    const HL = ui.highlight || {};
    const names = (ids) => { const n = ids.map((id) => L[id].name); return n.length < 2 ? n.join('') : `${n.slice(0, -1).join(', ')} ${HL.and} ${n[n.length - 1]}`; };
    let hand = null, checks = 0, finished = false;

    // the highlighters, one per open field
    const pens = screen.labels.map((m) => h('button', { class: 'w-hl-pen', type: 'button', 'aria-pressed': 'false', dataset: { mk: m.id, tone: TONE[m.id] } },
      pen(), h('span', { class: 'w-hl-pen-name' }, h('i', { class: 'w-hl-dot', 'aria-hidden': 'true' }), m.name, h('b', { class: 'w-hl-used', 'aria-hidden': 'true', hidden: true }, glyph('g-check-b', { size: 13 })))));
    const tray = h('div', { class: 'w-hl-tray', role: 'group', 'aria-label': screen.penLabel }, pens);
    // the notes: one button per sentence, in running text
    const spans = screen.targets.map((t) => h('span', { class: 'w-hl-s', role: 'button', tabindex: '0', dataset: { id: t.id } }, t.text));
    const para = h('p', { class: 'w-hl-text' }, spans.flatMap((s) => [s, ' ']));
    const paper = h('section', { class: 'w-hl-paper', 'aria-label': screen.notesLabel }, h('i', { class: 'w-hl-margin', 'aria-hidden': 'true' }), h('p', { class: 'w-hl-paper-h' }, screen.notesLabel), para);
    const follower = h('div', { class: 'w-hl-hand', 'aria-hidden': 'true', hidden: true }, pen());

    // the card being filled
    const cells = {};
    // (kit 0.3.19) a row's note: a small tag under its value (the value and the note in one cell)
    const noted = (v, note) => (note ? h('span', { class: 'w-hl-cell' }, v, h('span', { class: 'w-hl-note' }, note)) : v);
    const cardRows = screen.card.rows.map((r) => {
      if (!r.marker) return h('li', { class: 'w-hl-row w-hl-given' }, h('span', { class: 'w-hl-k' }, r.label), noted(h('span', { class: 'w-hl-v' }, r.value), r.note));
      const v = h('span', { class: 'w-hl-v' }), mark = h('span', { class: 'w-hl-tick', 'aria-hidden': 'true' });
      cells[r.marker] = { v, mark };
      return h('li', { class: 'w-hl-row', dataset: { mk: r.marker, tone: TONE[r.marker] } }, h('span', { class: 'w-hl-k' }, h('i', { class: 'w-hl-dot', 'aria-hidden': 'true' }), L[r.marker].name), noted(v, r.note), mark);
    });
    const rowOf = (id) => cardRows.find((r) => r.dataset.mk === id);
    // the model card (optional since 0.3.19): it lies over the learner's; its rows step out of view (and out of reach) while open
    const M = screen.model;
    const model = M ? h('div', { class: 'w-hl-model', role: 'region', 'aria-label': M.title, hidden: true },
      h('p', { class: 'w-hl-model-h' }, h('b', {}, M.title), ' ', h('span', {}, M.sub),
        h('button', { class: 'w-hl-close', type: 'button', 'aria-label': M.close, onclick: () => toggleModel(false) }, glyph('g-close', { size: 16 }))),
      h('ul', {}, M.rows.map((r) => h('li', { class: 'w-hl-row w-hl-given' }, h('span', { class: 'w-hl-k' }, r.label), h('span', { class: 'w-hl-v' }, r.value))))) : null;
    const modelBtn = M ? h('button', { class: 'w-hl-modelbtn', type: 'button', 'aria-expanded': 'false', onclick: () => toggleModel(model.hidden) }, M.link) : null;
    const toggleModel = (open) => { model.hidden = !open; model.parentElement.dataset.model = open ? 'open' : ''; modelBtn.setAttribute('aria-expanded', String(open)); (open ? model.querySelector('.w-hl-close') : modelBtn).focus(); };
    model?.addEventListener('keydown', (e) => { if (e.key === 'Escape') toggleModel(false); });
    const sub = h('span', {}, screen.card.sub);
    const F = screen.card.foot;
    const foot = F ? h('p', { class: 'w-hl-foot' }, h('code', {}, F.text), F.note ? h('span', { class: 'w-hl-note' }, F.note) : null) : null;
    const card = h('section', { class: 'w-hl-card', 'aria-label': screen.card.title, dataset: { code: String(!!screen.card.code) } },
      h('div', { class: 'w-hl-card-h' }, h('p', {}, h('b', {}, screen.card.title), ' ', sub), modelBtn),
      h('ul', { class: 'w-hl-rows' }, cardRows), foot, model);
    const after = screen.after ? h('p', { class: 'w-hl-after', hidden: true }, screen.after) : null;

    const live = h('p', { class: 'w-sr-only', 'aria-live': 'polite' });
    const check = !ctx.revisit && !neutral ? checkButton(ui, ui.buttons.check, () => doCheck(), ui.checkWhy.highlight) : null;
    const checkRow = check ? h('div', { class: 'w-check-dock' }, check) : null;
    // kit 0.3.0: the one frame (stage.js frame): the context's lead as the tag above the h1, its rest as the action line,
    // "Show me how" in the head's right slot (it was at the end of the marker row); the notes and the card in the body
    const { head } = frame(ctx, 'highlight', { kind: 'stage', work: 'ground',
      head: { context: screen.context.lead, action: screen.context.rest || null, className: 'w-hl-head' },
      // the feedback card under the notes, where the marking happens (it has the room there)
      body: h('div', { class: 'w-hl', dataset: { mode: neutral ? 'neutral' : 'graded' } }, h('div', { class: 'w-hl-left' }, tray, paper, h('div', { class: 'w-hl-act' }, zones.band, after)), h('div', { class: 'w-hl-right' }, card)),
      extra: [checkRow, live],
    });
    document.body.append(follower);
    zones.setHintVisible(false);
    zones.setFeedback({ state: 'hint', text: screen.hint });

    // ---- state painters
    const spanOf = (sid) => spans.find((s) => s.dataset.id === sid);
    // a kept mark (locked at the first Check, or every mark after the last) ends in a check badge and a solid edge
    const badge = () => h('b', { class: 'w-hl-badge', 'aria-hidden': 'true' }, glyph('g-check-b', { size: 12 }));
    const paintSentence = (s) => {
      const sid = s.dataset.id;
      const mk = Object.keys(at).find((k) => at[k] === sid);
      delete s.dataset.flash;
      if (mk) { s.dataset.mark = mk; s.dataset.tone = TONE[mk]; } else { delete s.dataset.mark; delete s.dataset.tone; s.style.removeProperty('--p'); }
      const kept = !!mk && (locked.has(mk) || finished);
      s.dataset.locked = String(kept);
      s.querySelector('.w-hl-badge')?.remove();
      if (kept) s.append(badge());
      s.setAttribute('aria-label', mk ? `${T[sid].text} (${L[mk].name}${kept && HL.keptSr ? ', ' + HL.keptSr : ''})` : T[sid].text);
    };
    // row states: '' (open or marked), correct (kept), again (wiped at the first Check: "Mark again"),
    // fixed (after the last Check: the learner's pick struck through, the right words under it; the whys go to the
    // feedback strip, which has the room: four fixed rows with a why each would run the card off the stage)
    const paintRow = (id, state = '', was = null) => {
      const c = cells[id], sid = at[id];
      rowOf(id).dataset.state = state;
      c.mark.replaceChildren(state === 'correct' ? glyph('g-check-b', { size: 13 }) : '');
      if (state === 'fixed') {
        c.v.dataset.filled = 'fixed';
        c.v.replaceChildren(
          h('s', { class: 'w-hl-was' }, h('span', { class: 'w-sr-only' }, HL.was + ' '), was ? T[was].card : ''),
          h('span', { class: 'w-hl-fixv' }, h('span', { class: 'w-sr-only' }, HL.right + ' '), T[sid].card));
        return;
      }
      if (state === 'again' && !sid) { c.v.dataset.filled = 'again'; c.v.textContent = HL.markAgain; return; }
      c.v.textContent = sid ? T[sid].card : '';
      c.v.dataset.filled = String(!!sid);
    };
    const paintPens = () => pens.forEach((p) => {
      const id = p.dataset.mk;
      p.setAttribute('aria-pressed', String(hand === id));
      p.querySelector('.w-hl-used').hidden = !at[id];
      p.disabled = finished || locked.has(id);
      p.dataset.locked = String(locked.has(id));
      p.dataset.again = String(!finished && again.has(id) && !at[id]);
    });
    const rowState = (id) => (again.has(id) && !at[id] ? 'again' : '');
    const sync = () => {
      paintPens();
      paper.dataset.hand = hand || '';
      if (!check || finished) return;
      check.disabled = Object.keys(at).length < screen.labels.length;
    };
    // (kit 0.3.24, DM M5 L3 B1: the first marker is in the hand on arrival; clicking it, as "Take a marker" says, dropped it and
    // the next click marked nothing) a click on the held marker keeps it held
    const take = (id) => { hand = id; sync(); };
    pens.forEach((p) => p.addEventListener('click', () => take(p.dataset.mk)));

    // mark sentence s with the marker in the hand (or wipe it); the stroke sweeps to the end
    function mark(s, from = 0) {
      if (finished) return;
      const sid = s.dataset.id;
      const current = Object.keys(at).find((k) => at[k] === sid);
      if (current && locked.has(current)) return;
      if (!hand || current === hand) { // wipe
        if (!current) return;
        delete at[current]; paintSentence(s); paintRow(current, rowState(current)); live.textContent = `${L[current].name}: ${screen.wiped}`;
        if (!hand) hand = current;
        sync(); return;
      }
      // (kit 0.3.19) neutral: a marker lands only on its own sentence; on another the stroke flashes red and goes
      if (neutral && L[hand].answer !== sid) {
        s.dataset.drawing = hand; s.dataset.tone = TONE[hand]; s.style.setProperty('--p', '100%'); s.dataset.flash = 'wrong';
        live.textContent = fmt(HL.notThis, { name: L[hand].name });
        zones.setFeedback({ state: 'neutral', text: fmt(HL.notThis, { name: L[hand].name }) });
        later(() => { delete s.dataset.drawing; delete s.dataset.flash; paintSentence(s); }, still ? 0 : 600);
        return;
      }
      if (current) { delete at[current]; paintRow(current, rowState(current)); }
      const prev = at[hand];
      at[hand] = sid;
      if (neutral) { locked.add(hand); zones.setFeedback({ state: 'hint', text: screen.hint }); } // (0.3.19) kept at once
      if (prev && prev !== sid) paintSentence(spanOf(prev));
      paintSentence(s);
      if (!still) { s.style.transition = 'none'; s.style.setProperty('--p', Math.round(from * 100) + '%'); void s.offsetWidth; s.style.transition = ''; }
      s.style.setProperty('--p', '100%');
      paintRow(hand, neutral ? 'correct' : '');
      live.textContent = `${L[hand].name}: ${T[sid].card}`;
      // the next unused marker comes into the hand; with none left, the hand is empty and Check is next
      hand = screen.labels.map((m) => m.id).find((id) => !at[id] && !locked.has(id)) || null;
      sync();
      if (!hand && neutral) { complete(true); return; }
      if (!hand) check?.focus();
    }

    // (kit 0.3.19) neutral: every marker used (or coming back): the card is complete, `after` shows, Next opens
    function complete(focus) {
      finished = true; hand = null;
      screen.labels.forEach((m) => { at[m.id] = m.answer; locked.add(m.id); });
      spans.forEach(paintSentence);
      spans.forEach((s) => { s.style.setProperty('--p', '100%'); s.removeAttribute('tabindex'); s.removeAttribute('role'); });
      screen.labels.forEach((m) => paintRow(m.id, 'correct'));
      if (screen.card.done) sub.textContent = screen.card.done;
      if (after) after.hidden = false;
      follower.hidden = true;
      sync();
      zones.setFeedback(screen.feedback?.correct ? { state: 'correct', text: screen.feedback.correct } : { state: 'hint', text: screen.hint });
      ctx.complete();
      ctx.unlockNext({ focus });
    }

    // dragging the marker over a sentence: the stroke follows the pointer along the sentence's lines
    let drag = null;
    const progress = (s, x, y) => {
      const rs = [...s.getClientRects()];
      const total = rs.reduce((a, r) => a + r.width, 0) || 1;
      let i = rs.findIndex((r) => y >= r.top - 4 && y <= r.bottom + 4);
      if (i < 0) i = y < rs[0].top ? 0 : rs.length - 1;
      const before = rs.slice(0, i).reduce((a, r) => a + r.width, 0);
      return Math.max(0, Math.min(1, (before + Math.max(0, Math.min(rs[i].width, x - rs[i].left))) / total));
    };
    spans.forEach((s) => {
      s.addEventListener('pointerdown', (e) => {
        if (finished || !hand) return;
        const current = Object.keys(at).find((k) => at[k] === s.dataset.id);
        if (current && (locked.has(current) || current === hand)) return;
        e.preventDefault();
        drag = { s, p: progress(s, e.clientX, e.clientY), x: e.clientX };
        s.dataset.drawing = hand; s.dataset.tone = TONE[hand]; s.style.transition = 'none'; s.style.setProperty('--p', Math.round(drag.p * 100) + '%');
      });
      s.addEventListener('click', () => { if (!drag) mark(s); });
      s.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); mark(s); } });
    });
    const onMove = (e) => {
      if (hand && e.pointerType === 'mouse' && !finished && paper.contains(document.elementFromPoint(e.clientX, e.clientY))) {
        follower.hidden = false; follower.dataset.mk = hand; follower.dataset.tone = TONE[hand];
        follower.style.left = e.clientX + 'px'; follower.style.top = e.clientY + 'px';
      } else follower.hidden = true;
      if (!drag) return;
      drag.p = Math.max(drag.p, progress(drag.s, e.clientX, e.clientY));
      drag.s.style.setProperty('--p', Math.round(drag.p * 100) + '%');
    };
    const onUp = () => {
      if (!drag) return;
      const { s, p } = drag;
      delete s.dataset.drawing;
      s.style.transition = '';
      drag = null;
      mark(s, p); // a click or a stroke: either marks the whole sentence, the stroke finishing from where it got to
    };
    // the click that follows a pointerup must not mark twice
    spans.forEach((s) => s.addEventListener('click', (e) => { if (s.dataset.justMarked) { e.stopImmediatePropagation(); delete s.dataset.justMarked; } }, { capture: true }));
    const onUpMark = (e) => { if (drag) drag.s.dataset.justMarked = '1'; onUp(e); };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUpMark);

    // ---- Check
    // the last Check (or a first with all right, or coming back): every field shows its right words; where the
    // learner's pick was wrong, the row shows it struck through above the right one, the feedback its why, and the right
    // sentence in the notes pulses once in its marker's colour (no motion on revisit or with reduced motion)
    const finish = (focus, picks = { ...at }) => {
      finished = true; hand = null;
      const wrong = screen.labels.filter((m) => picks[m.id] !== m.answer);
      if (!ctx.revisit) {
        const response = screen.labels.map((m) => `${m.id}.${picks[m.id] || ''}`).join(',');
        ctx.answer({ trackingId: screen.tracking[0].id, response, result: wrong.length ? 'wrong' : 'correct' });
      }
      screen.labels.forEach((m) => { at[m.id] = m.answer; });
      spans.forEach(paintSentence);
      spans.forEach((s) => s.style.setProperty('--p', '100%'));
      screen.labels.forEach((m) => (wrong.includes(m) ? paintRow(m.id, 'fixed', picks[m.id]) : paintRow(m.id, 'correct')));
      if (!still) wrong.forEach((m) => { const s = spanOf(m.answer); s.dataset.pulse = 'true'; later(() => delete s.dataset.pulse, 1900); });
      spans.forEach((s) => { s.removeAttribute('tabindex'); s.removeAttribute('role'); });
      follower.hidden = true;
      // nothing is left to mark: the markers step out, and the notes and the feedback (each wrong field's why) move up
      tray.hidden = true;
      // (kit 0.3.0) and the head's action line ("mark ... in the notes") with them: the whys get its room in the frame
      const act = head.querySelector('.w-head-action');
      if (act && wrong.length > 1) act.hidden = true;
      if (checkRow) checkRow.hidden = true;
      sync();
      zones.setFeedback(wrong.length ? { state: 'neutral', verdict: ui.feedback.revealedPlaces, text: wrong.map((m) => m.why).join(' ') } : { state: 'correct', text: screen.feedback.correct });
      ctx.complete();
      ctx.unlockNext({ focus });
    };
    function doCheck() {
      checks += 1;
      const wrong = screen.labels.filter((m) => at[m.id] !== m.answer);
      if (!wrong.length || checks >= 2) { finish(true); return; }
      // the right marks stay and lock, with a check badge; each wrong one flashes red (0.6 s), then is wiped and its
      // row says "Mark again" with its marker lit. Nothing says where it belongs.
      const right = screen.labels.filter((m) => !wrong.includes(m));
      right.forEach((m) => { locked.add(m.id); paintSentence(spanOf(at[m.id])); paintRow(m.id, 'correct'); });
      wrong.forEach((m) => {
        const s = spanOf(at[m.id]);
        delete at[m.id]; again.add(m.id); paintRow(m.id, 'again');
        s.dataset.flash = 'wrong'; // still painted with its mark, in red, until the wipe
        later(() => { if (s.dataset.flash) paintSentence(s); }, 600);
      });
      hand = wrong[0].id;
      const redo = fmt(HL.again, { names: names(wrong.map((m) => m.id)) });
      ctx.secondTry?.();
      zones.setFeedback({ state: 'wrong', text: right.length ? `${fmt(HL.kept, { n: right.length })} ${redo}` : redo });
      sync();
      pens.find((p) => p.dataset.mk === hand)?.focus();
    }

    const cleanup = () => { timers.forEach(clearTimeout); window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUpMark); follower.remove(); };
    if (ctx.revisit && neutral) { complete(false); return { unmount: cleanup }; }
    if (ctx.revisit) {
      // the learner's sent picks ("pain.s3,root.s1,..."), so the final state shows the same struck-through rows
      const sent = ctx.firstAnswer?.(screen.tracking[0].id)?.response || '';
      const picks = Object.fromEntries(screen.labels.map((m) => [m.id, m.answer]));
      sent.split(',').forEach((p) => { const [k, v] = p.split('.'); if (k in picks && v && T[v]) picks[k] = v; });
      finish(false, picks);
      return { unmount: cleanup };
    }
    hand = screen.labels[0].id;
    sync();
    ctx.need(neutral ? ui.footer.need.highlightNeutral || ui.footer.need.highlight : ui.footer.need.highlight);
    // the hand, on arrival: it shows the gesture (take a marker, sweep over the notes' first line); it marks nothing
    const g = ctx.ghost({ type: 'drag', steps: () => {
      const a = pens[0].getBoundingClientRect(), r = spans[0].getClientRects()[0];
      return [{ point: () => ({ x: a.left + a.width / 2, y: a.top + a.height / 2 }), hold: 500 },
        { point: () => ({ x: r.left + 6, y: r.top + r.height / 2 }), hold: 200 }, { point: () => ({ x: r.right - 6, y: r.top + r.height / 2 }), hold: 700 }];
    } });
    if (g) head.querySelector('.w-head-tools').append(g.button); // kit 0.3.0: "Show me how" in the head's right slot, as on sortDeck
    return { unmount: cleanup };
  },
};
