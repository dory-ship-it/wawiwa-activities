// The shell every web game shares: words, renderer, sky and light, sound, messages, pause, full screen, the main loop.
import * as THREE from 'three';
import { U, C, col, Post, makeSky, rnd } from './gfx.js';
import { Sound } from './audio.js';

export const $ = (q) => document.querySelector(q), $$ = (q) => [...document.querySelectorAll(q)], show = (q, on) => (typeof q === 'string' ? $(q) : q).classList.toggle('hide', !on);
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const touch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
export const fill = (t, o) => t.replace(/\{(\w+)\}/g, (_, k) => o[k]);
export const clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp;
export const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export const el = (tag, cls, text, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) put(e, text); if (parent) parent.append(e); return e; };

// Japanese lines break only where a reader expects it: after punctuation or a particle, never by the text engine.
let ja = false;
export function put(e, t) {
  if (!ja || t.length < 9) { e.textContent = t; return e; }
  e.textContent = '';
  const parts = t.match(/.+?(?:[、。：？！」）・]+(?![、。」）])|(?<=[一-龯ァ-ヶーぁ-ん」])(?:から|まで|より|ので|ため|では|には|とは|にも|ても|を|が|は|に|で|と|の|も|て)(?=[一-龯ァ-ヶ「A-Za-z0-9])|$)/gu) || [t];
  parts.forEach((p, i) => { if (i) e.append(document.createElement('wbr')); e.append(p); });
  return e;
}

