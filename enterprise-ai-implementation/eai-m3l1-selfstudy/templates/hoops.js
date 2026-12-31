// hoops: this lesson's own mechanic for the kit's reveal game (EAI M3 L1, B1; Noy approved the sketch 13 Dec 2026:
// "I really loved the basketball"). Four hoops on a dark wall in the course's look (dark glass boards, turquoise
// rims), one per arrow of the Module 1 architecture. The learner drags the ball back, aims and lets go; a basket
// lights its board and the shared game opens the arrow's card. A miss drops the ball and costs nothing. From the
// keyboard, a hoop's key button throws at it. Registered with registerMechanic, so no kit file changes (PRC-22).
// Also registers the card media kind "arch": the HR assistant's architecture, small, with the card's arrow lit
// (kit 0.3.6: check knows the media kinds a lesson's templates register).
import { h } from '../src/util.js?v=74812668';
import { registerMechanic } from '../src/templates/revealGame.js?v=74812668';
import { icon } from '../src/icons.js?v=74812668';
import { createGhost } from '../src/ghost.js?v=74812668';
import { registerMedia } from '../src/media.js?v=74812668';

const W = 1232, H = 552;
const REST = { x: 616, y: 482, r: 40 };
const BOARD = { w: 204, h: 126, top: 118 };      // (Noy, 21 Dec 2026: "still stretched to the sides": bigger hoops, closer)         // the backboard, its top edge at y 100 (clear of the task box)
const RIM = { y: 268, rx: 64, ry: 12 };             // the rim under the board
// a real basketball's orange (Noy, 13 Dec 2026), light to shadow
const BALL = ['rgb(255,138,126)', 'rgb(238,49,36)', 'rgb(196,34,22)', 'rgb(110,18,11)'];
const NET = 58;                                       // the net's depth under the rim
const TOKENS = { tq: '--wl-turquoise', teal: '--wl-teal', aqua: '--wl-aqua-text', white: '--wl-white', glass: '--wl-glass-text',
  ground: '--wl-o1-ground', stage: '--wl-stage-ground', ball1: '--wl-rg-ball-1', ball2: '--wl-rg-ball-2', ball3: '--wl-rg-ball-3', ball4: '--wl-rg-ball-4' };

