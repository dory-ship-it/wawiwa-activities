// cfoRoom: three hard questions from the CFO, in her own voice (EAI M2 L5 E0; slide 13's note: "the mock-CFO challenge is
// the most valuable part of the lesson"; slide 8's question; slide 6's change management; L6's "every ROI number against
// the source data"). Noy, 6 Dec 2026: the plain question screen "looks strange, what goes on the left?", and the lesson
// needs a game. A scene: at the left Sarah at the meeting table (the cast photo, cropped on her), her question in a
// speech bubble with play; at the right the answers, Check, the feedback card and a credibility meter (one light per
// question). One try per question (choice rule): after Check Sarah answers back in her bubble (her voice), the meter
// light shows how it went, the card says why. After the third, her closing line and Next. Each question is one graded
// choice, scored. Coming back: from the first question, each with the learner's own answer, the meter as it was.
// Content: person { name, role }, portrait { src, focus [x, y] on 1280 x 720, zoom }, label, context, instruction,
// meterLabel, progress ("Question {i} of {n}"), rounds [{ ask, audio, options [{ id, label, correct }], reply { correct
// { text, audio }, wrong { text, audio } }, feedback { correct, wrong }, trackingId }], close { high, low } (her last line,
// by score: high when at least two are right), nextQuestion.
import { h, reducedMotion } from '../src/util.js?v=e07da36e';
import { glyph } from '../src/icons.js?v=e07da36e';
import { layout, arrowNav } from '../src/templates/stage.js?v=e07da36e';
import { checkButton } from '../src/templates/decision.js?v=e07da36e';

