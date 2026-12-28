// DM M7 L3's own screen type reelGame (B4, "Keep them watching"; sketch B4 approved by Noy, 27 Dec 2026; interface redrawn after
// her note of 28 Dec 2026, "not intuitively clear"). The Reel plays on an iPhone and, beside it, a dot runs along the same
// Reel's seconds. At a weak moment both stop, that point turns coral, the people who leave drop out, and the question about
// that very point opens under it. A right repair turns the point green, and the Reel plays again from the start (slides 22 to
// 24). A wrong repair is answered with what the viewers would do, and can be tried again. Not scored, no clock.
// Content: context, instruction, lead, start, reel { name, initials, opening { good }, clip { bad, badMark, good }, text [2 lines] },
// viewers (count), length (seconds), moments [{ id: opening | text | clip | caption, label, at (seconds), leave [viewer
// indexes], title, options [{ id, label, correct, reply }] }], captions { bad, good }, labels { play, playing, again, watching,
// sent, start, end }, final { gone [indexes], send [indexes], title, line }. Look: lesson.css, m7-rg.
import { h, fmt, reducedMotion } from '../src/util.js?v=84c467bd';
import { glyph, icon } from '../src/icons.js?v=84c467bd';
import { iphone, svg } from './iphone.js?v=84c467bd';

