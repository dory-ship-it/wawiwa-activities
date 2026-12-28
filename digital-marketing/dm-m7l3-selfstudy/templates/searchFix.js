// DM M7 L3's own screen type searchFix (E2; sketch E2 approved by Noy, 27 Dec 2026): a customer's search on a phone does not
// show the bakery; the learner puts words into three parts of its profile and searches again (slides 58 to 60). Drag, or
// click the words then the part, or keys 1 to 3 and Enter (src/drag.js). Two Checks (INT-02): right parts stay, the others
// go back with their reason; then the search runs again and the bakery is in the list. One matching interaction, once.
// Content: context, instruction, lead, search { query, results [{ name, handle, tone }], hit, missing, found }, slots [{ id, label,
// accept [chip ids] , answer (chip id shown at the end), why }], chips [{ id, n, text, why }], copy { slots, chips, left, left1, need,
// check, empty }, feedbackCorrect, hint. Model: DM M6 L2 factFlags. Look: lesson.css, m7-sf.
import { h, fmt, reducedMotion } from '../src/util.js?v=70cdebb1';
import { icon } from '../src/icons.js?v=70cdebb1';
import { dragDrop } from '../src/drag.js?v=70cdebb1';
import { checkButton } from '../src/templates/decision.js?v=70cdebb1';

