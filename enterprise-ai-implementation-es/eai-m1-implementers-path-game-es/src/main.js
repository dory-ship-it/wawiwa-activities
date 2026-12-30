// The Implementer's Path, version 4. Flow, camera, controls and the five consequence stretches.
// Words: content/en.json, content/es.json (#lang=es). Look: gfx.js, world.js. Things on the road: items.js. Hero: wawi.js.
import * as THREE from 'three';
import { U, C, col, Post, bentPoint, bend, rnd } from './gfx.js';
import { World, L } from './world.js';
import { FX } from './fx.js';
import { Wawi, damp } from './wawi.js';
import { Sound } from './audio.js';
import { Item, Card, LX, initItems, makeDrone, vendorBox, makeArch } from './items.js';

const $ = (q) => document.querySelector(q), show = (q, on) => $(q).classList.toggle('hide', !on);
const MAIN = ['s1', 's2', 's3', 's4', 's5'], RUN = 13.2;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const touch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
const fill = (t, o) => t.replace(/\{(\w+)\}/g, (_, k) => o[k]);

let W, T, R, post, scene, cam, world, fx, wawi, snd, cards = [], items = [], cardG, drone, vbox, arch, faces = {};
const G = (window.G = { state: 'load', D: 0, v: 0, t: 0, picks: {}, key: null, seg: null, bot: null, time: 1, shake: 0, fov: 0, orbit: 0, dive: 0, fogK: 1, dark: 0, dcd: 0 });

// ---------- boot ----------
const bar = (p) => { $('#load b i').style.width = p * 100 + '%'; };
async function boot() {
  const lang = ((location.hash.match(/lang=(\w+)/) || [])[1] || document.documentElement.lang) === 'es' ? 'es' : 'en'; document.documentElement.lang = lang === 'es' ? 'es-MX' : 'en';
  W = await (await fetch(`content/${lang}.json`)).json(); T = W.ui;
  $('#load span').textContent = T.loading; W.lang = lang; bar(0.12);
  await document.fonts.load('800 40px Inter'); await document.fonts.load('900 40px Inter');
  try { R = new THREE.WebGLRenderer({ canvas: $('#c'), antialias: false, powerPreference: 'high-performance' }); } catch { $('#load span').textContent = 'This game needs WebGL 2. Please open it in a current browser.'; return; }
  R.toneMapping = THREE.NoToneMapping; R.outputColorSpace = THREE.LinearSRGBColorSpace; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
  scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(58, 1, 0.1, 900); post = new Post(R); snd = new Sound();
  const tl = new THREE.TextureLoader();
  await Promise.all(['sponsor', 'vendor', 'integrator', 'engineer', 'reviewer'].map(async (n) => { const t = await tl.loadAsync(`assets/${n}.webp`); t.colorSpace = THREE.SRGBColorSpace; faces[n] = t; })); bar(0.25);
  initItems(W); world = new World(scene, R); fx = new FX(scene);
  wawi = await new Wawi().load(scene, () => bar(0.6));
  for (let i = 0; i < 5; i++) { for (let v = 0; v < 3; v++) world.geo(MAIN[i], v); world.env(MAIN[i]); bar(0.65 + i * 0.07); await new Promise((r) => setTimeout(r)); }
  cardG = new THREE.Group(); scene.add(cardG);
  drone = makeDrone(faces.reviewer); drone.visible = false; scene.add(drone, drone.userData.beam); drone.userData.beam.visible = false;
  vbox = vendorBox(); vbox.visible = false; scene.add(vbox); arch = makeArch(); arch.visible = false; scene.add(arch);
  texts(); controls(); size(); addEventListener('resize', size);
  G.D = 14; world.show('s1', true); world.update(0, G.D);
  R.compile(scene, cam); bar(1);
  setState('intro'); show('#intro', true); setTimeout(() => show('#load', false), 150);
  if (/demo/.test(location.hash)) G.bot = ['strong', 'strong', 'strong', 'strong', 'strong'], start();
  if (!G.manual) requestAnimationFrame(loop);
}
function texts() {
  document.title = T.title; $('#intro h1').textContent = T.title; $('#intro').children[1].textContent = T.learn; $('#intro').children[2].textContent = T.goal;
  $('#go').textContent = T.start; $('#pause span').textContent = T.paused; $('#res').textContent = T.resume; $('#card button').onclick = () => { go(); $('#c').focus(); };
  $('#gauge').children[0].textContent = W.tags.baseline; $('#gauge').children[2].textContent = W.tags.target;
  const a = $('#small a'); a.textContent = T.full; a.href = location.href.replace(/#.*|$/, W.lang === 'es' ? '#lang=es' : '');
  for (const b of document.querySelectorAll('#langs button')) { b.classList.toggle('on', b.lang === W.lang); b.onclick = () => { if (b.lang !== W.lang) { location.hash = 'lang=' + b.lang; location.reload(); } }; }
}
let dpr = 1, slow = 0, vw = 1, vh = 1, tall = false;
function size() {
  vw = innerWidth; vh = innerHeight; tall = vw / vh < 0.75;
  const cap = G.dpr || Math.min(devicePixelRatio || 1, touch ? 1.6 : 2); dpr = cap;
  // a small embedded frame on a phone is not playable: offer the full page
  show('#small', self !== top && vh < 260 && !document.fullscreenElement);
  apply();
}
function apply() { R.setPixelRatio(dpr); R.setSize(vw, vh, false); post.size(Math.round(vw * dpr), Math.round(vh * dpr), G.msaa ?? 4); cam.aspect = vw / vh; }

// ---------- controls ----------
function controls() {
  const act = (a) => {
    if (G.state === 'pause') return;
    if (G.state === 'read') return go();
    if (G.state === 'decide') { if (a === 'left' || a === 'right') steer(a === 'left' ? -1 : 1); else if (a === 'jump') dive(); return; }
    if (!['run', 'seg', 'tut'].includes(G.state)) return;
    if (G.auto) { wawi.stum = 0.25; snd.fx('bump'); G.seg.bad++; tally(); return; } // the vendor drives
    if (a === 'left' || a === 'right') steer(a === 'left' ? -1 : 1);
    if (a === 'jump' && wawi.jump()) snd.fx('jump'); if (a === 'roll' && wawi.slide()) snd.fx('roll');
    G.did = a;
  }; G.act = act;
  const K = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'jump', KeyW: 'jump', Space: 'jump', Enter: 'jump', ArrowDown: 'roll', KeyS: 'roll' };
  addEventListener('keydown', (e) => {
    if (e.repeat || e.metaKey || e.ctrlKey) return; if (e.code === 'Escape' || e.code === 'KeyP') return pause(G.state !== 'pause');
    if (G.state === 'intro' && (e.code === 'Space' || e.code === 'Enter')) { if (document.activeElement?.tagName !== 'BUTTON') { e.preventDefault(); start(); } return; }
    if (G.state === 'outro') return; const a = K[e.code]; if (a) { e.preventDefault(); act(a); }
  });
  const c = $('#c'); let p = null;
  c.addEventListener('pointerdown', (e) => { c.focus({ preventScroll: true }); p = { x: e.clientX, y: e.clientY, id: e.pointerId, used: false }; try { c.setPointerCapture(e.pointerId); } catch {} });
  c.addEventListener('pointermove', (e) => {
    if (!p || p.id !== e.pointerId || p.used || G.state === 'read') return; const dx = e.clientX - p.x, dy = e.clientY - p.y, m = Math.max(22, Math.min(vw, vh) * 0.055);
    if (Math.abs(dx) > m && Math.abs(dx) > Math.abs(dy)) { act(dx > 0 ? 'right' : 'left'); p.used = true; } else if (Math.abs(dy) > m) { act(dy < 0 ? 'jump' : 'roll'); p.used = true; }
  });
  c.addEventListener('pointerup', (e) => {
    if (!p || p.used) { p = null; return; } const x = e.clientX, y = e.clientY; p = null;
    if (G.state === 'decide') { let b = 0, bd = 1e9; cards.forEach((q, i) => { const a = toScreen(q.g.position.clone()), s = tall ? Math.abs(a.y - y) : Math.abs(a.x - x); if (s < bd) { bd = s; b = i; } }); if (b === wawi.lane) dive(); else { wawi.lane = b; snd.fx('pick', b); } }
    else if (G.state === 'read') go(); else if (['run', 'seg', 'tut'].includes(G.state)) act(x < vw * 0.36 ? 'left' : x > vw * 0.64 ? 'right' : 'jump');
  });
  c.addEventListener('pointercancel', () => { p = null; });
  $('#go').onclick = start; $('#res').onclick = () => pause(false);
  $('#mute').onclick = () => { snd.mute(snd.on); $('#mute .w').style.opacity = snd.on ? 1 : 0.15; c.focus(); };
  const fs = $('#full'); if (!document.documentElement.requestFullscreen) fs.style.display = 'none';
  fs.onclick = () => { (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => { fs.style.display = 'none'; }); c.focus(); };
  $('#small a').onclick = (e) => { const r = document.documentElement; if (r.requestFullscreen) { e.preventDefault(); r.requestFullscreen().then(() => show('#small', false)).catch(() => { $('#small a').onclick = null; $('#small a').click(); }); } };
  document.addEventListener('visibilitychange', () => { if (document.hidden && !G.manual) pause(true); });
}
function pause(on) {
  if (on && !['run', 'seg', 'tut', 'decide', 'read', 'day'].includes(G.state)) return; if (!on && G.state !== 'pause') return;
  if (on) { G.was = G.state; G.state = 'pause'; } else { G.state = G.was; $('#c').focus(); }
  show('#pause', on); snd.pause(on);
}
function steer(d) { const n = THREE.MathUtils.clamp(wawi.lane + d, 0, 2); if (n !== wawi.lane) { wawi.lane = n; snd.fx(G.state === 'decide' ? 'pick' : 'lane', n); } }