const ICON = { mute: '<path d="M4 9v6h4l5 4V5L8 9z"/><path class="w" d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>', full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>' };

// o: { look, step(dt, real), start(), size(), playing: [states] }
export async function shell(G, o) {
  const S = { vw: 1, vh: 1, tall: false, low: false, dpr: 1 }, ui = $('#ui');
  const langs = (document.documentElement.dataset.langs || 'en').split(','), want = location.hash.match(/lang=(\w+)/)?.[1];
  S.lang = langs.includes(want) ? want : langs[0]; ja = S.lang === 'ja'; document.documentElement.lang = S.lang === 'es' ? 'es-MX' : S.lang;
  const W = (S.W = await (await fetch(`content/${S.lang}.json`)).json()), T = (S.T = W.ui);
  // the parts of the page every game has
  ui.insertAdjacentHTML('beforeend', `<div id="toast" class="hide" aria-live="polite"><h3></h3><p></p></div><div id="cap" class="hide" aria-live="polite"></div><div id="pop" class="hide"></div>
    <div id="pick" class="hide" aria-live="polite"></div><div id="card" class="hide" aria-live="polite"><h2></h2><strong></strong><p></p><button class="go"></button></div>
    <div id="intro" class="panel hide"><h1></h1><div></div><button class="go" id="go"></button><p id="keys"></p><div id="langs"></div></div><div id="outro" class="panel hide"></div>
    <div id="pause" class="hide"><span></span><button class="go" id="res"></button></div><div id="small" class="hide"><a class="go" target="_blank" rel="noopener"></a></div><div id="load"><span></span><b><i></i></b></div>`);
  for (const k of ['mute', 'full']) $('#hud').insertAdjacentHTML('beforeend', `<button class="ic" id="${k}"><svg viewBox="0 0 24 24">${ICON[k]}</svg></button>`);
  S.bar = (p) => { $('#load b i').style.width = p * 100 + '%'; }; S.bar(0.1);
  document.title = T.title; put($('#load span'), T.loading); put($('#intro h1'), T.title); for (const t of T.intro) el('p', '', t, $('#intro div'));
  put($('#go'), T.start); if (touch || !T.keys) $('#keys').remove(); else put($('#keys'), T.keys); $('#pause span').textContent = T.paused; $('#res').textContent = T.resume; $('#mute').ariaLabel = T.sound; $('#full').ariaLabel = T.full;
  if (langs.length > 1) for (const l of langs) { const b = el('button', l === S.lang ? 'on' : '', { en: 'English', es: 'Español', ja: '日本語' }[l], $('#langs')); b.onclick = () => { if (l !== S.lang) { location.hash = 'lang=' + l; location.reload(); } }; } else $('#langs').remove();
  for (const w of [700, 800, 900]) await document.fonts.load(`${w} 40px Inter`); if (ja) for (const w of [600, 900]) await document.fonts.load(`${w} 40px JP`, '公開');
  let R; try { R = S.R = new THREE.WebGLRenderer({ canvas: $('#c'), antialias: false, powerPreference: 'high-performance' }); } catch (e) { $('#load span').textContent = 'This game needs WebGL 2. Please open it in a current browser.'; throw e; }
  R.toneMapping = THREE.NoToneMapping; R.outputColorSpace = THREE.LinearSRGBColorSpace; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
  const scene = (S.scene = new THREE.Scene()), cam = (S.cam = new THREE.PerspectiveCamera(50, 1, 0.1, 900)), post = (S.post = new Post(R)), snd = (S.snd = new Sound()); U.uBend.value.set(0, 0);
  // sky, sun, reflections
  S.sky = makeSky(); scene.add(S.sky); S.sun = new THREE.DirectionalLight(0xffffff, 3); S.sun.castShadow = true; const sc = S.sun.shadow; sc.mapSize.set(2048, 2048); sc.bias = -0.0005; sc.normalBias = 0.05; sc.radius = 3; scene.add(S.sun, S.sun.target); S.hemi = new THREE.HemisphereLight(0xffffff, 0xffffff, 1); scene.add(S.hemi); scene.fog = new THREE.Fog(0xffffff, 60, 230);
  const envs = {}, pm = new THREE.PMREMGenerator(R), skyTo = (u, l) => { u.top.value.set(l.top); u.mid.value.set(l.mid); u.hor.value.set(l.hor); u.sunC.value.set(l.sunC); u.sunD.value.set(...l.sunD).normalize(); u.cloud.value = l.cloud; u.stars.value = l.stars; };
  S.env = (id, l, extra) => { if (envs[id]) return envs[id]; const s = new THREE.Scene(), k = makeSky(); skyTo(k.material.uniforms, l); k.material.uniforms.env.value = 1; k.scale.setScalar(0.1); s.add(k); const f = new THREE.Mesh(new THREE.CircleGeometry(49, 24), new THREE.MeshBasicMaterial({ color: col(l.gnd).multiplyScalar(0.5) })); f.rotation.x = -Math.PI / 2; f.position.y = -4; s.add(f); extra?.(s); return (envs[id] = pm.fromScene(s, 0.02).texture); };
  S.look = (id, l, extra) => { S.l = l; skyTo(S.sky.material.uniforms, l); scene.fog.color.set(l.fogC || l.hor); scene.fog.near = l.fog[0]; scene.fog.far = l.fog[1]; S.sun.color.set(l.sunL); S.sun.intensity = l.sunI; S.sun.position.set(...l.dir).normalize().multiplyScalar(50); S.hemi.color.set(l.amb); S.hemi.groundColor.set(l.gnd); S.hemi.intensity = l.hemi; scene.environment = S.env(id, l, extra); scene.environmentIntensity = l.env; U.uLit.value = l.lit ?? 0.3; post.u.expo.value = l.expo; };
  S.shadowBox = (x, y) => { Object.assign(sc.camera, { left: -x, right: x, top: y, bottom: -y, near: 1, far: 130 }); sc.camera.updateProjectionMatrix(); };

  // ---------- messages ----------
  const tm = {}; S.tm = tm;
  S.toast = (title, sub = '', cls = 'good', t = 4.4) => { show('#cap', false); tm.cap = 0; const e = $('#toast'); e.className = cls; put(e.children[0], title); put(e.children[1], sub); tm.toast = t; };
  S.cap = (t, s = 5) => { if (!t) { show('#cap', false); return; } put($('#cap'), t); show('#cap', !(tm.toast > 0)); tm.cap = s; };
  S.pop = (t, c = '#fff', s = 1.3) => { const e = $('#pop'); put(e, t); e.style.color = c; show('#pop', true); tm.pop = s; };
  // One card for every pause. All reading happens here: G.state is 'read' and the game waits for the student.
  S.pick = (t) => { if (t) put($('#pick'), t); show('#pick', !!t); };
  S.card = ({ title, verdict = '', text = '', btn, tone = '', then }) => { const e = $('#card'); e.className = 'hide ' + tone; [title, verdict, text, btn].forEach((t, i) => put(e.children[i], t)); S.next = then; ['#toast', '#cap', '#pop'].forEach((q) => show(q, false)); for (const k in tm) tm[k] = 0; show(e, true); G.state = 'read'; G.t = 0; };
  S.go = () => { if (G.state !== 'read' || G.t < 0.6) return; show('#card', false); snd.fx('lane'); S.next(); };
  $('#card button').onclick = () => { S.go(); $('#c').focus(); };
  $('#c').addEventListener('pointerdown', () => { S.tap = G.state === 'read'; }); $('#c').addEventListener('pointerup', () => { if (S.tap) S.go(); S.tap = false; });
  S.flash = (c, a) => { const k = col(c); post.u.flash.value.set(Math.pow(k.r, 0.45), Math.pow(k.g, 0.45), Math.pow(k.b, 0.45), calm ? a * 0.4 : a); };
  S.ring = (x = 0.5, y = 0.5, c) => { if (c) post.u.ringC.value.set(c); post.u.ring.value.set(x, y, 0.02); };
  G.shake = 0; S.shake = (a) => { G.shake = Math.max(G.shake, calm ? a * 0.2 : a); };
  S.at = (v) => { const p = v.clone().project(cam); return { x: (p.x + 1) / 2 * S.vw, y: (1 - p.y) / 2 * S.vh, on: p.z < 1 }; };
  S.clearMsg = () => { for (const k in tm) tm[k] = 0; ['#toast', '#cap', '#pop'].forEach((q) => show(q, false)); };

  // ---------- size, pause, buttons ----------
  const apply = () => { R.setPixelRatio(S.dpr); R.setSize(S.vw, S.vh, false); post.size(Math.round(S.vw * S.dpr), Math.round(S.vh * S.dpr), G.msaa ?? 4); cam.aspect = S.vw / S.vh; cam.updateProjectionMatrix(); };
  S.size = () => { S.vw = innerWidth; S.vh = innerHeight; S.tall = S.vw / S.vh < 0.75; S.low = S.vh < 480; S.dpr = G.dpr || Math.min(devicePixelRatio || 1, touch ? 1.6 : 2); show('#small', self !== top && S.vh < 260 && !document.fullscreenElement); apply(); o.size?.(); };
  S.pause = (on) => { if (on && ![...o.playing, 'read'].includes(G.state)) return; if (!on && G.state !== 'pause') return; if (on) { G.was = G.state; G.state = 'pause'; } else { G.state = G.was; $('#c').focus(); } show('#pause', on); snd.pause(on); };
  $('#res').onclick = () => S.pause(false); $('#go').onclick = () => o.start();
  $('#mute').onclick = () => { snd.mute(snd.on); $('#mute .w').style.opacity = snd.on ? 1 : 0.15; $('#c').focus(); };
  const fs = $('#full'), root = document.documentElement; if (!root.requestFullscreen) fs.style.display = 'none';
  fs.onclick = () => { (document.fullscreenElement ? document.exitFullscreen() : root.requestFullscreen()).catch(() => { fs.style.display = 'none'; }); $('#c').focus(); };
  const a = $('#small a'); a.textContent = T.full; a.href = location.href.replace(/#.*|$/, langs.length > 1 ? '#lang=' + S.lang : ''); a.onclick = (e) => { if (root.requestFullscreen) { e.preventDefault(); root.requestFullscreen().then(() => show('#small', false)).catch(() => { a.onclick = null; a.click(); }); } };
  document.addEventListener('visibilitychange', () => { if (document.hidden && !G.manual) S.pause(true); });
  addEventListener('keydown', (e) => { if (e.repeat || e.metaKey || e.ctrlKey) return; if (e.code === 'KeyP') S.pause(G.state !== 'pause'); if (G.state === 'pause' && e.code === 'Escape') S.pause(false); if (G.state === 'read' && ['Space', 'Enter', 'ArrowUp', 'ArrowRight'].includes(e.code) && document.activeElement?.tagName !== 'BUTTON') { e.preventDefault(); return S.go(); } if (G.state === 'intro' && (e.code === 'Space' || e.code === 'Enter') && document.activeElement?.tagName !== 'BUTTON') { e.preventDefault(); o.start(); } });
  addEventListener('resize', S.size);

  // ---------- loop ----------
  G.time = 1; G.t = 0;
  const step = (real) => {
    if (G.state === 'pause') return; G.time = damp(G.time, 1, 3.2, real); const dt = real * G.time; G.t += dt; U.uTime.value += dt; post.u.time.value = U.uTime.value % 10;
    o.step(dt, real); if (G.bot && G.state === 'read' && G.t > (G.botRead ?? 4)) S.go();
    for (const k of ['toast', 'cap', 'pop']) if (tm[k] > 0 && (tm[k] -= real) <= 0) { show('#' + k, false); if (k === 'toast' && tm.cap > 0) show('#cap', true); } else if (k === 'toast' && tm.toast > 0) show('#toast', true);
    G.shake = damp(G.shake, 0, 5, real); const sh = G.shake * 0.35, t = U.uTime.value * 40; cam.position.x += Math.sin(t) * sh; cam.position.y += Math.sin(t * 1.3) * sh; S.sky.position.copy(cam.position);
    const u = post.u; u.flash.value.w = damp(u.flash.value.w, 0, 4.5, real); if (u.ring.value.z > 0) { u.ring.value.z += real * 1.7; if (u.ring.value.z > 2.2) u.ring.value.z = 0; }
  };
  G.step = step; G.draw = () => post.render(scene, cam); G.S = S;
  let last = 0, acc = 0, frames = 0, slow = 0;
  const loop = (t) => {
    requestAnimationFrame(loop); if (G.manual) return; const dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t; if (document.hidden) return; step(dt); G.draw();
    if (G.state !== 'intro' || frames > 90) acc += dt; frames++; // slow frames: lower the resolution, and stay there
    if (frames % 60 === 0) { const m = acc / 60; acc = 0; if (m > 0.0235 && S.dpr > 0.8) { if (++slow >= 2) { slow = 0; S.dpr = Math.max(0.8, S.dpr * 0.82); if (S.dpr < 1.2) G.msaa = 2; if (S.dpr < 0.95) { G.msaa = 0; S.sun.castShadow = false; } apply(); o.size?.(); } } else slow = 0; }
  };
  S.ready = () => { S.size(); R.compile(scene, cam); S.bar(1); G.state = 'intro'; G.t = 0; show('#intro', true); setTimeout(() => show('#load', false), 150); if (location.hash.includes('demo')) { G.bot = true; o.start(); } if (!G.manual) requestAnimationFrame(loop); };
  S.fail = (e) => { console.error(e); $('#load span').textContent = 'The game could not start. Please reload the page.'; };
  return S;
}

// Walking: arrows or WASD, or a joystick that appears under the finger. `zone(x, y)` says where a drag may start; a short tap goes to `tap`.
export function walker(S, G, { zone = () => true, tap = () => {}, mouse = true } = {}) {
  const K = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd' }, on = {}, c = $('#c'), v = { x: 0, z: 0 }; let p = null;
  let joy = null; if (touch) { joy = el('div', 'rest hide', undefined, $('#ui')); joy.id = 'joy'; el('span', '', S.T.drag, joy); el('i', '', undefined, joy); }
  addEventListener('keydown', (e) => { if (e.target.tagName === 'INPUT') return; if (K[e.code] && !e.metaKey && !e.ctrlKey) { on[K[e.code]] = 1; e.preventDefault(); } }); addEventListener('keyup', (e) => { if (K[e.code]) on[K[e.code]] = 0; }); addEventListener('blur', () => { for (const k in on) on[k] = 0; });
  c.addEventListener('pointerdown', (e) => { c.focus({ preventScroll: true }); if (p || (e.pointerType === 'mouse' && !mouse) || !zone(e.clientX, e.clientY)) return; p = { x: e.clientX, y: e.clientY, id: e.pointerId, t: performance.now(), dx: 0, dy: 0, far: 0 }; try { c.setPointerCapture(e.pointerId); } catch {} });
  const R = () => (joy ? joy.offsetWidth / 2 : 70);
  c.addEventListener('pointermove', (e) => { if (!p || p.id !== e.pointerId) return; const r = R(); let dx = (e.clientX - p.x) / r, dy = (e.clientY - p.y) / r; const m = Math.hypot(dx, dy); if (m > 1) { dx /= m; dy /= m; } p.dx = dx; p.dy = dy; p.far = Math.max(p.far, m); if (joy && m > 0.12) { joy.className = 'used'; joy.style.cssText = `left:${p.x - r}px;top:${p.y - r}px;bottom:auto`; joy.lastChild.style.transform = `translate(${dx * 100}%,${dy * 100}%)`; } });
  const up = (e) => { if (!p || p.id !== e.pointerId) return; if (p.far < 0.14 && e.type === 'pointerup') tap(e.clientX, e.clientY); p = null; if (joy) { joy.classList.add('rest'); joy.style.cssText = ''; joy.lastChild.style.transform = ''; } };
  c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
  return { joy, held: () => !!p && p.far > 0.14, read() { v.x = (on.r || 0) - (on.l || 0); v.z = (on.d || 0) - (on.u || 0); const m = Math.hypot(v.x, v.z); if (m > 1) { v.x /= m; v.z /= m; } if (p && p.far > 0.12) { const k = Math.hypot(p.dx, p.dy), q = k < 0.12 ? 0 : (k - 0.12) / 0.88 / k; v.x = p.dx * q; v.z = p.dy * q; } return v; }, clear() { for (const k in on) on[k] = 0; p = null; } };
}
export { U, C, col, rnd, THREE };
