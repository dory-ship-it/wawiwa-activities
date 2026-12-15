// The "bottles" mechanic of revealGame (kit 0.2.11; DM M2 L2 K1, the bottle range, Noy and Dor, 6 Dec 2026; prototype
// rounds: Self- Study/Digital Marketing/M2L2-k1-bottles). The items stand as glass bottles on a plank in a Wild West
// range (real glass in browns and dark greens, four shapes, no cork, colourful western labels, a paper name tag under
// each); the learner drags the ball, aims along a dotted arc and lets go; a hit shatters the bottle (shards, a flash,
// a short glass sound) and the shared game opens its card. A miss drops the ball and says so. From the keyboard, a
// bottle's key button throws at it.
// A mechanic is one module: size (the canvas's own units), slots(n) (where n items stand when the content names no
// slots or rail), keyBox(item) (the key button over an item, canvas units), and create(api), which returns
// { draw(now), down(p), move(p), up(), cancel(), activate(item), destroy() }. The shared part (src/templates/
// revealGame.js) owns the canvas, the backdrop, the keys, the cards, progress and completion. api: { cx, items, ui,
// reduce, game, tokens(map), alive(), cardOpen(), allOpen(), say(text), reveal(item, delayMs) }.
// Colours: the --wl-rg-* bottle tokens (src/tokens.css), read once at mount.
const W = 1232, H = 552, RAIL = 333, BS = 1.0;
const REST = { x: 616, y: 490, r: 46 };
const TOKENS = { glass1: '--wl-rg-glass-1', glass2: '--wl-rg-glass-2', glass3: '--wl-rg-glass-3', glass4: '--wl-rg-glass-4', glass5: '--wl-rg-glass-5', glass6: '--wl-rg-glass-6', glass7: '--wl-rg-glass-7', glass8: '--wl-rg-glass-8',
  paper1: '--wl-rg-paper-1', paper2: '--wl-rg-paper-2', paper3: '--wl-rg-paper-3', paper4: '--wl-rg-paper-4',
  ink1: '--wl-rg-ink-1', ink2: '--wl-rg-ink-2', ink3: '--wl-rg-ink-3', ink4: '--wl-rg-ink-4', ink5: '--wl-rg-ink-5',
  gold: '--wl-rg-gold', red: '--wl-rg-star-red', blue: '--wl-rg-star-blue', tq: '--wl-rg-star-teal', white: '--wl-rg-white',
  tagA: '--wl-rg-tag-a', tagB: '--wl-rg-tag-b', tagDoneA: '--wl-rg-tag-done-a', tagDoneB: '--wl-rg-tag-done-b', tagInk: '--wl-rg-tag-ink', tagDoneInk: '--wl-rg-tag-done-ink', teal: '--wl-rg-tick',
  ball1: '--wl-rg-ball-1', ball2: '--wl-rg-ball-2', ball3: '--wl-rg-ball-3', ball4: '--wl-rg-ball-4', shard: '--wl-rg-shard' };
