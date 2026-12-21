// closing: the last chapter of EAI M2 L3 (round 5, 29 Nov 2026, Noy's notes on the round 4 sketches). Three templates:
//   fileHandoff (K1, deck slide 22)  the cards file the learner downloaded on I2: card 1 is in it; in class everyone
//                writes ten cards, here the learner writes cards 2 to 10 in the file. The slide's four steps,
//                adapted for working alone, as one path; beside it the file and "Download again" (the same file,
//                made again from the lesson's card). Presentation.
//   selfCheck (K2)  the booklet's review checklist (V2), Yes / Not yet per line, a fix line under each Not yet, the count
//                of lines ready. Next opens when every line has an answer. Not scored (one neutral fill-in).
//   bridge (K3, deck slide 23)  the learner's cards come out of the folder and land on the Value / Effort map of Lesson 4,
//                card 1 with the learner's own pain on it; Quick Wins lights. The slide's point: bring every card,
//                the weak ones too, with Effort and Value. Presentation. Motion once; none with reduced motion.
import { h, fmt, reducedMotion } from '../src/util.js?v=80375ccd';
import { glyph, icon } from '../src/icons.js?v=80375ccd';
import { layout } from '../src/templates/stage.js?v=80375ccd';
import { downloadCards } from './cardsPdf.js?v=80375ccd';

const headOf = (ctx, iconName) => h('div', { class: 'w-focus-head m-cl-head' }, h('p', { class: 'w-key-label' }, glyph(iconName, { size: 23.04 }), h('span', {}, ctx.screen.label)), ctx.zones.instruction,
  ctx.screen.context ? h('p', { class: 'm-cl-context' }, h('b', {}, ctx.screen.context.lead), ' ', ctx.screen.context.rest) : null);

export const fileHandoff = {
  scene: () => 'focus',
  mount(ctx) {
    const { screen, zones } = ctx;
    const steps = h('ol', { class: 'm-fh-steps' }, screen.steps.map((s, i) => h('li', {}, h('i', { 'aria-hidden': 'true' }, String(i + 1)), h('div', {}, h('b', {}, s.title), h('span', {}, s.text)))));
    const link = h('a', { class: 'm-oc-openfile', target: '_blank', rel: 'noopener', hidden: true }, screen.file.open);
    const again = h('button', { class: 'm-fh-again', type: 'button', dataset: { action: 'download' } }, icon('file-check', { size: 18 }), h('span', {}, screen.file.again));
    // Noy, 30 Nov 2026 (round 11): the ten cards file (card 1 filled) is downloaded here, not on I2; with
    // screen.locked "download", Next opens after the download (the flag "dl" survives a resume)
    const got = h('p', { class: 'm-oc-got', 'aria-live': 'polite' });
    const gate = screen.locked === 'download';
    const opened = () => { got.textContent = screen.file.done || ''; if (gate) { ctx.complete(); ctx.unlockNext({ focus: false }); } };
    again.addEventListener('click', () => { link.href = downloadCards(ctx); link.hidden = false; ctx.flags.set('dl', 1); opened(); });
    const doc = h('div', { class: 'm-fh-doc', 'aria-hidden': 'true' }, h('b', {}, screen.file.card1), h('i'), h('i'), h('i'), h('b', { class: 'm-fh-next' }, screen.file.card2), h('i'), h('i'), h('span', {}, 'PDF'));
    // third learner review (30 Nov 2026): a screen with no file.again (K3) offers no download: a new copy has cards
    // 2 to 10 empty, so the learner keeps working in the file from K1
    const dl = screen.file.again ? [again, link, got] : [];
    layout(ctx, 'filehandoff', headOf(ctx, 'write'), h('div', { class: 'm-fh' }, steps, h('div', { class: 'm-fh-file' }, doc, ...dl, h('p', {}, screen.file.note))));
    zones.setHintVisible(false);
    if (gate) {
      if (ctx.revisit || ctx.flags.get('dl')) opened();
      else ctx.need(ctx.ui.footer.need.download);
    }
    return { unmount() {} };
  },
};

