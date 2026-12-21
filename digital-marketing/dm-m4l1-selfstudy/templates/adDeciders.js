// DM M4 L1's own screen type adDeciders (A1; sketch a1g/a1h approved by Noy, 14 Dec 2026): one search ad on a real laptop,
// three deciders around it. A click on a decider opens its decisions (a dark card) and lights the parts of the ad it
// decided; an opened decider keeps its check and reopens (INT-18). Next when all three were opened. Not tracked.
// Content: photo { src } (the laptop: its screen at 358,200 564x360 on the 1280x720 stage), ad { query, logo { src,
// size, position }, tabs [], sponsored, site, place, headline, description, sitelinks [], label }, deciders [{ id, name,
// icon, kicker, lines [], lights ['hl','ds','sl','spon'], side: 'left'|'right', top }], context, instruction.
// Drawn through the kit frame (ctx.shell); the scene is one 1280 x 720 layer under the head. Look: lesson.css, m4-ad.
import { h } from '../src/util.js?v=c08bebed';
import { glyph, icon as lineIcon, isGlyph } from '../src/icons.js?v=c08bebed';

const ic = (name, size) => (isGlyph(name) ? glyph(name, { size }) : lineIcon(name, { size }));

export const adDeciders = {
  mount(ctx) {
    const { screen, ui } = ctx;
    const ad = screen.ad;
    const part = {};
    const mk = (key, tag, cls, ...kids) => (part[key] = h(tag, { class: cls }, ...kids));
    const page = h('div', { class: 'm4-ad-screen', 'aria-label': ad.label ? `${ad.label}: ${ad.headline}` : ad.headline, role: 'img' },
      h('div', { class: 'm4-ad-top' }, ad.logo ? h('span', { class: 'm4-ad-logo', 'aria-hidden': 'true' }) : null,
        h('span', { class: 'm4-ad-q' }, h('span', {}, ad.query), h('span', { class: 'm4-ad-qicons', 'aria-hidden': 'true' }, ic('x', 14), ic('search', 15)))),
      h('div', { class: 'm4-ad-tabs', 'aria-hidden': 'true' }, (ad.tabs || []).map((t, i) => (i === (ad.tabOn ?? 1) ? h('b', {}, t) : h('span', {}, t)))),
      h('div', { class: 'm4-ad-body' },
        mk('spon', 'div', 'm4-ad-spon', ad.sponsored),
        h('div', { class: 'm4-ad-site' }, h('span', { class: 'm4-ad-fav', 'aria-hidden': 'true' }, ad.site.slice(0, 1)), h('span', { class: 'm4-ad-name' }, ad.site, h('small', {}, ad.place))),
        mk('hl', 'div', 'm4-ad-hl', ad.headline),
        mk('ds', 'div', 'm4-ad-ds', ad.description),
        mk('sl', 'div', 'm4-ad-sl', (ad.sitelinks || []).map((s) => h('span', {}, s))),
        h('div', { class: 'm4-ad-org', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'))));
    if (ad.logo) { const lg = page.querySelector('.m4-ad-logo'); lg.style.backgroundImage = `url(${ad.logo.src})`; lg.style.backgroundSize = ad.logo.size; lg.style.backgroundPosition = ad.logo.position; }
    const tagEl = ad.label ? h('span', { class: 'm4-ad-label' }, ad.label) : null;

    const opened = new Set();
    const cards = screen.deciders.map((d) => {
      const list = h('ul', { class: 'm4-dec-list' }, d.lines.map((l) => h('li', {}, l)));
      const kick = d.kicker ? h('span', { class: 'm4-dec-kicker' }, d.kicker) : null;
      const cue = h('span', { class: 'm4-dec-cue' }, screen.cue || ui.explorer?.cue || '');
      const check = h('span', { class: 'm4-dec-check', 'aria-hidden': 'true' }, glyph('g-check', { size: 15 }));
      const btn = h('button', { class: 'm4-dec', type: 'button', 'aria-expanded': 'false', dataset: { id: d.id, side: d.side || 'right', state: 'closed' } },
        check, h('span', { class: 'm4-dec-h' }, h('span', { class: 'm4-dec-ic', 'aria-hidden': 'true' }, ic(d.icon, 22)), h('b', {}, d.name)), cue, kick, list);
      btn.style.top = (d.top ?? 260) + 'px';
      return { d, btn };
    });
    const light = (keys) => Object.entries(part).forEach(([k, el]) => el.classList.toggle('m4-lit', keys.includes(k)));
    const show = (x) => {
      cards.forEach((y) => { y.btn.dataset.state = y === x ? 'on' : opened.has(y.d.id) ? 'done' : 'closed'; y.btn.setAttribute('aria-expanded', String(y === x)); });
      light(x.d.lights || []);
    };
    cards.forEach((x) => x.btn.addEventListener('click', () => {
      opened.add(x.d.id); show(x);
      if (opened.size === cards.length && !done) { done = true; ctx.complete(); ctx.unlockNext({ focus: false }); }
      else if (!done) ctx.need(ui.footer.need.adDeciders || ui.footer.need.default);
    }));
    let done = false;
    const photo = h('div', { class: 'm4-ad-photo', 'aria-hidden': 'true' });
    photo.style.backgroundImage = `url(${screen.photo.src})`;
    // (the scene is an anchor of no height: the photo is its decoration, the page and the cards its blocks)
    const scene = h('div', { class: 'm4-ad-scene' }, photo, page, tagEl, cards.map((x) => x.btn));
    // (Noy, 20 Dec 2026: "add a demo hand"; on C1 the same day: it shows where to click, it does not click) the hand moves
    // to the first decider and points; nothing opens
    const g = !ctx.revisit ? ctx.ghost({ type: 'choice', steps: () => [{ el: cards[0].btn, sweep: true }] }) : null;
    ctx.shell({ name: 'adDeciders', head: { context: screen.context || null, tools: [g ? g.button : null] }, body: [], feedback: false, extra: [scene] });
    ctx.zones.setHintVisible?.(false);
    if (ctx.revisit) { cards.forEach((x) => opened.add(x.d.id)); cards.forEach((x) => { x.btn.dataset.state = 'done'; }); done = true; ctx.unlockNext({ focus: false }); }
    else ctx.need(ui.footer.need.adDeciders || ui.footer.need.default);
    return { unmount() {} };
  },
};