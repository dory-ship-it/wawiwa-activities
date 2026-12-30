// The five worlds of the path. Each is three street chunks of merged geometry; chunks leapfrog ahead of the runner.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { C, U, Kit, bend, kitMat, tower, facadeMat, makeSky, canvasTex, rnd, pick, reseed, col, slab } from './gfx.js';

export const L = 40, N = 7, ROAD = 4.3;
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const P = Math.PI;

// ground modes: 0 plaza, 1 polished hall, 2 site, 3 sea, 4 clouds
export const LOOK = {
  s1: { top: '#1a6f9e', mid: '#6cc4c4', hor: '#ffd79a', sunC: '#ffcf8c', sunD: [0.62, 0.42, -0.72], dir: [0.5, 0.85, 0.55], sunI: 3.4, sunL: '#ffdcae', amb: '#a9d3e0', gnd: '#b98a5c', hemi: 1.25, env: 0.65, fog: [70, 250], ground: 0, gA: '#d9cbb4', gB: '#b9b09f', lit: 0.3, expo: 0.96, cloud: 0.75, stars: 0, wet: 0, road: '#16394f', strip: '#3fe0d0' },
  s2: { top: '#04131f', mid: '#0b3546', hor: '#2f9e97', sunC: '#1d6f70', sunD: [-0.2, 0.5, -1], dir: [0.35, 1, 0.5], sunI: 1.5, sunL: '#bfeee6', amb: '#4aa6a8', gnd: '#123646', hemi: 1.0, env: 0.5, fog: [40, 210], ground: 1, gA: '#0b2a3a', gB: '#0f3c4a', lit: 0.5, expo: 1.05, cloud: 0.1, stars: 0.6, wet: 0.5, road: '#0a2536', strip: '#3fe0d0' },
  s3: { top: '#1d6a98', mid: '#f0a284', hor: '#ffbe78', sunC: '#ffa040', sunD: [-0.45, 0.22, -0.9], dir: [-0.6, 0.6, 0.45], sunI: 3.6, sunL: '#ffd9b0', amb: '#9ab4d8', gnd: '#a8663c', hemi: 0.85, env: 0.5, fog: [60, 230], ground: 2, gA: '#cfa67c', gB: '#b08562', lit: 0.5, expo: 0.86, cloud: 0.7, stars: 0, wet: 0, road: '#2a3f50', strip: '#e8f1f3' },
  s4: { top: '#040b14', mid: '#0c2434', hor: '#2c5a68', sunC: '#000000', sunD: [0.3, 0.6, -0.6], dir: [0.4, 0.9, 0.3], sunI: 0.9, sunL: '#a9d0ff', amb: '#5a86a4', gnd: '#0c1c28', hemi: 0.75, env: 0.55, fog: [30, 170], ground: 3, gA: '#0a2a38', gB: '#1b5560', lit: 0.4, expo: 1.15, cloud: 1.0, stars: 0, wet: 1, road: '#0c1f2c', strip: '#5ab3aa' },
  s5: { top: '#1d7fb8', mid: '#8fdcd8', hor: '#fff0c8', sunC: '#ffe6a8', sunD: [0.62, 0.36, -1], dir: [0.55, 0.7, 0.35], sunI: 3.2, sunL: '#ffe9c0', amb: '#bfe6ee', gnd: '#e8dcc0', hemi: 1.15, env: 0.65, fog: [80, 270], ground: 4, gA: '#fff6e4', gB: '#7cc6cf', lit: 0.2, expo: 0.7, cloud: 0.35, stars: 0, wet: 0, road: '#1f4d68', strip: '#3fe0d0' },
};

function tree(k, x, z, s = 1, c = C.deep) {
  k.cyl(0.1 * s, 0.16 * s, 1.5 * s, { p: [x, 0.75 * s, z], c: '#7a5a40' }, 8);
  k.ball(1.05 * s, { p: [x, 2.3 * s, z], c, gloss: 0.15, ao: 0.5 }, 3);
  k.ball(0.75 * s, { p: [x + 0.55 * s, 2.9 * s, z + 0.3 * s], c: '#3f9a8f', gloss: 0.15, ao: 0.45 }, 2);
  k.ball(0.6 * s, { p: [x - 0.6 * s, 2.75 * s, z - 0.2 * s], c: '#5AB3AA', gloss: 0.15, ao: 0.45 }, 2);
}
function lamp(k, x, z, c = '#ffd48a') {
  const s = Math.sign(x);
  k.cyl(0.06, 0.1, 5, { p: [x, 2.5, z], c: C.navy, gloss: 0.7 }, 8);
  k.box(1.5, 0.1, 0.16, { p: [x - s * 0.7, 5, z], c: C.navy, gloss: 0.7 });
  k.box(0.9, 0.07, 0.2, { p: [x - s * 1.0, 4.92, z], c, glow: 2.6 });
}

