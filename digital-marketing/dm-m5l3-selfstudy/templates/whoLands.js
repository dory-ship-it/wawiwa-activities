// DM M5 L3's own screen type whoLands (C4; Noy's round 2, 22 Dec 2026: "too simple a screen, nothing attractive in it"). Four
// visitors in four cities; a click on one draws the way to the version of the page made for them, with its code on the way.
// All four seen: the pair rule (the versions name each other) and the key line, Next. Not tracked.
// Content: visitors [{ id, city, speaks, code, means, page { url, title, line, button, note } }], pair { title, text },
// keyLine, needLabel, labels { page, tag }; visitors[].tag: the real hreflang line of that version (24 Dec 2026). Look: lesson.css, m5-wl.
import { h } from '../src/util.js?v=067b144d';
import { spot } from './hand.js?v=067b144d';
import { icon } from '../src/icons.js?v=067b144d';

export const whoLands = {
  mount(ctx) {
    const { screen, ui } = ctx;
    const V = screen.visitors, seen = new Set(ctx.revisit ? V.map((v) => v.id) : []);
    const code = h('b', { class: 'm5-wl-code' }), means = h('span', { class: 'm5-wl-means' });
    const way = h('div', { class: 'm5-wl-way' }, h('i', { class: 'm5-wl-line', 'aria-hidden': 'true' }), code, means);
    const url = h('span', { class: 'm5-url' }), title = h('b', { class: 'm5-wl-title' }), text = h('span', {}), buy = h('span', { class: 'm5-wl-buy' }), noteEl = h('p', { class: 'm5-wl-note' });
    const page = h('section', { class: 'm5-win m5-wl-page', 'aria-label': screen.labels.page }, h('div', { class: 'm5-chrome' }, h('span', { class: 'm5-dots', 'aria-hidden': 'true' }, h('i'), h('i'), h('i')), url),
      h('div', { class: 'm5-wl-body' }, h('i', { class: 'm5-shoe', 'aria-hidden': 'true' }), h('div', { class: 'm5-wl-ptext' }, title, text, buy)), noteEl);
    const tag = h('code', {});
    const tagBox = h('p', { class: 'm5-wl-tag' }, h('span', {}, screen.labels.tag), tag);
    const stage = h('div', { class: 'm5-wl-stage', 'aria-live': 'polite' }, way, page, tagBox);
    const btns = V.map((v) => {
      const b = h('button', { class: 'm5-wl-who', type: 'button', 'aria-pressed': 'false', dataset: { who: v.id } }, icon('map-pin', { size: 28 }), h('span', {}, h('b', {}, v.city), h('small', {}, v.speaks)));
      b.addEventListener('click', () => show(v));
      return b;
    });
    const pair = h('section', { class: 'm5-wl-pair', hidden: true }, h('b', {}, screen.pair.title + ' '), screen.pair.text);
    const key = h('p', { class: 'm5-key', hidden: true }, screen.keyLine);
    function done() { pair.hidden = false; key.hidden = false; }
    function show(v) {
      btns.forEach((b) => { const on = b.dataset.who === v.id; b.setAttribute('aria-pressed', String(on)); if (on) b.dataset.seen = 'true'; });
      code.textContent = v.code; tag.textContent = v.tag; means.textContent = v.means;
      url.textContent = v.page.url; title.textContent = v.page.title; text.textContent = v.page.line; buy.textContent = v.page.button; noteEl.textContent = v.page.note || ''; noteEl.hidden = !v.page.note;
      stage.dataset.on = 'true'; stage.dataset.row = String(V.indexOf(v));
      stage.classList.remove('m5-wl-go'); void stage.offsetWidth; stage.classList.add('m5-wl-go');
      seen.add(v.id);
      if (seen.size === V.length && key.hidden) { done(); if (!ctx.revisit) ctx.complete(); ctx.unlockNext({ focus: false }); }
    }
    const g = !ctx.revisit && !ctx.screen.ghost?.obvious ? ctx.ghost({ type: 'who', steps: () => [spot(btns[0], 0.8)] }) : null;
    ctx.shell({ name: 'whoLands', head: { context: screen.context || null, action: screen.lead || null, tools: [g ? g.button : null] },
      body: [h('div', { class: 'm5-wl', dataset: { interaction: '' } }, h('div', { class: 'm5-wl-list', role: 'group', 'aria-labelledby': 'w-instruction' }, btns), stage), h('div', { class: 'm5-wl-foot' }, pair, key)], feedback: false });
    ctx.zones.setHintVisible?.(false);
    if (ctx.revisit) { btns.forEach((b) => { b.dataset.seen = 'true'; }); show(V[V.length - 1]); } else ctx.need(screen.needLabel || ui.footer.need?.default);
    return { unmount() {} };
  },
  words(screen) { const v = screen.visitors[1]; return [['end', [screen.context, screen.lead, ...screen.visitors.flatMap((x) => [x.city, x.speaks]), v.code, v.means, screen.labels.tag, screen.pair.title, screen.pair.text, screen.keyLine]]]; },
};
