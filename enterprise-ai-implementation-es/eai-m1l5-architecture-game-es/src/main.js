// The Seven Layers. Build the architecture on the board, predict what each failure does to it, then ride your own arrows and see.
import { shell, walker, $, show, el, put, fill, clamp, lerp, damp, touch, calm, U, C, col, rnd, THREE } from '../engine/src/shell.js';
import { Wawi } from '../engine/src/wawi.js';
import { FX } from '../engine/src/fx.js';
import { kitMat } from '../engine/src/gfx.js';
import { Stage, LOOK, SOCK, BC, BH, RUN, ASK, plate, text, socketMesh } from './stage.js';
import { layerGeo, gateGeo, flagGeo } from './models.js';

const G = (window.G = { state: 'load' }), V3 = (x, y, z) => new THREE.Vector3(x, y, z), TOP = 2.35, IDS = [1, 2, 3, 4, 5, 6, 7], REQ = [0, 1, 2, 4, 3, 5]; // tool -> requirement
const SC = ['#35b8aa', '#2f86d0', '#f0a400', '#ea2f22']; // in the order of W.sens
let S, W, T, wawi, hero, stage, fx, walk, sock = {}, geo = {}, gGate, gFlag, mats, packet, cable, notes;
const B = { on: {}, na: {}, arrows: [], flags: [], asks: [], undo: [], uid: 0, src: 0 }; G.B = B;
const ICONS = ['<path d="m12 3 9 5-9 5-9-5zM3 12.5l9 5 9-5M3 17l9 5 9-5"/>', '<path d="M4 18C6 8 12 6 19 7M15 3l5 4-4 5"/>', '<path d="M5 21V9a7 7 0 0 1 14 0v12M9.500 21v-4a2.500 2.500 0 0 1 5 0v4"/><circle cx="12" cy="10.500" r="1.900"/>', '<path d="M3 12V4h8l10 10-7 7zM7.500 8.500h.01"/>', '<path d="M5 22V3M5 4h13l-3 4.500 3 4.500H5"/>', '<path d="M4 5h16v11h-9l-5 4v-4H4zM10 8.700c.3-1.700 3.900-1.500 3.700.5-.1 1.300-1.700 1.200-1.700 2.300M12 13.500h.01"/>'];
const say = (t) => { t = t.replace(/\{click\}/g, T.verbs[+touch]); return t[0].toUpperCase() + t.slice(1); };
const OK = '<svg viewBox="0 0 24 24"><path d="M4 13l5 5L20 6"/></svg>';

async function boot() {
  S = await shell(G, { playing: ['build'], start, step, size }); W = S.W; T = S.T;
  S.look('roof', LOOK); S.sky.material.uniforms.drop.value = 0.1; S.shadowBox(16, 13); S.post.u.vig.value = 0.34; S.post.u.sat.value = 1.14; S.bar(0.25);
  stage = new Stage(S.scene, W); fx = new FX(S.scene); fx.lines.visible = false; hero = new THREE.Group(); S.scene.add(hero); hero.position.set(BC, BH - 0.12, 0); wawi = await new Wawi().load(hero, () => S.bar(0.75)); wawi.turn = 12;
  gGate = gateGeo(); gFlag = flagGeo(); mats = kitMat({ envMapIntensity: 0.8 });
  for (const id of IDS) {
    const [x, z] = SOCK[id], g = new THREE.Group(); g.position.set(x, BH, z); S.scene.add(g); const ring = socketMesh(id); ring.position.y = 0.025; g.add(ring);
    const lb = plate(`${id}  ${W.layers[id - 1]}`, 3.35, W.layers[id - 1].length > 28 ? 1.3 : 0.98, { bg: '#f5f7f8', c: C.ink, r: 34, max: 0.42 }); lb.position.set(0, 0.42, 1.58); lb.rotation.x = -0.72; g.add(lb);
    const m = new THREE.Mesh(layerGeo(id), kitMat({ envMapIntensity: 0.8 })); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.visible = false; g.add(m); const deco = new THREE.Group(); g.add(deco); sock[id] = { id, x, z, g, ring, m, deco, up: 0, dim: 1 };
  }
  packet = new THREE.Group(); packet.add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.3, 4), new THREE.MeshBasicMaterial({ toneMapped: false })), new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.6), new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, depthTest: false }))); packet.children[1].renderOrder = 5; packet.visible = false; S.scene.add(packet);
  notes = new THREE.Group(); S.scene.add(notes); ui(); reset(); walk = walker(S, G, { tap, zone: (x) => !touch || G.state === 'build' }); controls(); S.ready();
}
function size() { S.cam.fov = S.tall ? 58 : S.vw / S.vh < 1.4 ? 52 : 40; S.cam.updateProjectionMatrix(); }

