// DM M6 L2's own screen type clickScene (A2; sketch A2 approved by Noy, 24 Dec 2026): a street of people, each has just
// typed a search; the learner decides for each whether to pay for the click. One person at a time: a ring on them, one
// card beside them with their search and two answers, then what the click was worth. After the last person the card asks
// to finish one sentence, and the key line lands. Not scored: only the sentence's pick is recorded, as neutral.
// Model: the kit's voices (a scene, not a form): its way of placing parts on the photo as it is drawn now is copied here.
// Content: context, instruction, lead, people [{ id, name, tag: [x, y], head: [x, y], ring, search, pay, pass, worth }],
// card: [x, y], labels { pay, pass, next, finish, sentence }, closing { text, options [{ id, label }], keyLine }. The
// points are shares of a 1280 x 720 frame. Look: lesson.css, m6-cs.
import { h, reducedMotion } from '../src/util.js?v=c727cc56';
import { icon } from '../src/icons.js?v=c727cc56';

const REF_W = 1280, REF_H = 720;

export const clickScene = {
  mount(ctx) {
    const { screen, ui } = ctx;
    const L = screen.labels, P = screen.people;
    let box = null;
    const placed = [];
    const pos = (el) => {
      const [x, y] = el._xy;
      if (!box) { el.style.left = x + 'px'; el.style.top = (y - 80) + 'px'; return; }
      el.style.left = (box.ix + (x / REF_W) * box.iw - box.ox) / box.k + 'px';
      el.style.top = (box.iy + (y / REF_H) * box.ih - box.oy) / box.k + 'px';
    };
    const at = (el, xy) => { el._xy = xy; if (!placed.includes(el)) placed.push(el); pos(el); return el; };

    const tags = P.map((p) => at(h('span', { class: 'm6-cs-tag' }, p.name), p.tag));
    const ring = h('span', { class: 'm6-cs-ring', 'aria-hidden': 'true' });
    const card = at(h('section', { class: 'm6-cs-card', 'aria-live': 'polite', dataset: { interaction: '' } }), screen.card);
    const scene = h('div', { class: 'm6-cs' }, tags, ring, card);

    const search = (p) => h('p', { class: 'm6-cs-search' }, icon('search', { size: 22 }), h('span', {}, p.search));
    const btn = (label, cls, action, on) => { const b = h('button', { class: 'm6-cs-btn ' + cls, type: 'button', dataset: { action } }, label); b.addEventListener('click', on); return b; };

    function ask(i, focus) {
      const p = P[i];
      tags.forEach((t, k) => { t.dataset.now = String(k === i); });
      at(ring, p.head); ring.style.setProperty('--r', (p.ring || 120) + 'px'); ring.hidden = false;
      const pay = btn(L.pay, '', 'pay', () => tell(i, 'pay')), pass = btn(L.pass, 'm6-cs-alt', 'pass', () => tell(i, 'pass'));
      card.replaceChildren(h('p', { class: 'm6-cs-who' }, p.name), search(p), h('div', { class: 'm6-cs-two' }, pay, pass));
      if (focus) pay.focus({ preventScroll: true });
    }
    function tell(i, choice) {
      const p = P[i], last = i === P.length - 1;
      tags[i].dataset.done = 'true'; tags[i].dataset.good = String((choice === 'pay') === !!p.worth); tags[i].replaceChildren(icon(tags[i].dataset.good === 'true' ? 'check' : 'x', { size: 18 }), p.name);
      const go = btn(last ? L.finish : L.next, 'm6-cs-go', 'nextPerson', () => (last ? closing(true) : ask(i + 1, true)));
      card.replaceChildren(h('p', { class: 'm6-cs-who' }, p.name), search(p), h('p', { class: 'm6-cs-verdict', dataset: { good: String((choice === 'pay') === !!p.worth) } }, choice === 'pay' ? p.pay : p.pass), go);
      go.focus({ preventScroll: true });
    }
    function closing(focus, done) {
      ring.hidden = true;
      tags.forEach((t) => { t.dataset.now = 'false'; t.dataset.done = 'true'; });
      const C = screen.closing;
      const key = h('p', { class: 'm6-cs-key', hidden: true }, C.keyLine);
      const opts = C.options.map((o) => h('button', { class: 'm6-cs-btn m6-cs-alt', type: 'button', 'aria-pressed': 'false', dataset: { id: o.id } }, o.label));
      const land = (o, live) => {
        opts.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === o.id)));
        key.hidden = false; key.textContent = o.reply && live ? o.reply : C.keyLine;
        if (live) { ctx.flags.set('pick', o.id); ctx.answer({ trackingId: screen.tracking[0].id, response: o.id, result: 'neutral' }); }
        ctx.complete(); ctx.unlockNext({ focus: false });
      };
      opts.forEach((b, k) => b.addEventListener('click', () => land(C.options[k], true)));
      card.replaceChildren(h('p', { class: 'm6-cs-who' }, L.sentence), h('p', { class: 'm6-cs-sent' }, C.text), h('div', { class: 'm6-cs-two m6-cs-stack' }, opts), key);
      if (done) land(C.options.find((o) => o.id === ctx.flags.get('pick')) || C.options[0], false);
      else if (focus) opts[0].focus({ preventScroll: true });
    }

    ctx.shell({ name: 'clickScene', kind: 'stage', head: { context: screen.context || null, action: screen.lead || null }, body: [scene], feedback: false });
    ctx.zones.setHintVisible?.(false);

    // the photo's box on screen (the ground covers the stage), so every part stays on its person in any window
    const [px, py] = String(screen.photo?.position || '50% 50%').split(/\s+/).map((v) => parseFloat(v) / 100);
    const img = new Image();
    const measure = () => {
      const g = document.querySelector('.w-g-full') || document.querySelector('.w-scene');
      if (!g || !img.naturalWidth || !scene.offsetWidth) return;
      const b = g.getBoundingClientRect(), s = scene.getBoundingClientRect(), a = img.naturalWidth / img.naturalHeight;
      let iw, ih, ix, iy;
      if (b.width / b.height > a) { iw = b.width; ih = b.width / a; ix = b.left; iy = b.top + (b.height - ih) * (isNaN(py) ? 0.5 : py); }
      else { ih = b.height; iw = b.height * a; iy = b.top; ix = b.left + (b.width - iw) * (isNaN(px) ? 0.5 : px); }
      box = { ix, iy, iw, ih, ox: s.left, oy: s.top, k: s.width / scene.offsetWidth };
      scene.style.setProperty('--fit', String(iw / REF_W / box.k));
      placed.forEach(pos);
    };
    img.addEventListener('load', measure);
    img.src = screen.photo?.src || '';
    window.addEventListener('resize', measure);
    requestAnimationFrame(measure);

    if (!reducedMotion() && !ctx.revisit) scene.dataset.move = 'on';
    if (ctx.revisit) closing(false, true);
    else { ask(0, false); ctx.need(screen.needLabel || ui.footer.need?.default); }
    return { unmount() { window.removeEventListener('resize', measure); } };
  },
  words(screen, { opt = (l) => l } = {}) {
    const p = screen.people[0];
    return [['person', [screen.context, screen.lead, ...screen.people.map((x) => x.name), p.search, ...opt([screen.labels.pay, screen.labels.pass])]],
      ['closing', [screen.context, screen.labels.sentence, screen.closing.text, ...opt(screen.closing.options.map((o) => o.label)), screen.closing.keyLine]]];
  },
};
