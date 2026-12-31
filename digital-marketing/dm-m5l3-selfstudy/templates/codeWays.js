// DM M5 L3's own screen type codeWays (B3a; Noy's round 2, 22 Dec 2026: "not clear enough... the title is not clear: Hard, OK,
// best"). Three ways to add the same code, one at a time in one large window: by hand (the code types itself, and stops at a
// missing comma), a generator, the content system's plugin (their real screens). The ways stand at the left as tabs, each
// with its one-word verdict. All three seen: the key line, Next. Not tracked.
// Content: ways [{ id, n, name, tag, tone (slow | ok | best), text, url, code [lines] | image { src, alt }, note { title,
// text } }], keyLine, needLabel. In a code line, *...* marks the faulty part. Look: lesson.css, m5-cw.
import { h, reducedMotion } from '../src/util.js?v=067b144d';
import { spot } from './hand.js?v=067b144d';

export const codeWays = {
  mount(ctx) {
    const { screen, ui } = ctx;
    const ways = screen.ways, seen = new Set(ctx.revisit ? ways.map((w) => w.id) : []);
    let timer = 0, alive = true;
    const url = h('span', { class: 'm5-url' }), view = h('div', { class: 'm5-cw-view' });
    const win = h('section', { class: 'm5-win m5-cw-win', id: 'm5-cw-win', role: 'tabpanel', 'aria-live': 'polite' },
      h('div', { class: 'm5-chrome', 'aria-hidden': 'true' }, h('span', { class: 'm5-dots' }, h('i'), h('i'), h('i')), url), view);
    const key = h('p', { class: 'm5-key', hidden: !ctx.revisit }, screen.keyLine);
    const tabs = ways.map((w) => {
      const b = h('button', { class: 'm5-cw-tab', type: 'button', role: 'tab', 'aria-controls': 'm5-cw-win', dataset: { way: w.id, tone: w.tone } },
        h('span', { class: 'm5-cw-name' }, h('b', {}, `${w.n} · ${w.name}`), h('em', {}, w.tag)), h('span', { class: 'm5-cw-text' }, w.text));
      b.addEventListener('click', () => show(w, true));
      return b;
    });
    const codeLine = (t) => h('code', {}, ...t.split('*').map((part, i) => (i % 2 ? h('mark', {}, part) : part)));

    function show(w, live) {
      clearTimeout(timer);
      tabs.forEach((b) => { const on = b.dataset.way === w.id; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; if (on) b.dataset.seen = 'true'; });
      url.textContent = w.url; win.dataset.kind = w.code ? 'code' : 'image';
      const note = w.note ? h('div', { class: 'm5-cw-note' }, h('b', {}, w.note.title), h('span', {}, w.note.text)) : null;
      if (w.code) {
        const pre = h('pre', { class: 'm5-cw-code' });
        view.replaceChildren(pre, ...(note ? [note] : []));
        const lines = w.code.map(codeLine);
        if (!live || reducedMotion()) pre.append(...lines);
        else { // the code is written line by line, then the fault shows
          note.style.visibility = 'hidden';
          let i = 0;
          const step = () => { if (!alive) return; pre.append(lines[i]); i += 1; if (i < lines.length) timer = setTimeout(step, 260); else { note.style.visibility = ''; note.classList.add('m5-in'); } };
          step();
        }
      } else view.replaceChildren(h('img', { class: 'm5-cw-img m5-in', src: w.image.src, alt: w.image.alt }), ...(note ? [note] : []));
      seen.add(w.id);
      if (seen.size === ways.length && key.hidden) { key.hidden = false; ctx.complete(); ctx.unlockNext({ focus: false }); }
    }
    const list = h('div', { class: 'm5-cw-tabs', role: 'tablist', 'aria-orientation': 'vertical', 'aria-labelledby': 'w-instruction' }, tabs);
    list.addEventListener('keydown', (e) => {
      const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!d) return;
      e.preventDefault(); const i = tabs.indexOf(document.activeElement), k = (i + d + ways.length) % ways.length; tabs[k].focus(); show(ways[k], true);
    });
    const g = !ctx.revisit && !ctx.screen.ghost?.obvious ? ctx.ghost({ type: 'ways', delay: 3000, steps: () => [spot(tabs[1], 0.85)] }) : null;
    ctx.shell({ name: 'codeWays', head: { context: screen.context || null, action: screen.lead || null, tools: [g ? g.button : null] }, body: [h('div', { class: 'm5-cw', dataset: { interaction: '' } }, list, win), key], feedback: false });
    ctx.zones.setHintVisible?.(false);
    show(ways[0], !ctx.revisit);
    if (ctx.revisit) ctx.unlockNext({ focus: false }); else ctx.need(screen.needLabel || ui.footer.need?.default);
    return { unmount() { alive = false; clearTimeout(timer); } };
  },
  words(screen) { return [['all', [screen.context, screen.lead, ...screen.ways.flatMap((w) => [w.name, w.tag, w.text]), screen.keyLine]]]; },
};
