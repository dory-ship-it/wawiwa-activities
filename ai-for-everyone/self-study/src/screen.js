// Generic screen renderer: draws a screen from src/screens/layout.json (design) and content/aife.<lang>.json
// (words, images, media), then runs its layers, timeline, animations and triggers like the original.
import { svgFromCommandset } from './svg.js';
import { renderText } from './text.js';
import { playAnim } from './anim.js';
import { createCaptions } from './captions.js';
import { footer, smallLogo } from './components/footer.js';
import { nameField } from './components/name-field.js';
import { makeSlider } from './slider.js';
import { makeDragDrop } from './dragdrop.js';

const VOLUME = 0.75;

export const genericScreen = {
  render(screen, ctx, el) {
    const lay = ctx.layout.screens[screen.n];
    if (!lay) { el.textContent = `Screen ${screen.n}: no layout`; return {}; }
    const S = new ScreenInstance(screen, lay, ctx, el);
    S.build();
    return { mount: () => S.mount(), dispose: () => S.dispose(), inst: S };
  },
};

class ScreenInstance {
  constructor(screen, lay, ctx, el) {
    Object.assign(this, { screen, lay, ctx, el });
    this.nodes = new Map();   // id → { obj, wrap, visual, textBox, state, visited, layer }
    this.layers = new Map();  // id → { el, def, open }
    this.media = new Map();   // id → HTMLMediaElement
    this.tracks = new Map();  // id → { voice, own, enSrc }: the voice of the language on screen (see mediaSrc)
    this.timers = [];         // base timeline: { id, fn, remaining, started }, pausable with the narration
    this.anims = [];
    this.disposed = false;
    this.paused = false;
  }

  /* ---------- build ---------- */
  build() {
    const { lay, ctx, el } = this;
    el.style.background = lay.bg || '#fff';
    for (const obj of lay.objects) this.renderObject(obj, el, null);
    for (const [lid, L] of Object.entries(lay.layers)) {
      const lel = ctx.h('div', { class: 'layer', 'data-layer': lid });
      lel.style.display = 'none';
      for (const obj of L.objects) this.renderObject(obj, lel, lid);
      el.appendChild(lel);
      this.layers.set(lid, { el: lel, def: L, open: false });
    }
    // narration audio
    for (const [aid, a] of Object.entries(lay.audio || {})) {
      const src = this.screen.media?.[aid]?.src;
      if (!src) continue;
      const audio = ctx.h('audio', { preload: 'auto' });
      audio.src = ctx.asset(this.mediaSrc(aid, src, audio)); audio.volume = VOLUME;
      el.appendChild(audio);
      this.media.set(aid, audio);
      if (a.captions) this.captionsFor(audio, a.captions, aid);
    }
    // media the base timeline hides later (screen 3's avatar video plays over the goals, then goes):
    // marked so the text-fit pass leaves it alone while it shows
    for (const t of lay.timeline || []) for (const a of t.actions) if (a.hide) { const n = this.node(a.hide); if (n && ['video', 'image', 'web'].includes(n.obj.kind)) n.wrap.dataset.transient = '1'; }
    if (lay.dragdrop) this.dragdrop = makeDragDrop(this, lay.dragdrop);
  }

  /* The file a voice track plays in the language on screen. English: the original media. A language with
     voices of its own (Portuguese): its own audio, or its lip-synced video, when that exists ("own"); until
     then the English media. If its own file then fails to load, the English media takes over: the page
     never goes silent because a file is missing. */
  mediaSrc(id, enSrc, el) {
    const voice = this.ctx.voice(id);
    const t = { voice, own: !!(voice && voice.own && voice.src), enSrc };
    this.tracks.set(id, t);
    if (!t.own) return enSrc;
    el.addEventListener('error', () => {
      if (this.disposed || !t.own) return;
      t.own = false;
      const wanted = el.dataset.wanted === '1';
      el.src = this.ctx.asset(enSrc);
      if (this.captions) this.captions.setTimes(el, this.englishTimes(t));
      this.englishVoice = true;
      if (this.mounted) this.ctx.setCaptionsAvailable(!!this.hasCaptions, true);
      if (wanted) this.play(id);
    });
    return voice.src;
  }
  // the times of a track's cues in the English media (the Portuguese caption file carries the Portuguese ones)
  englishTimes(t) { return t.voice ? t.voice.cues.map(c => ({ start: c.enStart, end: c.enEnd })) : null; }