// ---------- the board: what is on it ----------
const live = (id) => !!B.on[id], posOf = (id) => V3(sock[id].x, BH + TOP, sock[id].z);
function push(u) { B.undo.push(u); }
function addLayer(id, quiet) { delete B.na[id]; B.on[id] = { sens: '', gate: null }; sock[id].m.visible = true; sock[id].up = 0; if (!quiet) push({ k: 'layer', id, o: B.on[id] }); S.snd.fx('get', Object.keys(B.on).length); S.snd.fx('land'); fx.burst(sock[id].x, BH + 0.3, sock[id].z, [C.aqua, '#fff', C.teal], 34, 6, { world: false }); S.shake(0.12); }
function delLayer(id) { B.arrows.filter((a) => a.from === id || a.to === id).forEach(delArrow); B.flags.filter((f) => f.id === id).forEach(delFlag); delete B.on[id]; S.snd.fx('roll'); if (B.src === id) B.src = 0; decor(id); }
function addArrow(from, to) {
  const a = { uid: ++B.uid, from, to, gate: false }, A = posOf(from), Z = posOf(to), n = B.arrows.filter((q) => (q.from === from && q.to === to) || (q.from === to && q.to === from)).length, d = A.distanceTo(Z); const side = V3(Z.z - A.z, 0, A.x - Z.x).normalize(); A.addScaledVector(side, 0.28 + n * 0.5); Z.addScaledVector(side, 0.28 + n * 0.5);
  a.c = new THREE.QuadraticBezierCurve3(A, A.clone().add(Z).multiplyScalar(0.5).add(V3(0, 1.8 + d * 0.16, 0)).addScaledVector(side, 0.4 + n * 0.8), Z); a.g = new THREE.Group(); a.u = { c: { value: col('#bff5ee') }, t: U.uTime, grow: { value: 0 }, p: U.uPower };
  a.g.add(new THREE.Mesh(new THREE.TubeGeometry(a.c, 40, 0.075, 8), wire(a.u))); const h = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.5, 16), new THREE.MeshBasicMaterial({ color: col(C.aqua).multiplyScalar(1.5) })); const p = a.c.getPoint(0.965); h.position.copy(p); h.quaternion.setFromUnitVectors(V3(0, 1, 0), a.c.getTangent(0.965)); a.g.add(h);
  a.orb = new THREE.Sprite(); a.orb.scale.setScalar(0.92); a.orb.position.copy(a.c.getPoint(0.5)); a.orb.renderOrder = 4; a.g.add(a.orb); S.scene.add(a.g); B.arrows.push(a); number(); push({ k: 'arrow', a }); S.snd.fx('get', B.arrows.length + 1); return a;
}
const wire = (u) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec2 v; varying vec3 n; void main(){ v = uv; n = normalMatrix * normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec2 v; varying vec3 n; uniform vec3 c; uniform float t, grow, p; void main(){ if (v.x > grow) discard; float s = 0.6 + 0.4 * normalize(n).y; float w = pow(0.5 + 0.5 * sin((v.x * 4.0 - t * 1.1) * 6.283), 8.0); gl_FragColor = vec4(c * (0.55 * s + w * 1.7) * (0.25 + 0.75 * p), 1.0); }' });
const numTex = {}; function number() { B.arrows.forEach((a, i) => { a.n = i + 1; a.orb.material.map = numTex[i] ??= text(String(i + 1), { w: 160, h: 160, r: 80, bg: '#17897f', wt: 900 }); a.orb.material.depthTest = false; a.orb.material.toneMapped = false; a.orb.material.needsUpdate = true; }); }
function delArrow(a) { S.scene.remove(a.g); B.arrows = B.arrows.filter((q) => q !== a); number(); }
function gateOn(a) { a.gate = true; a.ring = new THREE.Group(); const m = new THREE.Mesh(gGate, mats), p = a.c.getPoint(0.74), t = a.c.getTangent(0.74); m.lookAt(t); a.ring.add(m); const l = plate(T.gate, 1.9, 0.38, { bg: C.navy, r: 60 }); l.position.y = 1.02; a.ring.userData.l = l; a.ring.add(l); a.ring.position.copy(p); a.g.add(a.ring); }
function gateOff(a) { a.gate = false; a.g.remove(a.ring); }
function addFlag(type, id) { const f = { uid: ++B.uid, type, id }; B.flags.push(f); decor(id); push({ k: 'flag', f }); return f; }
function delFlag(f) { B.flags = B.flags.filter((q) => q !== f); decor(f.id); }
function decor(id) { // tag, gate and flags that stand on one layer
  const s = sock[id], d = s.deco, o = B.on[id]; d.clear(); if (!o) return;
  if (o.sens) { const p = plate(o.sens.toUpperCase(), 1.75, 0.46, { bg: SC[W.sens.indexOf(o.sens)], c: o.sens === W.sens[2] ? '#2b1c00' : '#fff', r: 40 }); p.position.set(-0.35, 1.02, 1.1); p.rotation.x = -0.25; d.add(p); }
  if (o.gate) { const m = new THREE.Mesh(gGate, mats); m.position.set(1.62, 1.0, 0.45); m.rotation.y = 0.2; d.add(m); const l = plate(T.gate, 1.7, 0.34, { bg: C.navy, r: 60 }); l.position.set(1.62, 1.95, 0.5); d.add(l); }
  B.flags.filter((f) => f.id === id).forEach((f, i) => { const g = new THREE.Group(), m = new THREE.Mesh(gFlag, mats); m.castShadow = true; const w = 2.35, l = plate(W.fails.find((q) => q[0] === f.type)[1], w, 0.46, { bg: '#d92a1e', r: 16, side: THREE.DoubleSide }); l.position.set(w / 2 + 0.03, 2.28, 0); g.add(m, l); g.position.set(-1.55, 0.0 + i * 0.5, -0.75 + i * 0.16); m.scale.y = 1; d.add(g); });
}
function drawNotes() { notes.clear(); B.asks.slice(-4).forEach((q, i) => { const p = plate(q, 1.85, 1.7, { bg: ['#ffe08a', '#bff0e8', '#ffd0c8', '#f5f7f8'][i], c: C.ink, w: 512, h: 470, r: 18, wt: 700 }); p.position.set(ASK[0] - 3.0 + i * 2.0, 2.15 + (i % 2) * 0.1, ASK[1] - 0.98); p.rotation.set(-0.08, 0, [0.04, -0.03, 0.03, -0.05][i]); notes.add(p); }); }
const undoOne = () => {
  if (B.src) { B.src = 0; dropCable(); return; }
  while (B.undo.length) {
    const u = B.undo.pop();
    if (u.k === 'layer' && B.on[u.id] === u.o) { delLayer(u.id); return S.snd.fx('roll'); } if (u.k === 'arrow' && B.arrows.includes(u.a)) { delArrow(u.a); return S.snd.fx('roll'); }
    if (u.k === 'gateA' && B.arrows.includes(u.a) && u.a.gate) { gateOff(u.a); return S.snd.fx('roll'); } if (u.k === 'gateB' && B.on[u.id]?.gate) { B.on[u.id].gate = null; decor(u.id); return S.snd.fx('roll'); }
    if (u.k === 'tag' && B.on[u.id]) { B.on[u.id].sens = u.was; decor(u.id); return S.snd.fx('roll'); } if (u.k === 'flag' && B.flags.includes(u.f)) { delFlag(u.f); return S.snd.fx('roll'); }
  }
};
function checks() { // the six requirements: [met, line under it]
  const m = W.miss, miss = IDS.filter((i) => !live(i) && !B.na[i]), src = [3, 4].filter(live), un = src.filter((i) => !B.on[i].sens), gated = B.arrows.some((a) => a.gate) || IDS.some((i) => B.on[i]?.gate);
  return [[!miss.length, fill(m.layers, { l: miss.join(', ') })], [B.arrows.length >= 5, fill(m.arrows, { n: B.arrows.length })], [gated, m.gate], [B.flags.length > 0, m.fail], [src.length > 0 && !un.length, src.length ? fill(m.tag, { l: un.join(', ') }) : m.src], [B.asks.length > 0, m.q]];
}
function reset() { IDS.forEach((i) => { if (B.on[i]) delLayer(i); decor(i); }); B.arrows.slice().forEach(delArrow); B.na = {}; B.flags = []; B.asks = []; B.undo = []; B.src = 0; G.goals = []; G.told = {}; drawNotes(); G.tool = 0; G.kind = 0; G.mark = false; if ($('#tools').children.length) draw(); }

// ---------- the tools ----------
function ui() {
  $('#undo').ariaLabel = T.undo; $('#undo').onclick = () => { undoOne(); draw(); $('#c').focus(); };
  W.tools.forEach((t, i) => { const b = el('button', '', undefined, $('#tools')); b.innerHTML = `<svg viewBox="0 0 24 24">${ICONS[i]}</svg><span></span><em></em>`; b.children[1].textContent = t; b.ariaLabel = t; b.onclick = () => { pick(i); $('#c').focus(); }; }); const r = el('button', 'run', T.run, $('#tools')); r.onclick = () => { run(); $('#c').focus(); }; $('#skip').textContent = T.skip; $('#skip').onclick = () => debrief();
}
function pick(i) { G.tool = i; if (i !== 1 && B.src) { B.src = 0; dropCable(); } if (i === 5) openAsk(); S.snd.fx('pick', i % 4); draw(); }
function draw() {
  const c = checks(), bt = [...$('#tools').children]; bt.forEach((b, i) => { if (i > 5) return; const r = REQ[i], ok = c[r][0]; b.className = (i === G.tool ? 'on ' : '') + (ok ? 'met' : ''); const n = [`${IDS.filter((q) => live(q) || B.na[q]).length}/7`, `${Math.min(5, B.arrows.length)}/5`][i]; b.children[2].innerHTML = ok ? OK : n || ''; });
  // one line: what this tool must achieve; how to use it only until it was used once
  const [ok, line] = c[REQ[G.tool]], how = $('#need span'); put($('#need b'), W.reqs[REQ[G.tool]]); how.textContent = B.src ? say(W.status.src) : G.told[G.tool] ? (ok ? '' : line) : say(W.hints[G.tool] || ' ').trim();
  const k = $('#kinds'); k.textContent = ''; if (G.tool === 4) W.fails.forEach((f, i) => { const b = el('button', i === G.kind ? 'on' : '', f[1], k); b.onclick = () => { G.kind = i; draw(); $('#c').focus(); }; }); if (G.tool === 0) [W.tools[0], T.na].forEach((x, i) => { const b = el('button', !!i === G.mark ? 'on' : '', x, k); b.onclick = () => { G.mark = !!i; draw(); $('#c').focus(); }; }); show(k, G.tool === 4 || G.tool === 0); k.style.display = G.tool === 4 || G.tool === 0 ? '' : 'none'; $('#ui').classList.toggle('fail', G.tool === 4); $('#ui').style.setProperty('--dock', $('#dock').offsetHeight + 'px');
}
const note = (t, bad) => { S.cap(t, 3.4); if (bad) S.snd.fx('bump'); draw(); };
function use(t) { // do the current tool on one thing
  const st = W.status, i = G.tool; G.told[i] = (G.told[i] || 0) + 1; if (t.k === 'ask') return openAsk(); if (t.k === 'run') return run(); const id = t.id;
  if (i === 0 && id) { if (G.mark || t.na) { if (B.na[id]) delete B.na[id]; else { if (live(id)) delLayer(id); B.na[id] = true; S.snd.fx('stamp'); } } else if (live(id)) delLayer(id); else addLayer(id); if (!G.auto1 && checks()[0][0]) { G.auto1 = true; G.tool = 1; G.mark = false; S.snd.fx('strong'); } draw(); return; }
  if (id && !live(id)) { if (i !== 5) { G.tool = 0; use(t); } return; }
  if (i === 1 && id) { if (!B.src) { B.src = id; S.snd.fx('pick', 2); draw(); } else if (B.src === id) { B.src = 0; dropCable(); S.cap(''); draw(); } else { addArrow(B.src, id); B.src = 0; dropCable(); draw(); } }
  else if (i === 2) { if (t.a) { if (!t.a.gate) { gateOn(t.a); push({ k: 'gateA', a: t.a }); S.snd.fx('stamp'); draw(); } } else if (id && !B.on[id].gate) { B.on[id].gate = true; decor(id); push({ k: 'gateB', id }); S.snd.fx('stamp'); draw(); } }
  else if (i === 3 && id) { if (id !== 3 && id !== 4) return note(st.wrongTag, true); const o = B.on[id], q = ['', ...W.sens]; push({ k: 'tag', id, was: o.sens }); o.sens = q[(q.indexOf(o.sens) + 1) % 5]; decor(id); S.snd.fx('stamp'); draw(); }
  else if (i === 4 && id) { const f = W.fails[G.kind]; if (B.flags.some((q) => q.id === id && q.type === f[0])) return; addFlag(f[0], id); S.snd.fx('get', B.flags.length); draw(); }
}
function openAsk() {
  const p = $('#askp'); p.textContent = ''; walk?.clear(); G.asking = true; $('#ui').classList.add('asking'); el('h2', '', T.oq, p); const x = el('button', 'x', '×', p); x.ariaLabel = T.close; x.onclick = closeAsk;
  W.questions.forEach((q) => { const b = el('button', 'q' + (B.asks.includes(q) ? ' on' : ''), q, p); b.onclick = () => { B.asks.includes(q) ? (B.asks = B.asks.filter((z) => z !== q)) : B.asks.push(q); S.snd.fx('stamp'); drawNotes(); draw(); b.classList.toggle('on'); }; });
  const f = el('form', '', undefined, p), n = el('input', '', undefined, f); n.placeholder = T.own; n.maxLength = 120; n.ariaLabel = T.own; el('button', '', T.pin, f); f.onsubmit = (e) => { e.preventDefault(); const v = n.value.trim(); if (!v) return; B.asks.push(v); n.value = ''; S.snd.fx('stamp'); drawNotes(); draw(); closeAsk(); }; show(p, true);
}
function closeAsk() { G.asking = false; $('#ui').classList.remove('asking'); show('#askp', false); if (G.tool === 5) G.tool = checks().findIndex((c) => !c[0]) < 0 ? 5 : REQ.indexOf(checks().findIndex((c) => !c[0])); draw(); $('#c').focus(); }

// ---------- pointing at things ----------
const ray = new THREE.Raycaster();
function under(x, y) {
  for (const a of B.arrows) { const p = S.at(a.orb.position); if (Math.hypot(p.x - x, p.y - y) < (touch ? 30 : 24)) return { k: 'arrow', a }; }
  ray.setFromCamera({ x: x / S.vw * 2 - 1, y: 1 - y / S.vh * 2 }, S.cam); let best = null, bd = 1e9; for (const h of [1.5, 0.7, 0]) { const o = ray.ray.origin, d = ray.ray.direction, t = (BH + h - o.y) / d.y, X = o.x + d.x * t, Z = o.z + d.z * t; for (const id of IDS) { const s = sock[id], q = Math.max(Math.abs(X - s.x) / 1.7, Math.abs(Z - s.z - (h ? 0 : 0.5)) / (h ? 1.1 : 1.6)); if (q < 1 && (h === 0 || live(id)) && t < bd) { best = { k: 'layer', id }; bd = t; } } if (best) return best; if (!h) { if (Math.hypot(X - RUN[0], Z - RUN[1] - 0.8) < 1.6) return { k: 'run' }; } }
  const q = S.at(V3(ASK[0], 2.5, ASK[1] - 1)); if (Math.abs(q.x - x) < S.vh * 0.32 && Math.abs(q.y - y) < S.vh * 0.12) return { k: 'ask' }; return null;
}
const spot = (t) => t.k === 'layer' ? [sock[t.id].x, Math.sign(sock[t.id].z) * 0.75] : t.k === 'arrow' ? [t.a.orb.position.x, clamp(t.a.orb.position.z, -1, 1)] : t.k === 'ask' ? [ASK[0], -5.9] : [RUN[0], 5.9];
function tap(x, y) { if (G.state !== 'build' || G.asking) return; const t = under(x, y); if (t) { if (G.goals.length > 7) return; G.goals.push(t); S.snd.fx('pick', 1); } }
function near() { let b = null, bd = 1.75; const h = hero.position, f = wawi.yaw; const test = (t, x, z, hw, hd) => { const dx = Math.max(0, Math.abs(h.x - x) - hw), dz = Math.max(0, Math.abs(h.z - z) - hd); let d = Math.hypot(dx, dz) - 0.45 * (Math.sin(f) * (x - h.x) + Math.cos(f) * (z - h.z)) / (Math.hypot(x - h.x, z - h.z) + 0.1); if (d < bd) { bd = d; b = t; } }; for (const id of IDS) test({ k: 'layer', id }, sock[id].x, sock[id].z, 1.45, 0.95); if (G.tool === 2) for (const a of B.arrows) test({ k: 'arrow', a }, a.orb.position.x, clamp(a.orb.position.z, -1, 1), 0, 0); test({ k: 'run' }, RUN[0], RUN[1] + 0.8, 1, 1); test({ k: 'ask' }, ASK[0], ASK[1], 3, 0.6); return b; }
function controls() {
  const c = $('#c'); c.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { G.mouse = [e.clientX, e.clientY]; } });
  addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT') { if (e.code === 'Escape') closeAsk(); return; } if (e.repeat || e.metaKey || e.ctrlKey) return;
    if (G.state === 'predict') { if (['Digit1', 'ArrowLeft', 'Digit2', 'ArrowRight'].includes(e.code)) { e.preventDefault(); guess(e.code === 'Digit1' || e.code === 'ArrowLeft'); } return; }
    if (G.state !== 'build') return; if (G.asking) { if (e.code === 'Escape') closeAsk(); const n = +e.key; if (n >= 1 && n <= 4) $('#askp').querySelectorAll('.q')[n - 1].click(); return; }
    if (/^Digit[1-6]$/.test(e.code)) pick(+e.code[5] - 1); if (e.code === 'Space') { e.preventDefault(); const t = near(); if (t) { G.goals = []; use(t); } } if (e.code === 'KeyN') { const t = near(); if (t?.id && G.tool === 0) use({ ...t, na: true }); } if (e.code === 'KeyZ') { undoOne(); draw(); } if (e.code === 'KeyQ' || e.code === 'KeyE') { G.kind = (G.kind + (e.code === 'KeyE' ? 1 : 4)) % 5; draw(); } if (e.code === 'Enter' && document.activeElement?.tagName !== 'BUTTON') run(); if (e.code === 'Escape' && B.src) { B.src = 0; dropCable(); S.cap(''); draw(); } else if (e.code === 'Escape') S.pause(true);
  });
}

