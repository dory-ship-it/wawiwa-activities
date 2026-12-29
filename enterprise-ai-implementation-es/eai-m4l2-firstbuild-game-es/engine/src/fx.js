// Particles: one instanced pool for bursts, sparks, papers and confetti; streaks for rain and speed.
import * as THREE from 'three';
import { bend, U, C, col, rnd } from './gfx.js';

const MAX = 700, _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color();

export class FX {
  constructor(scene) {
    const g = new THREE.PlaneGeometry(1, 1);
    this.mat = bend(new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false }), null, 'fx');
    this.mesh = new THREE.InstancedMesh(g, this.mat, MAX); this.mesh.frustumCulled = false; this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.setColorAt(0, _c.set('#fff')); scene.add(this.mesh);
    this.p = []; for (let i = 0; i < MAX; i++) { this.p.push({ life: 0 }); this.mesh.setMatrixAt(i, _m.makeScale(0, 0, 0)); }
    this.i = 0;
    // rain and wind streaks live in a shader, so they cost nothing on the CPU
    const n = 900, pos = new Float32Array(n * 6), a = new Float32Array(n * 2 * 4);
    for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) a.set([rnd(-1, 1), rnd(), rnd(), j], (i * 2 + j) * 4 - (j ? 0 : 0));
    for (let i = 0; i < n; i++) for (let q = 0; q < 3; q++) a[(i * 2 + 1) * 4 + q] = a[i * 2 * 4 + q];
    const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); rg.setAttribute('a', new THREE.BufferAttribute(a, 4));
    this.streak = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...U, amt: { value: 0 }, rain: { value: 0 }, vel: { value: 0 }, c: { value: col('#bfeef0') } },
      vertexShader: `attribute vec4 a; uniform float uTime, uDist, rain, vel; varying float vA;
        void main(){ vec3 p; float t;
          p.x = a.x * (rain > 0.5 ? 16.0 : 11.0); p.z = -mod(a.z * 60.0 - uDist * (rain > 0.5 ? 1.0 : 1.8), 60.0) + 6.0;
          if (rain > 0.5) { p.y = mod(a.y * 18.0 - uTime * 26.0, 18.0); p.y += a.w * 0.75; p.x += a.w * 0.12; p.z -= a.w * 0.2; }
          else { float s = sign(a.x); p.x += s * 2.6; p.y = 0.4 + a.y * 8.0; p.z -= a.w * vel * 0.16; }
          vA = (0.25 + 0.75 * a.w) * smoothstep(-54.0, -30.0, p.z); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
      fragmentShader: 'varying float vA; uniform float amt; uniform vec3 c; void main(){ gl_FragColor = vec4(c, vA * amt); }' });
    this.lines = new THREE.LineSegments(rg, this.streak); this.lines.frustumCulled = false; scene.add(this.lines);
  }
  emit(o) {
    const q = this.p[this.i]; this.i = (this.i + 1) % MAX;
    Object.assign(q, { g: 9, drag: 0.6, spin: 6, size: 0.14, asp: 1, life: 1, glow: 1, flat: false, world: true }, o); q.t = 0; q.rx = rnd(6.28); q.ry = rnd(6.28); q.rz = rnd(6.28); q.sp = rnd(-q.spin, q.spin); q.sq = rnd(-q.spin, q.spin);
    return q;
  }
  burst(x, y, z, colors, n = 50, pw = 8, o = {}) {
    for (let i = 0; i < n; i++) { const a = rnd(6.283), e = rnd(-0.3, 1.2), v = rnd(0.25, 1) * pw; this.emit({ x: x + rnd(-0.6, 0.6), y: y + rnd(-0.5, 0.5), z, vx: Math.cos(a) * Math.cos(e) * v, vy: Math.sin(e) * v + 2, vz: Math.sin(a) * Math.cos(e) * v * 0.6, c: colors[i % colors.length], life: rnd(0.5, 1.3), size: rnd(0.07, 0.24), glow: 1.6, ...o }); }
  }
  papers(x, y, z, n = 26) { this.burst(x, y, z, ['#ffffff', '#dfe7ea', '#ffb0a8'], n, 7, { size: 0.42, asp: 1.35, g: 3, drag: 1.6, glow: 0.95, life: 1.8, spin: 5 }); }
  confetti(n = 6, z = -4) { for (let i = 0; i < n; i++) this.emit({ x: rnd(-7, 7), y: rnd(6, 10), z: z + rnd(-7, 5), vx: rnd(-1, 1), vy: rnd(-1, 0), vz: 0, g: 2, drag: 1.2, c: [C.gold, C.teal, C.red, '#ffffff', C.aqua][Math.floor(rnd(5))], size: 0.16, asp: 1.5, life: 3.2, world: false, glow: 1.1 }); }
  update(dt, dD) {
    for (let i = 0; i < MAX; i++) {
      const q = this.p[i]; if (q.life <= 0) continue;
      q.t += dt; if (q.t >= q.life) { q.life = 0; this.mesh.setMatrixAt(i, _m.makeScale(0, 0, 0)); continue; }
      const k = Math.exp(-q.drag * dt); q.vx *= k; q.vz *= k; q.vy = q.vy * k - q.g * dt;
      q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt + (q.world ? dD : 0);
      if (q.y < 0.16 && q.g > 0) { q.y = 0.16; q.vy *= -0.3; }
      q.rx += q.sp * dt; q.ry += q.sq * dt;
      const s = q.size * Math.min(1, (1 - q.t / q.life) * 2.5) * (q.world && q.z > 1 ? Math.max(0, 1 - (q.z - 1) / 2.6) : 1); // never a big piece in front of the lens
      _m.compose(_p.set(q.x, q.y, q.z), _q.setFromEuler(_e.set(q.rx, q.ry, q.rz)), _s.set(s, s * q.asp, s));
      this.mesh.setMatrixAt(i, _m); this.mesh.setColorAt(i, _c.set(q.c).multiplyScalar(q.glow));
    }
    this.mesh.instanceMatrix.needsUpdate = true; this.mesh.instanceColor.needsUpdate = true;
  }
}
