// The demo hand's stops for this lesson's own screens (Noy, 24 Dec 2026: "add a hand where the interaction needs understanding").
// spot(el, fx, fy): a point inside an element, by share of its width and height; an element that is hidden by then gives no stop, so
// a quick learner never sees the hand in an empty corner. It points; it changes nothing on the screen.
// (one that leaves while the hand is on its way keeps its last place)
export const spot = (el, fx = 0.5, fy = 0.5, more = {}) => {
  let last = null;
  return { point: () => { const r = el.getBoundingClientRect(); if (r.width) last = { x: r.left + r.width * fx, y: r.top + r.height * fy }; return last; }, sweep: true, hold: 1100, ...more };
};
// drag(range, to, show): the hand takes the slider's handle and pulls it to `to`, and the handle moves with it (Noy, 28 Dec 2026).
// show() paints the screen on the way; restore puts the handle back when the hand leaves. Give steps and restore to ctx.ghost.
const TRAVEL = 1350, PAUSE = 450; // (TRAVEL: the kit hand's own slow move, ghost.js MOVE x 3)
export function drag(range, to, show) {
  const min = Number(range.min), max = Number(range.max), step = range.step;
  let raf = 0, timer = 0, from = Number(range.value), hers = false;
  range.addEventListener('input', () => { hers = true; cancelAnimationFrame(raf); clearTimeout(timer); range.step = step; }); // the learner has the handle now
  const at = (v) => () => { const r = range.getBoundingClientRect(), k = r.width / range.offsetWidth || 1, pad = 20 * k; return r.width ? { x: r.left + pad + ((v() - min) / (max - min)) * (r.width - 2 * pad), y: r.top + r.height / 2 } : null; };
  const put = (v) => { range.value = String(v); show(); };
  const pull = () => {
    const t0 = performance.now(); range.step = 'any';
    const go = (now) => { const p = Math.max(0, Math.min(1, (now - t0) / TRAVEL)), e = p < 0.5 ? 2 * p * p : 1 - 2 * (1 - p) * (1 - p); put(from + (to - from) * e); if (p < 1) raf = requestAnimationFrame(go); };
    raf = requestAnimationFrame(go);
  };
  return {
    steps: () => { hers = range.disabled; from = Number(range.value); return [{ point: at(() => from), hold: PAUSE, tap: () => { if (!hers) timer = setTimeout(pull, PAUSE); } }, { point: at(() => to), slow: true, sweep: true, hold: 1200 }]; },
    restore: () => { cancelAnimationFrame(raf); clearTimeout(timer); range.step = step; if (!hers) put(from); },
  };
}
