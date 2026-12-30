// Intro and Chapter 1 presentation templates, "Hybrid cinematic" look (NL1), frames in
// planning/design-reference/hybrid-cinematic/screens-intro-ch2.html:
//   title      (O1)  dark: O1's photo under its veil, the dark bar over it (FX2 C: its logo is the
//                    screen's), no footer; programme and lesson line, h1, the quote with a turquoise mark,
//                    "Start the lesson".
//   moduleMap  (O2)  Focus: "Where we are" and h1; five lesson stations on a line (ARIA tabs: arrow
//                    keys move, Enter or Space opens, roving tabindex), each a disc (done = navy check,
//                    today = turquoise ring with its number and a "Today" chip, to come = outline) with
//                    its lesson and title; the open lesson's line in a card whose caret follows it, after its status in one bold
//                    word, which the kit writes (Done, Today, Next, Later: util.js stationLine, kit 0.3.37).
//                    Today's lesson is open on arrival. Ghost hand type "tabs" (the station the content
//                    names, once).
//   goals      (O3)  Focus: the deliverable in a figure card, five numbered goal tiles; the full goal in
//                    a glass tooltip above the tile on hover or focus.
//   warmup     (W1)  Stage: the question on a glass card over the photo (bulb, "Warm-up", "Not scored");
//                    the panel holds "Make your best guess." and the answers as a radio group. Any pick
//                    is neutral (navy outline and dot, no right or wrong colours); the pick can change.
//                    Next after a pick. One neutral interaction; a later pick goes out as a retry.
//   concept    (K1)  Focus: the "Key idea" pill, h1, one line; two figure cards with an arrow between
//                    them, their line drawings draw on (1.2 s); the evidence line and source at the foot.
//   keyParts   (K2)  Focus: the K1 head, three numbered figure cards on a line (arrows between); the case
//                    toggle top right adds each card's case line.
//   keyColumns (K4)  NL3, by analogy (no frame): the K1 head, two figure cards side by side, no arrow:
//                    "Good fit" in teal ink, "Poor fit" in K1's grey; each lists its kinds of step (the
//                    term in bold, its line after it) with a check or a cross mark.
// Title, module map, goals and key idea are presentation screens (screen.presentation): the engine
// marks them done on arrival, so Next never locks. All text comes from the content.
import { h, stationLine } from '../util.js?v=a72ee42f';
import { glyph, icon } from '../icons.js?v=a72ee42f';
import { scaleOf } from '../ghost.js?v=a72ee42f';
import { letter } from '../tracking/index.js?v=a72ee42f';
import { layout, frame, sheet, glassKicker, arrowNav, splitFirst, buildUp } from './stage.js?v=a72ee42f';
import { figureCard, guessFlow } from './decision.js?v=a72ee42f';

/* ---------- title (O1) ---------- */
export const title = {
  scene: () => 'title',
  mount(ctx) {
    const { screen, ui, zones } = ctx;
    const start = h('button', { class: 'w-btn w-start', type: 'button', dataset: { action: 'start' }, onclick: () => ctx.next() },
      h('span', {}, ui.buttons[screen.start]), glyph('g-arrow-o1', { size: 25.6 }));
    // the quote mark is drawn, so the typographic marks around the content's quote are left out
    const quote = String(screen.quote || '').replace(/^[“"]+|[”"]+$/g, '');
    layout(ctx, 'title',
      h('section', { class: 'w-o1-body' },
        h('p', { class: 'w-title-program' }, [screen.program, screen.kicker].filter(Boolean).join(' · ')),
        zones.instruction,
        // v2: the deck's subtitle (slide 1) under the h1
        screen.sub ? h('p', { class: 'w-title-sub' }, screen.sub) : null,
        h('div', { class: 'w-o1-quote' }, glyph('g-quote', { size: 33.28 }), h('p', { class: 'w-title-quote' }, quote)),
        h('div', { class: 'w-title-actions' }, start)));
    return { unmount() {} };
  },
};

