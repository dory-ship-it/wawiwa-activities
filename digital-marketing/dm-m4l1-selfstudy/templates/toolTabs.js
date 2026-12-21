// DM M4 L1's own screen type toolTabs (C1; sketch c1a/c1b approved by Noy, 14 Dec 2026, in place of nine photo tiles:
// "a crazy mess, the pictures move", LAY-42): one browser window, one tab per kind of tool. A tab shows that kind's real
// capture large (still: nothing moves) and, under the window, its name, the example tools and the one habit. An opened
// tab keeps its check; Next when every tab was opened. Not tracked.
// Content: tabs [{ n, tab (the short tab name), title, names, line, url, color, photo { src, position } }], instruction.
// Keyboard: the tabs are a tablist (arrows, Home, End). Look: lesson.css, m4-tt.
import { h } from '../src/util.js?v=c71d9795';
import { glyph } from '../src/icons.js?v=c71d9795';

export const toolTabs = {
  mount(ctx) {
    const { screen, ui } = ctx;
    const seen = new Set();
    const img = h('img', { class: 'm4-tt-img', alt: '' });
    const url = h('span', { class: 'm4-tt-urlbox' });
    const capT = h('b', { class: 'm4-tt-title' }), capN = h('span', { class: 'm4-tt-names' }), capL = h('p', { class: 'm4-tt-line' });
    const panel = h('div', { class: 'm4-tt-view', role: 'tabpanel', id: 'm4-tt-panel' }, img);
    const tabs = screen.tabs.map((t, i) => {
      const b = h('button', { class: 'm4-tt-tab', type: 'button', role: 'tab', id: 'm4-tt-tab-' + t.n, 'aria-selected': 'false', 'aria-controls': 'm4-tt-panel', tabIndex: i ? -1 : 0, dataset: { n: String(t.n) } },
        h('span', { class: 'm4-tt-fav', 'aria-hidden': 'true' }), h('span', { class: 'm4-tt-name' }, t.tab), h('span', { class: 'm4-tt-check', 'aria-hidden': 'true' }, glyph('g-check', { size: 13 })));
      if (t.color) b.querySelector('.m4-tt-fav').style.background = t.color;
      b.addEventListener('click', () => open(i, true));
      b.addEventListener('keydown', (e) => {
        const k = { ArrowDown: i + 1, ArrowUp: i - 1, ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (k === undefined) return;
        e.preventDefault(); const j = (k + tabs.length) % tabs.length; tabs[j].focus(); open(j, true);
      });
      return b;
    });
    let done = false;
    function open(i, user) {
      const t = screen.tabs[i];
      tabs.forEach((b, j) => { b.setAttribute('aria-selected', String(i === j)); b.tabIndex = i === j ? 0 : -1; });
      panel.setAttribute('aria-labelledby', 'm4-tt-tab-' + t.n);
      img.src = t.photo.src; img.alt = t.photo.alt || ''; img.style.objectPosition = t.photo.position || '50% 50%'; if (t.photo.fit) img.dataset.fit = t.photo.fit; else delete img.dataset.fit;
      url.textContent = t.url || '';
      capT.textContent = t.title; capN.textContent = t.names || ''; capL.textContent = t.line || '';
      if (!user) return;
      seen.add(t.n); tabs[i].dataset.seen = 'true';
      if (seen.size === tabs.length && !done) { done = true; ctx.complete(); ctx.unlockNext({ focus: false }); }
      else if (!done) ctx.need(ui.footer.needTabs || ui.footer.need?.default);
    }
    // (Noy, 20 Dec 2026) the window at the side, its tabs down its left edge (vertical tabs), the view in the captures' own
    // proportion; the name and the habit in a card beside it
    url.setAttribute('aria-hidden', 'true');
    const win = h('div', { class: 'm4-tt-win', dataset: { interaction: '' } },
      h('div', { class: 'm4-tt-chrome' }, h('span', { class: 'm4-tt-dots', 'aria-hidden': 'true' }, h('i'), h('i'), h('i')), url),
      h('div', { class: 'm4-tt-body' }, h('div', { class: 'm4-tt-tabs', role: 'tablist', 'aria-orientation': 'vertical', 'aria-labelledby': 'w-instruction' }, tabs), panel));
    const cap = h('div', { class: 'm4-tt-cap', 'aria-live': 'polite' }, capT, capN, capL);
    // (Noy, 14 Dec 2026: "the demo hand is needed here"; 20 Dec 2026: "it only needs to show where to click, not click,
    // it makes a jump") the hand moves to the second tab and points; it opens nothing
    const g = !ctx.revisit ? ctx.ghost({ type: 'choice', steps: () => [{ el: tabs[1], sweep: true }] }) : null;
    ctx.shell({ name: 'toolTabs', head: { context: screen.context || null, tools: [g ? g.button : null] }, body: [h('div', { class: 'm4-tt-board' }, win, cap)], feedback: false });
    ctx.zones.setHintVisible?.(false);
    open(0, true);
    if (ctx.revisit) { screen.tabs.forEach((t, i) => { seen.add(t.n); tabs[i].dataset.seen = 'true'; }); done = true; ctx.unlockNext({ focus: false }); }
    else ctx.need(ui.footer.needTabs || ui.footer.need?.default);
    return { unmount() {} };
  },
};