function start() { if (G.state !== 'intro') return; S.snd.start(); S.snd.mood = 'sky'; S.snd.fx('world'); show('#intro', false); build(); if (G.bot) demo(); }
function build() { G.state = 'build'; G.t = 0; show('#hud', true); show('#undo', true); show('#dock', true); if (walk.joy) show(walk.joy, true); wawi.ride = false; wawi.lift.rotation.set(0, 0, 0); hero.rotation.set(0, 0, 0); hero.position.set(BC, BH - 0.12, 0); wawi.cheer = 0; wawi.yawT = wawi.yaw = 0; packet.visible = false; G.vx = G.vz = 0; S.snd.setLevel(1); $('#c').focus(); draw(); }

// ---------- walking and the cable behind him ----------
function dropCable() { if (cable) { S.scene.remove(cable); cable.geometry.dispose(); cable = null; } }
function walkStep(dt) {
  let v = G.asking ? { x: 0, z: 0 } : walk.read(), m = Math.hypot(v.x, v.z), sp = 6.4; const h = hero.position; if (m > 0.1) G.goals = [];
  if (m < 0.1 && G.goals.length) { const t = G.goals[0], [x, z] = spot(t), dx = x - h.x, dz = z - h.z, d = Math.hypot(dx, dz); if (d < 0.35) { G.goals.shift(); if (t.k === 'layer') wawi.yawT = Math.atan2(0, Math.sign(sock[t.id].z)); use(t); } else { v = { x: dx / d, z: dz / d }; m = 1; sp = Math.min(13, 7 + d * 1.6 + G.goals.length); } }
  G.vx = damp(G.vx, v.x * sp, 14, dt); G.vz = damp(G.vz, v.z * sp, 14, dt); let x = h.x + G.vx * dt, z = h.z + G.vz * dt; if (m > 0.08) wawi.yawT = Math.atan2(v.x, v.z);
  for (const id of IDS) if (live(id)) { const s = sock[id], dx = x - s.x, dz = z - s.z, ox = 1.85 - Math.abs(dx), oz = 1.35 - Math.abs(dz); if (ox > 0 && oz > 0) { if (ox < oz) x += Math.sign(dx || 1) * ox; else z += Math.sign(dz || 1) * oz; } }
  const r = Math.hypot(x - BC, z), RM = 14.2; if (r > RM) { x = BC + (x - BC) * RM / r; z *= RM / r; } z = Math.max(z, -7.2); h.x = x; h.z = z; const onB = Math.abs(x - BC) < 10.2 && Math.abs(z - 0.2) < 5.4; h.y = damp(h.y, (onB ? BH : 0) - 0.12, 16, dt);
  if (B.src) { dropCable(); const a = posOf(B.src), e = V3(h.x, h.y + 1.15, h.z), cv = new THREE.QuadraticBezierCurve3(a, a.clone().add(e).multiplyScalar(0.5).add(V3(0, 1.4 - a.distanceTo(e) * 0.05, 0)), e); G.cu ??= { c: { value: col(C.gold) }, t: U.uTime, grow: { value: 1 }, p: U.uPower }; cable = new THREE.Mesh(new THREE.TubeGeometry(cv, 24, 0.07, 7), wire(G.cu)); cable.frustumCulled = false; S.scene.add(cable); }
  // what the next press will touch
  const kb = near(), mo = !touch && G.mouse && G.t - (G.lastKey || -9) > 0 ? under(...G.mouse) : null; G.hot = mo || (m < 0.1 && !G.goals.length ? kb : null); const f = kb && !G.goals.length && !G.asking && !touch && !G.bot; show('#hint', !!f && m < 0.1); if (f) { const p = S.at(V3(h.x, h.y + 2.35, h.z)); $('#hint').textContent = T.space; $('#hint').style.transform = `translate(${p.x}px,${p.y}px) translate(-50%,-50%)`; }
}