export const reelGame = {
  mount(ctx) {
    const { screen } = ctx;
    const M = screen.moments, R = screen.reel, L = screen.labels;
    let fixed = 0, raf = 0, dead = false;
    /* the Reel */
    const img = (src, cls) => h('img', { class: 'm7-rg-shot ' + cls, src, alt: '' });
    const shots = { logo: h('div', { class: 'm7-rg-shot m7-rg-logo' }, h('b', {}, R.initials)), cup: img(R.opening.good, ''), theirs: h('div', { class: 'm7-rg-shot m7-rg-theirs' }, h('img', { src: R.clip.bad, alt: '' }), h('span', {}, R.clip.badMark)), ours: img(R.clip.good, '') };
    const text = h('p', { class: 'm7-rg-text' }, R.text.map((t) => h('span', {}, t)));
    const cap = h('p', { class: 'm7-rg-cap' });
    const play = h('button', { class: 'm7-rg-play', type: 'button', dataset: { action: 'playReel' } }, icon('play', { size: 34 }), h('span', {}, L.play));
    const cover = h('div', { class: 'm7-rg-cover' }, play);
    const reel = iphone('m7-rg-reel', [h('div', { class: 'm7-rg-screen' }, Object.values(shots), text,
      h('div', { class: 'm7-rg-acts', 'aria-hidden': 'true' }, svg('heart', 27), svg('talk', 27), svg('send', 27)),
      h('div', { class: 'm7-rg-foot' }, h('b', {}, R.name), cap)), cover], { tone: 'dark' });
    /* the viewers, and the Reel's seconds under them */
    const crowd = Array.from({ length: screen.viewers }, () => h('span', { class: 'm7-rg-v' }, h('i'), h('em', {}, svg('send', 14))));
    const count = h('b', { class: 'm7-rg-count', 'aria-live': 'polite' });
    const ask = h('div', { class: 'm7-rg-ask', 'aria-live': 'polite' });
    const pct = (t) => (100 * t) / screen.length + '%';
    const fill = h('i', { class: 'm7-rg-fill' }), head = h('i', { class: 'm7-rg-head' });
    const marks = M.map((m) => { const li = h('li', { dataset: { state: '' } }, h('span', { 'aria-hidden': 'true' }, glyph('g-check', { size: 14 })), h('small', {}, m.label)); li.style.left = pct(m.at); return li; });
    const track = h('div', { class: 'm7-rg-track' }, fill, h('ol', {}, marks), head);

    const crowdSet = (gone, send = []) => {
      crowd.forEach((v, i) => { v.dataset.gone = String(gone.includes(i)); v.dataset.send = String(send.includes(i)); });
      count.textContent = fmt(send.length ? L.sent : L.watching, { n: screen.viewers - gone.length, t: screen.viewers, s: send.length });
    };
    const isFixed = (id) => M.findIndex((m) => m.id === id) < fixed;
    function frame(t) { // what the Reel shows at second t
      const first = t < screen.clipAt;
      const now = first ? (isFixed('opening') ? shots.cup : shots.logo) : (isFixed('clip') ? shots.ours : shots.theirs);
      Object.values(shots).forEach((s) => { s.dataset.on = String(s === now); });
      const z = first ? t : t - screen.clipAt;
      if (now !== shots.logo) now.style.transform = `scale(${1 + z * 0.035})`;
      text.dataset.on = String(t >= screen.textAt);
      text.dataset.place = isFixed('text') ? 'safe' : 'edge';
      cap.textContent = isFixed('caption') ? screen.captions.good : screen.captions.bad;
      fill.style.width = pct(t); head.style.left = pct(t);
    }
    const paintMarks = (bad = -1) => marks.forEach((li, i) => { li.dataset.state = i < fixed ? 'ok' : i === bad ? 'bad' : ''; });
    const setAsk = (state, at, ...kids) => { ask.dataset.state = state; ask.style.setProperty('--at', pct(at)); ask.replaceChildren(...kids); };

    function run() {
      const m = M[fixed], stopAt = m ? m.at : screen.length;
      cover.hidden = true; crowdSet([]); paintMarks();
      setAsk('playing', 0, h('p', { class: 'm7-rg-title' }, L.playing));
      if (reducedMotion()) { frame(stopAt); arrive(m); return; }
      const t0 = performance.now();
      const tick = (now) => {
        if (dead) return;
        const t = Math.min((now - t0) / 1000, stopAt);
        frame(t);
        if (t < stopAt) raf = requestAnimationFrame(tick); else arrive(m);
      };
      raf = requestAnimationFrame(tick);
    }
    function arrive(m) {
      if (!m) { win(true); return; }
      crowdSet(m.leave); paintMarks(fixed);
      const opts = m.options.map((o) => {
        const b = h('button', { class: 'm7-rg-opt', type: 'button', dataset: { id: o.id } }, o.label);
        b.addEventListener('click', () => {
          if (!o.correct) { b.disabled = true; b.dataset.no = 'true'; reply.textContent = o.reply; reply.focus({ preventScroll: true }); return; }
          fixed += 1; paintMarks(); frame(m.at); crowdSet([]);
          const again = h('button', { class: 'w-btn w-btn-primary m7-rg-again', type: 'button', dataset: { action: 'again' } }, icon('play', { size: 20 }), h('span', {}, L.again));
          again.addEventListener('click', run);
          setAsk('ok', m.at, h('p', { class: 'm7-rg-title' }, o.reply), again);
          again.focus({ preventScroll: true });
        });
        return b;
      });
      const reply = h('p', { class: 'm7-rg-reply', tabindex: '-1' }), title = h('p', { class: 'm7-rg-title', tabindex: '-1' }, m.title);
      setAsk('bad', m.at, title, h('div', { class: 'm7-rg-opts', role: 'group' }, opts), reply);
      title.focus({ preventScroll: true }); // never on an option: the ring would point at an answer
    }
    function win(live) {
      fixed = M.length; frame(screen.length); paintMarks(); cover.hidden = true;
      crowdSet(screen.final.gone, screen.final.send);
      setAsk('end', screen.length, h('p', { class: 'm7-rg-title' }, screen.final.title), h('p', { class: 'm7-rg-line' }, screen.final.line));
      if (live) ctx.complete();
      ctx.unlockNext({ focus: live });
    }
    play.addEventListener('click', run);

    const g = !ctx.revisit ? ctx.ghost({ type: 'tap', steps: () => [{ el: play }] }) : null;
    ctx.shell({ name: 'reelGame', kind: 'stage', head: { context: screen.context || null, action: screen.lead || null, tools: [g ? g.button : null] },
      body: [h('div', { class: 'm7-rg', dataset: { interaction: '' } }, h('div', { class: 'm7-rg-crowd' }, count, h('div', { class: 'm7-rg-people', 'aria-hidden': 'true' }, crowd), track, h('p', { class: 'm7-rg-ends', 'aria-hidden': 'true' }, h('span', {}, L.start), h('span', {}, L.end))), ask)], feedback: false, extra: [reel] });
    ctx.zones.setHintVisible?.(false);
    if (ctx.revisit) win(false);
    else { frame(0); crowdSet([]); paintMarks(); setAsk('start', 0, h('p', { class: 'm7-rg-title' }, screen.start)); ctx.need(screen.needLabel); }
    return { unmount() { dead = true; cancelAnimationFrame(raf); } };
  },
  words(screen, { opt = (l) => l } = {}) {
    const all = [screen.context, screen.lead, ...screen.moments.map((m) => m.label), ...screen.reel.text];
    return screen.moments.map((m) => [m.id, [...all, m.title, ...opt(m.options.map((o) => o.label))]]);
  },
};