export const searchFix = {
  mount(ctx) {
    const { screen, ui, zones } = ctx;
    const S = screen.slots, C = screen.chips, Q = screen.search, T = screen.copy;
    const at = {}, fixed = new Set(); // slot id -> chip id
    let checks = 0, over = false, timer = 0;
    const chip = (id) => C.find((c) => c.id === id);

    const query = h('span', {}, Q.query);
    const list = h('ul', { class: 'm7-sf-res' });
    const note = h('p', { class: 'm7-sf-note', 'aria-live': 'polite' });
    const phone = h('div', { class: 'm7-phone m7-sf-phone' }, h('p', { class: 'm7-sf-box' }, icon('search', { size: 20 }), query), list, note);
    const row = (r, hit) => h('li', { dataset: { hit: String(!!hit), tone: r.tone } }, h('i', { 'aria-hidden': 'true' }, r.name[0]), h('div', {}, h('b', {}, r.name), h('small', {}, r.handle)));
    function results(found) {
      list.replaceChildren(...(found ? [row(Q.hit, true)] : []), ...Q.results.map((r) => row(r)));
      note.textContent = found ? Q.found : Q.missing; note.dataset.found = String(found);
    }
    function searchAgain(found) {
      if (reducedMotion() || ctx.revisit) { results(found); return; }
      list.replaceChildren(); note.textContent = ''; note.dataset.found = '';
      let n = 0; query.textContent = ''; query.dataset.typing = 'true';
      const step = () => { n += 1; query.textContent = Q.query.slice(0, n); if (n < Q.query.length) { timer = setTimeout(step, 38); return; } query.dataset.typing = 'false'; timer = setTimeout(() => results(found), 260); };
      timer = setTimeout(step, 200);
    }

    const slots = S.map((s) => { const v = h('span', { class: 'm7-sf-v' }); return { id: s.id, name: s.label, v, el: h('div', { class: 'm7-sf-slot', dataset: { id: s.id } }, h('small', {}, s.label), v) }; });
    const live = h('span', { class: 'w-sr-only', 'aria-live': 'polite' });
    const cards = C.map((c) => h('button', { class: 'm7-sf-chip', type: 'button', 'aria-pressed': 'false', dataset: { id: c.id } }, c.text));
    const dd = dragDrop({ ui, live, targets: slots, nameOf: (el) => chip(el.dataset.id).text, onDrop: (el, id) => {
      const c = el.dataset.id;
      if (over || fixed.has(id) || [...fixed].some((s) => at[s] === c)) return 'returned';
      Object.keys(at).forEach((s) => { if (at[s] === c) delete at[s]; });
      at[id] = c; paint();
      (check.disabled ? cards.find((x) => !Object.values(at).includes(x.dataset.id)) : check)?.focus({ preventScroll: true });
      return 'placed';
    } });
    cards.forEach((c) => dd.add(c));
    const check = checkButton(ui, T.check, () => judge(), T.need);
    check.classList.add('m7-sf-check');

    function paint(shown = []) {
      slots.forEach((s) => {
        const c = at[s.id];
        s.v.textContent = c ? chip(c).text : T.empty;
        s.el.dataset.full = String(!!c); s.el.dataset.state = shown.includes(s.id) ? 'shown' : fixed.has(s.id) ? 'right' : '';
      });
      cards.forEach((el) => { const used = Object.values(at).includes(el.dataset.id); el.dataset.used = String(used); el.setAttribute('aria-disabled', String(over || used && [...fixed].some((s) => at[s] === el.dataset.id))); });
      const left = S.length - Object.keys(at).length;
      check.disabled = over || left > 0;
      if (!over) ctx.need(left ? (left === 1 ? T.left1 : fmt(T.left, { n: left })) : '');
    }
    function judge() {
      if (over || check.disabled) return;
      checks += 1;
      const wrong = S.filter((s) => !s.accept.includes(at[s.id]));
      S.filter((s) => !wrong.includes(s)).forEach((s) => fixed.add(s.id));
      if (wrong.length && checks < 2) {
        const first = chip(at[wrong[0].id]), why = `“${first.text}”: ${first.why}`; // the line it is about, by name
        wrong.forEach((s) => { delete at[s.id]; });
        paint();
        ctx.triesLeft?.(); zones.setFeedback({ state: 'wrong', verdict: ui.feedback.tryAgain, text: why });
        cards.find((c) => c.dataset.used !== 'true').focus({ preventScroll: true });
        return;
      }
      ctx.answer({ trackingId: screen.tracking[0].id, response: S.map((s, i) => `${i + 1}.${at[s.id]}`).join(','), result: wrong.length ? 'wrong' : 'correct' });
      ctx.flags.set('w', wrong.map((s) => s.id));
      ctx.flags.set('at', S.map((s) => at[s.id]));
      end(wrong, true);
    }
    function end(wrong, focus) {
      over = true;
      // a wrong part shows the first of its right words that no other part holds
      wrong.forEach((s) => { delete at[s.id]; });
      wrong.forEach((s) => { at[s.id] = [s.answer, ...s.accept].find((c) => !Object.values(at).includes(c)); });
      S.forEach((s) => fixed.add(s.id));
      paint(wrong.map((s) => s.id));
      check.hidden = true; searchAgain(true);
      zones.setFeedback(wrong.length ? { state: 'neutral', verdict: ui.feedback.revealedPlaces, text: wrong[0].why } : { state: 'correct', text: screen.feedbackCorrect });
      ctx.complete(); ctx.unlockNext({ focus });
    }

    const g = !ctx.revisit ? ctx.ghost({ type: 'drag', steps: () => {
      const a = cards[0].getBoundingClientRect(), b = slots[0].el.parentElement.getBoundingClientRect();
      return [{ point: () => ({ x: a.left + a.width * 0.6, y: a.top + a.height * 0.6 }), carry: cards[0], hold: 150 }, { point: () => ({ x: b.right - 40, y: a.top + a.height * 0.9 }), hold: 500 }];
    } }) : null;
    ctx.shell({ name: 'searchFix', kind: 'stage', head: { context: screen.context || null, action: screen.lead || null, tools: [g ? g.button : null] },
      body: [h('div', { class: 'm7-sf', dataset: { interaction: '' } }, phone,
        h('div', { class: 'm7-sf-col' }, h('h2', {}, T.slots), slots.map((s) => s.el)),
        h('div', { class: 'm7-sf-col m7-sf-tray' }, h('h2', {}, T.chips), h('div', { class: 'm7-sf-chips' }, cards)),
        h('div', { class: 'm7-sf-foot' }, check, h('div', { class: 'w-float m7-sf-fb' }, zones.band)))], feedback: false, extra: [live] });
    zones.setHintVisible?.(false);
    if (ctx.revisit) { const w = ctx.flags.get('w') || [], a = ctx.flags.get('at') || []; S.forEach((s, i) => { at[s.id] = a[i] || s.answer; }); end(S.filter((s) => w.includes(s.id)), false); }
    else { results(false); paint(); }
    return { unmount() { over = true; clearTimeout(timer); } };
  },
  words(screen, { opt = (l) => l } = {}) { return [['all', [screen.context, screen.lead, screen.search.query, screen.search.missing, ...screen.slots.map((s) => s.label), ...opt(screen.chips.map((c) => c.text))]]]; },
};