// ---------- the run: predict, ride, see ----------
const handled = (i) => { const t = W.fails[i][0]; return B.flags.find((f) => f.type === t) || (t === 'sensitive' && (B.arrows.find((a) => a.gate) || IDS.map((id) => B.on[id]?.gate && { id }).find(Boolean))); };
function run() {
  if (G.state !== 'build' || G.asking) return; if (Object.keys(B.on).length < 2 || !B.arrows.length) return note(W.status.almost, true);
  B.src = 0; dropCable(); G.goals = []; walk.clear(); show('#dock', false); show('#hint', false); show('#undo', false); if (walk.joy) show(walk.joy, false); G.res = []; G.calls = []; G.i = -1; S.snd.setLevel(1); S.snd.mood = 'climb'; S.snd.fx('world'); ride(B.arrows.length, 1.25);
}
function ride(n, sec) { // legs along the arrows, with a hop where one arrow does not start at the end of the last
  G.legs = []; let end = null; for (const a of B.arrows.slice(0, n)) { const s = a.c.getPoint(0); if (end && end.distanceTo(s) > 0.1) G.legs.push({ c: hop(end, s), T: Math.min(0.7, 0.25 + end.distanceTo(s) * 0.05) }); G.legs.push({ c: a.c, a, T: sec }); end = a.c.getPoint(1); }
  G.k = 0; G.u = 0; G.state = 'run'; G.t = 0; wawi.ride = true; packet.visible = true; look(C.aqua, ''); show('#skip', G.i >= 0 || G.seen); snap();
}
const hop = (a, b) => new THREE.QuadraticBezierCurve3(a, a.clone().add(b).multiplyScalar(0.5).add(V3(0, 1.6, 0)), b);
function look(c, sign, odd) { const [b, s] = packet.children; b.material.color.set(c).multiplyScalar(1.4); b.scale.setScalar(odd ? 1.2 : 0.75); b.geometry = odd ? (G.og ??= new THREE.TetrahedronGeometry(0.34, 0)) : (G.bg ??= b.geometry); s.visible = !!sign; if (sign) { s.material.map = text(sign, { w: 128, h: 128, wt: 900 }); s.material.needsUpdate = true; } }
function snap() { const p = G.legs[0].c.getPoint(0), t = G.legs[0].c.getTangent(0); G.dir = t.clone(); hero.position.copy(p); G.cp.copy(p).addScaledVector(t, -6).add(V3(0, 3, 0)); }
function rideStep(dt, real) {
  const L = G.legs[G.k]; if (!L) return; if (!G.u && L.a && !L.said) { L.said = true; S.snd.fx('lane'); }
  const w = G.u; G.u = Math.min(1, G.u + dt / L.T); const u = G.u * G.u * (3 - 2 * G.u) * 0.35 + G.u * 0.65, p = L.c.getPoint(u), t = L.c.getTangent(clamp(u, 0.001, 0.999)); if (L.fall) p.y -= Math.sin(u * Math.PI) * 0.6; hero.position.copy(p).add(V3(0, -0.1, 0)); G.dir.lerp(t, 1 - Math.exp(-7 * dt)).normalize(); hero.rotation.y = Math.atan2(-G.dir.x, -G.dir.z); wawi.yawT = Math.PI; wawi.lift.rotation.x = clamp(G.dir.y, -0.7, 0.7) * 0.8;
  if (L.a?.gate && w < 0.72 && G.u >= 0.72) { S.snd.fx('stamp'); S.snd.fx('get', 4); S.ring(0.5, 0.5, C.aqua); fx.burst(p.x, p.y + 0.6, p.z, [C.aqua, '#fff'], 26, 5, { world: false }); }
  if (Math.random() < 0.6) fx.emit({ x: p.x + rnd(-0.2, 0.2), y: p.y, z: p.z + rnd(-0.2, 0.2), vx: rnd(-0.4, 0.4), vy: rnd(-0.5, 0.5), vz: rnd(-0.4, 0.4), c: L.red ? '#ff5030' : C.aqua, size: 0.1, life: 0.6, g: 0, glow: 2.2, world: false }); // sparks only
  if (G.u >= 1) { G.k++; G.u = 0; if (!G.legs[G.k]) legsDone(); }
}
function legsDone() {
  if (G.i < 0) { S.snd.fx('strong'); const p = hero.position; fx.burst(p.x, p.y + 1, p.z, [C.aqua, C.gold, '#fff'], 80, 9, { world: false }); G.state = 'hold'; G.wait = 1; G.then = predict; return; }
  if (G.stage === 'in') return hit(); land();
}
function predict() { G.i++; if (G.i > 4) return debrief(); G.state = 'predict'; G.t = 0; packet.visible = false; wawi.ride = false; wawi.lift.rotation.x = 0; hero.rotation.set(0, 0, 0); hero.position.set(RUN[0], 0.1, RUN[1] + 0.8); wawi.yawT = Math.PI; S.clearMsg(); S.pick(''); S.snd.setLevel(0.2); const p = $('#predict'); put(p.children[0], W.fails[G.i][1]); put(p.children[1], W.fresh.predict); const b = p.querySelectorAll('button'); put(b[0], W.fresh.holds); put(b[1], W.fresh.breaks); b[0].onclick = () => guess(true); b[1].onclick = () => guess(false); show(p, true); show('#skip', true); S.snd.fx('thunder'); }
function guess(yes) { if (G.state !== 'predict' || G.t < 0.35) return; G.calls[G.i] = yes; show('#predict', false); S.snd.setLevel(1); S.snd.fx('pick', yes ? 3 : 0); G.stage = 'in'; S.pick(W.fails[G.i][1]); ride(Math.max(1, Math.ceil(B.arrows.length / 2)), 0.72); }
function hit() { // the failure strikes where he is
  const t = W.fails[G.i][0], p = hero.position; G.stage = 'hit'; G.state = 'hold'; G.wait = 1.25; G.then = branch; S.shake(0.8); S.snd.fx('weak'); G.time = 0.4; G.hitP = p.clone().add(V3(0, 0.1, 0)); const q = S.at(p.clone().add(V3(0, 1, 0)));
  S.ring(q.x / S.vw, 1 - q.y / S.vh, C.red); fx.burst(p.x, p.y + 1.6, p.z, [C.red, '#fff', C.gold], 50, 8, { world: false }); G.fxT = t;
  if (t === 'source-down') { [3, 4].forEach((i) => (sock[i].dimT = 0.12)); look('#5a6a72', ''); S.snd.fx('power'); } if (t === 'sensitive') { look('#ff3a20', '!'); } if (t === 'ungrounded') { look('#9aa8ae', '?'); } if (t === 'system-down') { sock[6].dimT = 0.05; G.dark = 1; look('#5a6a72', ''); S.snd.fx('power'); } if (t === 'out-of-scope') { look('#ff9d1a', '', true); }
}
function branch() {
  const h = handled(G.i), ok = (G.res[G.i] = !!h); G.stage = 'out'; const from = G.hitP; let to; if (ok) to = h.c ? h.c.getPoint(0.74) : posOf(h.id).add(V3(0, 0.2, 0)); else to = live(1) ? posOf(1) : V3(BC - 11, 1, 2); if (from.distanceTo(to) < 1.5) from.add(V3(1.2, 1.6, 1.2));
  const c = new THREE.QuadraticBezierCurve3(from, from.clone().add(to).multiplyScalar(0.5).add(V3(0, 3.2, 0.5)), to), u = { c: { value: col(ok ? C.aqua : '#ff2a18') }, t: U.uTime, grow: { value: 1 }, p: { value: 1 } }; G.rail = new THREE.Mesh(new THREE.TubeGeometry(c, 40, 0.11, 8), wire(u)); S.scene.add(G.rail); G.legs = [{ c, T: 1.45, red: !ok, said: true }]; G.k = 0; G.u = 0; G.state = 'run'; if (ok) look('#ffffff', ''); else look('#ff2a18', G.fxT === 'ungrounded' ? '?' : '!', G.fxT === 'out-of-scope'); S.snd.fx(ok ? 'boom' : 'roll');
}
function land() {
  const ok = G.res[G.i], t = W.fails[G.i][1], p = hero.position; S.snd.fx(ok ? 'strong' : 'bump'); S.flash(ok ? '#d9fffa' : '#ff3a26', ok ? 0.3 : 0.5); S.shake(ok ? 0.2 : 1); fx.burst(p.x, p.y + 0.6, p.z, ok ? [C.aqua, '#fff', C.gold] : [C.red, '#ff8a70', '#fff'], 80, 9, { world: false }); if (!ok) { fx.papers(p.x, p.y + 1, p.z, 24); wawi.hit(); }
  G.stage = 'end'; G.state = 'hold'; G.wait = 1; G.dark = 0; IDS.forEach((i) => (sock[i].dimT = 1));
  G.then = () => { show('#skip', false); S.card({ title: fill(ok ? W.verdict.ok : W.verdict.bad, { t }), text: W.fresh[G.calls[G.i] === ok ? 'right' : 'wrong'], tone: ok ? 'strong' : 'weak', btn: G.i > 3 ? W.fresh.end : W.fresh.next, then: () => { if (G.rail) { S.scene.remove(G.rail); G.rail = null; } predict(); } }); };
}

