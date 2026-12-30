// The Archive. The student tags eight sources, the AI goes live on those tags, and people ask. What was tagged wrong
// leaks out or locks out the wrong person, comes back to the floor, and is tagged again.
import { shell, walker, $, show, el, put, fill, clamp, lerp, damp, touch, calm, U, C, col, rnd, THREE } from '../engine/src/shell.js';
import { Wawi } from '../engine/src/wawi.js';
import { FX } from '../engine/src/fx.js';
import { kitMat, Kit } from '../engine/src/gfx.js';
import { Hall, LOOK, LC, LT, PAD, DOOR } from './hall.js';
import { docGeo } from './docs.js';

const G = (window.G = { state: 'load' }), V3 = (x, y, z) => new THREE.Vector3(x, y, z), TIME = [90, 60];
const RD = 0.92, RP = 0.42, FX0 = 7.6, FZ0 = -4.6, FZ1 = 6.4; // documents never rest against a wall: outside this field a soft push brings them back
let S, W, T, F, wawi, hero, hall, fx, walk, docs = [], faces = {}, face, tagBox;

async function boot() {
  S = await shell(G, { playing: ['play'], start, step, size }); W = S.W; T = S.T; F = W.fresh;
  S.look('hall', LOOK, (s) => { const m = (c, i) => new THREE.MeshBasicMaterial({ color: col(c).multiplyScalar(i) }), w = new THREE.Mesh(new THREE.CylinderGeometry(30, 30, 14, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#7a4d2d', side: THREE.BackSide })); w.position.y = 4; s.add(w); for (let i = 0; i < 5; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(9, 7), m('#ffe6bd', 5)); const a = -2.2 + i * 0.8; p.position.set(Math.sin(a) * 24, 14, Math.cos(a) * 24); p.lookAt(0, 0, 0); s.add(p); } });
  S.shadowBox(14, 13); S.sky.visible = false; S.scene.background = col('#6b4327'); S.post.u.vig.value = 0.42; S.post.u.sat.value = 1.12; S.bar(0.25);
  hall = new Hall(S.scene, W); fx = new FX(S.scene); fx.lines.visible = false; S.bar(0.5);
  hero = new THREE.Group(); hero.position.set(0, -0.12, 3); S.scene.add(hero); wawi = await new Wawi().load(hero, () => S.bar(0.8)); wawi.turn = 12;
  const tl = new THREE.TextureLoader(); for (const n of ['outside', 'colleague', 'owner']) { faces[n] = await tl.loadAsync(`assets/${n}.webp`); faces[n].colorSpace = THREE.SRGBColorSpace; }
  face = makeFace(); S.scene.add(face); face.visible = false;
  tagBox = $('#tags'); const mat = kitMat({ envMapIntensity: 0.8 });
  W.docs.forEach((d, i) => {
    const g = new THREE.Group(), m = new THREE.Mesh(docGeo(i), mat); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; m.rotation.y = [0.25, 0.1, -0.2, 0.15, 0.2, -0.15, 0.2, -0.1][i]; g.add(m);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.045, 8, 48).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#fff' })); rim.position.y = 0.2; g.add(rim); S.scene.add(g);
    docs.push({ i, d, g, m, rim, tag: el('div', 'tag', d.name, tagBox), x: 0, z: 0, vx: 0, vz: 0 }); el('i', '', undefined, $('#dots'));
  });
  reset(); walk = walker(S, G); controls(); S.ready();
}
function makeFace() { // the person who asks, in a round frame
  const g = new THREE.Group(), k = new Kit(); k.cyl(0.78, 0.78, 0.14, { r: [Math.PI / 2, 0, 0], c: '#fbf3e4', gloss: 0.8 }, 40); k.torus(0.8, 0.08, { p: [0, 0, 0.05], c: C.teal, gloss: 0.8 });
  g.add(new THREE.Mesh(k.build(), kitMat())); const f = new THREE.Mesh(new THREE.CircleGeometry(0.73, 40), new THREE.MeshBasicMaterial({ toneMapped: false })); f.position.z = 0.09; g.add(f); g.userData.f = f; return g;
}
function controls() { addEventListener('keydown', (e) => { if (e.code === 'Escape' && G.state === 'play') S.pause(true); if (G.state === 'live' && G.ev && (e.code === 'Space' || e.code === 'Enter')) G.skip = true; }); }
function size() { const p = S.vw / S.vh; G.fov = S.tall ? 70 : p < 1.4 ? 56 : 46; S.cam.fov = G.fov; S.cam.updateProjectionMatrix(); }

function reset() { // everything back on the floor
  G.round = 0; G.first = 0; docs.forEach((q) => { floor(q, q.d.at[0] * 0.95, q.d.at[1] + 0.6); q.level = null; q.wrong = false; q.was = null; }); hall.pipes.forEach((p) => (p.u.on.value = 0)); hall.cu.on.value = 0.25; dots();
  hero.position.set(0, -0.12, 5.6); wawi.reset(); wawi.yawT = Math.PI; wawi.cheer = 0;
}
function floor(q, x, z) { Object.assign(q, { x, z, vx: 0, vz: 0, on: true, fly: null }); q.g.visible = true; q.g.position.set(x, 0, z); q.g.scale.setScalar(1); q.g.rotation.set(0, 0, 0); q.rim.material.color.set('#fff'); }
function dots() { [...$('#dots').children].forEach((e, i) => { const l = docs[i].level; e.style.background = l === null ? '' : LC[l]; e.style.boxShadow = l === null ? '' : '0 0 0 2px #fff'; }); }

function start() {
  if (!['intro', 'outro'].includes(G.state)) return; S.snd.start(); S.snd.mood = 'lib'; S.snd.setLevel(1); S.snd.fx('world'); if (G.state === 'outro') reset(); show('#intro', false); show('#outro', false); show('#hud', true); show('#tags', true); if (walk.joy) show(walk.joy, true);
  G.pose = ''; play(0); S.cap(F.first, 5); $('#c').focus();
}
function play(r) { G.round = r; G.left = TIME[r]; G.state = 'play'; G.t = 0; G.steps = 0; walk.clear(); docs.forEach((q, i) => { q.pop = -0.06 * i; q.g.visible = q.on; }); }

// ---------- pushing ----------
function move(dt) {
  const v = G.bot ? bot() : walk.read(), m = Math.hypot(v.x, v.z), sp = G.push > 0 ? 4.7 : 6.2; G.push = Math.max(0, (G.push || 0) - dt);
  G.vx = damp(G.vx || 0, v.x * sp, 14, dt); G.vz = damp(G.vz || 0, v.z * sp, 14, dt); let x = hero.position.x + G.vx * dt, z = hero.position.z + G.vz * dt;
  if (m > 0.05) wawi.yawT = Math.atan2(v.x, v.z);
  // the edge of the hall and the door posts
  const r = Math.hypot(x, z + 0.4), RM = 9.9; if (r > RM) { x *= RM / r; z = (z + 0.4) * RM / r - 0.4; } z = Math.max(z, -6.9 + Math.abs(x) * 0.12);
  for (const q of docs) {
    if (!q.on) continue; let dx = q.x - x, dz = q.z - z, d = Math.hypot(dx, dz) || 0.001, over = RD + RP - d;
    if (over > 0) {
      dx /= d; dz /= d; const s = Math.hypot(G.vx, G.vz), front = s > 0.3 ? (dx * G.vx + dz * G.vz) / s : 0;
      if (front > 0.25) { // pushed: it goes the way Wawi walks and slides back in front of him
        const ux = G.vx / s, uz = G.vz / s, side = dx * -uz + dz * ux; q.x += ux * over * 1.05 + uz * side * Math.min(1, dt * 7); q.z += uz * over * 1.05 - ux * side * Math.min(1, dt * 7); q.vx = G.vx * 0.96; q.vz = G.vz * 0.96; G.push = 0.12; q.tilt = 1; if (Math.random() < 0.25) fx.emit({ x: q.x + rnd(-0.6, 0.6), y: 0.1, z: q.z + rnd(-0.6, 0.6), vx: rnd(-0.6, 0.6), vy: rnd(0.3, 1), vz: rnd(-0.6, 0.6), c: '#f3dcb6', size: 0.09, life: 0.5, g: 0, world: false, glow: 0.9 }); // dust only
      } else { x -= dx * over; z -= dz * over; }
    }
  }
  hero.position.x = x; hero.position.z = z;
}
function slide(dt) {
  for (const q of docs) {
    if (!q.on) continue; const k = Math.exp(-(G.push > 0 ? 3 : 7) * dt); q.vx *= k; q.vz *= k;
    q.vx += (clamp(q.x, -FX0, FX0) - q.x) * 26 * dt; q.vz += (clamp(q.z, FZ0, FZ1) - q.z) * 26 * dt; const r = Math.hypot(q.x, q.z + 0.4); if (r > 8.7) { q.vx -= q.x / r * (r - 8.7) * 26 * dt; q.vz -= (q.z + 0.4) / r * (r - 8.7) * 26 * dt; }
    q.x += q.vx * dt; q.z += q.vz * dt;
    for (const o of docs) if (o !== q && o.on) { const dx = o.x - q.x, dz = o.z - q.z, d = Math.hypot(dx, dz) || 0.01, v = 2 * RD + 0.04 - d; if (v > 0) { const h = v / d / 2; o.x += dx * h * 1.4; o.z += dz * h * 1.4; q.x -= dx * h * 0.6; q.z -= dz * h * 0.6; } }
    q.tilt = damp(q.tilt || 0, 0, 5, dt); q.pop = Math.min(1, (q.pop ?? 1) + dt * 2.4); const e = q.pop < 0 ? 0.001 : q.pop < 1 ? 1 + 2.2 * Math.pow(q.pop - 1, 3) + 1.2 * Math.pow(q.pop - 1, 2) : 1;
    q.g.position.set(q.x, 0, q.z); q.g.scale.setScalar(Math.max(0.01, e)); q.g.rotation.x = q.vz * 0.02; q.g.rotation.z = -q.vx * 0.02;
    if (G.state === 'play' && q.pop >= 1) for (let i = 0; i < 4; i++) if (Math.hypot(q.x - PAD[i][0], q.z - PAD[i][1]) < 1.15) { file(q, i); break; }
  }
}
function file(q, i) { // the student's own decision: no verdict yet
  q.on = false; q.level = i; q.rim.material.color.set(LC[i]).multiplyScalar(1.6); q.fly = { t: 0, x: q.x, z: q.z, i }; hall.pads[i].m.uniforms.hot.value = 1.4; S.snd.fx('stamp'); S.snd.fx('get', docs.filter((d) => d.level !== null).length - 1); fx.burst(PAD[i][0], 0.7, PAD[i][1], [LC[i], '#ffffff', C.pale], 46, 7, { world: false });
  const p = S.at(V3(PAD[i][0], 0.5, PAD[i][1])); S.ring(p.x / S.vw, 1 - p.y / S.vh, LC[i]);  dots(); wawi.jump(); if (G.round === 0) S.cap('');
}
function flying(dt) {
  for (const q of docs) {
    if (!q.fly) continue; const f = q.fly, [x, z, r] = DOOR[f.i], [px, pz] = PAD[f.i]; f.t += dt; const a = clamp(f.t / 0.3, 0, 1), b = clamp((f.t - 0.35) / 0.75, 0, 1), e = b * b * (3 - 2 * b);
    q.g.position.set(lerp(lerp(f.x, px, a), x - Math.sin(r) * 1.5, e), Math.sin(a * Math.PI) * 0.7, lerp(lerp(f.z, pz, a), z - Math.cos(r) * 1.5, e)); q.g.rotation.set(0, lerp(0, r + Math.PI * 2, e), 0); q.g.scale.setScalar(1 - e * 0.25);
    if (f.t > 1.2) { q.fly = null; q.g.visible = false; hall.pipes[f.i].u.on.value = 1; hall.pipes[f.i].u.pulse.value = 1.2; hall.cu.on.value = 0.3 + docs.filter((d) => d.level !== null).length * 0.07; S.snd.fx('land'); }
  }
  hall.doors.forEach((d, i) => { d.want = docs.some((q) => (q.fly?.i === i) || (q.on && G.state === 'play' && Math.hypot(q.x - PAD[i][0], q.z - PAD[i][1]) < 3 && G.push > 0)) || G.door === i ? 1 : 0; });
}

// ---------- the AI goes live ----------
const WHO = ['outside', 'colleague', 'owner'];
function live() {
  G.pose = ''; G.n = -1; G.wait = 0.6; G.skip = false; walk.clear(); show('#tags', false); if (walk.joy) show(walk.joy, false); wawi.yawT = Math.PI; G.vx = G.vz = 0; S.snd.fx('world'); hall.cu.on.value = 1; S.ring(0.5, 0.72, C.aqua); S.snd.setLevel(0.2);
  G.queue = docs.filter((q) => G.round === 0 || q.wrong); if (G.round === 0) G.first = docs.filter((q) => q.level === q.d.level).length; docs.forEach((q) => (q.back = false));
  const go = () => { G.state = 'live'; G.t = 0; }; if (G.round) go(); else S.card({ title: F.live, btn: F.launch, then: go });
}
function ask(q) { // one question from one person; the tag alone decides
  const t = q.level, T0 = q.d.level, ok = t === T0, under = t === null || t < T0, who = ok ? (T0 === 0 ? 0 : 0) : under ? t ?? 0 : T0; G.ev = { q, t: 0, ok, under, who, from: t ?? -1, len: ok ? 2.7 : 1.9 };
  face.userData.f.material.map = faces[WHO[who]]; face.userData.f.material.needsUpdate = true; face.visible = true; q.g.visible = true; G.door = t ?? undefined; if (t !== null) hall.pipes[t].u.pulse.value = 1; S.snd.fx('pick', G.n % 4); q.rim.material.color.set(t === null ? '#fff' : LC[t]).multiplyScalar(1.6);
}
function liveTick(dt) {
  const e = G.ev; if (G.skip && e) { e.t = Math.max(e.t, e.len); G.skip = false; }
  if (!e) { if ((G.wait -= dt) > 0) return; G.n++; const q = G.queue[G.n]; if (q) ask(q); else after(); return; }
  e.t += dt; const q = e.q, a = clamp(e.t / 0.5, 0, 1), hub = hall.core.position, end = facePos(), src = e.from < 0 ? V3(q.x, 0.2, q.z) : V3(DOOR[e.from][0], 1.2, DOOR[e.from][1] + 0.4), sm = (x) => x * x * (3 - 2 * x), gate = V3(lerp(hub.x, end.x, 0.42), lerp(hub.y, end.y, 0.42) + 0.2, lerp(hub.z, end.z, 0.42) + 0.6);
  const pass = e.ok ? q.d.level === 0 : e.under, p = q.g.position;
  if (a < 1) { p.lerpVectors(src, V3(hub.x, hub.y - 0.6, hub.z + 1.2), sm(a)); p.y += Math.sin(a * Math.PI) * 0.4; }
  else if (pass) { const b = clamp((e.t - 0.5) / 0.45, 0, 1); p.lerpVectors(V3(hub.x, hub.y - 0.6, hub.z + 1.2), V3(end.x + 1.0, end.y - 0.5, end.z + 0.4), sm(b)); if (b === 1 && !e.hit) { e.hit = true; verdict(e, p); } }
  else { const b = clamp((e.t - 0.5) / 0.22, 0, 1), c = clamp((e.t - 0.9) / 0.3, 0, 1); p.lerpVectors(V3(hub.x, hub.y - 0.6, hub.z + 1.2), gate, b - c * 0.7); if (b === 1 && !e.hit) { e.hit = true; verdict(e, p); } }
  q.g.scale.setScalar(0.62); q.g.rotation.set(0.15, Math.sin(e.t * 3) * 0.25, 0);
  if (e.t > e.len) { q.g.visible = false; G.door = undefined; if (!e.ok) { q.wrong = true; q.was = q.level; q.back = true; } else { q.wrong = false; if (G.round) q.fixed = true; } G.ev = null; G.wait = 0.1; if (!e.ok) S.card({ ...e.say, tone: 'weak', btn: G.n === G.queue.length - 1 ? F.see : F.nextQ, then: () => { G.state = 'live'; G.t = 0; } }); if (G.n === G.queue.length - 1) face.visible = false; }
}
function verdict(e, p) {
  const q = e.q, who = F[WHO[e.who]], s = S.at(p.clone()), x = s.x / S.vw, y = 1 - s.y / S.vh;
  if (e.ok) { S.snd.fx(q.d.level ? 'stamp' : 'get', 5); fx.burst(p.x, p.y, p.z, [LC[q.d.level], '#fff'], 24, 5, { world: false }); S.toast(`${q.d.name}: ${W.levels[q.d.level].name}`, q.d.why, 'good', 2.1); return; }
  S.snd.fx('weak'); S.shake(0.7); S.flash('#ff3a26', 0.35); S.ring(x, y, C.red); hall.cu.hit.value = 1; fx.papers(p.x, p.y, p.z + 0.5, 30); G.time = 0.35;
  const line = e.under ? fill(F.leak, { who, doc: q.d.name }) : fill(F.blocked, { who, doc: q.d.name }); e.say = { title: line + '.', text: q.level === null ? F.untag : fill(T.ask, { doc: q.d.name }) };
}
const facePos = () => V3(S.tall ? -2.6 : -5.6, S.tall ? 3.7 : 4.0, 0.4);
function after() {
  G.door = undefined; const bad = docs.filter((q) => q.back); S.snd.setLevel(1);
  if (bad.length && G.round === 0) { bad.forEach((q, i) => { q.level = null; const a = bad.length > 1 ? i / (bad.length - 1) - 0.5 : 0; floor(q, a * Math.min(11, bad.length * 2.4), 0.6 + (i % 2) * 2.2); q.rim.material.color.set(C.red).multiplyScalar(1.6); fx.burst(q.x, 0.6, q.z, ['#fff', C.red], 16, 4, { world: false }); }); dots(); hero.position.set(0, -0.12, 5.6); const n = bad.length; S.card({ title: n > 1 ? fill(F.fix, { n }) : F.fix1, btn: F.again, then: () => { show('#tags', true); if (walk.joy) show(walk.joy, true); play(1); } }); G.pose = 'play'; docs.forEach((q) => (q.g.visible = q.on)); return; }
  outro();
}
function outro() {
  G.state = 'outro'; G.t = 0; S.clearMsg(); show('#hud', false); show('#tags', false); if (walk.joy) show(walk.joy, false); face.visible = false; const bad = docs.filter((q) => q.level !== q.d.level), n = docs.length, o = $('#outro'); o.textContent = '';
  hero.position.set(0, -0.12, 1.5); wawi.yawT = 0; const row = (q, h) => { const li = el('li', '', undefined, h); const b = el('b', '', `${q.d.name}: ${W.levels[q.d.level].name}. `, li); b.style.setProperty('--lc', LT[q.d.level]); li.append(q.d.why); };
  el('h2', '', bad.length ? fill(T.some, { s: n - bad.length, n }) : fill(T.all, { n }), o); el('p', '', fill(F.firstTry, { n: G.first }), o);
  const fixed = docs.filter((q) => q.fixed && q.level === q.d.level); if (bad.length) { el('h4', '', bad.some((q) => q.level !== null) ? F.leaks : T.left, o); const u = el('ul', '', undefined, o); bad.forEach((q) => row(q, u)); } if (fixed.length) { el('h4', '', F.fixed, o); const u = el('ul', '', undefined, o); fixed.forEach((q) => row(q, u)); }
  el('p', '', T.why, o); const b = el('button', 'go', T.again, el('div', 'foot', undefined, o)); b.onclick = start; show('#outro', true); o.scrollTop = 0;
  if (!bad.length) { wawi.cheer = 1; S.snd.fx('win'); } G.party = !bad.length; docs.forEach((q) => { q.fixed = q.wrong = false; }); G.bot = false;
}

// ---------- one step ----------
function step(dt, real) {
  if (G.state === 'play') {
    move(dt); if (G.t > 0.8) G.left -= dt; const s = Math.max(0, Math.ceil(G.left)); $('#clock').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; $('#clock').classList.toggle('late', s <= 15);
    if (!docs.some((q) => q.on || q.fly)) { if ((G.end = (G.end || 0) + dt) > 0.5) { G.end = 0; live(); } } else if (G.left <= 0) { docs.forEach((q) => (q.vx = q.vz = 0)); S.snd.fx('mixed'); live(); }
  } else { G.vx = damp(G.vx || 0, 0, 8, dt); G.vz = damp(G.vz || 0, 0, 8, dt); }
  if (G.state === 'live') { liveTick(dt); if (G.bot && G.state === 'play') G.plan = null; }
  if (G.state === 'outro' && G.party && Math.floor(G.t * 12) !== Math.floor((G.t - dt) * 12)) fx.confetti(1, 0);
  slide(G.state === 'play' ? dt : 0); flying(dt); hall.update(dt); wawi.update(dt, G.state === 'play' ? Math.hypot(G.vx, G.vz) * (G.push > 0 ? 0.62 : 1.15) : 0, 0); if (wawi.landed) wawi.landed = false;
  if (Math.floor(U.uTime.value * 9) !== Math.floor((U.uTime.value - dt) * 9)) fx.emit({ x: rnd(-9, 4), y: rnd(1, 7), z: rnd(-7, 3), vx: 0.12, vy: -0.05, vz: 0, g: 0, drag: 0, c: '#ffd9a0', size: 0.035, life: 4, world: false, glow: 1.6 });
  fx.update(dt, 0); camera(dt); labels();
}
function camera(dt) {
  const c = S.cam, h = hero.position, tall = S.tall; let p, l; G.look ??= V3(0, 1, 0);
  if (G.state === 'intro' || G.state === 'load') { const a = 0.5 + Math.sin(U.uTime.value * 0.25) * 0.12; hero.position.set(tall ? 0 : 2.4, -0.12, 3); wawi.yawT = tall ? 0.1 : -0.1; p = V3((tall ? 0 : 2.4) + Math.sin(a) * 1.6 - (tall ? 1 : 0), tall ? 2.6 : 2.0, 3 + (tall ? 7.6 : 6.6)); l = V3(tall ? 0 : -1.5, tall ? 0.2 : 2.0, -2); docs.forEach((q) => { q.tag.style.opacity = 0; q.g.visible = q.z < 4; }); }
  else if (G.state === 'live' || (G.state === 'read' && G.pose !== 'play')) { const s = Math.sin(U.uTime.value * 0.3) * 0.5; p = V3(s, 4.6, tall ? 13.5 : 10.4); l = V3(s * 0.4 - (tall ? 0.6 : 0.4), tall ? 3.4 : 3.9, -6); }
  else if (G.state === 'outro') { const a = Math.sin(U.uTime.value * 0.3) * 0.2; p = V3((tall ? 0 : 1.7) + a, tall ? 2.6 : 2.1, 1.5 + (tall ? 8 : 5.6)); l = V3(tall ? 0 : 1.9, tall ? 0.0 : 1.7, -2); }
  else { p = V3(h.x * 0.55, tall ? 12.5 : 9.3, h.z * 0.36 + (tall ? 13 : 11.6)); l = V3(h.x * (tall ? 0.62 : 0.5), tall ? 0.7 : 1.35, h.z * 0.32 - 2.9); }
  const k = G.state === 'intro' && G.t < 0.1 ? 1e3 : G.state === 'play' ? 4.5 : 3; G.cp ??= p.clone(); G.cp.set(damp(G.cp.x, p.x, k, dt), damp(G.cp.y, p.y, k, dt), damp(G.cp.z, p.z, k, dt)); G.look.set(damp(G.look.x, l.x, k, dt), damp(G.look.y, l.y, k, dt), damp(G.look.z, l.z, k, dt)); c.position.copy(G.cp); c.lookAt(G.look);
  hall.shafts.forEach((s) => (s.visible = true)); if (face.visible) { const f = facePos(); face.position.set(f.x, f.y + Math.sin(U.uTime.value * 2) * 0.08, f.z); face.lookAt(c.position); face.scale.setScalar(1.25); }
}
function labels() {
  if (G.state !== 'play') return; let best = null, bd = 2.6; for (const q of docs) if (q.on) { const d = Math.hypot(q.x - hero.position.x, q.z - hero.position.z); if (d < bd) { bd = d; best = q; } }
  for (const q of docs) { const on = q.on && q.pop > 0.5; q.tag.style.opacity = on ? 1 : 0; if (!on) continue; const p = S.at(V3(q.x, 2.5, q.z)); if (p.x < 0 || p.x > S.vw) { q.tag.style.opacity = 0; continue; } const w = (q.w ??= q.tag.offsetWidth) / 2 + 6; q.tag.style.transform = `translate(${clamp(p.x, w, S.vw - w)}px,${Math.max(66, p.y)}px) translate(-50%,-50%)`; q.tag.className = q === best ? 'tag near' : 'tag'; }
}

// a test player, also #demo: gets behind a document and pushes it to a pad (G.miss: how many it gets wrong the first time)
function bot() {
  const h = hero.position; let q = G.plan; if (!q || !q.on) { q = G.plan = docs.filter((d) => d.on).sort((a, b) => Math.hypot(a.x - h.x, a.z - h.z) - Math.hypot(b.x - h.x, b.z - h.z))[0]; if (!q) return { x: 0, z: 0 }; }
  const miss = G.round === 0 && (G.miss ?? 2) > 0 && [3, 0, 5, 6].slice(0, G.miss ?? 2).includes(q.i), lv = miss ? [2, 0, 2, 3, 0, 0, 1, 1][q.i] : q.d.level, [px, pz] = PAD[lv]; let ux = px - q.x, uz = pz - q.z; const d = Math.hypot(ux, uz); ux /= d; uz /= d;
  const rx = h.x - q.x, rz = h.z - q.z, back = -(rx * ux + rz * uz), off = rx * -uz + rz * ux; if (back > 0.9 && Math.abs(off) < 0.5) { return { x: ux - off * -uz * 0.8, z: uz - off * ux * 0.8 }; }
  let tx = q.x - ux * 1.9, tz = q.z - uz * 1.9; if (back < 0.7) { const s = off >= 0 ? 1 : -1; tx = q.x + -uz * s * 1.9 - ux * 0.8; tz = q.z + ux * s * 1.9 - uz * 0.8; } const dx = tx - h.x, dz = tz - h.z, m = Math.hypot(dx, dz) || 1; return { x: dx / m, z: dz / m };
}
G.x = () => ({ docs, hall, hero, wawi, S, fx, walk }); G.go = { start, live, play, outro };
boot().catch((e) => S ? S.fail(e) : console.error(e));