export const hoops = {
  size: { w: W, h: H },
  slots(n) {
    const step = n > 1 ? Math.min(262, (W - 2 * 150) / (n - 1)) : 0,  // (Noy, 21 Dec 2026: 310 looked smeared to the sides)
      from = W / 2 - (step * (n - 1)) / 2;
    return Array.from({ length: n }, (_, k) => ({ x: from + k * step, y: RIM.y }));
  },
  keyBox: (it) => ({ x: it.x - BOARD.w / 2, y: BOARD.top, w: BOARD.w, h: RIM.y + NET + 44 - BOARD.top }),
  openBox: (it) => ({ x: it.x - BOARD.w / 2, y: BOARD.top, w: BOARD.w, h: RIM.y + NET + 44 - BOARD.top }),

  create(api) {
    const { cx, items, reduce, game } = api;
    const C = api.tokens(TOKENS);
    let ball ={ x: REST.x, y: REST.y, r: REST.r, state: 'rest', front: true }, aim = null, sparks = [];

    /* ---- drawing ---- */
    function wall(now) {
      const g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, C.ground); g.addColorStop(0.75, C.stage); g.addColorStop(1, C.ground);
      cx.fillStyle = g; cx.fillRect(0, 0, W, H);
      // three soft turquoise light strips on the wall, and the floor's edge
      for (const x of [140, 616, 1092]) { const lg = cx.createRadialGradient(x, 20, 0, x, 20, 420); lg.addColorStop(0, 'rgba(90,179,170,.16)'); lg.addColorStop(1, 'rgba(90,179,170,0)'); cx.fillStyle = lg; cx.fillRect(0, 0, W, H); }
      cx.fillStyle = 'rgba(0,0,0,.35)'; cx.fillRect(0, 430, W, H - 430);
      cx.strokeStyle = 'rgba(90,179,170,.45)'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(0, 430); cx.lineTo(W, 430); cx.stroke();
      if (!reduce) { const p = (Math.sin(now / 1400) + 1) / 2; cx.fillStyle = `rgba(143,224,214,${0.03 + p * 0.03})`; cx.fillRect(0, 0, W, 430); }
    }
    function board(it) {
      const x = it.x - BOARD.w / 2, y = BOARD.top;
      cx.save();
      if (it.open || it.hover) { cx.shadowColor = C.aqua; cx.shadowBlur = it.open ? 30 : 22; }
      cx.fillStyle = 'rgba(14,34,48,.9)'; cx.beginPath(); cx.roundRect(x, y, BOARD.w, BOARD.h, 12); cx.fill();
      cx.shadowColor = 'transparent';
      cx.strokeStyle = it.open ? C.aqua : 'rgba(143,224,214,.55)'; cx.lineWidth = it.open ? 3 : 2; cx.stroke();
      // the inner square over the rim, as on a real backboard
      cx.strokeStyle = 'rgba(143,224,214,.35)'; cx.lineWidth = 2; cx.strokeRect(it.x - 42, y + BOARD.h - 56, 84, 46);
      cx.fillStyle = it.open ? C.aqua : C.white; cx.font = '800 56px Assistant, Arial, sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
      cx.fillText(String(it.n ?? it.k + 1), it.x, y + 48);
      if (it.open) { // a tick in the board's corner
        const tx = x + BOARD.w - 18, ty = y + 18;
        cx.fillStyle = C.teal; cx.beginPath(); cx.arc(tx, ty, 12, 0, 7); cx.fill();
        cx.strokeStyle = C.white; cx.lineWidth = 2.6; cx.beginPath(); cx.moveTo(tx - 5, ty); cx.lineTo(tx - 1, ty + 4); cx.lineTo(tx + 6, ty - 4); cx.stroke();
      }
      cx.restore();
    }
    function rimBack(it) { cx.strokeStyle = 'rgba(90,179,170,.55)'; cx.lineWidth = 4; cx.beginPath(); cx.ellipse(it.x, RIM.y, RIM.rx, RIM.ry, 0, Math.PI, 2 * Math.PI); cx.stroke(); }
    function rimFront(it) {
      cx.save(); cx.shadowColor = C.tq; cx.shadowBlur = it.flash ? 26 : 12;
      cx.strokeStyle = C.tq; cx.lineWidth = 5; cx.beginPath(); cx.ellipse(it.x, RIM.y, RIM.rx, RIM.ry, 0, 0, Math.PI); cx.stroke(); cx.restore();
      if (it.flash) it.flash = Math.max(0, it.flash - 0.04);
    }
    function net(it, now) {
      const sway = it.swish ? Math.sin((now - it.swish) / 60) * Math.max(0, 1 - (now - it.swish) / 900) * 8 : 0;
      cx.strokeStyle = 'rgba(143,224,214,.55)'; cx.lineWidth = 1.4;
      const top = RIM.y + 2, bot = RIM.y + NET, n = 7;
      for (let i = 0; i <= n; i++) {
        const a = -RIM.rx + (2 * RIM.rx * i) / n, b = -RIM.rx * 0.6 + (2 * RIM.rx * 0.6 * i) / n;
        cx.beginPath(); cx.moveTo(it.x + a, top); cx.quadraticCurveTo(it.x + (a + b) / 2 + sway, (top + bot) / 2, it.x + b + sway * 0.6, bot); cx.stroke();
        if (i < n) { const a2 = -RIM.rx + (2 * RIM.rx * (i + 1)) / n, b2 = -RIM.rx * 0.6 + (2 * RIM.rx * 0.6 * (i + 1)) / n; cx.beginPath(); cx.moveTo(it.x + a, top); cx.lineTo(it.x + b2 + sway * 0.6, bot); cx.moveTo(it.x + a2, top); cx.lineTo(it.x + b + sway * 0.6, bot); cx.stroke(); }
      }
    }
    // the hoop's name on a dark pill, bold and white, so it reads sharp on the wall (Noy, 14 Dec 2026: "blurry")
    function label(it) {
      cx.font = '800 20px Assistant, Arial, sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
      const w = cx.measureText(it.name).width + 30, y = RIM.y + NET + 32;
      cx.fillStyle = it.open ? 'rgba(62,134,143,.9)' : 'rgba(6,18,26,.88)'; cx.beginPath(); cx.roundRect(it.x - w / 2, y - 16, w, 32, 16); cx.fill();
      cx.strokeStyle = it.open ? C.aqua : 'rgba(143,224,214,.45)'; cx.lineWidth = 1.5; cx.stroke();
      cx.fillStyle = C.white; cx.fillText(it.name, it.x, y + 1);
    }
    const trajectory = (tx, ty) => { const pts = [], peak = Math.min(REST.y, ty) - 120; for (let k = 0; k <= 40; k++) { const t = k / 40; pts.push([REST.x + (tx - REST.x) * t, (1 - t) * (1 - t) * REST.y + 2 * (1 - t) * t * peak + t * t * ty]); } return pts; };
    function drawAim() {
      if (!aim) return;
      trajectory(aim.x, aim.y).forEach(([x, y], n) => { if (n % 2 || n < 3) return; const t = n / 40; cx.fillStyle = `rgba(255,255,255,${0.9 - t * 0.4})`; cx.beginPath(); cx.arc(x, y, 5 - t * 3, 0, 7); cx.fill(); });
      cx.strokeStyle = aim.target ? C.aqua : 'rgba(255,255,255,.9)'; cx.lineWidth = 3; cx.beginPath(); cx.arc(aim.x, aim.y, 14, 0, 7); cx.stroke();
    }
    function drawBall(now) {
      const { x, y, r } = ball;
      if (ball.state === 'rest') { cx.fillStyle = 'rgba(0,0,0,.4)'; cx.beginPath(); cx.ellipse(x + 4, REST.y + r * 0.95, r * 0.95, r * 0.22, 0, 0, 7); cx.fill(); }
      const rg = cx.createRadialGradient(x - r * 0.38, y - r * 0.42, r * 0.08, x, y, r * 1.05);
      rg.addColorStop(0, BALL[0]); rg.addColorStop(0.35, BALL[1]); rg.addColorStop(0.8, BALL[2]); rg.addColorStop(1, BALL[3]);
      cx.fillStyle = rg; cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.fill();
      // a basketball's seams
      cx.strokeStyle = 'rgba(25,12,4,.9)'; cx.lineWidth = Math.max(1.4, r * 0.07);
      cx.beginPath(); cx.moveTo(x - r, y); cx.lineTo(x + r, y); cx.stroke(); cx.beginPath(); cx.moveTo(x, y - r); cx.lineTo(x, y + r); cx.stroke();
      cx.beginPath(); cx.arc(x - r * 1.05, y, r * 0.75, -0.95, 0.95); cx.stroke(); cx.beginPath(); cx.arc(x + r * 1.05, y, r * 0.75, Math.PI - 0.95, Math.PI + 0.95); cx.stroke();
      if (ball.state === 'rest' && !aim && !api.allOpen()) { const p = reduce ? 0.5 : (Math.sin(now / 350) + 1) / 2; cx.strokeStyle = `rgba(143,224,214,${0.35 + p * 0.5})`; cx.lineWidth = 3; cx.beginPath(); cx.arc(x, y, r + 8 + p * 6, 0, 7); cx.stroke(); }
    }
    function draw(now) {
      wall(now);
      items.forEach(board); items.forEach(rimBack);
      if (!ball.front) drawBall(now);            // dropping through the net: the ball is behind the front of the rim
      items.forEach((it) => net(it, now)); items.forEach(rimFront); items.forEach(label);
      sparks = sparks.filter((s) => s.life > 0);
      sparks.forEach((s) => { s.x += s.vx; s.y += s.vy; s.vy += 0.25; s.life -= 1; cx.fillStyle = `rgba(143,224,214,${Math.min(1, s.life / 25)})`; cx.beginPath(); cx.arc(s.x, s.y, 2.6, 0, 7); cx.fill(); });
      if (ball.state === 'rest') ball.y = REST.y + (reduce ? 0 : Math.sin(now / 400) * 2.5);
      drawAim();
      if (ball.front) drawBall(now);
    }

    /* ---- input: drag the ball back, aim, let go ---- */
    const hitTest = (p) => items.find((it) => !it.open && Math.abs(p.x - it.x) < BOARD.w / 2 && p.y > BOARD.top - 10 && p.y < RIM.y + NET);
    const near = (p) => Math.hypot(p.x - REST.x, p.y - REST.y) < REST.r * 2.4;
    function down(p) { if (ball.state !== 'rest' || api.cardOpen() || !near(p)) return false; aim = { x: REST.x, y: REST.y - 220, target: null }; game.dataset.aiming = 'true'; return true; }
    function move(p) { if (!aim) { game.dataset.grab = String(near(p) && ball.state === 'rest'); return; } aim.x = p.x; aim.y = Math.min(p.y, REST.y - 80); aim.target = hitTest(aim) || null; items.forEach((it) => (it.hover = it === aim.target)); }
    function up() { if (!aim) return; const a = aim; aim = null; delete game.dataset.aiming; items.forEach((it) => (it.hover = false)); throwAt(a.target ? a.target.x : a.x, a.target ? RIM.y - 14 : a.y, a.target); }
    function cancel() { aim = null; delete game.dataset.aiming; }
    function activate(it) { if (!it.open && ball.state === 'rest') throwAt(it.x, RIM.y - 14, it); }

    function throwAt(tx, ty, target) {
      ball.state = 'flying';
      const pts = trajectory(tx, ty), dur = reduce ? 1 : 650, start = performance.now();
      const step = (now) => {
        if (!api.alive()) return;
        const t = Math.max(0, Math.min(1, (now - start) / dur)), [x, y] = pts[Math.round(t * 40)];
        ball.x = x; ball.y = y; ball.r = REST.r - (REST.r - 22) * t;
        if (t < 1) { requestAnimationFrame(step); return; }
        if (target) swish(target); else miss();
      };
      requestAnimationFrame(step);
    }
    // the basket: the ball drops through the rim and the net, the rim flashes, the board lights, the card opens
    function swish(it) {
      ball.front = false; it.flash = 1; it.swish = performance.now();
      for (let n = 0; n < 26; n++) sparks.push({ x: it.x + (Math.random() - 0.5) * 2 * RIM.rx, y: RIM.y, vx: (Math.random() - 0.5) * 5, vy: -Math.random() * 4 - 1, life: 30 + Math.random() * 25 });
      const start = performance.now(), y0 = ball.y;
      const fall = (now) => { if (!api.alive()) return; const t = Math.min(1, (now - start) / (reduce ? 1 : 420)); ball.y = y0 + (RIM.y + NET + 10 - y0) * t; if (t < 1) requestAnimationFrame(fall); else resetBall(250); };
      requestAnimationFrame(fall);
      api.reveal(it, reduce ? 0 : 650);
    }
    function miss() { const start = performance.now(), y0 = ball.y; const fall = (now) => { if (!api.alive()) return; const t = Math.min(1, (now - start) / 380); ball.y = y0 + (440 - ball.r - y0) * t * t; if (t < 1) requestAnimationFrame(fall); else { api.say(api.ui.miss); resetBall(350); } }; requestAnimationFrame(fall); }
    function resetBall(delay) { setTimeout(() => { ball = { x: REST.x, y: REST.y, r: REST.r, state: 'rest', front: true }; }, delay); }
    // the hand shows the one move once: from the ball up to a hoop (it throws nothing)
    let hand = null;
    if (!items.some((it) => it.open)) requestAnimationFrame(() => {
      const stage = game.closest('.w-stage'), cv = game.querySelector('canvas'); if (!stage || !api.alive()) return;
      const at = (x, y) => () => { const r = cv.getBoundingClientRect(); return { x: r.left + (x / W) * r.width, y: r.top + (y / H) * r.height }; };
      hand = createGhost(stage, { ui: { buttons: { showMe: '' } }, pointOnly: true, steps: () => [{ point: at(REST.x, REST.y), hold: 300 }, { point: at(items[0].x, RIM.y), sweep: true, hold: 900 }] });
    });
    return { draw, down, move, up, cancel, activate, destroy: () => hand?.cancel() };
  },
};
registerMechanic('hoops', hoops);