// ---- chunk builders: k = kit, f = facade list, scr = screens [{tex cell, matrix}] ----
const BUILD = {
  s1(k, f, scr, v) { // Promise Avenue: glossy towers and loud screens
    const cs = [C.navyMid, C.teal, '#eef2f3', '#8fcfc8', '#dfe7ea', '#e8604e', C.deep, '#eef2f3'];
    for (const s of [-1, 1]) {
      let z = -L / 2;
      while (z < L / 2 - 3) {
        const d = rnd(9, 13), w = rnd(9, 12), h = rnd(13, 34), x = s * (9.5 + w / 2), c = pick(cs), st = Math.floor(rnd(4));
        const zc = z + d / 2;
        f.push(tower(w, d - 0.8, h, { x, z: zc, c, style: st, r: pick([0.4, 1.4, 3.2]) }));
        if (h > 20) f.push(tower(w * 0.62, d * 0.62, rnd(5, 14), { x: x + s, z: zc, y: h, c, style: st, r: 1.4 }));
        k.box(w * 0.96, 0.5, d * 0.88, { p: [x, h + 0.2, zc], c: '#e8eef0' });
        k.box(1.6, 0.18, d - 2.2, { p: [s * 9.0, 3.5, zc], c: pick([C.red, C.navyMid, C.teal, C.mist]), bev: 0.08, gloss: 0.5 }); // awning
        k.box(w * 1.01, 0.22, (d - 0.8) * 1.012, { p: [x, 4.5, zc], c: '#e8eef0' });
        if (rnd() < 0.5) { k.cyl(0.04, 0.05, 5, { p: [x, h + 3, zc], c: C.mist }, 6); k.ball(0.16, { p: [x, h + 5.5, zc], c: C.red, glow: 3 }, 1); }
        z += d;
      }
      // pavement, planters, trees, lamps
      k.box(4.6, 0.24, L, { p: [s * (ROAD + 2.35), 0.02, 0], c: '#efe6d6', bev: 0.06, ao: 0 });
      for (let i = 0; i < 4; i++) {
        const zt = -15 + i * 10 + rnd(-1, 1);
        if (i % 2 === (s > 0 ? 0 : 1)) { k.cyl(0.95, 0.75, 0.6, { p: [s * 6.4, 0.42, zt], c: '#f3f6f7', gloss: 0.6 }, 20); tree(k, s * 6.4, zt, rnd(0.95, 1.25)); } else lamp(k, s * 5.3, zt);
      }
    }
    scr.push({ cell: v % 4, m: [-8.7, 9.5, -8, 0.35], s: [8, 5] }, { cell: (v + 1) % 4, m: [8.8, 8 + v, 9, -0.35], s: [7, 4.4] });
    k.box(8.5, 5.5, 0.3, { p: [-8.75, 9.5, -8.22], r: [0, 0.35, 0], c: C.navy, gloss: 0.7, bev: 0.12 });
    k.box(7.5, 4.9, 0.3, { p: [8.88, 8 + v, 8.78], r: [0, -0.35, 0], c: C.navy, gloss: 0.7, bev: 0.12 });
  },
  s2(k, f, scr, v) { // The Stacks: a canyon of drawers and folders
    const fol = [C.red, C.teal, '#f1f4f5', C.navyMid, '#f1f4f5', '#8fd0c8', '#e8503e'];
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const z = -L / 2 + 7 + i * 13.3, h = [17, 24, 20][(i + v) % 3], x = s * (8.2 + ((i + v) % 2) * 1.0), W = 11.2;
        k.box(3.2, h, W, { p: [x + s * 1.7, h / 2, z], c: '#123a50', gloss: 0.4, bev: 0.15, ao: 0.6 });
        const rows = Math.floor(h / 2);
        for (let r = 0; r < rows; r++) {
          const y = 0.35 + r * 2;
          k.box(1.0, 0.12, W - 0.4, { p: [x - s * 0.2, y, z], c: '#2E6E76', gloss: 0.6 });
          k.box(0.06, 0.06, W - 0.4, { p: [x - s * 0.72, y, z], c: r % 3 === 1 ? '#ffffff' : C.aqua, glow: r % 3 === 1 ? 1.7 : 1.1 });
          if (r > 8) continue;
          let zz = -W / 2 + 0.5;
          while (zz < W / 2 - 0.9) {
            const t = rnd(0.28, 0.6), hh = rnd(1.05, 1.6);
            if (rnd() < 0.86) k.box(0.75, hh, t * 0.86, { p: [x - s * 0.15, y + hh / 2 + 0.07, z + zz + t / 2], r: [rnd() < 0.1 ? 0.12 : 0, 0, 0], c: pick(fol), plain: true, ao: 0.3, gloss: 0.25 });
            zz += t;
          }
        }
        // rolling ladder
        if (i === 1) { for (const o of [-0.5, 0.5]) k.box(0.1, 9, 0.1, { p: [x - s * 1.3, 4.5, z + o], r: [0, 0, s * 0.08], c: C.trim, gloss: 0.6 }); for (let q = 0; q < 12; q++) k.box(0.08, 0.08, 1, { p: [x - s * (1.62 - q * 0.058), 0.6 + q * 0.72, z], c: C.trim, gloss: 0.6 }); }
      }
      k.box(2.2, 0.2, L, { p: [s * (ROAD + 1.1), 0.02, 0], c: '#0f3c4a', gloss: 0.7, ao: 0 });
    }
    // rib arches with light
    k.torus(13, 0.35, { p: [0, 8, 0], c: '#2E6E76', gloss: 0.6 }, P, 30); k.torus(12.6, 0.08, { p: [0, 8, 0.2], c: C.aqua, glow: 2.2 }, P, 30);
    for (const z of [-13, 13]) { k.cyl(0.03, 0.03, 9, { p: [0, 15, z], c: C.navy }, 5); k.cyl(0.25, 1.5, 0.9, { p: [0, 10.6, z], c: C.trim, gloss: 0.7 }, 20); k.soft(0.5, { p: [0, 10.1, z], c: '#ffdf9c', glow: 3 }); }
  },
  s3(k, f, scr, v) { // The Yard: half-built towers, scaffolds, cranes
    const mod = ['#8fcfc8', C.teal, C.navyMid, '#dfe7ea', C.red];
    for (const s of [-1, 1]) {
      const h = 5 + ((v + (s > 0 ? 1 : 0)) % 3) * 2, x = s * 14.5, z0 = -9;
      // concrete skeleton
      for (let fl = 0; fl < h; fl++) {
        k.box(11, 0.35, 15, { p: [x, 3.2 * (fl + 1), z0], c: '#c9c3b8', bev: 0.06, ao: 0 });
        for (const a of [-4.6, 0, 4.6]) for (const b of [-6.6, 0, 6.6]) if (Math.abs(a) + Math.abs(b) > 0) k.box(0.5, 2.9, 0.5, { p: [x + a, 3.2 * fl + 1.6, z0 + b], c: '#b5ada1', ao: 0.4 });
        if (fl < h - 2) k.box(0.12, 2.6, 13.5, { p: [x - s * 5, 3.2 * fl + 1.6, z0], c: fl % 2 ? '#3a7f8a' : '#2E6E76', gloss: 0.9 });
        if (rnd() < 0.6) k.box(1.4, 0.14, 0.5, { p: [x - s * 4, 3.2 * fl + 2.95, z0 + rnd(-5, 5)], c: '#ffdf9c', glow: 2.6 });
      }
      // scaffold
      const sx = s * 8.4;
      for (let i = 0; i < 5; i++) k.cyl(0.07, 0.07, h * 2.6, { p: [sx, h * 1.3, z0 - 7 + i * 3.5], c: C.trim, gloss: 0.6 }, 7);
      for (let j = 1; j <= Math.floor(h * 1.2); j++) { k.box(1.3, 0.1, 14, { p: [sx + s * 0.4, j * 2.15, z0], c: '#d9a05a', ao: 0 }); k.box(0.07, 0.07, 14, { p: [sx, j * 2.15 + 1, z0], c: C.trim, gloss: 0.6 }); }
      for (let i = 0; i < 4; i++) k.box(0.06, 4.6, 0.06, { p: [sx, 2.2 + (i % 2) * 4.3, z0 - 5.2 + i * 3.5], r: [0.95 * (i % 2 ? 1 : -1), 0, 0], c: C.mist });
      // stacked ready modules
      for (let i = 0; i < 5; i++) { const y = i < 3 ? 1.35 : 4.0, zz = 6 + (i % 3) * 5 + (i > 2 ? 2 : 0); k.box(4.6, 2.5, 4.4, { p: [s * 10.4, y, zz], c: mod[(i + v + (s > 0 ? 2 : 0)) % 5], bev: 0.12, gloss: 0.45 }); for (let q = -1.6; q < 1.8; q += 0.8) k.box(0.1, 2.1, 0.16, { p: [s * 8.08, y, zz + q], c: C.navy }); k.box(0.12, 0.3, 1.2, { p: [s * 8.04, y + 0.8, zz], c: '#ffe2a0', glow: 1.5 }); }
      // kerb and cones
      k.box(0.5, 0.9, L, { p: [s * (ROAD + 0.9), 0.3, 0], c: '#e2dccf', bev: 0.12 });
      for (let i = 0; i < 10; i++) k.box(0.52, 0.32, 1.6, { p: [s * (ROAD + 0.9), 0.6, -18 + i * 4], c: i % 2 ? C.red : C.mist, bev: 0.05 });
      for (let i = 0; i < 4; i++) { const z = rnd(-18, 18); k.cyl(0.05, 0.3, 0.8, { p: [s * 6.6, 0.5, z], c: C.red }, 14); k.cyl(0.13, 0.2, 0.2, { p: [s * 6.6, 0.55, z], c: C.mist }, 14); }
    }
    // tower crane on one side
    const s = v % 2 ? 1 : -1, x = s * 22, H = 38;
    for (const a of [-0.8, 0.8]) for (const b of [-0.8, 0.8]) k.box(0.2, H, 0.2, { p: [x + a, H / 2, 6 + b], c: C.trim, gloss: 0.5 });
    for (let y = 1; y < H; y += 2) { k.box(0.1, 2.5, 0.1, { p: [x - s * 0.8, y, 6], r: [0.7, 0, 0], c: C.trim }); k.box(0.1, 2.5, 0.1, { p: [x, y, 6.8], r: [0, 0, 0.7], c: C.trim }); }
    k.box(36, 0.5, 1.1, { p: [x - s * 10, H, 6], c: C.trim, gloss: 0.5 }); for (let i = 0; i < 16; i++) k.box(0.1, 1.9, 0.1, { p: [x - s * (26 - i * 2.2), H + 0.9, 6], r: [0, 0, i % 2 ? 0.6 : -0.6], c: C.trim });
    k.box(2, 2.2, 2, { p: [x, H - 1.6, 6], c: C.mist, gloss: 0.7 }); k.box(3, 2.4, 1.8, { p: [x + s * 7, H - 1.1, 6], c: '#6a7478' });
    k.cyl(0.04, 0.04, 14, { p: [x - s * 13, H - 7, 6], c: C.ink }, 5); k.box(3.4, 2, 3, { p: [x - s * 13, H - 15, 6], c: C.teal, bev: 0.1, gloss: 0.4 });
    k.ball(0.3, { p: [x, H + 2, 6], c: C.red, glow: 4 }, 1);
  },
  s4(k, f, scr, v) { // The Bridge: a suspension bridge over a night storm
    for (const s of [-1, 1]) {
      const x = s * (ROAD + 0.9);
      k.box(1.3, 1.2, L, { p: [x, -0.75, 0], c: '#173a50', gloss: 0.5, ao: 0.3 });
      k.box(0.5, 0.5, L, { p: [x - s * 0.3, 0.1, 0], c: '#1d4a62', gloss: 0.6 });
      k.box(0.1, 0.1, L, { p: [x, 1.35, 0], c: '#7fb8c0', gloss: 0.8 }); k.box(0.08, 0.08, L, { p: [x, 0.85, 0], c: '#7fb8c0', gloss: 0.8 });
      for (let i = 0; i < 10; i++) k.box(0.1, 1.4, 0.1, { p: [x, 0.65, -18 + i * 4], c: '#7fb8c0', gloss: 0.8 });
      // pylon at the chunk centre, main cable between pylons
      k.box(1.7, 34, 2.2, { p: [s * 7.2, 8, 0], r: [0, 0, s * 0.05], c: '#255777', gloss: 0.5, bev: 0.25 });
      k.box(0.12, 26, 0.3, { p: [s * 6.15, 12, 0], r: [0, 0, s * 0.05], c: C.aqua, glow: 1.8 });
      k.ball(0.34, { p: [s * 6.4, 25.6, 0], c: C.red, glow: 5 }, 1);
      let prev = null;
      for (let i = 0; i <= 16; i++) {
        const t = i / 16 * 2 - 1, z = t * L / 2, y = 24 - (1 - Math.pow(1 - Math.abs(t), 2)) * 18.5, p = V3(s * 6.5, y, z);
        if (prev) { const d = p.clone().sub(prev), len = d.length(), q = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.normalize())); k.cyl(0.13, 0.13, len + 0.05, { p: prev.clone().add(p).multiplyScalar(0.5).toArray(), r: [q.x, q.y, q.z], c: '#8fc4c8', gloss: 0.5 }, 6); }
        if (i % 2 === 0) k.cyl(0.03, 0.03, y - 0.2, { p: [s * 6.2, y / 2, z], c: '#8fc4c8' }, 4);
        prev = p;
      }
      for (const z of [-14, -4.5, 5, 14]) { k.box(0.14, 0.9, 0.14, { p: [x, 1.15, z], c: C.navy }); k.box(0.24, 0.4, 0.24, { p: [x, 1.7, z], c: '#ffd48a', glow: 3.2 }); }
    }
    for (const y of [15.5, 22]) k.box(14, 1.2, 1.6, { p: [0, y, 0], c: '#255777', gloss: 0.5, bev: 0.2 });
    k.box(9, 0.14, 0.2, { p: [0, 14.8, 0.8], c: C.aqua, glow: 1.6 });
  },
  s5(k, f, scr, v) { // Above the clouds: islands, rings, dawn
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const x = s * rnd(11, 30), y = rnd(-5, 7), z = -16 + i * 14 + rnd(-3, 3), r = rnd(2.4, 5);
        k.cyl(r, r * 0.95, 0.9, { p: [x, y, z], c: '#4fae9f', gloss: 0.1 }, 18); k.cyl(r * 0.95, r * 0.15, r * 1.7, { p: [x, y - 0.4 - r * 0.85, z], c: '#d9cbb4', ao: 0.6 }, 9);
        tree(k, x - r * 0.3, z, 0.9 + r * 0.12); k.parts.slice(-4).forEach((g) => g.translate(0, y + 0.4, 0));
        if (i === v) { f.push(tower(2.6, 2.6, 9, { x: x + r * 0.35, z, y: y + 0.4, c: '#eef4f5', r: 1.25, style: 2 })); k.cyl(0.05, 1.4, 2.2, { p: [x + r * 0.35, y + 10.5, z], c: C.trim, gloss: 0.7 }, 18); }
      }
      k.box(0.35, 0.5, L, { p: [s * (ROAD + 0.25), 0.05, 0], c: '#f3f6f7', gloss: 0.7, ao: 0 });
      for (let i = 0; i < 5; i++) { k.cyl(0.12, 0.2, 1.1, { p: [s * (ROAD + 0.25), 0.8, -16 + i * 8], c: '#f3f6f7', gloss: 0.7 }, 12); k.soft(0.24, { p: [s * (ROAD + 0.25), 1.5, -16 + i * 8], c: '#ffdf9c', glow: 2.4 }); }
    }
    k.box(9.2, 1.4, L, { p: [0, -0.85, 0], c: '#dfe7ea', gloss: 0.5, ao: 0.5, bev: 0.3 });
    // measuring ring with ticks: the path is a gauge
    const R = 9;
    k.torus(R, 0.28, { p: [0, 3, 0], c: '#f3f6f7', gloss: 0.8 }, P * 2, 64); k.torus(R - 0.45, 0.07, { p: [0, 3, 0.1], c: C.aqua, glow: 1.6 }, P * 2, 64);
    for (let i = 0; i < 36; i++) { const a = i / 36 * P * 2, l = i % 3 ? 0.5 : 1.0; k.box(0.1, l, 0.1, { p: [Math.cos(a) * (R - 0.6 - l / 2), 3 + Math.sin(a) * (R - 0.6 - l / 2), 0], r: [0, 0, a - P / 2], c: i % 3 ? C.navyMid : C.aqua, glow: i % 3 ? 0 : 1 }); }
  },
};

