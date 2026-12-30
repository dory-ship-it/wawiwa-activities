// DM M8 L1's own screen type feedStop (A1, "What stops the thumb?"; sketch A1 approved by Noy, 27 Dec 2026): a feed scrolls on a
// phone. Each button changes one thing about the same dull ad and plays the feed again: another audience (it scrolls past), or
// another creative (it stops). The key line lands when both were tried (slide 5). Both can be replayed. Not scored.
// Content: context, instruction, lead, feed { before [posts], after [posts] } (post { name, when, img, avatar }), ad { name, tag,
// initials, dull { img, line }, strong { img, line } }, start { who }, tests [{ id, stops, creative, icon, label, line, who,
// result }], keyLine, hand { palm, thumb } (one photo in two layers: only the thumb moves). Look: lesson.css, m8-fs.
import { h, reducedMotion } from '../src/util.js?v=b3d5347e';
import { icon } from '../src/icons.js?v=b3d5347e';
import { spot } from './hand.js?v=b3d5347e';
import { iphone } from './iphone.js?v=b3d5347e';

export const feedStop = {
  mount(ctx) {
    const { screen } = ctx;
    const A = screen.ad, seen = new Set();
    let anim = null, done = false, dead = false;
    const post = (p) => h('div', { class: 'm8-fs-post' }, h('div', { class: 'm8-fs-by' }, h('i', { dataset: { tone: p.tone || '' } }, p.name[0]), h('span', {}, h('b', {}, p.name), h('small', {}, p.when))), h('img', { src: p.img, alt: '' }));
    const adImg = h('img', { src: A.dull.img, alt: '' }), adLine = h('p', {}, A.dull.line);
    const ad = h('div', { class: 'm8-fs-post m8-fs-ad' }, h('div', { class: 'm8-fs-by' }, h('i', { dataset: { tone: 'ad' } }, A.initials), h('span', {}, h('b', {}, A.name), h('small', {}, A.tag))), adImg, adLine);
    const feed = h('div', { class: 'm8-fs-feed' }, screen.feed.before.map(post), ad, screen.feed.after.map(post));
    const thumb = h('img', { class: 'm8-fs-hand m8-fs-thumb', src: screen.hand.thumb, alt: '' }), palm = h('img', { class: 'm8-fs-hand', src: screen.hand.palm, alt: '' });
    const whoT = h('b', {}, screen.start.who), who = h('p', { class: 'm8-fs-who' }, icon('person', { size: 20 }), whoT);
    const view = h('div', { class: 'm8-fs-view' }, feed);
    const phone = h('div', { class: 'm8-fs-phone', 'aria-hidden': 'true', inert: true }, who, iphone(view, { cls: 'm8-fs-frame' }).el, palm, thumb);
    const key = h('p', { class: 'm8-fs-key', 'aria-live': 'polite', dataset: { on: 'false' } }, screen.keyLine);
    const results = {};
    const btns = screen.tests.map((t) => {
      results[t.id] = h('span', { class: 'm8-fs-result', 'aria-live': 'polite' }, t.line);
      const b = h('button', { class: 'm8-fs-test', type: 'button', dataset: { id: t.id } }, h('span', { class: 'm8-fs-ic', 'aria-hidden': 'true' }, icon(t.icon, { size: 28 })), h('b', {}, t.label), results[t.id]);
      b.addEventListener('click', () => play(t));
      return b;
    });
    const adTop = () => -(ad.offsetTop - 14), end = () => -(feed.offsetHeight - view.clientHeight);
    const at = (y) => { feed.style.transform = `translateY(${y}px)`; };
    const swipe = (n) => { if (!reducedMotion()) thumb.animate([{ transform: 'none' }, { transform: 'rotate(15deg)', offset: 0.55 }, { transform: 'none' }], { duration: 620, iterations: n, easing: 'ease-in-out' }); };
    function finish(t) {
      const b = btns.find((x) => x.dataset.id === t.id);
      b.dataset.state = t.stops ? 'stops' : 'passes'; results[t.id].textContent = t.result; seen.add(t.id);
      btns.forEach((x) => { x.disabled = false; });
      view.dataset.stopped = String(!!t.stops);
      if (seen.size === screen.tests.length) { key.dataset.on = 'true'; if (!done) { done = true; ctx.complete(); ctx.unlockNext({ focus: false }); } }
      else ctx.need(screen.needLabel);
    }
    function roll(stops, then) { // from the top: a quick scroll that stops at the ad, or runs past it
      const y = stops ? adTop() : end();
      at(y);
      if (reducedMotion()) { then?.(); return; }
      swipe(stops ? 2 : 4);
      const frames = stops ? [{ transform: 'translateY(0)' }, { transform: `translateY(${y}px)` }]
        : [{ transform: 'translateY(0)' }, { transform: `translateY(${adTop() + 40}px)`, offset: 0.4 }, { transform: `translateY(${adTop() - 30}px)`, offset: 0.55 }, { transform: `translateY(${y}px)` }];
      anim?.cancel();
      anim = feed.animate(frames, { duration: stops ? 1500 : 2600, easing: stops ? 'cubic-bezier(.2,.7,.2,1)' : 'linear' });
      anim.onfinish = () => { if (!dead) then?.(); };
    }
    function play(t) {
      btns.forEach((x) => { x.disabled = true; });
      view.dataset.stopped = 'false';
      const c = t.creative ? A.strong : A.dull;
      adImg.src = c.img; adLine.textContent = c.line; whoT.textContent = t.who;
      if (!reducedMotion() && t.who !== screen.start.who) who.animate([{ transform: 'scale(1.08)' }, { transform: 'none' }], { duration: 500 });
      roll(t.stops, () => finish(t));
    }
    const g = !ctx.revisit ? ctx.ghost({ type: 'choice', steps: () => [spot(btns[0]), spot(btns[1])] }) : null;
    ctx.shell({ name: 'feedStop', kind: 'stage', head: { context: screen.context || null, action: screen.lead || null, tools: [g ? g.button : null] },
      body: [h('div', { class: 'm8-fs-tests', role: 'group', 'aria-labelledby': 'w-instruction', dataset: { interaction: '' } }, btns)], feedback: false, extra: [phone, key] });
    ctx.zones.setHintVisible?.(false);
    if (ctx.revisit) { done = true; adImg.src = A.strong.img; adLine.textContent = A.strong.line; screen.tests.forEach(finish); requestAnimationFrame(() => at(adTop())); ctx.unlockNext({ focus: false }); }
    else { ctx.need(screen.needLabel); requestAnimationFrame(() => { if (dead) return; at(adTop()); }); }
    return { unmount() { dead = true; anim?.cancel(); } };
  },
  words(screen, { opt = (l) => l } = {}) {
    const all = [screen.context, screen.lead, screen.ad.name, screen.ad.tag, ...opt(screen.tests.map((t) => t.label))];
    return [['start', [...all, screen.start.who, screen.ad.dull.line, ...screen.tests.map((t) => t.line)]], ['end', [...all, screen.ad.strong.line, ...screen.tests.map((t) => t.result), screen.keyLine]]];
  },
};
