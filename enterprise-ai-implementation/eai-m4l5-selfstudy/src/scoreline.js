// The score line (kit 0.3.36, INT-23; Noy on EAI M4 L4, 27 Dec 2026: "tries? counted?"). Kit 0.3.37 (Noy, 28 Dec 2026): it says
// which try the learner is on, and nothing else: "Try 1 of 2", after a first wrong Check "Try 2 of 2"; "1 try" where there is
// one. Small and still, in one place, the top right of the head. It stays on the try that was used once the item is answered,
// and a revisit shows the same. Outside the score: nothing.
//   what counts   the engine's own list of the lesson's scored interactions, so the line can never disagree with the score
//   how many      a placement type gives two Checks; every other graded type gives one try, for each question it asks
//   a lesson's own type  the kit cannot know its tries: the content says scoreTries (1, 2 or "each": one try for each question;
//                 "first": the learner may go on trying and the first answer is the one scored: "1 try" until it, then no line)
//   the second try  ctx.secondTry(), in the first wrong Check. The kit's own types would need no call: a two-Check type whose
//                 strip says "wrong" before its answer is sent has just started its second try (true on older kits too)
//   the item on screen  ctx.scoreOf(trackingId) when a screen moves on to its next interaction; null = none on screen. A film
//                 has one only while a question stands open
// showScore is called after every mount. It imports nothing, and takes from the engine only what its arguments name.
// The pure half (saysItself) is read by tools/rules-content.mjs too: no DOM there.

// a sentence of the lesson that says what the line says: "Scored, one try · ...", "It counts in your score, with two tries"
export const SAYS = /\bin your score\b|\bnot scored\b|\bscored\s*[:,·]|\b(?:one|two|1|2) tr(?:y|ies)\b|\bthere is no score\b/i;
export const saysItself = (text) => SAYS.test(String(text || ''));

// how many tries a kit type gives: 2 (two Checks), 1 (one try, for each question), 0 (it cannot be said)
function triesOf(s) {
  if (s.mode === 'instant') return 0; // (0.1.0's judging of every drop: no Checks to count)
  return ['sortDeck', 'flags', 'highlight'].includes(s.template) || (s.template === 'bpmn' && s.variant === 'label') || (s.template === 'decision' && s.variant === 'fields') ? 2 : 1;
}

// { ids: the screen's graded interactions, on: those in the score, tries: 2 | 1 | 0 }, or null (nothing graded here)
// counts(trackingId): is this interaction in the lesson's score; own: the type is the lesson's
export function scoreInfo(s, { counts, own = false }) {
  if (!s || s.scoreLine === false) return null;
  const ids = [...(s.tracking || []), ...(s.stops || []).map((x) => x.tracking)].filter((t) => t && t.result !== 'neutral').map((t) => t.id);
  if (!ids.length && s.notScored !== true) return null;
  return { ids, on: ids.filter((id) => counts(id)), tries: own ? (Array.isArray(s.scoreTries) ? Math.max(...s.scoreTries) : s.scoreTries === 2 ? 2 : s.scoreTries ? 1 : 0) : triesOf(s), each: own && Array.isArray(s.scoreTries) ? s.scoreTries : null, firstOnly: own && s.scoreTries === 'first' };
}

// the small labels of a head (kicker, context tag, chip): what says "practice", "scored" or the tries goes out of them.
// "Practice" goes; "Practice · Brisa" keeps "Brisa"
const LABELS = '.w-head .w-eyebrow, .w-head .w-key-label, .w-head .w-context, .w-head .w-field-chip, .w-head-row .w-field-chip, .w-head-tools > .w-chip-guess';
const SAME = /(^|\s*[·|,:]\s*)(?:practice|scored|not scored|graded|counts(?: in your score)?|(?:one|two|1|2) tr(?:y|ies)(?: each)?)\.?(?=\s*(?:[·|,:]|$))/gi;
export function withoutScore(text) {
  const old = String(text || '').trim(), left = old.replace(SAME, '').replace(/^[\s·|,:]+/, '');
  return left === old ? old : left.charAt(0).toUpperCase() + left.slice(1);
}

