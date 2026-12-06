// highlight: mark the source's own words to fill a card (first built for EAI M2 L3 I1, kit 0.2.9; Noy, 2 Dec 2026:
// "not multiple choice, a real highlighter marker"). Choose it when the learner pulls fields out of a source (an
// interview, an email, a document) into an artifact: they work on the source itself, not on questions about it.
// Left: one drawn highlighter per open field over the source on lined paper. Take a marker, drag it over a sentence (or
// click it, or Enter): the stroke follows the pointer and the sentence lands in its row of the card on the right. The
// next unused marker comes into the hand. A marked sentence clicked with no marker (or with its own) is wiped. The
// model link opens a finished model card over the learner's. A placement type (DECISIONS.md, kit 0.2.3): two Checks,
// nothing judged while marking; the first wipes the wrong marks and locks the right ones, the second (or a first with
// all right) sets every field from its sentence, the moved ones dashed, with the why. One graded matching
// interaction, sent once ("pain.s3,root.s2,opp.s5,donot.s6"). Marker colours: data-tone 1 to 6 in the profile.
// Content: instruction, context { lead, rest }, notesLabel, penLabel, labels [{ id, name, answer, why }] (the markers),
// targets [{ id, text, card }] (the sentences; card: the line on the card), card { title, sub, rows: [{ marker } or
// { label, value }] }, model { link, title, sub, close, rows: [{ label, value }] }, feedback { correct, retry }, hint.
import { h, reducedMotion } from '../util.js?v=8f14112f';
import { glyph } from '../icons.js?v=8f14112f';
import { layout } from '../templates/stage.js?v=8f14112f';
import { checkButton } from '../templates/decision.js?v=8f14112f';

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
    const L = Object.fromEntries(screen.labels.map((m) => [m.id, m]));
    // each marker's colour goes by its place in the list (data-tone 1 to 6, the profile's marker tints), never by its id
    const TONE = Object.fromEntries(screen.labels.map((m, i) => [m.id, String(i + 1)]));
    const T = Object.fromEntries(screen.targets.map((t) => [t.id, t]));
    const at = {};              // marker id -> sentence id
    const locked = new Set();   // marker ids right at the first Check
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
    const cardRows = screen.card.rows.map((r) => {
      if (!r.marker) return h('li', { class: 'w-hl-row w-hl-given' }, h('span', { class: 'w-hl-k' }, r.label), h('span', { class: 'w-hl-v' }, r.value));
      const v = h('span', { class: 'w-hl-v' }), mark = h('span', { class: 'w-hl-tick', 'aria-hidden': 'true' });
      cells[r.marker] = { v, mark };
      return h('li', { class: 'w-hl-row', dataset: { mk: r.marker, tone: TONE[r.marker] } }, h('span', { class: 'w-hl-k' }, h('i', { class: 'w-hl-dot', 'aria-hidden': 'true' }), L[r.marker].name), v, mark);
    });
    const rowOf = (id) => cardRows.find((r) => r.dataset.mk === id);
    const model = h('div', { class: 'w-hl-model', role: 'region', 'aria-label': screen.model.title, hidden: true },
      h('p', { class: 'w-hl-model-h' }, h('b', {}, screen.model.title), ' ', h('span', {}, screen.model.sub),
        h('button', { class: 'w-hl-close', type: 'button', 'aria-label': screen.model.close, onclick: () => toggleModel(false) }, glyph('g-close', { size: 16 }))),
      h('ul', {}, screen.model.rows.map((r) => h('li', { class: 'w-hl-row w-hl-given' }, h('span', { class: 'w-hl-k' }, r.label), h('span', { class: 'w-hl-v' }, r.value)))));
    const modelBtn = h('button', { class: 'w-hl-modelbtn', type: 'button', 'aria-expanded': 'false', onclick: () => toggleModel(model.hidden) }, screen.model.link);
    // the model card lies over the learner's; its rows step out of view (and out of reach) while it is open
    const toggleModel = (open) => { model.hidden = !open; model.parentElement.dataset.model = open ? 'open' : ''; modelBtn.setAttribute('aria-expanded', String(open)); (open ? model.querySelector('.w-hl-close') : modelBtn).focus(); };
    model.addEventListener('keydown', (e) => { if (e.key === 'Escape') toggleModel(false); });
    const card = h('section', { class: 'w-hl-card', 'aria-label': screen.card.title },
      h('div', { class: 'w-hl-card-h' }, h('p', {}, h('b', {}, screen.card.title), ' ', h('span', {}, screen.card.sub)), modelBtn),
      h('ul', { class: 'w-hl-rows' }, cardRows), model);

    const live = h('p', { class: 'w-sr-only', 'aria-live': 'polite' });
    const head = h('div', { class: 'w-focus-head w-hl-head' }, zones.instruction,
      h('p', { class: 'w-hl-context' }, h('b', {}, screen.context.lead), ' ', screen.context.rest));
    const check = !ctx.revisit ? checkButton(ui, ui.buttons.check, () => doCheck(), ui.checkWhy.highlight) : null;
    const checkRow = check ? h('div', { class: 'w-check-dock' }, check) : null;
    layout(ctx, 'highlight', head,
      // the feedback card under the notes, where the marking happens (it has the room there)
      h('div', { class: 'w-hl' }, h('div', { class: 'w-hl-left' }, tray, paper, h('div', { class: 'w-hl-act' }, zones.band)), h('div', { class: 'w-hl-right' }, card)),
      checkRow, live);
    document.body.append(follower);
    zones.setHintVisible(false);
    zones.setFeedback({ state: 'hint', text: screen.hint });

    // ---- state painters
    const spanOf = (sid) => spans.find((s) => s.dataset.id === sid);
    const paintSentence = (s) => {
      const mk = Object.keys(at).find((k) => at[k] === s.dataset.id);
      if (mk) { s.dataset.mark = mk; s.dataset.tone = TONE[mk]; } else { delete s.dataset.mark; delete s.dataset.tone; s.style.removeProperty('--p'); }
      s.setAttribute('aria-label', mk ? `${s.textContent} (${L[mk].name})` : s.textContent);
    };
    const paintRow = (id, state = '') => {
      const c = cells[id], sid = at[id];
      c.v.textContent = sid ? T[sid].card : '';
      c.v.dataset.filled = String(!!sid);
      rowOf(id).dataset.state = state;
      c.mark.replaceChildren(state === 'correct' || state === 'moved' ? glyph('g-check-b', { size: 13 }) : '');
    };
    const paintPens = () => pens.forEach((p) => {
      const id = p.dataset.mk;
      p.setAttribute('aria-pressed', String(hand === id));
      p.querySelector('.w-hl-used').hidden = !at[id];
      p.disabled = finished || locked.has(id);
    });
    const sync = () => {
      paintPens();
      paper.dataset.hand = hand || '';
      if (!check || finished) return;
      check.disabled = Object.keys(at).length < screen.labels.length;
    };
    const take = (id) => { hand = hand === id ? null : id; sync(); };
    pens.forEach((p) => p.addEventListener('click', () => take(p.dataset.mk)));

    // mark sentence s with the marker in the hand (or wipe it); the stroke sweeps to the end
    function mark(s, from = 0) {
      if (finished) return;
      const sid = s.dataset.id;
      const current = Object.keys(at).find((k) => at[k] === sid);
      if (current && locked.has(current)) return;
      if (!hand || current === hand) { // wipe
        if (!current) return;
        delete at[current]; paintSentence(s); paintRow(current); live.textContent = `${L[current].name}: ${screen.wiped}`;
        if (!hand) hand = current;
        sync(); return;
      }
      if (current) { delete at[current]; paintRow(current); }
      const prev = at[hand];
      at[hand] = sid;
      if (prev && prev !== sid) paintSentence(spanOf(prev));
      paintSentence(s);
      if (!still) { s.style.transition = 'none'; s.style.setProperty('--p', Math.round(from * 100) + '%'); void s.offsetWidth; s.style.transition = ''; }
      s.style.setProperty('--p', '100%');
      paintRow(hand);
      live.textContent = `${L[hand].name}: ${T[sid].card}`;
      // the next unused marker comes into the hand; with none left, the hand is empty and Check is next
      hand = screen.labels.map((m) => m.id).find((id) => !at[id] && !locked.has(id)) || null;
      sync();
      if (!hand) check?.focus();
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
    const finish = (focus) => {
      finished = true; hand = null;
      const response = screen.labels.map((m) => `${m.id}.${at[m.id] || ''}`).join(',');
      const wrong = screen.labels.filter((m) => at[m.id] !== m.answer);
      if (!ctx.revisit) ctx.answer({ trackingId: screen.tracking[0].id, response, result: wrong.length ? 'wrong' : 'correct' });
      screen.labels.forEach((m) => { at[m.id] = m.answer; });
      spans.forEach(paintSentence);
      spans.forEach((s) => s.style.setProperty('--p', '100%'));
      screen.labels.forEach((m) => paintRow(m.id, wrong.includes(m) ? 'moved' : 'correct'));
      spans.forEach((s) => { s.removeAttribute('tabindex'); s.removeAttribute('role'); });
      follower.hidden = true;
      if (checkRow) checkRow.hidden = true;
      sync();
      zones.setFeedback(wrong.length ? { state: 'neutral', verdict: ui.feedback.revealedPlaces, text: wrong[0].why } : { state: 'correct', text: screen.feedback.correct });
      ctx.complete();
      ctx.unlockNext({ focus });
    };
    function doCheck() {
      checks += 1;
      const wrong = screen.labels.filter((m) => at[m.id] !== m.answer);
      if (!wrong.length || checks >= 2) { finish(true); return; }
      // the right marks stay and lock; the wrong ones are wiped, nothing says where they belong
      screen.labels.forEach((m) => { if (!wrong.includes(m)) { locked.add(m.id); paintRow(m.id, 'correct'); } });
      wrong.forEach((m) => { const sid = at[m.id]; delete at[m.id]; paintSentence(spanOf(sid)); paintRow(m.id); });
      hand = wrong[0].id;
      zones.setFeedback({ state: 'wrong', text: screen.feedback.retry });
      sync();
      pens.find((p) => p.dataset.mk === hand)?.focus();
    }

    const cleanup = () => { window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUpMark); follower.remove(); };
    if (ctx.revisit) { finish(false); return { unmount: cleanup }; }
    hand = screen.labels[0].id;
    sync();
    ctx.need(ui.footer.need.highlight);
    // the hand, on arrival: it shows the gesture (take a marker, sweep over the notes' first line); it marks nothing
    const g = ctx.ghost({ type: 'drag', steps: () => {
      const a = pens[0].getBoundingClientRect(), r = spans[0].getClientRects()[0];
      return [{ point: () => ({ x: a.left + a.width / 2, y: a.top + a.height / 2 }), hold: 500 },
        { point: () => ({ x: r.left + 6, y: r.top + r.height / 2 }), hold: 200 }, { point: () => ({ x: r.right - 6, y: r.top + r.height / 2 }), hold: 700 }];
    } });
    if (g) tray.append(h('span', { class: 'w-hl-tools' }, g.button)); // "Show me how" at the end of the marker row
    return { unmount: cleanup };
  },
};
