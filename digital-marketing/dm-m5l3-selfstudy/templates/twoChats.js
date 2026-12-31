// DM M5 L3's own screen type twoChats (E1a; Noy's round 2, 22 Dec 2026: "maybe one more interesting background, a screen or a
// nice chat"). One question, sent once to two assistants whose windows stand side by side over an evening desk; both write
// their answer at the same time, a line at a time. Then the key line, Next. Reduced motion: both answers at once. Not tracked.
// Content: ask, send, chats [{ id, app, tone (light | mint), lead, chips [], lines [{ lead, text }], sum }], mark, keyLine,
// needLabel. Look: lesson.css, m5-tc.
import { h, reducedMotion } from '../src/util.js?v=29cc3d27';
import { spot } from './hand.js?v=29cc3d27';
import { icon } from '../src/icons.js?v=29cc3d27';

export const twoChats = {
  mount(ctx) {
    const { screen, ui } = ctx;
    const timers = [];
    const send = h('button', { class: 'm5-btn', type: 'button', dataset: { action: 'send' } }, h('span', {}, screen.send), icon('arrow-right', { size: 20 }));
    const wins = screen.chats.map((c) => {
      const bits = [h('p', { class: 'm5-tc-lead' }, c.lead), ...(c.chips || []).map((t) => h('span', { class: 'm5-tc-chip' }, t)),
        ...(c.lines || []).map((l) => h('p', { class: 'm5-tc-line' }, h('b', {}, l.lead + ' '), l.text)), h('p', { class: 'm5-tc-sum' }, c.sum)];
      const body = h('div', { class: 'm5-tc-body' });
      return { bits, body, el: h('section', { class: 'm5-tc-win', dataset: { tone: c.tone } }, h('h2', {}, h('i', { 'aria-hidden': 'true' }, c.tone === 'mint' ? '◍' : '✦'), c.app), body) };
    });
    const key = h('p', { class: 'm5-key', hidden: true }, screen.keyLine);
    function end(live) { key.hidden = false; if (live) ctx.complete(); ctx.unlockNext({ focus: live }); }
    send.addEventListener('click', () => {
      send.hidden = true; scene.dataset.sent = 'true';
      if (reducedMotion()) { wins.forEach((w) => w.body.replaceChildren(...w.bits)); end(true); return; }
      let longest = 0;
      wins.forEach((w) => {
        w.body.replaceChildren(h('span', { class: 'm5-tc-wait', 'aria-hidden': 'true' }, h('i'), h('i'), h('i')));
        w.bits.forEach((b, i) => { const t = 900 + i * 330; longest = Math.max(longest, t); timers.push(setTimeout(() => { if (!i) w.body.replaceChildren(); b.classList.add('m5-in'); w.body.append(b); }, t)); });
      });
      timers.push(setTimeout(() => end(true), longest + 500));
    });
    const scene = h('div', { class: 'm5-tc', dataset: { interaction: '', sent: String(!!ctx.revisit) } },
      h('div', { class: 'm5-tc-ask' }, h('p', {}, screen.ask), send), h('div', { class: 'm5-tc-pair', 'aria-live': 'polite' }, wins.map((w) => w.el)));
    const g = !ctx.revisit && !ctx.screen.ghost?.obvious ? ctx.ghost({ type: 'send', steps: () => [spot(send, 0.92, 0.75)] }) : null;
    ctx.shell({ name: 'twoChats', head: { context: screen.context || null, action: screen.lead || null, tools: [g ? g.button : null] }, body: [scene, h('div', { class: 'm5-tc-foot' }, key, h('p', { class: 'm5-mark' }, screen.mark))], feedback: false });
    ctx.zones.setHintVisible?.(false);
    if (ctx.revisit) { send.hidden = true; wins.forEach((w) => w.body.replaceChildren(...w.bits)); end(false); } else ctx.need(screen.needLabel || ui.footer.need?.default);
    return { unmount() { timers.forEach(clearTimeout); } };
  },
  words(screen) { return [['end', [screen.context, screen.ask, ...screen.chats.flatMap((c) => [c.app, c.lead, c.sum]), screen.keyLine]]]; },
};