// ---------- the debrief ----------
function debrief() {
  G.state = 'outro'; G.t = 0; G.seen = true; S.clearMsg(); S.pick(''); show('#predict', false); show('#skip', false); packet.visible = false; wawi.ride = false; wawi.lift.rotation.x = 0; hero.rotation.set(0, 0, 0); hero.position.set(BC, BH - 0.12, 0); wawi.yawT = 0; G.dark = 0; G.time = 1; IDS.forEach((i) => (sock[i].dimT = 1)); if (G.rail) { S.scene.remove(G.rail); G.rail = null; } S.snd.mood = 'sky'; S.snd.setLevel(1);
  for (let i = 0; i < 5; i++) G.res[i] = !!handled(i); const c = checks(), met = c.map((x) => x[0]), score = (G.score = met.filter(Boolean).length * 10 + G.res.filter(Boolean).length * 8), D = W.debrief, nf = B.flags.length, na = B.arrows.length, o = $('#outro'); o.className = 'panel wide hide'; o.textContent = '';
  const hd = el('div', 'hd', undefined, o), tt = el('div', '', undefined, hd); el('h2', '', T.debrief, tt); el('b', '', `${score} / 100`, hd); const cols = el('div', 'cols', undefined, o), a = el('div', '', undefined, cols), b = el('div', '', undefined, cols), li = (u, k, h, t) => { // what is right shows its title, and opens on a tap; what is missing shows its reason at once
    const x = el('li', k, undefined, u); if (k !== 'ok') { el('b', '', h + ' ', x); x.append(t); return; } const d = el('details', '', undefined, x); el('summary', '', h, d); el('span', '', t, d); };
  el('h4', '', T.yours, a); const u = el('ul', '', undefined, a); li(u, met[0] ? 'ok' : 'no', D[0][0], D[0][met[0] ? 1 : 2]); li(u, met[1] ? 'ok' : 'no', D[1][0], na ? fill(D[1][1], { n: na }) : D[1][2]); li(u, met[2] ? 'ok' : 'no', D[2][0], D[2][met[2] ? 1 : 2]); li(u, nf >= 3 ? 'ok' : nf ? 'so' : 'no', D[3][0], fill(D[3][nf >= 3 ? 1 : nf ? 2 : 3], { n: nf })); li(u, met[4] ? 'ok' : 'no', D[4][0], D[4][met[4] ? 1 : 2]); li(u, met[5] ? 'ok' : 'so', D[5][0], D[5][met[5] ? 1 : 2]);
  el('h4', '', T.theRun, b); const v = el('ul', '', undefined, b); W.fails.forEach((f, i) => li(v, G.res[i] ? 'ok' : 'no', G.res[i] ? f[1] : W.verdict.badH, fill(G.res[i] ? W.verdict.ok : W.verdict.bad, { t: f[1] }))); const n = G.calls.filter((x) => x !== undefined).length; if (G.res.includes(false)) el('p', '', T.rule, b); if (n === 5) el('p', '', fill(W.fresh.score, { n: G.calls.filter((x, i) => x === G.res[i]).length }), b);
  el('p', '', T.saved, o); const ft = el('div', 'foot', undefined, o), leave = () => { show(o, false); setTimeout(() => (o.className = 'panel hide'), 10); }; const bk = el('button', 'go', T.back, ft); bk.onclick = () => { leave(); const f = checks().findIndex((q) => !q[0]); G.tool = f >= 0 ? REQ.indexOf(f) : G.res.includes(false) ? 4 : 0; if (G.res.includes(false) && G.tool === 4) G.kind = G.res.indexOf(false); if (G.tool === 5) G.tool = 4; build(); }; const ov = el('button', 'go alt', T.over, ft); ov.onclick = () => { leave(); reset(); G.auto1 = false; build(); };
  show(o, true); o.scrollTop = 0; if (score === 100) { wawi.cheer = 1; S.snd.fx('win'); }
}

