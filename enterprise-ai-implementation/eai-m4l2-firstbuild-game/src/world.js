// A bridge in the sky that leads to a launch pad. It starts at dawn over a city, climbs over the clouds, and ends among the stars.
// The rocket on the pad is always in view: every gate adds one part to it.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { U, Kit, kitMat, tower, facadeMat, C, rnd, pick, reseed } from '../engine/src/gfx.js';
import { face } from './items.js';
const P = Math.PI, LEN = 96;
export const LOOKS = [
  { top: '#2f7fb0', mid: '#86c6d6', hor: '#ffd3ae', fogC: '#c9dad8', sunC: '#ffb870', sunD: [0.5, 0.16, -0.85], dir: [0.55, 0.75, 0.3], sunI: 2.9, sunL: '#ffe0b4', amb: '#bfe0ee', gnd: '#b79a80', hemi: 1.35, env: 0.6, fog: [70, 270], expo: 0.86, cloud: 0.6, stars: 0, lit: 0.3 },
  { top: '#1766b0', mid: '#5fb6e6', hor: '#dff3f7', fogC: '#cfe8f1', sunC: '#fff0c8', sunD: [-0.5, 0.45, -0.7], dir: [-0.5, 0.9, 0.35], sunI: 3.1, sunL: '#fff3da', amb: '#cfe8f7', gnd: '#a9c0c8', hemi: 1.4, env: 0.62, fog: [80, 300], expo: 0.86, cloud: 0.5, stars: 0, lit: 0.1 },
  { top: '#34407e', mid: '#b8788f', hor: '#ffbf8c', fogC: '#d3a097', sunC: '#ff9a50', sunD: [-0.32, 0.1, -0.94], dir: [-0.6, 0.6, 0.4], sunI: 2.8, sunL: '#ffc896', amb: '#d9b4cc', gnd: '#8a6a74', hemi: 1.2, env: 0.55, fog: [70, 280], expo: 0.86, cloud: 0.75, stars: 0.15, lit: 0.6 },
  { top: '#061325', mid: '#123252', hor: '#256f80', fogC: '#163f56', sunC: '#9fe8ff', sunD: [0.6, 0.35, -0.7], dir: [0.45, 0.8, 0.45], sunI: 2.5, sunL: '#cfe8ff', amb: '#6fa4cc', gnd: '#24506a', hemi: 1.25, env: 0.6, fog: [80, 330], expo: 1.08, cloud: 0.15, stars: 1.3, lit: 0.8 },
];
const cloudTint = ['#fff1e4', '#ffffff', '#f7ddd2', '#5f8fae'];

