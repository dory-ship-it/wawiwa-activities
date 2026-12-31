// DM M5 L3's own screen type quizFigure (D2; sketch1 frames "D2", approved by Noy, 21 Dec 2026; card D2 in CRACKS.md):
// four scored questions in a row on one card of numbers (slide 39: budget, cost per click, conversion rate), and beside
// the panel a people figure that draws each answer once it is given. The panel (left) and the figure (right) share one
// height, top and bottom aligned (LAY-46). The answers are the kit's decision cards (radio disc, select, then Check; one
// try, INT-01: a wrong pick shows "Not quite. Here is the right answer.", the right card marked and the pick's own line);
// the feedback card hangs under the answers with "Next question" as its action (the kit's quiz). One graded choice per
// question (ctx.answer, situations[].trackingId, response = the letter in on-screen order). Saved answers resume
// (ctx.flags 'a': { question id: option index }); a revisit shows every answer, walked with "Next question".
// The figure is the kit's figureCard (src/templates/decision.js, kind 'people'), one state per answer (figures[k]: the
// figure after k answers; the fourth question keeps the third's). Drawn here, as figureCard has no way to: a part of one
// person (figures[].part, Q2's 0.3), the answer's people spread through the crowd instead of the first ones (spread), and
// a cost line under the title (cost, costNote). New people grow in and the answer lights in lesson.css (m5-qf), none
// with prefers-reduced-motion.
// The head: the context tag, the h1, and in its right slot the question count with four pips. The reminder line sits on the
// figure's foot.
// Content: context, instruction, reminder, situations[].card [{ label, value }] (DM M6 L2: a card of numbers per question),
// labels { progress ("Question {i} of {n}") }, situations [{ id, trackingId, text, options [{ id, label, correct,
// feedback }] }] (variant "pair": the check reads each question's key from situations), figures [{ kicker, title, mark,
// caption, alt, rows [{ label, value, lit }] (DM M6 L2), total, lit, keep, cols, part, spread, cost, costNote }], needLabel, hint. Look: lesson.css, m5-qf.
import { h, fmt, reducedMotion } from '../src/util.js?v=3e5b393c';
import { letter } from '../src/tracking/index.js?v=3e5b393c';
import { arrowNav, paintAnswer } from '../src/templates/stage.js?v=3e5b393c';
import { figureCard, checkButton } from '../src/templates/decision.js?v=3e5b393c';

const SVGNS = 'http://www.w3.org/2000/svg';
const svgEl = (name, attrs = {}) => { const e = document.createElementNS(SVGNS, name); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v)); return e; };
let clipN = 0;

