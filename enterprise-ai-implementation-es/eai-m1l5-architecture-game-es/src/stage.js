// A roof high over the city at blue hour. The board is the only bright thing on it.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Kit, kitMat, tower, facadeMat, canvasTex, C, U, col, rnd, pick, reseed } from '../engine/src/gfx.js';
const P = Math.PI;
export const LOOK = { top: '#123a63', mid: '#4f8fa8', hor: '#ff9f78', fogC: '#8d8c98', sunC: '#ffb060', sunD: [-0.55, 0.13, -0.8], dir: [-0.7, 0.75, 0.35], sunI: 2.5, sunL: '#ffd2a4', amb: '#9cc4e2', gnd: '#4c5a66', hemi: 1.25, env: 0.6, fog: [70, 330], expo: 0.98, cloud: 0.7, stars: 0.5, lit: 0.62 };
export const SOCK = { 1: [-7.6, 3.2], 2: [-2.8, 3.2], 3: [-5.2, -3.2], 4: [-0.4, -3.2], 5: [4.4, -3.2], 6: [6.8, 3.2], 7: [2.0, 3.2] }, BC = -0.4, BH = 0.3, RUN = [-0.4, 7.6], ASK = [-0.4, -7.4];
export const text = (t, o = {}) => canvasTex(o.w || 1024, o.h || 220, (c, w, h) => {
  if (o.bg) { c.fillStyle = o.bg; c.beginPath(); c.roundRect(0, 0, w, h, o.r ?? h * 0.18); c.fill(); } if (o.bar) { c.fillStyle = o.bar; c.fillRect(0, h - 14, w, 14); } c.fillStyle = o.c || '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
  const wd = t.split(' '); let f = h * (o.max || 0.6), L; for (; f > 14; f -= 3) { c.font = `${o.wt || 800} ${f}px Inter`; L = []; let l = ''; for (const x of wd) { const n = l ? l + ' ' + x : x; if (c.measureText(n).width > w * 0.92 && l) { L.push(l); l = x; } else l = n; } L.push(l); if (L.length * f * 1.1 <= h * 0.92 && L.every((q) => c.measureText(q).width <= w * 0.94)) break; }
  L.forEach((l, i) => c.fillText(l, w / 2, h / 2 + (i - (L.length - 1) / 2) * f * 1.1 + f * 0.04));
});
export const plate = (t, w, h, o = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: text(t, { w: Math.round(w / h * 200), h: 200, ...o }), transparent: true, toneMapped: false, side: o.side || THREE.FrontSide })); m.material.color.setScalar(o.lum || 0.88); return m; };