// ---------- flow ----------
function setState(s) { G.state = s; G.t = 0; }
function start() {
  snd.start(); show('#intro', false); show('#hud', true); G.picks = {}; G.single = null; G.steered = false; dots();
  wawi.yawT = Math.PI; wawi.cheer = 0; $('#c').focus(); snd.fx('world'); setState('tut'); G.tut = 0; G.did = null; tut();
}
const STEPS = [['lane', ['left', 'right'], ['←', '→']], ['jump', ['jump'], ['↑']], ['roll', ['roll'], ['↓']]];
function tut() {
  const s = STEPS[G.tut]; if (!s) { show('#tut', false); G.toGate = 0.9; setState('run'); return; }
  const h = $('#tut'); h.textContent = ''; if (touch) { const i = document.createElement('i'); i.id = 'hand'; i.className = s[0]; h.append(i); } else for (const k of s[2]) { const e = document.createElement('kbd'); e.textContent = k; h.append(e); }
  h.append(' ' + T.tut[s[0]]); show('#tut', true); G.did = null; G.tt = 0;
  // one thing on the road to try the move on
  const at = G.D + 34; if (s[0] === 'lane') add('block', 1, at); else for (let i = 0; i < 3; i++) add(s[0] === 'jump' ? 'low' : 'high', i, at); G.tutAt = at;
}
function add(k, lane, at, o) { const i = new Item(k, lane, at, o); scene.add(i.g); items.push(i); i.update(0, G.D); return i; }
function clear() { items.forEach((i) => scene.remove(i.g)); items = []; }

// One card for every pause. All reading happens here: the world stands still until the student goes on.
function card({ who, title, verdict = '', text = '', btn, tone = '', wait = 0, then }) {
  const [im, h, v, p, b] = $('#card').children; $('#card').className = `hide ${tone}${wait ? ' wait' : ''}`; if (who) im.src = `assets/${who}.webp`; im.hidden = !who;
  h.textContent = title; v.textContent = verdict; p.textContent = text; b.textContent = btn; G.then = then; G.wait = wait; show('#say', false); show('#card', true); setState('read');
}
function go() { if (G.state !== 'read' || G.wait > 0 || G.t < 0.6) return; show('#card', false); snd.fx('lane'); G.then(); }

