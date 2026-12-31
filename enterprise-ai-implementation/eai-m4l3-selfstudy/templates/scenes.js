// EAI M4 L3: the scenes, one big familiar thing on each screen (the rethink of 24 to 27 Dec 2026, planning/RETHINK.md).
//   sameHouse  (A1) one sentence to a builder, three different houses: what you do not say, somebody else decides
//   talk       (B1) Maya asks for an app: a chat inside a real phone; the learner picks what to write back
//   balloon    (C5) eight features as sacks: the balloon flies when only the core is left
//   tower      (A6) the eight questions as wooden blocks: each one rests on the one before it
//   moments    (A5, B3, D3, E6) a photo and a few steps: { pics, look, nodes }. A node: { title,
//              text, points [[lead, text]], pic, light [[cx, cy, rx, ry]], screen, asks [[label, node id]], then, thenLabel }.
//              An ask that was used leaves its list; when none is left, `then` opens. A node with no asks and no `then` ends.
// Noy approved the first three as sketches (24 and 27 Dec 2026). Words are all in the content. Look: lesson.css, prefix q-.
import { h, reducedMotion } from '../src/util.js?v=e440b070';
import { layout } from '../src/templates/stage.js?v=e440b070';

const done = (ctx) => { ctx.complete(); ctx.unlockNext({ focus: false }); };
const need = (ctx) => { if (ctx.revisit) ctx.unlockNext({ focus: false }); else ctx.need(ctx.screen.need); }; // (a second visit plays again with Next open)
const btn = (label, cls, fn) => { const b = h('button', { class: cls, type: 'button' }, label); b.addEventListener('click', fn); return b; };
const main = (label, fn) => btn(label, 'm-btn m-btn-main q-go', fn);
const again = (el, cls) => { if (reducedMotion()) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
const stage = (ctx, name, ...kids) => { ctx.zones.setHintVisible(false); layout(ctx, name, h('div', { class: 'q-scene' }, ...kids, h('div', { hidden: true }, ctx.zones.band))); };
const img = (cls, src) => h('img', { class: cls, src, alt: '', 'aria-hidden': 'true' }); // (pictures behind the scene take no clicks: lesson.css)
// new buttons take the place of the pressed one: the keyboard stays on the scene
const swap = (box, kids) => { const had = box.contains(document.activeElement); box.replaceChildren(...kids); if (had) box.querySelector('button')?.focus({ preventScroll: true }); };

/* ---- The same sentence, another house ---- */
export const sameHouse = {
  scene: () => 'focus', ground: () => ({ kind: 'full' }),
  words: (S) => [S.endTitle, S.endSub, S.rowHouse, S.rowApp],
  mount(ctx) {
    const S = ctx.screen, N = S.houses.length; let k = -1;
    const pics = S.houses.map((x) => img('q-house', x));
    const line = h('p', { class: 'q-line' }, S.sentence), sub = h('p', { class: 'q-sub', 'aria-live': 'polite' });
    const go = main(S.build, () => { k++; paint(); });
    const five = h('table', { class: 'q-five', hidden: true },
      h('thead', {}, h('tr', {}, h('td', {}), S.five.map((f) => h('th', { scope: 'col' }, f[0])))),
      h('tbody', {}, [S.rowHouse, S.rowApp].map((r, i) => h('tr', {}, h('th', { scope: 'row' }, r), S.five.map((f) => h('td', {}, f[i + 1]))))));
    const intro = img('q-house q-desk', S.introPhoto);
    const box = h('div', { class: 'q-foot' }, ctx.zones.instruction, line, sub, five, go);
    stage(ctx, 'sameHouse', ...pics, intro, box);
    function paint() {
      const end = k > N, pre = k < 0; intro.dataset.on = String(pre);
      pics.forEach((p, i) => { p.dataset.on = String(i === Math.min(k, N) - 1); p.dataset.dim = String(end); });
      box.dataset.empty = String(k === 0);
      ctx.zones.instruction.textContent = pre ? S.introTitle : end ? S.endTitle : S.titles[k];
      line.hidden = end || pre; box.dataset.pre = String(pre); five.hidden = !end; box.dataset.end = String(end); sub.textContent = pre ? S.introText : end ? S.endSub : '';
      go.textContent = pre ? S.introButton : k === 0 ? S.build : k < N ? S.again : S.why; go.hidden = end;
      again(box, 'q-in');
      if (end) done(ctx); else need(ctx);
    }
    paint();
  },
};

/* ---- Maya writes to you: a chat inside a real phone ---- */
export const talk = {
  scene: () => 'focus', ground: () => ({ kind: 'full' }),
  words: (S) => [S.endTitle, S.endText],
  mount(ctx) {
    const S = ctx.screen; let at = 'start', timer = 0;
    const feed = h('div', { class: 'q-feed', role: 'log', 'aria-live': 'polite', 'aria-label': S.day, tabindex: '0' }, h('p', { class: 'q-day' }, S.day));
    const phone = h('div', { class: 'q-phone' }, h('div', { class: 'q-chathd' }, img('', S.face), h('p', {}, h('b', {}, S.name), S.status)), feed);
    const text = h('p', { class: 'q-note' }), opts = h('div', { class: 'q-asks', tabindex: '-1' });
    const col = h('div', { class: 'q-col' }, ctx.zones.instruction, text, opts);
    stage(ctx, 'talk', img('q-phonepic', S.phone), phone, col);
    const add = (who, x) => { const b = h('p', { class: 'q-msg', dataset: { who } }, x); feed.append(b); again(b, 'q-in'); feed.scrollTop = feed.scrollHeight; return b; };
    const right = (title, body, btns) => { ctx.zones.instruction.textContent = title; text.textContent = body; text.hidden = !body; swap(opts, btns); again(col, 'q-in'); };
    const ask = () => {
      const n = S.nodes[at];
      if (!n.asks) { right(S.endTitle, S.endText, []); done(ctx); return; }
      right(S.askTitle, '', n.asks.map(([q, to]) => btn(q, 'q-ask', () => {
        add('me', q); at = to; opts.focus({ preventScroll: true }); right(S.waiting, '', []);
        const dots = add('maya', ''); dots.dataset.typing = 'true'; dots.append(h('i'), h('i'), h('i')); feed.scrollTop = feed.scrollHeight;
        timer = setTimeout(() => { dots.remove(); add('maya', S.nodes[at].says); const f = document.activeElement === opts; ask(); if (f) opts.querySelector('button')?.focus({ preventScroll: true }); }, reducedMotion() ? 0 : 1100);
      })));
    };
    add('maya', S.nodes.start.says);
    right(S.introTitle, S.introText, [main(S.introButton, ask)]); need(ctx);
    return { unmount() { clearTimeout(timer); } };
  },
};

/* ---- The balloon: what can wait? ---- */
export const balloon = {
  scene: () => 'focus', ground: () => ({ kind: 'full' }),
  words: (S, { opt }) => [S.start, ...opt(S.sacks.map((x) => x.text))],
  mount(ctx) {
    const S = ctx.screen, W = S.sacks.filter((x) => !x.core).length; let out = 0;
    const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 1280 640'); svg.setAttribute('class', 'q-ropes'); svg.setAttribute('aria-hidden', 'true');
    const sky = img('q-sky', S.sky), say = h('p', { class: 'q-say', 'aria-live': 'polite' }, S.start);
    const fly = h('div', { class: 'q-fly' });
    const sacks = S.sacks.map((x, i) => {
      const left = i % 2 === 0, row = Math.floor(i / 2), px = left ? [95, 355, 225, 485][row] : [1185, 925, 1055, 795][row], py = [438, 438, 462, 462][row];
      const p = document.createElementNS(NS, 'path');
      p.setAttribute('d', `M ${px} ${py - 48} L ${left ? 622 : 658} 424`); svg.append(p);
      const b = btn('', 'q-sack', () => {
        say.textContent = x.why;
        if (x.core) { again(b, 'q-shake'); b.dataset.core = 'true'; return; }
        b.disabled = true; b.dataset.gone = 'true'; p.remove(); out++; paint();
      });
      b.append(h('i', { class: 'q-knot' }), h('span', {}, x.text)); b.style.setProperty('left', px + 'px'); b.style.setProperty('top', py + 'px'); return b;
    });
    fly.append(svg, img('q-balloon', S.balloon), ...sacks);
    const intro = h('div', { class: 'q-intro' }, h('small', {}, S.introLabel), h('b', {}, S.introTitle), h('p', {}, S.introText), main(S.introButton, () => { scene.dataset.pre = 'false'; again(fly, 'q-in'); sacks[0].focus({ preventScroll: true }); if (!ctx.revisit) ctx.ghost({ type: 'sack', delay: 900, steps: () => [{ el: sacks[4].querySelector('.q-knot'), act: false, hold: 900 }], restore: () => {} }); }));
    stage(ctx, 'balloon', sky, fly, h('div', { class: 'q-top' }, ctx.zones.instruction), say, intro);
    const scene = sky.parentElement; scene.dataset.pre = 'true';
    function paint() {
      const end = out === W, up = out / W;
      sky.style.setProperty('transform', `translateY(${-620 + (end ? 560 : up * 90)}px)`);
      fly.style.setProperty('transform', `translateY(${end ? -4 : 4 - up * 14}px) scale(.92)`);
      fly.dataset.end = String(end);
      if (!end) { need(ctx); if (out) ctx.zones.instruction.textContent = W - out === 1 ? S.stillOne : S.still.replace('{n}', W - out); return; }
      sacks.filter((b) => !b.dataset.gone).forEach((b, i) => { b.dataset.core = 'true'; b.disabled = true; b.style.setProperty('left', (i ? 745 : 535) + 'px'); b.style.setProperty('top', '466px'); });
      svg.replaceChildren(); ctx.zones.instruction.textContent = S.endTitle; say.textContent = S.endSub; done(ctx);
    }
    paint();
  },
};

/* ---- The tower: eight questions, each resting on the one before it ---- */
export const tower = {
  scene: () => 'focus', ground: () => ({ kind: 'full' }),
  words: (S, { opt }) => [S.instruction, S.text, ...opt(S.blocks)],
  mount(ctx) {
    const S = ctx.screen, weak = S.weak;
    const blocks = S.blocks.map((t, i) => { const b = btn('', 'q-block', () => pull()); b.append(h('i', {}, String(i + 1)), h('span', {}, t)); b.disabled = true; b.style.setProperty('--i', String(i)); b.dataset.on = 'false'; return b; });
    const text = h('p', { class: 'q-note', 'aria-live': 'polite' }), opts = h('div', { class: 'q-asks' });
    const col = h('div', { class: 'q-col' }, ctx.zones.instruction, text, opts);
    const pile = h('div', { class: 'q-pile' }, blocks);
    stage(ctx, 'tower', img('q-pic q-table', S.table), pile, col);
    const right = (title, body, btns) => { ctx.zones.instruction.textContent = title; text.textContent = body; swap(opts, btns); again(col, 'q-in'); };
    function pull() { blocks[weak].disabled = true; pile.dataset.state = 'fallen'; right(S.fallTitle, S.fallText, [main(S.fallButton, () => { pile.dataset.state = 'back'; right(S.endTitle, S.endText, []); done(ctx); })]); opts.querySelector('button').focus({ preventScroll: true }); }
    // the tower builds itself on arrival; one thing to do: pull out the weak block
    need(ctx); blocks[weak].disabled = false; pile.dataset.state = 'weak'; right(S.instruction, S.text, []);
    blocks.forEach((b, i) => { b.style.setProperty('--d', String(i)); if (reducedMotion()) b.dataset.on = 'true'; else { void b.offsetWidth; requestAnimationFrame(() => { b.dataset.on = 'true'; }); } });
  },
};

/* ---- A photo and a few steps ---- */
export const moments = {
  scene: () => 'focus', ground: () => ({ kind: 'full' }),
  words: (S) => { const n = Object.values(S.nodes).find((x) => !x.asks && !x.then); return [n.title, n.text, ...(n.points || []).flat()].filter(Boolean); },
  mount(ctx) {
    const S = ctx.screen, used = new Set();
    const pics = S.pics.map((x) => img('q-pic', x));
    const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 640 640'); svg.setAttribute('class', 'q-light'); svg.setAttribute('aria-hidden', 'true');
    const scr = S.nodes.start.screen ? h('div', { class: 'q-machine', 'aria-live': 'polite' }) : null;
    const text = h('p', { class: 'q-note', 'aria-live': 'polite' }), points = h('dl', { class: 'q-points' }), opts = h('div', { class: 'q-asks' });
    const col = h('div', { class: 'q-col' }, ctx.zones.instruction, text, points, opts);
    stage(ctx, 'moments', h('div', { class: 'q-frame', 'aria-hidden': 'true' }, ...pics), svg, scr, col);
    ctx.zones.main.querySelector('.q-scene').dataset.look = S.look;
    let first = true;
    function go(id) {
      const n = S.nodes[id]; used.add(id);
      const left = (n.asks || []).filter(([, to]) => !used.has(to));
      if (n.asks && !left.length && n.then) { go(n.then); return; }
      pics.forEach((p, i) => { p.dataset.on = String(i === (n.pic || 0)); p.style.setProperty('transform', n.zoom ? `scale(${n.zoom[0]})` : 'none'); if (n.zoom) p.style.setProperty('transform-origin', n.zoom[1]); });
      if (n.light) svg.innerHTML = '<defs><filter id="q-soft"><feGaussianBlur stdDeviation="16"/></filter><mask id="q-hole"><rect width="640" height="640" fill="white"/><g filter="url(#q-soft)">' + n.light.map(([x, y, a, b]) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="black"/>`).join('') + '</g></mask></defs><rect width="640" height="640" mask="url(#q-hole)"/>';
      if (scr && n.screen) { scr.textContent = n.screen; again(scr, 'q-in'); }
      ctx.zones.instruction.textContent = n.title; text.textContent = n.text || ''; text.hidden = !n.text;
      points.replaceChildren(...(n.points || []).map(([a, b]) => h('div', {}, h('dt', {}, a), h('dd', {}, b)))); points.hidden = !n.points;
      const list = n.asks ? left.map(([label, to]) => (n.asks.length === 1 ? main(label, () => go(to)) : btn(label, 'q-ask', () => go(to)))) : n.then ? [main(n.thenLabel, () => go(n.then))] : [];
      col.dataset.n = String(list.length); swap(opts, list); if (!first) again(col, 'q-in'); first = false;
      if (!n.asks && !n.then) done(ctx);
    }
    need(ctx); go('start');
  },
};
