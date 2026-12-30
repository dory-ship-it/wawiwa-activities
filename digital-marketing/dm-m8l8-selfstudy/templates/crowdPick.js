// DM M8 L8's own screen type crowdPick (B4; Noy, 29 Dec 2026: the people should change as soon as an answer is chosen, as on E5). It is the
// kit's decision with a people figure, and one thing more: choosing an answer, before Check, lights the people that the ad then reaches,
// one after another. After Check the kit's own picture of the answer takes over.
// Content: as decision, variant figure (people), and options [{ lit (how many), look (the line under the picture) }]. Look: lesson.css, l8-cp.
import { decision } from '../src/templates/decision.js?v=5df64289';

export const crowdPick = {
  ...decision,
  mount(ctx) {
    const { screen, zones } = ctx, out = decision.mount(ctx), fig = zones.main.querySelector('.w-dfig');
    if (!fig || ctx.revisit) return out;
    const people = [...fig.querySelectorAll('.w-dfig-p')], cap = fig.querySelector('.w-dfig-caption');
    fig.dataset.pick = 'true'; cap.setAttribute('aria-live', 'polite');
    zones.main.querySelectorAll('.w-opt').forEach((b) => b.addEventListener('click', () => {
      const o = screen.options.find((x) => x.id === b.dataset.id);
      if (!o || fig.dataset.state === 'after') return;
      people.forEach((p, i) => { p.dataset.reach = String(i < o.lit); }); cap.textContent = o.look;
    }));
    return out;
  },
};
