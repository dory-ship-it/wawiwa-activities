// DM M7 L3's own screen type phoneTour (A1, B1, C2; board approved by Noy, 27 Dec 2026; from DM M4 L1's toolTabs and
// adDeciders and DM M5 L3's captureSpots). One iPhone (iphone.js), three ways to walk around it:
//   bar     A1: the phone's own bottom bar and the + at the top of Home are the controls; the card beside it explains
//   around  B1: the stickers' names in two columns beside the phone; a click puts the sticker on the Story
//   spots   C2: numbered points on a profile; the card beside it explains the open one
// Next opens when every stop was seen. Not tracked.
// Content: places [{ id, name, line, more, icon, view | sticker | at { x, y } }], phone (around, spots), start (spots),
// needLabel, needPlus (bar: when only the + is left, where it is). Look: lesson.css, m7-pt, m7-pv, m7-st.
import { h, reducedMotion } from '../src/util.js?v=3e5b393c';
import { icon, glyph } from '../src/icons.js?v=3e5b393c';
import { spot } from './hand.js?v=3e5b393c';
import { iphone, svg } from './iphone.js?v=3e5b393c';
import { barIcon, img, phoneView, sticker } from './phoneViews.js?v=3e5b393c';

export const phoneTour = {
  mount(ctx) {
    const { screen, ui } = ctx;
    const V = screen.variant, stops = screen.places, seen = new Set(ctx.revisit ? stops.map((s) => s.id) : []);
    let btns = [], open = null, finished = false;
    const tick = () => h('span', { class: 'm7-pt-ok', 'aria-hidden': 'true' }, glyph('g-check', { size: 15 }));
    const glass = h('div', { class: 'm7-pt-glass', 'aria-hidden': 'true' });
    const card = h('div', { class: 'm7-pt-card', 'aria-live': 'polite' });
    const list = h('ol', { class: 'm7-pt-list', 'aria-hidden': 'true' }, stops.map((s) => h('li', { dataset: { id: s.id } }, tick(), s.name)));
    const need = () => (V === 'bar' && seen.size === stops.length - 1 && !seen.has('plus') && screen.needPlus) || screen.needLabel || ui.footer.need?.default;
    const mark = () => {
      btns.forEach((b) => { b.dataset.seen = String(seen.has(b.dataset.id)); b.setAttribute('aria-pressed', String(open === b.dataset.id)); });
      [...list.children].forEach((l) => { l.dataset.seen = String(seen.has(l.dataset.id)); l.dataset.on = String(open === l.dataset.id); });
      if (seen.size === stops.length) { if (!finished) { finished = true; ctx.complete(); ctx.unlockNext({ focus: false }); } } else ctx.need(need());
    };
    const btn = (s, cls, ...kids) => { const b = h('button', { class: cls, type: 'button', 'aria-pressed': 'false', dataset: { id: s.id } }, kids); b.addEventListener('click', () => show(s)); return b; };
    const plus = V === 'bar' ? btn(stops.find((s) => s.id === 'plus'), 'm7-pt-plus', icon('plus', { size: 28 })) : null;
    plus?.setAttribute('aria-label', stops.find((s) => s.id === 'plus').name);
    let phone = null;
    function show(s) {
      open = s.id; seen.add(s.id);
      if (V === 'bar') { glass.replaceChildren(...phoneView(s.view)); glass.dataset.view = s.view.kind; plus.hidden = !['home', 'plus'].includes(s.id); phone.dataset.tone = s.view.kind === 'reels' ? 'dark' : 'light'; }
      if (V === 'around') {
        glass.querySelector('.m7-st')?.remove();
        const st = sticker(s.sticker); glass.append(st);
        if (!reducedMotion()) st.animate([{ transform: 'scale(.6)', opacity: 0 }, { transform: 'scale(1.06)', opacity: 1, offset: 0.7 }, { transform: 'scale(1)' }], { duration: 320, easing: 'ease-out' });
      } else {
        const name = h('p', { class: 'm7-pt-name' }, V === 'spots' ? h('span', {}, String(stops.indexOf(s) + 1)) : barIcon(s.pic, 26), s.name);
        card.replaceChildren(...[name, h('p', { class: 'm7-pt-line' }, s.line), s.more ? h('p', { class: 'm7-pt-more' }, s.more) : null].filter(Boolean));
        if (!reducedMotion()) card.animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 220 });
      }
      mark();
    }
    const group = { role: 'group', 'aria-labelledby': 'w-instruction' };
    if (V === 'bar') {
      const tabs = stops.filter((s) => s.id !== 'plus').map((s) => { const b = btn(s, 'm7-pt-tab', barIcon(s.pic, 26)); b.setAttribute('aria-label', s.name); return b; });
      btns = [tabs[0], plus, ...tabs.slice(1)];
      phone = iphone('m7-pt-phone', [glass, plus, h('div', { class: 'm7-pt-bar' }, tabs)], { attrs: group });
    } else if (V === 'spots') {
      const P = screen.phone;
      btns = stops.map((s, i) => { const b = btn(s, 'm7-pt-spot', String(i + 1)); b.setAttribute('aria-label', `${i + 1}. ${s.name}`); b.style.left = s.at.x + 'px'; b.style.top = s.at.y + 'px'; return b; });
      glass.append(h('p', { class: 'm7-pv-title' }, P.handle), h('div', { class: 'm7-pv-me' }, h('img', { src: P.photo, alt: '' }), h('span', {}, P.stats.map((x) => h('small', {}, h('b', {}, x[0]), x[1])))),
        h('div', { class: 'm7-pt-bio' }, h('b', {}, P.name), P.bio.map((l) => h('span', {}, l)), h('em', {}, icon('external-link', { size: 15 }), P.link)), h('div', { class: 'm7-pt-acts' }, P.actions.map((a) => h('span', {}, a))),
        h('div', { class: 'm7-pv-grid' }, P.photos.map((p) => img(p.src, p.position))));
      phone = iphone('m7-pt-phone', [glass]);
      phone.append(h('div', { class: 'm7-pt-spots', ...group }, btns)); // the numbers sit on the phone's edge, outside its screen
    } else {
      btns = stops.map((s) => btn(s, 'm7-pt-side', h('b', {}, s.name, tick()), h('span', {}, s.line)));
      const P = screen.phone;
      phone = iphone('m7-pt-phone m7-pt-mini', [glass], { tone: 'dark' });
      glass.append(img(P.photo, P.position, 'm7-pv-full'), h('span', { class: 'm7-pt-seg' }, h('i'), h('i'), h('i')), h('p', { class: 'm7-pt-story' }, h('i', {}, P.initials), P.name), h('p', { class: 'm7-pt-reply' }, h('span', {}, P.reply), svg('heart', 21), svg('send', 21)));
    }
    const body = V === 'around'
      ? h('div', { class: 'm7-pt-around', dataset: { interaction: '' } }, h('div', {}, btns.slice(0, 4)), h('div', {}, btns.slice(4)))
      : h('div', { class: 'm7-pt', dataset: { interaction: '' } }, card, list);
    const g = !ctx.revisit && !ctx.screen.ghost?.obvious ? ctx.ghost({ type: 'choice', steps: () => [spot(btns[V === 'bar' ? 1 : 0])] }) : null; // A1: the + first, the one that is hard to find
    ctx.shell({ name: 'phoneTour', kind: 'stage', head: { context: screen.context || null, action: screen.lead || null, tools: [g ? g.button : null] }, body: [body], feedback: false, extra: [phone] });
    ctx.zones.main.dataset.tour = V;
    ctx.zones.setHintVisible?.(false);
    if (V === 'bar' || ctx.revisit) show(stops[0]);
    else { if (V === 'spots') card.replaceChildren(h('p', { class: 'm7-pt-line' }, screen.start)); mark(); }
    return { unmount() {} };
  },
  words(screen) {
    const all = [screen.context, screen.lead];
    return screen.variant === 'around' ? [['all open', [...all, ...screen.places.flatMap((s) => [s.name, s.line])]]] : screen.places.map((s) => [s.id, [...all, s.name, s.line, s.more, ...screen.places.map((x) => x.name)]]);
  },
};
