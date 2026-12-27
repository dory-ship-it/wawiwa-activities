// DM M7 L3's own screen type gridPost (D2; sketch D2 approved by Noy, 27 Dec 2026): three finished grids side by side; the
// learner posts one photo at a time and every grid moves on by one place, so a pattern breaks and comes whole again only
// when its series is complete (slide 50: rows and diagonals at two posts a month). Not tracked.
// Content: context, instruction, lead, grids [{ id, name, cells (nine), queue (the posts, first posted first), whole [bool per
// step, step 0 first] }], months [{ name, days, posts [day] }], labels { post, next, whole, broken, tally and tallyBroken ({n} posts of {t} that left the pattern whole, or broken) },
// lines [one per step], keyLine. Look: lesson.css, m7-gp.
import { h, fmt, reducedMotion } from '../src/util.js?v=b6fa0daa';
import { tile } from './photoGrid.js?v=b6fa0daa';

export const gridPost = {
  mount(ctx) {
    const { screen } = ctx;
    const L = screen.labels, N = screen.grids[0].queue.length;
    let n = 0, busy = false;
    const cols = screen.grids.map((g) => {
      const grid = h('div', { class: 'm7-grid', 'aria-hidden': 'true' }, g.cells.map(tile));
      const tag = h('span', { class: 'm7-gp-tag', dataset: { off: 'true' } }, '\u00a0');
      const el = h('section', { class: 'm7-gp-card', dataset: { id: g.id, state: '' } }, grid, h('div', { class: 'm7-gp-cap' }, h('b', {}, g.name), tag));
      return { g, grid, tag, el };
    });
    const posts = screen.months.flatMap((m, k) => m.posts.map((d) => [k, d]));
    const cal = screen.months.map((m) => h('div', { class: 'm7-gp-month' }, h('small', {}, m.name), h('div', {}, Array.from({ length: m.days }, () => h('i')))));
    const line = h('p', { class: 'm7-gp-line', 'aria-live': 'polite' }, screen.lines[0]);
    const btn = h('button', { class: 'w-btn w-btn-primary m7-gp-post', type: 'button', dataset: { action: 'post' } }, L.post);

    function paint() {
      cols.forEach(({ g, tag, el }) => {
        const ok = g.whole[n];
        el.dataset.state = !n ? '' : n === N ? (g.whole.every(Boolean) ? 'whole' : 'mixed') : ok ? 'whole' : 'broken';
        tag.dataset.off = String(n === 0);
        const kept = g.whole.slice(1).filter(Boolean).length;
        tag.textContent = n === N ? (kept === N ? fmt(L.tally, { n: kept, t: N }) : fmt(L.tallyBroken, { n: N - kept, t: N })) : ok ? L.whole : L.broken;
      });
      posts.forEach(([k, d], i) => { cal[k].querySelectorAll('i')[d - 1].dataset.on = String(i < n); });
      line.textContent = n === N ? screen.keyLine : screen.lines[n];
      line.dataset.key = String(n === N);
      btn.textContent = n ? L.next : L.post;
      btn.hidden = n === N;
    }
    function shift({ g, grid }) {
      const old = [...grid.children], at = old.map((t) => t.getBoundingClientRect());
      const k = grid.getBoundingClientRect().width / grid.offsetWidth || 1;
      const fresh = tile(g.queue[n - 1]);
      grid.prepend(fresh);
      old[8].remove();
      if (reducedMotion()) return;
      fresh.animate([{ opacity: 0, transform: 'scale(.5)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
      old.slice(0, 8).forEach((t, i) => { const b = t.getBoundingClientRect(); t.animate([{ transform: `translate(${(at[i].left - b.left) / k}px, ${(at[i].top - b.top) / k}px)` }, { transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.3,.7,.2,1)' }); });
    }
    btn.addEventListener('click', () => {
      if (busy || n === N) return;
      n += 1; busy = true;
      cols.forEach(shift); paint();
      setTimeout(() => { busy = false; }, reducedMotion() ? 0 : 420);
      if (n === N) { ctx.complete(); ctx.unlockNext({ focus: true }); } else ctx.need(screen.needLabel);
    });
    const g = !ctx.revisit ? ctx.ghost({ type: 'tap', steps: () => [{ el: btn }] }) : null;
    ctx.shell({ name: 'gridPost', kind: 'stage', head: { context: screen.context || null, action: screen.lead || null, tools: [g ? g.button : null] },
      body: [h('div', { class: 'm7-gp', dataset: { interaction: '' } }, cols.map((c) => c.el), h('div', { class: 'm7-gp-side' }, h('div', { class: 'm7-gp-cal', 'aria-hidden': 'true' }, cal), btn, line))], feedback: false });
    ctx.zones.setHintVisible?.(false);
    if (ctx.revisit) { cols.forEach(({ g: x, grid }) => grid.replaceChildren(...[...x.queue].reverse().concat(x.cells).slice(0, 9).map(tile))); n = N; paint(); ctx.unlockNext({ focus: false }); }
    else { paint(); ctx.need(screen.needLabel); }
  },
  words(screen) { const all = [screen.context, screen.lead, ...screen.grids.map((g) => g.name)]; return [['start', [...all, screen.labels.post, screen.lines[0]]], ['end', [...all, screen.keyLine]]]; },
};
