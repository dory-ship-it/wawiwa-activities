// CO2: the live coach. Dor's Practice Studio coach page, framed in the coach panel's body; the page makes
// every AI call itself (its identity gate, redaction, token cap and offline answers are its own). The
// lesson only frames it and tells it where the learner is:
//   lesson to page  { type: 'wawiwa-coach-context', v: 1, screen, chapter, chapterTitle, step, screenType,
//                   note, tip, caseNotes }, exactly these 10 keys (the page drops any other shape), after
//                   the page's ready message and on every screen change, to the page's origin only
//   page to lesson  { type: 'wawiwa-coach-ready' } once loaded, { type: 'wawiwa-coach-close' } on Esc;
//                   taken only from the frame's own window at the page's origin, anything else is ignored
// The frame is made once per launch (the panel keeps it mounted and only hides it). No ready message in
// 8 s, or a load error: the frame goes and the panel falls back to CO1's offline tips for the launch.
// No SCORM call, nothing stored: the learner's own-case fields go to the page as they are (raw: the page
// gates and redacts them), only on own-case screens. Never in review mode or with ?live=0 (the tests
// that run without the network).
import { h, chapterNo } from '../util.js?v=a8d5f5e1';
import { cfg } from '../config.js?v=a8d5f5e1';
import { stepOf } from '../steps.js?v=a8d5f5e1';

// The lesson's own coach page (kit.json coach.url, built in Practice Studio; empty = offline tips only).
// It is framed only after the live-AI gate in wawiwa-policies is cleared for the program.
const coachUrl = () => cfg().coach?.url || '';
const coachOrigin = () => new URL(coachUrl()).origin;
export const READY_MS = 8000;

// CO1's coach.kind to the page's screen types
export const SCREEN_TYPES = { idea: 'present', hello: 'present', warmup: 'warmup', practice: 'practice', own: 'case', workbook: 'workbook', review: 'review', locked: 'locked' };
// the learner's own case fields sent to the live coach, in the order of the lesson (kit.json coach.caseKeys,
// the store keys of the lesson's input fields; none when the lesson stores no free text of the learner)
const caseKeys = () => cfg().coach?.caseKeys || [];
// the page's limits (characters)
export const CONTEXT_MAX = { screen: 12, chapterTitle: 80, step: 60, note: 1500, tip: 600, caseNotes: 6000 };

// each case field's label: the first field in the content that stores it ("Case title", "Steps", ...)
export function caseLabels(content) {
  const out = {};
  (function walk(o) {
    if (Array.isArray(o)) { o.forEach(walk); return; }
    if (!o || typeof o !== 'object') return;
    if (caseKeys().includes(o.store) && typeof o.label === 'string' && !out[o.store]) out[o.store] = o.label;
    Object.values(o).forEach(walk);
  })([content.card, content.screens]); // (kit 0.3.22: the case card's rows first, their short labels win; EAI M2 L3, M3 L1)
  return out;
}

// the context message for a screen; fields: the lesson's stored answers (state.f)
export function buildContext(content, screen, fields, labels) {
  const cut = (s, key) => String(s ?? '').slice(0, CONTEXT_MAX[key]);
  const screenType = SCREEN_TYPES[screen.coach?.kind] || 'practice';
  const chapter = content.chapters.find((c) => c.id === screen.chapter);
  const caseNotes = screenType !== 'case' ? '' : caseKeys()
    .filter((k) => typeof fields[k] === 'string' && fields[k].trim())
    .map((k) => `${labels[k] || k}: ${fields[k]}`).join('\n');
  return {
    type: 'wawiwa-coach-context', v: 1,
    screen: cut(screen.id, 'screen'),
    chapter: Math.min(content.chapters.length, Math.max(1, chapterNo(content, screen.chapter))),
    chapterTitle: cut(chapter?.title, 'chapterTitle'),
    step: cut(stepOf(screen).verb, 'step'), // (kit 0.3.15: the action word the bar shows)
    screenType,
    note: cut(screen.coach?.note, 'note'), // (kit 0.3.22: a screen's instruction to the live coach, EAI M3 L1, M3 L2)
    tip: cut(screen.coach?.tip, 'tip'),
    caseNotes: cut(caseNotes, 'caseNotes'),
  };
}

// the frame, placed right after `after` (the panel header). onReady: the page answered; onClose: Esc in
// the page; onFail: no answer in time or a load error (the frame is already gone)
export function createLiveFrame(after, { title, onReady, onClose, onFail }) {
  if (!coachUrl()) { onFail(); return null; }
  const frame = h('iframe', { class: 'w-coach-frame', src: coachUrl(), title, referrerpolicy: 'no-referrer',
    sandbox: 'allow-scripts allow-same-origin allow-forms' });
  let ready = false, gone = false;
  const timer = setTimeout(() => fail(), READY_MS);
  function onMessage(e) {
    if (gone || e.source !== frame.contentWindow || e.origin !== coachOrigin()) return;
    const type = e.data && typeof e.data === 'object' ? e.data.type : null;
    if (type === 'wawiwa-coach-ready') { ready = true; clearTimeout(timer); onReady(); }
    else if (type === 'wawiwa-coach-close') onClose();
  }
  function fail() {
    if (gone) return;
    gone = true;
    clearTimeout(timer);
    window.removeEventListener('message', onMessage);
    frame.remove();
    onFail();
  }
  window.addEventListener('message', onMessage);
  frame.addEventListener('error', fail);
  after.after(frame);
  return {
    frame,
    ready: () => ready,
    send: (ctx) => { if (ready && !gone) frame.contentWindow?.postMessage(ctx, coachOrigin()); },
  };
}
