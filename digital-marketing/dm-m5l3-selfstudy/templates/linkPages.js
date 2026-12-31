// DM M5 L3's own screen type linkPages (G1 "Link the pages"; sketch1 frames G1, approved by Noy, 21 Dec 2026). A light
// game in the same family as B2's lens desk: a computer stands on the wooden desk, two real-looking browser pages on its
// screen; the brief for the round is a card on the desk beside it.
// A round: the learner drags from one page to the other (a line follows the pointer; a tap on one page, then the other,
// does the same), and a small chooser on the line asks "One-way: canonical" or "Both ways: hreflang"; after hreflang the
// learner picks the two codes from a few chips. One try (INT-01): right = the link turns teal; wrong = "Not quite. Here is
// the right answer.", the right link draws itself and the card says why the pick is not it. Then "Next round"; after the
// last round the result line, the key line and Next. Keyboard: the pages are buttons (page A, then page B), then the
// chooser; Escape draws again. The demo hand only points: page 1, then page 2 (screen.ghost.act false).
// Tracking: ONE graded matching interaction for all rounds, sent once after the last: each round's pick as one SCORM 1.2
// character ("1.c,2.h,3.h,4.c,5.c"): c canonical (in a canonical round: from the copy to the original), r canonical the
// wrong way round, h hreflang (in an hreflang round: with the right codes), w hreflang with wrong codes. The screen's
// cards / columns mirror the rounds for the kit check's key and the LMS report (variant "cases"). Resume: the picks in
// the flags ('r'). prefers-reduced-motion: the link appears at once, no fades.
// Content: rounds [{ n, trackingId, text, pages [{ id, host, path, title, lines [], tag, art (shoe | photo) }] (left,
// right), kind (canonical | hreflang), from, to (canonical: page ids), codes { pageId: code } (hreflang), chips [],
// feedback { right, c, r, h, w } }], lead, keyLine, strings { page, fromSet, screen, choose, canonical, hreflang, codes,
// redo, relCanonical, relHreflang, result, need } (named strings, not labels: the kit's LMS report, src/tracking/
// describe.js, reads screen.labels as a list for a matching answer). Look: lesson.css, the linkPages (G1) block (m5-lp-).
import { h, fmt, reducedMotion } from '../src/util.js?v=a8e3672e';
import { icon } from '../src/icons.js?v=a8e3672e';

const NS = 'http://www.w3.org/2000/svg';
const sv = (tag, attrs = {}) => { const el = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v)); return el; };
const KEY = { canonical: 'c', hreflang: 'h' };
const sameSet = (a, b) => a.length === b.length && a.every((x) => b.includes(x));

// the small drawing in a chooser button: a one-way arrow or a two-way link
function arrowArt(both) {
  const s = sv('svg', { width: 40, height: 16, viewBox: '0 0 40 16', 'aria-hidden': 'true', class: 'm5-lp-art' });
  s.append(sv('path', { d: both ? 'M9 8H31' : 'M3 8H31', class: 'm5-lp-art-l' }), sv('polygon', { points: '29,2 39,8 29,14' }));
  if (both) s.append(sv('polygon', { points: '11,2 1,8 11,14' }));
  return s;
}

