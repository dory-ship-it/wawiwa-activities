// DM M7 L3's own screen type tagPick (E3; the logic of DM M4 L1's searchTerms, two checks): the caption of a Reel and a
// tray of hashtags. A chosen tag joins the end of the caption; screen.max at most, or "no tags", which clears the others.
// The first Check keeps the right tags and sends the others back, each with its own reason; the second is the answer.
// Right = every chosen tag is a right one (none is right too). Tracking: one choice, the FINAL tags as letters ("a,c").
// Content: post { photo, position, alt, name, caption, label }, options [{ id, label, correct, none, feedback }], max, trayLabel,
// countLabel, checkLabel, lockedLabel, retry, feedbackCorrect, feedbackShown. Look: lesson.css, m7-tp.
import { h, fmt } from '../src/util.js?v=34a369fe';
import { letter } from '../src/tracking/index.js?v=34a369fe';
import { checkButton } from '../src/templates/decision.js?v=34a369fe';

import { img } from './phoneViews.js?v=34a369fe';

export const tagPick = {
  mount(ctx) {
    const { screen, ui, zones } = ctx;
    const T = screen.options, P = screen.post, trackingId = screen.tracking[0].id;
    const on = new Set();
    let checks = 0, over = false;
    const line = h('span', { class: 'm7-tp-tags' });
    const count = h('p', { class: 'm7-tp-count', 'aria-live': 'polite' });
    const chips = T.map((t) => {
      const why = h('small', { hidden: true }, t.feedback);
      const b = h('button', { class: 'm7-tp-chip', type: 'button', 'aria-pressed': 'false', dataset: { id: t.id } }, h('b', {}, t.label), why);
      b.addEventListener('click', () => {
        if (over || b.dataset.state) return;
        if (on.has(t.id)) on.delete(t.id);
        else if (t.none) { on.clear(); on.add(t.id); } else {
          T.filter((x) => x.none).forEach((x) => on.delete(x.id));
          if (on.size >= screen.max) return;
          on.add(t.id);
        }
        sync();
      });
      return { t, b, why };
    });
    const check = checkButton(ui, screen.checkLabel, () => doCheck(), screen.lockedLabel);
    function sync() {
      const tags = T.filter((t) => on.has(t.id) && !t.none);
      chips.forEach(({ t, b }) => { b.setAttribute('aria-pressed', String(on.has(t.id))); b.dataset.full = String(tags.length >= screen.max && !on.has(t.id) && !t.none); });
      line.replaceChildren(...tags.map((t) => h('b', {}, ' ' + t.label)));
      count.textContent = fmt(screen.countLabel, { n: tags.length, max: screen.max });
      check.disabled = over || !on.size;
    }
    function doCheck() {
      if (over || !on.size) return;
      checks += 1;
      const bad = chips.filter((c) => on.has(c.t.id) && !c.t.correct && !c.t.none);
      if (bad.length && checks < 2) {
        bad.forEach((c) => { on.delete(c.t.id); c.b.dataset.state = 'out'; c.b.setAttribute('aria-disabled', 'true'); c.why.hidden = false; });
        ctx.secondTry?.(); zones.setFeedback({ state: 'wrong', verdict: ui.feedback.tryAgain, text: screen.retry });
        sync();
        chips.find((c) => !c.b.dataset.state)?.b.focus({ preventScroll: true });
        return;
      }
      finish([...on], !bad.length, true);
    }
    function finish(picked, clean, live) {
      over = true;
      if (!clean) { on.clear(); T.filter((t) => t.correct).forEach((t) => on.add(t.id)); }
      chips.forEach((c) => {
        const rest = c.t.none && !on.has(c.t.id); // "no tags", not chosen: neither right nor wrong here
        c.b.dataset.state = rest ? 'rest' : c.t.correct || c.t.none ? 'in' : 'out';
        c.b.setAttribute('aria-disabled', 'true'); c.why.hidden = !!rest;
      });
      sync(); check.hidden = true;
      if (live) ctx.answer({ trackingId, response: T.map((t, i) => (picked.includes(t.id) ? letter(i) : null)).filter(Boolean).join(','), result: clean ? 'correct' : 'wrong' });
      zones.setFeedback(clean ? { state: 'correct', text: T.some((t) => t.none && picked.includes(t.id)) ? screen.feedbackNone : screen.feedbackCorrect } : { state: 'wrong', verdict: ui.feedback.revealed, text: screen.feedbackShown });
      ctx.complete();
      ctx.unlockNext({ focus: !!live });
    }
    const g = !ctx.revisit && !ctx.screen.ghost?.obvious ? ctx.ghost({ type: 'choice', steps: () => [{ el: chips[0].b, sweep: true }] }) : null;
    ctx.shell({ name: 'tagPick', kind: 'stage', head: { context: screen.context || null, action: screen.lead || null, tools: [g ? g.button : null] }, feedback: false,
      body: [h('div', { class: 'm7-tp', dataset: { interaction: '' } },
        h('div', { class: 'm7-tp-post' }, img(P.photo, P.position, '', P.alt), h('div', {}, h('small', {}, P.label), h('p', {}, h('b', {}, P.name + ' '), P.caption, line), count)),
        h('div', { class: 'm7-tp-side' }, h('h2', {}, screen.trayLabel), h('div', { class: 'm7-tp-tray', role: 'group', 'aria-label': screen.trayLabel }, chips.map((c) => c.b)),
          h('div', { class: 'w-float m7-tp-fb' }, zones.band)))], extra: h('div', { class: 'w-check-dock' }, check) });
    zones.setHintVisible?.(false);
    zones.setFeedback({ state: 'hint', text: screen.hint });
    sync();
    if (ctx.revisit) {
      const a = ctx.firstAnswer?.(trackingId), wrong = a?.result === 'wrong';
      const ids = String(a?.response || 'a,b,c').split(',').map((l) => T[l.charCodeAt(0) - 97]?.id).filter(Boolean);
      if (!wrong) ids.forEach((x) => on.add(x));
      finish(ids, !wrong, false);
    } else ctx.need(screen.needLabel || ui.footer.need?.default);
    return { unmount() {} };
  },
  words(screen, { opt = (l) => l } = {}) { return [['start', [screen.context, screen.lead, screen.post.label, screen.post.name, screen.post.caption, screen.trayLabel, screen.countLabel, ...opt(screen.options.map((o) => o.label))]]]; },
};