export class World {
  constructor(S, W) {
    this.S = S; const scene = (this.scene = S.scene); this.mat = kitMat({ envMapIntensity: 0.8 }); this.fac = facadeMat(); this.D = 0; this.z = -1; const mesh = (g, m = this.mat, sh = true) => { const x = new THREE.Mesh(g, m); x.castShadow = x.receiveShadow = sh; x.frustumCulled = false; return x; }; this.mesh = mesh;
    // the bridge: one 8 m piece, drawn many times
    const k = new Kit(); k.box(8.7, 0.5, 7.86, { p: [0, -0.16, 0], c: '#d9ddd8', gloss: 0.35, bev: 0.08, ao: 0 }); for (const s of [-1, 1]) { k.box(0.42, 0.62, 7.9, { p: [s * 4.5, 0.04, 0], c: '#f7f4ec', gloss: 0.6, bev: 0.1 }); k.box(0.1, 0.06, 7.9, { p: [s * 4.5, 0.37, 0], c: C.aqua, glow: 1.8, plain: true }); k.box(0.07, 0.02, 3.4, { p: [s * 1.25, 0.1, 0], c: '#46b8ae', glow: 0.7, plain: true }); k.box(0.3, 1.3, 7.9, { p: [s * 3.4, -1, 0], c: C.navyMid, gloss: 0.5 }); k.box(0.16, 2.4, 0.16, { p: [s * 3.4, -2, 0], r: [0.9, 0, 0], c: C.navy }); } k.box(6.6, 0.24, 0.3, { p: [0, -1.5, 3], c: C.navy });
    this.deck = new THREE.InstancedMesh(k.build(), this.mat, 34); this.deck.receiveShadow = true; this.deck.frustumCulled = false; const m = new THREE.Matrix4(); for (let i = 0; i < 34; i++) this.deck.setMatrixAt(i, m.makeTranslation(0, -0.0, 12 - i * 8)); scene.add(this.deck);
    // light frames over the bridge
    const a = new Kit(); for (const s of [-1, 1]) { a.box(0.3, 7.4, 0.3, { p: [s * 5.3, 3.2, 0], c: '#f7f4ec', gloss: 0.7 }); a.box(0.08, 6.8, 0.1, { p: [s * 5.12, 3.4, 0.14], c: C.aqua, glow: 2 }); a.box(1.1, 0.3, 0.5, { p: [s * 4.9, 0, 0], c: C.navy }); } a.box(11, 0.34, 0.34, { p: [0, 7.0, 0], c: '#f7f4ec', gloss: 0.7 }); a.box(10.2, 0.08, 0.1, { p: [0, 6.82, 0.14], c: C.aqua, glow: 2 });
    this.fr = new THREE.InstancedMesh(a.build(), this.mat, 5); this.fr.frustumCulled = false; for (let i = 0; i < 5; i++) this.fr.setMatrixAt(i, m.makeTranslation(0, 0, -i * 48)); scene.add(this.fr);
    // two stretches of scenery per zone, repeated
    this.zones = [0, 1, 2, 3].map((z) => { const g = new THREE.Group(); g.visible = false; const c = this.chunk(z); for (let i = 0; i < 3; i++) { const h = new THREE.Group(); h.position.z = -i * LEN; for (const [geo, mt] of c) if (geo) h.add(mesh(geo, mt, false)); g.add(h); } scene.add(g); return g; });
    this.rocket = new Rocket(this, W);
  }
  cloud(k, x, y, z, s, c) { for (let i = 0; i < 6; i++) { const r = s * rnd(0.55, 1); k.add(new THREE.SphereGeometry(1, 11, 7), { p: [x + (i - 2.5) * s * 0.75, y + rnd(0, s * 0.45), z + rnd(-s, s) * 0.5], s: [r * 1.25, r * 0.78, r], c, gloss: 0, ao: 0.12 }); } }
  chunk(z) {
    reseed(31 + z * 7); const k = new Kit(), f = [], side = (a, b) => (rnd() < 0.5 ? -1 : 1) * rnd(a, b), at = () => -rnd(LEN), tint = cloudTint[z];
    for (let i = 0; i < [16, 34, 26, 9][z]; i++) this.cloud(k, side(11, 90), rnd(-20, -9), at(), rnd(3, 7.5), tint); for (let i = 0; i < [2, 4, 4, 0][z]; i++) this.cloud(k, side(30, 80), rnd(14, 34), at(), rnd(3, 6), tint);
    if (z === 0) { // the city below, floating gardens beside the bridge
      for (let i = 0; i < 40; i++) f.push(tower(rnd(7, 14), rnd(7, 13), rnd(22, 54), { x: side(16, 120), z: at(), y: -62, c: pick([C.navyMid, C.deep, '#cfd8dc', '#8fb7b5', '#e6ecee']), r: pick([0.5, 1.5, 4]) }));
      for (let i = 0; i < 4; i++) { const s = i % 2 ? 1 : -1, x = s * rnd(11, 17), zz = -12 - i * 24, y = rnd(-3, 0.5); k.cyl(4.2, 1.2, 3.4, { p: [x, y - 1.7, zz], c: '#8a6a55', ao: 0.5 }, 18); k.cyl(4.4, 4.3, 0.6, { p: [x, y, zz], c: '#4fa58d', gloss: 0.1 }, 28); for (let j = 0; j < 4; j++) { const a = j * 1.7 + i, r = rnd(1.2, 3), h = rnd(1.4, 2.4); k.cyl(0.14, 0.2, h, { p: [x + Math.cos(a) * r, y + h / 2, zz + Math.sin(a) * r], c: '#7a5640' }, 8); k.ball(rnd(0.9, 1.4), { p: [x + Math.cos(a) * r, y + h + 0.7, zz + Math.sin(a) * r], c: pick(['#2f7f68', '#4a9f7f', '#8fcfc8', '#5ab3aa']), gloss: 0.1 }, 2); } }
    }
    if (z === 1) { // balloons and windmills over the clouds
      for (let i = 0; i < 5; i++) { const x = side(12, 34), y = rnd(3, 16), zz = -8 - i * 19, s = rnd(2, 3.6), c = [C.red, C.pale, C.teal, '#ffffff', C.navyMid][i]; k.add(new THREE.SphereGeometry(s, 20, 14), { p: [x, y, zz], s: [1, 1.14, 1], c, gloss: 0.5 }); k.torus(s * 1.005, 0.14, { p: [x, y, zz], r: [P / 2, 0, 0], c: '#ffffff', gloss: 0.5 }); k.cyl(s * 0.42, s * 0.16, s * 0.6, { p: [x, y - s * 1.28, zz], c }, 16); k.box(s * 0.42, s * 0.34, s * 0.42, { p: [x, y - s * 2, zz], c: '#8a5a3c' }); }
      for (let i = 0; i < 4; i++) { const s = i % 2 ? 1 : -1, x = s * rnd(14, 24), zz = -20 - i * 23; k.cyl(0.24, 0.5, 26, { p: [x, -4, zz], c: '#ffffff', gloss: 0.6 }, 14); k.soft(0.7, { p: [x, 9, zz + 0.3], c: C.red, gloss: 0.7 }); for (let j = 0; j < 3; j++) { const a = j * P * 2 / 3 + i; k.box(0.5, 6.4, 0.12, { p: [x - Math.sin(a) * 3.3, 9 + Math.cos(a) * 3.3, zz + 0.5], r: [0, 0, a], c: '#ffffff', gloss: 0.6 }); } }
    }
    if (z === 2) { // airships and lantern towers at sunset
      for (let i = 0; i < 3; i++) { const x = side(15, 36), y = rnd(5, 15), zz = -14 - i * 32, c = [C.teal, '#f7f4ec', C.red][i]; k.add(new THREE.SphereGeometry(2.6, 24, 14), { p: [x, y, zz], s: [1, 1, 2.7], c, gloss: 0.55 }); k.torus(2.62, 0.1, { p: [x, y, zz], c: '#ffffff', glow: 0.8 }); k.box(1.2, 0.9, 3.4, { p: [x, y - 2.8, zz], c: C.navy, gloss: 0.6 }); k.box(1.24, 0.3, 3, { p: [x, y - 2.7, zz], c: '#ffcf80', glow: 1.8 }); for (const s of [-1, 1]) k.box(0.2, 2.6, 2.2, { p: [x, y + s * 2, zz + 6], c }); }
      for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1, x = s * rnd(9.5, 13), zz = -8 - i * 16; k.cyl(0.18, 0.3, 14, { p: [x, -4.4, zz], c: C.navyMid }, 10); k.cyl(0.8, 0.6, 1.5, { p: [x, 3.2, zz], c: '#ffc070', glow: 1.9 }, 14); k.cyl(0.2, 1.05, 0.5, { p: [x, 4.2, zz], c: C.navy }, 14); }
    }
    if (z === 3) { // stations, solar wings, moons
      for (let i = 0; i < 4; i++) { const s = i % 2 ? 1 : -1, x = s * rnd(13, 21), y = rnd(-1, 9), zz = -12 - i * 24; k.cyl(1.2, 1.2, 4.6, { p: [x, y, zz], r: [0, 0, P / 2], c: '#f7f4ec', gloss: 0.7 }, 20); k.torus(1.24, 0.09, { p: [x, y, zz], r: [0, P / 2, 0], c: C.aqua, glow: 1.4 }); for (const q of [-1, 1]) { for (let j = 0; j < 3; j++) k.box(2.7, 0.08, 1.9, { p: [x, y + q * (2.4 + j * 2.1), zz], r: [P / 2, 0, 0], c: '#235f96', gloss: 0.9 }); k.box(0.12, 7.4, 0.12, { p: [x, y + q * 4.6, zz], c: C.trim }); } }
      for (let i = 0; i < 3; i++) { const r = rnd(4, 8), x = side(38, 60), y = rnd(8, 30), zz = -15 - i * 32, c = [C.teal, C.navyMid, C.red][i]; k.add(new THREE.SphereGeometry(r, 26, 18), { p: [x, y, zz], c, gloss: 0.15, ao: 0.5 }); k.torus(r * 1.7, 0.3, { p: [x, y, zz], r: [1.2, 0.3, 0], s: [1, 1, 0.3], c: '#f7e3bd', glow: 0.3 }, P * 2, 60); }
      for (let i = 0; i < 24; i++) k.ball(rnd(0.3, 1.5), { p: [side(9, 40), rnd(-16, 20), at()], r: [rnd(3), rnd(3), 0], s: [1, rnd(0.6, 1), rnd(0.7, 1.3)], c: pick(['#5d7484', '#7d8f99', '#48606f']), gloss: 0.1 }, 1);
    }
    return [[k.build(), this.mat], [f.length ? mergeGeometries(f) : null, this.fac]];
  }
  show(z) { if (z === this.z) return; this.z = z; this.zones.forEach((g, i) => (g.visible = i === z)); this.l = LOOKS[z]; this.S.look('z' + z, this.l); }
  update(D) { this.zones[this.z].position.z = D % LEN + 24; this.deck.position.z = D % 8; this.fr.position.z = D % 48; }
}

