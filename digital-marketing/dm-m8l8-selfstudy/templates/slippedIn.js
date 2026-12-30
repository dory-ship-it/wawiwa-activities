// DM M8 L8's own game slippedIn (C5, "Who slipped in?"; sketch G1 seen by Noy, 28 Dec 2026, and checked by two cold readers): an
// audience that let four people in, and one of them does not belong. The learner clicks that person, then picks one change; the
// change is really run on the four, so who stays and who is stopped always follows from the boxes. Five briefs. Not scored, no clock.
// Content: briefs [{ name, brief, boxes [{ name, values, not }], people [{ img, name, note, has [values], fits }], out (index),
// how { instruction, lead }, fixes [{ id, label, boxes (after the change), reply, right }], done { instruction, lead, stopped } }],
// labels { settings, round, next, and, or, not, lost }, keyLine. `has` holds every value the person's profile matches; the rules
// are checked by planning/_content.mjs. Look: lesson.css, l8-sl.
import { h, fmt, reducedMotion } from '../src/util.js?v=5df64289';
import { spot } from './hand.js?v=5df64289';

const hits = (p, b) => b.values.some((v) => p.has.includes(v));
const getsIn = (p, boxes) => boxes.every((b) => (b.not ? !hits(p, b) : hits(p, b)));

export const slippedIn = {
  mount(ctx) {
    const { screen } = ctx, R = screen.briefs, L = screen.labels;
    let first = null;
    const forWho = h('p', {}), signs = h('div', { class: 'l8-sl-signs' }), row = h('div', { class: 'l8-sl-people' }), mid = h('div', { class: 'l8-sl-mid', 'aria-live': 'polite' });
    const count = h('p', { class: 'l8-count' });
    const heading = (t, l) => { ctx.zones.instruction.textContent = t; const s = document.querySelector('.w-main .w-head-action'); if (s) s.textContent = l; };
    const setSigns = (boxes, old) => signs.replaceChildren(...boxes.flatMap((b, i) => {
      const fresh = !!old && !old.some((o) => JSON.stringify(o) === JSON.stringify(b));
      const el = h('div', { class: 'l8-sl-sign', dataset: { fresh: String(fresh), not: String(!!b.not) } }, h('small', {}, b.not ? `${L.not} ${b.name}` : b.name), h('b', {}, b.values.join(` ${L.or} `)));
      return i ? [h('span', {}, L.and), el] : [el];
    }));
    const step = (n, t) => [h('i', { 'aria-hidden': 'true' }, String(n)), t];
    function open(k, live) {
      const r = R[k];
      count.textContent = fmt(L.round, { i: k + 1, n: R.length });
      heading(screen.instruction, screen.lead); forWho.textContent = r.brief; setSigns(r.boxes);
      const said = h('p', { class: 'l8-sl-say' }, step(1, L.find)); mid.replaceChildren(said);
      const people = r.people.map((p, i) => {
        const b = h('button', { class: 'l8-sl-p', type: 'button', dataset: { i: String(i) } }, h('img', { src: p.img, alt: '' }), h('b', {}, p.name), h('small', {}, p.note), h('em', {}));
        b.addEventListener('click', () => pick(i)); return b;
      });
      row.replaceChildren(...people); if (!first) first = people;
      if (live && !reducedMotion()) people.forEach((b, i) => b.animate([{ opacity: 0, transform: 'translateX(60px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: i * 90, fill: 'backwards', easing: 'ease-out' }));
      function pick(i) {
        if (i !== r.out) { people[i].disabled = true; people[i].dataset.state = 'fits'; said.textContent = r.people[i].fits; return; }
        people.forEach((b, j) => { b.disabled = true; b.dataset.state = j === i ? 'hit' : ''; });
        heading(r.how.instruction, r.how.lead);
        const line = h('p', { class: 'l8-sl-say' }, step(2, L.change));
        const fixes = r.fixes.map((f) => { const b = h('button', { class: 'l8-btn', type: 'button', dataset: { fix: f.id } }, f.label); b.addEventListener('click', () => run(f, b)); return b; });
        mid.replaceChildren(line, h('div', { class: 'l8-sl-fixes' }, fixes));
        fixes[0].focus({ preventScroll: true });
        function run(f, b) {
          const now = r.people.map((p) => getsIn(p, f.boxes));
          setSigns(f.boxes, r.boxes);
          people.forEach((x, j) => {
            x.dataset.state = now[j] ? (f.right ? 'ok' : j === i ? 'hit' : '') : 'stopped';
            x.lastChild.textContent = now[j] ? '' : (f.right ? r.done.stopped : L.lost);
          });
          if (!f.right) { b.disabled = true; line.textContent = f.reply; return; }
          heading(r.done.instruction, r.done.lead);
          if (k === R.length - 1) { mid.replaceChildren(h('p', { class: 'l8-key', dataset: { on: 'true' } }, screen.keyLine)); ctx.complete(); ctx.unlockNext({ focus: false }); return; }
          const go = h('button', { class: 'l8-btn l8-go', type: 'button', dataset: { action: 'nextRound' } }, fmt(L.next, { i: k + 2, name: R[k + 1].name }));
          go.addEventListener('click', () => open(k + 1, true)); mid.replaceChildren(go); go.focus({ preventScroll: true });
        }
      }
    }
    const g = !ctx.revisit ? ctx.ghost({ type: 'choice', steps: () => first.map((b) => spot(b, 0.5, 0.35)) }) : null;
    ctx.shell({ name: 'slippedIn', kind: 'stage', head: { action: screen.lead, tools: [count, g ? g.button : null] },
      body: [h('div', { class: 'l8-sl', dataset: { interaction: '' } }, h('div', { class: 'l8-sl-top' }, h('section', { class: 'l8-sl-for' }, h('h2', {}, L.for), forWho), h('section', {}, h('h2', {}, L.settings), signs)), mid, row)], feedback: false });
    ctx.zones.setHintVisible?.(false);
    open(0, false);
    if (ctx.revisit) ctx.unlockNext({ focus: false }); else ctx.need(screen.needLabel);
    return { unmount() {} };
  },
  words(screen, { opt = (l) => l } = {}) {
    return screen.briefs.map((r, i) => [`round ${i + 1}`, [screen.lead, screen.labels.for, r.brief, screen.labels.settings, ...r.boxes.flatMap((b) => [b.name, ...b.values]), ...r.people.flatMap((p) => [p.name, p.note]), ...opt(r.fixes.map((f) => f.label))]]);
  },
};
