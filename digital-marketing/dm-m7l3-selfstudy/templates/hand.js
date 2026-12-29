// The demo hand's stops for this lesson's own screens (Noy, 24 Dec 2026: "add a hand where the interaction needs understanding").
// It only points (screen.ghost.act false, INT-19). spot(el, fx, fy): a point inside an element, by share of its width and
// height; an element that is hidden by then gives no stop, so a quick learner never sees the hand in an empty corner.
export const spot = (el, fx = 0.5, fy = 0.5, more = {}) => ({
  point: () => { const r = el.getBoundingClientRect(); return r.width ? { x: r.left + r.width * fx, y: r.top + r.height * fy } : null; },
  sweep: true, hold: 1100, ...more,
});
// slide(range): from the handle at the left end to the right end, slowly
export const slide = (range) => [spot(range, 0.02, 0.5, { hold: 350 }), spot(range, 0.98, 0.5, { slow: true, hold: 900 })];
