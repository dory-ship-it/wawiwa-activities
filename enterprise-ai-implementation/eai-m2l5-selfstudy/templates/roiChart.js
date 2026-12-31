// roiChart: the two cumulative lines of an ROI model (EAI M2 L5: slide 7's "the break-even month is the line that earns
// the budget", slide 11's "cumulative savings, cumulative investment, break-even month"). Shared by breakEven (the
// invoice case, C1b) and roiBuilder (the learner's own model, F1b). Investment is spent from month 0 (a flat line);
// savings start after the build months and grow by the monthly savings; the break-even month is the first whole month
// in which savings pass the investment (build + investment / monthly savings, rounded up). An optional second savings
// line (dashed) draws the worst case. No hex: the lines take lesson.css classes.
const NS = 'http://www.w3.org/2000/svg';
const el = (name, attrs = {}) => { const e = document.createElementNS(NS, name); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v)); return e; };

export const money = (n) => {
  if (!isFinite(n)) return '';
  const a = Math.abs(n);
  if (a >= 1e6) return '$' + (n / 1e6).toFixed(2).replace(/\.?0+$/, '') + 'M';
  if (a >= 1e3) return '$' + Math.round(n / 1e3) + 'K';
  return '$' + Math.round(n);
};
export const breakEvenMonth = (invest, monthly, build) => (monthly > 0 ? Math.ceil(build + invest / monthly) : null);

const W = 560, H = 300, L = 64, R = 20, T = 24, B = 44;

export function roiChart({ months = 6, labels }) {
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'm-rc', role: 'img', 'aria-label': [labels.save, labels.invest, labels.worst].filter(Boolean).join(', ') });
  const title = el('title'); svg.append(title);
  const grid = el('g', { class: 'm-rc-grid' });
  const axis = el('g', { class: 'm-rc-axis' });
  const inv = el('polyline', { class: 'm-rc-inv', fill: 'none' });
  const worst = el('polyline', { class: 'm-rc-worst', fill: 'none' });
  const save = el('polyline', { class: 'm-rc-save', fill: 'none' });
  const mark = el('g', { class: 'm-rc-mark' });
  const ring = el('circle', { r: 9 });
  const tag = el('text', { class: 'm-rc-tag', 'text-anchor': 'middle' });
  mark.append(ring, tag);
  const legend = el('g', { class: 'm-rc-legend' });
  svg.append(grid, axis, inv, worst, save, mark, legend);

  const x = (m) => L + (m / months) * (W - L - R);
  for (let m = 0; m <= months; m++) {
    grid.append(el('line', { x1: x(m), x2: x(m), y1: T, y2: H - B }));
    if (m) { const t = el('text', { x: x(m), y: H - B + 22, 'text-anchor': 'middle' }); t.textContent = (labels.month || 'M{n}').replace('{n}', m); axis.append(t); }
  }
  axis.append(el('line', { class: 'm-rc-base', x1: L, x2: W - R, y1: H - B, y2: H - B }));
  const yTop = el('text', { x: L - 10, y: T + 5, 'text-anchor': 'end' });
  const yZero = el('text', { x: L - 10, y: H - B + 5, 'text-anchor': 'end' }); yZero.textContent = '$0';
  axis.append(yTop, yZero);
  const key = (cls, text, i) => { const g = el('g', { class: cls, transform: `translate(${L + 8 + i * 158}, ${T + 4})` }); g.append(el('line', { x1: 0, x2: 22, y1: 0, y2: 0 })); const t = el('text', { x: 30, y: 5 }); t.textContent = text; g.append(t); legend.append(g); return g; };
  key('m-rc-k-save', labels.save, 0); key('m-rc-k-inv', labels.invest, 1);
  const kWorst = labels.worst ? key('m-rc-k-worst', labels.worst, 2) : null;

  // draw({ invest, monthly, build, worstMonthly, yMax }): returns the break-even month (or null)
  function draw({ invest, monthly, build, worstMonthly = null, yMax }) {
    // a round top value ($1M, not $908K: student-agent review, 10 Dec 2026)
    const nice = (v) => { const p = 10 ** Math.floor(Math.log10(v)); return [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].map((k) => k * p).find((n) => n >= v); };
    const top = nice(yMax || Math.max(invest * 1.6, monthly * Math.max(0, months - build), 1));
    const y = (v) => H - B - Math.min(1, Math.max(0, v / top)) * (H - B - T);
    yTop.textContent = money(top);
    const pts = (mon) => { const p = []; for (let m = 0; m <= months; m += 0.25) p.push(`${x(m).toFixed(1)},${y(Math.max(0, m - build) * mon).toFixed(1)}`); return p.join(' '); };
    inv.setAttribute('points', `${x(0)},${y(invest)} ${x(months)},${y(invest)}`);
    save.setAttribute('points', pts(monthly));
    const showWorst = worstMonthly != null && worstMonthly > 0;
    worst.setAttribute('points', showWorst ? pts(worstMonthly) : '');
    if (kWorst) kWorst.style.setProperty('display', showWorst ? 'inline' : 'none');
    const be = breakEvenMonth(invest, monthly, build);
    const cross = monthly > 0 ? build + invest / monthly : Infinity;
    if (cross <= months) {
      mark.style.setProperty('display', 'inline');
      ring.setAttribute('cx', x(cross)); ring.setAttribute('cy', y(invest));
      tag.setAttribute('x', Math.min(W - R - 40, Math.max(L + 40, x(cross)))); tag.setAttribute('y', y(invest) - 18);
      tag.textContent = (labels.mark || 'Month {n}').replace('{n}', be);
    } else mark.style.setProperty('display', 'none');
    title.textContent = (labels.alt || '').replace('{n}', be ?? '');
    return be;
  }
  return { svg, draw };
}