/* ---------- moduleMap (O2) ---------- */
// kit 0.3.1 (KIT-FIX-PLAN A5): the stations' geometry is computed from their number: at most 215.04 apart and 204.8 wide
// (five stations, 16.8cqw and 16cqw at 1280); more stations share the card's width (1075.2), 11.04 apart at their edges.
const PITCH_MAX = 215.04, STATION_MAX = 204.8, CARD_W = 1075.2, STATION_GAP = 11.04;
export const mapGeometry = (n) => {
  // kit 0.3.46 (Noy, 30 Dec 2026): two to four stations stand as far apart as five do, so the axis is shorter, in the middle
  // (0.3.38 spread them along the whole line: too far apart). The card under them keeps its full width in every lesson.
  const pitch = Math.min(PITCH_MAX, (CARD_W + STATION_GAP) / Math.max(1, n));
  const station = Math.min(STATION_MAX, pitch - STATION_GAP);
  const list = (n - 1) * pitch + station;
  return { pitch, station, list, card: n < 5 ? CARD_W : Math.min(CARD_W, list + 10.24) };
};
export const moduleMap = {
  mount(ctx) {
    const { screen, ui, zones } = ctx;
    const mm = ui.moduleMap;
    const stations = screen.stations;
    const today = Math.max(0, stations.findIndex((st) => st.status === 'today'));
    const G = mapGeometry(stations.length), PITCH = G.pitch, STATION_W = G.station;
    const panelId = 'w-map-panel';
    const caret = h('i', { class: 'w-map-caret', 'aria-hidden': 'true' });
    const panelText = h('p', { class: 'w-map-panel-text' });
    const panel = h('section', { class: 'w-map-panel', id: panelId, role: 'tabpanel', tabindex: '0' }, caret, panelText);

    // kit 0.3.46 (Noy, 30 Dec 2026): the open line has no status word (Done, Today, Next, Later), the discs show it; a screen
    // reader still hears it with the station. A word written in the lesson's own text ("Next: ...") is taken off (stationLine)
    const lines = stations.map((st, i) => stationLine(stations, i, mm));
    const srStatus = (st, i) => (['next', 'later'].includes(lines[i].key) ? lines[i].word.toLowerCase() + ', ' + mm.status.next : mm.status[st.status] || mm.status.next);
    const tabs = stations.map((st, i) => {
      const isToday = st.status === 'today';
      // (Noy, 16 Nov 2026: the numbers 1 and 2 are the components, they stay; done = a small check on the disc)
      const disc = h('span', { class: 'w-map-disc', 'aria-hidden': 'true' }, st.status === 'done' && !st.n ? glyph('g-check', { size: 40.96 }) : st.n || String(i + 1),
        st.status === 'done' && st.n ? h('span', { class: 'd-done-badge' }, glyph('g-check-b', { size: 15 })) : null);
      const tab = h('button', { class: 'w-map-tab', type: 'button', role: 'tab', id: 'w-map-tab-' + st.id, 'aria-selected': 'false', 'aria-controls': panelId, tabindex: '-1',
        dataset: { station: st.id, status: st.status } },
        isToday ? h('span', { class: 'w-map-today', 'aria-hidden': 'true' }, mm.today) : null,
        disc,
        h('span', { class: 'w-map-labels' }, h('b', { class: 'w-map-kicker' }, st.kicker), st.title ? h('span', { class: 'w-map-title' }, st.title) : null,
          // kit 0.3.1: the station's format in the course's own word ("Self-study", "With the trainer"), a small tag
          st.format ? h('span', { class: 'w-map-format' }, st.format) : null),
        h('span', { class: 'w-sr-only' }, ', ' + srStatus(st, i))); // (kit 0.3.36: a status the ui does not name, such as "later", was read as "undefined")
      tab.style.left = i * PITCH + 'px';
      tab.style.width = STATION_W + 'px';
      return { st, tab, disc };
    });
    // the line: navy from the first station to today's, then the stone line to the last one
    const centre = (i) => i * PITCH + STATION_W / 2;
    const lineDone = h('i', { class: 'w-map-line w-map-line-done', 'aria-hidden': 'true' });
    const lineNext = h('i', { class: 'w-map-line', 'aria-hidden': 'true' });
    Object.assign(lineDone.style, { left: centre(0) + 'px', width: centre(today) - centre(0) + 'px' });
    Object.assign(lineNext.style, { left: centre(today) + 'px', width: centre(stations.length - 1) - centre(today) + 'px' });
    const list = h('div', { class: 'w-map-tabs', role: 'tablist', 'aria-label': mm.label }, lineDone, lineNext, tabs.map((x) => x.tab));
    list.style.width = G.list + 'px';
    panel.style.width = G.card + 'px';
    list.dataset.n = String(stations.length);
    const openIndex = () => tabs.findIndex((x) => x.tab.getAttribute('aria-selected') === 'true');
    function open(i, { focus = false } = {}) {
      tabs.forEach((x, j) => { x.tab.setAttribute('aria-selected', String(i === j)); x.tab.tabIndex = i === j ? 0 : -1; });
      const st = stations[i];
      panel.setAttribute('aria-labelledby', tabs[i].tab.id);
      panel.dataset.station = st.id;
      panelText.textContent = lines[i].text;
      // the caret sits under the open station (the card is wider than the line of stations, both centred)
      caret.style.left = centre(i) + (G.card - G.list) / 2 - 11.52 + 'px';
      if (focus) tabs[i].tab.focus();
    }
    // arrow keys move the focus (and the tab stop); Enter or Space opens (manual activation)
    list.addEventListener('keydown', (e) => {
      const i = tabs.findIndex((x) => x.tab === document.activeElement);
      if (i < 0) return;
      const j = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (j === undefined) return;
      e.preventDefault();
      const k = (j + tabs.length) % tabs.length;
      tabs.forEach((x, n) => { x.tab.tabIndex = n === k ? 0 : -1; });
      tabs[k].tab.focus();
    });
    // FX1 D1: the first station not open shows a small "Click to open" cue until any station is opened
    const cueAt = tabs.findIndex((x) => x.st.status !== 'today' && !x.st.open);
    // (v2: screen.cue false when the h1 already says to click)
    const cue = cueAt >= 0 && !ctx.revisit && screen.cue !== false ? h('span', { class: 'w-map-cue', 'aria-hidden': 'true' }, mm.clickToOpen) : null;
    if (cue) tabs[cueAt].tab.prepend(cue);
    tabs.forEach((x, i) => x.tab.addEventListener('click', () => { cue?.remove(); open(i); }));
    // stations not opened keep the selected one reachable by Tab when focus left the list
    list.addEventListener('focusout', (e) => { if (!list.contains(e.relatedTarget)) tabs.forEach((x, n) => { x.tab.tabIndex = n === openIndex() ? 0 : -1; }); });

    const home = Math.max(0, stations.findIndex((st) => st.open));
    open(home);
    // the ghost hand shows the first click once, on the station the content names (O2: Lesson 1);
    // it taps it (that lesson opens), then today's lesson opens again. The frame has no "Show me" here.
    if (screen.ghost) ctx.ghost({
      type: screen.ghost.type,
      delay: screen.ghost.delay ?? null, // FX6: O2 waits for its build-up (the stations come in one by one)
      // the fingertip rests on the disc's upper right, as in the frame (8 px right of its centre, 6 px under its top)
      steps: () => { const i = Math.max(0, stations.findIndex((st) => st.id === screen.ghost.target)); const d = tabs[i].disc;
        return [{ point: () => { const r = d.getBoundingClientRect(), k = scaleOf(d); return { x: r.left + r.width / 2 + 8 * k, y: r.top + 6 * k }; }, tap: () => open(i), hold: 700 }]; },
      restore: () => open(home),
    });

    // kit 0.3.0: the one frame (stage.js frame): the eyebrow, the h1, the line as the action line; the stations and the
    // open lesson's card centred in the body region
    frame(ctx, 'map', {
      head: { eyebrow: screen.eyebrow, icon: 'overview', action: screen.line || null },
      body: [h('div', { class: 'w-map' }, list), panel],
    });
    // FX1 D1: the build-up, once: the line draws, the stations come in one by one, then the open card;
    // "Today" gets one soft pulse (no ghost hand on O2)
    if (!ctx.revisit) {
      const t = buildUp([[lineDone, 'line'], [lineNext, 'line'], ...tabs.map((x) => x.tab), panel], { start: 100, step: 200 });
      buildUp([[tabs[today].tab.querySelector('.w-map-today'), 'pulse'], cue], { start: t, step: 0 });
    }
    return { unmount() {} };
  },
};

