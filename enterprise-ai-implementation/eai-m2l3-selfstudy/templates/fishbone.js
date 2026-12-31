// fishbone: the Ishikawa diagram of deck slide 12, kept from the slide (the pain as the head, six bones).
//   learn  (F3, dark ground) the fish draws itself once: the head with the pain, the spine back from it, then the six
//          bones one after another, each with its name and what to look for (the booklet's lines). Presentation.
//   sort   (F5, light ground) the same fish with the case's pain; cause cards in a tray under it. Drag a card onto a
//          bone (or click a card, then a bone). Two Checks, nothing judged while placing (Noy, 29 Nov 2026): see the
//          sort below. Bones that get no card stay empty, and the closing line says why. One graded matching
//          interaction, the final placements ("1.people,2.process").
// Content: head, bones [{ id, name, hint }] (top three first), cards [{ n, text, bone, feedback: { correct, wrong } }],
// closing (the line after the last card), label (the key pill).
import { h, reducedMotion } from '../src/util.js?v=1ec258ef';
import { glyph } from '../src/icons.js?v=1ec258ef';
import { layout } from '../src/templates/stage.js?v=1ec258ef';
import { dragDrop } from '../src/drag.js?v=1ec258ef';
import { checkButton } from '../src/templates/decision.js?v=1ec258ef';

const W = 1000, H = 300, SPINE = 150;
// the bones' outer ends (label boxes) and where they meet the spine
const ENDS = [[110, 0], [370, 0], [630, 0], [110, 300], [370, 300], [630, 300]];
const JOIN = (i) => [ENDS[i][0] + 120, SPINE];