  captionsFor(mediaEl, trackId, mediaId) {
    if (!this.captions) { this.captions = createCaptions(this.ctx); this.hasCaptions = true; }
    const t = this.tracks.get(mediaId) || { voice: null, own: false };
    // a language with its own voices whose track still plays English: captions start on for this screen
    if (this.ctx.dubbed() && !t.own) this.englishVoice = true;
    this.captions.bind(mediaEl, this.ctx.asset(this.ctx.captionPath(trackId)), t.own ? null : this.englishTimes(t));
  }

  renderObject(obj, parent, layerId) {
    const { ctx, screen } = this;
    if (obj.kind === 'master') { parent.appendChild(smallLogo(ctx)); parent.appendChild(footer(ctx, ctx.content.footer.text)); return; }
    if (obj.kind === 'footer') { parent.appendChild(footer(ctx, ctx.content.footer.text)); return; }
    if (obj.container) return; // invisible holder of per-paragraph fragments
    const wrap = ctx.h('div', { class: 'obj', 'data-id': obj.id });
    wrap.style.cssText = `left:${obj.x}px;top:${obj.y}px;width:${obj.w}px;height:${obj.h}px;` + (obj.rot ? `transform:rotate(${obj.rot}deg);` : '') + (obj.alpha != null ? `opacity:${obj.alpha};` : '');
    if (obj.hidden) wrap.style.display = 'none';
    if (obj.mask) wrap.dataset.mask = '1'; // a background-coloured panel over a video: part of the background for the fit pass
    const node = { obj, wrap, layer: layerId, state: null, visited: false, hover: false, down: false };
    this.nodes.set(obj.id, node);

    switch (obj.kind) {
      case 'group': for (const c of obj.children || []) this.renderObject(c, wrap, layerId); break;
      case 'image': {
        const im = screen.images?.[obj.id];
        if (im) wrap.appendChild(ctx.h('img', { src: ctx.asset(im.src), alt: im.alt || '', draggable: 'false' }));
        break;
      }
      case 'shape': this.paintShape(node); break;
      case 'video': {
        const m = screen.media?.[obj.id] || {};
        const v = ctx.h('video', { playsinline: true, preload: 'auto', poster: m.poster ? ctx.asset(m.poster) : null, 'aria-label': m.alt || 'Video' });
        if (obj.video?.controls) v.controls = true;
        if (obj.video?.loop) v.loop = true;
        v.src = ctx.asset(this.mediaSrc(obj.id, m.src, v)); v.volume = VOLUME;
        wrap.appendChild(v);
        this.media.set(obj.id, v);
        if (obj.video?.captions) this.captionsFor(v, obj.video.captions, obj.id);
        if (!obj.on?.click) obj.on = { ...(obj.on || {}), click: [{ toggle: obj.id }] };
        break;
      }
      case 'web': {
        const yt = screen.links?.[obj.id]?.youtube;
        if (yt) wrap.appendChild(ctx.h('iframe', { src: `https://www.youtube-nocookie.com/embed/${yt}`, title: ctx.T('YouTube video'), allow: 'accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture', referrerpolicy: 'strict-origin-when-cross-origin', allowfullscreen: true, loading: 'lazy' }));
        break;
      }
      case 'input': {
        const nf = screen.nameField || { placeholder: screen.text?.[obj.id]?.placeholder || '', fontSize: obj.input?.size || 24 };
        const input = nameField(ctx, { x: 0, y: 0, w: obj.w, h: obj.h, placeholder: nf.placeholder, fontSize: nf.fontSize });
        input.style.fontFamily = `var(--font-${obj.input?.font || 'calibri-bold'})`;
        input.style.color = obj.input?.color || '#fff';
        wrap.appendChild(input);
        break;
      }
      case 'slider': makeSlider(this, node); break;
      default: break;
    }

    if (obj.on?.click || obj.button) this.makeInteractive(node);
    parent.appendChild(wrap);
  }