export const linkPages = {
  mount(ctx) {
    const { screen, ui, zones } = ctx;
    const L = screen.strings || {};
    const rounds = screen.rounds, N = rounds.length;
    const trackingId = screen.tracking[0].id;
    const reduce = reducedMotion();
    const keyOf = (r) => KEY[r.kind];
    let alive = true;

    // the picks of the rounds played (a code each); a revisit reads the sent answer
    const sent = ctx.firstAnswer(trackingId);
    const fromSent = sent ? sent.response.split(',').map((p) => p.split('.')[1]) : null;
    const picks = (ctx.revisit && fromSent ? fromSent : ctx.flags.get('r') || []).slice(0, N);
    let ri = Math.min(picks.length, N - 1);
    let phase = 'idle'; // idle | from | choose | codes | shown | done
    let src = -1, dst = -1, chosen = [];

    /* ---- the head's tools: the progress ---- */
    const count = h('span', { class: 'm5-lp-count' });
    const dots = rounds.map(() => h('i'));
    const prog = h('div', { class: 'm5-lp-progress' }, count, h('span', { class: 'm5-lp-dots', 'aria-hidden': 'true' }, dots));

    /* ---- the brief: the round's text, then its feedback, then the result ---- */
    const rText = h('p', { class: 'm5-lp-rtext' });
    // (30 Dec 2026: the kit's feedback card; Next round stands inside it)
    let told = null, more = false;
    const tell = () => { if (told) zones.setFeedback({ ...told, actions: more ? [{ id: 'nextRound', label: ui.buttons.nextRound, onClick: () => onward() }] : [] }); };
    const showNext = (on, focus = false) => { more = on; tell(); if (on && focus) zones.band.querySelector('[data-action="nextRound"]')?.focus({ preventScroll: true }); };
    const fb = h('div', { class: 'm5-lp-fb', hidden: true }, zones.band);
    // (the end: the result takes the lead's place under the h1, the routine being over; the key line closes the card)
    const keyLine = h('p', { class: 'm5-lp-key' }, screen.keyLine || '');
    const end = h('div', { class: 'm5-lp-end', hidden: true }, screen.keyLine ? keyLine : null);
    const card = h('section', { class: 'm5-lp-card', }, rText, end, fb);

    /* ---- the screen: two pages (each a button), the lines, the chooser ---- */
    const wins = [0, 1].map((i) => {
      const host = h('span', {}), path = h('b', {});
      const body = h('span', { class: 'm5-lp-pbody', 'aria-hidden': 'true' });
      const code = h('span', { class: 'm5-lp-code', 'aria-hidden': 'true', hidden: true, dataset: { side: i ? 'right' : 'left' } }); // (under the page, once played)
      const el = h('button', { class: 'm5-lp-win', type: 'button', 'aria-pressed': 'false', dataset: { side: i ? 'right' : 'left' } },
        h('span', { class: 'm5-lp-chrome', 'aria-hidden': 'true' }, h('span', { class: 'm5-lp-wdots' }, h('i'), h('i'), h('i')), h('span', { class: 'm5-lp-addr' }, host, path)),
        body);
      return { el, host, path, body, code };
    });
    const lines = sv('svg', { class: 'm5-lp-lines', 'aria-hidden': 'true' });
    const chQ = h('p', { class: 'm5-lp-chq', id: 'm5-lp-chq' });
    const btnC = h('button', { class: 'm5-lp-pick', type: 'button', dataset: { kind: 'canonical' } }, arrowArt(false), h('span', {}, L.canonical));
    const btnH = h('button', { class: 'm5-lp-pick', type: 'button', dataset: { kind: 'hreflang' } }, arrowArt(true), h('span', {}, L.hreflang));
    const kinds = h('div', { class: 'm5-lp-kinds' }, btnC, btnH);
    const chips = h('div', { class: 'm5-lp-chips', hidden: true });
    const redo = h('button', { class: 'm5-lp-redo', type: 'button', dataset: { action: 'redo' } }, L.redo);
    const chooser = h('div', { class: 'm5-lp-chooser', role: 'group', 'aria-labelledby': 'm5-lp-chq', hidden: true },
      chQ, kinds, chips, redo);
    const scr = h('div', { class: 'm5-lp-screen', role: 'group', 'aria-label': L.screen || null }, wins.map((w) => w.el), wins.map((w) => w.code), lines, chooser);
    const rig = h('div', { class: 'm5-lp-rig' }, h('div', { class: 'm5-lp-monitor' }, scr), h('i', { class: 'm5-lp-neck', 'aria-hidden': 'true' }), h('i', { class: 'm5-lp-base', 'aria-hidden': 'true' }));
    const scene = h('div', { class: 'm5-lp', dataset: { interaction: '' } }, h('i', { class: 'm5-lp-desk', 'aria-hidden': 'true' }), card, rig);
    const live = h('p', { class: 'w-sr-only', 'aria-live': 'polite' });

    /* ---- geometry, in the screen's own px (the stage may be scaled) ---- */
    const anchor = (i) => { const w = wins[i].el; return { x: i ? w.offsetLeft : w.offsetLeft + w.offsetWidth, y: w.offsetTop + w.offsetHeight * 0.6 }; };
    const toClient = (p) => { const R = scr.getBoundingClientRect(), k = R.width / scr.offsetWidth || 1; return { x: R.left + p.x * k, y: R.top + p.y * k }; };
    const local = (e) => { const R = scr.getBoundingClientRect(), k = R.width / scr.offsetWidth || 1; return { x: (e.clientX - R.left) / k, y: (e.clientY - R.top) / k }; };
    const hit = (p) => wins.findIndex(({ el }) => p.x >= el.offsetLeft && p.x <= el.offsetLeft + el.offsetWidth && p.y >= el.offsetTop && p.y <= el.offsetTop + el.offsetHeight);

    // the demo hand points at page 1, then glides to page 2: where to drag (it presses nothing: screen.ghost.act false)
    const g = !ctx.revisit ? ctx.ghost({ type: screen.ghost?.type || 'join',
      steps: () => [{ el: wins[0].el, point: () => toClient({ x: anchor(0).x - 60, y: anchor(0).y }), sweep: true, hold: 500 },
        { el: wins[1].el, point: () => toClient({ x: anchor(1).x + 60, y: anchor(1).y }), sweep: true, slow: true, hold: 1200 }] }) : null;

    ctx.shell({ name: 'linkPages', head: { context: screen.context || null, action: screen.lead || null, tools: [g ? g.button : null, prog] }, body: [scene, live], feedback: false });
    ctx.zones.setHintVisible?.(false);

    /* ---- the lines ---- */
    // one link: a line from a to b; heads at b (one-way) or at both ends (both ways); dots at the ends while it is drawn
    function link(a, b, { heads = 0, state = 'draft', anim = false, stem = null } = {}) {
      const g2 = sv('g', { class: 'm5-lp-link', 'data-state': state, 'data-anim': String(anim && !reduce) });
      const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len;
      const inset = heads ? 4 : 0;
      const A = heads === 2 ? { x: a.x + ux * 14, y: a.y + uy * 14 } : { x: a.x + ux * inset, y: a.y + uy * inset };
      const B = heads ? { x: b.x - ux * 14, y: b.y - uy * 14 } : b;
      g2.append(sv('path', { d: `M${A.x.toFixed(1)} ${A.y.toFixed(1)}L${B.x.toFixed(1)} ${B.y.toFixed(1)}`, pathLength: 1 }));
      const head = (tip, sx, sy) => { const bx = tip.x - sx * 18, by = tip.y - sy * 18; return sv('polygon', { class: 'm5-lp-head', points: `${tip.x},${tip.y} ${bx - sy * 10},${by + sx * 10} ${bx + sy * 10},${by - sx * 10}` }); };
      if (heads >= 1) g2.append(head({ x: b.x - ux * 2, y: b.y - uy * 2 }, ux, uy));
      if (heads === 2) g2.append(head({ x: a.x + ux * 2, y: a.y + uy * 2 }, -ux, -uy));
      if (!heads) { g2.append(sv('circle', { cx: a.x, cy: a.y, r: 7 })); if (state !== 'drag') g2.append(sv('circle', { cx: b.x, cy: b.y, r: 7 })); }
      // (the chooser's stem: from the middle of the line down to the chooser under the pages)
      if (stem !== null) g2.append(sv('path', { class: 'm5-lp-stem', d: `M${((a.x + b.x) / 2).toFixed(1)} ${(a.y + 9).toFixed(1)}V${stem.toFixed(1)}` }));
      lines.replaceChildren(g2);
    }
    const clearLines = () => lines.replaceChildren();

    /* ---- a round ---- */
    function paintRound() {
      const r = rounds[ri];
      count.textContent = fmt(ui.progress.round, { i: ri + 1, n: N });
      dots.forEach((d, i) => { d.dataset.on = String(i < picks.length); d.dataset.now = String(i === ri && phase !== 'done'); });
      rText.textContent = r.text;
      r.pages.forEach((p, i) => {
        const w = wins[i];
        w.host.textContent = p.host; w.path.textContent = p.path;
        w.el.dataset.page = p.id;
        w.el.setAttribute('aria-label', fmt(L.page, { i: i + 1, url: p.host + p.path }) + ' ' + [p.title, ...(p.lines || []), p.tag].filter(Boolean).join(' '));
        w.body.replaceChildren(
          ...(p.art ? [h('span', { class: 'm5-lp-pic', dataset: { art: p.art } })] : []),
          h('span', { class: 'm5-lp-ptext' }, h('span', { class: 'm5-lp-ptitle' }, p.title), (p.lines || []).map((t) => h('span', { class: 'm5-lp-pline' }, t)), p.tag ? h('span', { class: 'm5-lp-ptag' }, p.tag) : null));
        w.body.dataset.art = String(!!p.art);
        w.code.hidden = true; w.code.textContent = '';
        w.el.setAttribute('aria-pressed', 'false'); delete w.el.dataset.sel; delete w.el.dataset.over;
      });
      clearLines(); chooser.hidden = true; fb.hidden = true;
      src = -1; dst = -1; chosen = [];
    }
    function setPhase(p) { phase = p; scene.dataset.phase = p; wins.forEach((w) => w.el.setAttribute('aria-disabled', String(!['idle', 'from'].includes(p)))); }

    function pickFrom(i) {
      src = i; setPhase('from');
      wins.forEach((w, j) => { w.el.setAttribute('aria-pressed', String(j === i)); if (j === i) w.el.dataset.sel = 'true'; else delete w.el.dataset.sel; });
      link(anchor(i), anchor(i), { state: 'drag' });
      live.textContent = fmt(L.fromSet, { url: rounds[ri].pages[i].host + rounds[ri].pages[i].path });
    }
    function clearFrom() {
      src = -1; setPhase('idle'); clearLines();
      wins.forEach((w) => { w.el.setAttribute('aria-pressed', 'false'); delete w.el.dataset.sel; });
    }
    // the line is drawn from a to b: the chooser opens on it
    function linked(a, b) {
      src = a; dst = b; setPhase('choose');
      wins.forEach((w, j) => { if (j === a) w.el.dataset.sel = 'true'; });
      chQ.textContent = L.choose; kinds.hidden = false; btnC.dataset.dir = a > b ? 'left' : 'right'; // (the arrow points the way the learner drew)
      chips.hidden = true; chooser.hidden = false;
      link(anchor(a), anchor(b), { state: 'set', stem: chooser.offsetTop });
      btnC.focus({ preventScroll: true });
    }
    function drawAgain() {
      const back = src >= 0 ? src : 0;
      chooser.hidden = true; clearFrom();
      wins[back].el.focus({ preventScroll: true });
    }
    function askCodes() {
      setPhase('codes'); chosen = [];
      chQ.textContent = L.codes; kinds.hidden = true; chips.hidden = false;
      chips.replaceChildren(...rounds[ri].chips.map((c) => {
        const b = h('button', { class: 'm5-lp-chip', type: 'button', 'aria-pressed': 'false', dataset: { code: c } }, c);
        b.addEventListener('click', () => {
          if (phase !== 'codes') return;
          chosen = chosen.includes(c) ? chosen.filter((x) => x !== c) : [...chosen, c];
          b.setAttribute('aria-pressed', String(chosen.includes(c)));
          if (chosen.length === 2) { setPhase('shown'); setTimeout(() => alive && decide('hreflang'), reduce ? 0 : 260); }
        });
        return b;
      }));
      link(anchor(src), anchor(dst), { state: 'set', stem: chooser.offsetTop });
      chips.querySelector('button').focus({ preventScroll: true });
    }

    // the pick is judged; the right link is drawn (the learner's own if right), the card says why; one try
    function decide(kind) {
      const r = rounds[ri];
      const fromId = r.pages[src].id;
      const code = kind === 'canonical' ? (r.kind === 'canonical' && fromId !== r.from ? 'r' : 'c')
        : (r.kind === 'hreflang' && !sameSet(chosen, Object.values(r.codes)) ? 'w' : 'h');
      const right = code === keyOf(r);
      picks.push(code);
      if (!ctx.revisit) ctx.flags.set('r', [...picks]);
      show(r, code, right, true);
      if (picks.length >= N) finish(true);
      else showNext(true, true);
    }
    // a played round as it stands after its pick (also on a revisit)
    function show(r, code, right, fresh) {
      setPhase('shown'); chooser.hidden = true;
      const idx = (id) => r.pages.findIndex((p) => p.id === id);
      wins.forEach((w) => { w.el.setAttribute('aria-pressed', 'false'); delete w.el.dataset.sel; });
      if (r.kind === 'canonical') {
        const a = idx(r.from), b = idx(r.to);
        link(anchor(a), anchor(b), { heads: 1, state: 'right', anim: fresh && !right });
        wins[a].code.textContent = L.relCanonical; wins[a].code.hidden = false;
      } else {
        link(anchor(0), anchor(1), { heads: 2, state: 'right', anim: fresh && !right });
        r.pages.forEach((p, i) => { wins[i].code.textContent = fmt(L.relHreflang, { code: r.codes[p.id] }); wins[i].code.hidden = false; });
      }
      told = right ? { state: 'correct', text: r.feedback.right } : { state: 'wrong', verdict: ui.feedback.revealed, text: r.feedback[code] || r.feedback.wrong || '' };
      fb.hidden = false; showNext(false);
      dots.forEach((d, i) => { d.dataset.on = String(i < picks.length); });
    }
    // after the last round: the result, the key line, Next (the one answer goes out here, once)
    function finish(send) {
      const x = picks.filter((c, i) => c === keyOf(rounds[i])).length;
      const line = fmt(L.result, { x, n: N });
      const act = ctx.zones.main.querySelector('.w-head-action');
      if (act) { act.textContent = line; act.dataset.result = 'true'; }
      live.textContent = line;
      end.hidden = false; showNext(false); setPhase('done');
      dots.forEach((d) => { d.dataset.now = 'false'; });
      if (send && !ctx.revisit && !ctx.firstAnswer(trackingId)) {
        ctx.answer({ trackingId, response: picks.map((c, i) => `${rounds[i].n}.${c}`).join(','), result: x === N ? 'correct' : 'wrong' });
      }
      ctx.complete();
      ctx.unlockNext({ focus: send });
    }
    // a revisit: the learner's own rounds, one by one from the first (each with its verdict; the result stays in the head)
    function again(focus) {
      const last = ri === N - 1;
      paintRound(); show(rounds[ri], picks[ri], picks[ri] === keyOf(rounds[ri]), false); finish(focus && last);
      if (!last) { end.hidden = true; showNext(true, focus); }
    }
    function onward() {
      if (ctx.revisit) { ri += 1; again(true); return; }
      if (phase !== 'shown' || picks.length >= N) return;
      ri = picks.length; paintRound(); setPhase('idle');
      wins[0].el.focus({ preventScroll: true });
    }
    btnC.addEventListener('click', () => { if (phase === 'choose') decide('canonical'); });
    btnH.addEventListener('click', () => { if (phase === 'choose') askCodes(); });
    redo.addEventListener('click', () => { if (phase === 'choose' || phase === 'codes') drawAgain(); });

    /* ---- the pages: a tap or a key (page A, then page B), or a drag from one to the other ---- */
    let drag = null, eatClick = false;
    const free = () => phase === 'idle' || phase === 'from';
    wins.forEach((w, i) => {
      w.el.addEventListener('click', () => {
        if (eatClick) { eatClick = false; return; }
        if (!free()) return;
        if (phase === 'from' && src === i) clearFrom();
        else if (phase === 'from') linked(src, i);
        else pickFrom(i);
      });
      w.el.addEventListener('pointerdown', (e) => {
        if (!free() || e.button !== 0) return;
        drag = { i, x0: e.clientX, y0: e.clientY, moved: false };
        w.el.setPointerCapture?.(e.pointerId);
      });
      w.el.addEventListener('pointermove', (e) => {
        if (!drag || drag.i !== i) return;
        if (!drag.moved && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 6) return;
        if (!drag.moved) { drag.moved = true; pickFrom(i); scene.dataset.drag = 'true'; }
        const p = local(e), over = hit(p);
        wins.forEach((x, j) => { if (j === over && j !== i) x.el.dataset.over = 'true'; else delete x.el.dataset.over; });
        link(anchor(i), over >= 0 && over !== i ? anchor(over) : p, { state: 'drag' });
      });
      const up = (e, cancel) => {
        if (!drag || drag.i !== i) return;
        const d = drag; drag = null; delete scene.dataset.drag;
        wins.forEach((x) => delete x.el.dataset.over);
        if (!d.moved) return; // (a tap: the click that follows picks the page)
        eatClick = true; setTimeout(() => { eatClick = false; }, 0);
        const over = cancel ? -1 : hit(local(e));
        if (over >= 0 && over !== i) linked(i, over); else clearFrom();
      };
      w.el.addEventListener('pointerup', (e) => up(e, false));
      w.el.addEventListener('pointercancel', (e) => up(e, true));
    });
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      if (phase === 'choose' || phase === 'codes') { e.preventDefault(); drawAgain(); }
      else if (phase === 'from') { e.preventDefault(); const back = src; clearFrom(); wins[back].el.focus({ preventScroll: true }); }
    };
    document.addEventListener('keydown', onKey);

    /* ---- start: a fresh game, a resumed one (the next round), or the finished game ---- */
    if (ctx.revisit && picks.length >= N) ri = 0;
    paintRound();
    if (ctx.revisit && picks.length >= N) requestAnimationFrame(() => { if (alive) again(false); });
    else if (picks.length >= N) {
      // (a game whose last pick was kept: the last round as it ended, the result)
      requestAnimationFrame(() => { if (!alive) return; show(rounds[N - 1], picks[N - 1], picks[N - 1] === keyOf(rounds[N - 1]), false); finish(!ctx.revisit); });
    } else {
      setPhase('idle');
      ctx.need(L.need || ui.footer.need?.default);
    }
    // (the screen's size changed: the drawn link follows the pages)
    const ro = new ResizeObserver(() => {
      if ((phase === 'shown' || phase === 'done') && picks[ri]) { const was = phase; show(rounds[ri], picks[ri], picks[ri] === keyOf(rounds[ri]), false); if (was === 'done') { setPhase('done'); showNext(ctx.revisit && ri < N - 1); } else showNext(picks.length < N); }
      else if (phase === 'choose' || phase === 'codes') link(anchor(src), anchor(dst), { state: 'set', stem: chooser.offsetTop });
    });
    ro.observe(scr);
    return { unmount() { alive = false; ro.disconnect(); document.removeEventListener('keydown', onKey); } };
  },
  words(screen) {
    const L = screen.strings || {};
    const head = [screen.context, screen.lead];
    const r = [...screen.rounds].sort((a, b) => b.text.length - a.text.length)[0]; // one round shows at a time
    const last = screen.rounds[screen.rounds.length - 1];
    return [['round', [...head, r.text]], ['chooser', [...head, r.text, L.choose]], ['codes', [...head, r.text, L.codes]],
      ['end', [screen.context, L.result, last.text, screen.keyLine]]]; // (the result takes the lead's place)
  },
};
