// The score line (kit 0.3.36, INT-23; Noy on EAI M4 L4, 27 Dec 2026: "tries? counted?"): before the first answer every graded
// screen says whether it counts and how many tries it gives, in one fixed place, the top right of the head. The engine draws
// it from the tracking data (showScore, called after every mount); a type only says when one try is left (ctx.triesLeft).
//   what counts   the engine's own list of the lesson's scored interactions, so the line can never disagree with the score
//   how many      a placement type gives two Checks; every other graded type gives one try, for each question it asks
//   a lesson's own type  the kit cannot know its tries: the content says scoreTries: 1, 2 or "each" (or its own words, scoreNote)
//   its own words  screen.scoreNote (and scoreLeft, after a first wrong Check) replace the kit's; scoreLine: false = no line
//   never two     a screen that already says it (in its heading, context, lead, or a line of its own) gets none
// The pure half (scoreInfo, saysItself) is read by tools/rules-content.mjs too: no import, no DOM there.

// "Scored, one try · ...", "Counts in your score", "It counts in your score, with two tries", "Practice, not scored"
export const SAYS = /\bin your score\b|\bnot scored\b|\bscored\s*[:,·]|\b(?:one|two) tr(?:y|ies)\b|\bthere is no score\b/i;
export const saysItself = (text) => SAYS.test(String(text || ''));

// how many tries a kit type gives: 'two' (two Checks), 'one' (one try, for each question), '' (it says it itself)
function kindOf(s) {
  if (s.mode === 'instant') return ''; // (0.1.0's judging of every drop: no Checks to count)
  if (['sortDeck', 'flags', 'highlight'].includes(s.template) || (s.template === 'bpmn' && s.variant === 'label') || (s.template === 'decision' && s.variant === 'fields')) return 'two';
  return 'one';
}

// { kind: 'yes' | 'no' | 'part', which: [question numbers that count], of, tries: 'one' | 'each' | 'two' | '' } or null (nothing
// graded here). counts(trackingId): is this interaction in the lesson's score; own: the type is the lesson's
export function scoreInfo(s, { counts, own = false }) {
  if (!s || s.scoreLine === false) return null;
  let list = [...(s.tracking || []), ...(s.stops || []).map((x) => x.tracking)].filter((t) => t && t.result !== 'neutral');
  if (s.template === 'voices') list = list.slice(0, 1); // (what the people say; its closing sentence is a practice of the same)
  if (!list.length && s.notScored !== true) return null;
  const on = list.map((t) => !!counts(t.id));
  const n = on.filter(Boolean).length;
  const kind = !n ? 'no' : n === list.length ? 'yes' : 'part';
  let tries = '';
  if (own) tries = s.scoreTries === 2 ? 'two' : s.scoreTries === 'each' ? 'each' : s.scoreTries === 1 ? 'one' : '';
  else if (list.length) {
    // one interaction can hold several questions (decision cases, voices: a matching, "1.pain,2.funds")
    const asks = Math.max(list.length, ...list.map((t) => (t.type === 'matching' ? String(t.key || t.correctResponse || '').split(',').length : 1)));
    tries = kindOf(s);
    if (tries === 'one' && asks > 1) tries = s.template === 'voices' ? 'line' : 'each';
  }
  return { kind, which: on.map((x, i) => (x ? i + 1 : 0)).filter(Boolean), of: list.length, tries };
}

export function scoreWords(info, ui, left = false) {
  const t = ui.score || {};
  const fill = (x, v) => String(x || '').replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m));
  const head = info.kind === 'yes' ? t.counts : info.kind === 'no' ? String(ui.notScored || '').replace(/\.?\s*$/, '.')
    : info.which.length === 1 ? fill(t.partOne, { n: info.which[0] }) : fill(t.part, { x: info.which.length, n: info.of });
  return [head, left ? t.left : t[info.tries]].filter(Boolean).join(' ');
}