export const fishbone = {
  scene: () => 'focus',
  mount(ctx) {
    const { screen, ui, zones } = ctx;
    const still = reducedMotion() || ctx.revisit;
    const sort = screen.variant === 'sort';
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('class', 'm-fish-svg'); svg.setAttribute('aria-hidden', 'true');
    // the drawing fills its box exactly, so the head outline and the labels (placed in %) line up at any height
    svg.setAttribute('preserveAspectRatio', 'none');
    const line = (x1, y1, x2, y2, cls) => { const l = document.createElementNS(NS, 'line'); Object.entries({ x1, y1, x2, y2 }).forEach(([k, v]) => l.setAttribute(k, v)); l.setAttribute('class', cls); svg.append(l); return l; };
    // round 3 (25 Nov 2026, Noy's references): a fish you recognise at once: the tail and the head drawn as outlines,
    // the pain written inside the head; each bone's label has its own colour (CSS, by data-bone)
    const path = (d, cls) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('class', cls); svg.append(p); return p; };
    path('M58 150 L8 92 Q22 150 8 208 Z', 'm-fish-tail');
    path('M792 58 Q930 60 992 150 Q930 240 792 242 Q826 150 792 58 Z', 'm-fish-headline');
    const spine = line(54, SPINE, 800, SPINE, 'm-fish-spine');
    const boneLines = screen.bones.map((b, i) => line(ENDS[i][0] + 60, ENDS[i][1] < SPINE ? 46 : 254, ...JOIN(i), 'm-fish-bone'));
    // round 4 (26 Nov 2026, Noy: "what is the head, what are the bones?"): a small "The pain" over the head's text; the bones carry their names
    const head = h('div', { class: 'm-fish-head' }, screen.headLabel ? h('span', { class: 'm-fish-headlabel' }, screen.headLabel) : null, h('b', {}, screen.head));
    const boneEls = screen.bones.map((b, i) => {
      const placed = h('ul', { class: 'm-fish-placed' });
      const el = sort
        // 31 Dec 2026 (WCAG 4.1.2): the bone's name is the button and its box takes the click, so a placed cause is not a button inside a button
        ? h('div', { class: 'm-fish-label m-fish-target', dataset: { bone: b.id, top: String(i < 3) } }, h('b', {}, h('button', { class: 'm-fish-name', type: 'button' }, b.name)), placed)
        : h('div', { class: 'm-fish-label', dataset: { bone: b.id, top: String(i < 3) } }, h('b', {}, b.name), h('span', {}, b.hint));
      // positions through the CSSOM: the lesson's CSP blocks style attributes
      el.style.left = ENDS[i][0] / W * 100 + '%'; el.style.top = ENDS[i][1] / H * 100 + '%';
      return { b, el, placed };
    });
    const fish = h('div', { class: 'm-fish' }, svg, head, boneEls.map((x) => x.el));
    const headEl = h('div', { class: 'w-focus-head' },
      zones.instruction);
    const live = h('p', { class: 'w-sr-only', 'aria-live': 'polite' });

    if (!sort) {
      layout(ctx, 'fish', headEl, h('div', { class: 'm-fish-wrap' }, fish), screen.keyLine ? h('p', { class: 'm-flow-key m-fish-key' }, screen.keyLine) : null, live);
      zones.setHintVisible(false);
      if (!still) {
        // the build-up, once: head, spine, then each bone with its label
        head.classList.add('m-enter');
        spine.classList.add('m-draw'); spine.style.animationDelay = '250ms';
        boneLines.forEach((l, i) => { l.classList.add('m-draw'); l.style.animationDelay = 700 + i * 380 + 'ms'; });
        boneEls.forEach((x, i) => { x.el.classList.add('m-fade'); x.el.style.animationDelay = 850 + i * 380 + 'ms'; });
      }
      return { unmount() {} };
    }

    // sort. Tries (Noy, 29 Nov 2026, DECISIONS.md): a drag gets two Checks and nothing is judged while placing. The
    // learner places every cause (a placed cause goes back to the tray on a click), then Check: the wrong ones turn red,
    // without their bone; the right ones stay. Check locks until every red one was moved. The second Check (or a first
    // with all right) puts every cause on its bone, the moved ones dashed, with the why. Only the final answer counts:
    // one matching interaction, sent once at the deciding Check ("1.people,2.process").
    const trackingId = screen.tracking[0].id;
    const at = {};               // card n -> bone id it sits on now
    let checks = 0, finished = false;
    const red = new Set();       // cards marked wrong at the first Check, still on their wrong bone
    const tray = h('div', { class: 'm-fish-tray', role: 'group', 'aria-label': screen.trayLabel });
    const cards = screen.cards.map((c) => {
      const b = h('button', { class: 'm-fish-card', type: 'button', 'aria-pressed': 'false', dataset: { n: String(c.n) } }, c.text);
      tray.append(b);
      return { c, b, li: null };
    });
    const check = !ctx.revisit ? checkButton(ui, ui.buttons.check, () => doCheck(), (ui.checkWhy.fishbone || ui.checkWhy.place)) : null;
    // kit 0.2.3: Check sits in the footer's row, centred between Previous and Next, as on every two-Check screen
    const checkRow = check ? h('div', { class: 'w-check-dock' }, check) : null;
    const sync = () => {
      if (!check || finished) return;
      const all = cards.every((y) => at[y.c.n]);
      check.disabled = !all || red.size > 0;
      // 31 Dec 2026 (student agent): with four or more causes back in the tray, the locked Check lay over the feedback;
      // after the first Check it comes back when every cause is placed again
      checkRow.hidden = checks > 0 && !all;
      check.setWhy(red.size ? ui.checkWhy.red : (ui.checkWhy.fishbone || ui.checkWhy.place));
    };
    // a placed cause on its bone: a button that sends it back to the tray (until the lesson judges it)
    const put = (y, bone, state) => {
      y.li?.remove();
      const x = boneEls.find((z) => z.b.id === bone);
      const back = state === 'open' || state === 'wrong';
      y.li = h('li', { dataset: { result: state === 'open' ? 'placed-open' : state } },
        state === 'correct' || state === 'moved' ? glyph('g-check-b', { size: 14 }) : null,
        // kit 0.2.2 (WCAG 2.1.1): a placed or red cause is a button; Enter sends it back; a red one says "Not quite."
        back ? h('button', { class: 'm-fish-back', type: 'button', 'aria-label': state === 'wrong' ? `${y.c.text}. ${ui.feedback.wrongPrefix}` : y.c.text, onclick: () => takeBack(y) }, y.c.text) : h('span', {}, y.c.text));
      x.placed.append(y.li);
      at[y.c.n] = bone;
      y.b.remove();
    };
    const takeBack = (y) => {
      if (finished) return;
      y.li?.remove(); y.li = null; delete at[y.c.n]; red.delete(y.c.n);
      tray.append(y.b); y.b.focus(); // the same card element: its drag listeners are still on it
      sync();
    };
    const drop = (cardEl, x) => {
      const y = cards.find((z) => z.b === cardEl);
      put(y, x.b.id, 'open');
      live.textContent = '';
      tray.querySelector('button')?.focus();
      sync();
      return 'placed';
    };
    const finish = (focus) => {
      finished = true;
      delete fish.parentElement.dataset.crowded;
      const response = screen.cards.map((c) => `${c.n}.${at[c.n]}`).join(',');
      const right = screen.cards.every((c) => at[c.n] === c.bone);
      if (!ctx.revisit) ctx.answer({ trackingId, response, result: right ? 'correct' : 'wrong' });
      const moved = cards.filter((y) => at[y.c.n] !== y.c.bone);
      cards.forEach((y) => put(y, y.c.bone, at[y.c.n] === y.c.bone ? 'correct' : 'moved'));
      if (checkRow) checkRow.hidden = true;
      zones.setFeedback(moved.length
        ? { state: 'neutral', verdict: ui.feedback.revealedPlaces, text: moved[0].c.feedback.wrong }
        : { state: 'correct', text: screen.closing });
      ctx.complete();
      ctx.unlockNext({ focus });
    };
    function doCheck() {
      checks += 1;
      const wrong = cards.filter((y) => at[y.c.n] !== y.c.bone);
      if (!wrong.length || checks >= 2) { finish(true); return; }
      cards.forEach((y) => { if (at[y.c.n] === y.c.bone) put(y, at[y.c.n], 'correct'); });
      // Noy, 30 Nov 2026: the right ones stay on their bones, the wrong ones go back to the tray (marked, without their bone)
      wrong.forEach((y) => { takeBack(y); y.b.dataset.back = 'true'; y.b.setAttribute('aria-label', `${y.c.text}. ${ui.feedback.wrongPrefix}`); });
      zones.setFeedback({ state: 'wrong', verdict: ui.feedback.tryAgain, text: screen.retry || ui.feedback.wrongBack });
      ctx.secondTry();
      fish.parentElement.dataset.crowded = String(wrong.length > 3); // two rows of causes and the feedback, above the nav row
      sync();
      wrong[0].b.focus(); // the first cause that went back, for the keyboard
    }
    boneEls.forEach((x) => { x.id = x.b.id; }); // the drag module passes the target's id
    const dd = dragDrop({ ui, live, targets: boneEls, nameOf: (el) => el.textContent, onDrop: (el, id) => drop(el, boneEls.find((x) => x.id === id)), picked: ui.drag.pickedPlace || ui.drag.picked });
    cards.forEach((y) => dd.add(y.b));
    // the hand, on arrival: it takes the first cause and carries it into a bone's box (round 4, Noy: "the hand must show
    // that it goes inside"). Not the card's own bone: the hand shows the move, never the answer.
    const g = !ctx.revisit ? ctx.ghost({ type: 'drag', steps: () => {
      const first = tray.querySelector('button');
      if (!first) return [];
      const own = screen.cards.find((c) => c.text === first.textContent)?.bone;
      const box = (boneEls.find((x, i) => i === 1 && x.b.id !== own) || boneEls.find((x) => x.b.id !== own)).el.getBoundingClientRect();
      const r = first.getBoundingClientRect();
      const grab = { x: r.left + r.width * 0.8, y: r.top + r.height * 0.6 };
      return [{ point: () => grab, carry: first, hold: 120 }, { point: () => ({ x: box.left + box.width * 0.5, y: box.top + box.height * 0.62 }), hold: 900 }];
    } }) : null;
    if (g) headEl.append(h('span', { class: 'w-head-tools m-fish-tools' }, g.button));
    layout(ctx, 'fish', headEl, h('div', { class: 'm-fish-wrap m-fish-sort' }, fish, h('div', { class: 'm-fish-row' }, tray, h('div', { class: 'm-fish-bandbox' }, zones.band))), checkRow, live);
    zones.setHintVisible(false);
    zones.setFeedback({ state: 'hint', text: screen.hint });
    if (check) sync();
    if (ctx.revisit) { // coming back: the learner's own sent places ("1.people,..."); a cause they had wrong is dashed, with its why
      const a = ctx.firstAnswer?.(trackingId);
      const sent = a?.result === 'wrong' ? Object.fromEntries(String(a.response || '').split(',').map((x) => x.split('.'))) : {};
      cards.forEach((y) => { at[y.c.n] = sent[y.c.n] || y.c.bone; });
      finish(false);
    }
    else ctx.need(ui.footer.need.fishbone);
    return { unmount() {} };
  },
};
