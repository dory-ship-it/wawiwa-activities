// DM M5 L3's own screen type captureSpots (A1; Noy's notes on chapter 2, 21 Dec 2026, sketch4 A1: "once smeared, once
// scrolled into a card", LAY-42): a real capture stands whole and large in a browser frame, with numbered points on it. A
// point opens its one reason in the card beside the frame (the part of the capture large, the reason, a short line); the
// card and the frame share one height (LAY-46). An opened point keeps its check and reopens (INT-18); Next after all.
// It is the kit's approved, not yet built "Hotspot on a picture or screenshot" (CATALOG section 5, item 4).
// Near kit types (CRK-03): explorer tiles cut the capture into thumbnails on flip cards (her note); openTable has no picture.
// Content: capture { src, alt, url, ratio }, spots [{ n, x, y (percent of the capture), title, text, crop { src, alt } }],
// intro (the card before any point is open: one line), context, instruction, lead, needLabel. Look: lesson.css, m5-cp.
import { h } from '../src/util.js?v=29cc3d27';
import { glyph } from '../src/icons.js?v=29cc3d27';

export const captureSpots = {
  mount(ctx) {
    const { screen, ui } = ctx;
    const cap = screen.capture, spots = screen.spots;
    const seen = new Set(); let cur = -1, done = false;

    const crop = h('img', { class: 'm5-cp-crop', alt: '' });
    const num = h('span', { class: 'm5-cp-num', 'aria-hidden': 'true' });
    const title = h('h3', { class: 'm5-cp-title' }), text = h('p', { class: 'm5-cp-text' });
    const trackItems = spots.map((s, i) => { const li = h('li', {}, h('b', { 'aria-hidden': 'true' }, String(s.n)), h('span', {}, s.title)); return li; });
    const dots = h('ol', { class: 'm5-cp-track', 'aria-hidden': 'true' }, trackItems);
    const intro = h('p', { class: 'm5-cp-intro' }, screen.intro);
    const card = h('section', { class: 'm5-cp-card', 'aria-live': 'polite', dataset: { state: 'intro' } },
      intro, h('div', { class: 'm5-cp-open' }, h('div', { class: 'm5-cp-cropbox' }, crop), h('div', { class: 'm5-cp-th' }, num, title), text), dots);

    const btns = spots.map((s, i) => {
      const b = h('button', { class: 'm5-cp-spot', type: 'button', 'aria-label': `${s.n}. ${s.title}`, 'aria-pressed': 'false',
        dataset: { n: String(s.n) } }, h('span', {}, String(s.n)), h('i', { class: 'm5-cp-tick', 'aria-hidden': 'true' }, glyph('g-check', { size: 12 })));
      b.style.left = s.x + '%'; b.style.top = s.y + '%'; // (CSSOM: the CSP blocks style attributes)
      b.addEventListener('click', () => open(i, true));
      return b;
    });
    const view = h('div', { class: 'm5-cp-view' }, h('img', { class: 'm5-cp-img', src: cap.src, alt: cap.alt }), btns);
    view.style.aspectRatio = cap.ratio;
    const win = h('div', { class: 'm5-cp-win', dataset: { interaction: '' } },
      h('div', { class: 'm5-cp-chrome', 'aria-hidden': 'true' }, h('span', { class: 'm5-cp-wdots' }, h('i'), h('i'), h('i')), h('span', { class: 'm5-cp-url' }, cap.url)), view);

    function open(i, user) {
      const s = spots[i]; cur = i;
      card.dataset.state = 'open';
      crop.src = s.crop.src; crop.alt = s.crop.alt || '';
      num.textContent = s.n; title.textContent = s.title; text.textContent = s.text;
      if (user) seen.add(i);
      btns.forEach((b, j) => { b.setAttribute('aria-pressed', String(j === cur)); b.dataset.state = j === cur ? 'now' : seen.has(j) ? 'seen' : ''; });
      trackItems.forEach((d, j) => { d.dataset.on = String(seen.has(j)); d.dataset.now = String(j === cur); });
      card.classList.remove('m5-cp-in'); void card.offsetWidth; card.classList.add('m5-cp-in');
      if (seen.size === spots.length && !done) { done = true; ctx.complete(); ctx.unlockNext({ focus: false }); }
      else if (!done) ctx.need(screen.needLabel || ui.footer.need?.default);
    }

    // the hand points to point 1; it opens nothing (INT-19)
    const g = !ctx.revisit && !ctx.screen.ghost?.obvious ? ctx.ghost({ type: 'spots', steps: () => [{ el: btns[0], sweep: true }] }) : null;
    ctx.shell({ name: 'captureSpots', head: { context: screen.context || null, action: screen.lead || null, tools: [g ? g.button : null] },
      body: [h('div', { class: 'm5-cp' }, win, card)], feedback: false });
    ctx.zones.setHintVisible?.(false);
    if (ctx.revisit) { spots.forEach((s, i) => seen.add(i)); done = true; open(0, false); ctx.unlockNext({ focus: false }); }
    else ctx.need(screen.needLabel || ui.footer.need?.default);
    return { unmount() {} };
  },
  words(screen) {
    return [['head', [screen.context, screen.lead, screen.intro]], ['spot', [...screen.spots].map((s) => [s.title, s.text]).sort((a, b) => b.join(' ').length - a.join(' ').length)[0]]]; // one reason shows at a time
  },
};