const PANELS = '.w-sheet, .d2-panel, .w-stop-panel'; // the light panels a question stands in (a film's stop too)
// showScore({ zones, screen, ui, counts, own, revisit, item, first, saved, save }): draws the line, or null
//   item    the interaction on screen (undefined: the screen never said; null: none)
//   first(id)  the learner's first answer { result }, or null
//   saved   the tries used on an earlier visit, one character for each interaction ("1", "2"); save(text) keeps them
// Returns { second(), item(id), answered(), finish(), done() }
export function showScore({ zones, screen, ui, counts, own, revisit = false, item, first = () => null, saved = '', save = () => {} }) {
  const { main, instruction, band } = zones;
  const info = scoreInfo(screen, { counts, own });
  // a warm-up's small "Not scored" chip goes
  const chip = main.querySelector('.w-head-tools > .w-chip-guess');
  if (chip && !withoutScore(chip.textContent)) chip.remove();
  if (!info || (own && !info.tries && screen.notScored !== true)) return null;
  [...main.querySelectorAll(LABELS)].forEach((l) => {
    const words = [...l.querySelectorAll('span')].find((x) => x.textContent.trim()) || l, was = words.textContent.trim(), now = withoutScore(was);
    if (now === was) return;
    if (now) words.textContent = now; else l.remove();
  });
  if (!info.on.length || !info.tries) return null; // (outside the score: no line)

  const used = info.ids.map(() => 1); // the try each interaction is on, this visit
  let now = item; // the interaction on screen
  let over = revisit; // the screen is answered: nothing changes any more
  const film = screen.template === 'video';
  // the try to show: on a revisit the one that was used. A visit saved before the kit kept it: a wrong answer took both
  // Checks; a right one cannot be told, and the line stays away
  const tryOf = () => {
    const i = Math.max(0, info.ids.indexOf(now));
    if (!revisit) return used[i];
    if (Number(saved[i])) return Number(saved[i]);
    return (now ? [now] : info.ids).some((id) => first(id)?.result === 'wrong') ? 2 : 0;
  };
  const words = () => {
    if (now === null || (now && !counts(now)) || (film && main.dataset.side !== 'stop')) return '';
    if (info.firstOnly && (now ? [now] : info.on).every((id) => first(id))) return '';
    if ((info.each?.[Math.max(0, info.ids.indexOf(now))] ?? info.tries) === 1) return ui.score.one; // (each: this lesson's E2, 2 then 1)
    const i = tryOf();
    return i ? ui.score.of.replace('{i}', i).replace('{n}', info.tries) : '';
  };

  const el = document.createElement('p');
  el.className = 'w-score-line';
  el.id = 'w-score-line';
  // a change is read out once, politely, after the feedback; the first words are read with the heading, which takes the focus
  el.setAttribute('aria-live', 'polite');
  el.setAttribute('aria-atomic', 'true');
  main.append(el);
  instruction.setAttribute('aria-describedby', el.id);

  // the one place is the head's top right, and it stays there. A heading that stands in a panel: the panel's own top right corner
  // (left of the panel's tag, when it has one there), so the line moves only with its panel. A panel beside the heading: the right
  // end of the heading's own column. A heading that would run under the line wraps (scoreTight). In a scene of voices, a bubble that
  // comes up under it sends it to the left for that line
  const linesOf = (box) => { const out = [], w = document.createTreeWalker(box, NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) { if (!n.nodeValue.trim() || el.contains(n) || n.parentElement.closest('.w-sr-only, [hidden]')) continue; const r = document.createRange(); r.selectNodeContents(n); out.push(...r.getClientRects()); } return out; };
  const painted = (e) => { const c = getComputedStyle(e).backgroundColor.match(/[\d.]+/g) || []; return c.length === 3 || Number(c[3]) > 0.5; }; // (a clear sheet only holds the parts: its heading stands on the ground)
  // "Show me how", a tag or a counter at the head's right end: the line stands on its row, to its left
  const besideTools = () => {
    const head = instruction.closest('.w-head, .w-head-row'), title = instruction.getBoundingClientRect(), K1 = main.getBoundingClientRect().height / main.offsetHeight || 1;
    const b = el.getBoundingClientRect(), t = head && [...head.children].filter((c) => !c.contains(instruction)).map((c) => c.getBoundingClientRect()).filter((r) => r.width > 0 && r.left > title.left + 100 * K1 && r.right > b.left - 12 * K1 && r.top < b.bottom + 24 * K1 && r.bottom > b.top)
      .sort((p, q) => p.left - q.left)[0];
    if (!t) return;
    const M = main.getBoundingClientRect();
    Object.assign(el.style, { right: (M.right - t.left) / K1 + 12 + 'px', top: ((t.top + t.bottom) / 2 - M.top) / K1 - el.offsetHeight / 2 + 'px' });
  };
  const place = () => {
    const say = words();
    if (el.textContent !== say) el.textContent = say; // (the same words set again would be read out again)
    el.hidden = !say;
    delete main.dataset.scoreTight;
    if (!say) return;
    el.style.top = el.style.right = el.style.left = el.style.visibility = '';
    const k = main.getBoundingClientRect().height / main.offsetHeight || 1, M = main.getBoundingClientRect();
    const hit = (r, gap = 0) => { const b = el.getBoundingClientRect(); return r.width > 0 && r.right > b.left - gap * k && r.left < b.right && r.top < b.bottom + gap * k && r.bottom > b.top; };
    const at = (right, top) => Object.assign(el.style, { right: right + 'px', top: top + 'px' });
    const tight = () => { if (linesOf(instruction).some((r) => hit(r, 8))) main.dataset.scoreTight = 'true'; };
    main.style.setProperty('--score-w', Math.ceil(el.offsetWidth) + 24 + 'px');
    const sheet = instruction.closest(PANELS), inPanel = sheet && painted(sheet);
    if (inPanel) {
      const P = sheet.getBoundingClientRect();
      at((M.right - P.right) / k + 26, (P.top - M.top) / k + 20);
      besideTools();
      tight();
      return;
    }
    const title = instruction.getBoundingClientRect(), line = el.getBoundingClientRect(), panels = [...main.querySelectorAll(PANELS)].filter((p) => p !== sheet).concat(sheet ? [...sheet.querySelectorAll('*')].filter((e) => e.offsetWidth > 200 && painted(e)) : []).map((p) => p.getBoundingClientRect()).filter((r) => r.width > 0);
    const beside = title.width > 1 && panels.find((r) => r.left >= title.left + 100 * k && r.left < line.right && r.right > line.left && r.top < title.bottom);
    if (beside) {
      // the heading's own column: its widest parent that ends before the panel (a heading can be as narrow as its words)
      let end = title.right;
      for (let e = instruction.parentElement; e && e !== main; e = e.parentElement) { const r = e.getBoundingClientRect().right; if (r > beside.left) break; end = Math.max(end, r); }
      at((M.right - Math.min(beside.left - 24 * k, end)) / k, sheet ? Math.max(28, (sheet.getBoundingClientRect().top - M.top) / k) : 28); // (a clear sheet stands in the middle: the line keeps to its top edge)
    }
    besideTools();
    tight();
    if ([...main.querySelectorAll('.w-vc-bubble')].some((p) => hit(p.getBoundingClientRect(), 8))) Object.assign(el.style, { left: getComputedStyle(el).right, right: 'auto' });
    // a panel under the head that grows up to the line: the line moves up, clear of it
    const under = panels.find((r) => hit(r, 8)), top = under && (under.top - M.top) / k - el.offsetHeight - 8;
    if (under && top >= 8) el.style.top = top + 'px';
    else if (under) { at((M.right - under.right) / k + 26, (under.top - M.top) / k + 20); if (linesOf(main).some((r) => hit(r, 4))) el.style.visibility = 'hidden'; }
  };
  const second = () => {
    const i = Math.max(0, info.ids.indexOf(now));
    if (over || info.tries < 2 || used[i] > 1) return;
    used[i] = 2;
    place();
  };
  place();
  if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(place);
  // the panel grows with its feedback card and slides up under it; a new bubble comes with each line; a film's question opens
  const ro = new ResizeObserver(place);
  ro.observe(main);
  main.querySelectorAll(PANELS).forEach((p) => ro.observe(p));
  const isBubble = (n) => !!n.classList?.contains('w-vc-bubble');
  const mo = new MutationObserver((list) => {
    // the kit's own two-Check types: the strip says "wrong" and the screen is not answered yet = the second try starts
    if (!own && list.some((x) => x.target === band && x.attributeName === 'data-state') && band.dataset.state === 'wrong') second();
    if (list.some((x) => (x.type === 'childList' ? [...x.addedNodes].some(isBubble) : x.attributeName === 'data-fb' || x.attributeName === 'data-side' || (x.attributeName === 'hidden' && x.target.matches('.w-showme')) || isBubble(x.target)))) place();
  });
  mo.observe(main, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-fb', 'data-side', 'data-state', 'style', 'hidden'] });
  const onEnd = (e) => { if (e.target.matches?.(PANELS)) place(); };
  main.addEventListener('transitionend', onEnd);
  return {
    second,
    item(id) { now = id; place(); },
    answered() { if (info.firstOnly) place(); },
    finish() { if (over) return; over = true; if (info.tries > 1) save(used.join('')); },
    done() { ro.disconnect(); mo.disconnect(); main.removeEventListener('transitionend', onEnd); delete main.dataset.scoreTight; instruction.removeAttribute('aria-describedby'); el.remove(); },
  };
}