// glass and labels, one look per place on the plank (cycled after the eighth)
const STYLE = [
  { shape: 'whiskey', glass: 'glass1', label: 'banner', paper: 'paper1', ink: 'ink1', star: 'gold' },
  { shape: 'tall', glass: 'glass2', label: 'oval', paper: 'paper2', ink: 'ink2', star: 'red' },
  { shape: 'round', glass: 'glass3', label: 'shield', paper: 'paper3', ink: 'ink3', star: 'gold' },
  { shape: 'square', glass: 'glass4', label: 'banner', paper: 'paper4', ink: 'ink4', star: 'blue' },
  { shape: 'tall', glass: 'glass5', label: 'shield', paper: 'paper1', ink: 'ink1', star: 'tq' },
  { shape: 'whiskey', glass: 'glass6', label: 'oval', paper: 'paper2', ink: 'ink5', star: 'gold' },
  { shape: 'round', glass: 'glass7', label: 'banner', paper: 'paper3', ink: 'ink2', star: 'red' },
  { shape: 'square', glass: 'glass8', label: 'oval', paper: 'paper4', ink: 'ink3', star: 'gold' },
];
const SHAPE = { whiskey: { w: 19, h: 104, neck: 6, top: 64 }, tall: { w: 15, h: 116, neck: 5.5, top: 74 }, round: { w: 22, h: 96, neck: 6.5, top: 58 }, square: { w: 18, h: 100, neck: 6, top: 70 } };
const shade = (hex, amt) => { const n = parseInt(hex.slice(1), 16); const c = (v) => Math.max(0, Math.min(255, v + amt)); return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`; };

export const bottles = {
  size: { w: W, h: H },
  // n bottles on one plank, centred, 106 apart at most (the content's rail or slots win: the plank of its backdrop)
  slots(n) {
    const step = n > 1 ? Math.min(106, (W - 2 * 140) / (n - 1)) : 0, from = W / 2 - (step * (n - 1)) / 2;
    return Array.from({ length: n }, (_, k) => ({ x: from + k * step, y: RAIL }));
  },
  keyBox: (it) => ({ x: it.x - 30, y: it.y - 122, w: 60, h: 132 }),
  // kit 0.3.1 (INT-18): where a click or tap on an opened item reopens its card: its place on the plank, the shards
  // lying there and its paper name tag under it (the tag is 100 wide, up to three lines)
  openBox: (it) => ({ x: it.x - 52, y: it.y - 122, w: 104, h: 186 }),

  create(api) {
    const { cx, items, reduce, game } = api;
    const C = api.tokens(TOKENS);
    const look = (s) => ({ ...s, ...SHAPE[s.shape], glass: C[s.glass], paper: C[s.paper], ink: C[s.ink], star: C[s.star] });
    items.forEach((b) => { b.st = look(STYLE[b.k % STYLE.length]); });
    let ball = { x: REST.x, y: REST.y, r: REST.r, state: 'rest' }, aim = null, shards = [];

    /* ---- drawing ---- */
    function wrapText(text, max) { const out = []; let line = ''; for (const w of text.split(' ')) { const t = line ? line + ' ' + w : w; if (cx.measureText(t).width > max && line) { out.push(line); line = w; } else line = t; } out.push(line); return out; }
    function drawTag(b) {
      const x = b.x, y = b.y + 8, w = 100;
      cx.font = '800 14px Assistant, Arial, sans-serif';
      const lines = wrapText(b.name, w - 12), hh = 12 + lines.length * 16;
      cx.save(); cx.translate(x, y); cx.rotate(((b.k % 3) - 1) * 0.025);
      const tg = cx.createLinearGradient(0, 0, 0, hh); tg.addColorStop(0, b.open ? C.tagDoneA : C.tagA); tg.addColorStop(1, b.open ? C.tagDoneB : C.tagB);
      cx.shadowColor = 'rgba(40,20,5,.45)'; cx.shadowBlur = 8; cx.shadowOffsetY = 4; cx.fillStyle = tg;
      cx.beginPath(); cx.roundRect(-w / 2, 0, w, hh, 5); cx.fill(); cx.shadowColor = 'transparent';
      cx.strokeStyle = 'rgba(120,70,30,.45)'; cx.lineWidth = 1; cx.stroke();
      cx.fillStyle = 'rgba(90,50,20,.7)'; [-w / 2 + 7, w / 2 - 7].forEach((nx) => { cx.beginPath(); cx.arc(nx, 7, 2, 0, 7); cx.fill(); });
      cx.fillStyle = b.open ? C.tagDoneInk : C.tagInk; cx.textAlign = 'center';
      lines.forEach((l, n) => cx.fillText(l, 0, 19 + n * 16));
      if (b.open) { cx.fillStyle = C.teal; cx.beginPath(); cx.arc(w / 2 - 2, 2, 10, 0, 7); cx.fill(); cx.strokeStyle = C.white; cx.lineWidth = 2.4; cx.beginPath(); cx.moveTo(w / 2 - 7, 2); cx.lineTo(w / 2 - 3, 6); cx.lineTo(w / 2 + 3, -2); cx.stroke(); }
      cx.restore();
    }
    function bottlePath(st) {
      const { w, h: hh, neck, top, shape } = st, p = new Path2D();
      if (shape === 'round') { p.moveTo(-neck, -hh); p.lineTo(-neck, -top - 8); p.bezierCurveTo(-w - 6, -top + 6, -w - 4, 0, -w + 6, 0); p.lineTo(w - 6, 0); p.bezierCurveTo(w + 4, 0, w + 6, -top + 6, neck, -top - 8); p.lineTo(neck, -hh); p.closePath(); return p; }
      if (shape === 'square') { p.moveTo(-neck, -hh); p.lineTo(-neck, -top - 10); p.lineTo(-w, -top + 2); p.lineTo(-w, -3); p.quadraticCurveTo(-w, 0, -w + 3, 0); p.lineTo(w - 3, 0); p.quadraticCurveTo(w, 0, w, -3); p.lineTo(w, -top + 2); p.lineTo(neck, -top - 10); p.lineTo(neck, -hh); p.closePath(); return p; }
      p.moveTo(-neck, -hh); p.lineTo(-neck, -top - 6); p.quadraticCurveTo(-w, -top + 4, -w, -top + 16); p.lineTo(-w, -3); p.quadraticCurveTo(-w, 0, -w + 3, 0); p.lineTo(w - 3, 0); p.quadraticCurveTo(w, 0, w, -3); p.lineTo(w, -top + 16); p.quadraticCurveTo(w, -top + 4, neck, -top - 6); p.lineTo(neck, -hh); p.closePath(); return p;
    }
    function star(x, y, r, col) { cx.fillStyle = col; cx.beginPath(); for (let n = 0; n < 10; n++) { const a = -Math.PI / 2 + n * Math.PI / 5, rr = n % 2 ? r * 0.45 : r; cx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } cx.closePath(); cx.fill(); }
    function drawLabel(st) {
      const lw = st.w - 2, ly = -st.top + 22, lh = 30;
      const pg = cx.createLinearGradient(-lw, 0, lw, 0); pg.addColorStop(0, shade(st.paper, -40)); pg.addColorStop(0.35, st.paper); pg.addColorStop(1, shade(st.paper, -55));
      cx.fillStyle = pg; cx.strokeStyle = st.ink; cx.lineWidth = 1.6; cx.beginPath();
      if (st.label === 'oval') cx.ellipse(0, ly + lh / 2, lw, lh / 2 + 2, 0, 0, 7);
      else if (st.label === 'shield') { cx.moveTo(-lw, ly); cx.lineTo(lw, ly); cx.lineTo(lw, ly + lh * 0.6); cx.quadraticCurveTo(lw, ly + lh, 0, ly + lh + 5); cx.quadraticCurveTo(-lw, ly + lh, -lw, ly + lh * 0.6); cx.closePath(); }
      else { cx.moveTo(-lw - 3, ly); cx.lineTo(lw + 3, ly); cx.lineTo(lw, ly + lh / 2); cx.lineTo(lw + 3, ly + lh); cx.lineTo(-lw - 3, ly + lh); cx.lineTo(-lw, ly + lh / 2); cx.closePath(); }
      cx.fill(); cx.stroke();
      cx.fillStyle = st.ink; cx.fillRect(-lw + 3, ly + 4, (lw - 3) * 2, 2.2); cx.fillRect(-lw + 3, ly + lh - 6, (lw - 3) * 2, 2.2);
      star(0, ly + lh / 2, 6.5, st.star);
    }
    function drawBottle(b, now) {
      const st = b.st;
      cx.save(); cx.translate(b.x, b.y); cx.scale(BS, BS);
      // (Noy, 6 Dec 2026: the stump did not look like glass) a broken bottle leaves loose shards lying on the plank,
      // scattered, of different sizes, each with a glint; the same scatter every time for the same bottle
      if (b.open) {
        b.bits = b.bits || (() => { let s = 97 + b.k * 131; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647); return Array.from({ length: 9 + (b.k % 3) }, () => { const r = 3.5 + rnd() * 8, n = 3 + Math.floor(rnd() * 3); return { x: (rnd() - 0.5) * 74, y: -1 - rnd() * 4, rot: rnd() * 6.3, flat: 0.45 + rnd() * 0.45, pts: Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.28 + rnd() * 0.9; const rr = r * (0.55 + rnd() * 0.6); return [Math.cos(a) * rr, Math.sin(a) * rr]; }) }; }); })();
        for (const p of b.bits) {
          cx.save(); cx.translate(p.x, p.y); cx.scale(1, p.flat); cx.rotate(p.rot);
          cx.beginPath(); p.pts.forEach(([x, y], i) => (i ? cx.lineTo(x, y) : cx.moveTo(x, y))); cx.closePath();
          cx.fillStyle = st.glass; cx.globalAlpha = 0.92; cx.fill();
          cx.globalAlpha = 1; cx.strokeStyle = 'rgba(20,8,0,.7)'; cx.lineWidth = 1; cx.stroke();
          cx.strokeStyle = 'rgba(255,255,255,.75)'; cx.lineWidth = 1.2; cx.beginPath(); cx.moveTo(p.pts[0][0], p.pts[0][1]); cx.lineTo(p.pts[1][0], p.pts[1][1]); cx.stroke();
          cx.restore();
        }
        cx.restore(); return;
      }
      cx.translate(0, b.hover ? -5 : 0); cx.rotate(((reduce ? 0 : Math.sin(now / 900 + b.k) * 0.7) * Math.PI) / 180);
      cx.fillStyle = 'rgba(30,12,0,.45)'; cx.beginPath(); cx.ellipse(6, 1, 22, 4.5, 0, 0, 7); cx.fill();
      const body = bottlePath(st);
      if (b.hover) { cx.shadowColor = C.gold; cx.shadowBlur = 26; }
      const gg = cx.createLinearGradient(-20, 0, 20, 0);
      gg.addColorStop(0, shade(st.glass, -70)); gg.addColorStop(0.2, shade(st.glass, -10)); gg.addColorStop(0.38, shade(st.glass, 60)); gg.addColorStop(0.6, st.glass); gg.addColorStop(0.86, shade(st.glass, -45)); gg.addColorStop(1, shade(st.glass, -85));
      cx.fillStyle = gg; cx.fill(body); cx.shadowColor = 'transparent';
      cx.strokeStyle = 'rgba(20,8,0,.9)'; cx.lineWidth = 2; cx.stroke(body);
      cx.save(); cx.clip(body);
      const inner = cx.createLinearGradient(0, -110, 0, 0); inner.addColorStop(0, 'rgba(255,255,255,.12)'); inner.addColorStop(1, 'rgba(0,0,0,.28)'); cx.fillStyle = inner; cx.fillRect(-30, -120, 60, 122);
      cx.fillStyle = 'rgba(255,255,255,.75)'; cx.beginPath(); cx.roundRect(-st.w + 4, -st.top + 22, 4.5, st.top - 30, 3); cx.fill();
      cx.fillStyle = 'rgba(255,255,255,.3)'; cx.fillRect(st.w - 8, -st.top + 30, 2.5, st.top - 44);
      cx.restore();
      cx.fillStyle = shade(st.glass, 40); cx.strokeStyle = 'rgba(15,8,0,.75)'; cx.lineWidth = 1.4;
      cx.beginPath(); cx.roundRect(-st.neck - 1.5, -st.h - 4, (st.neck + 1.5) * 2, 6, 2); cx.fill(); cx.stroke();
      drawLabel(st);
      if (b.hover) { cx.strokeStyle = C.gold; cx.lineWidth = 2.5; cx.setLineDash([5, 4]); cx.beginPath(); cx.ellipse(0, -st.h / 2, st.w + 12, st.h / 2 + 14, 0, 0, 7); cx.stroke(); cx.setLineDash([]); }
      cx.restore();
    }
    const trajectory = (tx, ty) => { const pts = [], peak = Math.min(REST.y, ty) - 110 - (REST.y - ty) * 0.25; for (let k = 0; k <= 40; k++) { const t = k / 40; pts.push([REST.x + (tx - REST.x) * t, (1 - t) * (1 - t) * REST.y + 2 * (1 - t) * t * peak + t * t * ty]); } return pts; };
    function drawAim() {
      if (!aim) return;
      trajectory(aim.x, aim.y).forEach(([x, y], n) => { if (n % 2 || n < 3) return; const t = n / 40; cx.fillStyle = `rgba(255,255,255,${0.95 - t * 0.4})`; cx.beginPath(); cx.arc(x, y, 5.5 - t * 3.2, 0, 7); cx.fill(); });
      cx.strokeStyle = aim.target ? C.gold : 'rgba(255,255,255,.95)'; cx.lineWidth = 3;
      cx.beginPath(); cx.arc(aim.x, aim.y, 15, 0, 7); cx.stroke();
      cx.beginPath(); cx.moveTo(aim.x - 24, aim.y); cx.lineTo(aim.x - 8, aim.y); cx.moveTo(aim.x + 8, aim.y); cx.lineTo(aim.x + 24, aim.y); cx.moveTo(aim.x, aim.y - 24); cx.lineTo(aim.x, aim.y - 8); cx.moveTo(aim.x, aim.y + 8); cx.lineTo(aim.x, aim.y + 24); cx.stroke();
    }
    function drawBall(now) {
      const { x, y, r } = ball, gy = ball.ground ?? y + r * 0.9;
      cx.fillStyle = 'rgba(50,20,0,.35)'; cx.beginPath(); cx.ellipse(x + r * 0.2, gy, r * 1.05, r * 0.26, 0, 0, 7); cx.fill();
      const rg = cx.createRadialGradient(x - r * 0.38, y - r * 0.42, r * 0.08, x, y, r * 1.05);
      rg.addColorStop(0, C.ball1); rg.addColorStop(0.35, C.ball2); rg.addColorStop(0.8, C.ball3); rg.addColorStop(1, C.ball4);
      cx.fillStyle = rg; cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.fill();
      cx.strokeStyle = 'rgba(255,255,255,.8)'; cx.lineWidth = Math.max(1.5, r * 0.07);
      cx.beginPath(); cx.arc(x, y, r * 0.8, -2.4, -0.7); cx.stroke(); cx.beginPath(); cx.arc(x, y, r * 0.8, 0.74, 2.4); cx.stroke();
      cx.fillStyle = 'rgba(255,255,255,.55)'; cx.beginPath(); cx.ellipse(x - r * 0.38, y - r * 0.45, r * 0.22, r * 0.12, -0.6, 0, 7); cx.fill();
      if (ball.state === 'rest' && !aim && !api.allOpen()) { const p = reduce ? 0.5 : (Math.sin(now / 350) + 1) / 2; cx.strokeStyle = `rgba(244,180,26,${0.35 + p * 0.5})`; cx.lineWidth = 3; cx.beginPath(); cx.arc(x, y, r + 8 + p * 6, 0, 7); cx.stroke(); }
    }
    function draw(now) {
      items.forEach(drawTag); items.forEach((b) => drawBottle(b, now));
      shards = shards.filter((s) => s.life > 0);
      shards.forEach((s) => { s.vy += 0.5; s.x += s.vx; s.y += s.vy; s.rot += s.vr; s.life -= 1; cx.save(); cx.translate(s.x, s.y); cx.rotate(s.rot); cx.globalAlpha = Math.min(1, s.life / 20); cx.fillStyle = s.c; cx.beginPath(); cx.moveTo(0, -s.s); cx.lineTo(s.s * 0.7, s.s * 0.6); cx.lineTo(-s.s * 0.6, s.s * 0.4); cx.closePath(); cx.fill(); cx.restore(); });
      cx.globalAlpha = 1;
      if (ball.flash) { const fg = cx.createRadialGradient(ball.fx, ball.fy, 0, ball.fx, ball.fy, 80); fg.addColorStop(0, `rgba(255,250,220,${ball.flash})`); fg.addColorStop(1, 'rgba(255,250,220,0)'); cx.fillStyle = fg; cx.beginPath(); cx.arc(ball.fx, ball.fy, 80, 0, 7); cx.fill(); ball.flash = Math.max(0, ball.flash - 0.05); }
      if (ball.state === 'rest') { ball.y = REST.y + (reduce ? 0 : Math.sin(now / 400) * 2.5); ball.ground = REST.y + REST.r * 0.9; }
      drawAim(); drawBall(now);
    }

    /* ---- input: drag the ball, aim, let go ---- */
    const hitTest = (p) => items.find((b) => !b.open && Math.abs(p.x - b.x) < 22 * BS && p.y < b.y + 6 && p.y > b.y - 120 * BS);
    const near = (p) => Math.hypot(p.x - REST.x, p.y - REST.y) < REST.r * 2.2;
    function down(p) { if (ball.state !== 'rest' || api.cardOpen() || !near(p)) return false; aim = { x: REST.x, y: REST.y - 200, target: null }; game.dataset.aiming = 'true'; return true; }
    function move(p) { if (!aim) { game.dataset.grab = String(near(p) && ball.state === 'rest'); return; } aim.x = p.x; aim.y = Math.min(p.y, REST.y - 70); aim.target = hitTest(aim) || null; items.forEach((b) => (b.hover = b === aim.target)); }
    function up() { if (!aim) return; const a = aim; aim = null; delete game.dataset.aiming; items.forEach((b) => (b.hover = false)); throwAt(a.x, a.y, a.target); }
    function cancel() { aim = null; delete game.dataset.aiming; }
    // the keyboard: a closed bottle's key button throws at it (the ball must be at rest)
    function activate(b) { if (!b.open && ball.state === 'rest') throwAt(b.x, b.y - 60, b); }

    function throwAt(tx, ty, target) {
      ball.state = 'flying';
      const pts = trajectory(tx, ty), dur = reduce ? 1 : 600, start = performance.now(), g0 = REST.y + REST.r * 0.9, g1 = Math.max(RAIL + 20, ty + 24);
      // (t is clamped at 0 too: a frame's time can be a little before start, and with reduced motion (1 ms) that put
      // the index far below 0 and stopped the throw; the lesson's bottleRange had this)
      const step = (now) => { if (!api.alive()) return; const t = Math.max(0, Math.min(1, (now - start) / dur)), [x, y] = pts[Math.round(t * 40)]; ball.x = x; ball.y = y; ball.r = REST.r - (REST.r - 13) * t; ball.ground = g0 + (g1 - g0) * t; if (t < 1) { requestAnimationFrame(step); return; } if (target) { smash(target); resetBall(450); } else miss(); };
      requestAnimationFrame(step);
    }
    function miss() { const start = performance.now(), y0 = ball.y; const fall = (now) => { if (!api.alive()) return; const t = Math.min(1, (now - start) / 380); ball.y = y0 + (ball.ground - ball.r - y0) * t * t; if (t < 1) requestAnimationFrame(fall); else { api.say(api.ui.miss); resetBall(350); } }; requestAnimationFrame(fall); }
    function resetBall(delay) { setTimeout(() => { ball = { x: REST.x, y: REST.y, r: REST.r, state: 'rest' }; }, delay); }
    let actx = null;
    function glass() { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); const len = actx.sampleRate * 0.35, buf = actx.createBuffer(1, len, actx.sampleRate), d = buf.getChannelData(0); for (let n = 0; n < len; n++) d[n] = (Math.random() * 2 - 1) * Math.pow(1 - n / len, 3); const src = actx.createBufferSource(); src.buffer = buf; const hp = actx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2500; const gn = actx.createGain(); gn.gain.value = 0.3; src.connect(hp).connect(gn).connect(actx.destination); src.start(); } catch { /* no sound is fine */ } }
    // the open moment: the bottle shatters, then the shared game opens its card
    function smash(b) {
      ball.flash = 0.95; ball.fx = b.x; ball.fy = b.y - 55;
      for (let n = 0; n < 38; n++) shards.push({ x: b.x + (Math.random() - 0.5) * 22, y: b.y - 55 + (Math.random() - 0.5) * 70, vx: (Math.random() - 0.5) * 12, vy: -Math.random() * 9 - 2, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, s: 4 + Math.random() * 7, life: 50 + Math.random() * 30, c: Math.random() < 0.25 ? C.shard : b.st.glass });
      glass();
      api.reveal(b, reduce ? 0 : 560);
    }
    return { draw, down, move, up, cancel, activate, destroy() { actx?.close?.().catch(() => {}); } };
  },
};
