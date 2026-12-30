// DM M7 L3's own screen type gridPost (D2; sketch D2 approved by Noy, 27 Dec 2026; made simple after her note of 28 Dec 2026,
// "nice idea but not understood"): two iPhones with two finished grids, and between them the one photo that is posted next. One
// button posts it to both. The photo goes first and pushes the others along: a grid of rows breaks (the broken rows get a
// coral edge), a grid with one filter still looks good (slide 50: rows and diagonals at two posts a month). Not tracked.
// Content: instruction, lead, profile { initials, name }, posts [{ img, date }], grids [two: { id, name, cells (nine), tones [one per
// post], say [one verdict per step, step 0 first] }] , labels { next, post }, lines [one per step], keyLine, needLabel. A row
// is broken when its three shades differ, for a grid with rows: true. Look: lesson.css, m7-gp.
import { h, reducedMotion } from '../src/util.js?v=34a369fe';
import { glyph } from '../src/icons.js?v=34a369fe';
import { tile } from './photoGrid.js?v=34a369fe';
import { iphone } from './iphone.js?v=34a369fe';

export const gridPost = {
  mount(ctx) {
    const { screen } = ctx;
    const L = screen.labels, posts = screen.posts, N = posts.length, P = screen.profile;
    let n = 0, busy = false;
    const cols = screen.grids.map((g, k) => {
      const grid = h('div', { class: 'm7-grid' }, g.cells.map(tile));
      const edges = [0, 1, 2].map((i) => h('i', { class: 'm7-gp-edge', dataset: { row: String(i) } }));
      const mark = h('span', { class: 'm7-gp-mark', 'aria-hidden': 'true' }), say = h('span', {});
      const el = h('section', { class: 'm7-gp-say', dataset: { id: g.id, state: '' } }, h('h2', {}, g.name), h('p', {}, mark, say));
      const phone = iphone('m7-gp-phone', [h('div', { class: 'm7-gp-app' }, h('div', { class: 'm7-ph', 'aria-hidden': 'true' }, h('span', { class: 'm7-ava' }, P.initials), h('b', {}, P.name)), h('div', { class: 'm7-gp-grid', 'aria-hidden': 'true' }, grid, edges)), el]);
      phone.dataset.side = k ? 'right' : 'left';
      const tones = () => [...grid.children].map((t) => t.dataset.tone);
      return { g, grid, phone, edges, mark, say, el, broken: () => [0, 1, 2].map((r) => g.rows && new Set(tones().slice(r * 3, r * 3 + 3)).size > 1) };
    });
    const thumb = h('img', { alt: '' }), date = h('b', {});
    const btn = h('button', { class: 'w-btn w-btn-primary m7-gp-post', type: 'button', dataset: { action: 'post' } }, L.post);
    const card = h('div', { class: 'm7-gp-next' }, thumb, h('div', {}, h('small', {}, L.next), date, btn));
    const line = h('p', { class: 'm7-gp-line', 'aria-live': 'polite' });

    function paint() {
      cols.forEach((c) => {
        const bad = c.broken(), is = bad.some(Boolean);
        c.edges.forEach((e, i) => { e.dataset.on = String(bad[i]); });
        c.phone.dataset.state = c.el.dataset.state = is ? 'broken' : 'whole';
        c.mark.replaceChildren(is ? '!' : glyph('g-check', { size: 16 }));
        c.say.textContent = c.g.say[n];
      });
      const p = posts[n];
      if (p) { thumb.src = p.img; date.textContent = p.date; }
      card.hidden = n === N;
      line.textContent = n === N ? screen.keyLine : screen.lines[n];
      line.dataset.key = String(n === N);
    }
    function shift({ g, grid }) {
      const old = [...grid.children], at = old.map((t) => t.getBoundingClientRect());
      const k = grid.getBoundingClientRect().width / grid.offsetWidth || 1;
      const fresh = tile({ img: posts[n - 1].img, tone: g.tones[n - 1] });
      grid.prepend(fresh);
      old[8].remove();
      if (reducedMotion()) return;
      fresh.animate([{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'none' }], { duration: 560, easing: 'cubic-bezier(.2,.8,.2,1)' });
      old.slice(0, 8).forEach((t, i) => { const b = t.getBoundingClientRect(); t.animate([{ transform: `translate(${(at[i].left - b.left) / k}px, ${(at[i].top - b.top) / k}px)` }, { transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.3,.7,.2,1)' }); });
    }
    btn.addEventListener('click', () => {
      if (busy || n === N) return;
      n += 1; busy = true;
      cols.forEach(shift); paint();
      setTimeout(() => { busy = false; }, reducedMotion() ? 0 : 520);
      if (n === N) { ctx.complete(); ctx.unlockNext({ focus: true }); } else ctx.need(screen.needLabel);
    });
    const g = !ctx.revisit && !ctx.screen.ghost?.obvious ? ctx.ghost({ type: 'tap', steps: () => [{ el: btn }] }) : null;
    ctx.shell({ name: 'gridPost', kind: 'stage', head: { action: screen.lead || null, tools: [g ? g.button : null] },
      body: [h('div', { class: 'm7-gp', dataset: { interaction: '' } }, card, line)], feedback: false, extra: cols.map((c) => c.phone) });
    ctx.zones.setHintVisible?.(false);
    if (ctx.revisit) { cols.forEach((c) => { const mine = posts.map((p, i) => ({ img: p.img, tone: c.g.tones[i] })).reverse(); c.grid.replaceChildren(...mine.concat(c.g.cells).slice(0, 9).map(tile)); }); n = N; paint(); ctx.unlockNext({ focus: false }); }
    else { paint(); ctx.need(screen.needLabel); }
  },
  words(screen) { const all = [screen.lead, ...screen.grids.map((g) => g.name)]; return [['start', [...all, screen.labels.next, screen.labels.post, screen.lines[0]]], ['end', [...all, ...screen.grids.map((g) => g.say.at(-1)), screen.keyLine]]]; },
};
