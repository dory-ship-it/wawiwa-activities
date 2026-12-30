// DM M7 L3's own screen type gridLooks (D1; sketch D1 approved by Noy, 27 Dec 2026): a profile on a phone with nine photos,
// and six design concepts (slides 43, 44). Clicking a concept changes the grid itself; an opened one keeps its check; Next
// opens when all six were seen. Not tracked.
// Content: context, instruction, lead, profile { initials, name, line, follow, highlights [] }, start { cells, line },
// keyLine (when all were seen), looks [{ id, name, line, mini (nine 0/1/2, '' = the circles), cells, covers }]. Look: lesson.css, m7-gl.
import { h, reducedMotion } from '../src/util.js?v=34a369fe';
import { glyph } from '../src/icons.js?v=34a369fe';
import { iphone } from './iphone.js?v=34a369fe';
import { fillGrid } from './photoGrid.js?v=34a369fe';

const mini = (m) => h('span', { class: 'm7-mini', dataset: { kind: m ? 'grid' : 'dots' }, 'aria-hidden': 'true' }, [...(m || '111')].map((x) => h('i', { dataset: { on: x } })));

export const gridLooks = {
  mount(ctx) {
    const { screen, ui } = ctx;
    const P = screen.profile, seen = new Set();
    let done = false;
    const covers = P.highlights.map((t) => h('span', { class: 'm7-hl' }, h('i', {}, h('span', {}, t[0])), t));
    const hl = h('div', { class: 'm7-hls' }, covers);
    const grid = h('div', { class: 'm7-grid' });
    const phone = iphone('m7-gl-phone', [h('div', { class: 'm7-gl-app' },
      h('div', { class: 'm7-ph' }, h('span', { class: 'm7-ava' }, P.initials), h('div', {}, h('b', {}, P.name), h('small', {}, P.line)), h('em', {}, P.follow)), hl, grid)], { attrs: { 'aria-hidden': 'true' } });
    const say = h('p', { class: 'm7-gl-say', 'aria-live': 'polite' }, screen.start.line);
    const key = h('p', { class: 'm7-gl-key', hidden: true }, screen.keyLine);
    const btns = screen.looks.map((l) => {
      const b = h('button', { class: 'm7-look', type: 'button', 'aria-pressed': 'false', dataset: { id: l.id } }, mini(l.mini),
        h('span', { class: 'm7-look-name' }, l.name, h('span', { class: 'm7-look-ok', 'aria-hidden': 'true' }, glyph('g-check', { size: 15 }))));
      b.addEventListener('click', () => show(l));
      return b;
    });
    function show(l) {
      btns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === l.id)));
      fillGrid(grid, l.cells);
      hl.dataset.one = String(!!l.covers);
      if (!reducedMotion()) [...grid.children].forEach((t, i) => t.animate([{ opacity: 0, transform: 'scale(.92)' }, { opacity: 1, transform: 'none' }], { duration: 260, delay: i * 35, easing: 'ease-out', fill: 'backwards' }));
      if (l.covers && !reducedMotion()) hl.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }], { duration: 600, delay: 200 });
      say.replaceChildren(h('b', {}, l.name + '. '), l.line);
      seen.add(l.id);
      btns.find((b) => b.dataset.id === l.id).dataset.seen = 'true';
      if (seen.size === screen.looks.length) { if (!done) { done = true; key.hidden = false; ctx.complete(); ctx.unlockNext({ focus: false }); } }
      else if (!done) ctx.need(screen.needLabel);
    }
    const g = !ctx.revisit && !ctx.screen.ghost?.obvious ? ctx.ghost({ type: 'choice', steps: () => [{ el: btns[1], sweep: true }] }) : null;
    const left = h('div', { class: 'm7-gl', dataset: { interaction: '' } }, h('div', { class: 'm7-looks', role: 'group', 'aria-labelledby': 'w-instruction' }, btns), say, key);
    ctx.shell({ name: 'gridLooks', kind: 'stage', head: { context: screen.context || null, action: screen.lead || null, tools: [g ? g.button : null] }, body: [left], feedback: false, extra: [phone] });
    ctx.zones.setHintVisible?.(false);
    fillGrid(grid, screen.start.cells);
    if (ctx.revisit) { btns.forEach((b, i) => { b.dataset.seen = 'true'; seen.add(screen.looks[i].id); }); done = true; key.hidden = false; ctx.unlockNext({ focus: false }); }
    else ctx.need(screen.needLabel || ui.footer.need?.default);
  },
  words(screen) { return [['start', [screen.context, screen.lead, screen.start.line, ...screen.looks.map((l) => l.name)]], ...screen.looks.map((l) => [l.id, [screen.context, screen.lead, ...screen.looks.map((x) => x.name), l.line]])]; },
};