function decide(key) { // first the situation, then the three cards
  G.key = key; const c = (G.call = W.calls[key]), main = c.n > 0; clear(); resetSeg(); show('#pick', false);
  if (main) { if (world.key !== key || G.t < 0) world.show(key); ring(0.5, 0.45); snd.mood = key; snd.fx('world'); shake(0.25); flash('#ffffff', 0.35); } else { U.uAlarm.value = 1; snd.fx('weak'); }
  wawi.lane = 1; dots(); snd.setLevel(0.2); card({ who: c.who, title: main ? W.worlds[key] : c.title, text: c.setup, btn: T.see, then: options });
}
function options() {
  const c = G.call; cards.forEach((q) => cardG.remove(q.g)); cards = c.opts.map((o, i) => { const q = new Card(o ? o[0] : T.noDecision, i, !o); cardG.add(q.g); return q; });
  setState('decide'); G.dive = 0; dots(); fitCards(); $('#ask').textContent = c.prompt; $('#steer').textContent = touch ? T.steerTouch : T.steerKeys;
}
function dive() { if (G.state !== 'decide' || G.t < 0.8) return; setState('dive'); G.dive = 0.0001; G.steered = true; show('#ask', false); show('#steer', false); snd.fx('lane'); wawi.jump(); }
function choose() {
  const c = G.call, i = wawi.lane, o = c.opts[i], blocked = !o, op = o || c.opts.find((x) => x && x[1] === 'weak'), q = op[1], k = G.key.slice(0, 2);
  G.pick = { q, text: blocked ? T.noDecision : op[0], why: op[2], blocked };
  if (c.n > 0) G.picks[k] = G.pick; else G.picks[k].fixed = q === 'strong';
  // no verdict yet: the student first sees what the answer does
  fx.burst(wawi.x, 1.9, -1.6, ['#ffffff', C.pale, '#e3eeef'], 90, 12); cards.forEach((n, j) => { n.gone = 0.001; if (j === i) cardG.remove(n.g); });
  flash('#ffffff', 0.4); shake(0.4); G.time = 0.3; snd.fx('boom'); snd.setLevel(1);
  pick(G.pick.text); if (c.n === 0) { G.seg = null; return result(''); }
  begin(k, q); tally(); card({ title: W.run[k][q].brief, btn: T.run, then: () => setState('seg') });
}
// what happened, then the verdict and the reason
function result(what) {
  const c = G.call, q = G.pick.q, k = G.key.slice(0, 2); clear(); G.told = false; snd.fx('stamp');
  const btn = G.key.length === 2 && c.detour && q === 'weak' ? T.detour : G.single ? T.testOne : k === 's5' ? T.test : T.nextCall;
  card({ title: what || G.pick.why, verdict: G.pick.blocked ? T.blocked : T.q[q], text: what ? G.pick.why : '', tone: q, wait: what ? 1.2 : 0.35, btn, then: next });
}
function verdict() {
  const c = G.call, q = G.pick.q; G.told = true; $('#card').classList.remove('wait');
  const colr = { strong: [C.aqua, C.teal, '#ffffff', C.pale], mixed: [C.half, '#ffffff', C.teal], weak: [C.red, '#ff8a70', '#ffffff'] }[q]; fx.burst(wawi.x, 1.9, -1.6, colr, 120, 14); post.u.ringC.value.set({ strong: C.aqua, mixed: C.half, weak: C.red }[q]); ring(0.5, 0.6);
  flash({ strong: '#d9fffa', mixed: '#d9e6ec', weak: '#ff3a26' }[q], 0.35); snd.fx(q); if (q === 'weak') { shake(0.8); wawi.hit(); } if (c.n > 0) G.pick.seen = true; else U.uAlarm.value = q === 'strong' ? 0 : 0.6; dots();
}
function next() {
  resetSeg(); U.uAlarm.value = 0; const k = G.key.slice(0, 2);
  if (G.key.length === 2 && G.call.detour && G.pick.q === 'weak') return decide(G.call.detour);
  if (G.single) return day([G.single]);
  const n = MAIN[MAIN.indexOf(k) + 1]; n ? decide(n) : day(MAIN);
}
// go-live day: something happens to each call, and the student's own answer meets it
function day(ks) { G.day = { ks, i: -1 }; wawi.lane = 1; dayNext(); }
function dayNext() {
  const d = G.day, k = d.ks[++d.i]; clear(); if (!k) return finish(true); d.t = 0; d.told = d.met = false; d.k = G.key = k; setState('day');
  if (world.key !== k) world.show(k); ring(0.5, 0.45); flash('#ffffff', 0.35); snd.mood = k; snd.fx('world');
  d.gate = add('gateNew', 1, G.D + 48, { word: W.worlds[k].toUpperCase() }); pick(G.picks[k].text); $('#say').textContent = W.day[k].event; show('#say', true); dots();
}
function dayTick(dt) {
  const d = G.day, p = G.picks[d.k], o = p.q === 'weak' && p.fixed ? 'fixed' : p.q, good = o === 'strong' || o === 'fixed', g = d.gate; d.t += dt;
  if (!d.told && d.t > 1.7) { d.told = true; snd.fx('stamp'); g.set(good ? 'gateOk' : o === 'mixed' ? 'gateHalf' : 'gate'); }
  if (!d.met && g.z > (good ? -9 : -1.2)) {
    d.met = true; d.end = 0.7; g.dead = true; for (const x of [-2.4, 0, 2.4]) fx.burst(x, 1.8, g.z, good ? [C.aqua, '#ffffff', C.teal] : o === 'mixed' ? [C.half, '#ffffff'] : [C.red, '#ff8a70', '#ffffff'], 40, 11);
    if (good) snd.fx('strong'); else if (o === 'mixed') { snd.fx('mixed'); G.slow = 0.7; shake(0.3); } else { snd.fx('weak'); hurt(); shake(1); }
  }
  if (d.met && (d.end -= dt) <= 0) card({ title: W.day[d.k].event, text: W.day[d.k][o], tone: good ? 'strong' : o, btn: d.i < d.ks.length - 1 ? T.nextTest : T.finish, then: dayNext });
}
function finish(jumpCut) {
  resetSeg(); clear(); show('#pick', false); if (world.key !== 's5' || jumpCut) { world.show('s5'); ring(0.5, 0.5); flash('#ffffff', 0.6); snd.mood = 's5'; snd.fx('world'); }
  G.archAt = G.D + (jumpCut ? 62 : 78); arch.visible = true; wawi.lane = 1; setState('finish'); snd.setLevel(1);
}
function outro() {
  setState('outro'); show('#hud', false); const o = $('#outro'), n = { strong: 0, mixed: 0, weak: 0 }; MAIN.forEach((k) => n[G.picks[k].q]++); o.textContent = '';
  const el = (t, x, p = o, c) => { const e = document.createElement(t); if (x) e.textContent = x; if (c) e.className = c; p.append(e); return e; };
  el('h2', n.strong === 5 ? T.perfect : fill(T.counts, { s: n.strong, m: n.mixed, w: n.weak }));
  MAIN.forEach((k) => { const p = G.picks[k], r = el('div', '', o, 'row'); el('i', '', r, p.q); const d = el('div', '', r); el('b', W.worlds[k], d); el('span', p.text, d); if (p.q !== 'strong') { const b = el('button', T.replay, r); b.onclick = () => replay(k); } });
  const f = el('div', '', o, 'foot'); el('p', T.next, f); const b = el('button', T.again, f, 'go'); b.onclick = () => { leave(); G.D = 14; world.show('s1', true); start(); };
  show('#outro', true); o.scrollTop = 0;
}
function leave() { show('#outro', false); arch.visible = false; wawi.reset(); wawi.yawT = Math.PI; clear(); resetSeg(); G.orbit = 0; }
function replay(k) { leave(); show('#hud', true); G.single = k; G.rew = 1.1; snd.fx('rewind'); G.rk = k; setState('rewind'); $('#c').focus(); }