  // shape = vector art (from paths.js) + optional text; redrawn when its state changes
  paintShape(node) {
    const { obj, wrap } = node;
    const { ctx, screen } = this;
    if (node.visual) node.visual.remove();
    if (node.textBox) node.textBox.remove();
    const pr = this.visualFor(node);
    if (obj.box) {
      const b = obj.box;
      wrap.style.background = b.fill || 'transparent';
      wrap.style.border = b.stroke ? `${b.strokeWidth || 1}px solid ${b.stroke}` : '';
      wrap.style.borderRadius = (b.radius || 0) + 'px';
      wrap.style.boxSizing = 'border-box';
      if (b.shadow) wrap.classList.add('box-shadow');
    }
    if (pr != null) {
      const cs = ctx.paths.Lib['commandset-' + pr];
      const im = screen.images?.[obj.id];
      const image = im ? { url: ctx.asset(im.src), w: obj.img?.w || obj.w * 2, h: obj.img?.h || obj.h * 2 } : null;
      node.visual = svgFromCommandset(cs, { w: obj.w, h: obj.h, image });
      wrap.insertBefore(node.visual, wrap.firstChild);
    }
    if (obj.text) {
      const alt = node.state && obj.textStates?.[node.state];
      const style = alt || obj.text;
      let paras = alt ? screen.text?.[obj.id + '@' + node.state] : screen.text?.[obj.id];
      if (!alt && obj.textRef) { const full = screen.text?.[obj.textRef.key] || []; paras = full.slice(obj.textRef.from, obj.textRef.from + obj.textRef.count); }
      node.textBox = renderText(style, paras || [], ctx);
      wrap.appendChild(node.textBox);
    }
  }

  visualFor(node) {
    const { obj } = node;
    const st = obj.states || {};
    const cands = [];
    const v = node.visited ? 'Visited' : null;
    if (node.down) cands.push(v && `Hover_Down_${v}`, 'Hover_Down', v && `Down_${v}`, 'Down');
    else if (node.hover) cands.push(v && `Hover_${v}`, 'Hover');
    if (node.state && node.state !== '_default') cands.unshift(node.state);
    if (v) cands.push(v);
    for (const c of cands) if (c && st[c] != null) return st[c];
    return obj.svg;
  }

