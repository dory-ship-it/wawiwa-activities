// kit 0.3.2: the estimated time of a chapter (Noy, 8 Dec 2026: the chapters menu shows each chapter's minutes, "65 min";
// nowhere else). A chapter's own `minutes` (content.json) wins; without it the kit estimates, so every lesson gets times
// with no extra work. No DOM: the engine (the menu) and tools/estimate-time.mjs (a table per lesson) share it.
// Calibrated on Nofar's measured ranges for DM M2 L2 (7 Dec 2026): every chapter lands inside its range.
//   frame     a presentation or frame screen (title, opener, map, closing, result, end, a key idea)        0.75
//   light     a reading or choice screen (decision, warmup, poll, explorer, spotCard, a lesson's own)    2 (own: 3)
//   heavy     a sort, mark, place or many-cards task (sortDeck, highlight, voices, flags, checklist...)   5
//   build     the learner writes (input, handoff) 7; reads a case and answers (caseFile) 8; builds a plan (builder) 10
//   rounds    quiz, client, dataTable: 2 a round (situations), at least 2
//   check     the final check: 1 + 1.25 an item
//   revealGame 1.5 an item (at least 5)
//   workbook  a workbook part (workbookStop with `part`) 17; opening the workbook (no part) 3; bring 3; the homework
//             (homeStop) 8
//   media     a film, podcast or call: its length x 1.5, plus 2 a stop (no length known: 3)
// The chapter's sum is rounded to the nearest 5, at least 5.
const FRAME = new Set(['title', 'opener', 'moduleMap', 'closing', 'result', 'end', 'concept', 'keyParts', 'keyColumns', 'deliverable', 'goals', 'stages', 'twoCols']);
const LIGHT = new Set(['decision', 'warmup', 'poll', 'explorer', 'spotCard']);
const HEAVY = new Set(['sortDeck', 'highlight', 'voices', 'flags', 'bpmn', 'gauge', 'checklist', 'questionCards', 'questionTiles', 'revealTable', 'goalCards', 'dimensionMap', 'infographic', 'funnelCalc']);
const BUILD = new Set(['input', 'handoff']);
const ROUNDS = new Set(['quiz', 'client', 'dataTable']);
const MEDIA = new Set(['video', 'podcastStage', 'podcast', 'call']);

// the minutes one screen takes (not rounded)
export function screenMinutes(s) {
  if (!s) return 0;
  const t = s.template;
  const n = (k) => (Array.isArray(s[k]) ? s[k].length : 0);
  if (MEDIA.has(t)) {
    const d = Number(s.media?.duration ?? s.duration);
    const stops = n('stops') || (Array.isArray(s.media?.stops) ? s.media.stops.length : 0);
    return (d > 0 ? (d / 60) * 1.5 : 3) + 2 * stops;
  }
  if (t === 'workbookStop') return s.part != null ? 17 : 3;
  if (t === 'bring') return 3;
  // kit 0.3.7: the table that opens: 1 a column or row, 1 a mark, at least 3
  if (t === 'openTable') return Math.max(3, n(s.variant === 'rows' ? 'rows' : 'columns') + n('marks'));
  if (t === 'homeStop') return 8;
  if (t === 'check') return 1 + 1.25 * Math.max(1, n('items'));
  if (t === 'revealGame') return Math.max(5, 1.5 * n('items'));
  if (ROUNDS.has(t)) return Math.max(2, 2 * n('situations'));
  if (t === 'builder') return 10;
  if (t === 'caseFile') return 8;
  if (BUILD.has(t)) return 7;
  if (HEAVY.has(t)) return 5;
  if (FRAME.has(t)) return 0.75;
  if (LIGHT.has(t)) return 2;
  // a lesson's own template: a presentation screen is a frame, any other a middle-weight task
  return s.presentation || s.endOfChapter ? 0.75 : 3;
}

export const roundMinutes = (m) => Math.max(5, Math.round(m / 5) * 5);

// the chapter's estimate from its screens (screensById: { id: screen })
export function estimateChapter(chapter, screensById) {
  return roundMinutes((chapter.screens || []).reduce((sum, id) => sum + screenMinutes(screensById[id]), 0));
}

// the minutes the menu shows: the chapter's own `minutes` when the lesson sets it, else the kit's estimate
export function chapterMinutes(chapter, screensById) {
  return Number(chapter.minutes) > 0 ? Number(chapter.minutes) : estimateChapter(chapter, screensById);
}