// ---------- one step ----------
function step(dt, real) {
  if (G.state === 'build') { if (G.bot) demoStep(); walkStep(dt); } else { G.vx = G.vz = 0; }
  if (G.state === 'run') rideStep(dt, real); if (G.state === 'hold' && (G.wait -= real) <= 0) { const f = G.then; G.then = null; f(); }
  if (G.state === 'outro' && G.score === 100 && Math.floor(G.t * 12) !== Math.floor((G.t - dt) * 12)) fx.confetti(1, 0); if (G.bot && G.state === 'predict' && G.t > 2) guess(G.i === 3 ? true : !!handled(G.i));
  for (const id of IDS) { const s = sock[id], on = live(id), u = s.ring.material.uniforms; s.up = on ? Math.min(1, s.up + dt / 0.45) : 0; s.m.visible = on; const k = s.up - 1, e = 1 + 2.4 * k * k * k + 1.4 * k * k; s.m.scale.set(0.9 + 0.1 * e, Math.max(0.01, e), 0.9 + 0.1 * e); u.on.value = on ? 1 : 0; u.na.value = B.na[id] ? 1 : 0; const h = G.state === 'build' && G.hot?.id === id; u.hot.value = damp(u.hot.value, h ? 1 : 0, 14, dt); s.dim = damp(s.dim, s.dimT ?? 1, 5, dt); s.m.material.color.setScalar(s.dim * (h && on ? 1.22 : 1)); s.g.position.y = BH; }
  for (const a of B.arrows) { a.u.grow.value = Math.min(1, a.u.grow.value + dt * 2.6); a.orb.scale.setScalar(0.92 * (G.hot?.a === a && G.tool === 2 ? 1.3 : 1) * (G.state === 'run' || (G.state === 'hold') ? 0.5 : 1)); if (a.ring) { a.ring.userData.l.quaternion.copy(S.cam.quaternion); a.ring.userData.l.visible = G.state === 'build' || G.state === 'predict' || G.state === 'outro'; } }
  U.uPower.value = damp(U.uPower.value, G.dark ? 0.12 : 1, 6, dt); S.sun.intensity = damp(S.sun.intensity, LOOK.sunI * (G.dark ? 0.25 : 1), 5, dt); S.hemi.intensity = damp(S.hemi.intensity, LOOK.hemi * (G.dark ? 0.3 : 1), 5, dt); S.post.u.desat.value = damp(S.post.u.desat.value, G.stage === 'hit' && G.fxT === 'ungrounded' && G.state === 'hold' ? 0.75 : 0, 5, dt); S.post.u.blur.value = calm || G.state !== 'run' ? 0 : 0.03;
  const sp = Math.hypot(G.vx, G.vz); wawi.update(dt, G.state === 'build' ? sp * 1.1 : 0, 0); wawi.landed = false; if (packet.visible) { packet.position.copy(hero.position).add(V3(0, 2.75 + Math.sin(U.uTime.value * 4) * 0.05, 0)); packet.children[0].rotation.y += dt * 2; packet.children[1].quaternion.copy(S.cam.quaternion); packet.children[1].position.set(0, 0, 0); }
  if (Math.floor(U.uTime.value * 7) !== Math.floor((U.uTime.value - dt) * 7)) fx.emit({ x: rnd(-13, 12), y: rnd(0.5, 5), z: rnd(-8, 7), vx: 0.15, vy: 0.12, vz: 0, g: 0, drag: 0, c: '#ffd9a0', size: 0.04, life: 4, world: false, glow: 1.8 }); fx.update(dt, 0); camera(dt, real);
}
function camera(dt, real) {
  const c = S.cam, h = hero.position, t = U.uTime.value, tall = S.tall; let p, l, k = 4; G.look ??= V3(0, 1, 0);
  if (G.state === 'intro' || G.state === 'load') { if (!G.posed) { G.posed = true; IDS.forEach((i) => (B.on[i] = { sens: '' })); IDS.forEach((i) => (sock[i].up = 1)); G.ghost = true; hero.position.set(1.8, 0, 7.2); } const a = 0.42 + Math.sin(t * 0.2) * 0.1; p = V3(1.8 + Math.sin(a) * 4 - (tall ? 2 : 0), tall ? 3.4 : 2.9, tall ? 17.5 : 14.6); l = V3(tall ? 0.4 : -1.4, tall ? 0.2 : 2.0, 0); wawi.yawT = 0.15; }
  else if (G.state === 'run' || (G.state === 'hold' && G.stage !== 'end' && G.i >= -1)) { const d = G.dir; p = V3(h.x - d.x * (tall ? 9 : 7.6), h.y + (tall ? 4.4 : 3.5) - d.y * 2, h.z - d.z * (tall ? 9 : 7.6)); if (G.state === 'hold') p.add(V3(Math.sin(t) * 0.8, 0.4, 0)); l = V3(h.x + d.x * 3, h.y + 1.0 + d.y * 1.5, h.z + d.z * 3); k = 4.6; }
  else if (G.state === 'hold' || G.state === 'read') { p = V3(h.x + 3.2, h.y + 3.2, h.z + 8.5); l = V3(h.x, h.y + 0.9, h.z - 1); k = 3; }
  else if (G.state === 'predict') { const a = Math.sin(t * 0.25) * 0.22; p = V3(BC + Math.sin(a) * 21, tall ? 19 : 13.5, Math.cos(a) * (tall ? 27 : 20.5)); l = V3(BC, tall ? 0 : 2.4, 0); k = 3; }
  else if (G.state === 'outro') { p = V3(BC + Math.sin(t * 0.15) * 3, 6, 15); l = V3(BC, 1, 0); k = 2; }
  else if (tall) { p = V3(clamp(h.x, -4.2, 3.8), 21, h.z * 0.2 + 19.5); l = V3(clamp(h.x, -4.2, 3.8), 0, 2.2); }
  else { const n = S.vw / S.vh > 1.6 ? 0 : 3; p = V3(BC + (h.x - BC) * 0.12, 13.8 + n, 17.6 + n + h.z * 0.12); l = V3(BC + (h.x - BC) * 0.1, 0, S.low ? 1.7 : 1.35); }
  if (G.ghost && G.state !== 'intro' && G.state !== 'load') { G.ghost = false; B.on = {}; hero.position.set(BC, BH - 0.12, 0); draw(); }
  if (G.state === 'intro' && G.t < 0.1) k = 1e3; G.cp ??= p.clone(); for (const q of ['x', 'y', 'z']) { G.cp[q] = damp(G.cp[q], p[q], k, real); G.look[q] = damp(G.look[q], l[q], k * 1.3, real); } c.position.copy(G.cp); c.lookAt(G.look);
}

// #demo and the tests: the build of PRD section 7, which must score 84 / 100
function demo() { const L = (id) => ({ k: 'layer', id }); G.list = [...IDS.map((i) => [0, L(i)]), ...[1, 2, 2, 5, 4, 5, 5, 6, 7, 6, 6, 1].map((i) => [1, L(i)]), [2, 'a6'], ...[3, 3, 3, 3, 4, 4].map((i) => [3, L(i)]), [4, L(4), 0], [4, L(5), 2], [5, 'ask'], [0, 'go']]; }
function demoStep() { if (!G.list?.length || G.goals.length) return; const [tool, t, k] = G.list.shift(); G.tool = tool; if (k !== undefined) G.kind = k; draw(); if (t === 'ask') { B.asks.push(W.questions[0]); drawNotes(); draw(); } else if (t === 'go') run(); else G.goals.push(t === 'a6' ? { k: 'arrow', a: B.arrows[5] } : t); }
G.x = () => ({ S, hero, wawi, sock, fx, stage }); G.go = { start, run, use, pick, guess, debrief, addLayer, addArrow, gateOn, addFlag, decor, draw, reset, build, openAsk, closeAsk, checks, undoOne, predict };
boot().catch((e) => S ? S.fail(e) : console.error(e));