/* ---------- goals (O3) ---------- */
// FX1 D2: the goal tiles are buttons (ARIA tabs, as O2's stations: arrow keys move, Enter or Space
// opens); the selected goal's full wording shows in a detail card under the tiles, its caret under
// the tile (O2's card). Tile 1 is open on arrival. No tooltip over the heading. Build-up once.
export const goals = {
  mount(ctx) {
    const { screen, zones } = ctx;
    const d = screen.deliverable;
    const [lead, rest] = splitFirst(d.text);
    const panelId = 'w-goal-panel';
    const caret = h('i', { class: 'w-map-caret', 'aria-hidden': 'true' });
    const panelText = h('p', { class: 'w-map-panel-text' });
    const panel = h('section', { class: 'w-map-panel w-goal-panel', id: panelId, role: 'tabpanel', tabindex: '0' }, caret, panelText);
    const tiles = screen.goals.map((g, i) => h('button', { class: 'w-goal', type: 'button', role: 'tab', id: 'w-goal-tab-' + g.id, 'aria-selected': 'false', 'aria-controls': panelId, tabindex: '-1', dataset: { goal: g.id } },
      h('span', { class: 'w-goal-num', 'aria-hidden': 'true' }, String(i + 1), h('span', { class: 'w-goal-tick' }, glyph('g-check-b', { size: 10 }))), h('b', { class: 'w-goal-label' }, g.label), h('span', { class: 'w-sr-only' })));
    // kit 0.3.36 (DM M6 L2): from the learner's first click, a goal they have opened carries a small tick
    const seen = new Set();
    const tick = (i) => { [openAt, i].forEach((j) => { if (seen.has(j)) return; seen.add(j); tiles[j].dataset.seen = 'true'; tiles[j].lastChild.textContent = ', ' + ctx.ui.rail.stepStatus.done; }); };
    let openAt = 0;
    const list = h('div', { class: 'w-goals', role: 'tablist', 'aria-labelledby': 'w-instruction' }, tiles);
    function open(i, focus = false) {
      openAt = i;
      tiles.forEach((t, j) => { t.setAttribute('aria-selected', String(i === j)); t.tabIndex = i === j ? 0 : -1; });
      panel.setAttribute('aria-labelledby', tiles[i].id);
      panel.dataset.goal = screen.goals[i].id;
      panelText.textContent = screen.goals[i].text;
      // the caret under the open tile (positions read once the tiles are laid out)
      requestAnimationFrame(() => { caret.style.left = tiles[i].offsetLeft + tiles[i].offsetWidth / 2 - 11.52 + 'px'; });
      if (focus) tiles[i].focus();
    }
    list.addEventListener('keydown', (e) => {
      const i = tiles.indexOf(document.activeElement);
      if (i < 0) return;
      const j = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tiles.length - 1 }[e.key];
      if (j === undefined) return;
      e.preventDefault();
      const k = (j + tiles.length) % tiles.length;
      tiles.forEach((t, n) => { t.tabIndex = n === k ? 0 : -1; });
      tiles[k].focus();
    });
    list.addEventListener('focusout', (e) => { if (!list.contains(e.relatedTarget)) tiles.forEach((t) => { t.tabIndex = t.getAttribute('aria-selected') === 'true' ? 0 : -1; }); });
    tiles.forEach((t, i) => t.addEventListener('click', () => { tick(i); open(i); }));
    const deliverable = h('section', { class: 'w-deliverable', 'aria-label': d.label || null },
      h('span', { class: 'w-deliverable-icon' }, glyph(d.icon || 'write', { size: 28.16 })),
      h('p', { class: 'w-deliverable-text' }, d.label ? h('span', { class: 'w-sr-only' }, d.label + ': ') : null,
        h('b', {}, lead), rest ? [' ', h('span', { class: 'w-deliverable-next' }, rest)] : null));
    frame(ctx, 'goals', { head: { eyebrow: screen.eyebrow, icon: 'goals' }, body: [deliverable, list, panel] }); // kit 0.3.0: the one frame
    open(0);
    if (!ctx.revisit) buildUp([deliverable, ...tiles, panel], { start: 100, step: 180 });
    return { unmount() {} };
  },
};

