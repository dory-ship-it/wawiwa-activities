// DM M6 L2's own screen type searchTabs (B1; sketch B1 approved by Noy, 24 Dec 2026): DM M4 L1's toolTabs with its tabs
// kept and its picture replaced by one live search box. Each tab is one of the eight kinds of keyword (slides 11 to 13):
// its name and one line at the left; at the right its five examples: the first types itself, the others drop in under it
// as suggestions. An opened tab keeps its check; Next when every tab was opened. Not tracked.
// DM M6 L2 (E4): a tab with phrases [] shows a numbered list instead of the search box (the workbook's exercise phrases);
// screen.free opens Next on arrival.
// screen.look 'tiles' (B1, Noy 27 Dec 2026): the sources are icon tiles beside a search window, tabs[].icon, and marks [5] is
// the word in each example that gives the source away. tabs[].photo { src, position, alt } (E4): the exercise's business.
// screen.handoff (E4): the workbook's button stands on this screen, which is kept open beside it.
// Content: tabs [{ n, tab, title, line, examples [5] }], instruction, lead, context. Keyboard: a tablist (arrows, Home,
// End). No motion on a revisit or with prefers-reduced-motion. Look: lesson.css, m6-st.
import { h, reducedMotion, resolveLink } from '../src/util.js?v=0d37469f';
import { glyph, icon } from '../src/icons.js?v=0d37469f';

export const searchTabs = {
  mount(ctx) {
    const { screen, ui, content } = ctx;
    const seen = new Set();
    let timer = 0, done = false;
    const tiles = screen.look === 'tiles';
    const marked = (x, m) => { const i = m ? x.indexOf(m) : -1; return i < 0 ? [x] : [x.slice(0, i), h('mark', {}, m), x.slice(i + m.length)]; };
    const disc = tiles ? h('span', { class: 'm6-st-disc', 'aria-hidden': 'true' }) : null;
    const shot = screen.tabs[0].photo ? h('img', { class: 'm6-st-photo', alt: '' }) : null;
    const title = h('h2', { class: 'm6-st-title' }), line = h('p', { class: 'm6-st-line' });
    const typed = h('span', { class: 'm6-st-typed' });
    const list = h('ul', { class: 'm6-st-sug' });
    const phrases = h('ol', { class: 'm6-st-phrases' });
    const plain = !!screen.tabs[0].phrases;
    const panel = h('div', { class: 'm6-st-panel', role: 'tabpanel', id: 'm6-st-panel' },
      shot, h('div', { class: 'm6-st-side' }, disc, h('div', {}, title, line)),
      plain ? phrases : h('div', { class: 'm6-st-search' }, h('p', { class: 'm6-st-box' }, icon('search', { size: 24 }), typed), list));
    const tabs = screen.tabs.map((t, i) => {
      const b = h('button', { class: 'm6-st-tab', type: 'button', role: 'tab', id: 'm6-st-tab-' + t.n, 'aria-selected': 'false', 'aria-controls': 'm6-st-panel', tabIndex: i ? -1 : 0, dataset: { n: String(t.n) } },
        h('span', { class: 'm6-st-check', 'aria-hidden': 'true' }, glyph('g-check', { size: 13 })), tiles ? h('span', { class: 'm6-st-ic', 'aria-hidden': 'true' }, icon(t.icon, { size: 24 })) : null, h('span', {}, t.tab));
      b.addEventListener('click', () => open(i, true));
      b.addEventListener('keydown', (e) => {
        const k = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (k === undefined) return;
        e.preventDefault(); const j = (k + tabs.length) % tabs.length; tabs[j].focus(); open(j, true);
      });
      return b;
    });
    function open(i, user) {
      const t = screen.tabs[i], [first, ...rest] = t.examples || [''];
      clearTimeout(timer);
      tabs.forEach((b, j) => { b.setAttribute('aria-selected', String(i === j)); b.tabIndex = i === j ? 0 : -1; });
      panel.setAttribute('aria-labelledby', 'm6-st-tab-' + t.n);
      title.textContent = t.title; line.textContent = t.line;
      if (disc) disc.replaceChildren(icon(t.icon, { size: 28 }));
      if (shot) { shot.src = t.photo.src; shot.alt = t.photo.alt; shot.style.objectPosition = t.photo.position; panel.dataset.many = t.phrases.length > 12 ? 'max' : 'false'; }
      const M = t.marks || [];
      if (t.phrases) {
        phrases.dataset.many = t.phrases.length > 12 ? 'max' : String(t.phrases.length > 8);
        phrases.replaceChildren(...t.phrases.map((x) => h('li', {}, x)));
        if (user) { seen.add(t.n); tabs[i].dataset.seen = 'true'; }
        return;
      }
      const items = rest.map((x, k) => h('li', {}, icon('search', { size: 20 }), h('span', {}, marked(x, M[k + 1]))));
      list.replaceChildren(...items);
      typed.setAttribute('aria-label', first);
      if (reducedMotion() || ctx.revisit) { typed.replaceChildren(...marked(first, M[0])); typed.dataset.typing = 'false'; }
      else {
        items.forEach((li) => { li.dataset.wait = 'true'; });
        typed.textContent = ''; typed.dataset.typing = 'true';
        let n = 0;
        const step = () => {
          n += 1; typed.textContent = first.slice(0, n);
          if (n < first.length) { timer = setTimeout(step, 34); return; }
          typed.replaceChildren(...marked(first, M[0])); typed.dataset.typing = 'false';
          items.forEach((li, k) => { li.style.transitionDelay = k * 90 + 'ms'; li.dataset.wait = 'false'; });
        };
        timer = setTimeout(step, 180);
      }
      if (!user) return;
      seen.add(t.n); tabs[i].dataset.seen = 'true';
      if (seen.size === tabs.length && !done) { done = true; ctx.complete(); ctx.unlockNext({ focus: false }); }
      else if (!done) ctx.need(ui.footer.needTabs || ui.footer.need?.default);
    }
    const win = h('div', { class: 'm6-st', dataset: { interaction: '', look: tiles ? 'tiles' : shot ? 'photo' : '' } }, h('div', { class: 'm6-st-tabs', role: 'tablist', 'aria-labelledby': 'w-instruction' }, tabs), panel);
    const g = !ctx.revisit && !plain ? ctx.ghost({ type: 'choice', steps: () => [{ el: tabs[1], sweep: true }] }) : null;
    const book = screen.handoff ? h('a', { class: 'w-btn w-btn-primary m6-st-book', href: resolveLink(content, screen.handoff.href), target: '_blank', rel: screen.handoff.rel, dataset: { action: 'open' } },
      h('span', {}, ui.buttons.openWorkbook), icon('external-link', { size: 20 }), h('span', { class: 'w-sr-only' }, ' (' + ui.newTabNote + ')')) : null;
    ctx.shell({ name: 'searchTabs', head: { context: screen.context || null, action: screen.lead || null, tools: [g ? g.button : null, book] }, body: [win], feedback: false });
    ctx.zones.setHintVisible?.(false);
    if (ctx.revisit) { screen.tabs.forEach((t, i) => { seen.add(t.n); tabs[i].dataset.seen = 'true'; }); done = true; open(0, false); ctx.unlockNext({ focus: false }); }
    else open(0, true);
    if (screen.free && !done) { done = true; ctx.complete(); ctx.unlockNext({ focus: false }); }
    return { unmount() { clearTimeout(timer); } };
  },
  words(screen) { return screen.tabs.map((t) => [t.tab, [screen.context, screen.lead, ...screen.tabs.map((x) => x.tab), t.title, t.line, ...(t.examples || t.phrases)]]); },
};
