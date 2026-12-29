// Wawi: the existing Tripo model and its four clips, with procedural lean, roll, squash, board and light on top.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { bend, Kit, kitMat, C, col, slab, canvasTex } from './gfx.js';

const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export { damp };

export class Wawi {
  async load(scene, onp) {
    const l = new GLTFLoader(), tl = new THREE.TextureLoader(); // textures sit beside the model as plain images: no blobs, no wasm, so strict LMS pages allow them
    const [map, normalMap, orm] = await Promise.all(['color', 'normal', 'orm'].map(async (n) => { const t = await tl.loadAsync(`engine/assets/wawi-${n}.webp`); t.flipY = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; if (n === 'color') t.colorSpace = THREE.SRGBColorSpace; return t; }));
    // the model travels as text (base64 in JSON), because some hosts refuse to serve .glb files
    const raw = atob((await (await fetch('engine/assets/wawi.json')).json()).glb), buf = new Uint8Array(raw.length); for (let i = 0; i < raw.length; i++) buf[i] = raw.charCodeAt(i); onp?.();
    const g = await l.parseAsync(buf.buffer, '');
    this.root = new THREE.Group(); this.lift = new THREE.Group(); this.body = new THREE.Group(); this.root.add(this.lift); this.lift.add(this.body); scene.add(this.root);
    const m = g.scene; const bx = new THREE.Box3().setFromObject(m, true), h = bx.max.y - bx.min.y, s = 1.75 / h;
    this.H = 1.75; m.scale.multiplyScalar(s); m.position.y = -bx.min.y * s - this.H / 2; m.rotation.y = -Math.PI / 2; // the export faces sideways
    this.body.add(m); this.body.position.y = this.H / 2;
    m.traverse((o) => {
      if (!o.isMesh) return; o.castShadow = true; o.frustumCulled = false; this.mesh = o;
      const t = o.material; Object.assign(t, { map, normalMap, roughnessMap: orm, metalnessMap: orm, envMapIntensity: 1.5 }); this.eye = { value: 1.6 }; this.eyeC = { value: col('#46f0e0') };
      bend(t, (sh) => { sh.uniforms.eye = this.eye; sh.uniforms.eyeC = this.eyeC; sh.fragmentShader = 'uniform float eye; uniform vec3 eyeC;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', 'float cy = smoothstep(0.22, 0.5, min(diffuseColor.g, diffuseColor.b) - diffuseColor.r); totalEmissiveRadiance += eyeC * cy * eye; float rim = pow(1.0 - max(0.0, dot(normalize(vViewPosition), normal)), 3.0); totalEmissiveRadiance += vec3(0.35, 0.8, 0.85) * rim * 0.28;'); }, 'wawi');
    });
    this.mix = new THREE.AnimationMixer(m); this.act = {};
    for (const c of g.animations) this.act[c.name] = this.mix.clipAction(c);
    this.act.jump.setLoop(THREE.LoopOnce); this.act.jump.clampWhenFinished = true;
    this.cur = null; this.play('idle', 0);
    // hoverboard (Build vs Buy, the ready solution)
    const k = new Kit(); k.rrect(0.85, 2.3, 0.4, 0.14, { r: [Math.PI / 2, 0, 0], c: '#F5F7F8', gloss: 0.85 }); k.rrect(0.5, 1.7, 0.24, 0.05, { p: [0, 0.09, 0], r: [Math.PI / 2, 0, 0], c: C.navyMid, gloss: 0.5 }); k.rrect(0.7, 2.1, 0.34, 0.05, { p: [0, -0.09, 0], r: [Math.PI / 2, 0, 0], c: C.aqua, glow: 2.4 });
    this.board = new THREE.Mesh(k.build(), kitMat()); this.board.castShadow = true; this.board.position.y = 0.28; this.board.visible = false; this.lift.add(this.board);
    // shield (Failure, the strong design)
    this.shield = new THREE.Mesh(new THREE.IcosahedronGeometry(1.35, 4), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { a: { value: 0 }, t: { value: 0 }, c: { value: col(C.aqua) } },
      vertexShader: 'varying vec3 n, e, p; void main(){ p = position; n = normalMatrix * normal; vec4 m = modelViewMatrix * vec4(position, 1.0); e = -m.xyz; gl_Position = projectionMatrix * m; }',
      fragmentShader: 'varying vec3 n, e, p; uniform float a, t; uniform vec3 c; void main(){ float f = pow(1.0 - abs(dot(normalize(n), normalize(e))), 2.5); float s = smoothstep(0.9, 1.0, sin(p.y * 9.0 - t * 5.0)); gl_FragColor = vec4(c * (f * 1.6 + s * 0.25), a * (f + s * 0.3)); }' }));
    this.shield.position.y = 0.95; this.lift.add(this.shield);
    this.lamp = new THREE.SpotLight('#fff0c8', 0, 34, 0.42, 0.6, 1.1); this.lamp.position.set(0, 1.7, -1.1); this.lamp.target.position.set(0, 0, -12); this.root.add(this.lamp, this.lamp.target);
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.5), new THREE.MeshBasicMaterial({ map: canvasTex(64, 64, (c) => { const r = c.createRadialGradient(32, 32, 2, 32, 32, 31); r.addColorStop(0, 'rgba(0,10,20,.55)'); r.addColorStop(1, 'rgba(0,10,20,0)'); c.fillStyle = r; c.fillRect(0, 0, 64, 64); }), transparent: true, depthWrite: false }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.position.y = 0.14; this.root.add(this.blob);
    this.reset(); this.yaw = Math.PI; this.yawT = Math.PI;
    return this;
  }
  reset() { this.lane = 1; this.x = 0; this.y = 0; this.vy = 0; this.roll = 0; this.lean = 0; this.stum = 0; this.squash = 0; this.ride = false; this.cheer = 0; this.shieldA = 0; this.lampA = 0; this.air = false; this.float = 0; }
  play(n, f = 0.18, rate = 1) {
    const a = this.act[n]; a.timeScale = rate; if (this.cur === a) return;
    a.reset().play(); if (this.cur && f) this.cur.crossFadeTo(a, f, false); else if (this.cur) this.cur.stop(); this.cur = a;
  }
  jump() { if (this.y > 0.02 || this.float > 0.1) { this.want = 0.14; return false; } this.vy = 10.6; this.roll = 0; this.air = true; this.act.jump.reset(); this.play('jump', 0.08, 1.5); return true; }
  slide() { if (this.roll > 0) return false; if (this.y > 0.1) this.vy = -16; this.roll = 0.62; return true; }
  hit() { this.stum = 0.7; this.eyeC.value.set('#ff5030'); }
  update(dt, speed, laneX) {
    const px = this.x; this.x = damp(this.x, laneX, 13, dt); const vx = (this.x - px) / Math.max(dt, 1e-3);
    this.lean = damp(this.lean, THREE.MathUtils.clamp(vx * 0.045, -0.42, 0.42), 14, dt);
    if (this.air) { this.vy -= 27 * dt; this.y += this.vy * dt; if (this.y <= 0) { this.y = 0; this.vy = 0; this.air = false; this.squash = 1; this.landed = true; if (this.want > 0) this.jump(); } }
    if (this.want > 0) this.want -= dt;
    if (this.roll > 0) this.roll = Math.max(0, this.roll - dt);
    if (this.stum > 0) { this.stum -= dt; if (this.stum <= 0) this.eyeC.value.set('#46f0e0'); }
    this.squash = damp(this.squash, 0, 9, dt);
    if (!this.air && !this.cheer) { if (this.ride) this.play('idle', 0.2); else if (speed > 7) this.play('run', 0.15, 0.85 + speed / 26); else if (speed > 0.6) this.play(speed > 3.4 ? 'run' : 'walk', 0.2, speed > 3.4 ? 0.72 : 0.6 + speed / 5); else this.play('idle', 0.25); }
    if (this.cheer && !this.air) { this.cheerT = (this.cheerT || 0) - dt; if (this.cheerT <= 0) { this.cheerT = 1.05; this.vy = 8; this.air = true; this.act.jump.reset(); this.play('jump', 0.1, 1.3); } }
    const yt = this.yawT + (this.ride ? -0.95 : 0); this.yaw = damp(this.yaw, this.yaw + Math.atan2(Math.sin(yt - this.yaw), Math.cos(yt - this.yaw)), this.turn || 7, dt);
    const rp = this.roll > 0 ? 1 - this.roll / 0.62 : 0, tuck = this.roll > 0 ? Math.sin(rp * Math.PI) : 0;
    this.root.position.x = this.x;
    this.lift.position.y = this.y + this.float + (this.ride ? 0.12 + Math.sin(performance.now() * 0.005) * 0.05 : 0);
    this.lift.rotation.z = -this.lean * (this.ride ? 1.2 : 0.8);
    const t = this.stum > 0 ? Math.sin(this.stum * 26) * 0.16 * this.stum : 0;
    this.body.rotation.set(0, 0, 0); this.body.rotation.order = 'XYZ';
    this.body.rotation.x = -rp * Math.PI * 2 * (this.ride ? 0 : 1) - (this.stum > 0 ? -0.35 * this.stum : Math.min(0.13, speed * 0.007)) ;
    this.body.rotation.z = t; this.body.rotation.y = this.yaw - this.lean * 0.7;
    const sc = 1 - tuck * 0.36, sq = this.squash * 0.16;
    this.body.scale.set(sc * (1 + sq), sc * (1 - sq * 1.2), sc * (1 + sq));
    this.body.position.y = this.H / 2 - tuck * 0.36 - sq * 0.12 + (this.ride ? 0.4 - tuck * 0.15 : 0) + 0.12;
    this.board.visible = this.ride; this.board.rotation.x = Math.sin(rp * Math.PI) * 0.3 + this.y * 0.12;
    this.blob.material.opacity = Math.max(0, 1 - (this.y + this.float) * 0.35); this.blob.scale.setScalar(1 + this.y * 0.2);
    const su = this.shield.material.uniforms; su.a.value = damp(su.a.value, this.shieldA, 6, dt); su.t.value += dt; this.shield.visible = su.a.value > 0.01;
    this.lamp.intensity = damp(this.lamp.intensity, this.lampA * 160, 6, dt);
    this.mix.update(dt);
  }
}