/* ---------- warmup (W1) ---------- */
// kit 0.3.1 (pilot R10, R12; KIT-FIX-PLAN A8): the decision's look, never two cards pinned to the top. One centred light
// panel (the frame's panel): the tag (panel.title) as the context line, "Not scored" (panel.chip) in the head's right
// slot, the question as the h1, the guesses stacked, the feedback card under them. screen.figure: the decision figure
// variant (the picture of the fact beside the panel; it changes once a guess is in: figure.after). Kit 0.3.2 (Noy, 8 Dec
// 2026: EAI M2 L5 O3 looked better before 0.3.1): the figure and the panel share the region, the same height, top and
// bottom aligned, the question at question size (26 px), the guesses stacked, the answer card in the panel. Any guess is fine,
// the guess can change, Next after a guess (decision.js guessFlow).
export const warmup = {
  scene: () => 'stage',
  ground: () => ({ kind: 'darkblur' }),
  mount(ctx) {
    const { screen, ui, zones } = ctx;
    const p = screen.panel || {};
    const btns = screen.options.map((o) => h('button', { class: 'w-guess w-ans', type: 'button', dataset: { id: o.id } },
      h('span', { class: 'w-guess-ring w-ans-mark', 'aria-hidden': 'true' }), h('span', { class: 'w-guess-label' }, o.label), h('span', { class: 'w-guess-tag w-sr-only' })));
    const group = h('div', { class: 'w-guesses w-ans-list', role: 'radiogroup', 'aria-labelledby': 'w-instruction', dataset: { interaction: '' } }, btns);
    arrowNav(group, { selector: '.w-guess' });
    const fig = figureCard(screen.figure); // (kit 0.3.2: beside a figure the guesses stay stacked, one a row)
    ctx.shell({ name: 'warmup', panel: 'light', aside: fig?.el || null,
      head: { context: p.title || null, tools: p.chip ? h('span', { class: 'w-chip-guess' }, p.chip) : null },
      body: [p.text ? h('p', { class: 'w-warmup-text' }, p.text) : null, group, p.foot ? h('p', { class: 'w-warmup-foot' }, p.foot) : null] });
    zones.setHintVisible(false); // the panel shows no hint line: the hint stays for screen readers
    zones.setFeedback({ state: 'hint', text: screen.hint });
    guessFlow(ctx, btns, { onPick: (i, animate) => {
      btns.forEach((b, j) => { b.querySelector('.w-guess-tag').textContent = i === j ? ui.warmup.guess : ''; });
      fig?.reveal(animate);
    } });
    return { unmount() {} };
  },
};
/* ---------- opener (v2: a chapter's first screen) ---------- */
// v2 (Noy, 9 Nov 2026): the chapter's photo full-bleed (content ground "full"), and on a dark glass card
// the h1, one line, and the chapter's stops (icon disc, name, short line), built up once. A presentation
// screen: the footer's Next starts the chapter.
// v2 W1 (slide 6): a statement opener (screen.statement): no stops; the lead is the deck's dark statement,
// large and italic, and the end line its source.
export const opener = {
  scene: () => 'stage',
  mount(ctx) {
    const { screen, zones } = ctx;
    const lead = h('p', { class: 'w-opener-lead' }, screen.lead);
    const stops = (screen.points || []).map((s) => h('li', { class: 'w-stop' },
      h('span', { class: 'w-stop-icon', 'aria-hidden': 'true' }, icon(s.icon, { size: 20.48 })),
      // (DM, Noy 15 Nov 2026: W3 and W4 keep the icons only, the words felt unnecessary)
      s.title ? h('span', { class: 'w-stop-body' }, h('b', {}, s.title), s.text ? h('span', {}, s.text) : null) : null));
    const end = screen.end ? h('p', { class: 'w-opener-end' }, screen.end) : null;
    // DM (W3, W4): the component's number with real weight, a large turquoise square beside the title
    // (screen.number), and its small label above the title (screen.label)
    // (Phase 2, W5 to W8: an icon in the square instead of a number, screen.squareIcon)
    const head = screen.number || screen.squareIcon
      ? h('div', { class: 'd-opener-head' }, h('span', { class: 'd-opener-num', 'aria-hidden': 'true' }, screen.number || icon(screen.squareIcon, { size: 96 })),
        h('div', { class: 'd-opener-title' }, screen.label ? h('p', { class: 'd-opener-label' }, screen.label) : null, zones.instruction))
      : zones.instruction;
    layout(ctx, 'opener', h('section', { class: 'w-glass w-opener-card', dataset: screen.statement ? { kind: 'statement' } : screen.number || screen.squareIcon ? { kind: 'numbered' } : {} },
      head, lead, stops.length ? h('ul', { class: 'w-stops', 'aria-hidden': (screen.points || []).some((p) => p.title) ? null : 'true', dataset: { plain: String(!(screen.points || []).some((p) => p.text)), icons: String(!(screen.points || []).some((p) => p.title)) } }, stops) : null, end));
    if (!ctx.revisit) buildUp([lead, ...stops, end], { start: 150, step: 170 });
    return { unmount() {} };
  },
};

