// DM M8 L8's own screen type objectiveLab (B2; Noy, 29 Dec 2026: not clear at all, so it starts from what the learner wants). One list of
// plain wishes ("Visit my site"). A press shows what LinkedIn calls it, and on one ad the moment that counts as a result. After all of
// them the same list, now with LinkedIn's names, is the answer sheet of one scored question, one try.
// Content: families [{ name, items [n] }], tiles [{ n, icon, title, wish, back, feedback, correct }], scene { by, promoted, text, img,
// button, site, home, formTitle, fields [], send, inside, job, apply, social [] }, wishTitle, namesTitle, nameLabel, result, empty,
// counts, toQuestion, question, questionLead, ask { site, title, fields [], send }, verdictWrong, needLabel, tracking. Look: l8-ob.
import { h } from '../src/util.js?v=86810be0';
import { icon, glyph } from '../src/icons.js?v=86810be0';
import { checkButton } from '../src/templates/decision.js?v=86810be0';
import { stage8 } from './stage8.js?v=86810be0';
import { spot } from './hand.js?v=86810be0';

export const objectiveLab = {
  mount(ctx) {
    const { screen, ui, zones } = ctx, T = screen.tiles, C = screen.scene, tid = screen.tracking[0].id, seen = new Set();
    let asking = false, over = false, pick = null;
    const btns = Object.fromEntries(T.map((t) => { const b = h('button', { class: 'l8-ob-item', type: 'button', 'aria-pressed': 'false', dataset: { n: String(t.n) } }, h('span', { 'aria-hidden': 'true' }, icon(t.icon, { size: 22 })), h('b', {}, t.wish), h('i', { 'aria-hidden': 'true' })); b.addEventListener('click', () => press(t)); return [t.n, b]; }));
    const badge = () => h('strong', { class: 'l8-ob-badge' }, screen.result);
    const field = (label) => h('span', { class: 'l8-ob-field' }, label, h('i'));
    const page = (kind, bar, title, fields, button) => h('div', { class: 'l8-ob-page', dataset: { kind } }, h('small', {}, bar), h('b', {}, title), ...fields.map(field), button ? h('em', {}, button) : null);
    const opens = { 2: () => page('site', C.site, C.home, [], ''), 5: () => page('inside', C.inside, C.formTitle, C.fields, C.send), 6: () => page('site', C.site, C.formTitle, C.fields, C.send), 7: () => page('inside', C.inside, C.job, [], C.apply) };
    const pic = h('div', { class: 'l8-ob-pic' }, h('img', { src: C.img, alt: '' }), h('span', { 'aria-hidden': 'true' }, icon('play', { size: 30 }))), foot = h('footer', {}, C.social.map((x) => h('span', {}, x)));
    const ad = h('div', { class: 'l8-ob-ad', dataset: { show: '0' } }, h('header', {}, h('i', { 'aria-hidden': 'true' }), h('div', {}, h('b', {}, C.by), h('small', {}, C.promoted))), h('p', {}, C.text), pic, h('div', { class: 'l8-ob-cta' }, h('em', {}, C.button)), foot);
    const flow = h('div', { class: 'l8-ob-flow' }, ad), name = h('p', { class: 'l8-ob-name', dataset: { on: 'false' }, 'aria-live': 'polite' }, screen.empty), count = h('p', { class: 'l8-ob-count', hidden: true });
    const check = checkButton(ui, ui.buttons.check, () => { if (pick && !over) settle(pick, true); }, screen.needLabel);
    const go = h('button', { class: 'l8-btn l8-go', type: 'button', dataset: { action: 'ask' } }, screen.toQuestion);
    go.addEventListener('click', () => { question(); btns[1].focus({ preventScroll: true }); });
    const listTitle = h('h2', {}, screen.wishTitle), right = h('section', { class: 'l8-ob-right' }, name, flow, count, zones.band);
    const s = stage8(ctx, 'objectiveLab', h('div', { class: 'l8-ob' }, h('section', { class: 'l8-ob-list', dataset: { interaction: '' } }, listTitle, T.map((t) => btns[t.n])), right), { steps: () => [spot(btns[2], 0.5, 0.5, { sweep: false })] });
    zones.band.hidden = true;
    function press(t) {
      if (over) return;
      T.forEach((x) => btns[x.n].setAttribute('aria-pressed', String(x === t)));
      if (asking) { pick = t; check.disabled = false; return; }
      seen.add(t.n); btns[t.n].dataset.seen = 'true'; btns[t.n].lastChild.replaceChildren(glyph('g-check', { size: 15 }));
      const next = opens[t.n]?.(), fam = screen.families.find((f) => f.items.includes(t.n));
      ad.dataset.show = flow.dataset.show = String(t.n);
      flow.replaceChildren(...(next ? [ad, h('span', { class: 'l8-ob-arrow', 'aria-hidden': 'true' }, glyph('g-arrow', { size: 40 })), h('div', { class: 'l8-ob-next' }, badge(), next)] : [badge(), ad]));
      name.dataset.on = 'true'; name.replaceChildren(h('span', {}, screen.nameLabel), h('b', {}, t.title), h('small', {}, fam.name));
      count.hidden = false; count.replaceChildren(h('span', {}, h('b', {}, screen.counts), ' ', t.back), ...(seen.size === T.length ? [go] : []));
    }
    function question() {
      asking = true; const how = document.querySelector('.w-main .w-showme'); if (how) how.hidden = true; listTitle.textContent = screen.namesTitle;
      T.forEach((t) => { const b = btns[t.n]; b.setAttribute('aria-pressed', 'false'); delete b.dataset.seen; b.dataset.ask = 'true'; b.querySelector('b').textContent = t.title; b.lastChild.replaceChildren(); });
      s.title(screen.question); s.say(screen.questionLead);
      name.hidden = true; count.hidden = true; flow.dataset.ask = 'true'; flow.replaceChildren(page('case', screen.ask.site, screen.ask.title, screen.ask.fields, screen.ask.send));
      zones.band.hidden = false; zones.setTool(check); check.disabled = true;
    }
    function settle(t, live) {
      over = true; const good = T.find((x) => x.correct);
      if (live) ctx.answer({ trackingId: tid, response: String(t.n), result: t.correct ? 'correct' : 'wrong' });
      T.forEach((x) => { const b = btns[x.n], st = x === good ? 'correct' : x === t ? 'wrong' : ''; b.disabled = true; b.dataset.state = st; b.setAttribute('aria-pressed', 'false'); b.lastChild.replaceChildren(...(st ? [glyph(st === 'correct' ? 'g-check' : 'g-cross', { size: 15 })] : [])); });
      zones.setTool(); zones.setFeedback(t.correct ? { state: 'correct', text: t.feedback } : { state: 'wrong', verdict: screen.verdictWrong, text: t.feedback });
      s.finish(live, live);
    }
    if (ctx.revisit) { question(); settle(T.find((t) => t.correct), false); }
    return { unmount() {} };
  },
  words(screen) { return [['objectives', [screen.lead, screen.wishTitle, ...screen.tiles.map((t) => t.wish), screen.empty, screen.scene.text]]]; },
};
