// voices: "a scene, not a form" (first built for EAI M2 L3 G1, kit 0.2.9). Choose it when the learner sorts people or
// what they say (roles, stakeholders, objections): the decision happens inside a scene of the case. The real photo
// fills the stage, a name tag over each person; one person speaks at a time (their bubble lights with the line and a
// play / stop button when it has audio, a ring sits on their face, the room dims). The learner sorts what is said into one
// of the roles (screen.roles: any two, or more); one try per line, the feedback card says why. Repeat with variety and
// one twist (the same person in two roles: the role follows what is said). After the lines, a sentence with two
// blanks uses the answers (pitch). Tracking: [0] the lines' roles, one graded matching ("1.pain,2.funds,..."); [1]
// the sentence, graded.
// Content: people [{ id, name, role, tag: [x, y], head: [x, y] }] (stage px), sound { play, stop } (the button's name, optional), lines [{ who, text, audio, role,
// bubble: [x, y], tail, feedback: { correct, wrong } }], roles { <roleId>: label } (two or more; lines[].role names one), nextVoice, pitch { before, mid, after,
// blanks: [{ id, answer, label }], check, feedback: { correct, wrong } }.
import { h, reducedMotion } from '../util.js?v=8870b8e8';
import { layout } from '../templates/stage.js?v=8870b8e8';
import { checkButton } from '../templates/decision.js?v=8870b8e8';

// The content positions are points on the meeting photo, measured in a 1280 x 720 window where the photo covers the
// whole stage. (Noy, 30 Nov 2026: "the ring does not find the speaker again") In a window that is not 16:9 the photo
// covers the stage differently, so every tag, the ring and the bubble are placed on the photo as it is drawn now:
// the point's share of the photo (x / 1280, y / 720), on the photo's rendered box, in the scene's own px.
const REF_W = 1280, REF_H = 720;
let photoBox = null; // { ix, iy, iw, ih, ox, oy, k }: the photo's box on screen, the scene's origin and scale
const placed = new Set();
const pos = (el) => {
  const [x, y] = el._xy;
  if (!photoBox) { el.style.left = x + 'px'; el.style.top = (y - 80.64) + 'px'; return; }
  const { ix, iy, iw, ih, ox, oy, k } = photoBox;
  el.style.left = (ix + (x / REF_W) * iw - ox) / k + 'px';
  // (the speech bubble never goes under the top bar when the photo is cropped at the top)
  el.style.top = Math.max(el.classList.contains('w-vc-bubble') ? 8 : -1e9, (iy + (y / REF_H) * ih - oy) / k) + 'px';
};
const at = (el, xy) => { el._xy = xy; placed.add(el); pos(el); return el; };