export const cfoRoom = {
  scene: () => 'focus',
  mount(ctx) {
    const { screen, ui, zones } = ctx;
    const R = screen.rounds;
    const still = reducedMotion() || ctx.revisit;
    let i = 0, pick = -1, answered = false;
    const results = [];

    // the portrait: the cast photo zoomed on Sarah (CSSOM only: the CSP blocks style attributes)
    const pt = screen.portrait;
    const photo = h('div', { class: 'm-cr-photo', 'aria-hidden': 'true' });
    photo.style.setProperty('background-image', `url("${pt.src}")`);
    photo.style.setProperty('background-size', `${pt.zoom * 100}% auto`);
    const fx = pt.focus[0] / 1280, fy = pt.focus[1] / 720;
    photo.style.setProperty('background-position', `${Math.max(0, Math.min(100, (fx * pt.zoom - 0.5) / (pt.zoom - 1) * 100))}% ${Math.max(0, Math.min(100, (fy * pt.zoom - 0.45) / (pt.zoom - 1) * 100))}%`);
    const nameTag = h('p', { class: 'm-cr-name' }, h('b', {}, screen.person.name), ' · ' + screen.person.role);
    const audio = h('audio', { preload: 'none' });
    const play = h('button', { class: 'm-cr-play', type: 'button', 'aria-label': ui.buttons.play }, glyph('watch', { size: 20 }));
    const wave = h('span', { class: 'm-cr-wave', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'), h('i'));
    const said = h('p', { class: 'm-cr-said' });
    const bubble = h('div', { class: 'm-cr-bubble', role: 'group', 'aria-live': 'polite', 'aria-label': screen.person.name }, h('span', { class: 'm-cr-sound' }, play, wave), said);
    play.addEventListener('click', () => { audio.currentTime = 0; audio.play().catch(() => {}); });
    audio.addEventListener('play', () => { bubble.dataset.playing = 'true'; });
    ['pause', 'ended'].forEach((e) => audio.addEventListener(e, () => { bubble.dataset.playing = 'false'; }));
    const say = (text, src, autoplay) => {
      said.textContent = text; play.hidden = !src; audio.pause();
      if (src) { audio.src = src; if (autoplay && !still) { audio.currentTime = 0; audio.play().catch(() => {}); } }
      bubble.classList.remove('m-cr-pop'); void bubble.offsetWidth; bubble.classList.add('m-cr-pop');
    };
    const room = h('div', { class: 'm-cr-room' }, photo, nameTag, bubble);

    // the panel: progress and meter, the heading, the answers, Check / Next question, the band
    const lights = R.map(() => h('i', { dataset: { state: '' } }));
    const meter = h('p', { class: 'm-cr-meter' }, h('span', {}, screen.meterLabel), h('span', { class: 'm-cr-lights', 'aria-hidden': 'true' }, lights));
    const meterSr = h('span', { class: 'w-sr-only', 'aria-live': 'polite' });
    const prog = h('p', { class: 'm-cr-prog' });
    const askLine = h('p', { class: 'm-cr-ask' });
    const opts = h('div', { class: 'm-cr-opts', role: 'radiogroup', 'aria-labelledby': 'w-instruction' });
    // Next question stands inside the feedback, at the card's foot (one feedback look for all, 30 Dec 2026)
    const nextQ = () => ({ id: 'nextRound', label: screen.nextQuestion || ui.buttons.nextQuestion || 'Next question', onClick: () => { i += 1; if (ctx.revisit) replay(true); else showRound(true, true); } });
    const nextBtn = () => zones.band.querySelector('[data-action="nextRound"]');
    const check = checkButton(ui, ui.buttons.check, () => commit(), ui.checkWhy?.one);
    // kit 0.3.5 frame (13 Dec 2026): one light panel (the head, the answers, Check, the feedback card at its foot) with the
    // room beside it as the aside; Sarah's question line sits under the h1 in the panel's head
    const sh = ctx.shell({ name: 'cfoRoom', panel: 'light', aside: room, feedback: true,
      head: {},
      body: [h('div', { class: 'm-cr-top' }, prog, meter, meterSr), opts, h('div', { class: 'm-cr-actions' }, check)] });
    sh.head.querySelector('.w-head-text').insertBefore(askLine, zones.instruction.nextSibling);
    sh.panel.classList.add('m-cr-panel');
    zones.setHintVisible(false);

    let btns = [];
    const paint = () => { btns.forEach((b, k) => b.setAttribute('aria-checked', String(k === pick))); check.disabled = pick < 0 || answered; };
    function showRound(focus, autoplay) {
      const r = R[i];
      answered = false; pick = -1;
      prog.textContent = screen.progress.replace('{i}', i + 1).replace('{n}', R.length);
      btns = r.options.map((o, k) => {
        const b = h('button', { class: 'm-cr-opt', type: 'button', role: 'radio', 'aria-checked': 'false', dataset: { id: o.id } },
          h('span', { class: 'm-cr-radio', 'aria-hidden': 'true' }), h('span', {}, o.label));
        b.addEventListener('click', () => { if (answered) return; pick = k; paint(); });
        return b;
      });
      opts.replaceChildren(...btns);
      arrowNav(opts, { selector: '.m-cr-opt' });
      check.hidden = false;
      zones.setFeedback({ state: 'hint', text: screen.hint });
      askLine.textContent = screen.askPrefix ? screen.askPrefix + ' ' + r.ask : r.ask;
      say(r.ask, r.audio, autoplay);
      paint();
      if (focus) btns[0].focus({ preventScroll: true });
    }
    function commit() {
      if (pick < 0 || answered) return;
      const r = R[i], o = r.options[pick];
      ctx.answer({ trackingId: r.trackingId, response: o.id, result: o.correct ? 'correct' : 'wrong' });
      settle(true);
    }
    function settle(live) {
      const r = R[i], right = !!r.options[pick].correct;
      answered = true; results.push(right);
      btns.forEach((b, k) => { b.disabled = true; const t = (x) => b.append(h('small', { class: 'm-rt-tag' }, x)); if (r.options[k].correct) { b.dataset.state = 'correct'; t(ui.answerTags?.right || 'Right answer'); } else if (k === pick) { b.dataset.state = 'wrong'; t(ui.answerTags?.yours || 'Your answer'); } });
      lights[i].dataset.state = right ? 'up' : 'down';
      meterSr.textContent = `${screen.meterLabel}: ${results.filter(Boolean).length} / ${R.length}`;
      zones.setFeedback({ state: right ? 'correct' : 'wrong', ...(right ? {} : { verdict: ui.feedback.revealed }), text: right ? r.feedback.correct : r.feedback.wrong, actions: i < R.length - 1 ? [nextQ()] : [] });
      const rep = right ? r.reply.correct : r.reply.wrong;
      say(rep.text, rep.audio, true);
      check.hidden = true; paint();
      if (i < R.length - 1) { if (live) nextBtn()?.focus({ preventScroll: true }); }
      else finish(live);
    }
    function replay(focus) {
      showRound(false, false);
      const r = R[i], k = r.options.findIndex((o) => o.id === ctx.firstAnswer?.(r.trackingId)?.response);
      pick = k >= 0 ? k : r.options.findIndex((o) => o.correct);
      settle(false);
      if (focus) { if (nextBtn()) nextBtn().focus({ preventScroll: true }); else ctx.unlockNext({ focus: true }); }
    }
    function finish(focus) {
      const good = results.filter(Boolean).length >= 2;
      const c = good ? screen.close.high : screen.close.low;
      if (focus) setTimeout(() => { if (audio.paused || audio.ended) say(c.text, c.audio, true); else audio.addEventListener('ended', () => say(c.text, c.audio, true), { once: true }); }, 400);
      else say(c.text, null, false);
      ctx.complete(); ctx.unlockNext({ focus });
    }
    if (ctx.revisit) { replay(false); ctx.unlockNext({ focus: false }); } else showRound(false, false);
    return { unmount() { audio.pause(); } };
  },
};