// Eight parts, bottom to top. A strong move locks in, a half move leaves a gap, a weak one hangs loose and burns.
class Rocket {
  constructor(w, W) {
    this.g = new THREE.Group(); this.body = new THREE.Group(); this.g.add(this.body); w.scene.add(this.g); this.parts = []; const R = 3.3; let y = 0; const T = Object.values(W.gates).map((g) => g.topic);
    const white = '#f7f4ec', H = [4.4, 3.4, 4.2, 3.0, 3.6, 3.4, 2.4, 6.2], mk = [
      (k, h) => { k.cyl(R, R * 1.08, h - 1.4, { p: [0, 0.7, 0], c: C.navy, gloss: 0.7 }, 40); for (let i = 0; i < 5; i++) { const a = i * P * 2 / 5; k.cyl(0.55, 1.05, 1.6, { p: [Math.cos(a) * 1.9, -h / 2 + 0.6, Math.sin(a) * 1.9], c: '#8da0a8', gloss: 0.85 }, 20); } for (let i = 0; i < 4; i++) { const a = i * P / 2 + P / 4; k.box(3, 4.6, 0.36, { p: [Math.cos(a) * 4.3, -0.4, Math.sin(a) * 4.3], r: [0, -a, 0], c: C.red, gloss: 0.6, bev: 0.14 }); } },
      (k, h) => { k.cyl(R, R, h, { c: white, gloss: 0.7 }, 40); for (let i = 0; i < 12; i++) { const a = i * P / 6; k.box(0.14, h * 0.9, 0.14, { p: [Math.cos(a) * R, 0, Math.sin(a) * R], c: C.teal, glow: 0.4 }); } },
      (k, h) => { k.cyl(R, R, h, { c: C.teal, gloss: 0.7 }, 40); for (const s of [-1, 0, 1]) k.torus(R + 0.02, 0.1, { p: [0, s * h * 0.28, 0], r: [P / 2, 0, 0], c: white, gloss: 0.6 }); },
      (k, h) => { k.cyl(R, R, h, { c: white, gloss: 0.7 }, 40); for (let i = 0; i < 8; i++) { const a = i * P / 4; k.cyl(0.62, 0.62, 0.3, { p: [Math.sin(a) * R, 0, Math.cos(a) * R], r: [P / 2, 0, -a], c: C.navy, gloss: 0.9 }, 20); k.cyl(0.46, 0.46, 0.34, { p: [Math.sin(a) * (R + 0.02), 0, Math.cos(a) * (R + 0.02)], r: [P / 2, 0, -a], c: '#ffcf80', glow: 1.5 }, 20); } },
      (k, h) => { for (let i = 0; i < 3; i++) k.cyl(R + 0.1, R + 0.1, h / 3 - 0.12, { p: [0, (i - 1) * h / 3, 0], c: [C.navyMid, white, C.navyMid][i], gloss: 0.7 }, 40); k.cyl(R - 0.2, R - 0.2, h, { c: C.aqua, glow: 0.8 }, 30); },
      (k, h) => { k.cyl(R, R, h, { c: C.teal, gloss: 0.7 }, 40); k.torus(R, 0.16, { p: [0, h * 0.3, 0], r: [P / 2, 0, 0], c: C.navy }); k.torus(R, 0.16, { p: [0, -h * 0.3, 0], r: [P / 2, 0, 0], c: C.navy }); },
      (k, h) => { k.cyl(R * 0.94, R, h, { c: C.navy, gloss: 0.7 }, 40); for (let i = 0; i < 10; i++) { const a = i * P / 5; k.soft(0.3, { p: [Math.cos(a) * R, 0, Math.sin(a) * R], c: C.aqua, glow: 2.2 }); } },
      (k, h) => { const pts = []; for (let i = 0; i <= 14; i++) { const t = i / 14; pts.push(new THREE.Vector2(Math.max(0.02, R * 0.94 * Math.sqrt(1 - t * t * 0.999)), -h / 2 + t * h)); } k.add(new THREE.LatheGeometry(pts, 40), { c: C.red, gloss: 0.75, ao: 0.1 }); k.cyl(0.1, 0.14, 1.6, { p: [0, h / 2 + 0.6, 0], c: white }, 10); k.soft(0.3, { p: [0, h / 2 + 1.5, 0], c: C.red, glow: 3 }); }];
    // the plan of the rocket: a glowing outline that fills up
    const gm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: U.uTime, k: { value: 1 } }, vertexShader: 'varying vec3 n, e; varying vec3 p; void main(){ p = position; n = normalMatrix * normal; vec4 m = modelViewMatrix * vec4(position, 1.0); e = -m.xyz; gl_Position = projectionMatrix * m; }', fragmentShader: 'varying vec3 n, e, p; uniform float t, k; void main(){ float f = pow(1.0 - abs(dot(normalize(n), normalize(e))), 1.6); float s = smoothstep(0.93, 1.0, sin(p.y * 7.0 - t * 5.0)); gl_FragColor = vec4(vec3(0.35, 0.95, 0.9) * (f + s * 0.25), (f * 0.75 + s * 0.2) * k); }' }); this.gm = gm;
    H.forEach((h, i) => { const k = new Kit(); mk[i](k, h); const m = w.mesh(k.build()), g = new THREE.Group(), gh = new THREE.Mesh(i === 7 ? new THREE.ConeGeometry(R * 0.94, h, 32, 1, true) : new THREE.CylinderGeometry(R, R, h - 0.15, 32, 1, true), gm); g.position.y = y + h / 2; gh.position.y = y + h / 2; gh.frustumCulled = false; y += h; g.add(m); g.visible = false; const t = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 1.3), face(T[i], i === 1 || i === 3 || i === 5 ? C.ink : '#fff', 640, 160, 0.62)); if (i < 7) { t.position.z = R + 0.32; t.scale.setScalar(0.92); } else { t.position.set(0, -h * 0.28, R + 0.1); t.scale.setScalar(0.8); } t.frustumCulled = false; g.add(t); this.body.add(g, gh); this.parts.push({ g, gh, h, y0: g.position.y, q: null, a: 0, m }); }); this.H = y;
    // pad and tower
    const k = new Kit(); k.cyl(13, 12, 1.6, { p: [0, -1.1, 0], c: white, gloss: 0.4, ao: 0 }, 56); k.cyl(11.6, 4, 8, { p: [0, -5.8, 0], c: C.navyMid, ao: 0.5 }, 40); k.torus(12.4, 0.16, { p: [0, -0.28, 0], r: [P / 2, 0, 0], c: C.aqua, glow: 1.4 }, P * 2, 80); k.torus(4.6, 0.4, { p: [0, -0.2, 0], r: [P / 2, 0, 0], c: C.navy }, P * 2, 48); for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.box(0.34, 35, 0.34, { p: [-8 + x * 1.3, 17, z * 1.3], c: C.red, gloss: 0.5 }); for (let i = 0; i < 12; i++) { k.box(2.9, 0.22, 2.9, { p: [-8, 1.5 + i * 2.9, 0], c: white }); k.box(0.16, 3.9, 0.16, { p: [-8, 3 + i * 2.9, 1.3], r: [0, 0, i % 2 ? 0.75 : -0.75], c: C.red }); } for (const h of [9, 19, 28]) k.box(4, 0.4, 0.9, { p: [-5.2, h, 0], c: C.trim, gloss: 0.5 }); k.soft(0.6, { p: [-8, 35.4, 0], c: C.red, glow: 3 });
    this.pad = w.mesh(k.build()); this.g.add(this.pad);
    const fl = (this.flame = new THREE.Mesh(new THREE.ConeGeometry(2.6, 15, 28, 8, true).rotateX(P).translate(0, -7.6, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { t: U.uTime, k: { value: 1 } }, vertexShader: 'varying float h; uniform float t, k; void main(){ vec3 p = position; h = -p.y / 15.0; p.xz *= 1.0 + 0.12 * sin(t * 50.0 + p.y * 2.0); p.y *= k; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }', fragmentShader: 'varying float h; uniform float k; void main(){ vec3 c = mix(vec3(2.6, 2.3, 1.7), vec3(2.4, 0.8, 0.15), smoothstep(0.0, 0.5, h)); gl_FragColor = vec4(c, (1.0 - h) * min(1.0, k)); }' }))); fl.visible = false; fl.frustumCulled = false; this.body.add(fl); this.t = 0;
  }
  set(i, q, now) { const p = this.parts[i]; p.q = q; p.a = now ? 1 : 0; p.gone = 0; p.g.visible = true; p.gh.visible = false; }
  clear(i) { const p = this.parts[i]; p.q = null; p.g.visible = false; p.gh.visible = true; }
  reset() { this.parts.forEach((_, i) => this.clear(i)); this.body.position.y = 0; this.body.rotation.z = 0; this.flame.visible = false; }
  update(dt) {
    this.t += dt; this.parts.forEach((p, i) => {
      if (!p.q || p.gone) return; const was = p.a; p.a = Math.min(1, p.a + dt / 1.1); const e = 1 - Math.pow(1 - p.a, 3), g = p.g, w = p.q === 'weak', h = p.q === 'mixed', sw = Math.sin(this.t * 2.1 + i * 2);
      g.position.set((1 - e) * 26 + (w ? 0.75 + sw * 0.16 : h ? -0.3 : 0), p.y0 + (1 - e) * 9, 0); g.rotation.set(0, (1 - e) * 5 + (h ? 0.12 : 0), w ? 0.12 + sw * 0.05 : h ? -0.03 : 0); g.scale.setScalar(w ? 0.92 : h ? 0.96 : 1); if (was < 1 && p.a >= 1) this.docked = i + 1;
    });
  }
}
