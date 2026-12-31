// DM M8 L1's own screen type weekGame (G1, "Your first week"; sketch G1 approved by Noy, 27 Dec 2026): the first seven days of a
// campaign (slides 39, 40). Each day a cost lands and the client writes. Leave it running, and the count goes on; edit the ad, and
// it starts from 0. At the 50th lead the cost has settled. The learner may then play the other way. Not scored, no clock.
// Content: context, instruction, lead, goal (50), client { name, img }, days [{ cost, leads, say [] }], quiet (from this day on the
// rest of the week runs by itself), labels { count, day, leave, edit, restart, other, learning, again, learned }, edited { instruction,
// lead, say [], line }, final { instruction, lead, say [], line, both }. Look: lesson.css, m8-wg.
import { h, fmt, reducedMotion } from '../src/util.js?v=76c1da86';
import { spot } from './hand.js?v=76c1da86';
import { iphone } from './iphone.js?v=76c1da86';

export const weekGame = {
  mount(ctx) {
    const { screen } = ctx;
    const D = screen.days, L = screen.labels, top = Math.max(...D.map((d) => d.cost));
    let day = 0, timer = 0, won = false, edits = 0, dead = false;
    const chat = h('div', { class: 'm8-wg-msgs', 'aria-live': 'polite' });
    const count = h('b', {}), tag = h('em', {}), fill = h('i');
    const cols = D.map((_, i) => h('li', { dataset: { state: '' } }, h('span', {}, fmt(L.day, { n: i + 1 })), h('div', {}, h('strong', {}), h('u', {}))));
    const acts = h('div', { class: 'm8-wg-acts' });
    const leads = (n) => D.slice(0, n).reduce((s, d) => s + d.leads, 0);
    const btn = (text, action, cls, fn) => { const b = h('button', { class: `w-btn ${cls} m8-wg-btn`, type: 'button', dataset: { action } }, text); b.addEventListener('click', fn); return b; };
    const heading = (title, lead) => { ctx.zones.instruction.textContent = title; const s = document.querySelector('.w-main .w-head-action'); if (s) s.textContent = lead; };
    const say = (list) => {
      chat.replaceChildren(...list.map((t) => h('p', {}, t)));
      if (!reducedMotion()) [...chat.children].forEach((p, i) => p.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 300, delay: 350 + i * 450, fill: 'backwards', easing: 'ease-out' }));
    };
    const total = (n, state) => { count.textContent = String(n); fill.style.width = Math.min(100, (100 * n) / screen.goal) + '%'; tag.textContent = L[state]; tag.dataset.state = state; };
    function column(i, state) {
      const c = cols[i], d = D[i], bar = c.querySelector('u'), cost = c.querySelector('strong');
      c.dataset.state = state;
      cost.textContent = state ? '$' + d.cost : ''; bar.style.height = state ? `${Math.round((78 * d.cost) / top)}px` : '0';
    }
    function show(n) { // day n (1 to 7) has just closed
      day = n; cols.forEach((_, i) => column(i, i < n - 1 ? 'past' : i === n - 1 ? 'now' : ''));
      total(leads(n), 'learning');
      if (n === D.length) { win(true); return; }
      if (n >= screen.quiet) { if (D[n - 1].say) say(D[n - 1].say); acts.replaceChildren(h('p', { class: 'm8-wg-line' }, screen.running)); timer = setTimeout(() => { if (!dead) show(n + 1); }, reducedMotion() ? 250 : 1100); return; }
      say(D[n - 1].say);
      const leave = btn(L.leave, 'leave', 'm8-wg-choice', () => show(n + 1)), edit = btn(D[n - 1].edit || L.edit, 'edit', 'm8-wg-choice', reset);
      acts.replaceChildren(leave, edit);
    }
    function reset() {
      const lost = leads(day); edits += 1;
      cols.forEach((_, i) => { if (i < day) column(i, 'lost'); });
      total(0, 'again'); say(screen.edited.say); heading(screen.edited.instruction, screen.edited.lead);
      const go = btn(L.restart, 'restart', 'w-btn-primary', () => { heading(screen.instruction, screen.lead); show(1); });
      acts.replaceChildren(go, h('p', { class: 'm8-wg-line', dataset: { tone: 'warn' } }, fmt(screen.edited.line, { n: lost })));
      go.focus({ preventScroll: true });
    }
    function win(live) {
      total(screen.goal, 'learned'); say(screen.final.say); heading(screen.final.instruction, screen.final.lead);
      const other = btn(L.other, 'other', 'm8-wg-choice', () => { heading(screen.instruction, screen.lead); show(1); });
      acts.replaceChildren(other, h('p', { class: 'm8-wg-line', dataset: { tone: 'ok' } }, edits ? screen.final.both : screen.final.line));
      if (!won) { won = true; if (live) ctx.complete(); ctx.unlockNext({ focus: false }); }
    }
    const g = !ctx.revisit && !ctx.screen.ghost?.obvious ? ctx.ghost({ type: 'choice', steps: () => [...acts.querySelectorAll('button')].map((b) => spot(b)) }) : null;
    ctx.shell({ name: 'weekGame', kind: 'stage', head: { context: screen.context || null, action: screen.lead || null, tools: [g ? g.button : null] },
      body: [h('div', { class: 'm8-wg', dataset: { interaction: '' } },
        iphone([h('div', { class: 'm8-wg-by' }, h('img', { src: screen.client.img, alt: '' }), h('b', {}, screen.client.name)), chat], { cls: 'm8-wg-phone' }).el,
        h('div', { class: 'm8-wg-board' }, h('div', { class: 'm8-wg-count' }, count, h('span', {}, L.count), tag), h('div', { class: 'm8-wg-bar', 'aria-hidden': 'true' }, fill), L.chart ? h('p', { class: 'm8-wg-chart' }, L.chart) : null, h('ol', { class: 'm8-wg-days' }, cols), acts))], feedback: false });
    ctx.zones.setHintVisible?.(false);
    if (ctx.revisit) { day = D.length; D.forEach((_, i) => column(i, i === day - 1 ? 'now' : 'past')); win(false); }
    else { show(1); ctx.need(screen.needLabel); }
    return { unmount() { dead = true; clearTimeout(timer); } };
  },
  words(screen, { opt = (l) => l } = {}) {
    const L = screen.labels, all = [screen.context, L.count];
    return [...screen.days.filter((d) => d.say).map((d, i) => [`day ${i + 1}`, [...all, screen.lead, ...d.say, ...opt([L.leave, L.edit])]]), ['edited', [...all, screen.edited.lead, ...screen.edited.say, screen.edited.line]], ['end', [...all, screen.final.lead, ...screen.final.say, screen.final.both]]];
  },
};