// ---------- HUD ----------
function dots() { document.querySelectorAll('#dots i').forEach((e, i) => { const p = G.picks[MAIN[i]]; e.className = (p && p.seen ? p.q : '') + (G.key && MAIN[i] === G.key.slice(0, 2) && (G.state === 'read' ? !p?.seen || G.day : ['decide', 'dive', 'seg', 'day'].includes(G.state)) ? ' on' : ''); }); }
function pop(t, c = '#fff', s = 1.3) { const e = $('#pop'); e.textContent = t; e.style.color = c; show('#pop', true); G.popT = s; }
// what the student chose stays on screen, with the count beside it
function pick(t) { const e = $('#pick'); e.children[0].textContent = t; e.children[1].textContent = ''; show('#pick', true); }
const MARK = { ok: '<svg viewBox="0 0 24 24" class="ok"><path d="M4 13l5 5L20 6"/></svg>', bad: '<svg viewBox="0 0 24 24" class="bad"><path d="M5 5l14 14M19 5L5 19"/></svg>' };
function tally() { const s = G.seg, w = s && W.run[s.key][s.q].count, e = $('#pick').children[1]; e.textContent = ''; for (const [k, t] of w || []) { e.insertAdjacentHTML('beforeend', MARK[k] || ''); e.append(fill(t, s)); } }
function flash(c, a) { const k = col(c); post.u.flash.value.set(Math.pow(k.r, 0.45), Math.pow(k.g, 0.45), Math.pow(k.b, 0.45), calm ? a * 0.4 : a); }
function ring(x, y) { post.u.ring.value.set(x, y, 0.02); }
function shake(a) { G.shake = Math.max(G.shake, calm ? a * 0.2 : a); }
function toScreen(v) { bentPoint(v).project(cam); return { x: (v.x + 1) / 2 * vw, y: (1 - v.y) / 2 * vh }; }