// showScore({ zones, screen, ui, counts, own }): draws the line, or null. Returns { left(), only(id), done() }.
export function showScore({ zones, screen, ui, counts, own }) {
  const { main, instruction } = zones;
  const info = scoreInfo(screen, { counts, own });
  if (!info || (own && !screen.scoreNote && !info.tries && screen.notScored !== true)) return null;
  const seen = [...main.querySelectorAll('*')].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim()) && !e.closest('.w-sr-only, [hidden], .w-opt, button'));
  if (seen.some((e) => saysItself(e.textContent) || (screen.scoreNote && e.textContent.trim() === screen.scoreNote))) return null;
  const el = document.createElement('p');
  el.className = 'w-notscored w-score-line';
  el.id = 'w-score-line';
  el.dataset.kind = info.kind;
  el.textContent = screen.scoreNote || scoreWords(info, ui);
  main.append(el);
  instruction.setAttribute('aria-describedby', el.id); // the heading takes the focus on arrival: a screen reader hears both
  // the one place is the head's top right. Over a heading or a panel that reaches it, the line moves up, clear of it (a heading
  // that starts at its height wraps); with no room left above (under 8 px from the bar) it stands in the panel's own top right
  // corner. In a scene of voices, a bubble that comes up under it sends it to the left for that line
  const place = () => {
    if (el.hidden) return;
    delete main.dataset.scoreTight;
    el.style.top = el.style.right = el.style.left = '';
    const k = main.getBoundingClientRect().height / main.offsetHeight || 1;
    const hit = (r, gap = 0) => { const b = el.getBoundingClientRect(); return r.width > 0 && r.right > b.left - gap * k && r.left < b.right && r.top < b.bottom + gap * k && r.bottom > b.top; };
    main.style.setProperty('--score-w', Math.ceil(el.offsetWidth) + 24 + 'px');
    const M = main.getBoundingClientRect(), over = (r) => (r.top - M.top) / k - el.offsetHeight - 8; // its top, 8 px clear of r
    const title = instruction.getBoundingClientRect();
    if (instruction.closest('.w-head') && hit(title, 8)) { if (over(title) >= 8) el.style.top = over(title) + 'px'; else main.dataset.scoreTight = 'true'; }
    if ([...main.querySelectorAll('.w-vc-bubble')].some((p) => hit(p.getBoundingClientRect(), 8))) Object.assign(el.style, { left: getComputedStyle(el).right, right: 'auto' });
    const panel = [...main.querySelectorAll('.w-sheet, .d2-panel')].map((p) => p.getBoundingClientRect()).find((r) => hit(r, 8));
    if (!panel) return;
    if (over(panel) >= 8) el.style.top = over(panel) + 'px';
    else Object.assign(el.style, { top: (panel.top - M.top) / k + 20 + 'px', right: (M.right - panel.right) / k + 26 + 'px' });
  };
  place();
  if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(place);
  // the panel grows with its feedback card and slides up under it; a new bubble comes with each line
  const ro = new ResizeObserver(place);
  ro.observe(main);
  main.querySelectorAll('.w-sheet, .d2-panel').forEach((p) => ro.observe(p));
  const isBubble = (n) => !!n.classList?.contains('w-vc-bubble');
  const mo = new MutationObserver((list) => { if (list.some((x) => (x.type === 'childList' ? [...x.addedNodes].some(isBubble) : x.attributeName === 'data-fb' || isBubble(x.target)))) place(); });
  mo.observe(main, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-fb', 'style'] });
  const onEnd = (e) => { if (e.target.matches?.('.w-sheet, .d2-panel')) place(); };
  main.addEventListener('transitionend', onEnd);
  return {
    only(id) { if (el.hidden || screen.scoreNote) return; el.textContent = scoreWords({ kind: counts(id) ? 'yes' : 'no', tries: 'one' }, ui); place(); },
    left() { if (!el.hidden) { el.textContent = screen.scoreLeft || (screen.scoreNote ? screen.scoreNote : scoreWords(info, ui, true)); place(); } },
    done() { el.hidden = true; delete main.dataset.scoreTight; instruction.removeAttribute('aria-describedby'); ro.disconnect(); mo.disconnect(); main.removeEventListener('transitionend', onEnd); },
  };
}