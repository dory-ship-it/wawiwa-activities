// DM M7 L3's own screen type draftCheck (G3; Noy, 28 Dec 2026, on the table it replaces: "find another way to show all this
// text"): six jobs AI starts for a marketer (slides 26, 27, 84, 85), shown as six drafts, one at a time, large, in the AI's own
// window. In each draft one part must be checked by a person before it goes out: the learner presses it, a marker runs over
// it and the check is named. Another part answers "this part is fine" and stays open. Not scored, not tracked.
// Content: instruction, lead, label (the window's title), jobs [{ id, name, pic, ask, lines [text | { src, position, name }], flag (index), check,
// why }], labels { you, fine, next, last }, keyLine, more (the tools and the rule on AI footage), needLabel. Look: lesson.css, m7-dc.
import { h, reducedMotion } from '../src/util.js?v=3e5b393c';
import { glyph, icon } from '../src/icons.js?v=3e5b393c';
import { barIcon, img } from './phoneViews.js?v=3e5b393c';

export const draftCheck = {
  mount(ctx) {
    const { screen, ui, zones } = ctx;
    const J = screen.jobs, L = screen.labels;
    let k = 0, found = false;
    const steps = h('ol', { class: 'm7-dc-jobs' }, J.map((j) => h('li', { dataset: { state: '' } }, h('span', { 'aria-hidden': 'true' }, barIcon(j.pic, 22)), h('b', {}, j.name), h('i', { 'aria-hidden': 'true' }, glyph('g-check', { size: 15 })))));
    const ask = h('p', { class: 'm7-dc-ask' }), lines = h('div', { class: 'm7-dc-lines', role: 'group', 'aria-labelledby': 'w-instruction' });
    const on = () => { k += 1; if (k < J.length) show(true); else end(true); };
    const win = h('section', { class: 'm7-dc-win' }, h('header', {}, icon('lightning', { size: 18 }), screen.label), ask, lines, h('div', { class: 'm7-dc-foot' }, zones.band));
    const paint = (done = k) => [...steps.children].forEach((li, i) => { li.dataset.state = i < done ? 'done' : i === k ? 'now' : ''; });
    function show(focus) {
      const j = J[k];
      found = false; paint(); ask.textContent = j.ask; zones.setFeedback({ state: 'idle' });
      lines.dataset.kind = j.lines[0].src ? 'pictures' : 'text';
      const btns = j.lines.map((l, i) => {
        const b = h('button', { class: 'm7-dc-line', type: 'button', dataset: { i: String(i) } }, l.src ? [img(l.src, l.position), h('span', {}, l.name)] : h('span', {}, l));
        b.addEventListener('click', () => {
          if (found || b.dataset.state === 'fine') return;
          if (i !== j.flag) { b.dataset.state = 'fine'; zones.setFeedback({ state: 'wrong', verdict: ui.feedback.wrongPrefix, text: L.fine }); return; }
          found = true; b.dataset.state = 'found'; btns.forEach((x) => x.setAttribute('aria-disabled', 'true'));
          paint(k + 1);
          zones.setFeedback({ state: 'correct', text: `${L.you} ${j.check} ${j.why}`, actions: [{ id: 'nextDraft', label: k < J.length - 1 ? L.next : L.last, onClick: on }] })?.focus({ preventScroll: true });
        });
        return b;
      });
      lines.replaceChildren(...btns);
      if (!reducedMotion()) btns.forEach((b, i) => b.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 260, delay: 90 * i, fill: 'backwards', easing: 'ease-out' }));
      if (focus) btns[0].focus({ preventScroll: true });
      ctx.need(screen.needLabel);
    }
    function end(live) {
      paint(J.length); win.dataset.end = 'true'; zones.setFeedback({ state: 'idle' });
      ask.textContent = '';
      lines.dataset.kind = 'end';
      lines.replaceChildren(h('p', { class: 'm7-dc-key' }, screen.keyLine), h('ul', {}, J.map((j) => h('li', {}, barIcon(j.pic, 20), h('span', {}, j.check)))), h('p', { class: 'm7-dc-more' }, screen.more));
      if (live) ctx.complete();
      ctx.unlockNext({ focus: live });
    }
    const g = !ctx.revisit && !ctx.screen.ghost?.obvious ? ctx.ghost({ type: 'choice', steps: () => [...lines.children].slice(0, 3).map((el) => ({ el, sweep: true })) }) : null;
    ctx.shell({ name: 'draftCheck', kind: 'stage', head: { action: screen.lead || null, tools: [g ? g.button : null] }, body: [h('div', { class: 'm7-dc', dataset: { interaction: '' } }, steps, win)], feedback: false });
    ctx.zones.setHintVisible?.(false);
    if (ctx.revisit) { k = J.length; end(false); } else show(false);
  },
  words(screen) { const all = [screen.lead, screen.label, ...screen.jobs.map((j) => j.name)]; return [...screen.jobs.map((j) => [j.id, [...all, j.ask, ...j.lines.map((l) => l.name || l), screen.labels.you, j.check, j.why]]), ['end', [...all, screen.keyLine, screen.more, ...screen.jobs.map((j) => j.check)]]]; },
};