// ---------- the consequence of each call, played ----------
function resetSeg() {
  G.seg = null; G.auto = false; G.dark = 0; G.fogK = 1; G.wind = 0; wawi.ride = false; wawi.shieldA = 0; wawi.lampA = 0; wawi.float = 0; drone.visible = vbox.visible = drone.userData.beam.visible = false; world.lane.value.y = 0; show('#gauge', false); $('#gauge').className = 'hide';
}
const REACT = 42, ROW = 17; // the first thing on the road, and the space between two rows
function begin(key, q) {
  const s = (G.seg = { key, q, d0: G.D, v: RUN, len: 0, combo: 0, ok: 0, bad: 0 }), at = (m) => G.D + m; clear();
  const free = [2, 0, 1, 0, 2, 1, 2, 0, 1, 2], P = W.tags.parts, end = (m) => { s.len = m + 7; };
  if (key === 's1') { // the same twelve answers each time: one right and one wrong in every row
    if (q === 'mixed') { for (let i = 0; i < 7; i++) add('ansOk', [0, 2, 1][i % 3], at(REACT + i * 12), { y: 3.9, glass: true }); end(REACT + 74); }
    else { for (let i = 0; i < 6; i++) { const l = free[i], l2 = (l + 1 + (i % 2)) % 3, a = at(REACT + i * ROW), k = q === 'strong' ? 'ansWait' : 'ansOk'; add(k, l, a, { wrong: false }); add(k, l2, a, { wrong: true }); } end(REACT + 5 * ROW); }
    if (q === 'strong') drone.visible = true;
  }
  if (key === 's2') {
    if (q === 'strong') { for (let i = 0; i < 6; i++) { const l = free[i + 3], l2 = (l + 1 + (i % 2)) % 3; add(['filePub', 'fileInt'][i % 2], l, at(REACT + i * ROW)); add('fileConf', l2, at(REACT + i * ROW)); } end(REACT + 5 * ROW); }
    if (q === 'weak') { // everything flies in by itself, later it comes back out
      for (let i = 0; i < 15; i++) add('fileBlank', i % 3, at(REACT - 6 + i * 3.4), { pull: true }); s.turn = 100;
      for (let i = 0; i < 4; i++) { const l = free[i + 1]; for (const j of [0, 1, 2]) if (j !== l) add('fileConf', j, at(132 + i * 15), { leak: true }); } end(132 + 45);
    }
    if (q === 'mixed') { for (let i = 0; i < 5; i++) add('filePub', free[i], at(REACT + i * 9)); s.turn = 92; for (let i = 0; i < 3; i++) { const g = [2, 0, 2][i]; add('wall', g, at(126 + i * 25), { x: g === 2 ? -1.25 : 1.25, open: g, word: W.tags.deadline, wy: 0.1 }); } end(126 + 50); }
  }
  if (key === 's3') { // the same parts: ready-made, built by hand, or in the vendor's hands
    if (q === 'strong') { s.v = 18; wawi.ride = true; for (let i = 0; i < 6; i++) add('set', free[i], at(62 + i * 22), { word: P[i], plate: 'set', y: i % 3 === 2 ? 3.0 : undefined }); end(62 + 110); }
    if (q === 'weak') { s.v = 11; for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) add(i % 2 ? 'high' : 'low', j, at(REACT + i * 15), { word: P[i % 3] + (i > 2 ? ' ' + W.tags.again : ''), plate: i % 2 ? 'high' : 'low', row: i }); end(REACT + 75); }
    if (q === 'mixed') { for (let i = 0; i < 6; i++) add('set', [0, 2, 1][i % 3], at(REACT + i * ROW), { word: P[i], plate: 'set', toVendor: true }); end(REACT + 5 * ROW); }
  }
  if (key === 's4') {
    s.rows = []; s.p = -1;
    for (let i = 0; i < 9; i++) { const ph = Math.floor(i / 3), l = [0, 2, 1, 2, 0, 1, 0, 2, 1][i], a = at(56 + i * 13.5 + ph * 11); s.rows.push({ at: a, l, ph }); for (const j of [0, 1, 2]) if (j !== l) add('block', j, a); if (ph === 0) add('sign', (l + 1 + (i % 2)) % 3, a - 5, { scale: 0.85 }); } end(56 + 8 * 13.5 + 22);
    if (q === 'strong') wawi.shieldA = 1;
  }
  if (key === 's5') {
    s.g = q === 'strong' ? 0.1 : 0.4;
    if (q === 'strong') { s.v = 15; for (let i = 0; i < 9; i++) add('orb', free[i], at(54 + i * 15), { y: i % 3 === 2 ? 3.0 : undefined }); end(54 + 120); }
    if (q === 'weak') { for (let i = 0; i < 8; i++) add('orbQ', free[i], at(REACT + i * 13)); s.ph = [at(92), at(150)]; arch.visible = true; G.archAt = s.ph[0]; end(150); }
    if (q === 'mixed') { for (let i = 0; i < 8; i++) add('orb', free[i], at(REACT + i * 13), { smile: true }); end(REACT + 91); }
  }
}
function turn(line) { snd.fx('world'); ring(0.5, 0.4); flash('#ffffff', 0.25); card({ title: line, btn: T.keep, then: () => setState('seg') }); }
function segTick(dt) {
  const s = G.seg, m = G.D - s.d0, q = s.q, w = W.run[s.key][q]; s.tt = (s.tt || 0) + dt;
  if (s.turn && m > s.turn) { s.turn = 0; turn(w.turn); if (s.key === 's2' && q === 'weak') { U.uAlarm.value = 1; G.alarm = 1.6; } }
  if (s.key === 's1' && q === 'strong') { // the reviewer marks every answer while there is still time to act
    const to = items.find((i) => i.kind === 'ansWait' && i.z > -44);
    if (to) { s.bt = (s.bt || 0) + dt; if (s.bt > 0.16) { s.bt = 0; to.set(to.wrong ? 'ansNo' : 'ansOk'); to.pop = 0.4; snd.fx('stamp'); s.beam = 0.16; s.bp = to.g.position.clone(); } }
    s.beam = Math.max(0, (s.beam || 0) - dt);
  }
  for (const i of items) { if (i.pull && i.z > -13) { i.x = damp(i.x ?? LX[i.lane], wawi.x, 9, dt); } if (i.toVendor && i.z > -12) { i.x = damp(i.x ?? LX[i.lane], wawi.x, 8, dt); i.y = damp(i.y ?? 1.15, 3.4, 8, dt); if (i.z > -1.2 && !i.dead) { i.dead = true; s.ok++; tally(); snd.fx('pick', 1); fx.burst(i.x, 3.4, -1, [C.pale, '#ffffff'], 20, 5); } } }
  if (s.key === 's3' && q === 'weak') for (const i of items) if (i.lane === 1 && i.z > 0.6 && !i.done) { i.done = true; s.ok++; tally(); }
  if (s.key === 's3' && q === 'mixed') { G.auto = m < s.len - 10; vbox.visible = true; wawi.float = damp(wawi.float, G.auto ? 0.75 : 0, 3, dt); wawi.lane = [1, 0, 2, 1, 0, 2, 1][THREE.MathUtils.clamp(Math.floor((m - REACT + 20) / ROW) + 1, 0, 6)]; if (!G.auto) vbox.position.y += dt * 9; }
  if (s.key === 's4') {
    const r = s.rows.find((x) => x.at > G.D + 1), ph = r ? r.ph : 3, ans = q === 'strong' || (q === 'mixed' && ph === 2), on = s.tt > 0.5 || ph > 0;
    if (on && ph !== s.p) { s.p = ph; if (ph < 3) { pop(w.phases[ph], '#ffffff', 2.2); snd.fx('world'); if (ph === 2) snd.fx('power'); if (ph) snd.fx('thunder'); } }
    G.fogK = damp(G.fogK, ph === 1 ? 0.13 : 1, 2.5, dt); G.dark = damp(G.dark, ph === 2 ? 1 : 0, 6, dt); wawi.lampA = ph === 2 && ans ? 1 : 0;
    drone.visible = ph === 1 && ans; world.lane.value.y = damp(world.lane.value.y, ans && ph < 3 ? 1 : 0, 6, dt); if (r) world.lane.value.x = damp(world.lane.value.x, LX[r.l], 12, dt);
    if (q === 'strong') for (const i of items) if (i.kind === 'sign' && i.z > -36) { i.set('signBad'); snd.fx('stamp'); }
  }
  if (s.key === 's5') {
    show('#gauge', true); const b = $('#gauge b i'), g = $('#gauge');
    if (q === 'strong') { g.children[0].textContent = W.tags.baseline; g.children[2].textContent = W.tags.target; b.style.width = Math.min(100, s.g * 100) + '%'; }
    if (q === 'weak') { g.children[0].textContent = W.tags.efficiency; g.children[2].textContent = '?'; b.style.width = 30 + 25 * Math.sin(s.tt * 1.3) + 14 * Math.sin(s.tt * 3.1) + '%'; G.fogK = damp(G.fogK, 0.42, 1.5, dt); const z = G.D - G.archAt; if (z > -26 && arch.visible) { arch.visible = false; fx.burst(0, 5, z, ['#ffffff', '#dfe7ea', C.pale], 90, 9, { g: 1, size: 0.4, glow: 1 }); snd.fx('mixed'); pop(W.tags.notYet, '#ffffff', 1.6); G.archAt = s.ph[1]; if (!s.second) { s.second = true; arch.visible = true; } } }
    if (q === 'mixed') { g.children[0].textContent = W.tags.survey; g.children[2].textContent = ''; s.gt = (s.gt ?? 4.4) - dt; if (s.gt < 0) { s.gt = 1.9; s.dir = -(s.dir || 1); G.wind = s.dir; steer(s.dir); s.g = s.dir > 0 ? rnd(0.75, 0.95) : rnd(0.12, 0.3); snd.fx('boom'); pop(s.dir > 0 ? W.tags.sunny : W.tags.rainy, s.dir > 0 ? '#ffffff' : '#9fd0e6', 1.2); } G.wind = damp(G.wind, 0, 1.2, dt); b.style.width = s.g * 100 + '%'; }
  }
  if (m > s.len) endSeg();
}
function endSeg() { // say what happened, in numbers from this run
  const s = G.seg, w = W.run[s.key][s.q]; s.pct = Math.min(100, Math.round(s.g * 100)); s.leaks = 8;
  const other = { s1strong: s.bad > 0, s1weak: s.bad === 0, s2strong: s.bad > 0, s5strong: s.g < 1 }[s.key + s.q]; const t = fill(other ? w.result2 : w.result, s); arch.visible = false; U.uAlarm.value = 0; resetSeg(); result(t);
}
function touchItem(i) {
  const s = G.seg, get = () => { s.combo++; s.ok++; snd.fx('get', s.combo - 1); fx.burst(i.g.position.x, i.g.position.y, 0, [C.aqua, C.pale, '#ffffff'], 16, 5); i.dead = true; tally(); }, bad = (t) => { s.combo = 0; s.bad++; hurt(); i.dead = true; if (t) pop(t, '#ff8a78'); tally(); };
  switch (i.kind) {
    case 'ansOk': case 'ansNo': case 'ansWait': i.wrong ? (fx.burst(i.g.position.x, 1.4, 0, [C.red, '#fff'], 34, 8), bad(W.tags.wrongOut)) : get(); break;
    case 'filePub': case 'fileInt': case 'set': get(); break;
    case 'fileConf': fx.papers(i.g.position.x, 1.4, 0); bad(i.leak ? W.tags.leak : W.tags.confIn); break;
    case 'fileBlank': get(); break;
    case 'orb': if (i.smile) { get(); } else { s.g = Math.min(1, s.g + 0.113); get(); if (s.g >= 0.999 && !s.hit) { s.g = 1; s.hit = true; pop(W.tags.target, C.aqua, 1.8); snd.fx('win'); fx.confetti(60); } } break;
    case 'orbQ': i.dead = true; s.ok++; snd.fx('mixed'); fx.burst(i.g.position.x, 1.2, 0, ['#9fb2ba'], 12, 4); break;
  }
}
function hurt() { wawi.hit(); snd.fx('bump'); shake(0.55); flash('#ff3a26', 0.28); G.slow = 0.55; }

