// What this lesson's own screens share: the frame with one line under the heading (say() changes it and tells a screen reader),
// the key line, a button. A screen with a hand gets "Show me how".
import { h } from '../src/util.js?v=86810be0';

export const key8 = (text) => h('p', { class: 'l8-key', dataset: { on: 'false' } }, text);
export const btn8 = (label, cls = '', data = {}) => h('button', { class: ('l8-btn ' + cls).trim(), type: 'button', dataset: data }, label);
export function stage8(ctx, name, body, { steps = null, kind = 'stage' } = {}) {
  const { screen, zones } = ctx;
  const live = h('p', { class: 'w-sr-only', 'aria-live': 'polite' });
  const g = steps && !ctx.revisit && !ctx.screen.ghost?.obvious ? ctx.ghost({ type: 'choice', steps }) : null;
  ctx.shell({ name, kind, head: { action: screen.lead, tools: [g ? g.button : null] }, body: [body, live], feedback: false });
  document.querySelector('.w-main').dataset.l8 = 'true';
  zones.setHintVisible?.(false);
  if (!ctx.revisit) ctx.need(screen.needLabel);
  const line = () => document.querySelector('.w-main .w-head-action');
  let done = false;
  return {
    say(text) { const s = line(); if (s) s.textContent = text; live.textContent = text; },
    title(text) { zones.instruction.textContent = text; },
    finish(user, focus = false) { if (done) return; done = true; if (user) ctx.complete(); ctx.unlockNext({ focus }); },
  };
}
