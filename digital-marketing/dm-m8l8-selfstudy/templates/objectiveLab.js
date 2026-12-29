// DM M8 L8's own screen type objectiveLab (B2; Noy, 28 Dec 2026: redesign the tiles). The left side is LinkedIn's own objective step,
// in its three families. A press shows, on one ad, the exact moment that this objective counts. After all of them the same list is the
// answer sheet of one scored question, one try.
// Content: families [{ name, items [n] }], tiles [{ n, icon, title, back, feedback, correct }], scene { by, promoted, text, img, button,
// site, home, formTitle, fields [], send, inside, job, apply, social [] }, empty, counts, toQuestion, question, questionLead, ask { site,
// title, fields [], send }, verdictWrong, needLabel, tracking. Look: lesson.css, l8-ob.
import { h } from '../src/util.js?v=e6908a2f';
import { icon, glyph } from '../src/icons.js?v=e6908a2f';
import { checkButton } from '../src/templates/decision.js?v=e6908a2f';
import { stage8 } from './stage8.js?v=e6908a2f';
import { spot } from './hand.js?v=e6908a2f';

export const objectiveLab = {
  mount(ctx) {
    const { screen, ui, zones } = ctx, T = screen.tiles, C = screen.scene, tid = screen.tracking[0].id, seen = new Set();
    let asking = false, over = false, pick = null;
    const btns = Object.fromEntries(T.map((t) => { const b = h('button', { class: 'l8-ob-item', type: 'button', 'aria-pressed': 'false', dataset: { n: String(t.n) } }, h('span', { 'aria-hidden': 'true' }, icon(t.icon, { size: 24 })), h('b', {}, t.title), h('i', { 'aria-hidden': 'true' })); b.addEventListener('click', () => press(t)); return [t.n, b]; }));
    const field = (label) => h('span', { class: 'l8-ob-field' }, label, h('i'));
    const page = (kind, bar, title, fields, button) => h('div', { class: 'l8-ob-page', dataset: { kind } }, h('small', {}, bar), h('b', {}, title), ...fields.map(field), button ? h('em', {}, button) : null);
    const opens = { 2: () => page('site', C.site, C.home, [], ''), 5: () => page('inside', C.inside, C.formTitle, C.fields, C.send), 6: () => page('site', C.site, C.formTitle, C.fields, C.send), 7: () => page('inside', C.inside, C.job, [], C.apply) };
    const ad = h('div', { class: 'l8-ob-ad', dataset: { show: '0' } }, h('header', {}, h('i', { 'aria-hidden': 'true' }), h('div', {}, h('b', {}, C.by), h('small', {}, C.promoted))), h('p', {}, C.text), h('div', { class: 'l8-ob-pic' }, h('img', { src: C.img, alt: '' }), h('span', { 'aria-hidden': 'true' }, icon('play', { size: 34 }))), h('div', { class: 'l8-ob-cta' }, h('em', {}, C.button)), h('footer', {}, C.social.map((x) => h('span', {}, x))));
    const pop = h('div', { class: 'l8-ob-pop' }), count = h('p', { class: 'l8-ob-count', 'aria-live': 'polite' }, h('span', {}, screen.empty));
    const scene = h('div', { class: 'l8-ob-scene' }, ad, pop);
    const check = checkButton(ui, ui.buttons.check, () => { if (pick && !over) settle(pick, true); }, screen.needLabel);
    const go = h('button', { class: 'l8-btn l8-go', type: 'button', dataset: { action: 'ask' } }, screen.toQuestion);
    go.addEventListener('click', () => { question(); btns[1].focus({ preventScroll: true }); });
    const right = h('section', { class: 'l8-ob-right' }, scene, count, zones.band);
    const s = stage8(ctx, 'objectiveLab', h('div', { class: 'l8-ob' }, h('section', { class: 'l8-ob-list', dataset: { interaction: '' } }, screen.families.map((f) => h('div', { role: 'group', 'aria-label': f.name }, h('h2', {}, f.name), f.items.map((n) => btns[n])))), right), { steps: () => [spot(btns[1], 0.4)] });
    zones.band.hidden = true;
    function press(t) {
      if (over) return;
      T.forEach((x) => btns[x.n].setAttribute('aria-pressed', String(x === t)));
      if (asking) { pick = t; check.disabled = false; return; }
      seen.add(t.n); btns[t.n].dataset.seen = 'true';
      ad.dataset.show = String(t.n); pop.replaceChildren(...(opens[t.n] ? [opens[t.n]()] : []));
      count.replaceChildren(h('b', {}, screen.counts), h('span', {}, t.back), ...(seen.size === T.length ? [go] : []));
    }
    function question() {
      asking = true; T.forEach((t) => { btns[t.n].setAttribute('aria-pressed', 'false'); delete btns[t.n].dataset.seen; btns[t.n].dataset.ask = 'true'; });
      s.title(screen.question); s.say(screen.questionLead);
      ad.hidden = true; pop.replaceChildren(page('case', screen.ask.site, screen.ask.title, screen.ask.fields, screen.ask.send)); scene.dataset.ask = 'true';
      count.hidden = true; zones.band.hidden = false; zones.setTool(check); check.disabled = true;
    }
    function settle(t, live) {
      over = true; const good = T.find((x) => x.correct);
      if (live) ctx.answer({ trackingId: tid, response: String(t.n), result: t.correct ? 'correct' : 'wrong' });
      T.forEach((x) => { const b = btns[x.n], st = x === good ? 'correct' : x === t ? 'wrong' : ''; b.disabled = true; b.dataset.state = st; b.setAttribute('aria-pressed', 'false'); b.lastChild.replaceChildren(...(st ? [glyph(st === 'correct' ? 'g-check' : 'g-cross', { size: 16 })] : [])); });
      zones.setTool(); zones.setFeedback(t.correct ? { state: 'correct', text: t.feedback } : { state: 'wrong', verdict: screen.verdictWrong, text: t.feedback });
      s.finish(live, live);
    }
    if (ctx.revisit) { question(); settle(T.find((t) => t.correct), false); }
    return { unmount() {} };
  },
  words(screen) { return [['objectives', [screen.lead, ...screen.families.map((f) => f.name), ...screen.tiles.map((t) => t.title), screen.scene.text]]]; },
};