// ---------- one step of the game ----------
function step(dt) {
  if (G.state === 'pause') return;
  G.time = damp(G.time, 1, 3.2, dt); const real = dt; dt *= G.time; G.t += dt; U.uTime.value += dt; post.u.time.value = U.uTime.value % 10;
  // speed
  let v = { intro: 0, tut: 10, run: 11.5, seg: G.seg?.v ?? RUN, read: 0, day: 13, decide: 0, dive: 9, finish: 12, outro: 0, rewind: -95 }[G.state] ?? 0;
  if (G.state === 'finish') { const z = G.D - G.archAt; v = z > -4 ? Math.max(0, 9 - (z + 4) * 0.75) : 12.5; if (z > 5.5) v = 0; }
  G.slow = Math.max(0, (G.slow || 0) - dt); if (G.slow > 0) v *= 0.45;
  G.v = damp(G.v, v, G.state === 'rewind' ? 9 : 4.5, dt); const D0 = G.D; G.D += G.v * dt;
  // items
  for (const i of items) {
    i.update(dt, G.D); if (i.dead) { i.g.visible = false; continue; } const wide = i.kind === 'wall' ? 2.9 : 1.15, near = Math.abs(i.g.position.x - wawi.x) < wide && i.z > -0.55 && i.z - (G.D - D0) < 0.75;
    if (near && !i.glass && !i.toVendor && !i.kind.startsWith('gate') && !i.kind.startsWith('sign') && !(G.auto)) {
      if (i.solid) { const clear = (i.kind === 'low' && wawi.y > 0.62) || (i.kind === 'high' && wawi.roll > 0.02); if (!clear && !i.hit) { i.hit = true; if (G.seg) { G.seg.combo = 0; G.seg.bad++; tally(); } hurt(); fx.burst(i.g.position.x, 1.2, 0, [C.pale, C.red, '#ffffff'], 26, 8); if (i.kind !== 'wall') i.dead = true; G.hits = (G.hits || 0) + 1; } }
      else if (i.y > 2 ? wawi.y > 0.85 : wawi.y < 1.9) G.seg ? touchItem(i) : 0;
    }
  }
  if (items.length && items[0].z > 9) { items = items.filter((i) => { if (i.z > 9) { scene.remove(i.g); return false; } return true; }); }
  // states
  if (G.state === 'tut') { G.tt += dt; const s = STEPS[G.tut], ok = s[1].includes(G.did); if (G.D > G.tutAt + 3) { G.tut++; tut(); } else if (ok) show('#tut', false); }
  else if (G.state === 'run') { G.toGate -= dt; if (G.toGate <= 0) decide('s1'); }
  else if (G.state === 'decide') { show('#ask', G.t > 0.2); show('#steer', G.t > (G.steered ? 12 : 1)); }
  else if (G.state === 'dive') { G.dive += dt / 0.5; if (G.dive >= 1) choose(); }
  else if (G.state === 'seg') segTick(dt);
  else if (G.state === 'read') { if (G.wait > 0 && (G.wait -= dt) <= 0) verdict(); }
  else if (G.state === 'day') dayTick(dt);
  else if (G.state === 'finish') { const z = G.D - G.archAt; if (z > -14 && !G.won) { G.won = true; snd.fx('win'); } if (z > -2) fx.confetti(1); if (G.v < 0.5 && z > 2) { wawi.cheer = 1; G.orbit = Math.min(1, G.orbit + dt * 0.8); G.ot = (G.ot || 0) + dt; if (G.ot > 1.9) { G.ot = 0; G.won = false; outro(); } } }
  else if (G.state === 'outro') { if (Math.floor(G.t * 9) !== Math.floor((G.t - dt) * 9)) fx.confetti(1); if (Math.floor(G.t / 1.3) !== Math.floor((G.t - dt) / 1.3)) { fx.burst(rnd(-9, 9), rnd(6, 13), rnd(16, 26), [[C.teal, '#ffffff'], [C.aqua, '#ffffff'], [C.red, '#ffffff']][Math.floor(rnd(3))], 60, 12, { g: 4, life: 1.6, glow: 2.6, world: false, size: 0.22 }); if (G.t < 6) snd.fx('boom'); } }
  else if (G.state === 'rewind') { G.rew -= dt; post.u.desat.value = 0.6; if (G.rew <= 0) { G.v = 6; decideFresh(G.rk); } }
  if (G.bot) bot(dt);
  // timers for words
  const tm = (k, q) => { if (G[k] > 0 && (G[k] -= real) <= 0) show(q, false); }; tm('popT', '#pop');
  if (G.alarm > 0 && (G.alarm -= dt) <= 0) U.uAlarm.value = 0;
  // hero
  const lx = G.state === 'decide' || G.state === 'dive' ? G.cardLane * (wawi.lane - 1) : LX[wawi.lane]; wawi.update(dt, G.state === 'rewind' ? 12 : G.v, lx);
  if (wawi.landed) { wawi.landed = false; snd.fx('land'); fx.burst(wawi.x, 0.2, 0.3, ['#dfe7ea', '#b9ccd2'], 10, 3, { glow: 0.9, size: 0.14, life: 0.5 }); }
  if (wawi.ride && G.v > 8) for (let k = 0; k < 2; k++) fx.emit({ x: wawi.x + rnd(-0.3, 0.3), y: 0.35, z: 1.2, vx: rnd(-1, 1), vy: rnd(0, 1.5), vz: 2, c: k ? C.aqua : '#ffffff', size: 0.12, life: 0.5, glow: 2.4, g: 0 });
  drawCards(dt); friends(dt); world.update(dt, G.D); fx.update(dt, G.D - D0); light(dt); camera(dt, real);
}
function decideFresh(k) { post.u.desat.value = 0; decide(k); }
function drawCards(dt) {
  if (!cards.length) return; const on = G.state === 'decide' || G.state === 'dive', dz = Math.min(1, G.dive), e = dz * dz;
  cards.forEach((q, i) => {
    if (q.gone) { q.gone += dt * 2.6; q.g.position.y -= dt * 14 * q.gone; q.g.position.z += G.v * dt; q.g.rotation.x += dt * 2; if (q.gone > 1.6) cardG.remove(q.g); return; }
    if (!on) return; const born = THREE.MathUtils.clamp((G.t - 0.15 - i * 0.1) / 0.5, 0, 1), k = G.state === 'dive' ? 1 : 1 + 2.4 * Math.pow(born - 1, 3) + 1.4 * Math.pow(born - 1, 2), sel = wawi.lane === i; q.sel = damp(q.sel, sel ? 1 : 0, 12, dt);
    const x = tall ? 0 : (i - 1) * G.cs, cy = G.cy + (tall ? (1 - i) * G.rs : 0), z = -G.cardZ;
    q.g.position.set(x, cy + Math.sin(U.uTime.value * 1.8 + i) * 0.05 + (1 - k) * -5, z); q.g.scale.setScalar(Math.max(0.01, k) * (0.955 + 0.085 * q.sel)); q.g.rotation.set(0, tall ? 0 : -(i - 1) * 0.1, 0); q.g.visible = born > 0;
    if (G.state === 'dive') { if (sel) { q.g.position.x = THREE.MathUtils.lerp(x, wawi.x, e); q.g.position.y = THREE.MathUtils.lerp(cy, 1.7, e); q.g.position.z = THREE.MathUtils.lerp(z, -1.2, e); } else q.g.position.y -= e * 6; }
    q.fm.color.set(q.blocked ? C.red : sel ? C.aqua : '#3c6b84').multiplyScalar(sel ? 1.25 + 0.25 * Math.sin(U.uTime.value * 6) : 0.9); const w = 0.74 + 0.34 * q.sel; q.pm.color.setScalar(w);
  });
}
function fitCards() { // size and place the three cards for this screen
  if (!cards.length || !G.camZ) return; const f = Math.tan(THREE.MathUtils.degToRad(G.baseFov) / 2), dc = tall ? 13 : 9.6; G.cardZ = dc - G.camZ; const vis = 2 * f * dc * cam.aspect; G.cs = Math.min(tall ? 3.75 : 4.7, vis * 0.325); G.cy = tall ? 5.1 : 3.1; G.cardLane = Math.min(2.4, G.cs * G.camZ / dc);
  const w = tall ? vis * 0.86 : G.cs * 0.945, h = w * (tall ? 0.25 : 0.56), pxm = vh / (2 * f * dc); G.rs = h * 1.15; const fs = Math.min(...cards.map((q) => q.measure(w, h, pxm * dpr))); cards.forEach((q) => q.fit(w, h, pxm * dpr, fs));
}
function friends(dt) {
  const s = G.seg, b = drone.userData.beam; if (drone.visible) { const t = U.uTime.value; drone.position.set(damp(drone.position.x, (wawi.x > 0.8 ? -1 : 1) * (tall ? 1.7 : 3.1), 2.5, dt), 3.15 + Math.sin(t * 2.2) * 0.14, -5.2); drone.rotation.set(0.05, Math.sin(t) * 0.2, 0); const on = s?.beam > 0; b.visible = on; if (on) { b.position.copy(drone.position); b.lookAt(s.bp); b.scale.set(1, 1, drone.position.distanceTo(s.bp)); b.rotateY(Math.PI); b.scale.z *= 1; b.material.opacity = s.beam * 6; } } else b.visible = false;
  if (vbox.visible) { if (vbox.position.y < 7) vbox.position.set(wawi.x, 3.35 + Math.sin(U.uTime.value * 2) * 0.1, 0); }
  if (arch.visible) { arch.position.set(0, 0, G.D - G.archAt); arch.visible = arch.position.z < 14; }
}
let thunder = 3;
function light(dt) {
  const l = world.l, sk = world.sky.material.uniforms, dk = G.dark; U.uPower.value = 1 - dk * 0.96; let fl = 0;
  if (world.key === 's4') { thunder -= dt; if (thunder < 0) { thunder = rnd(2.4, 6); if (G.state === 'seg') snd.fx('thunder'); } fl = thunder < 0.5 && !calm ? Math.max(0, Math.sin(thunder * 44)) * thunder * 1.6 : 0; }
  sk.flash.value = fl; world.sun.intensity = l.sunI * (1 - dk * 0.86) + fl * 5; world.hemi.intensity = l.hemi * (1 - dk * 0.82) + fl * 1.5; scene.environmentIntensity = l.env * (1 - dk * 0.75);
  world.fog.near = world.fogNear * G.fogK * (G.fogK < 0.9 ? 0.4 : 1); world.fog.far = world.fogFar * G.fogK; world.line.visible = l.ground < 3 && G.fogK > 0.7;
  const det = G.call?.n === 0 && ['decide', 'dive', 'read'].includes(G.state) ? 1 : 0; post.u.expo.value = damp(post.u.expo.value, l.expo * (1 - det * 0.42), 3, dt); if (G.state !== 'rewind') post.u.desat.value = damp(post.u.desat.value, det * 0.45, 3, dt); const st = fx.streak.uniforms; st.rain.value = world.key === 's4' ? 1 : 0; st.vel.value = Math.abs(G.v); st.amt.value = world.key === 's4' ? 0.42 : Math.max(0, (Math.abs(G.v) - 14) / 26) + Math.abs(G.wind || 0) * 0.5;
}
function camera(dt, real) {
  const st = G.state, dec = st === 'decide' || st === 'dive', dive01 = st === 'dive' ? G.dive : 0;
  // base framing: wide screens sit low and close, tall screens stand further back so three lanes fit
  const cz = tall ? 8.6 : 6.1, cy = tall ? 4.1 : 3.35, bf = tall ? 74 : 56; G.baseFov = bf; G.camZ = cz; if (dec) fitCards();
  G.fov = damp(G.fov, (calm ? 0 : THREE.MathUtils.clamp((G.v - 10) * 0.9, -3, 13)) * (dec ? 0 : 1) - dive01 * 9, 5, dt); cam.fov = bf + G.fov;
  const o = (G.orb2 = damp(G.orb2 ?? 1, st === 'intro' ? 1 : G.orbit, st === 'tut' ? 2.6 : 2.2, real)), px = wawi.x * (dec ? 0.12 : 0.62);
  G.cx = damp(G.cx || 0, px, 7, dt); const sw = calm ? 0 : Math.sin(U.uTime.value * 7) * 0.02 * Math.min(1, G.v / 12);
  const h1 = cy + sw - (dec ? 0.25 : 0) + wawi.y * 0.14, L1 = new THREE.Vector3(G.cx * 0.8, dec ? 2.0 : 1.5, -8);
  // the same camera swings round the hero to a front shot for the first screen and the finish
  const intro = st === 'intro' || st === 'tut', a = intro ? 0.55 + Math.sin(U.uTime.value * 0.35) * 0.1 : -0.42 + Math.sin(U.uTime.value * 0.4) * 0.12, th = (Math.PI + a) * o, r = THREE.MathUtils.lerp(cz, tall ? 6.2 : 4.3, o);
  const p = new THREE.Vector3(THREE.MathUtils.lerp(G.cx, wawi.x, o) + Math.sin(th) * r, THREE.MathUtils.lerp(h1, tall ? 1.5 : 1.25, o * o), Math.cos(th) * r), fw = new THREE.Vector3(Math.cos(th), 0, -Math.sin(th)).multiplyScalar(tall ? 0 : intro ? -1.25 : vh < 480 ? 2.0 : 1.35), L2 = new THREE.Vector3(wawi.x, tall ? (intro ? -0.35 : 0.1) : 1.15, 0).add(fw);
  const l = L1.lerp(L2, o); G.shake = damp(G.shake, 0, 5, real); const sh = G.shake * 0.35, t = U.uTime.value * 40; p.x += Math.sin(t) * sh; p.y += Math.sin(t * 1.3) * sh;
  cam.position.copy(p); cam.lookAt(l); cam.rotation.z += -wawi.lean * 0.05 * (1 - o) + (G.wind || 0) * 0.05; cam.updateProjectionMatrix();
  // the path turns and rolls over the horizon
  const bx = calm ? 0 : Math.sin(G.D * 0.0052) * 0.0011 * (dec ? 0.25 : 1) * (1 - o); U.uBend.value.x = damp(U.uBend.value.x, bx, 1.6, dt); U.uBend.value.y = damp(U.uBend.value.y, (world.key === 's5' ? 0.0004 : 0.0009) * (1 - o * 0.8), 2, dt);
  world.sky.position.copy(cam.position); world.line.position.x = cam.position.x;
  const u = post.u; u.blur.value = calm ? 0 : Math.max(0, (G.v - 15) * 0.012) + (st === 'dive' ? G.dive * 0.12 : 0) + (st === 'rewind' ? 0.2 : 0); u.flash.value.w = damp(u.flash.value.w, 0, 4.5, real); if (u.ring.value.z > 0) { u.ring.value.z += real * 1.7; if (u.ring.value.z > 2.2) u.ring.value.z = 0; }
}
// a test player: picks the asked quality at each call and runs safely; also drives #demo
function bot(dt) {
  if (G.state === 'decide' && G.t > (G.botWait ?? 5)) { const c = G.call, want = c.n ? G.bot[c.n - 1] : G.botDetour || 'strong', i = c.opts.findIndex((o) => (want === 'none' ? !o : o && o[1] === want)); wawi.lane = i; if (G.t > (G.botWait ?? 5) + 0.7) dive(); }
  if (G.state === 'read' && G.t > (G.botRead ?? 4)) go();
  if (G.auto || !['seg', 'tut', 'run'].includes(G.state)) return;
  const see = items.filter((i) => !i.dead && !i.glass && !i.pull && !i.kind.startsWith('sign') && i.z < 0.5 && i.z > -Math.max(7, G.v * 0.62)); if (!see.length) return; const z = Math.max(...see.map((i) => i.z)), row = see.filter((i) => Math.abs(i.z - z) < 1.5);
  const cost = [0, 1, 2].map((l) => { let c = l === wawi.lane ? -0.1 : 0; for (const i of row) { const hit = i.kind === 'wall' ? i.open !== l : i.lane === l; if (!hit || i.kind.startsWith('sign')) continue; c += { block: 9, wall: 9, low: 1, high: 1, ansNo: 8, fileConf: 8, ansNo: 8, ansWait: i.wrong ? 8 : -2 }[i.kind] ?? -2; } return c; });
  const b = cost.indexOf(Math.min(...cost)); if (b !== wawi.lane) steer(Math.sign(b - wawi.lane)); const h = row.find((i) => i.lane === wawi.lane); if ((h?.kind === 'low' || h?.y > 2) && h.z > -G.v * 0.3 && wawi.y === 0) G.act('jump'); if (h?.kind === 'high' && h.z > -G.v * 0.28 && wawi.roll === 0) G.act('roll'); if (G.state === 'tut') G.did = STEPS[G.tut][1][0];
}
G.step = step; G.draw = () => post.render(scene, cam); G.go = { decide, choose, finish, start, begin, outro, replay, setState }; G.x = () => ({ world, wawi, items, cards, post, cam, scene, R, U, snd });

let last = 0, acc = 0, frames = 0;
function loop(t) {
  requestAnimationFrame(loop); if (G.manual) return; const dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t; if (document.hidden) return; step(dt); post.render(scene, cam);
  // keep it smooth: lower the resolution when frames are slow, and stay there
  if (G.state !== 'intro' || frames > 90) { acc += dt; } frames++; if (frames % 60 === 0) { const a = acc / 60; acc = 0; if (a > 0.0235 && dpr > 0.8) { if (++slow >= 2) { slow = 0; dpr = Math.max(0.8, dpr * 0.82); if (dpr < 1.2) G.msaa = 2; if (dpr < 0.95) { G.msaa = 0; world.sun.castShadow = false; } apply(); fitCards(); } } else slow = 0; }
}
boot().catch((e) => { console.error(e); $('#load span').textContent = 'The game could not start. Please reload the page.'; });