export const voices = {
  scene: () => 'focus',
  mount(ctx) {
    const { screen, ui, zones } = ctx;
    const still = reducedMotion() || ctx.revisit;
    placed.clear(); photoBox = null;
    const P = Object.fromEntries(screen.people.map((p) => [p.id, p]));
    const tags = Object.fromEntries(screen.people.map((p) => [p.id, at(h('span', { class: 'w-vc-tag' }, h('b', {}, p.name), ' · ' + p.role, h('span', { class: 'w-vc-role', hidden: true })), p.tag)]));
    const ring = h('span', { class: 'w-vc-ring', 'aria-hidden': 'true' });
    const who = h('span', { class: 'w-vc-who' });
    const audio = h('audio', { preload: 'none' });
    const play = h('button', { class: 'w-vc-play', type: 'button', 'aria-label': ui.buttons.play });
    const wave = h('span', { class: 'w-vc-wave', 'aria-hidden': 'true' });
    const sound = h('span', { class: 'w-vc-sound' }, play, wave);
    const said = h('p', { class: 'w-vc-line' });
    const bubble = h('div', { class: 'w-vc-bubble', role: 'group', 'aria-live': 'polite' }, who, sound, said);
    // kit 0.3.36 (Noy on EAI M4 L3 B4, 27 Dec 2026): one button, a play or a stop icon, no word on it; the words
    // (screen.sound.play / .stop, or the kit's) are its name for a screen reader
    const W = { play: screen.sound?.play || ui.buttons.play, stop: screen.sound?.stop || ui.voices.stop };
    const paintPlay = () => { const on = !audio.paused && !audio.ended; sound.dataset.playing = String(on); play.dataset.on = String(on); play.setAttribute('aria-label', on ? W.stop : W.play); };
    play.addEventListener('click', () => { if (audio.paused || audio.ended) { audio.currentTime = 0; audio.play().catch(() => {}); } else { audio.pause(); audio.currentTime = 0; } });
    ['play', 'pause', 'ended', 'emptied'].forEach((e) => audio.addEventListener(e, paintPlay));
    // the roles to sort each line into: every key of screen.roles is a role id, its value the button's label
    const roleBtns = Object.entries(screen.roles).map(([id, label]) => h('button', { class: 'w-vc-role-btn', type: 'button', dataset: { role: id } }, label));
    const roles = h('div', { class: 'w-vc-roles', role: 'group', 'aria-labelledby': 'w-instruction' }, roleBtns);
    const dots = h('div', { class: 'w-vc-dots', 'aria-hidden': 'true' }, screen.lines.map(() => h('i')));
    const panel = h('div', { class: 'w-vc-panel' }, zones.instruction, roles, dots, h('div', { class: 'w-vc-band' }, zones.band));
    const scene = h('div', { class: 'w-vc' }, Object.values(tags), ring, bubble, panel);
    layout(ctx, 'voices', scene);
    // the photo's rendered box: the ground covers the stage (object-fit cover at the photo's position)
    const [px, py] = String(screen.photo?.position || '50% 50%').split(/\s+/).map((v) => parseFloat(v) / 100);
    const img = new Image();
    const measure = () => {
      const g = document.querySelector('.w-g-full') || document.querySelector('.w-scene');
      if (!g || !img.naturalWidth || !scene.offsetWidth) return;
      const r = g.getBoundingClientRect(), s = scene.getBoundingClientRect(), k = s.width / scene.offsetWidth;
      // the photo zooms in on arrival (w-push): its box is taken at its final size, or the ring lands beside the face (kit 0.3.31)
      const w = g.offsetWidth * k, hh = g.offsetHeight * k;
      const b = { width: w, height: hh, left: r.left + (r.width - w) / 2, top: r.top + (r.height - hh) / 2 };
      const a = img.naturalWidth / img.naturalHeight;
      let iw, ih, ix, iy;
      if (b.width / b.height > a) { iw = b.width; ih = b.width / a; ix = b.left; iy = b.top + (b.height - ih) * (isNaN(py) ? 0.5 : py); }
      else { ih = b.height; iw = b.height * a; iy = b.top; ix = b.left + (b.width - iw) * (isNaN(px) ? 0.5 : px); }
      photoBox = { ix, iy, iw, ih, ox: s.left, oy: s.top, k };
      ring.style.setProperty('--fit', String(iw / REF_W / photoBox.k));
      placed.forEach(pos);
    };
    img.addEventListener('load', measure);
    img.src = screen.photo?.src || '';
    window.addEventListener('resize', measure);
    requestAnimationFrame(measure);
    zones.setHintVisible(false);
    zones.setFeedback({ state: 'hint', text: screen.hint });

    const picks = [];
    let i = 0;
    const paintDots = () => [...dots.children].forEach((d, k) => { d.dataset.state = k < i ? 'done' : k === i ? 'now' : ''; });
    const speak = () => {
      const l = screen.lines[i], p = P[l.who];
      Object.entries(tags).forEach(([id, t]) => { t.dataset.speaking = String(id === l.who); });
      who.replaceChildren(h('b', {}, p.name), ' · ' + p.role);
      said.textContent = '"' + l.text + '"';
      sound.hidden = !l.audio;
      if (l.audio) audio.src = l.audio;
      at(bubble, l.bubble); bubble.style.setProperty('--tail', l.tail + 'px');
      at(ring, p.head); ring.style.setProperty('--r', `calc(${p.ring || 140}px * var(--fit, 1))`);
      // round 4 (26 Nov 2026, Noy: "are we meant to hear it? the ring does not mark who speaks"): the line plays as it
      // arrives (after the first, a click on Next voice started it); the ring sits on the speaker's face, sized to it,
      // and the rest of the room dims (CSS), so the speaker is unmistakable. The play button replays the line.
      if (l.audio && i > 0 && !still) { audio.currentTime = 0; audio.play().catch(() => {}); }
      if (!still) { bubble.classList.remove('w-vc-pop'); void bubble.offsetWidth; bubble.classList.add('w-vc-pop'); }
      roleBtns.forEach((b) => { b.disabled = false; b.dataset.result = ''; });
      panel.dataset.answered = 'false';
      paintDots();
    };
    const judge = (role, focus = true) => {
      const l = screen.lines[i];
      const right = role === l.role;
      if (!ctx.revisit) picks.push(`${i + 1}.${role}`);
      roleBtns.forEach((b) => { b.disabled = true; b.dataset.result = b.dataset.role === l.role ? 'correct' : b.dataset.role === role ? 'wrong' : ''; });
      panel.dataset.answered = 'true'; // round 4: the feedback beside the two choices, so the panel does not grow over the faces
      // (no role tag stays on the person: Sarah speaks twice, once funding and once feeling a pain; the role belongs
      // to what is said)
      const last = i === screen.lines.length - 1;
      const next = { id: 'nextVoice', label: last ? screen.pitchButton : screen.nextVoice, onClick: () => { audio.pause(); i++; if (last) pitch(); else { zones.setFeedback({ state: 'hint', text: screen.hint }); speak(); if (ctx.revisit) again(true); else roleBtns[0].focus(); } } };
      zones.setFeedback(right ? { state: 'correct', text: l.feedback.correct, actions: [next] } : { state: 'wrong', verdict: ui.feedback.revealed, text: l.feedback.wrong, actions: [next] });
      if (last && !ctx.revisit) ctx.answer({ trackingId: screen.tracking[0].id, response: picks.join(','), result: picks.every((x, k) => x.endsWith('.' + screen.lines[k].role)) ? 'correct' : 'wrong' });
      if (focus) zones.band.querySelector('[data-action="nextVoice"]')?.focus();
    };
    // kit 0.3.33: coming back goes through the voices again, each with the learner's own first answer ("1.pain,2.funds,...")
    const sent = ctx.revisit ? Object.fromEntries(String(ctx.firstAnswer?.(screen.tracking[0].id)?.response || '').split(',').map((x) => x.split('.'))) : {};
    const again = (focus) => judge(sent[i + 1] || screen.lines[i].role, focus);
    roleBtns.forEach((b) => b.addEventListener('click', () => judge(b.dataset.role)));

    // the executive sentence, after the six lines
    function pitch() {
      i = screen.lines.length; paintDots();
      bubble.hidden = true; ring.hidden = true; roles.hidden = true; dots.hidden = true;
      const pc = screen.pitch;
      if (screen.tracking[1]) ctx.scoreOf?.(screen.tracking[1].id); // (the sentence may be a practice when the lines count)
      const sel = (b) => h('select', { class: 'w-vc-select', 'aria-label': b.label, dataset: { blank: b.id } }, h('option', { value: '' }, b.label), screen.people.map((p) => h('option', { value: p.id }, p.name)));
      const s1 = sel(pc.blanks[0]), s2 = sel(pc.blanks[1]);
      const sentence = h('p', { class: 'w-vc-pitch' }, pc.before, ' ', s1, ' ', pc.mid, ' ', s2, pc.after);
      zones.instruction.textContent = pc.instruction;
      const check = checkButton(ui, ui.buttons.check, () => commit(true), ui.checkWhy.one);
      const sync = () => { check.disabled = !(s1.value && s2.value); };
      [s1, s2].forEach((s) => s.addEventListener('change', sync));
      panel.classList.add('w-vc-panel-pitch');
      panel.dataset.answered = 'false';
      // student review (30 Nov 2026): slide 13's two reasons for the Pain Owner, over the deck's sentence
      zones.instruction.after(...(pc.note ? [h('p', { class: 'w-vc-note' }, pc.note)] : []), sentence);
      zones.setFeedback({ state: 'hint', text: screen.hint });
      zones.setTool(check);
      sync();
      // tries (Noy, 29 Nov 2026, DECISIONS.md): a choice gets one try; a wrong pick shows the right pair and why
      function commit(focus) {
        const ok = s1.value === pc.blanks[0].answer && s2.value === pc.blanks[1].answer;
        if (!ctx.revisit) ctx.answer({ trackingId: screen.tracking[1].id, response: `${s1.value},${s2.value}`, result: ok ? 'correct' : 'wrong' });
        [s1, s2].forEach((s) => { s.disabled = true; });
        if (!ok) { s1.value = pc.blanks[0].answer; s2.value = pc.blanks[1].answer; }
        zones.setTool();
        zones.setFeedback(ok ? { state: 'correct', text: pc.feedback.correct } : { state: 'wrong', verdict: ui.feedback.revealed, text: pc.feedback.wrong });
        ctx.complete();
        ctx.unlockNext({ focus });
      }
      if (ctx.revisit) {
        const a = String(ctx.firstAnswer?.(screen.tracking[1]?.id)?.response || '').split(',');
        s1.value = a[0] || pc.blanks[0].answer; s2.value = a[1] || pc.blanks[1].answer; commit(true); // (reached by its button: the focus moves on to Next)
      } else s1.focus();
    }

    // the hand, on arrival: it points at the two choices (it presses nothing)
    if (!ctx.revisit) ctx.ghost({ type: 'choice', steps: () => [{ el: roles, hold: 900 }] });
    ctx.scoreOf?.(screen.tracking[0].id);
    if (ctx.revisit) { speak(); again(false); ctx.unlockNext({ focus: false }); }
    else { speak(); ctx.need(ui.footer.need.voices); }
    return { unmount() { audio.pause(); window.removeEventListener('resize', measure); placed.clear(); photoBox = null; } };
  },
};