export class World {
  constructor(scene, renderer) {
    this.scene = scene; this.r = renderer; this.key = 's1'; this.D = 0;
    this.kit = kitMat(); this.fac = facadeMat();
    this.kit.envMapIntensity = 0.6;
    this.boards = this._boards();
    this.scr = bend(new THREE.MeshBasicMaterial({ map: this.boards, toneMapped: false }), (sh) => {
      sh.fragmentShader = 'uniform float uTime, uPower;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n float sl = 0.86 + 0.14 * step(0.5, fract(vMapUv.y * 180.0)); float sw = smoothstep(0.0, 0.02, abs(fract(vMapUv.y * 2.0 - uTime * 0.13) - 0.5) - 0.03); diffuseColor.rgb *= (1.35 + (1.0 - sw) * 0.8) * sl * uPower;');
    }, 'screen');
    this.sky = makeSky(); scene.add(this.sky);
    this.fog = scene.fog = new THREE.Fog(0xffffff, 60, 230);
    this.sun = new THREE.DirectionalLight(0xffffff, 3); this.sun.castShadow = true;
    const sc = this.sun.shadow; sc.mapSize.set(1024, 1024); Object.assign(sc.camera, { left: -13, right: 13, top: 16, bottom: -14, near: 1, far: 90 }); sc.bias = -0.0006; sc.normalBias = 0.05; sc.radius = 3;
    scene.add(this.sun, this.sun.target);
    this.hemi = new THREE.HemisphereLight(0xffffff, 0xffffff, 1); scene.add(this.hemi);
    this._roadMesh(); this._groundMesh(); this._skyline(); this._geo = {}; this._env = {};
    this.slots = [];
    for (let i = 0; i < N + 1; i++) {
      const g = new THREE.Group(), m = new THREE.Mesh(undefined, this.kit), f = new THREE.Mesh(undefined, this.fac), s = new THREE.Mesh(undefined, this.scr);
      m.frustumCulled = f.frustumCulled = s.frustumCulled = false; m.receiveShadow = true;
      g.add(m, f, s); scene.add(g);
      this.slots.push({ g, m, f, s, k: i - 1, key: null, rise: 1, delay: 0 });
    }
  }
  _boards() { // bright, and without words: nothing here competes with the choice
    return canvasTex(1024, 1280, (c, W, H) => {
      const bg = [[C.red, '#fff'], [C.navy, C.aqua], [C.teal, C.navy], [C.deep, '#fff']], h = H / 4;
      bg.forEach((_, i) => {
        c.fillStyle = bg[i][0]; c.fillRect(0, i * h, W, h);
        c.save(); c.beginPath(); c.rect(0, i * h, W, h); c.clip(); c.globalAlpha = 0.22; c.fillStyle = bg[i][1];
        for (let a = 0; a < 18; a++) { c.beginPath(); c.moveTo(W * 0.5, i * h + h * 0.5); const q = a / 18 * P * 2; c.lineTo(W * 0.5 + Math.cos(q) * 900, i * h + h * 0.5 + Math.sin(q) * 900); c.lineTo(W * 0.5 + Math.cos(q + 0.17) * 900, i * h + h * 0.5 + Math.sin(q + 0.17) * 900); c.fill(); }
        c.restore();
      });
    });
  }
  geo(key, v) {
    const id = key + v; if (this._geo[id]) return this._geo[id];
    reseed(100 + v * 17 + key.charCodeAt(1) * 991);
    const k = new Kit(), f = [], scr = [];
    BUILD[key](k, f, scr, v);
    let sg = null;
    if (scr.length) sg = mergeGeometries(scr.map((q) => { const g = new THREE.PlaneGeometry(...q.s); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - (q.cell + 1 - uv.getY(i)) / 4); g.rotateY(q.m[3]); g.translate(q.m[0], q.m[1], q.m[2]); return g; }));
    return (this._geo[id] = { k: k.build(), f: f.length ? mergeGeometries(f) : null, s: sg });
  }
  env(key) { // reflections of each world's own sky
    if (this._env[key]) return this._env[key];
    this.pm ??= new THREE.PMREMGenerator(this.r);
    const s = new THREE.Scene(), sky = makeSky(); this._skyTo(sky.material.uniforms, LOOK[key]); sky.material.uniforms.env.value = 1; sky.scale.setScalar(0.1); s.add(sky);
    const fl = new THREE.Mesh(new THREE.CircleGeometry(49, 24), new THREE.MeshBasicMaterial({ color: col(LOOK[key].gA).multiplyScalar(0.4) })); fl.rotation.x = -P / 2; fl.position.y = -4; s.add(fl);
    return (this._env[key] = this.pm.fromScene(s, 0.02).texture);
  }
  _skyTo(u, l) { u.top.value.set(l.top); u.mid.value.set(l.mid); u.hor.value.set(l.hor); u.sunC.value.set(l.sunC); u.sunD.value.set(...l.sunD).normalize(); u.cloud.value = l.cloud; u.stars.value = l.stars; }
  _roadMesh() {
    const g = new THREE.PlaneGeometry(ROAD * 2, 360, 1, 150); g.rotateX(-P / 2); g.translate(0, 0.12, -105);
    this.roadM = new THREE.MeshStandardMaterial({ color: '#16394f', roughness: 0.5, metalness: 0.0 });
    this.stripC = { value: col(C.aqua) }; this.lane = { value: new THREE.Vector4(0, 0, 0, 0) }; // x: lane centre lit for guidance, y: strength
    bend(this.roadM, (sh) => {
      sh.uniforms.stripC = this.stripC; sh.uniforms.lane = this.lane;
      sh.vertexShader = 'varying vec3 vW;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vW = position;');
      sh.fragmentShader = `varying vec3 vW; uniform float uDist, uTime, uPower, uWet, uAlarm; uniform vec3 stripC; uniform vec4 lane; vec3 gE; float gR;
        float hh(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
        float nn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(hh(i), hh(i+vec2(1,0)), f.x), mix(hh(i+vec2(0,1)), hh(i+vec2(1,1)), f.x), f.y); }
        ` + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        float s = uDist - vW.z, x = vW.x; float fx = fwidth(x) + 0.004, fs = fwidth(s) + 0.01;
        vec2 tile = vec2(x / 2.4 + 0.5, s / 4.8); vec2 tf = abs(fract(tile) - 0.5); vec2 tw = fwidth(tile) + 0.004;
        float seam = max(smoothstep(0.5 - tw.x * 1.5, 0.5, tf.x), smoothstep(0.5 - tw.y * 1.5, 0.5, tf.y)) * (1.0 - smoothstep(0.1, 0.4, tw.y));
        diffuseColor.rgb *= 0.9 + 0.18 * hh(floor(tile)); diffuseColor.rgb *= 1.0 - 0.35 * seam;
        float dash = (1.0 - smoothstep(0.05, 0.05 + fx, abs(abs(x) - 1.2))) * smoothstep(0.0, 0.03 + tw.y, 0.5 - abs(fract(s / 4.0) - 0.5) * 2.0 + 0.0);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.92), dash * 0.85);
        float ed = 1.0 - smoothstep(0.07, 0.07 + fx, abs(abs(x) - 3.95));
        float pulse = 0.75 + 0.6 * pow(0.5 + 0.5 * sin(s * 0.16 - uTime * 5.0), 6.0);
        vec3 sc = mix(stripC, vec3(1.0, 0.08, 0.03), uAlarm);
        gE = sc * ed * 1.8 * pulse * uPower;
        // a chevron runs up the lane that is safe
        float lx = x - lane.x; float ch = abs(fract((s + abs(lx) * 1.1) / 3.0 - uTime * 1.6) - 0.5); float inl = 1.0 - smoothstep(0.85, 0.95, abs(lx));
        gE += vec3(0.25, 0.88, 0.82) * lane.y * inl * (0.12 + 1.5 * (1.0 - smoothstep(0.1, 0.16, ch))) * (1.0 - smoothstep(60.0, 95.0, -vW.z));
        float pud = smoothstep(0.35, 0.6, nn(vec2(x * 0.5, s * 0.22)));
        gR = mix(0.55, mix(0.28, 0.05, pud), uWet);`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gR;')
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += gE;');
    }, 'road');
    this.road = new THREE.Mesh(g, this.roadM); this.road.receiveShadow = true; this.road.frustumCulled = false; this.scene.add(this.road);
  }
  _groundMesh() {
    const g = new THREE.PlaneGeometry(420, 390, 70, 120); g.rotateX(-P / 2); g.translate(0, 0, -110);
    this.gu = { mode: { value: 0 }, gA: { value: col('#ccc') }, gB: { value: col('#aaa') }, gy: { value: 0 } };
    const m = new THREE.MeshStandardMaterial({ roughness: 0.9 });
    bend(m, (sh) => {
      Object.assign(sh.uniforms, this.gu);
      const noise = `float hh(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
        float nn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(hh(i), hh(i+vec2(1,0)), f.x), mix(hh(i+vec2(0,1)), hh(i+vec2(1,1)), f.x), f.y); }`;
      sh.vertexShader = `varying vec3 vW; varying float vH; uniform float mode, uTime, uDist, gy;\n${noise}\n` + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        vec2 wp = vec2(position.x, position.z - uDist); vH = 0.0;
        if (mode > 2.5 && mode < 3.5) { vH = nn(wp * 0.09 + uTime * 0.35) * 0.65 + nn(wp * 0.22 - uTime * 0.5) * 0.35; transformed.y += (vH - 0.5) * 4.0; }
        if (mode > 3.5) { vH = nn(wp * 0.045 + uTime * 0.03) * 0.65 + nn(wp * 0.13 + uTime * 0.05) * 0.35; transformed.y += (vH - 0.5) * 11.0; }
        transformed.y += gy; vW = vec3(wp.x, transformed.y, wp.y);`);
      sh.fragmentShader = `varying vec3 vW; varying float vH; uniform float mode, uTime; uniform vec3 gA, gB; float gRo;\n${noise}\n` + sh.fragmentShader
        .replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
          if (mode > 2.5) { vec3 fn = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition))); normal = normalize(mix(fn, normal, 0.35)); }`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          vec2 w = vW.xz; gRo = 0.9; vec3 c = gA;
          if (mode < 0.5) { vec2 t = w / 3.0; vec2 f = abs(fract(t) - 0.5); vec2 fw = fwidth(t); c = mix(gA, gB, step(0.5, hh(floor(t))) * 0.35); c *= 1.0 - 0.18 * max(smoothstep(0.49 - fw.x, 0.5, f.x), smoothstep(0.49 - fw.y, 0.5, f.y)) * (1.0 - smoothstep(0.1, 0.5, max(fw.x, fw.y))); }
          else if (mode < 1.5) { vec2 t = w / 4.0; vec2 f = abs(fract(t) - 0.5); vec2 fw = fwidth(t); c = mix(gA, gB, max(smoothstep(0.48 - fw.x, 0.5, f.x), smoothstep(0.48 - fw.y, 0.5, f.y))); gRo = 0.25; }
          else if (mode < 2.5) { float k = nn(w * 0.35) * 0.6 + nn(w * 1.7) * 0.4; c = mix(gB, gA, k); }
          else if (mode < 3.5) { c = mix(gA, gB, smoothstep(0.35, 0.8, vH)); c = mix(c, vec3(0.75, 0.9, 0.92), smoothstep(0.74, 0.84, vH + (nn(w * 0.9 + uTime) - 0.5) * 0.18)); gRo = 0.2; }
          else { c = mix(gB, gA, smoothstep(0.25, 0.62, vH)); gRo = 1.0; }
          diffuseColor.rgb = c;`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gRo;')
        .replace('#include <emissivemap_fragment>', 'if (mode > 3.5) totalEmissiveRadiance += gA * 0.22;');
    }, 'ground');
    this.ground = new THREE.Mesh(g, m); this.ground.receiveShadow = true; this.ground.frustumCulled = false; this.scene.add(this.ground);
  }
  _skyline() { // far silhouettes that never move closer
    const f = []; reseed(5);
    for (let i = 0; i < 70; i++) { const a = -P * 0.5 + (i / 69 - 0.5) * 2.6, r = rnd(190, 235), h = rnd(18, 70) * (Math.abs(i - 34) < 5 ? 0.45 : 1); f.push(tower(rnd(9, 18), rnd(9, 16), h, { x: Math.cos(a) * r, z: Math.sin(a) * r, y: -12, c: pick([C.navyMid, C.deep, '#9fc9cc']), r: pick([1, 4]) })); }
    this.line = new THREE.Mesh(mergeGeometries(f), new THREE.MeshBasicMaterial({ color: '#7aa' })); this.line.frustumCulled = false; this.scene.add(this.line);
    this.line.material.fog = false;
  }
  look(key) {
    const l = LOOK[key]; this.key = key; this.l = l;
    this._skyTo(this.sky.material.uniforms, l);
    this.fog.color.set(l.hor); if (key === 's4') this.fog.color.set('#1b4352'); this.fog.near = l.fog[0]; this.fog.far = l.fog[1]; this.fogFar = l.fog[1]; this.fogNear = l.fog[0];
    this.sun.color.set(l.sunL); this.sun.intensity = l.sunI; this.sunDir = V3(...l.dir).normalize();
    this.sun.position.copy(this.sunDir).multiplyScalar(40); this.sun.target.position.set(0, 0, -4); this.sun.position.z -= 4;
    this.hemi.color.set(l.amb); this.hemi.groundColor.set(l.gnd); this.hemi.intensity = l.hemi;
    this.scene.environment = this.env(key); this.scene.environmentIntensity = l.env;
    U.uLit.value = l.lit; U.uWet.value = l.wet; this.roadM.color.set(l.road); this.stripC.value.set(l.strip);
    this.gu.mode.value = l.ground; this.gu.gA.value.set(l.gA); this.gu.gB.value.set(l.gB); this.gu.gy.value = l.ground === 3 ? -9 : l.ground === 4 ? -13 : 0;
    this.line.visible = l.ground < 3; this.line.material.color.set(l.mid).lerp(col(l.hor), 0.55).multiplyScalar(key === 's2' ? 0.5 : 0.92);
    this.sky.material.uniforms.drop.value = 0.05;
  }
  // swap the whole street: pieces rise out of the ground in a wave
  show(key, instant) {
    this.look(key);
    this.slots.forEach((s) => { this._fill(s); s.rise = instant ? 1 : 0; s.delay = instant ? 0 : Math.max(0, s.k * L - this.D) * 0.006; });
  }
  _fill(s) {
    const g = this.geo(this.key, ((s.k % 3) + 3) % 3); s.key = this.key;
    s.m.geometry = g.k; s.f.visible = !!g.f; if (g.f) s.f.geometry = g.f; s.s.visible = !!g.s; if (g.s) s.s.geometry = g.s;
    s.m.castShadow = this.key !== 's2';
  }
  update(dt, D) {
    this.D = D; U.uDist.value = D % 4800;
    for (const s of this.slots) {
      while (D - s.k * L > L) { s.k += this.slots.length; this._fill(s); s.rise = 1; }
      while (D - s.k * L < -(this.slots.length - 1) * L) { s.k -= this.slots.length; this._fill(s); }
      s.g.position.z = D - s.k * L;
      if (s.rise < 1) { if (s.delay > 0) s.delay -= dt; else s.rise = Math.min(1, s.rise + dt / 0.9); }
      const e = 1 - Math.pow(1 - s.rise, 3), bounce = e + Math.sin(s.rise * P) * 0.06;
      s.g.scale.y = Math.max(0.001, bounce); s.g.visible = s.rise > 0;
    }
  }
}
export { V3, slab };
