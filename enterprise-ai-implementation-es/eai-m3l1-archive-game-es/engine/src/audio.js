// All sound is synthesised here: no audio files to download. Music has one mood per world and thins out while the student decides.
const MOOD = {
  s1: { bpm: 116, root: 57, ch: [[0, 4, 7, 11], [9, 12, 16, 19], [5, 9, 12, 16], [7, 11, 14, 17]], wave: 'triangle' },
  s2: { bpm: 104, root: 52, ch: [[0, 3, 7, 10], [8, 12, 15, 19], [3, 7, 10, 14], [10, 14, 17, 20]], wave: 'sine' },
  s3: { bpm: 122, root: 55, ch: [[0, 4, 7, 9], [5, 9, 12, 14], [9, 12, 16, 19], [7, 11, 14, 16]], wave: 'square' },
  s4: { bpm: 126, root: 50, ch: [[0, 3, 7, 12], [1, 5, 8, 12], [0, 3, 7, 10], [-2, 2, 5, 8]], wave: 'sawtooth' },
  s5: { bpm: 118, root: 60, ch: [[0, 4, 7, 14], [7, 11, 14, 19], [9, 12, 16, 23], [5, 9, 12, 16]], wave: 'triangle' },
  lib: { bpm: 100, root: 57, ch: [[0, 4, 7, 11], [5, 9, 12, 16], [2, 5, 9, 12], [7, 11, 14, 17]], wave: 'triangle' },
  sky: { bpm: 92, root: 55, ch: [[0, 4, 7, 11], [9, 12, 16, 19], [5, 9, 12, 16], [7, 11, 14, 17]], wave: 'sine' },
  climb: { bpm: 112, root: 57, ch: [[0, 4, 7, 14], [7, 11, 14, 19], [9, 12, 16, 23], [5, 9, 12, 16]], wave: 'triangle' },
};
const f = (m) => 440 * Math.pow(2, (m - 69) / 12);

