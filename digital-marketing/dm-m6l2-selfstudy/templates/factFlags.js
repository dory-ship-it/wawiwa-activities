// DM M6 L2's own screen type factFlags (G2; sketch G2 approved by Noy, 24 Dec 2026): a business's facts at the left, a
// list of keyword ideas at the right, as the Keyword Planner shows it. The learner puts each fact on the keyword it
// decides: drag the fact, or click it then the keyword, or keys 1 to n and Enter (src/drag.js). Two Checks (INT-02): after
// the first, right facts stay and the others go back; after the second, every fact shows its place and why.
// Model: EAI M3 L1 G2 (flags, map). One matching interaction, once, with the final places ("1.b,2.d,...").
// Content: context, instruction, lead, variant "fields", cards [{ n, text, flag (its short name on the row), column (row id), why }],
// targets [{ id, text }], hint, copy { head, left, left1, back, need }. A row may take two facts. Look: lesson.css, m6-ff.
import { h, fmt } from '../src/util.js?v=997ac832';
import { dragDrop } from '../src/drag.js?v=997ac832';
import { checkButton } from '../src/templates/decision.js?v=997ac832';

export const factFlags = {
  mount(ctx) {
    const { screen, ui, zones } = ctx;
    const F = screen.cards, K = screen.targets;
    const at = {}, fixed = new Set();
    let checks = 0, over = false;

    const rows = K.map((k) => {
      const flags = h('span', { class: 'm6-ff-flags' });
      const el = h('li', { class: 'm6-ff-row', dataset: { id: k.id } }, h('span', { class: 'm6-ff-kw' }, k.text), flags);
      return { id: k.id, el, name: k.text, flags };
    });
    const live = h('span', { class: 'w-sr-only', 'aria-live': 'polite' });
    const cards = F.map((f) => h('button', { class: 'm6-ff-fact', type: 'button', 'aria-pressed': 'false', dataset: { n: String(f.n) } }, h('i', { 'aria-hidden': 'true' }, String(f.n)), h('span', {}, f.text)));
    const dd = dragDrop({ ui, live, targets: rows, nameOf: (el) => F.find((f) => String(f.n) === el.dataset.n).text, onDrop: (el, id) => {
      const f = F.find((x) => String(x.n) === el.dataset.n);
      if (over || fixed.has(f.n) || at[f.n] === id) return 'returned';
      at[f.n] = id; paint();
      const next = cards.find((c, i) => !(F[i].n in at));
      (next || (check.disabled ? el : check)).focus({ preventScroll: true });
      return 'placed';
    } });
    cards.forEach((c) => dd.add(c));
    const check = checkButton(ui, ui.buttons.check, () => judge(), screen.copy.need);

    function paint(wrong = []) {
      rows.forEach((r) => {
        const here = F.filter((f) => at[f.n] === r.id);
        r.el.dataset.has = String(!!here.length);
        r.flags.replaceChildren(...here.map((f) => h('span', { class: 'm6-ff-flag', dataset: { state: over && wrong.includes(f) ? 'shown' : fixed.has(f.n) ? 'right' : 'placed' } }, h('i', {}, String(f.n)), f.flag)));
      });
      cards.forEach((c, i) => {
        const f = F[i];
        c.dataset.used = String(f.n in at); c.dataset.state = over && wrong.includes(f) ? 'shown' : fixed.has(f.n) ? 'right' : '';
        c.setAttribute('aria-disabled', String(over || fixed.has(f.n)));
      });
      const left = F.filter((f) => !(f.n in at)).length;
      check.disabled = over || left > 0; check.hidden = over;
      if (!over) ctx.need(left ? (left === 1 ? screen.copy.left1 : fmt(screen.copy.left, { n: left })) : '');
    }
    function judge() {
      if (over || check.disabled) return;
      checks += 1;
      const wrong = F.filter((f) => at[f.n] !== f.column);
      F.filter((f) => !wrong.includes(f)).forEach((f) => fixed.add(f.n));
      if (wrong.length && checks < 2) {
        wrong.forEach((f) => { delete at[f.n]; });
        paint();
        zones.setFeedback({ state: 'wrong', verdict: ui.feedback.tryAgain, text: screen.copy.back });
        ctx.secondTry();
        cards[F.indexOf(wrong[0])].focus({ preventScroll: true });
        return;
      }
      const response = F.map((f) => `${f.n}.${at[f.n]}`).join(',');
      ctx.answer({ trackingId: screen.tracking[0].id, response, result: wrong.length ? 'wrong' : 'correct' });
      ctx.flags.set('w', wrong.map((f) => f.n)); // a revisit shows the learner's own result
      end(wrong, true);
    }
    function end(wrong, focus) {
      over = true;
      F.forEach((f) => { at[f.n] = f.column; fixed.add(f.n); });
      paint(wrong);
      zones.setFeedback(wrong.length ? { state: 'wrong', verdict: ui.feedback.revealed, text: wrong.slice(0, 2).map((f) => f.why).join(' ') } : { state: 'correct', text: screen.feedbackCorrect });
      ctx.complete(); ctx.unlockNext({ focus });
    }

    const g = !ctx.revisit ? ctx.ghost({ type: 'drag', steps: () => {
      const a = cards[0].getBoundingClientRect(), b = rows[0].el.parentElement.getBoundingClientRect();
      return [{ point: () => ({ x: a.left + a.width * 0.8, y: a.top + a.height * 0.6 }), carry: cards[0], hold: 150 }, { point: () => ({ x: b.left + 40, y: a.top + a.height * 0.9 }), hold: 500 }];
    } }) : null;
    const body = h('div', { class: 'm6-ff', dataset: { interaction: '' } },
      h('div', { class: 'm6-ff-left' }, h('div', { class: 'm6-ff-facts' }, cards), h('div', { class: 'w-float m6-ff-fb' }, zones.band)),
      h('div', { class: 'm6-ff-list' }, h('p', { class: 'm6-ff-head' }, screen.copy.head), h('ul', {}, rows.map((r) => r.el))));
    ctx.shell({ name: 'factFlags', kind: 'stage', head: { context: screen.context || null, action: screen.lead || null, tools: [g ? g.button : null] }, body: [body], feedback: false, extra: [h('div', { class: 'w-check-dock' }, check), live] });
    zones.setHintVisible?.(false);
    zones.setFeedback({ state: 'hint', text: screen.hint });
    if (ctx.revisit) { const w = ctx.flags.get('w') || []; end(F.filter((f) => w.includes(f.n)), false); }
    else paint();
    return { unmount() { over = true; } };
  },
  words(screen, { opt = (l) => l } = {}) { return [['all', [screen.context, screen.lead, ...screen.cards.map((f) => f.text), ...opt(screen.targets.map((k) => k.text))]]]; },
};