  makeInteractive(node) {
    const { wrap, obj } = node;
    wrap.classList.add('hot');
    wrap.setAttribute('role', 'button'); wrap.tabIndex = 0;
    if (obj.alt) wrap.setAttribute('aria-label', obj.alt);
    else if (obj.text && this.screen.text?.[obj.id]) wrap.setAttribute('aria-label', this.screen.text[obj.id].map(p => p.runs.map(r => r.t).join('')).join(' ').trim() || obj.id);
    const repaint = () => { if (obj.kind === 'shape' && obj.states) this.paintShape(node); };
    wrap.addEventListener('pointerenter', () => { node.hover = true; repaint(); });
    wrap.addEventListener('pointerleave', () => { node.hover = false; node.down = false; repaint(); });
    wrap.addEventListener('pointerdown', () => { node.down = true; repaint(); });
    wrap.addEventListener('pointerup', () => { node.down = false; repaint(); });
    const fire = (e) => {
      if (e.target.closest && e.target.closest('input, a, iframe')) return;
      if (obj.visitable) node.visited = true;
      this.run(obj.on?.click || [], node, { userClick: true });
      repaint();
    };
    wrap.addEventListener('click', fire);
    wrap.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fire(e); } });
  }

  /* ---------- actions ---------- */
  run(actions, from, opts = {}) {
    for (let i = 0; i < actions.length; i++) {
      const a = actions[i];
      if (a.show) this.show(a.show, a.anim);
      else if (a.reset === 'dragdrop') { this.dragdrop?.reset(); }
      else if (a.hide) this.hide(a.hide, a.anim);
      else if (a.showLayer) this.showLayer(a.showLayer === 'self' ? from?.layer : a.showLayer, a.hideOthers);
      else if (a.hideLayer) this.hideLayer(a.hideLayer === 'self' ? from?.layer : a.hideLayer);
      else if (a.play) { const m = this.media.get(a.play); if (opts.userClick && m && !m.paused) m.pause(); else this.play(a.play); }
      else if (a.pause) this.pause(a.pause === '_this' ? from?.obj.id : a.pause);
      else if (a.seek) { const m = this.media.get(a.seek); if (m) m.currentTime = 0; }
      else if (a.toggle) { const m = this.media.get(a.toggle); if (m) { m.paused ? this.play(a.toggle) : m.pause(); } }
      else if (a.openUrl) window.open(a.openUrl, '_blank', 'noopener');
      else if (a.goto !== undefined) { if (a.goto === 'next') this.ctx.next(); else if (a.goto === 'prev') this.ctx.prev(); else this.ctx.go(a.goto - 1); }
      else if (a.setState) {
        const next = actions[i + 1];
        if (next?.toggleBack && next.toggleBack.id === a.setState.id) { this.toggleState(a.setState.id, a.setState.state); i++; }
        else this.setState(a.setState.id, a.setState.state);
      }
      else if (a.toggleBack) this.toggleState(a.toggleBack.id, a.toggleBack.state);
    }
  }

  node(id) { return this.nodes.get(id.split('.').pop()); }

  show(id, animName) {
    const n = this.node(id); if (!n) return;
    n.wrap.style.display = '';
    const a = animName && n.obj.anims?.[animName];
    if (a) {
      const an = playAnim(n.wrap, a, { x: n.obj.x, y: n.obj.y });
      if (an) { this.anims.push(an); an.addEventListener('finish', () => this.ctx.refit()); if (n.obj.on?.animEnd) an.onfinish = () => this.run(n.obj.on.animEnd, n); }
    }
    if (n.obj.on?.shown) this.run(n.obj.on.shown, n);
    this.ctx.refit();
  }
  hide(id, animName) {
    const n = this.node(id); if (!n) return;
    const a = animName && n.obj.anims?.[animName];
    if (a) {
      const an = playAnim(n.wrap, a, { x: n.obj.x, y: n.obj.y }, a.type !== 'alpha');
      if (an) { this.anims.push(an); an.onfinish = () => { n.wrap.style.display = 'none'; an.cancel(); this.ctx.refit(); }; return; }
    }
    n.wrap.style.display = 'none';
    this.ctx.refit();
  }
  setState(id, state) {
    const n = this.node(id); if (!n) return;
    n.state = state === '_default' ? null : state;
    if (n.obj.kind === 'shape') this.paintShape(n);
    n.wrap.dataset.state = n.state || '';
    this.ctx.refit();
  }
  toggleState(id, state) {
    const n = this.node(id); if (!n) return;
    this.setState(id, n.state === state ? '_default' : state);
  }
  showLayer(id, hideOthers) {
    const L = this.layers.get(id); if (!L) return;
    if (hideOthers && hideOthers !== 'never') for (const [lid, o] of this.layers) if (lid !== id && o.open) this.hideLayer(lid);
    L.el.style.display = ''; L.open = true;
    this.run(L.def.onOpen || [], null);
    this.schedule(L.def.timeline || [], L);
    const first = L.el.querySelector('.hot'); if (first) first.focus({ preventScroll: true });
    this.ctx.refit();
  }
  hideLayer(id) {
    const L = this.layers.get(id); if (!L) return;
    L.el.style.display = 'none'; L.open = false;
    for (const t of L.timers || []) clearTimeout(t);
    L.timers = [];
    this.ctx.refit();
  }
  play(id) {
    const m = this.media.get(id); if (!m) return;
    m.volume = VOLUME;
    m.dataset.wanted = '1'; // if its file fails to load, the English media starts in its place (see mediaSrc)
    m.play().catch(() => { /* no gesture yet: the learner can click to play */ });
  }
  pause(id) { const m = this.media.get(id); if (m) { delete m.dataset.wanted; m.pause(); } }

  /* The base timeline in the language on screen. The original's times follow the English voice (a bullet
     appears as it is said). Where a track plays this language's own media, the events that fall while it
     speaks move with it: piecewise-linearly from the English cue starts to this language's cue starts, and
     after its last cue by the difference between where the two voices stop. Nothing changes in English,
     nor for a track that still plays the English media. */
  retime(timeline) {
    const segs = [];
    for (const [id, t] of this.tracks) {
      if (!t.own || !t.voice?.cues?.length) continue;
      const n = this.nodes.get(id);
      const played = timeline.find(e => e.actions.some(a => a.play === id));
      const start = played ? played.t : (n?.obj.kind === 'video' && n.obj.video?.autoplay && !n.obj.hidden ? 0 : null);
      if (start === null) continue; // started by a click: nothing on the base timeline follows it
      segs.push({ start, cues: t.voice.cues });
    }
    if (!segs.length) return timeline;
    segs.sort((a, b) => a.start - b.start);
    const within = (cues) => {
      const xs = [0], ys = [0];
      const add = (x, y) => { if (x > xs[xs.length - 1] && y >= ys[ys.length - 1]) { xs.push(x); ys.push(y); } };
      for (const c of cues) add(c.enStart, c.ptStart);
      const last = cues[cues.length - 1]; add(last.enEnd, last.ptEnd);
      return (t) => {
        const k = xs.length - 1;
        if (t >= xs[k]) return t + (ys[k] - xs[k]);
        let i = 0; while (t >= xs[i + 1]) i++;
        return ys[i] + (t - xs[i]) * (ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]);
      };
    };
    let F = (t) => t;
    for (const s of segs) { const before = F, at = before(s.start), g = within(s.cues); F = (t) => (t < s.start ? before(t) : at + g(t - s.start)); }
    return timeline.map(e => ({ ...e, t: Math.max(0, Math.round(F(e.t))) }));
  }

  schedule(timeline, layer) {
    for (const entry of timeline) {
      if (entry.t <= 0) { this.run(entry.actions, null); continue; }
      const fn = () => { if (!this.disposed) this.run(entry.actions, null); };
      if (layer) (layer.timers = layer.timers || []).push(setTimeout(fn, entry.t));
      else { const p = { fn, remaining: entry.t, id: 0, started: 0 }; this.timers.push(p); if (!this.paused) this.arm(p); }
    }
  }
  arm(p) { p.started = performance.now(); p.id = setTimeout(() => { this.timers = this.timers.filter(x => x !== p); p.fn(); }, p.remaining); }
  // the base timeline holds while the narration is paused, so bullets keep step with the voice
  pauseTimeline() {
    if (this.paused) return;
    this.paused = true;
    for (const p of this.timers) { clearTimeout(p.id); p.remaining = Math.max(0, p.remaining - (performance.now() - p.started)); }
  }
  resumeTimeline() {
    if (!this.paused) return;
    this.paused = false;
    for (const p of this.timers) this.arm(p);
  }
  // the speaker's "play" when nothing has started: the original's own starter (slide 14's "Generate with AI"
  // button shows the poem and reads it), else the first narration track that is on screen
  startNarration(ids) {
    for (const id of ids) {
      const starter = [...this.nodes.values()].find(n => n.obj.on?.click?.some(a => a.play === id));
      if (starter) { this.run(starter.obj.on.click, starter, {}); return; }
    }
    const onStage = ids.filter(id => { const m = this.media.get(id); return m && (m.tagName === 'AUDIO' || m.getClientRects().length > 0); });
    const id = onStage[0] || ids[ids.length - 1];
    const m = this.media.get(id); if (!m) return;
    m.currentTime = 0;
    this.play(id);
  }

  /* ---------- lifecycle ---------- */
  mount() {
    const { ctx, lay } = this;
    this.mounted = true;
    ctx.setCaptionsAvailable(!!this.hasCaptions, !!this.englishVoice);
    // narration control (fix 3): the screen's narrated media, listed from the original slide data
    const ids = lay.narration || [];
    const list = ids.map(id => this.media.get(id)).filter(Boolean);
    if (list.length) ctx.narration.set(list, { start: () => this.startNarration(ids), pauseTimeline: () => this.pauseTimeline(), resumeTimeline: () => this.resumeTimeline() });
    // autoplaying videos start with the screen
    for (const [id, n] of this.nodes) if (n.obj.kind === 'video' && n.obj.video?.autoplay && !n.obj.hidden) this.play(id);
    this.timeline = this.retime(lay.timeline || []);
    this.schedule(this.timeline, null);
    if (this.dragdrop) this.dragdrop.mount();
  }
  dispose() {
    this.disposed = true;
    for (const p of this.timers) clearTimeout(p.id);
    this.timers = [];
    for (const L of this.layers.values()) for (const t of L.timers || []) clearTimeout(t);
    for (const a of this.anims) { try { a.cancel(); } catch { /* finished */ } }
    for (const m of this.media.values()) { try { m.pause(); m.removeAttribute('src'); m.load(); } catch { /* ignore */ } }
    if (this.captions) this.captions.dispose();
    if (this.dragdrop) this.dragdrop.dispose();
    this.ctx.narration.clear();
    this.ctx.setCaptionsAvailable(false);
    this.ctx.setSubmit(null);
  }
}
