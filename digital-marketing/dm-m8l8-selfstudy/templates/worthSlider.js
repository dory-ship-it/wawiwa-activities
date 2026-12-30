// DM M8 L8's own screen type worthSlider (A1; follows EAI M2 L5's breakEven, approved there): the price of one lead is a small
// square that never changes; the learner drags what one customer is worth and its square grows beside it, to scale by area.
// Content: lead1 { label, value }, customer { label }, slider { label }, worths [{ value, text, who, line, ok }], keyLine, needLabel.
// Next at the last stop. Look: lesson.css, l8-ws.
import { h } from '../src/util.js?v=5df64289';
import { stage8, key8, btn8 } from './stage8.js?v=5df64289';
import { slide } from './hand.js?v=5df64289';

export const worthSlider = {
  mount(ctx) {
    const { screen } = ctx, S = screen.worths, one = screen.lead1.value, max = S[S.length - 1].value, big = 250;
    const side = (v) => Math.max(10, big * Math.sqrt(v / max));
    const range = h('input', { class: 'l8-range', type: 'range', min: '0', max: String(S.length - 1), step: '1', value: ctx.revisit ? String(S.length - 1) : '0', 'aria-label': screen.slider.label });
    const lead = h('i', { class: 'l8-ws-sq', dataset: { k: 'lead' } }), cust = h('i', { class: 'l8-ws-sq', dataset: { k: 'customer' } });
    lead.style.width = lead.style.height = side(one) + 'px';
    const amount = h('b'), who = h('span'), verdict = h('p', { class: 'l8-ws-verdict', 'aria-live': 'polite' }), key = key8(screen.keyLine);
    const s = stage8(ctx, 'worthSlider', h('div', { class: 'l8-ws' },
      h('div', { class: 'l8-ws-panel', dataset: { interaction: '' } },
        h('div', { class: 'l8-ws-pic', 'aria-hidden': 'true' }, h('figure', {}, lead, h('figcaption', {}, h('span', {}, screen.lead1.label), h('b', {}, screen.lead1.text))), h('figure', {}, cust, h('figcaption', {}, h('span', {}, screen.customer.label), amount))),
        h('div', { class: 'l8-ws-side' }, h('label', {}, screen.slider.label), range, h('p', { class: 'l8-ws-who' }, who), verdict)), key), { steps: () => slide(range) });
    const paint = (user) => {
      const x = S[+range.value];
      cust.style.width = cust.style.height = side(x.value) + 'px';
      amount.textContent = x.text; who.textContent = x.who; verdict.textContent = x.line; verdict.dataset.ok = x.ok;
      range.setAttribute('aria-valuetext', x.text);
      if (+range.value === S.length - 1) { key.dataset.on = 'true'; s.finish(user); }
    };
    range.addEventListener('input', () => paint(true));
    paint(false);
    return { unmount() {} };
  },
  words(screen) { const x = screen.worths[0]; return [['slider', [screen.lead, screen.lead1.label, screen.lead1.text, screen.customer.label, screen.slider.label, x.text, x.who, x.line, screen.keyLine]]]; },
};