/* ---------- deliverable (v2 O3, slide 4) ---------- */
// On the dark blur (dark = learn): the key label, the h1, one line; the deliverable's two parts as a pair
// of big cards (icon disc, name, line); a foot line with its icon (O3: how the lesson gets there, the HR
// case from Lesson 1 first). A presentation screen; the cards build up once.
export const deliverable = {
  mount(ctx) {
    const { screen, zones } = ctx;
    const cards = screen.parts.map((p) => h('figure', { class: 'w-dlv-card', dataset: { part: p.id } },
      h('span', { class: 'w-dlv-icon', 'aria-hidden': 'true' }, icon(p.icon, { size: 30 })),
      h('figcaption', { class: 'w-dlv-body' }, h('b', {}, p.title), h('span', {}, p.text))));
    const foot = screen.foot ? h('p', { class: 'w-dlv-foot' }, h('span', { class: 'w-dlv-foot-icon', 'aria-hidden': 'true' }, icon(screen.foot.icon || 'route', { size: 22 })), h('span', {}, screen.foot.text)) : null;
    // kit 0.3.0: the one frame (stage.js frame): the key pill, the h1, the line as the action line; the pair and the foot
    // line centred in the body region
    frame(ctx, 'deliverable', {
      head: { eyebrow: screen.label, eyebrowClass: 'w-key-label', icon: 'goals', action: screen.text || null },
      body: [h('div', { class: 'w-dlv-pair' }, cards), foot],
    });
    if (!ctx.revisit) buildUp([...cards, foot], { start: 150, step: 220 });
    return { unmount() {} };
  },
};

