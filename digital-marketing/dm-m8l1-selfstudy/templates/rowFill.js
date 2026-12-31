// DM M8 L1's own screen type rowFill (F2; on mapFill, DM M4 L1 F1): a competitor's running ads as the Ad Library shows them, and under
// them the course's research sheet, one row already filled as the example. The learner fills the open row from what they see: a cell
// opens its three choices in a strip under the sheet. Check when every cell is filled; two checks (the first keeps the right cells and
// opens the wrong ones again; the second fills them). One graded matching interaction with the final picks.
// Content: lead, library { url, name, results, status }, ads [{ img, text, since, kind, play }], versions (the line on an ad with several
// versions), file, head [], rows [{ cells [] }], open { name, cells [{ options [3], correct (index) }] }, pickLabel, lockedLabel, retry,
// feedbackCorrect, keyLine. Look: lesson.css, m8-rf.
import { h, fmt } from '../src/util.js?v=76c1da86';
import { icon } from '../src/icons.js?v=76c1da86';
import { checkButton } from '../src/templates/decision.js?v=76c1da86';
import { spot } from './hand.js?v=76c1da86';

export const rowFill = {
  mount(ctx) {
    const { screen, ui, zones } = ctx;
    const O = screen.open.cells, tid = screen.tracking[0].id, pick = O.map(() => -1), locked = O.map(() => false);
    let cur = -1, checks = 0, over = false;
    const ads = h('div', { class: 'm8-rf-lib' }, h('p', { class: 'm8-rf-bar' }, h('b', {}, screen.library.title), h('span', {}, screen.library.name), h('em', {}, screen.library.results)),
      h('div', { class: 'm8-rf-ads' }, screen.ads.map((a) => h('article', {}, h('div', { class: 'm8-rf-pic' }, h('img', { src: a.img, alt: a.alt }), a.kind === 'video' ? h('i', { 'aria-hidden': 'true' }, icon('play', { size: 22 })) : a.kind === 'slides' ? h('span', { class: 'm8-rf-dots', 'aria-hidden': 'true' }, h('i'), h('i'), h('i')) : null),
        h('div', {}, h('small', {}, a.since), h('p', {}, a.text), a.versions ? h('b', { class: 'm8-rf-ver' }, a.versions) : null)))));
    const tray = h('div', { class: 'm8-rf-tray' });
    const cells = O.map((c, i) => { const b = h('button', { class: 'm8-rf-gap', type: 'button', 'aria-label': `${screen.head[i + 1]}: ${screen.pickLabel}` }, screen.pickLabel); b.addEventListener('click', () => openCell(i)); return b; });
    const check = checkButton(ui, ui.buttons.check, () => doCheck(), screen.lockedLabel);
    const table = h('table', { class: 'm8-rf-sheet' }, h('thead', {}, h('tr', {}, screen.head.map((t) => h('th', { scope: 'col' }, t)))),
      h('tbody', {}, screen.rows.map((r) => h('tr', {}, r.cells.map((c) => h('td', {}, c)))), h('tr', { class: 'm8-rf-open' }, h('td', {}, h('b', {}, screen.open.name)), cells.map((b) => h('td', {}, b)))));
    const foot = h('div', { class: 'm8-rf-foot' }, tray, h('div', { class: 'm8-rf-fb' }, zones.band));
    const g = !ctx.revisit ? ctx.ghost({ type: 'cell', steps: () => [spot(cells[0], 0.5, 0.7)] }) : null;
    ctx.shell({ name: 'rowFill', head: { action: screen.lead, tools: [g ? g.button : null] }, body: [h('div', { class: 'm8-rf', dataset: { interaction: '' } }, ads, table, foot)], feedback: false, extra: h('div', { class: 'w-check-dock' }, check) });
    zones.setHintVisible?.(false);
    function openCell(i) {
      if (over || locked[i]) return;
      cur = i; zones.setFeedback({ state: 'hint', text: '' });
      tray.replaceChildren(h('b', {}, screen.head[i + 1] + ':'), ...O[i].options.map((o, k) => { const b = h('button', { class: 'm8-rf-opt', type: 'button', 'aria-pressed': String(pick[i] === k), dataset: { k: String(k) } }, o);
        b.addEventListener('click', () => { pick[i] = k; const nx = O.findIndex((_, j) => pick[j] < 0); if (nx >= 0) { openCell(nx); tray.querySelector('button')?.focus({ preventScroll: true }); } else { cur = -1; tray.replaceChildren(); } paint(); if (nx < 0) check.focus(); }); return b; }));
      paint();
    }
    function paint() {
      cells.forEach((b, i) => { b.textContent = pick[i] < 0 ? screen.pickLabel : O[i].options[pick[i]]; b.setAttribute('aria-label', `${screen.head[i + 1]}: ${b.textContent}`); b.dataset.state = over ? (locked[i] ? 'right' : 'shown') : locked[i] ? 'right' : pick[i] < 0 ? 'open' : 'filled'; b.dataset.now = String(i === cur); b.disabled = over || locked[i]; });
      check.disabled = over || pick.some((p) => p < 0); check.hidden = over;
    }
    const response = () => pick.map((p, i) => `${i + 1}.${String.fromCharCode(97 + p)}`).join(',');
    function doCheck() {
      checks += 1;
      const wrong = O.map((c, i) => i).filter((i) => pick[i] !== c0(i));
      O.forEach((c, i) => { if (!wrong.includes(i)) locked[i] = true; });
      if (wrong.length && checks < 2) { wrong.forEach((i) => { pick[i] = -1; }); ctx.secondTry?.(); paint(); zones.setFeedback({ state: 'wrong', verdict: ui.feedback.tryAgain, text: wrong.slice(0, 2).map((i) => O[i].why).join(' ') }); return; }
      const r = response(); wrong.forEach((i) => { pick[i] = c0(i); }); finish(!wrong.length, r);
    }
    const c0 = (i) => O[i].correct;
    function finish(clean, r) {
      over = true; tray.replaceChildren(); cur = -1; paint();
      if (r) ctx.answer({ trackingId: tid, response: r, result: clean ? 'correct' : 'wrong' });
      zones.setFeedback(clean ? { state: 'correct', text: screen.feedbackCorrect } : { state: 'wrong', verdict: ui.feedback.revealed, text: screen.feedbackCorrect });
      ctx.complete(); ctx.unlockNext({ focus: !!r });
    }
    paint();
    if (ctx.revisit) { O.forEach((c, i) => { pick[i] = c.correct; locked[i] = true; }); finish(ctx.firstAnswer?.(tid)?.result !== 'wrong', null); } else { ctx.need(screen.lockedLabel); }
    return { unmount() {} };
  },
  words(screen, { opt = (l) => l } = {}) { return [['sheet', [screen.lead, screen.library.title, screen.library.name, screen.library.results, ...screen.ads.flatMap((a) => [a.since, a.text, a.versions]), ...screen.head, ...screen.rows.flatMap((r) => r.cells), screen.open.name, ...opt(screen.open.cells[3].options)]]]; },
};