export class Stage {
  constructor(scene, W) {
    this.mat = kitMat({ envMapIntensity: 0.8 }); const add = (g, m = this.mat) => { const x = new THREE.Mesh(g, m); x.castShadow = x.receiveShadow = true; x.frustumCulled = false; scene.add(x); return x; };
    // the city, far down
    reseed(8); const f = [], cs = [C.navyMid, C.deep, '#33566c', '#5b7480', '#8a6f63', '#2b4a5e']; for (let i = 0; i < 150; i++) { const a = rnd(6.283), r = 34 + Math.pow(rnd(), 0.8) * 190, w = rnd(9, 19), h = rnd(30, 70) + (r > 80 ? rnd(0, 30) : 0), z = Math.sin(a) * r; if (z > 26 && r < 90) continue; f.push(tower(w, rnd(9, 18), h, { x: Math.cos(a) * r, z, y: -78, c: pick(cs), r: pick([0.5, 1.5, 4]) })); }
    const city = new THREE.Mesh(mergeGeometries(f), facadeMat()); city.frustumCulled = false; scene.add(city);
    const haze = new THREE.Mesh(new THREE.CircleGeometry(400, 40).rotateX(-P / 2), new THREE.MeshBasicMaterial({ color: '#8d8c98' })); haze.position.y = -62; scene.add(haze);
    // the roof
    const k = new Kit(); k.cyl(17.5, 17.1, 1.6, { p: [BC, -0.8, 0], c: '#a9a59f', gloss: 0.3, ao: 0.1 }, 72); k.cyl(17.1, 14, 7, { p: [BC, -5, 0], c: '#33566c', ao: 0.5 }, 48); for (const [r, c, g] of [[17.2, W ? '#f5f1e8' : 0, 0], [16.7, C.aqua, 1.2]]) k.torus(r, g ? 0.05 : 0.28, { p: [BC, g ? 0.06 : 0.3, 0], r: [P / 2, 0, 0], c, glow: g, gloss: 0.5 }, P * 2, 100);
    for (let i = 0; i < 44; i++) { const a = i / 44 * P * 2; k.box(0.07, 0.9, 0.07, { p: [BC + Math.cos(a) * 17.2, 0.9, Math.sin(a) * 17.2], c: '#f5f1e8', plain: true }); } k.torus(17.2, 0.06, { p: [BC, 1.36, 0], r: [P / 2, 0, 0], c: C.trim, gloss: 0.7 }, P * 2, 100);
    for (let i = 0; i < 11; i++) { const a = P + 0.12 + i / 10 * (P - 0.24), x = BC + Math.cos(a) * 15.4, z = Math.sin(a) * 15.4; if (Math.abs(x - BC) < 4.6) continue; k.cyl(0.75, 0.55, 0.8, { p: [x, 0.4, z], c: '#f5f1e8', gloss: 0.5 }, 22); k.ball(0.85, { p: [x, 1.5, z], c: '#2f7f68', gloss: 0.2 }, 3); k.ball(0.55, { p: [x + 0.5, 2.0, z + 0.2], c: '#4a9f7f', gloss: 0.2 }, 2); k.ball(0.45, { p: [x - 0.5, 1.95, z], c: '#5ab3aa', gloss: 0.2 }, 2); }
    // light strings
    for (let s = 0; s < 4; s++) { const a0 = P + 0.15 + s * (P - 0.3) / 4, a1 = a0 + (P - 0.3) / 4; for (const a of [a0, a1]) k.cyl(0.06, 0.08, 6, { p: [BC + Math.cos(a) * 16.4, 3, Math.sin(a) * 16.4], c: C.navy, gloss: 0.6 }, 10); for (let i = 1; i < 14; i++) { const t = i / 14, y = 6 - Math.sin(t * P) * 1.1; k.soft(0.11, { p: [BC + (Math.cos(a0) * (1 - t) + Math.cos(a1) * t) * 16.4, y, (Math.sin(a0) * (1 - t) + Math.sin(a1) * t) * 16.4], c: '#ffcf80', glow: 3 }); } }
    // the board
    k.box(20.4, BH, 10.8, { p: [BC, BH / 2, 0.2], c: '#0f2c40', gloss: 0.5, bev: 0.1, ao: 0 }); for (const s of [-1, 1]) { k.box(20.3, 0.05, 0.08, { p: [BC, BH + 0.01, 0.2 + s * 5.3], c: C.aqua, glow: 1.8 }); k.box(0.08, 0.05, 10.6, { p: [BC + s * 10.12, BH + 0.01, 0.2], c: C.aqua, glow: 1.8 }); }
    // the stand for open questions, behind the board
    k.rrect(8.6, 3.5, 0.2, 0.25, { p: [ASK[0], 2.5, ASK[1] - 1.2], r: [-0.08, 0, 0], c: C.navy, gloss: 0.5 }); k.rrect(8.9, 3.8, 0.28, 0.14, { p: [ASK[0], 2.5, ASK[1] - 1.32], r: [-0.08, 0, 0], c: '#f5f1e8', gloss: 0.5 }); for (const s of [-1, 1]) k.box(0.24, 2.4, 0.24, { p: [ASK[0] + s * 3.4, 0.9, ASK[1] - 1.35], c: '#f5f1e8' });
    add(k.build()); const top = plate(W.ui.oq, 7.6, 0.72, { w: 1500, h: 142 }); top.position.set(ASK[0], 3.78, ASK[1] - 1.12); top.rotation.x = -0.08; scene.add(top);
    const g = new THREE.Mesh(new THREE.PlaneGeometry(20, 10.4).rotateX(-P / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: U.uTime, p: U.uPower }, vertexShader: 'varying vec3 w; void main(){ w = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec3 w; uniform float t, p; void main(){ vec2 g = abs(fract(w.xz) - 0.5); vec2 f = fwidth(w.xz); float l = max(smoothstep(0.5 - f.x * 1.3, 0.5, g.x), smoothstep(0.5 - f.y * 1.3, 0.5, g.y)); float s = smoothstep(0.97, 1.0, sin(length(w.xz) * 0.55 - t * 1.1)); gl_FragColor = vec4(vec3(0.2, 0.78, 0.75) * (0.7 + s * 2.0) * p, l * 0.2 + s * 0.05); }' })); g.position.set(BC, BH + 0.012, 0.2); scene.add(g);
    // run pad
    const r = new Kit(); r.cyl(1.35, 1.5, 0.22, { p: [0, 0.11, 0], c: '#f5f1e8', gloss: 0.6 }, 48); r.torus(1.2, 0.07, { p: [0, 0.22, 0], r: [P / 2, 0, 0], c: '#ffffff', glow: 1.2 }); r.cyl(1.08, 1.08, 0.2, { p: [0, 0.2, 0], c: C.red, glow: 0.35, gloss: 0.6 }, 48); this.pad = add(r.build()); this.pad.position.set(RUN[0], 0, RUN[1] + 0.8); const rt = plate(W.ui.run, 1.5, 0.62); rt.rotation.x = -P / 2; rt.position.y = 0.32; this.pad.add(rt);
  }
}
export function socketMesh(id) {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { map: { value: text(String(id), { w: 256, h: 256, c: '#ffffff', wt: 900 }) }, on: { value: 0 }, na: { value: 0 }, hot: { value: 0 }, t: U.uTime }, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying vec2 v; uniform sampler2D map; uniform float t, on, na, hot; void main(){ vec2 q = (v - 0.5) * vec2(3.2, 2.2), h = vec2(1.45, 0.95); vec2 d = abs(q) - h + 0.25; float s = length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - 0.25; float e = smoothstep(0.05, 0.02, abs(s)); float gl = exp(-abs(s) * 9.0) * 0.5; float in_ = 1.0 - smoothstep(-0.02, 0.0, s); float n = texture2D(map, vec2((q.x / 1.3) + 0.5, (q.y / 1.3) + 0.5)).a * step(abs(q.x), 0.65) * step(abs(q.y), 0.65); vec3 c = mix(vec3(0.25, 0.88, 0.82), vec3(0.6, 0.66, 0.7), na); c = mix(c, vec3(1.0, 0.72, 0.15), hot); float pu = 0.75 + 0.25 * sin(t * 2.4 + v.x * 3.0); float a = e * pu + gl * pu * 0.7 + in_ * (0.13 + hot * 0.12) + n * 0.42; float cr = na * in_ * smoothstep(0.07, 0.03, abs(q.y - q.x * 0.6)); gl_FragColor = vec4(c * (1.0 + e * 0.9 + hot), (a + cr * 0.6) * (1.0 - on)); }' });
  const x = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.2).rotateX(-P / 2), m); x.renderOrder = 1; return x;
}