/* ---------- concept (K1) ---------- */
// the two line drawings of the frame (viewBox 400 x 110), drawn on when the screen opens
const DRAW = {
  mess: '<circle cx="18" cy="70" r="11"/><path d="M29 70c25-45 45 45 70 0s35-55 60 5 35 35 55-25 30-25 45 30 25 15 40-15 15 0 25 5"/><circle cx="385" cy="70" r="10" stroke-width="5"/>',
  lean: '<circle cx="18" cy="70" r="11"/><path d="M29 70h56"/><rect x="85" y="48" width="84" height="44" rx="8"/><path d="M169 70h52"/><rect x="221" y="48" width="84" height="44" rx="8"/><path d="M305 70h70"/><circle cx="385" cy="70" r="10" stroke-width="5"/>',
  heads: '<path d="M330 22l20 14-20 14z"/><path d="M350 22l20 14-20 14z"/>',
};
function drawing(kind) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'w-fig-draw draw');
  svg.setAttribute('viewBox', '0 0 400 110');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = `<g class="w-fig-lines">${DRAW[kind] || DRAW.lean}</g><g class="w-fig-heads">${DRAW.heads}</g>`;
  return svg;
}

export const concept = {
  mount(ctx) {
    const { screen, zones } = ctx;
    const ev = screen.evidence;
    const [evHead, evRest] = String(ev.text).includes(': ') ? [ev.text.slice(0, ev.text.indexOf(': ') + 1), ev.text.slice(ev.text.indexOf(': ') + 2)] : ['', ev.text];
    const figs = screen.figures.map((f) => h('figure', { class: 'w-fig', dataset: { kind: f.kind }, role: 'img', 'aria-label': f.alt },
      h('div', { class: 'w-fig-text' }, f.label ? h('span', { class: 'w-fig-label' }, f.label) : null, h('b', { class: 'w-fig-caption' }, f.caption)),
      drawing(f.kind)));
    // v2 K1 (slide 8): the evidence as a pair of source cards (ev.items: { source, text }), the principle's
    // own source on the right of the row
    const evidence = ev.items
      ? h('div', { class: 'w-evidence w-evidence-pair' },
        ev.items.map((it) => h('p', { class: 'w-ev-card' }, h('b', {}, it.source), h('span', {}, it.text))),
        ev.source ? h('span', { class: 'w-evidence-source' }, ev.source) : null)
      : h('p', { class: 'w-evidence' }, h('span', {}, evHead ? [h('b', {}, evHead), ' '] : null, evRest), h('span', { class: 'w-evidence-source' }, ev.source));
    frame(ctx, 'concept', { // kit 0.3.0: the one frame
      head: { eyebrow: screen.label, eyebrowClass: 'w-key-label', icon: 'learn', action: screen.text || null },
      body: [h('div', { class: 'w-figs' }, figs[0], glyph('g-arrow-long', { size: 38.4, className: 'w-figs-arrow' }), figs.slice(1)), evidence],
    });
    return { unmount() {} };
  },
};

