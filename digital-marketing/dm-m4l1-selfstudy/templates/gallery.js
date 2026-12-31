// DM M4 L1's own screen type gallery (G1 to G4; sketch v3 g1c to g4c approved by Noy, 13 Dec 2026: "gorgeous, I loved it
// very very much"). The class's role gallery as a light web game in a real museum room (LAY-37):
//   room   three frames covered in velvet on the room's wall, a museum label under each, the room's name as wall lettering
//          and an intro panel with the three questions. A click on a frame brings it up close: the challenge on the
//          frame's mat (situation, the two tasks, one note) and, beside it, three wall labels (the questions) with the
//          role's three answers to place (drag, click, or keys: the kit's dragDrop). Check (two checks, INT-02): the first
//          sends the wrong answers back; the second (or a clean first) places every answer and uncovers the frame: the
//          real capture from the reveal slide, THE LIMIT and YOU CHECK (word for word from the slide). Back in the room
//          the frame stays uncovered with its check. Next when all three frames are uncovered.
//          Tracking: one choice interaction per room when the third frame is done, the letters (in content order of
//          screen.options, which mirror every frame's answers) of the answers that were on their right label at each
//          frame's deciding Check; correct only if all nine were (the check reads the key from screen.options).
//   exit   the room's far wall up close: three canvases (s70's columns) and the key line as wall lettering. Presentation.
// Content: variant, room { title, sub, intro { kicker, text } }, questions [{ id, label }], frames [{ id, role, business,
// challenge { kicker, situation, tasks [2], note }, answers [{ id, text, q }], reveal { images [{ src, alt }],
// cards [{ label, text }], caption, limit, check, next } }], lockedLabel, retry, matchLine, shownLine, backLabel,
// openLabel, answersLabel, dropLabel; exit: keyLine, columns [{ title, tone, lines [] }]. Look: lesson.css, m4-gal.
import { h, fmt } from '../src/util.js?v=8c3c0268';
import { glyph, icon } from '../src/icons.js?v=8c3c0268';
import { dragDrop } from '../src/drag.js?v=8c3c0268';
import { checkButton } from '../src/templates/decision.js?v=8c3c0268';

const ROOM = 'assets/img/m4l1/gallery/museum-room.jpg';
const VELVET = 'assets/img/m4l1/gallery/velvet.jpg';

const extOf = (pos) => { const e = h('div', { class: 'm4-gal-ext', 'aria-hidden': 'true' }); e.style.backgroundImage = `url(${ROOM})`; if (pos) e.style.backgroundPosition = pos; return e; };

// entry (round 5, approved 20 Dec 2026): the gallery's entrance says the routine once, before the first room (CRK-23):
// the title lettered on the wall, the three moves on the room's three canvases, the three rooms as small wall signs
function entryWall(ctx) {
  const { screen } = ctx;
  const photo = h('div', { class: 'm4-gal-photo', 'aria-hidden': 'true' });
  photo.style.backgroundImage = `url(${ROOM})`;
  const moves = screen.moves.map((m, i) => h('section', { class: 'm4-gal-move', dataset: { n: String(i) } },
    h('span', { class: 'm4-gal-movenum', 'aria-hidden': 'true' }, String(i + 1)), h('b', {}, m.title), h('span', {}, m.text)));
  const signs = h('ul', { class: 'm4-gal-signs' }, screen.rooms.map((r) => h('li', {}, r)));
  const scene = h('div', { class: 'm4-gal', dataset: { view: 'entry' } }, extOf(), photo,
    h('div', { class: 'm4-gal-wash', 'aria-hidden': 'true' }), h('div', { class: 'm4-gal-wallword' }, h('h1', { id: 'w-instruction' }, screen.instruction), h('span', {}, screen.lead)), moves, signs);
  ctx.shell({ name: 'gallery', head: false, body: [], feedback: false, extra: [scene] });
  ctx.zones.setHintVisible?.(false);
  ctx.complete();
  ctx.unlockNext({ focus: false });
}

function exitWall(ctx) {
  const { screen } = ctx;
  // (direction A, Noy 21 Dec 2026: the gallery became the agency floor) with screen.photo the three columns are written on
  // the office whiteboard (LAY-44: the text on the scene's own surface); without it, the museum's far wall as before
  const src = screen.photo?.src || ROOM;
  const photo = h('div', { class: 'm4-gal-photo m4-gal-photo-trip', 'aria-hidden': 'true' });
  photo.style.backgroundImage = `url(${src})`;
  const cols = screen.columns.map((c, i) => h('section', { class: 'm4-gal-canvas', dataset: { n: String(i), tone: c.tone || '' } },
    h('h3', {}, c.title), h('ul', {}, c.lines.map((l) => h('li', {}, l)))));
  const ext = screen.photo ? h('div', { class: 'm4-gal-ext', 'aria-hidden': 'true' }) : extOf('-248px -202px');
  if (screen.photo) ext.style.backgroundImage = `url(${src})`;
  const scene = h('div', { class: 'm4-gal', dataset: { view: 'exit', kind: screen.photo ? 'board' : 'museum' } }, ext, photo, h('p', { class: 'm4-gal-keyline' }, screen.keyLine), cols);
  ctx.shell({ name: 'gallery', head: false, body: [], feedback: false, extra: [scene] });
  ctx.zones.setHintVisible?.(false);
  ctx.complete();
  ctx.unlockNext({ focus: false });
}