export const selfCheck = {
  scene: () => 'focus',
  mount(ctx) {
    const { screen, ui, zones } = ctx;
    const answers = {};
    const count = h('p', { class: 'm-sc-count', 'aria-live': 'polite' });
    const items = screen.checks.map((it, i) => {
      const fix = h('p', { class: 'm-sc-fix', hidden: true }, it.fix);
      const btn = (v, label) => h('button', { type: 'button', class: 'm-sc-btn', 'aria-pressed': 'false', dataset: { v } }, label);
      const yes = btn('yes', screen.yes), no = btn('no', screen.notYet);
      [yes, no].forEach((b) => b.addEventListener('click', () => {
        answers[i] = b.dataset.v;
        [yes, no].forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        fix.hidden = b.dataset.v !== 'no';
        update();
      }));
      return h('li', { class: 'm-sc-item' }, h('p', { id: 'm-sc-' + i }, it.text), h('div', { class: 'm-sc-yn', role: 'group', 'aria-labelledby': 'm-sc-' + i }, yes, no), fix);
    });
    function update() {
      const n = Object.keys(answers).length, ready = Object.values(answers).filter((v) => v === 'yes').length;
      count.textContent = fmt(screen.count, { n: ready, total: screen.checks.length });
      if (n === screen.checks.length && !ctx.revisit) {
        ctx.answer({ trackingId: screen.tracking[0].id, response: screen.checks.map((_, i) => (answers[i] === 'yes' ? 'Y' : 'N')).join(''), result: 'neutral' });
        zones.setFeedback(ready === n ? { state: 'neutral', tone: 'correct', text: screen.feedback.all } : { state: 'notice', text: screen.feedback.some });
        ctx.complete();
        ctx.unlockNext({ focus: false });
      }
    }
    // alignment (DECISIONS.md: feedback under the answers, never floating): the feedback card in the flow, under the list
    layout(ctx, 'selfcheck', headOf(ctx, 'decide'), h('ul', { class: 'm-sc' }, items), h('div', { class: 'm-sc-foot' }, count), h('div', { class: 'm-sc-act' }, zones.band));
    zones.setHintVisible(false);
    zones.setFeedback({ state: 'hint', text: screen.hint });
    update();
    if (ctx.revisit) ctx.unlockNext({ focus: false });
    else ctx.need(ui.footer.need.selfCheck);
    return { unmount() {} };
  },
};

export const bridge = {
  scene: () => 'focus',
  mount(ctx) {
    const { screen, zones } = ctx;
    const still = reducedMotion() || ctx.revisit;
    const pain = ctx.store.get(ctx.content.card.rows.find((r) => r.id === 'pain').store) || screen.painFallback;
    // where each card lands (stage px inside the map), and where it starts from (the folder, bottom left of the map)
    const SPOTS = [[34, 54], [300, 50], [330, 132], [70, 142], [50, 262], [330, 300], [150, 340], [410, 252], [160, 252], [430, 350]];
    const cards = SPOTS.map(([x, y], i) => {
      const c = h('i', { class: 'm-br-card' + (i === 0 ? ' m-br-mine' : '') }, i === 0 ? pain : fmt(screen.cardWord, { n: i + 1 }));
      c.style.left = x + 'px'; c.style.top = y + 'px';
      if (!still) { c.classList.add('m-br-in'); c.style.setProperty('--d', 400 + i * 180 + 'ms'); c.style.setProperty('--fx', (-340 - x) + 'px'); c.style.setProperty('--fy', (330 - y) + 'px'); }
      return c;
    });
    const q = screen.quadrants;
    const map = h('div', { class: 'm-br-map' + (still ? '' : ' m-br-anim'), role: 'img', 'aria-label': screen.mapAlt },
      h('div', { class: 'm-br-q m-br-qw' }, h('b', {}, q.quickWins)), h('div', { class: 'm-br-q' }, h('b', {}, q.strategic)), h('div', { class: 'm-br-q' }, h('b', {}, q.fillIns)), h('div', { class: 'm-br-q' }, h('b', {}, q.timeSinks)),
      h('span', { class: 'm-br-ax m-br-vhi' }, screen.axes.highValue), h('span', { class: 'm-br-ax m-br-vlo' }, screen.axes.lowValue),
      h('span', { class: 'm-br-ax m-br-elo' }, screen.axes.lowEffort), h('span', { class: 'm-br-ax m-br-ehi' }, screen.axes.highEffort), cards);
    const folderEl = h('div', { class: 'm-br-folder', 'aria-hidden': 'true' });
    folderEl.innerHTML = '<svg viewBox="0 0 150 112"><path d="M0 8a8 8 0 0 1 8-8h44l10 14h80a8 8 0 0 1 8 8v82a8 8 0 0 1-8 8H8a8 8 0 0 1-8-8z" class="fb"/><rect x="-4" y="40" width="158" height="72" rx="10" class="ff"/></svg>';
    layout(ctx, 'bridge',
      h('div', { class: 'm-br-left' }, screen.label ? h('p', { class: 'w-key-label' }, glyph('goals', { size: 23.04 }), h('span', {}, screen.label)) : null, zones.instruction, screen.lines.map((l) => h('p', { class: 'm-br-line' }, l))),
      folderEl, map);
    zones.setHintVisible(false);
    // the lesson has no final check: reaching the bridge finishes it (score and status to the LMS, read by END)
    if (!ctx.revisit && !ctx.finished()) ctx.finishLesson();
    return { unmount() {} };
  },
};