/* ---------- keyColumns (K4) ---------- */
// The K1 head over two figure cards (K1's teal "lean" and grey "mess" kinds): the column's name as the
// caption, then its items, each with a check (good fit) or a cross (poor fit) disc. Not tracked; a
// presentation screen (Next never locked).
export const keyColumns = {
  mount(ctx) {
    const { screen, zones } = ctx;
    const cols = screen.columns.map((c) => h('figure', { class: 'w-fig w-kcol', dataset: { kind: c.kind, column: c.id } },
      h('figcaption', { class: 'w-fig-caption' }, c.title),
      // FX8 (the board's K4): an item with an icon gets it in a disc (teal good fit, grey poor fit), the
      // term bold and its line under it; the column's name carries the check or the cross
      h('ul', { class: 'w-kcol-list' }, c.items.map((it) => h('li', { dataset: it.icon ? { icon: it.icon } : {} },
        it.icon ? h('span', { class: 'w-kcol-icon', 'aria-hidden': 'true' }, icon(it.icon, { size: 23.04 }))
          : h('span', { class: 'w-kcol-mark', 'aria-hidden': 'true' }, glyph(c.kind === 'lean' ? 'g-check-b' : 'g-cross', { size: 14.08 })),
        it.icon ? h('span', { class: 'w-kcol-body' }, h('b', {}, it.term), it.text ? h('span', {}, it.text) : null)
          : h('span', {}, h('b', {}, it.term + (it.text ? ':' : '')), it.text ? ' ' + it.text : null))))));
    frame(ctx, 'concept', { // kit 0.3.0: the one frame
      head: { eyebrow: screen.label, eyebrowClass: 'w-key-label', icon: 'learn', action: screen.text || null },
      body: h('div', { class: 'w-figs w-figs-two' }, cols),
    });
    return { unmount() {} };
  },
};

