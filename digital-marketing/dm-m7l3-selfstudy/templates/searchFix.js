// DM M7 L3's own screen type searchFix (E2; sketch E2 approved by Noy, 27 Dec 2026; redrawn after her note of 28 Dec 2026: no
// tray, so no words are left over). Two iPhones: what the customer sees when she searches, and the bakery's own profile. For
// each part of the profile the learner chooses one of two lines, and the profile changes at once; then the same search runs
// again (slides 58 to 60). Two Checks (INT-02): right parts stay, a wrong one opens again with its reason. One matching
// interaction, sent once.
// Content: instruction, lead, search { label, query, results [{ name, handle, src, position }], hit, missing, found }, profile { label,
// handle, src, position, photos [], post { src, position } }, parts [{ id, label, now (the line on the profile today), options [{ id, text }],
// answer, why }], copy { left, left1, need, check }, feedbackCorrect, hint. Look: lesson.css, m7-sf.
import { h, fmt, reducedMotion } from '../src/util.js?v=fc21b1c8';
import { icon } from '../src/icons.js?v=fc21b1c8';
import { checkButton } from '../src/templates/decision.js?v=fc21b1c8';
import { iphone } from './iphone.js?v=fc21b1c8';
import { img } from './phoneViews.js?v=fc21b1c8';

