// DM M8 L8's own screen type draftCheck (C7; Noy, 28 Dec 2026: another interaction for all this text, not the table that opens). The
// learner's seven drafts, one at a time: the brief, one way to build it as audience boxes with the must marked, and one question about
// their own draft. At the end the screen lists what is left to fix. Not scored, nothing is stored.
// Content: briefs [{ name, brief, forecast, boxes [{ name, values [], not, must }], ask }], labels, keyLine, needLabel. Look: lesson.css, l8-dc.
import { h, reducedMotion } from '../src/util.js?v=86810be0';
import { glyph } from '../src/icons.js?v=86810be0';
import { stage8, btn8 } from './stage8.js?v=86810be0';

export const draftCheck = {
  mount(ctx) {
    const { screen } = ctx, B = screen.briefs, L = screen.labels, got = {};
    let at = 0;
    const label = (x) => (x.not ? `${L.not} ${x.name.toLowerCase()}` : x.name), values = (x) => x.values.join(` ${L.or} `);
    const tabs = B.map((b, i) => { const t = h('button', { class: 'l8-dc-tab', type: 'button', dataset: { i: String(i), state: '' } }, h('i', { 'aria-hidden': 'true' }, String(i + 1)), h('span', {}, b.name)); t.addEventListener('click', () => show(i, true)); return t; });
    const h2 = h('h2', { tabindex: '-1' }), build = h('h3', {}), signs = h('div', { class: 'l8-dc-signs' }), ask = h('p', { class: 'l8-dc-ask' });
    const yes = btn8(L.yes, '', { got: 'yes' }), fix = btn8(L.fix, '', { got: 'fix' });
    const card = h('section', { class: 'l8-dc-card' }, h2, build, signs, h('div', { class: 'l8-dc-q', dataset: { interaction: '' } }, ask, h('div', {}, yes, fix)));
    const end = h('section', { class: 'l8-dc-card l8-dc-end', hidden: true });
    const s = stage8(ctx, 'draftCheck', h('div', { class: 'l8-dc' }, h('nav', { 'aria-label': L.list }, tabs), card, end));
    const mark = () => tabs.forEach((t, i) => { t.setAttribute('aria-current', String(i === at && !card.hidden)); t.dataset.state = got[i] || ''; t.firstChild.replaceChildren(...(got[i] === 'yes' ? [glyph('g-check', { size: 16 })] : [String(i + 1)])); });
    function show(i, user) {
      at = i; const b = B[i]; card.hidden = false; end.hidden = true;
      h2.textContent = b.brief; build.textContent = L.build.replace('{n}', b.forecast); ask.textContent = b.ask;
      signs.replaceChildren(...b.boxes.flatMap((x, k) => { const el = h('div', { class: 'l8-dc-sign', dataset: { must: String(!!x.must) } }, h('small', {}, label(x)), h('b', {}, values(x)), x.must ? h('em', {}, L.must) : null); return k ? [h('span', {}, L.and), el] : [el]; }));
      yes.setAttribute('aria-pressed', String(got[i] === 'yes')); fix.setAttribute('aria-pressed', String(got[i] === 'fix'));
      mark(); if (user) h2.focus({ preventScroll: true });
      if (user && !reducedMotion()) card.animate([{ opacity: 0, transform: 'translateX(24px)' }, { opacity: 1, transform: 'none' }], { duration: 280, easing: 'ease-out' });
    }
    function answer(v) {
      got[at] = v;
      const next = B.findIndex((_, i) => !got[i]);
      if (next >= 0) show(next, true); else finish(true);
    }
    function finish(user) {
      const bad = B.filter((_, i) => got[i] === 'fix');
      card.hidden = true; end.hidden = false; mark();
      s.title(bad.length ? (bad.length > 1 ? L.endFix.replace('{n}', bad.length) : L.endOne) : L.endAll); s.say(bad.length ? L.sayFix : L.sayAll);
      end.replaceChildren(h('p', { class: 'l8-dc-sum' }, h('b', {}, L.kept.replace('{n}', B.length - bad.length).replace('{all}', B.length)), L.keptLine),
        ...[h('h3', {}, bad.length ? L.toFix : L.allMusts), h('ul', { dataset: { ok: String(!bad.length) } }, (bad.length ? bad : B).map((b) => { const m = b.boxes.find((x) => x.must); return h('li', {}, h('b', {}, b.name), h('span', {}, `${label(m)}: ${values(m)}`)); }))], h('p', { class: 'l8-dc-line' }, screen.keyLine));
      s.finish(user, user);
    }
    yes.addEventListener('click', () => answer('yes')); fix.addEventListener('click', () => answer('fix'));
    if (ctx.revisit) { B.forEach((_, i) => { got[i] = 'yes'; }); finish(false); } else show(0, false);
    return { unmount() {} };
  },
  words(screen) { const b = screen.briefs[0]; return [['brief', [screen.lead, ...screen.briefs.map((x) => x.name), b.brief, screen.labels.build, ...b.boxes.flatMap((x) => [x.name, ...x.values]), b.ask, screen.labels.yes, screen.labels.fix]]]; },
};
