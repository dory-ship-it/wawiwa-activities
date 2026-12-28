// DM M7 L3's own screen type draftCheck (G3; Noy, 28 Dec 2026, on the table it replaces: "find another way to show all this
// text"): six jobs AI starts for a marketer (slides 26, 27, 84, 85), shown as six drafts, one at a time, large, in the AI's own
// window. In each draft one part must be checked by a person before it goes out: the learner presses it, a marker runs over
// it and the check is named. Another part answers "this part is fine" and stays open. Not scored, not tracked.
// Content: instruction, lead, label (the window's title), jobs [{ id, name, pic, ask, lines [text | { src, position, name }], flag (index), check,
// why }], labels { you, fine, next, last }, keyLine, more (the tools and the rule on AI footage), needLabel. Look: lesson.css, m7-dc.
import { h, reducedMotion } from '../src/util.js?v=e7c07936';
import { glyph, icon } from '../src/icons.js?v=e7c07936';
import { barIcon, img } from './phoneViews.js?v=e7c07936';

export const draftCheck = {
  mount(ctx) {
    const { screen } = ctx;
    const J = screen.jobs, L = screen.labels;
    let k = 0, found = false;
    const steps = h('ol', { class: 'm7-dc-jobs' }, J.map((j) => h('li', { dataset: { state: '' } }, h('span', { 'aria-hidden': 'true' }, barIcon(j.pic, 22)), h('b', {}, j.name), h('i', { 'aria-hidden': 'true' }, glyph('g-check', { size: 15 })))));
    const ask = h('p', { class: 'm7-dc-ask' }), lines = h('div', { class: 'm7-dc-lines', role: 'group', 'aria-labelledby': 'w-instruction' });
    const say = h('p', { class: 'm7-dc-say', 'aria-live': 'polite' });
    const next = h('button', { class: 'w-btn w-btn-primary m7-dc-next', type: 'button', hidden: true, dataset: { action: 'nextDraft' } });
    const win = h('section', { class: 'm7-dc-win' }, h('header', {}, icon('lightning', { size: 18 }), screen.label), ask, lines, h('div', { class: 'm7-dc-foot' }, say, next));
    const paint = (done = k) => [...steps.children].forEach((li, i) => { li.dataset.state = i < done ? 'done' : i === k ? 'now' : ''; });
    function show(focus) {
      const j = J[k];
      found = false; paint(); ask.textContent = j.ask; say.replaceChildren(); say.dataset.kind = ''; next.hidden = true;
      lines.dataset.kind = j.lines[0].src ? 'pictures' : 'text';
      const btns = j.lines.map((l, i) => {
        const b = h('button', { class: 'm7-dc-line', type: 'button', dataset: { i: String(i) } }, l.src ? [img(l.src, l.position), h('span', {}, l.name)] : h('span', {}, l));
        b.addEventListener('click', () => {
          if (found || b.dataset.state === 'fine') return;
          if (i !== j.flag) { b.dataset.state = 'fine'; say.dataset.kind = 'fine'; say.textContent = L.fine; return; }
          found = true; b.dataset.state = 'found'; btns.forEach((x) => x.setAttribute('aria-disabled', 'true'));
          say.dataset.kind = 'found'; say.replaceChildren(h('b', {}, L.you + ' ' + j.check), ' ' + j.why);
          paint(k + 1); next.hidden = false; next.textContent = k < J.length - 1 ? L.next : L.last; next.focus({ preventScroll: true });
        });
        return b;
      });
      lines.replaceChildren(...btns);
      if (!reducedMotion()) btns.forEach((b, i) => b.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 260, delay: 90 * i, fill: 'backwards', easing: 'ease-out' }));
      if (focus) btns[0].focus({ preventScroll: true });
      ctx.need(screen.needLabel);
    }
    function end(live) {
      paint(J.length); win.dataset.end = 'true'; next.hidden = true;
      ask.textContent = ''; say.replaceChildren();
      lines.dataset.kind = 'end';
      lines.replaceChildren(h('p', { class: 'm7-dc-key' }, screen.keyLine), h('ul', {}, J.map((j) => h('li', {}, barIcon(j.pic, 20), h('span', {}, j.check)))), h('p', { class: 'm7-dc-more' }, screen.more));
      if (live) ctx.complete();
      ctx.unlockNext({ focus: live });
    }
    next.addEventListener('click', () => { k += 1; if (k < J.length) show(true); else end(true); });
    const g = !ctx.revisit ? ctx.ghost({ type: 'choice', steps: () => [...lines.children].slice(0, 3).map((el) => ({ el, sweep: true })) }) : null;
    ctx.shell({ name: 'draftCheck', kind: 'stage', head: { action: screen.lead || null, tools: [g ? g.button : null] }, body: [h('div', { class: 'm7-dc', dataset: { interaction: '' } }, steps, win)], feedback: false });
    ctx.zones.setHintVisible?.(false);
    if (ctx.revisit) { k = J.length; end(false); } else show(false);
  },
  words(screen) { const all = [screen.lead, screen.label, ...screen.jobs.map((j) => j.name)]; return [...screen.jobs.map((j) => [j.id, [...all, j.ask, ...j.lines.map((l) => l.name || l), screen.labels.you, j.check, j.why]]), ['end', [...all, screen.keyLine, screen.more, ...screen.jobs.map((j) => j.check)]]]; },
};
