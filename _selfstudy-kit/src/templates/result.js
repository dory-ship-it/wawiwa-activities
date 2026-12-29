// Result template (NL4, S21R), a Focus panel (styled by analogy): the lesson's score, from the scored questions along
// the lesson (engine score(); Noy, 23 Nov 2026). Kit 0.2.0 (K6, DECISIONS.md "Score at the end", Option 1): it works
// with or without a final check (screen.from is optional).
//   left    the score ring (the visual anchor): a turquoise arc for the score out of 100, the number
//           in the middle, the pass mark as a tick on the ring
//   right   the score line as the heading ("You got 20 of 24 right"), the pass-mark line under it (passNote, with
//           {pass}), the Passed / Not passed chip and its line (chip words from the content), then the chapters
//           with missed scored questions: ONE ROW PER CHAPTER ("Chapter 3 · HR demo: 2 missed") with a "Review
//           Chapter 3" link that opens the first question missed there (kit 0.3.36; before, the chapter's opener) with "Back to the check" in the footer. No
//           per-question stems (screen.missed is no longer read here). No retake: no button, no icon.
// Passed = the score at or over the pass mark (or passed for good already: state.k.p, sticky).
// Next is open either way (a presentation screen). Nothing is tracked here.
// ("Retake now" only when the content still sets completion.retake: the EAI pilot's older rule.)
import { h, fmt, chapterNo } from '../util.js?v=c6cd176a';
import { glyph, icon } from '../icons.js?v=c6cd176a';
import { layout, sheet } from './stage.js?v=c6cd176a';

const R = 64, C = 2 * Math.PI * R; // the ring, in its 160 x 160 box