export class Sound {
  constructor() { this.on = true; this.mood = 'lib'; this.level = 1; this.step = 0; }
  start() {
    if (this.ac) { this.ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const a = (this.ac = new AC()); this.out = a.createGain(); this.out.gain.value = this.on ? 0.8 : 0;
    const comp = a.createDynamicsCompressor(); this.out.connect(comp); comp.connect(a.destination);
    this.mus = a.createGain(); this.mus.gain.value = 0.34; this.lp = a.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 9000; this.mus.connect(this.lp); this.lp.connect(this.out);
    this.sfx = a.createGain(); this.sfx.gain.value = 0.6; this.sfx.connect(this.out);
    const d = a.createDelay(1), fb = a.createGain(), wet = a.createGain(); d.delayTime.value = 0.32; fb.gain.value = 0.35; wet.gain.value = 0.35; this.send = a.createGain(); this.send.connect(d); d.connect(fb); fb.connect(d); d.connect(wet); wet.connect(this.lp);
    const b = (this.noise = a.createBuffer(1, a.sampleRate, a.sampleRate)), ch = b.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1; // sound only, never a picture
    this.next = a.currentTime + 0.05; this.timer = setInterval(() => this.tick(), 40);
  }
  mute(m) { this.on = !m; if (this.ac) this.out.gain.setTargetAtTime(m ? 0 : 0.8, this.ac.currentTime, 0.05); }
  pause(p) { if (this.ac) p ? this.ac.suspend() : this.ac.resume(); }
  setLevel(v) { this.level = v; if (this.ac) this.lp.frequency.setTargetAtTime(v < 0.5 ? 750 : 9000, this.ac.currentTime, 0.25); }
  tone(t, m, len, type, g, dst, slide) {
    const a = this.ac, o = a.createOscillator(), v = a.createGain(); o.type = type; o.frequency.setValueAtTime(f(m), t); if (slide) o.frequency.exponentialRampToValueAtTime(f(slide), t + len);
    v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(g, t + 0.012); v.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(v); v.connect(dst); o.start(t); o.stop(t + len + 0.02); return v;
  }
  hiss(t, len, g, fr, dst, type = 'highpass', to) {
    const a = this.ac, s = a.createBufferSource(), b = a.createBiquadFilter(), v = a.createGain(); s.buffer = this.noise; s.loop = true; b.type = type; b.frequency.setValueAtTime(fr, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + len);
    v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(b); b.connect(v); v.connect(dst); s.start(t, Math.random()); s.stop(t + len + 0.02);
  }
  tick() {
    const a = this.ac; if (!a || a.state !== 'running') return;
    if (this.next < a.currentTime - 0.3) this.next = a.currentTime + 0.05;
    while (this.next < a.currentTime + 0.14) {
      const M = MOOD[this.mood], s = this.step % 16, bar = Math.floor(this.step / 16) % 4, c = M.ch[bar], t = this.next, full = this.level > 0.5, r = M.root;
      if (full && s % 4 === 0) { this.tone(t, 45, 0.22, 'sine', 0.9, this.mus, 26); }
      if (full && s % 8 === 4) this.hiss(t, 0.16, 0.32, 1600, this.mus, 'bandpass');
      if (full && s % 2 === 0) this.hiss(t, 0.045, s % 4 === 2 ? 0.2 : 0.09, 8000, this.mus);
      if (full && [0, 3, 6, 8, 11, 14].includes(s)) this.tone(t, r - 24 + c[0], 0.2, 'sawtooth', 0.2, this.mus);
      if (s === 0) for (const n of c) this.tone(t, r - 12 + n, 60 / M.bpm * 4 * 0.98, 'triangle', full ? 0.1 : 0.14, this.mus);
      const ar = [0, 2, 1, 3, 2, 1, 3, 2]; if (full ? s % 2 === 0 : s % 4 === 0) this.tone(t, r + 12 + c[ar[(s / 2) % 8 | 0]], 0.2, M.wave, M.wave === 'sine' || M.wave === 'triangle' ? 0.14 : 0.045, this.send), this.tone(t, r + 12 + c[ar[(s / 2) % 8 | 0]], 0.16, M.wave, M.wave === 'sine' || M.wave === 'triangle' ? 0.13 : 0.04, this.mus);
      this.next += 60 / M.bpm / 4; this.step++;
    }
  }
  fx(n, k = 0) {
    const a = this.ac; if (!a || !this.on || a.state !== 'running') return; const t = a.currentTime, S = this.sfx, T = (m, l, ty, g, sl, d = 0) => this.tone(t + d, m, l, ty, g, S, sl);
    switch (n) {
      case 'lane': this.hiss(t, 0.12, 0.18, 1200, S, 'bandpass', 3200); break;
      case 'jump': T(58, 0.22, 'triangle', 0.35, 74); break;
      case 'land': this.hiss(t, 0.1, 0.35, 500, S, 'lowpass'); break;
      case 'roll': this.hiss(t, 0.35, 0.3, 700, S, 'bandpass', 260); break;
      case 'get': { const q = [0, 2, 4, 7, 9, 12, 14, 16, 19][Math.min(8, k)]; T(76 + q, 0.16, 'triangle', 0.35); T(88 + q, 0.22, 'sine', 0.2, 0, 0.05); break; }
      case 'pick': T(72 + k * 4, 0.09, 'sine', 0.25); break;
      case 'bump': T(48, 0.3, 'sawtooth', 0.35, 30); this.hiss(t, 0.22, 0.6, 900, S, 'lowpass'); break;
      case 'strong': [0, 4, 7, 12, 16, 19].forEach((x, i) => T(69 + x, 0.5, 'triangle', 0.32, 0, i * 0.055)); this.hiss(t, 0.7, 0.3, 3000, S, 'highpass'); break;
      case 'mixed': [0, 5, 3].forEach((x, i) => T(64 + x, 0.3, 'triangle', 0.35, 0, i * 0.11)); this.hiss(t, 0.4, 0.3, 1800, S, 'bandpass'); break;
      case 'weak': T(52, 0.9, 'sawtooth', 0.4, 33); T(58, 0.7, 'square', 0.16, 34); this.hiss(t, 0.6, 0.8, 1400, S, 'lowpass', 120); break;
      case 'world': this.hiss(t, 1.1, 0.35, 300, S, 'bandpass', 5000); T(45, 1.0, 'sine', 0.5, 57); break;
      case 'thunder': this.hiss(t, 1.8, 0.8, 420, S, 'lowpass', 60); break;
      case 'power': T(70, 0.8, 'sawtooth', 0.2, 28); break;
      case 'stamp': T(80, 0.08, 'square', 0.12); break;
      case 'win': [0, 4, 7, 12, 7, 12, 16, 24].forEach((x, i) => T(69 + x, 0.6, 'triangle', 0.3, 0, i * 0.12)); break;
      case 'boom': T(40, 0.5, 'sine', 0.5, 28); this.hiss(t, 0.7, 0.35, 2500, S, 'bandpass', 500); break;
      case 'rewind': T(40, 1.0, 'sawtooth', 0.2, 88); this.hiss(t, 1.0, 0.3, 400, S, 'bandpass', 6000); break;
    }
    if (navigator.vibrate && ['bump', 'weak'].includes(n)) try { navigator.vibrate(n === 'weak' ? [40, 40, 90] : 45); } catch {}
  }
}