export const searchFix = {
  mount(ctx) {
    const { screen, ui, zones } = ctx;
    const S = screen.parts, Q = screen.search, P = screen.profile, T = screen.copy;
    const at = {}, fixed = new Set(); // part id -> option id
    let checks = 0, over = false, timer = 0;
    const text = (s, id) => s.options.find((o) => o.id === id)?.text;

    /* her search */
    const query = h('span', {}, Q.query), list = h('ul', { class: 'm7-sf-res' }), note = h('p', { class: 'm7-sf-note', 'aria-live': 'polite' });
    const row = (r, hit) => h('li', { dataset: { hit: String(!!hit) } }, img(r.src, r.position), h('div', {}, h('b', {}, r.name), h('small', {}, r.handle)));
    const hers = h('section', { class: 'm7-sf-side', dataset: { side: 'hers' } }, h('h2', {}, Q.label), iphone('m7-sf-phone', [h('div', { class: 'm7-sf-app' }, h('p', { class: 'm7-pv-search' }, icon('search', { size: 17 }), query), list, note)]));
    function results(found) {
      list.replaceChildren(...(found ? [row(Q.hit, true)] : []), ...Q.results.map((r) => row(r)));
      note.textContent = found ? Q.found : Q.missing; note.dataset.found = String(found);
      if (found && !reducedMotion()) list.firstElementChild.animate([{ transform: 'translateY(60px) scale(.9)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)' });
    }
    function searchAgain(found) {
      clearTimeout(timer);
      if (reducedMotion() || ctx.revisit) { results(found); return; }
      list.replaceChildren(); note.textContent = ''; note.dataset.found = '';
      let n = 0; query.textContent = ''; query.dataset.typing = 'true';
      const step = () => { n += 1; query.textContent = Q.query.slice(0, n); if (n < Q.query.length) { timer = setTimeout(step, 38); return; } query.dataset.typing = 'false'; timer = setTimeout(() => results(found), 260); };
      timer = setTimeout(step, 200);
    }
    /* the bakery's profile: each part shows its line of the moment */
    const v = Object.fromEntries(S.map((s) => [s.id, h('span', { class: 'm7-sf-v', dataset: { part: s.id } })]));
    const ours = h('section', { class: 'm7-sf-side', dataset: { side: 'ours' } }, h('h2', {}, P.label), iphone('m7-sf-phone', [h('div', { class: 'm7-sf-app', 'aria-hidden': 'true' },
      h('p', { class: 'm7-pv-title' }, P.handle), h('div', { class: 'm7-sf-me' }, img(P.src, P.position), h('div', { class: 'm7-pv-grid' }, P.photos.map((p) => img(p)))),
      v.name, v.bio, h('div', { class: 'm7-sf-post' }, img(P.post.src, P.post.position)), v.caption)]));

    /* the parts, two lines each */
    const parts = S.map((s, k) => {
      const btns = s.options.map((o) => h('button', { class: 'm7-sf-opt', type: 'button', 'aria-pressed': 'false', dataset: { id: o.id } }, h('i', { 'aria-hidden': 'true' }), o.text));
      btns.forEach((b) => b.addEventListener('click', () => {
        if (over || fixed.has(s.id)) return;
        at[s.id] = b.dataset.id; paint();
        if (!reducedMotion()) v[s.id].animate([{ backgroundColor: 'rgba(90, 179, 170, .7)' }, { backgroundColor: 'rgba(90, 179, 170, 0)' }], { duration: 900 });
      }));
      return { s, btns, el: h('div', { class: 'm7-sf-part', role: 'group', 'aria-label': s.label, dataset: { id: s.id } }, h('b', {}, `${k + 1}. ${s.label}`), h('div', {}, btns)) };
    });
    const check = checkButton(ui, T.check, () => judge(), T.need);
    check.classList.add('m7-sf-check');

    function paint(shown = []) {
      parts.forEach(({ s, btns, el }) => {
        v[s.id].textContent = text(s, at[s.id]) || s.now; v[s.id].dataset.set = String(!!at[s.id]);
        el.dataset.state = shown.includes(s.id) ? 'shown' : fixed.has(s.id) ? 'right' : '';
        btns.forEach((b) => { b.setAttribute('aria-pressed', String(at[s.id] === b.dataset.id)); b.setAttribute('aria-disabled', String(over || fixed.has(s.id))); });
      });
      const left = S.length - Object.keys(at).length;
      check.disabled = over || left > 0;
      if (!over) ctx.need(left ? (left === 1 ? T.left1 : fmt(T.left, { n: left })) : '');
    }
    function judge() {
      if (over || check.disabled) return;
      checks += 1;
      const wrong = S.filter((s) => at[s.id] !== s.answer);
      S.filter((s) => !wrong.includes(s)).forEach((s) => fixed.add(s.id));
      if (wrong.length && checks < 2) {
        const said = wrong[0]; // the part it is about, by name
        wrong.forEach((s) => { delete at[s.id]; });
        paint(); searchAgain(false);
        ctx.triesLeft?.(); zones.setFeedback({ state: 'wrong', verdict: ui.feedback.tryAgain, text: `${said.label}: ${said.why}` });
        parts.find((p) => p.s === said).btns[0].focus({ preventScroll: true });
        return;
      }
      ctx.answer({ trackingId: screen.tracking[0].id, response: S.map((s, i) => `${i + 1}.${at[s.id]}`).join(','), result: wrong.length ? 'wrong' : 'correct' });
      ctx.flags.set('w', wrong.map((s) => s.id));
      end(wrong, true);
    }
    function end(wrong, focus) {
      over = true;
      S.forEach((s) => { at[s.id] = s.answer; fixed.add(s.id); });
      paint(wrong.map((s) => s.id));
      check.hidden = true; searchAgain(true);
      zones.setFeedback(wrong.length ? { state: 'neutral', verdict: ui.feedback.revealedPlaces, text: `${wrong[0].label}: ${wrong[0].why}` } : { state: 'correct', text: screen.feedbackCorrect });
      ctx.complete(); ctx.unlockNext({ focus });
    }

    const g = !ctx.revisit ? ctx.ghost({ type: 'choice', steps: () => [{ el: parts[0].btns[0], sweep: true }, { el: parts[0].btns[1], sweep: true }] }) : null;
    ctx.shell({ name: 'searchFix', kind: 'stage', head: { action: screen.lead || null, tools: [g ? g.button : null] },
      body: [h('div', { class: 'm7-sf', dataset: { interaction: '' } }, parts.map((p) => p.el), h('div', { class: 'm7-sf-foot' }, check, h('div', { class: 'w-float m7-sf-fb' }, zones.band)))], feedback: false, extra: [hers, ours] });
    zones.setHintVisible?.(false);
    if (ctx.revisit) end(S.filter((s) => (ctx.flags.get('w') || []).includes(s.id)), false);
    else { results(false); paint(); }
    return { unmount() { over = true; clearTimeout(timer); } };
  },
  words(screen, { opt = (l) => l } = {}) { return [['all', [screen.lead, screen.search.label, screen.search.query, screen.search.missing, screen.profile.label, ...screen.parts.map((s) => s.label), ...opt(screen.parts.flatMap((s) => s.options.map((o) => o.text)))]]]; },
};