/* ---- the card's media: the HR assistant's architecture as a flow, the card's arrow alive ---- */
// Redrawn 14 Dec 2026 (Noy: "too many arrows, a mess, not clear which number we are on; more visual"): four round
// stations with icons (names above), one clear line per arrow; the answer (3) curves under the row so no two arrows
// run side by side. The card's arrow is thick, turquoise, its dashes flowing toward the head, with a big number
// badge; the other arrows are thin and faint, their numbers small. The stations this arrow joins light up.
const SVG = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}, ...kids) => { const e = document.createElementNS(SVG, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); kids.forEach((c) => e.append(c)); return e; };
// stations [cx, cy, icon, where the name sits]; in a 600 x 250 drawing
const NODES = { employee: [76, 86, 'user', 'top'], assistant: [300, 86, 'spark', 'top'], source: [524, 86, 'file-text', 'top'], person: [300, 210, 'users', 'right'] };
const R = 32;
// arrows: a path, and where its number sits
const ARROWS = [
  { n: 1, d: `M${76 + R + 6} 86 L${300 - R - 8} 86`, at: [188, 86] },
  { n: 2, d: `M${300 + R + 6} 86 L${524 - R - 8} 86`, at: [412, 86] },
  { n: 3, d: `M${300 - 22} ${86 + 24} Q188 176 ${76 + 20} ${86 + R + 2}`, at: [188, 146] },
  { n: 4, d: `M300 ${86 + R + 6} L300 ${210 - R - 8}`, at: [300, 148] },
];
function arch(m) {
  const names = m.names || {};
  const svg = el('svg', { viewBox: '0 0 600 250', class: 'm-arch', role: 'img', 'aria-label': m.alt || '' });
  svg.append(el('defs', {},
    el('marker', { id: 'm-arch-head', viewBox: '0 0 10 10', refX: '8', refY: '5', markerWidth: '6', markerHeight: '6', orient: 'auto-start-reverse' }, el('path', { d: 'M0 0L10 5L0 10z', class: 'm-arch-head' })),
    el('marker', { id: 'm-arch-head-lit', viewBox: '0 0 10 10', refX: '7', refY: '5', markerWidth: '4.2', markerHeight: '4.2', orient: 'auto-start-reverse' }, el('path', { d: 'M0 0L10 5L0 10z', class: 'm-arch-head-lit' }))));
  const lit = ARROWS.find((a) => a.n === m.lit);
  for (const a of ARROWS.filter((x) => x !== lit)) {
    svg.append(el('g', { class: 'm-arch-arrow', 'data-lit': 'false' }, el('path', { d: a.d, 'marker-end': 'url(#m-arch-head)' }),
      el('circle', { cx: a.at[0], cy: a.at[1], r: 10 }), el('text', { x: a.at[0], y: a.at[1] + 4.5, 'text-anchor': 'middle' }, String(a.n))));
  }
  for (const [id, [x, y, ic, side]] of Object.entries(NODES)) {
    const on = (m.on || []).includes(id);
    const g = el('g', { class: 'm-arch-node', 'data-on': String(on) }, el('circle', { cx: x, cy: y, r: R }));
    const fo = el('foreignObject', { x: x - 14, y: y - 14, width: 28, height: 28 }); fo.append(icon(ic, { size: 28 })); g.append(fo);
    g.append(side === 'top' ? el('text', { x, y: y - R - 14, 'text-anchor': 'middle' }, names[id] || id) : el('text', { x: x + R + 14, y: y + 6, 'text-anchor': 'start' }, names[id] || id));
    svg.append(g);
  }
  if (lit) { // last, so it lies over everything: the glow, the flowing line, the big number
    svg.append(el('g', { class: 'm-arch-arrow', 'data-lit': 'true' },
      el('path', { d: lit.d, class: 'm-arch-glow' }), el('path', { d: lit.d, class: 'm-arch-flow', 'marker-end': 'url(#m-arch-head-lit)' }),
      el('circle', { cx: lit.at[0], cy: lit.at[1], r: 19 }), el('text', { x: lit.at[0], y: lit.at[1] + 7.5, 'text-anchor': 'middle' }, String(lit.n))));
  }
  return h('div', { class: 'm-arch-wrap', 'aria-hidden': m.alt ? null : 'true' }, svg);
}
registerMedia('arch', arch);