/* ---------- keyParts (K2) ---------- */
// The K1 head (pill, h1, one line) over three numbered figure cards on a line with arrows between
// them. The case toggle (an outline button, top right, aria-pressed) adds a divider and the case
// line in teal ink under each card. Not tracked; a presentation screen.
export const keyParts = {
  mount(ctx) {
    const { screen, zones } = ctx;
    const cases = screen.parts.map((p) => h('div', { class: 'w-part-case', id: 'w-case-' + p.id, hidden: true },
      h('span', { class: 'w-part-case-label' }, screen.caseLabel), h('b', { class: 'w-part-case-text' }, p.case)));
    const cards = screen.parts.map((p, i) => h('figure', { class: 'w-part', dataset: { part: p.id } },
      h('span', { class: 'w-part-num', 'aria-hidden': 'true' }, String(i + 1)),
      h('div', { class: 'w-part-body' }, h('b', { class: 'w-part-title' }, p.title), h('span', { class: 'w-part-text' }, p.text)),
      cases[i]));
    // kit 0.3.1 (KIT-FIX-PLAN A7): the label says what a press does: caseToggle while the cases are hidden, caseToggleOpen
    // (default ui.keyParts.hide, "Hide the examples") while they show; a disclosure button (aria-expanded), as its label changes
    const toggleText = h('span', {}, screen.caseToggle);
    const toggle = h('button', { class: 'w-case-toggle', type: 'button', 'aria-expanded': 'false', 'aria-controls': cases.map((c) => c.id).join(' '), dataset: { action: 'caseToggle' } },
      toggleText);
    toggle.addEventListener('click', () => {
      const on = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(on));
      toggleText.textContent = on ? screen.caseToggleOpen || ctx.ui.keyParts?.hide || screen.caseToggle : screen.caseToggle;
      cases.forEach((c) => { c.hidden = !on; });
    });
    const row = [];
    cards.forEach((c, i) => row.push(i ? glyph('g-arrow-long', { size: 38.4, className: 'w-parts-arrow' }) : null, c));
    // FX1 E1: the toggle under the cards, full width (an outline button with a soft turquoise ring that
    // pulses twice, once, after the build-up: card, then arrow, one by one). Next stays unlocked.
    frame(ctx, 'concept', { // kit 0.3.0: the one frame
      head: { eyebrow: screen.label, eyebrowClass: 'w-key-label', icon: 'learn', action: screen.text || null },
      body: h('div', { class: 'w-parts-wrap' }, h('div', { class: 'w-parts' }, row), toggle),
    });
    if (!ctx.revisit) {
      const t = buildUp(row.filter(Boolean), { start: 150, step: 200 });
      toggle.classList.add('w-pulse-twice');
      toggle.style.setProperty('--b-delay', t + 'ms');
    }
    return { unmount() {} };
  },
};