export const result = {
  mount(ctx) {
    const { screen, ui, zones, content } = ctx;
    const t = ui.result || {};
    const pass = content.lesson.completion.passMark;
    const sc = ctx.score();
    const p = sc.raw ?? 0;
    const passed = !!ctx.checkState().p || (sc.raw !== null && sc.raw >= pass);
    const vars = { x: sc.x, n: sc.n, p, pass };
    zones.instruction.textContent = fmt(screen.instruction, vars);

    const svg = (tag, attrs) => { const el = document.createElementNS('http://www.w3.org/2000/svg', tag); Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v)); return el; };
    const ring = svg('svg', { viewBox: '0 0 160 160', class: 'w-ring-svg', 'aria-hidden': 'true' });
    const tick = (pass / 100) * 2 * Math.PI - Math.PI / 2;
    ring.append(
      svg('circle', { cx: 80, cy: 80, r: R, class: 'w-ring-track' }),
      svg('circle', { cx: 80, cy: 80, r: R, class: 'w-ring-arc', 'stroke-dasharray': `${(C * p) / 100} ${C}`, transform: 'rotate(-90 80 80)' }),
      svg('line', { x1: 80 + (R - 13) * Math.cos(tick), y1: 80 + (R - 13) * Math.sin(tick), x2: 80 + (R + 13) * Math.cos(tick), y2: 80 + (R + 13) * Math.sin(tick), class: 'w-ring-tick' }));
    const figure = h('figure', { class: 'w-ring', role: 'img', 'aria-label': fmt(screen.ringAlt, vars), dataset: { passed: String(passed) } },
      ring, h('span', { class: 'w-ring-num', 'aria-hidden': 'true' }, String(p)));

    // the chip's words are the content's (screen.passed.chip, screen.notPassed.chip: "Passed", "Not passed"); the
    // kit's defaults only when the content has none. A check mark when passed; no icon otherwise (no retake icon)
    const verdict = (passed ? screen.passed : screen.notPassed) || {};
    const chip = h('p', { class: 'w-result-chip', dataset: { passed: String(passed) } },
      passed ? icon('check-circle', { size: 19.2 }) : null, h('span', {}, verdict.chip || (passed ? t.passed : t.notPassed)));
    // kit 0.3.40 (Noy, 29 Dec 2026: "yes, a final score"): under "Not passed" one line says so, unless the content already does
    const said = verdict.text ? fmt(verdict.text, vars) : '';
    const line = passed || ctx.canRetake() || /\bfinal\b/i.test(said) ? said : [t.finalScore || 'This score is final.', said].filter(Boolean).join(' ');
    const parts = [h('div', { class: 'w-result-verdict' }, chip, line ? h('p', { class: 'w-result-line' }, line) : null)];

    // one row per chapter with missed scored questions, in lesson order (a question not answered counts as missed)
    const byChapter = [];
    for (const d of ctx.scoredDetail()) {
      if (d.result === 'correct') continue;
      let row = byChapter.find((r) => r.chapter === d.chapter);
      if (!row) byChapter.push(row = { chapter: d.chapter, n: 0, at: null });
      row.n += 1;
      // kit 0.3.36 (EAI M4 L4, 27 Dec 2026): the first question missed in the chapter, a wrong answer before an unanswered one;
      // never the final check itself (its chapter opens at its first screen)
      if (content.screens.find((s) => s.id === d.screen)?.template !== 'check' && (!row.at || (d.result && !row.at.result))) row.at = d;
    }
    // kit 0.3.1 (pilot G25): the rows fit, never a scroll inside: one column up to four, two columns up to eight; past eight,
    // seven rows and "and N more" (ui.result.andMore)
    const MAX = 8;
    const shown = byChapter.length > MAX ? byChapter.slice(0, MAX - 1) : byChapter;
    const rest = byChapter.length - shown.length;
    if (byChapter.length) {
      parts.push(h('ul', { class: 'w-missed', dataset: { rows: String(byChapter.length) } }, shown.map((r) => {
        const ch = content.chapters.find((c) => c.id === r.chapter);
        const no = chapterNo(content, r.chapter);
        // the chapter's first screen in the lesson, its opener (data-screen); the link opens the question they missed
        // (data-to), which shows their own answer since kit 0.3.33
        const opener = (ch?.screens || []).find((sid) => content.lesson.slice.includes(sid));
        const to = r.at?.screen || opener;
        return h('li', { class: 'w-missed-item', dataset: { chapter: r.chapter } },
          h('p', { class: 'w-missed-text w-missed-row' }, h('span', { class: 'w-missed-chapter' }, fmt(t.chapterRow, { c: no, title: ch?.title || '' })),
            h('span', { class: 'w-missed-count' }, h('span', { class: 'w-sr-only' }, ': '), fmt(t.missed, { n: r.n }))),
          to ? h('button', { class: 'w-link w-review-link', type: 'button', dataset: { action: 'review', screen: opener || to, to }, onclick: () => ctx.reviewGo(to) },
            h('span', {}, fmt(screen.reviewLabel || t.review, { n: no })), glyph('g-arrow', { size: 19.2 })) : null);
      }), rest ? h('li', { class: 'w-missed-item w-missed-more' }, h('p', { class: 'w-missed-text' }, fmt(t.andMore || 'and {n} more', { n: rest }))) : null));
    }
    // one attempt only (Noy, 23 Nov 2026): "Retake now" only where the content still allows a retake
    if (!passed && ctx.canRetake()) parts.push(h('div', { class: 'w-actionbar w-result-actions' },
      h('button', { class: 'w-btn w-btn-primary', type: 'button', dataset: { action: 'retake' }, onclick: () => ctx.retake() }, h('span', {}, ui.buttons.retake))));

    layout(ctx, 'focus', sheet('focus w-sheet-wide w-result',
      h('div', { class: 'w-result-grid', dataset: { interaction: '' } }, figure, h('div', { class: 'w-result-body' }, zones.instruction,
        // (Noy, 20 Nov 2026: the pass mark was as loud as the score) the pass mark is a small line under the heading
        screen.passNote ? h('p', { class: 'd-pass-note' }, fmt(screen.passNote, vars)) : null, parts)),
      zones.band));
    zones.setFeedback({ state: 'idle' });
    return { unmount() {} };
  },
};