export const quizFigure = {
  mount(ctx) {
    const { screen, ui, zones } = ctx;
    const Q = screen.situations, F = screen.figures, L = screen.labels || {};
    const saved = { ...(ctx.flags.get('a') || {}) };
    const rightOf = (q) => q.options.findIndex((o) => o.correct);
    if (ctx.revisit) Q.forEach((q) => { if (saved[q.id] === undefined) saved[q.id] = rightOf(q); });
    const answered = (q) => saved[q.id] !== undefined;
    const allDone = () => Q.every(answered);

    // the panel: the card of numbers, the question, the answers, the feedback card under them
    const card = h('div', { class: 'm5-qf-card' });
    const facts = (q) => card.replaceChildren(...(q.card || []).map((c) => h('p', { class: 'm5-qf-fact' }, h('b', {}, c.label), h('span', {}, c.value))));
    // the question count and its four pips sit in the head's right slot (the panel keeps its height for the answers)
    const progText = h('span', {});
    const pips = h('span', { class: 'm5-qf-pips', 'aria-hidden': 'true' }, Q.map(() => h('i')));
    const prog = h('p', { class: 'm5-qf-prog' }, progText, pips);
    const qText = h('h2', { class: 'm5-qf-q', id: 'm5-qf-q', tabindex: '-1' });
    const slot = h('div', { class: 'm5-qf-slot' });
    const panel = h('section', { class: 'm5-qf-panel', dataset: { interaction: '' } }, card, qText, slot,
      h('div', { class: 'w-float m5-qf-fb' }, zones.band));
    // the reminder sits on the figure's foot, a sibling of the figure (the figure is one picture, role img, for screen readers)
    const remind = screen.reminder ? h('p', { class: 'm5-qf-remind' }, screen.reminder) : null;
    const figCol = h('div', { class: 'm5-qf-figcol', dataset: { remind: String(!!remind) } });

    let figIdx = -1, figTotal = 0;
    function drawFigure(idx, animate) {
      if (idx === figIdx) return;
      const st = F[idx], before = figTotal;
      figIdx = idx; figTotal = st.total || 0;
      if (st.rows) { drawRows(st, animate); return; }
      const fc = figureCard({ kind: st.total ? 'people' : 'image', total: st.total, lit: st.lit, keep: st.keep, cols: st.cols,
        src: st.src, position: st.position, kicker: st.kicker, title: st.title, caption: st.caption, alt: st.alt, after: { title: st.title, mark: st.mark } });
      const el = fc.el;
      el.classList.add('m5-qf-fig');
      const art = el.querySelector('.w-dfig-people');
      const people = art ? [...art.querySelectorAll('.w-dfig-p')] : [];
      // the answer's people spread through the crowd (figureCard lights the first ones)
      if (st.spread && st.keep) {
        people.slice(0, st.keep).forEach((g) => { g.dataset.kind = st.lit ? 'lit' : 'rest'; });
        for (let k = 0; k < st.keep; k++) people[Math.min(people.length - 1, Math.floor(((k + 0.5) * people.length) / st.keep))].dataset.kind = 'keep';
      }
      // a part of one person (0.3 of a conversion): the person again, clipped to that part, in the answer's colour
      if (st.part && people.length) {
        const c = people[0].querySelector('circle');
        const cx = +c.getAttribute('cx'), cy = +c.getAttribute('cy');
        const id = `m5-qf-part-${++clipN}`;
        const clip = svgEl('clipPath', { id });
        clip.append(svgEl('rect', { x: cx - 8, y: cy - 6, width: (16 * st.part).toFixed(2), height: 31 }));
        const part = svgEl('g', { class: 'w-dfig-p m5-qf-part', 'data-kind': 'keep', 'clip-path': `url(#${id})` });
        part.append(...[...people[0].children].map((n) => n.cloneNode(true)));
        art.prepend(svgEl('defs'));
        art.firstChild.append(clip);
        art.append(part);
      }
      // the cost line under the title
      if (st.cost) el.querySelector('.w-dfig-title')?.after(h('p', { class: 'm5-qf-cost' }, h('b', {}, st.cost), st.costNote || ''));
      // new people grow in, row by row (lesson.css; none with reduced motion)
      // (--d is figureCard's delay for the lit people dimming and the answer lighting: here after the people have grown)
      const grow = people.length > before;
      people.forEach((g, i) => {
        const t = Math.round((i / people.length) * 700);
        if (i >= before) { g.dataset.new = 'true'; g.style.setProperty('--m5d', t + 'ms'); }
        g.style.setProperty('--d', (grow ? t + 350 : Math.round(t / 3)) + 'ms');
      });
      figCol.replaceChildren(...[el, remind].filter(Boolean));
      if (animate) { el.dataset.anim = 'on'; void el.offsetWidth; }
      fc.reveal(animate);
    }

    // DM M6 L2 (F3): the figure as rows that add up (a name, a value, the row that answers lit), on the same card
    function drawRows(st, animate) {
      const el = h('figure', { class: 'w-dfig m5-qf-fig m6-qf-rows', role: 'img', 'aria-label': st.alt }, h('p', { class: 'm6-qf-kick' }, st.kicker), h('p', { class: 'm6-qf-title' }, st.title),
        h('ul', {}, st.rows.map((r) => h('li', { dataset: { lit: String(!!r.lit) } }, h('span', {}, r.label), h('b', {}, r.value)))), st.caption ? h('p', { class: 'm6-qf-cap' }, st.caption) : null);
      if (animate) el.dataset.anim = 'on';
      figCol.replaceChildren(...[el, remind].filter(Boolean));
    }

    function show(k, focus) {
      const q = Q[k];
      progText.textContent = fmt(L.progress, { i: k + 1, n: Q.length });
      [...pips.children].forEach((p, j) => { p.dataset.state = j < k ? 'done' : j === k ? 'now' : 'next'; });
      qText.textContent = q.text;
      facts(q); card.hidden = !(q.card || []).length;
      zones.setFeedback({ state: 'hint', text: screen.hint });
      zones.setTool();
      const btns = q.options.map((o, i) => h('button', { class: 'w-opt w-ans', type: 'button', dataset: { id: o.id, letter: letter(i) } },
        h('span', { class: 'w-opt-mark w-ans-mark' }), h('span', { class: 'w-opt-label' }, o.label)));
      const group = h('div', { class: 'w-options w-ans-list w-ans-cols-1', role: 'group', 'aria-labelledby': 'm5-qf-q' }, btns);
      arrowNav(group);
      slot.replaceChildren(group);
      panel.dataset.q = String(k);

      function settle(i, live) {
        const r = rightOf(q);
        btns.forEach((b, j) => { b.removeAttribute('aria-pressed'); paintAnswer(b, j === r ? 'correct' : j === i ? 'wrong' : '', ui); b.setAttribute('aria-disabled', 'true'); });
        zones.setTool();
        const actions = k < Q.length - 1 ? [{ id: 'nextQuestion', label: ui.buttons.nextQuestion, onClick: () => show(k + 1, true) }] : [];
        const go = zones.setFeedback(i === r ? { state: 'correct', text: q.options[i].feedback, actions }
          : { state: 'wrong', verdict: ui.feedback.revealed, text: q.options[i].feedback, actions });
        drawFigure(Math.min(k + 1, F.length - 1), live && !reducedMotion());
        if (!live) return;
        if (allDone()) { ctx.complete(); ctx.unlockNext({ focus: true }); } else { ctx.need(screen.needLabel || ui.footer.need?.default); go?.focus(); }
      }

      if (answered(q)) settle(saved[q.id], false);
      else {
        drawFigure(Math.min(k, F.length - 1), false);
        // select, then Check (the kit's decision flow: a slip of the mouse does not spend the one try)
        let pick = -1;
        const check = checkButton(ui, ui.buttons.check, () => {
          if (pick < 0 || answered(q)) return;
          const right = q.options[pick].correct;
          ctx.answer({ trackingId: q.trackingId, response: letter(pick), result: right ? 'correct' : 'wrong' });
          saved[q.id] = pick; ctx.flags.set('a', saved);
          settle(pick, true);
        }, ui.checkWhy?.one || fmt(ui.checkWhy?.pick || '', { n: 1 }));
        btns.forEach((b, i) => b.addEventListener('click', () => {
          if (b.getAttribute('aria-disabled') === 'true') return;
          pick = i;
          btns.forEach((x, j) => { x.setAttribute('aria-pressed', String(j === i)); paintAnswer(x, '', ui); });
          check.disabled = false;
        }));
        zones.setTool(check);
      }
      if (focus) qText.focus({ preventScroll: true });
    }

    ctx.shell({ name: 'quizFigure', kind: 'stage', head: { context: screen.context || null, tools: [prog] },
      body: [h('div', { class: 'm5-qf' }, panel, figCol)], feedback: false });
    zones.setHintVisible?.(false);
    const done = allDone();
    show(done ? 0 : Q.findIndex((q) => !answered(q)), false);
    if (done) { ctx.complete(); ctx.unlockNext({ focus: false }); } else ctx.need(screen.needLabel || ui.footer.need?.default);
    return { unmount() {} };
  },
  // one question shows at a time; its answer options are left out of a practice screen's count (opt), and so is the
  // figure's text (as the kit's decision figure)
  words(screen, { opt = (l) => l } = {}) {
    return screen.situations.map((q, k) => [`${screen.id} ${q.id}`, [screen.context, screen.reminder, ...(q.card || []).flatMap((c) => [c.label, c.value]),
      (screen.labels?.progress || '').replace('{i}', String(k + 1)).replace('{n}', String(screen.situations.length)), q.text,
      ...opt(q.options.map((o) => o.label))]]);
  },
};
