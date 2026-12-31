// DM M4 L1's own screen type pageMarks (E3; in place of a flags map, Noy 14 Dec 2026, CRK-20 and LAY-41: the task happens
// on the real page where a page builder does it): the deck's capture of Clearview's landing page (s61, the full page) in a
// browser window that scrolls; beside it, what the ads say. The learner marks the places that break the ads' promise (a
// click puts a numbered pin; a click on a pin takes it back); "Send the fixes" is the Check, locked until screen.pick
// places are marked. Two checks (the kit's default): the first keeps the right pins and takes the wrong ones back; the
// second (or a clean first) shows every right place with the review's own label (s62). Tracking: one choice interaction,
// the marked places as letters in content order (screen.options mirror the spots for the check's key).
// Content: page { src, width, height, url, tab, alt }, spots [{ id, label, box [x, y, w, h] (page px), correct, name }],
// ads { kicker, lines [] }, pick, checkLabel, lockedLabel, countLabel, retry, feedbackCorrect, shownLabel, note.
// Look: lesson.css, m4-pm.
import { h, fmt } from '../src/util.js?v=8c3c0268';
import { checkButton } from '../src/templates/decision.js?v=8c3c0268';
import { groupSteps } from '../src/ghost.js?v=8c3c0268';

export const pageMarks = {
  mount(ctx) {
    const { screen, ui, zones } = ctx;
    const P = screen.page;
    const pick = screen.pick || 4;
    let checks = 0, over = false;
    const marked = [];
    const live = h('span', { class: 'w-sr-only', 'aria-live': 'polite' });
    const img = h('img', { class: 'm4-pm-img', src: P.src, alt: P.alt || '' });
    const count = h('b', { class: 'm4-pm-count' });
    const check = checkButton(ui, screen.checkLabel, () => doCheck(), screen.lockedLabel);
    const spots = screen.spots.map((s) => {
      const [x, y, w, hh] = s.box;
      const pin = h('span', { class: 'm4-pm-pin', 'aria-hidden': 'true' });
      const tag = h('span', { class: 'm4-pm-tag', hidden: true }, s.label || '');
      const b = h('button', { class: 'm4-pm-spot', type: 'button', 'aria-pressed': 'false', 'aria-label': s.name, dataset: { id: s.id } }, pin, tag);
      Object.assign(b.style, { left: (x / P.width * 100) + '%', top: (y / P.height * 100) + '%', width: (w / P.width * 100) + '%', height: (hh / P.height * 100) + '%' });
      b.addEventListener('click', () => toggle(s.id));
      return { s, b, pin, tag };
    });
    const pageEl = h('div', { class: 'm4-pm-page' }, img, spots.map((x) => x.b));
    const view = h('div', { class: 'm4-pm-view', tabIndex: 0, 'aria-label': P.alt || P.url }, pageEl);
    const win = h('div', { class: 'm4-pm-win', dataset: { interaction: '' } },
      h('div', { class: 'm4-pm-chrome', 'aria-hidden': 'true' }, h('span', { class: 'm4-pm-dots' }, h('i'), h('i'), h('i')), h('span', { class: 'm4-pm-tab' }, P.tab)),
      h('div', { class: 'm4-pm-url', 'aria-hidden': 'true' }, h('span', {}, P.url)), view);
    const side = h('aside', { class: 'm4-pm-side' },
      h('div', { class: 'm4-pm-ads' }, h('span', { class: 'm4-pm-k' }, screen.ads.kicker), screen.ads.lines.map((l) => h('p', {}, l))),
      h('div', { class: 'm4-pm-act' }, count),
      screen.note ? h('p', { class: 'm4-pm-note' }, screen.note) : null);
    // (Noy, 14 Dec 2026: "a longer scroll window, to see more of it") the feedback card sits in the side column
    side.append(h('div', { class: 'm4-pm-fb' }, zones.band));
    // (the hand passes over the places in view and points at none)
    const g = !ctx.revisit ? ctx.ghost({ type: 'choice', steps: () => groupSteps(spots.slice(0, 5).map((x) => x.b)) }) : null;
    ctx.shell({ name: 'pageMarks', head: { action: screen.lead || null, tools: [g ? g.button : null] }, body: [h('div', { class: 'm4-pm-board' }, win, side)], feedback: false, extra: [live, h('div', { class: 'w-check-dock' }, check)] });
    zones.setHintVisible?.(false);
    zones.setFeedback({ state: 'hint', text: screen.hint });

    const byId = (id) => spots.find((x) => x.s.id === id);
    function paint() {
      spots.forEach((x) => {
        const i = marked.indexOf(x.s.id);
        x.b.setAttribute('aria-pressed', String(i >= 0));
        x.b.dataset.marked = String(i >= 0);
        x.pin.textContent = i >= 0 ? String(i + 1) : '';
        x.b.setAttribute('aria-label', i >= 0 ? `${i + 1} ${x.s.name}` : x.s.name); // the number on the pin is said too
      });
      count.textContent = fmt(screen.countLabel, { n: marked.length, of: pick });
      check.disabled = over || marked.length !== pick;
    }
    function toggle(id) {
      if (over) return;
      const x = byId(id);
      if (x.b.dataset.state === 'right') return;
      const i = marked.indexOf(id);
      if (i >= 0) marked.splice(i, 1);
      else if (marked.length < pick) marked.push(id);
      else { live.textContent = screen.fullLabel || ''; return; }
      paint();
    }
    function doCheck() {
      if (over || marked.length !== pick) return;
      checks += 1;
      const wrong = marked.filter((id) => !byId(id).s.correct);
      marked.filter((id) => !wrong.includes(id)).forEach((id) => { byId(id).b.dataset.state = 'right'; });
      if (wrong.length && checks < 2) {
        wrong.forEach((id) => marked.splice(marked.indexOf(id), 1));
        zones.setFeedback({ state: 'wrong', verdict: ui.feedback.tryAgain, text: screen.retry });
        ctx.secondTry();
        live.textContent = screen.retry;
        paint();
        return;
      }
      finish([...marked], !wrong.length);
    }
    function finish(picked, clean) {
      over = true;
      spots.forEach((x) => {
        if (x.s.correct) { x.b.dataset.state = picked && picked.includes(x.s.id) ? 'right' : 'shown'; x.tag.hidden = false; x.b.dataset.marked = 'true'; x.pin.textContent = x.s.n || ''; x.b.setAttribute('aria-label', [x.s.n, x.s.label, x.s.name].filter(Boolean).join(' ')); }
        else { x.b.dataset.state = 'plain'; x.b.dataset.marked = 'false'; x.pin.textContent = ''; }
        x.b.disabled = true;
      });
      check.hidden = true; count.textContent = (clean ? screen.doneLabel : screen.shownDone) || '';
      if (!ctx.revisit && picked) {
        const letters = screen.options.map((o, k) => (picked.includes(o.id) ? String.fromCharCode(97 + k) : null)).filter(Boolean).join(',');
        ctx.answer({ trackingId: screen.tracking[0].id, response: letters, result: clean ? 'correct' : 'wrong' });
      }
      zones.setFeedback(clean ? { state: 'correct', text: screen.feedbackCorrect } : { state: 'wrong', verdict: ui.feedback.revealed, text: screen.feedbackCorrect });
      ctx.complete();
      ctx.unlockNext({ focus: !ctx.revisit });
    }
    paint();
    if (ctx.revisit) { // coming back: the learner's own sent places ("a,c,d"); a right place they missed is marked as shown
      const a = ctx.firstAnswer?.(screen.tracking[0].id), sent = a?.result === 'wrong' ? String(a.response || '').split(',') : null;
      finish(sent ? screen.options.filter((o, k) => sent.includes(String.fromCharCode(97 + k))).map((o) => o.id) : screen.spots.filter((s) => s.correct).map((s) => s.id), !sent);
    }
    return { unmount() {} };
  },
};