// cards (sketch g4 round 6, approved by Noy 21 Dec 2026, in place of the whiteboard: "small, not accessible, not fitting"):
// the floor blurred and dark, the key line, three white cards each with its photo; the third card asks which limit would
// hurt the learner's business (one pick, no right answer, not tracked: it fills the Reflect step). Next after the pick.
function exitCards(ctx) {
  const { screen, ui } = ctx;
  const bg = h('div', { class: 'm4-g4-bg', 'aria-hidden': 'true' }); bg.style.backgroundImage = `url(${screen.photo.src})`;
  const picked = ctx.flags.get('p');
  const note = h('p', { class: 'm4-g4-note', 'aria-live': 'polite' }, '');
  const cards = screen.columns.map((c) => {
    const ph = h('div', { class: 'm4-g4-ph', 'aria-hidden': 'true' }); ph.style.backgroundImage = `url(${c.photo.src})`; if (c.photo.position) ph.style.backgroundPosition = c.photo.position;
    let body;
    if (c.ask) {
      const btns = c.lines.map((l, k) => {
        const b = h('button', { class: 'm4-g4-pick', type: 'button', 'aria-pressed': String(picked === String(k)) }, l);
        b.addEventListener('click', () => { btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b))); ctx.flags.set('p', String(k)); note.textContent = c.after || ''; ctx.complete(); ctx.unlockNext({ focus: false }); });
        return b;
      });
      body = [h('p', { class: 'm4-g4-ask', id: 'm4-g4-ask' }, c.ask), h('div', { class: 'm4-g4-picks', role: 'group', 'aria-labelledby': 'm4-g4-ask' }, btns), note];
    } else body = [h('ul', {}, c.lines.map((l) => h('li', {}, l)))];
    return h('section', { class: 'm4-g4-card' }, ph, h('div', { class: 'm4-g4-bd' }, h('h2', {}, c.title), body));
  });
  const scene = h('div', { class: 'm4-g4', dataset: { interaction: '' } }, bg, h('div', { class: 'm4-g4-head' }, h('h1', { class: 'm4-g4-key', id: 'w-instruction' }, screen.keyLine), screen.eyebrow ? h('p', { class: 'm4-g4-eye' }, screen.eyebrow) : null), h('div', { class: 'm4-g4-cards' }, cards));
  ctx.shell({ name: 'gallery', head: false, body: [], feedback: false, extra: [scene] });
  ctx.zones.setHintVisible?.(false);
  if (picked != null || ctx.revisit) { const c = screen.columns.find((x) => x.ask); if (picked != null && c) note.textContent = c.after || ''; ctx.complete(); ctx.unlockNext({ focus: false }); }
  else ctx.need(screen.needLabel || ui.footer.need?.default);
}

export const gallery = {
  mount(ctx) {
    const { screen, ui } = ctx;
    if (screen.variant === 'exit' && screen.columns.some((c) => c.photo)) { exitCards(ctx); return { unmount() {} }; }
    if (screen.variant === 'exit') { exitWall(ctx); return { unmount() {} }; }
    if (screen.variant === 'entry') { entryWall(ctx); return { unmount() {} }; }
    const live = h('span', { class: 'w-sr-only', 'aria-live': 'polite' });
    const say = (t) => { live.textContent = ''; live.textContent = t; };
    // the tries line belongs to the open person: "Try 1 of 2" with each of the nine (Noy, 28 Dec 2026); none on the floor. The
    // kit's own line counts a whole screen, so this one is the gallery's (content: scoreLine false, scoreTries 2)
    const triesLine = h('p', { class: 'w-score-line', hidden: true, 'aria-live': 'polite' });
    const tryIs = (k) => { triesLine.hidden = !k; triesLine.textContent = k ? fmt(ui.score.of, { i: k, n: 2 }) : ''; };
    const saved = (() => { try { return JSON.parse(ctx.flags.get('g') || '{}'); } catch { return {}; } })();
    const done = new Set(saved.done || []);
    const rightAt = { ...(saved.right || {}) }; // answer id -> true when it was on its label at the frame's deciding Check

    /* ---- the room (or, variant floor, the agency floor) ---- */
    // floor (direction A, chosen by Noy 21 Dec 2026 in place of three museum rooms: "it repeats several times, it is not
    // clear"): one office photo, the nine people at their desks, a numbered pin on each and a short role tag under it, the
    // three teams as signs on the floor. A pin opens that person's desk: the same challenge, labels and Check as a frame.
    const floor = screen.variant === 'floor';
    const SRC = floor ? screen.photo.src : ROOM;
    const photo = h('div', { class: 'm4-gal-photo', 'aria-hidden': 'true' });
    photo.style.backgroundImage = `url(${SRC})`;
    const blur = h('div', { class: 'm4-gal-photo m4-gal-photo-close', 'aria-hidden': 'true' });
    blur.style.backgroundImage = `url(${SRC})`;
    const n = floor ? 0 : screen.room.n || 1;
    let roomView, frameBtns, dots = [];
    if (floor) {
      frameBtns = screen.frames.map((f, i) => {
        const b = h('button', { class: 'm4-fl-pin', type: 'button', dataset: { n: String(i), id: f.id }, 'aria-label': `${i + 1} ${f.short && f.short !== f.role ? f.short + ', ' : ''}${f.role}, ${f.business}` },
          h('span', { class: 'm4-fl-num', 'aria-hidden': 'true' }, String(i + 1)), h('span', { class: 'm4-fl-tag', 'aria-hidden': 'true' }, f.short || f.role),
          h('span', { class: 'm4-gal-seen', 'aria-hidden': 'true' }, glyph('g-check', { size: 13 })));
        b.style.left = f.pin.x + 'px'; b.style.top = f.pin.y + 'px'; if (f.pin.tag) b.dataset.tag = f.pin.tag;
        b.addEventListener('click', () => openFrame(i));
        return b;
      });
      dots = screen.frames.map(() => h('i'));
      const teams = (screen.teams || []).map((tm) => { const z = h('span', { class: 'm4-fl-zone', 'aria-hidden': 'true' }, tm.name); z.style.left = tm.x + 'px'; z.style.top = tm.y + 'px'; return z; });
      roomView = h('div', { class: 'm4-gal-room m4-fl-room' }, h('div', { class: 'm4-fl-veil', 'aria-hidden': 'true' }),
        h('div', { class: 'm4-fl-head' }, h('h1', { id: 'w-instruction' }, screen.instruction), h('p', {}, screen.lead)),
        h('div', { class: 'm4-fl-count', 'aria-hidden': 'true' }, dots), teams, frameBtns);
    } else {
    const intro = h('div', { class: 'm4-gal-intro' }, h('span', { class: 'm4-gal-k' }, screen.room.intro.kicker),
      h('p', {}, screen.room.intro.text), h('ol', {}, screen.questions.map((q) => h('li', {}, q.label))));
    const title = h('div', { class: 'm4-gal-wallword' }, h('h1', { id: 'w-instruction' }, screen.room.title), h('span', {}, screen.room.sub));
    const plan = h('div', { class: 'm4-gal-plan' }, h('span', { class: 'm4-gal-k' }, screen.routeLabel || 'Your route'),
      h('div', { class: 'm4-gal-rooms', 'aria-hidden': 'true' }, [1, 2, 3].map((k) => h('span', { dataset: { state: k < n ? 'done' : k === n ? 'now' : 'next' } }, k < n ? glyph('g-check', { size: 14 }) : String(k)))),
      h('p', {}, screen.room.route || ''));
    frameBtns = screen.frames.map((f, i) => {
      const drape = h('span', { class: 'm4-gal-drape', 'aria-hidden': 'true' }, h('span', { class: 'm4-gal-ring' }, glyph('g-hand', { size: 30 })), h('span', { class: 'm4-gal-open' }, screen.openLabel));
      drape.style.backgroundImage = `url(${VELVET})`;
      const thumb = h('span', { class: 'm4-gal-thumb', 'aria-hidden': 'true' });
      // (Noy, 20 Dec 2026: "the pictures are white, strange and not related") an unveiled frame shows the role's own
      // photo (f.art: the business at work), never a shrunken capture; the capture stays in the reveal up close
      const img = f.art?.src || f.reveal.images?.[0]?.src || f.reveal.thumb;
      if (img) thumb.style.backgroundImage = `url(${img})`;
      const b = h('button', { class: 'm4-gal-frame', type: 'button', dataset: { n: String(i), id: f.id }, 'aria-label': `${f.role}, ${f.business}` },
        thumb, drape, h('span', { class: 'm4-gal-seen', 'aria-hidden': 'true' }, glyph('g-check', { size: 15 })));
      b.addEventListener('click', () => openFrame(i));
      return b;
    });
    const labels = screen.frames.map((f, i) => h('div', { class: 'm4-gal-mlabel', dataset: { n: String(i) }, 'aria-hidden': 'true' }, h('b', {}, f.role), h('small', {}, f.business)));
    roomView = h('div', { class: 'm4-gal-room' }, h('div', { class: 'm4-gal-wash', 'aria-hidden': 'true' }), title, intro, plan, frameBtns, labels);
    }

    /* ---- up close ---- */
    const mat = h('div', { class: 'm4-gal-mat' });
    const bigFrame = h('div', { class: 'm4-gal-big' }, mat);
    const backBtn = h('button', { class: 'm4-gal-back', type: 'button' }, glyph('g-arrow', { size: 16, className: 'm4-gal-backarrow' }), screen.backLabel);
    backBtn.addEventListener('click', () => showRoom());
    const side = h('div', { class: 'm4-gal-side' });
    const closeView = h('div', { class: 'm4-gal-close' }, bigFrame, h('div', { class: 'm4-gal-col' }, backBtn, side));

    const check = checkButton(ui, ui.buttons.check, () => doCheck(), screen.lockedLabel);
    const dock = h('div', { class: 'w-check-dock m4-gal-dock', hidden: true }, check);
    const ext = floor ? h('div', { class: 'm4-gal-ext', 'aria-hidden': 'true' }) : extOf();
    if (floor) ext.style.backgroundImage = `url(${SRC})`;
    const scene = h('div', { class: 'm4-gal', dataset: { view: 'room', room: String(n), kind: floor ? 'floor' : 'museum' } }, ext, photo, blur, roomView, closeView);
    ctx.shell({ name: 'gallery', head: false, body: [], feedback: false, extra: [scene, dock, live, triesLine] });
    ctx.zones.setHintVisible?.(false);

    let cur = -1, checks = 0, targets = [], chips = [], dd = null, at = {}, lastDrop = 0;
    const frameOf = (i) => screen.frames[i];
    const usedOf = () => String(ctx.flags.get('t') || '').padEnd(screen.frames.length, '0');
    function paintRoom() {
      frameBtns.forEach((b, i) => { b.dataset.state = done.has(frameOf(i).id) ? 'done' : 'covered'; });
      dots.forEach((d, i) => { d.dataset.on = String(i < done.size); });
      if (done.size === screen.frames.length) { ctx.complete(); ctx.unlockNext({ focus: false }); }
      else ctx.need(screen.needLabel || ui.footer.need?.default);
    }
    function showRoom() {
      stopCall(); callSheet?.remove(); callSheet = null; delete closeView.dataset.calling;
      scene.dataset.view = 'room'; dock.hidden = true; cur = -1; tryIs(0); ctx.zones.setFeedback({ state: 'idle' });
      paintRoom();
      const next = frameBtns.find((b) => b.dataset.state !== 'done') || frameBtns[0];
      next.focus({ preventScroll: true });
    }
    let callAudio = null, callSheet = null;
    const stopCall = () => { if (callAudio) { callAudio.pause(); } };
    function callPlayer(cl) {
      const audio = new Audio(cl.src); audio.preload = 'none'; callAudio = audio;
      let cues = null;
      const line = h('p', { class: 'm4-gal-callline', 'aria-live': 'polite' }, cl.prompt);
      const fill = h('i');
      const bar = h('span', { class: 'm4-gal-callbar', 'aria-hidden': 'true' }, fill);
      const label = h('span', {}, cl.play);
      const btn = h('button', { class: 'm4-gal-callbtn', type: 'button', 'aria-pressed': 'false' }, icon('play', { size: 18 }), label);
      const all = h('ol', { class: 'm4-gal-calltext', hidden: true });
      const more = h('button', { class: 'm4-gal-callmore', type: 'button', 'aria-expanded': 'false' }, cl.read);
      const loadCues = async () => {
        if (cues) return cues;
        const txt = await (await fetch(cl.captions)).text();
        cues = txt.split(/\r?\n\r?\n/).map((b) => { const m = /(\d\d):(\d\d):(\d\d\.\d+) --> (\d\d):(\d\d):(\d\d\.\d+)\s*\n([\s\S]+)/.exec(b); if (!m) return null;
          const s = (+m[1]) * 3600 + (+m[2]) * 60 + (+m[3]), e = (+m[4]) * 3600 + (+m[5]) * 60 + (+m[6]);
          const who = (/<v ([^>]+)>/.exec(m[7]) || [])[1]; let text = m[7].replace(/<[^>]+>/g, '').trim(); if (who && !text.startsWith(who + ':')) text = who + ': ' + text;
          return { s, e, text }; }).filter(Boolean);
        all.replaceChildren(...cues.map((c) => h('li', {}, c.text)));
        return cues;
      };
      btn.addEventListener('click', async () => {
        await loadCues();
        if (audio.paused) { audio.play(); } else { audio.pause(); }
      });
      audio.addEventListener('play', () => { btn.setAttribute('aria-pressed', 'true'); label.textContent = cl.pause; });
      audio.addEventListener('pause', () => { btn.setAttribute('aria-pressed', 'false'); label.textContent = audio.ended ? cl.again : cl.play; });
      audio.addEventListener('timeupdate', () => {
        fill.style.width = (audio.duration ? (100 * audio.currentTime) / audio.duration : 0) + '%';
        const c = cues && cues.find((x) => audio.currentTime >= x.s && audio.currentTime < x.e + 0.4);
        if (c && line.textContent !== c.text) line.textContent = c.text;
      });
      // (the whole call opens in place of the tasks, so the frame never overflows)
      if (floor) {
        // (Noy, 21 Dec 2026: "you can hardly see the calls, the script is almost transparent") on the floor the call's text
        // opens as a white page over the work panel, the lines in reading size; "Back to the tasks" closes it
        const back = h('button', { class: 'm4-dk-callback', type: 'button' }, screen.callBackLabel);
        all.hidden = false;
        const page = h('div', { class: 'm4-dk-callsheet', hidden: true, role: 'region', 'aria-label': cl.read }, h('div', { class: 'm4-dk-callhead' }, h('b', {}, cl.title || cl.read), back), all);
        callSheet?.remove(); callSheet = page; closeView.append(page);
        more.addEventListener('click', async () => { await loadCues(); page.hidden = false; more.setAttribute('aria-expanded', 'true'); back.focus({ preventScroll: true }); });
        back.addEventListener('click', () => { page.hidden = true; more.setAttribute('aria-expanded', 'false'); more.focus({ preventScroll: true }); });
        return h('div', { class: 'm4-gal-call m4-dk-call' }, h('div', { class: 'm4-gal-callrow' }, btn, bar), line, more);
      }
      more.addEventListener('click', async () => { await loadCues(); const open = all.hidden; all.hidden = !open; more.setAttribute('aria-expanded', String(open)); const art = more.closest('.m4-gal-art'); if (art) art.dataset.reading = String(open); });
      return h('div', { class: 'm4-gal-call' }, h('div', { class: 'm4-gal-callrow' }, btn, bar), line, more, all);
    }
    function challengeArt(f) {
      const c = f.challenge;
      // (floor: the desk card opens on the business's own photo, its name on it)
      const pic = floor && f.art?.src ? h('div', { class: 'm4-fl-pic', 'aria-hidden': 'true' }, h('b', {}, f.business)) : null;
      if (pic) { pic.style.backgroundImage = `url(${f.art.src})`; if (f.art.position) pic.style.backgroundPosition = f.art.position; }
      return h('div', { class: 'm4-gal-art' }, pic, h('span', { class: 'm4-gal-k' }, floor ? f.role : c.kicker),
        floor ? null : h('h3', {}, `${f.role} at ${f.business}`), h('p', { class: 'm4-gal-sit' }, c.situation),
        c.tasks.map((t, j) => h('div', { class: 'm4-gal-task' }, h('i', {}, String(j + 1)), h('span', {}, t))),
        f.call ? callPlayer(f.call) : c.note ? h('p', { class: 'm4-gal-note' }, c.note) : null);
    }
    function revealArt(f) {
      const r = f.reveal;
      const imgs = (r.images || []).map((m) => h('img', { src: m.src, alt: m.alt || '' }));
      const cards = (r.cards || []).map((c) => h('div', { class: 'm4-gal-rcard' }, h('b', {}, c.label), h('span', {}, c.text)));
      return h('div', { class: 'm4-gal-art m4-gal-shot', dataset: { n: String(imgs.length || 0) } },
        imgs.length ? h('div', { class: 'm4-gal-imgs' }, imgs) : null, cards.length ? h('div', { class: 'm4-gal-rcards' }, cards) : null,
        r.caption ? h('p', { class: 'm4-gal-cap' }, r.caption) : null);
    }
    function openFrame(i) {
      cur = i; checks = 0; at = {};
      const f = frameOf(i);
      ctx.zones.setFeedback({ state: 'idle' });
      tryIs(done.has(f.id) ? Number(usedOf()[i]) || 0 : 1); // (the tries line belongs to the open person)
      scene.dataset.view = 'close';
      // (coming back: the desk says how the learner's own answers were, from the saved ones)
      if (done.has(f.id)) { showReveal(f, ctx.revisit && f.answers.every((a) => a.id in rightAt) ? f.answers.every((a) => rightAt[a.id]) : null); return; }
      bigFrame.dataset.lit = 'false';
      if (floor) { openDesk(f); return; }
      mat.replaceChildren(challengeArt(f));
      targets = screen.questions.map((q, k) => {
        const slot = h('div', { class: 'm4-gal-slot' }, h('span', { class: 'm4-gal-drop' }, screen.dropLabel));
        const el = h('div', { class: 'm4-gal-wl', dataset: { q: q.id } }, h('div', { class: 'm4-gal-qq' }, h('i', {}, String(k + 1)), h('span', {}, q.label)), slot);
        el.tabIndex = 0; el.setAttribute('role', 'button'); el.setAttribute('aria-label', q.label);
        el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); el.click(); } });
        return { id: q.id, el, slot, name: q.label };
      });
      chips = f.answers.map((a) => h('button', { class: 'm4-gal-chip', type: 'button', 'aria-pressed': 'false', dataset: { id: a.id } }, a.text));
      const tray = h('div', { class: 'm4-gal-tray' }, h('span', { class: 'm4-gal-trayk' }, screen.answersLabel), chips);
      const msg = h('p', { class: 'm4-gal-msg', hidden: true });
      side.replaceChildren(h('div', { class: 'm4-gal-wls' }, targets.map((t) => t.el)), tray, msg);
      dd = dragDrop({ ui, live, targets, nameOf: (c) => c.textContent, onDrop: (c, tid) => place(c, tid), picked: ui.drag.pickedPlace });
      chips.forEach((c) => dd.add(c));
      // a click on a label with no answer picked up places the first free answer there (as the kit's flags)
      targets.forEach((t) => t.el.addEventListener('click', () => {
        // (the module's own click has just dropped a picked answer here: this click is not a second one)
        if (dd.picked() || cur < 0 || performance.now() - lastDrop < 150) return;
        const taken = Object.entries(at).find(([, q]) => q === t.id);
        if (taken) { unplace(taken[0]); sync(); return; }
        const next = chips.find((c) => !c.hidden);
        if (next) place(next, t.id);
      }));
      dock.hidden = false; sync();
      chips[0].focus({ preventScroll: true });
    }
    const chipOf = (id) => chips.find((c) => c.dataset.id === id);
    function place(c, qid) {
      const id = c.dataset.id;
      const there = Object.keys(at).find((k) => at[k] === qid);
      if (there && there !== id) unplace(there);
      if (at[id]) unplace(id);
      const t = targets.find((x) => x.id === qid);
      const tag = h('button', { class: 'm4-gal-chip m4-gal-placed', type: 'button', dataset: { id } }, c.textContent);
      tag.addEventListener('click', (e) => { e.stopPropagation(); if (tag.dataset.locked) return; unplace(id); sync(); c.focus({ preventScroll: true }); });
      t.slot.replaceChildren(tag);
      c.hidden = true; at[id] = qid; lastDrop = performance.now();
      sync();
      const next = chips.find((x) => !x.hidden);
      (next || check).focus({ preventScroll: true });
      return 'placed';
    }
    function unplace(id) {
      const t = targets.find((x) => x.id === at[id]);
      if (t) t.slot.replaceChildren(h('span', { class: 'm4-gal-drop' }, screen.dropLabel));
      const c = chipOf(id); if (c) c.hidden = false;
      delete at[id];
    }
    /* ---- the desk (floor; sketch desk v2 approved by Noy 21 Dec 2026: "it looks very cluttered"): the photo tells who and
       what happened (role and business, a headline, one line, the call), the white panel holds the work: the two tasks and,
       for each of the three parts, one choice of AI, You check, You keep. No drag, no tray, no drop slots. ---- */
    let rows = [];
    function deskPic(f) {
      const c = f.challenge;
      // (Noy, 21 Dec 2026: the text over the photo hid their screen) the photo on top, uncovered and framed on the screen; the
      // words in their own strip under it
      const ph = h('div', { class: 'm4-dk-photo', 'aria-hidden': 'true' });
      ph.style.backgroundImage = `url(${f.art.src})`; if (f.art.position) ph.style.backgroundPosition = f.art.position;
      const pic = h('div', { class: 'm4-dk-pic' }, ph);
      pic.append(h('div', { class: 'm4-gal-art m4-dk-in' }, h('span', { class: 'm4-dk-k' }, `${f.role} · ${f.business}`),
        h('h2', {}, c.headline || c.situation), c.line ? h('p', {}, c.line) : null));
      return pic;
    }
    // (Noy, 21 Dec 2026: "only if the call adds and it is clean, accessible and good") the call as one line in the work panel:
    // a button that opens the call's page over the panel: the player (play, progress, time) and the whole text, the line
    // being said highlighted and kept in view, each line with its speaker. "Back to the tasks" closes it and stops the call.
    function floorCall(cl) {
      const audio = new Audio(cl.src); audio.preload = 'none'; callAudio = audio;
      const fill = h('i');
      const bar = h('span', { class: 'm4-gal-callbar', 'aria-hidden': 'true' }, fill);
      const time = h('span', { class: 'm4-dk-calltime', 'aria-hidden': 'true' }, cl.length || '');
      const label = h('span', {}, cl.play);
      const play = h('button', { class: 'm4-gal-callbtn', type: 'button', 'aria-pressed': 'false' }, icon('play', { size: 18 }), label);
      const list = h('ol', { class: 'm4-dk-calllist', tabindex: '0', 'aria-label': cl.title });
      const back = h('button', { class: 'm4-dk-callback', type: 'button' }, screen.callBackLabel);
      const page = h('div', { class: 'm4-dk-callsheet', hidden: true, role: 'region', 'aria-label': cl.title },
        h('div', { class: 'm4-dk-callhead' }, h('div', {}, h('b', {}, cl.title), cl.prompt ? h('span', {}, cl.prompt) : null), back),
        h('div', { class: 'm4-gal-callrow m4-dk-callrow' }, play, bar, time), list);
      callSheet?.remove(); callSheet = page; closeView.append(page);
      let cues = null, items = [];
      const loadCues = async () => {
        if (cues) return cues;
        const txt = await (await fetch(cl.captions)).text();
        cues = txt.split(/\r?\n\r?\n/).map((b) => { const m = /(\d\d):(\d\d):(\d\d\.\d+) --> (\d\d):(\d\d):(\d\d\.\d+)\s*\n([\s\S]+)/.exec(b); if (!m) return null;
          const s = (+m[1]) * 3600 + (+m[2]) * 60 + (+m[3]), e = (+m[4]) * 3600 + (+m[5]) * 60 + (+m[6]);
          const who = (/<v ([^>]+)>/.exec(m[7]) || [])[1]; const text = m[7].replace(/<[^>]+>/g, '').trim().replace(new RegExp('^' + (who || '\\u0000') + ':\\s*'), '');
          return { s, e, who, text }; }).filter(Boolean);
        items = cues.map((c) => h('li', {}, c.who ? h('b', {}, c.who + ': ') : null, c.text));
        list.replaceChildren(...items);
        return cues;
      };
      const open = h('button', { class: 'm4-dk-callopen', type: 'button', 'aria-expanded': 'false' }, icon('play', { size: 18 }), h('span', {}, cl.open));
      open.addEventListener('click', async () => { await loadCues(); page.hidden = false; closeView.dataset.calling = 'true'; open.setAttribute('aria-expanded', 'true'); play.focus({ preventScroll: true }); });
      back.addEventListener('click', () => { audio.pause(); page.hidden = true; delete closeView.dataset.calling; open.setAttribute('aria-expanded', 'false'); open.focus({ preventScroll: true }); });
      play.addEventListener('click', async () => { await loadCues(); if (audio.paused) audio.play(); else audio.pause(); });
      audio.addEventListener('play', () => { play.setAttribute('aria-pressed', 'true'); label.textContent = cl.pause; });
      audio.addEventListener('pause', () => { play.setAttribute('aria-pressed', 'false'); label.textContent = audio.ended ? cl.again : cl.play; });
      audio.addEventListener('timeupdate', () => {
        fill.style.width = (audio.duration ? (100 * audio.currentTime) / audio.duration : 0) + '%';
        const k = cues ? cues.findIndex((x) => audio.currentTime >= x.s && audio.currentTime < x.e + 0.4) : -1;
        items.forEach((li, j) => { if ((j === k) !== (li.dataset.on === 'true')) { li.dataset.on = String(j === k); if (j === k) li.scrollIntoView({ block: 'nearest' }); } });
      });
      return h('div', { class: 'm4-dk-callline' }, open, cl.prompt ? h('span', {}, cl.prompt) : null);
    }
    function openDesk(f) {
      const c = f.challenge;
      mat.replaceChildren(deskPic(f));
      chips = []; targets = [];
      rows = f.answers.map((a) => {
        const seg = screen.questions.map((q) => {
          const b = h('button', { class: 'm4-dk-opt', type: 'button', 'aria-pressed': 'false', dataset: { q: q.id } }, q.short || q.label);
          b.addEventListener('click', () => pick(a.id, q.id));
          return b;
        });
        const row = h('div', { class: 'm4-dk-row', dataset: { id: a.id } }, h('p', {}, a.text), h('div', { class: 'm4-dk-seg', role: 'group', 'aria-label': a.text }, seg));
        return { a, row, seg };
      });
      side.replaceChildren(h('div', { class: 'm4-dk-pan' }, h('span', { class: 'm4-dk-k2' }, screen.tasksLabel),
        (c.short || c.tasks).map((t, j) => h('div', { class: 'm4-gal-task' }, h('i', {}, String(j + 1)), h('span', {}, t))),
        f.call ? floorCall(f.call) : c.note ? h('p', { class: 'm4-dk-note' }, c.note) : null,
        h('span', { class: 'm4-dk-k2 m4-dk-who' }, screen.sortLabel), rows.map((r) => r.row), h('div', { class: 'm4-dk-fb' }, ctx.zones.band)));
      dock.hidden = false; sync(); paintRows();
      rows[0].seg[0].focus({ preventScroll: true });
    }
    function pick(id, q) {
      const r = rows.find((x) => x.a.id === id);
      if (!r || r.row.dataset.state === 'right') return;
      // (each part once: a choice taken by another open row moves here)
      rows.forEach((x) => { if (x !== r && at[x.a.id] === q && x.row.dataset.state !== 'right') delete at[x.a.id]; });
      at[id] = q; paintRows(); sync();
    }
    function paintRows() { rows.forEach((r) => r.seg.forEach((b) => b.setAttribute('aria-pressed', String(at[r.a.id] === b.dataset.q)))); }
    // (floor) after the deciding Check the photo stays; the capture opens wide in the panel, the limit and the check beside
    // each other under it (a capture too small to read is not shown: LAY-41)
    function deskReveal(f, clean) {
      const r = f.reveal;
      if (callSheet) callSheet.hidden = true; delete closeView.dataset.calling; // (Check pressed while the call page is open)
      bigFrame.dataset.lit = 'false';
      // (Noy, 21 Dec 2026: "the picture is really small, the caption runs over it") after the deciding Check the limit and the
      // check sit on the photo card; the capture takes the whole panel, and a click opens it full size
      // (Noy, 21 Dec 2026: the text over the photo hid their screen) the photo on top, uncovered and framed on the screen; the
      // words in their own strip under it
      const ph = h('div', { class: 'm4-dk-photo', 'aria-hidden': 'true' });
      ph.style.backgroundImage = `url(${f.art.src})`; if (f.art.position) ph.style.backgroundPosition = f.art.position;
      const pic = h('div', { class: 'm4-dk-pic' }, ph);
      pic.append(h('div', { class: 'm4-dk-in m4-dk-in-rev' }, h('span', { class: 'm4-dk-k' }, `${f.role} · ${f.business}`),
        h('div', { class: 'm4-gal-card m4-gal-limit' }, h('span', { class: 'm4-gal-k' }, screen.limitLabel), h('p', {}, r.limit)),
        h('div', { class: 'm4-gal-card m4-gal-check' }, h('span', { class: 'm4-gal-k' }, screen.checkLabel), h('p', {}, r.check))));
      mat.replaceChildren(pic);
      const answers = clean === false ? h('ol', { class: 'm4-dk-keyans' }, screen.questions.map((q) => h('li', {}, h('b', {}, (q.short || q.label) + ': '), f.answers.find((a) => a.q === q.id).text))) : null;
      const art = revealArt(f);
      art.querySelectorAll('img').forEach((img) => {
        const b = h('button', { class: 'm4-dk-zoomable', type: 'button', 'aria-label': screen.zoomLabel + ': ' + img.alt });
        img.replaceWith(b); b.append(img, h('span', { class: 'm4-dk-zoomhint', 'aria-hidden': 'true' }, screen.zoomLabel));
        b.addEventListener('click', () => zoom(img));
      });
      // (30 Dec 2026: the kit's feedback card, the foot of the panel)
      side.replaceChildren(h('div', { class: 'm4-dk-pan m4-dk-rev' }, answers, art, h('div', { class: 'm4-dk-fb' }, ctx.zones.band)));
      ctx.zones.setFeedback(clean === null ? { state: 'idle' } : clean ? { state: 'correct', text: screen.matchLine } : { state: 'wrong', verdict: ui.feedback.revealed, text: screen.shownLine });
      say(r.limit);
      if (done.size === screen.frames.length && !saved.answered && !ctx.revisit) {
        saved.answered = true;
        const isRight = (o) => frameOf(screen.frames.findIndex((x) => x.id === o.id)).answers.every((a) => rightAt[a.id]);
        const letters = screen.options.map((o, k) => (isRight(o) ? String.fromCharCode(97 + k) : null)).filter(Boolean).join(',');
        ctx.answer({ trackingId: screen.tracking[0].id, response: letters, result: letters.split(',').length === screen.options.length && letters ? 'correct' : 'wrong' });
        ctx.flags.set('g', JSON.stringify({ done: [...done], right: rightAt, answered: true }));
      }
      backBtn.focus({ preventScroll: true });
    }
    // a capture full size over the scene; a click or Esc closes it
    function zoom(img) {
      const big = h('img', { src: img.src, alt: img.alt });
      const close = h('button', { class: 'm4-dk-zclose', type: 'button' }, screen.closeLabel);
      const layer = h('div', { class: 'm4-dk-zoom', role: 'dialog', 'aria-modal': 'true', 'aria-label': img.alt }, big, close);
      const shut = () => { layer.remove(); document.removeEventListener('keydown', esc); };
      const esc = (e) => { if (e.key === 'Escape') shut(); };
      layer.addEventListener('click', shut); document.addEventListener('keydown', esc);
      scene.append(layer); close.focus({ preventScroll: true });
    }
    function deskCheck() {
      const f = frameOf(cur);
      if (!f || Object.keys(at).length < f.answers.length) return;
      checks += 1;
      const wrong = f.answers.filter((a) => at[a.id] !== a.q);
      rows.forEach((r) => { if (!wrong.includes(r.a)) { r.row.dataset.state = 'right'; r.seg.forEach((b) => { b.disabled = true; }); } });
      if (wrong.length && checks < 2) {
        wrong.forEach((a) => delete at[a.id]);
        paintRows(); sync();
        ctx.zones.setFeedback({ state: 'wrong', verdict: ui.feedback.tryAgain, text: screen.retry }); tryIs(2);
        rows.find((r) => wrong.includes(r.a))?.seg[0].focus({ preventScroll: true });
        return;
      }
      f.answers.forEach((a) => { rightAt[a.id] = !wrong.includes(a); });
      ctx.flags.set('t', [...usedOf()].map((x, j) => (j === cur ? String(checks) : x)).join(''));
      showReveal(f, !wrong.length);
    }
    function sync() { check.disabled = cur < 0 || (floor ? Object.keys(at).length < (frameOf(cur)?.answers.length || 3) : chips.some((c) => !c.hidden)); }
    function doCheck() {
      if (floor) { deskCheck(); return; }
      const f = frameOf(cur);
      if (!f || chips.some((c) => !c.hidden)) return;
      checks += 1;
      const wrong = f.answers.filter((a) => at[a.id] !== a.q);
      f.answers.filter((a) => !wrong.includes(a)).forEach((a) => { const tag = targets.find((t) => t.id === a.q).slot.firstChild; if (tag) { tag.dataset.locked = 'true'; tag.dataset.state = 'right'; } });
      const msg = side.querySelector('.m4-gal-msg');
      if (wrong.length && checks < 2) {
        wrong.forEach((a) => unplace(a.id));
        msg.hidden = false; msg.textContent = screen.retry; say(screen.retry); tryIs(2);
        sync(); chips.find((c) => !c.hidden)?.focus({ preventScroll: true });
        return;
      }
      f.answers.forEach((a) => { rightAt[a.id] = !wrong.includes(a); });
      ctx.flags.set('t', [...usedOf()].map((x, j) => (j === cur ? String(checks) : x)).join(''));
      showReveal(f, !wrong.length);
    }
    function showReveal(f, clean) {
      stopCall();
      done.add(f.id);
      ctx.flags.set('g', JSON.stringify({ done: [...done], right: rightAt }));
      dock.hidden = true;
      bigFrame.dataset.lit = 'true';
      if (floor) { deskReveal(f, clean); return; }
      mat.replaceChildren(revealArt(f));
      const r = f.reveal;
      const line = clean === null ? null : h('p', { class: 'm4-gal-ok', dataset: { clean: String(clean) } }, h('span', { class: 'm4-gal-okdisc', 'aria-hidden': 'true' }, glyph(clean ? 'g-check' : 'g-arrow', { size: 16 })), clean ? screen.matchLine : screen.shownLine);
      const answers = clean === false ? h('ol', { class: 'm4-gal-keyans' }, screen.questions.map((q) => h('li', {}, h('b', {}, q.label + ' '), f.answers.find((a) => a.q === q.id).text))) : null;
      side.replaceChildren(line || '', answers || '',
        h('div', { class: 'm4-gal-card m4-gal-limit' }, h('span', { class: 'm4-gal-k' }, screen.limitLabel), h('p', {}, r.limit)),
        h('div', { class: 'm4-gal-card m4-gal-check' }, h('span', { class: 'm4-gal-k' }, screen.checkLabel), h('p', {}, r.check)),
        r.next ? h('p', { class: 'm4-gal-next' }, r.next) : '');
      say([clean === null ? '' : clean ? screen.matchLine : screen.shownLine, r.limit].join(' '));
      if (done.size === screen.frames.length && !saved.answered && !ctx.revisit) {
        saved.answered = true;
        // (floor: one option per person, right when all three of that person's answers were on their labels)
        const isRight = (o) => (floor ? frameOf(screen.frames.findIndex((x) => x.id === o.id)).answers.every((a) => rightAt[a.id]) : rightAt[o.id]);
        const letters = screen.options.map((o, k) => (isRight(o) ? String.fromCharCode(97 + k) : null)).filter(Boolean).join(',');
        ctx.answer({ trackingId: screen.tracking[0].id, response: letters, result: letters.split(',').length === screen.options.length && letters ? 'correct' : 'wrong' });
        ctx.flags.set('g', JSON.stringify({ done: [...done], right: rightAt, answered: true }));
      }
      backBtn.focus({ preventScroll: true });
    }
    if (ctx.revisit) screen.frames.forEach((f) => done.add(f.id));
    paintRoom(); tryIs(0);
    return { unmount() { stopCall(); } };
  },
};
