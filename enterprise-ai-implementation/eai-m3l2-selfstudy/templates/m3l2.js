// EAI M3 L2's own screen types. All draw through the kit's frame (frame()), like the kit's own types.
//   bringLeave (G6)  copied from EAI M3 L1 (its O3, approved 13 Dec 2026): what you bring (left), the gate (middle),
//                        what you leave with (right). M3 L2 uses it for the close (G6: all open); its opening is
//                        the folder (O3, templates/places.js). The question under it is optional here (M3 L1 asked slide 4's).
//   downloadCard         copied from EAI M3 L1 (a candidate for the kit: a second lesson uses it, LAY-38).
//   switches (D3), the scratch cards (F2), coachReview (G3).
// The scenes with a place of their own are in templates/scenes.js (A1, B1, E1, F4, F5, F6) and templates/places.js (O3, A2, A3, C2, C2b, D2, E3, F1).
// Words: every string is in the content (screen fields); motion stops with prefers-reduced-motion and on a revisit.

import { h, reducedMotion } from '../src/util.js?v=996492cb';
import { icon } from '../src/icons.js?v=996492cb';
import { cfg } from '../src/config.js?v=996492cb';
import { buildContext, caseLabels } from '../src/coach/live.js?v=996492cb';
import { scene } from './scenes.js?v=996492cb';
import { frame } from '../src/templates/stage.js?v=996492cb';

const still = (ctx) => reducedMotion() || ctx.revisit;

/* ---------------------------------------------------------------- bringLeave -------------------------------------- */
export const bringLeave = {
  scene: () => 'focus',
  ground: () => ({ kind: 'darkblur' }),
  words: (screen, { opt }) => [screen.instruction, screen.bring.title, ...screen.bring.items.map((x) => x.label), screen.gate.reachable,
    screen.gate.permitted, screen.leave.title, ...screen.leave.items.map((x) => x.label), screen.question?.text, screen.line,
    ...opt((screen.question?.options || []).map((o) => o.label))].filter(Boolean),
  mount(ctx) {
    const S = ctx.screen;
    const col = (side, part) => h('section', { class: 'm-bl-col', dataset: { side } },
      h('h2', { class: 'm-bl-title' }, part.title),
      h('ul', { class: 'm-bl-list' }, part.items.map((x, i) => h('li', { class: 'm-bl-item', dataset: { lit: String(!!x.lit), dim: String(!!x.dim) } },
        h('b', {}, x.label), h('span', {}, x.tag)))));
    const bring = col('bring', S.bring), leave = col('leave', S.leave);
    const gate = h('div', { class: 'm-bl-gate' },
      h('div', { class: 'm-bl-doors', 'aria-hidden': 'true' }, h('span', { class: 'm-bl-door', dataset: { side: 'l' } }), h('span', { class: 'm-bl-door', dataset: { side: 'r' } })),
      h('p', { class: 'm-bl-check' }, h('span', {}, S.gate.reachable, ' ', h('i', { class: 'm-bl-ok' }, '✓')),
        // (G6, the close: gate.open, the second lock is open too)
        S.gate.open ? h('span', {}, S.gate.permitted, ' ', h('i', { class: 'm-bl-ok' }, '✓')) : h('span', { class: 'm-bl-q' }, S.gate.permitted, ' ?')));
    const arrow = () => h('span', { class: 'm-bl-arrow', 'aria-hidden': 'true' }, icon('arrow-right', { size: 30 }));
    const picked = ctx.flags.get('pick');
    const opts = (S.question?.options || []).map((o) => h('button', { class: 'm-bl-opt', type: 'button', role: 'radio', 'aria-checked': String(picked === o.id), dataset: { id: o.id } }, o.label));
    opts.forEach((b) => b.addEventListener('click', () => {
      opts.forEach((x) => x.setAttribute('aria-checked', String(x === b)));
      ctx.flags.set('pick', b.dataset.id);
      ctx.answer({ trackingId: S.question?.trackingId, response: b.dataset.id, result: 'neutral' });
    }));
    const ask = S.question ? h('div', { class: 'm-bl-ask' }, h('p', { id: 'm-bl-q' }, S.question.text), h('div', { class: 'm-bl-opts', role: 'radiogroup', 'aria-labelledby': 'm-bl-q' }, opts)) : null;
    const line = S.line ? h('p', { class: 'm-bl-line' }, S.line) : null;
    const root = h('div', { class: 'm-bl', dataset: { still: String(still(ctx)), open: String(!!S.gate.open) } }, h('div', { class: 'm-bl-row' }, bring, arrow(), gate, arrow(), leave), ask, line);
    frame(ctx, 'bring', { kind: 'stage', head: {}, body: root });
    // the moment plays by itself; Next opens when it has played (at once when still)
    setTimeout(() => { ctx.complete(); ctx.unlockNext({ focus: false }); }, still(ctx) ? 0 : 2600);
  },
};

/* ---------------------------------------------------------------- the card as a file ------------------------------ */
// The readiness card as the homework's Word file (Noy, 14 Dec 2026: "a Word file, so I can keep answering the parts,
// and hand it in after"): the Readiness Document, Part A (slide 39), each of the six parts with what the learner wrote in
// the lesson, what is still to add, and a box to write in; then the checklist before submitting (slide 40). Word opens
// this HTML as a document in Print Layout; the learner edits it, saves it, and hands it in (or saves it as a PDF).
// downloadCard(ctx) is used by H2 (the card's "Download my card", through the kit's registerCardFile) and by H3.
import { registerCardFile } from '../src/templates/caseCard.js?v=996492cb';
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export function downloadCard(ctx) {
  const C = ctx.content.card, F = ctx.content.cardFile || {};
  const val = (id) => ctx.store.get(C.rows.find((r) => r.id === id)?.store) || '';
  const box = '<table class="box" width="100%" cellpadding="8"><tr><td>&nbsp;<br>&nbsp;<br>&nbsp;</td></tr></table>';
  const parts = (F.parts || []).map((p) => `<h2>${esc(p.title)}</h2>`
    + `<p class="label">${esc(F.fromLesson)}</p>`
    + p.rows.map((id) => { const r = C.rows.find((x) => x.id === id); return `<p><b>${esc(r.label)}:</b> ${esc(val(id)) || '<i>' + esc(F.empty) + '</i>'}</p>`; }).join('')
    // (22 Dec 2026) the scenario table as a table: three rows x six columns, the empty cells left to write in
    + (p.table ? `<table class="grid" width="100%" cellpadding="5"><tr><th></th>${ctx.content.table.columns.map((c) => `<th>${esc(c.label)}</th>`).join('')}</tr>`
      + ctx.content.table.rows.map((name, i) => `<tr><th>${esc(name)}</th>${ctx.content.table.columns.map((c) => `<td>${esc(val(`s${i + 1}${c.id}`)) || '&nbsp;'}</td>`).join('')}</tr>`).join('') + '</table>' : '')
    + (p.roles ? `<p class="label">${esc(F.rolesLabel)}</p><p>${(ctx.content.screens.find((s) => s.id === p.roles)?.roles || []).map((r) => esc(r.name)).join(' · ')}</p>` : '')
    + (p.controls ? `<p class="label">${esc(F.controlsLabel)}</p>` + p.controls.flatMap((sid) => {
        const sc = ctx.content.screens.find((s) => s.id === sid); const ans = (ctx.flagsOf ? ctx.flagsOf(sid).ans : null) || {};
        return (sc?.rows || []).map((r) => `<p>${ans[r.id] === 'yes' ? '\u2713' : '\u25CB'} ${esc(r.text)} <i>(${esc(ans[r.id] === 'yes' ? F.yes : ans[r.id] === 'notYet' ? F.notYet : F.notAnswered)})</i></p>`);
      }).join('') : '')
    + (p.add ? `<p class="add"><b>${esc(F.toAdd)}</b> ${esc(p.add)}</p>` : '')
    + `<p class="label">${esc(F.yourAnswer)}</p>${box}`).join('');
  const ask = F.ask ? '<h2>' + esc(F.ask.title) + '</h2><p>' + esc(F.ask.lead) + '</p><table class="grid" width="100%" cellpadding="5"><tr>' + F.ask.cols.map((c) => '<th>' + esc(c) + '</th>').join('') + '</tr>'
    + F.ask.rows.map(([who, q]) => '<tr><td><b>' + esc(who) + '</b></td><td>' + esc(q) + '</td></tr>').join('') + '</table>' : '';
  const checklist = (F.checklist || []).map((c) => `<p class="check">☐ ${esc(c)}</p>`).join('');
  const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>${esc(F.title)}</title>`
    + '<!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom></w:WordDocument></xml><![endif]-->'
    + '<style>body{font-family:Arial,sans-serif;font-size:11pt;color:#16293A}h1{font-size:20pt;margin:0 0 4pt}h2{font-size:14pt;color:#2F6A72;margin:18pt 0 4pt;border-bottom:1px solid #CFC8BB;padding-bottom:2pt}p{margin:3pt 0}.note{background:#DCEEEC;padding:6pt}.label{color:#55626C;font-size:9pt;text-transform:uppercase;letter-spacing:.5pt;margin-top:8pt}.add{color:#33414B}.box td{border:1px solid #CFC8BB}.grid{border-collapse:collapse;font-size:9.5pt}.grid th{background:#DCEEEC;text-align:left}.grid th,.grid td{border:1px solid #CFC8BB;vertical-align:top}.check{font-size:12pt}</style></head><body>'
    + `<h1>${esc(F.title)}</h1><p>${esc(F.sub)}</p><p class="note">${esc(F.note)}</p>${parts}<h2>${esc(F.checkTitle)}</h2>${checklist}${ask}</body></html>`;
  const url = URL.createObjectURL(new Blob(['<!doctype html>' + html], { type: 'application/msword' }));
  const a = document.createElement('a'); a.href = url; a.download = F.fileName || 'readiness-card.doc';
  document.body.append(a); a.click(); a.remove();
  return url;
}
registerCardFile(downloadCard);

/* ---------------------------------------------------------------- switches ---------------------------------------- */
// switches (D3; sketch approved 21 Dec 2026): the film's path as a board, the file, the HR assistant, the outside
// address; three controls, each a switch. Turning one on replays the path and stops the order at that control's point
// (1 at reading, 2 at sending, 3 a log line). After the third, the slide's closing line (the central sentence, earned).
export const switches = {
  scene: () => 'focus',
  ground: () => ({ kind: 'full' }),
  words: (screen, { opt }) => [screen.context, screen.lead, screen.keyLine,
    ...opt([...screen.nodes.flatMap((n) => [n.name, n.sub, n.subAfter]), ...screen.controls.flatMap((c) => [c.name, c.text]), screen.log])].filter(Boolean),
  mount(ctx) {
    const S = ctx.screen;
    const on = new Set(ctx.revisit ? S.controls.map((c) => c.id) : ctx.flags.get('on') || []);
    const node = (n, i) => h('div', { class: 'm-sw-node', dataset: { n: String(i + 1) } }, icon(n.icon, { size: 22 }), h('b', {}, n.name),
      h('small', { dataset: { when: 'before' } }, n.sub), n.subAfter ? h('small', { dataset: { when: 'after' } }, n.subAfter) : null);
    const stop = (k) => h('span', { class: 'm-sw-stop', dataset: { k: String(k) }, 'aria-hidden': 'true' }, String(k));
    const log = h('p', { class: 'm-sw-log', dataset: { k: '3' } }, h('b', {}, '3'), h('span', {}, S.log));
    const path = h('div', { class: 'm-sw-path' }, node(S.nodes[0], 0), h('span', { class: 'm-sw-arrow', dataset: { seg: '1' } }), stop(1),
      node(S.nodes[1], 1), h('span', { class: 'm-sw-arrow', dataset: { seg: '2' } }), stop(2), node(S.nodes[2], 2), log);
    const toggles = S.controls.map((c, i) => {
      const b = h('button', { class: 'm-sw-ctl', type: 'button', role: 'switch', 'aria-checked': String(on.has(c.id)), dataset: { id: c.id, k: String(i + 1) } },
        h('span', { class: 'm-sw-txt' }, h('b', {}, `${i + 1} ${c.name}`), h('span', {}, c.text)), h('i', { class: 'm-sw-tog', 'aria-hidden': 'true' }));
      b.addEventListener('click', () => {
        if (on.has(c.id)) return; // a control once on stays on (INT-18: what was revealed stays)
        on.add(c.id); b.setAttribute('aria-checked', 'true'); b.setAttribute('aria-disabled', 'true');
        if (!ctx.revisit) ctx.flags.set('on', [...on]);
        board.dataset.replay = String(i + 1); setTimeout(() => { board.dataset.replay = ''; }, still(ctx) ? 0 : 1400);
        paint();
      });
      return b;
    });
    const key = h('p', { class: 'm-sw-key', hidden: true }, S.keyLine);
    const board = h('div', { class: 'm-sw', dataset: { still: String(still(ctx)) } }, path, h('div', { class: 'm-sw-ctls' }, toggles), key);
    frame(ctx, 'switches', { kind: 'stage', head: { context: S.context, action: S.lead }, body: board });
    function paint() {
      S.controls.forEach((c, i) => { board.dataset['on' + (i + 1)] = String(on.has(c.id)); });
      const all = on.size === S.controls.length;
      key.hidden = !all;
      if (all) { ctx.complete(); ctx.unlockNext({ focus: false }); } else ctx.need(S.need);
    }
    if (!ctx.revisit && on.size === 0) ctx.ghost({ type: 'switches', steps: () => [{ el: toggles[0], tap: () => {}, hold: 900 }], restore: () => {} });
    paint();
  },
};

/* ---------------------------------------------------------------- scratch cards (F2) ------------------------------ */
// The "scratch" mechanic of the kit's revealGame (F2; board 21 Dec 2026; Noy, 22 Dec 2026: a real coin does the scratching,
// no circle on the card, on a club's game table). Seven turquoise cards lie in a fan on the table. A turquoise coin lies in front of
// (the coin and the foil are Wawiwa turquoise: Dor and Noy, 31 Dec 2026; gold until then)
// them; it follows the pointer and scratches the foil away (a drag), and a click or Enter on a card sends the coin over it.
// Once half of the foil is gone the rest falls away, the card shows its guardrail, and the shared game opens its card. With
// prefers-reduced-motion the foil goes at once. The kit's revealGame owns the items, keys, cards, summary and flags.
import { registerMechanic } from '../src/templates/revealGame.js?v=996492cb';
import { createGhost } from '../src/ghost.js?v=996492cb';
import { registerMedia } from '../src/media.js?v=996492cb';
const SW = 1232, SH = 552, CW = 134, CH = 188, COIN = 33, REST = { x: 616, y: 484 };
const scratch = {
  size: { w: SW, h: SH },
  slots(n) { return Array.from({ length: n }, (_, k) => { const t = k - (n - 1) / 2; return { x: SW / 2 + t * 142, y: 226 - t * t * 4.5 }; }); },
  keyBox: (it) => ({ x: it.x - CW / 2, y: it.y, w: CW, h: CH }),
  create(api) {
    const { cx, items, reduce, game } = api;
    const C = api.tokens({ tealInk: '--wl-teal-ink', ink: '--wl-ink', paper: '--wl-white', dust: '--m-gold-5', g1: '--m-gold-1', g2: '--m-gold-2', g3: '--m-gold-3', g4: '--m-gold-4', g5: '--m-gold-5', gink: '--m-gold-ink' });
    const R = 2, GX = 8, GY = 11; // the foil's pixel scale; the grid that measures how much is scratched
    const foilOf = (g, x0, y0, x1, y1) => { const l = g.createLinearGradient(x0, y0, x1, y1); [[0, C.g1], [0.28, C.g2], [0.45, C.g3], [0.6, C.g4], [0.82, C.g5], [1, C.g1]].forEach(([p, c]) => l.addColorStop(p, c)); return l; };
    items.forEach((it) => {
      it.tilt = (it.k - (items.length - 1) / 2) * 0.05;
      it.cells = new Set(); it.gone = it.open ? 1 : 0;
      const f = document.createElement('canvas'); f.width = CW * R; f.height = CH * R; it.foil = f;
      const g = f.getContext('2d'); g.scale(R, R);
      g.fillStyle = foilOf(g, 0, 0, CW, CH); roundRect(g, 0, 0, CW, CH, 12); g.fill();
      let s = 11 + it.k * 97; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
      for (let i = 0; i < 380; i++) { g.fillStyle = `rgba(255,255,255,${0.05 + rnd() * 0.16})`; g.fillRect(rnd() * CW, rnd() * CH, 1.2, 1.2); }
      g.strokeStyle = 'rgba(8,38,42,.55)'; g.lineWidth = 1.5; roundRect(g, 8, 8, CW - 16, CH - 16, 8); g.stroke();
      g.fillStyle = C.gink; g.font = '800 46px Assistant, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(it.n), CW / 2, CH / 2 + 2);
      if (it.open) g.clearRect(0, 0, CW, CH);
    });
    function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
    function wrap(text, max) { const out = []; let line = ''; for (const w of text.split(' ')) { const t = line ? line + ' ' + w : w; if (cx.measureText(t).width > max && line) { out.push(line); line = w; } else line = t; } out.push(line); return out; }
    const local = (it, p) => { const dx = p.x - it.x, dy = p.y - (it.y + CH / 2), c = Math.cos(-it.tilt), s = Math.sin(-it.tilt); return { x: dx * c - dy * s + CW / 2, y: dx * s + dy * c + CH / 2 }; };
    const world = (it, q) => { const dx = q.x - CW / 2, dy = q.y - CH / 2, c = Math.cos(it.tilt), s = Math.sin(it.tilt); return { x: it.x + dx * c - dy * s, y: it.y + CH / 2 + dx * s + dy * c }; };
    const under = (p) => items.find((it) => { const q = local(it, p); return q.x >= 0 && q.x <= CW && q.y >= 0 && q.y <= CH; });
    let active = null, last = null, auto = null; // auto: the card the coin is sweeping by itself
    const coin = { x: REST.x, y: REST.y, tx: REST.x, ty: REST.y, turn: 0 };
    let dust = [];
    function erase(it, q, r = 21) {
      const g = it.foil.getContext('2d'); g.save(); g.globalCompositeOperation = 'destination-out';
      // (a coin's edge: a broad stroke with a ragged border)
      for (let k = 0; k < 7; k++) { const a = Math.random() * Math.PI * 2, d = Math.random() * 7; g.beginPath(); g.arc(q.x + Math.cos(a) * d, q.y + Math.sin(a) * d, r - Math.random() * 5, 0, Math.PI * 2); g.fill(); }
      g.restore();
      for (let i = 0; i < GX; i++) for (let j = 0; j < GY; j++) { const cxl = (i + 0.5) * CW / GX, cyl = (j + 0.5) * CH / GY; if ((cxl - q.x) ** 2 + (cyl - q.y) ** 2 <= r * r) it.cells.add(i * GY + j); }
      if (!reduce && dust.length < 90) { const w = world(it, q); for (let k = 0; k < 2; k++) dust.push({ x: w.x + (Math.random() - 0.5) * 26, y: w.y + 12, vx: (Math.random() - 0.5) * 1.6, vy: 0.6 + Math.random() * 1.6, r: 1 + Math.random() * 2, life: 1 }); }
    }
    function stroke(it, a, b) { const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 7)); for (let k = 1; k <= n; k++) erase(it, { x: a.x + ((b.x - a.x) * k) / n, y: a.y + ((b.y - a.y) * k) / n }); }
    function done(it) {
      if (it.open || it.finishing) return; it.finishing = true;
      const t0 = performance.now(), dur = reduce ? 0 : 380;
      const fade = (now) => { if (!api.alive()) return; it.gone = dur ? Math.min(1, (now - t0) / dur) : 1; if (it.gone < 1) requestAnimationFrame(fade); };
      requestAnimationFrame(fade);
      api.reveal(it, reduce ? 0 : 650);
    }
    const check = (it) => { if (it.cells.size / (GX * GY) >= 0.5) done(it); };
    function drawCoin() {
      const { x, y } = coin; cx.save(); cx.translate(x, y); cx.rotate(coin.turn);
      cx.shadowColor = 'rgba(0,0,0,.6)'; cx.shadowBlur = 16; cx.shadowOffsetY = 9;
      cx.beginPath(); for (let i = 0; i < 72; i++) { const a = (i / 72) * Math.PI * 2, r = i % 2 ? COIN : COIN - 1.6; cx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } cx.closePath();
      cx.fillStyle = foilOf(cx, -COIN, -COIN, COIN, COIN); cx.fill(); cx.shadowColor = 'transparent';
      cx.lineWidth = 1.5; cx.strokeStyle = 'rgba(8,38,42,.8)'; cx.stroke();
      cx.beginPath(); cx.arc(0, 0, COIN - 7, 0, Math.PI * 2); cx.fillStyle = foilOf(cx, COIN, -COIN, -COIN, COIN); cx.fill(); cx.strokeStyle = 'rgba(8,38,42,.55)'; cx.lineWidth = 2; cx.stroke();
      cx.font = '800 28px Assistant, Arial, sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
      cx.fillStyle = 'rgba(255,255,255,.85)'; cx.fillText('W', 0.8, 3); cx.fillStyle = C.gink; cx.fillText('W', 0, 1.8);
      cx.restore();
    }
    function draw() {
      for (const it of items) {
        cx.save(); cx.translate(it.x, it.y + CH / 2); cx.rotate(it.tilt); if (it.hover) cx.scale(1.04, 1.04); cx.translate(-CW / 2, -CH / 2);
        cx.shadowColor = 'rgba(0,0,0,.6)'; cx.shadowBlur = 20; cx.shadowOffsetY = 10;
        cx.fillStyle = C.paper; roundRect(cx, 0, 0, CW, CH, 12); cx.fill();
        cx.shadowColor = 'transparent'; cx.textAlign = 'center'; cx.textBaseline = 'alphabetic';
        cx.fillStyle = C.ink; cx.font = '800 20px Assistant, Arial, sans-serif';
        const lines = wrap(it.name, CW - 20); lines.forEach((l, i) => cx.fillText(l, CW / 2, CH / 2 + 6 + i * 24 - (lines.length - 1) * 12));
        if (it.open) { cx.beginPath(); cx.arc(CW / 2, CH - 28, 13, 0, Math.PI * 2); cx.fillStyle = C.tealInk; cx.fill(); cx.strokeStyle = C.paper; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(CW / 2 - 6, CH - 28); cx.lineTo(CW / 2 - 1, CH - 23); cx.lineTo(CW / 2 + 7, CH - 33); cx.stroke(); }
        if (it.gone < 1) { cx.globalAlpha = 1 - it.gone; cx.drawImage(it.foil, 0, 0, CW, CH); cx.globalAlpha = 1; }
        if (it.hover) { cx.strokeStyle = C.dust; cx.lineWidth = 3; roundRect(cx, -2, -2, CW + 4, CH + 4, 13); cx.stroke(); }
        cx.restore();
      }
      dust = dust.filter((d) => (d.life -= 0.025) > 0); dust.forEach((d) => { d.x += d.vx; d.y += d.vy; d.vy += 0.09; cx.globalAlpha = Math.max(0, d.life); cx.fillStyle = C.dust; cx.fillRect(d.x, d.y, d.r, d.r); }); cx.globalAlpha = 1;
      if (api.cardOpen()) { coin.tx = REST.x; coin.ty = REST.y; }
      const e = reduce ? 1 : active || auto ? 1 : 0.28; coin.x += (coin.tx - coin.x) * e; coin.y += (coin.ty - coin.y) * e;
      drawCoin();
    }
    const aim = (p) => { coin.tx = p.x; coin.ty = p.y; };
    function down(p) { const it = under(p); if (!it || it.open || it.finishing || auto || api.cardOpen()) return false; active = it; aim(p); last = local(it, p); erase(it, last); game.dataset.scratching = 'true'; return true; }
    function move(p) {
      if (auto || api.cardOpen()) return;
      aim(p); const it = under(p); items.forEach((x) => { x.hover = x === it && !x.open; });
      if (!active) return; const q = local(active, p); coin.turn = Math.sin((q.x + q.y) / 14) * 0.22; stroke(active, last, q); last = q; check(active);
    }
    // (a press with no drag is a click on the card: the coin scratches it by itself)
    function up() { if (active) { const it = active; active = null; check(it); if (!it.finishing && it.cells.size / (GX * GY) < 0.16) activate(it); } last = null; delete game.dataset.scratching; }
    function cancel() { active = null; last = null; delete game.dataset.scratching; }
    game.querySelector('canvas').addEventListener('pointerleave', () => { if (!active && !auto) { aim(REST); items.forEach((x) => { x.hover = false; }); } });
    // a click or Enter on a card: the coin goes to it and scratches it in rows
    function activate(it) {
      if (it.open || it.finishing || auto) return;
      if (reduce) { done(it); return; }
      const pts = []; for (let r = 0; r < 5; r++) { const y = 26 + r * ((CH - 52) / 4); pts.push(...(r % 2 ? [{ x: CW - 18, y }, { x: 18, y }] : [{ x: 18, y }, { x: CW - 18, y }])); }
      const from = { x: coin.x, y: coin.y }, to = world(it, pts[0]), t0 = performance.now(), go = 260, dur = 950; let prev = pts[0]; auto = it;
      const step = (now) => {
        if (!api.alive()) return;
        if (now - t0 < go) { const u = Math.max(0, now - t0) / go; aim({ x: from.x + (to.x - from.x) * u, y: from.y + (to.y - from.y) * u }); requestAnimationFrame(step); return; }
        const t = Math.min(1, (now - t0 - go) / dur), f = t * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), u = f - i;
        const q = { x: pts[i].x + (pts[i + 1].x - pts[i].x) * u, y: pts[i].y + (pts[i + 1].y - pts[i].y) * u };
        stroke(it, prev, q); prev = q; aim(world(it, q)); coin.turn = Math.sin(q.x / 14) * 0.22;
        if (t < 1) requestAnimationFrame(step); else { auto = null; done(it); }
      };
      requestAnimationFrame(step);
    }
    // the hand shows the one move once: across the first card's foil (it scratches nothing)
    let hand = null;
    if (!items.some((it) => it.open)) requestAnimationFrame(() => {
      const stage = game.closest('.w-stage'), cv = game.querySelector('canvas'); if (!stage || !api.alive()) return;
      const at = (dx, dy) => () => { const r = cv.getBoundingClientRect(), it = items[0]; return { x: r.left + ((it.x + dx) / SW) * r.width, y: r.top + ((it.y + CH / 2 + dy) / SH) * r.height }; };
      hand = createGhost(stage, { ui: { buttons: { showMe: '' } }, pointOnly: true, steps: () => [{ point: at(-42, -30), hold: 120 }, { point: at(42, 0), sweep: true, hold: 60 }, { point: at(-42, 34), sweep: true, hold: 700 }] });
    });
    return { draw, down, move, up, cancel, activate, destroy: () => hand?.cancel() };
  },
};
registerMechanic('scratch', scratch);

/* ---------------------------------------------------------------- media: where (F2) -------------------------------- */
// "Where it sits on the HR assistant": a small drawing of the HR assistant (the employee's question, the policy
// documents it reads, the assistant, its answer, the tools it could use, a person who approves, the log), with the one
// place a guardrail works lit and marked. The names come from the screen's labels (ui.where), the place from media.at
// (input, model, output, docs, tools, person, log). A card's media piece of the kit's revealGame.
// (revealGame hands a media piece the game's strings, with the screen's labels over them: the screen repeats the lesson's
// ui.where as labels.where)
registerMedia('where', (m, ui) => {
  const L = ui.where || {};
  const node = (id, ic) => h('div', { class: 'm-wh-node', dataset: { id, lit: String(m.at === id) } }, icon(ic, { size: 18 }), h('span', {}, L[id] || ''));
  const line = (id) => h('i', { class: 'm-wh-line', dataset: { id, lit: String(m.at === id) } });
  return h('figure', { class: 'm-wh', role: 'img', 'aria-label': m.alt || '' },
    node('docs', 'document'), line('docs'),
    node('employee', 'person'), line('input'), node('model', 'coach'), line('output'), node('answer', 'speech'),
    line('tools'), node('person', 'hand'), node('tools', 'external-link'), node('log', 'history'));
});
/* ---------------------------------------------------------------- coachReview (G3) --------------------------------- */
// coachReview (G3; Noy, 24 Dec 2026, idea 11: the live coach reads what the learner wrote and gives feedback on it).
//   with the live coach (kit.json coach.url set, not review mode, not ?live=0): the coach panel opens beside the learner's own
//   table. Four columns of the three scenarios stand open; a changed cell is stored at once, so the later screens and the
//   Word file carry it, and the coach gets the new table. Next opens when the learner says the table is ready.
//   without it, or when the coach page does not answer: the same four questions as a self-check, Yes / Not yet; a Not yet
//   opens that part of the table (ctx.goTo). Each row one neutral interaction; the answers go into the Word file.
export const coachReview = {
  scene: () => 'focus',
  ground: () => ({ kind: 'dots' }),
  words: (screen, { opt }) => [screen.context, screen.line, screen.or, ...opt([...screen.rows.flatMap((r) => [r.text, r.fixLabel]), screen.live.lead, ...Object.values(screen.live.cols), screen.live.note, screen.live.done])].filter(Boolean),
  mount(ctx) { return coachIsLive(ctx) ? withCoach(ctx) : selfCheck(ctx); },
};
const coachIsLive = (ctx) => !!cfg().coach?.url && !ctx.review && !coachReview.failed && !/[?&](live=0|review=1)/.test(location.search);

// the whole table for the coach, in the room its page gives the learner's notes (1200 characters): this screen sends only the
// four columns under review, each scenario on its line; a very long table is cut evenly, never at its last scenario
function tableNotes(ctx) {
  const row = (id) => ctx.content.card.rows.find((r) => r.id === id);
  const get = (id, max) => { const v = String(ctx.store.get(row(id).store) || 'empty').replace(/\s+/g, ' ').trim(); return v.length > max ? v.slice(0, max - 3) + '...' : v; };
  const make = (k) => [`System: ${get('case', 130 * k)}`, ...[1, 2, 3].map((n) => `Scenario ${n}: ${get(`s${n}what`, 125 * k)} | Type: ${get(`s${n}type`, 30)} | Guardrail: ${get(`s${n}guard`, 95 * k)} | Escalation: ${get(`s${n}esc`, 70 * k)} | Reviews: ${get(`s${n}who`, 45 * k)}`)].join('\n');
  let k = 1, t = make(k);
  while (t.length > 1180 && k > 0.3) { k -= 0.05; t = make(k); }
  return t;
}

function withCoach(ctx) {
  const S = ctx.screen, V = S.live, T = ctx.content.table;
  const Z = scene(ctx, 'coach-table', { action: V.lead });
  const store = (id) => ctx.content.card.rows.find((r) => r.id === id).store;
  const panel = document.querySelector('.w-coach-panel'), launcher = document.querySelector('.w-coach-launcher');
  let gone = false;
  const send = () => {
    const f = panel.querySelector('.w-coach-frame'); if (!f || gone) return;
    const m = buildContext(ctx.content, S, {}, caseLabels(ctx.content));
    f.contentWindow?.postMessage({ ...m, caseNotes: tableNotes(ctx) }, new URL(cfg().coach.url).origin);
  };
  const status = h('p', { class: 'm-ct-saved', 'aria-live': 'polite' });
  const cols = Object.entries(V.cols);
  const cell = (n, [c, label]) => {
    const id = `s${n}${c}`, t = h('textarea', { class: 'm-ct-in', rows: '4', maxlength: '140', 'aria-label': `${T.rows[n - 1]}, ${label}`, dataset: { cell: id } });
    t.value = ctx.store.get(store(id)) || '';
    t.addEventListener('input', () => { status.replaceChildren(); });
    t.addEventListener('change', () => {
      const v = t.value.trim(); if (!v) { t.value = ctx.store.get(store(id)) || ''; return; } // (an emptied cell keeps what it had)
      if (v === ctx.store.get(store(id))) return;
      ctx.store.set(store(id), v); ctx.flags.set('fixed', (ctx.flags.get('fixed') || 0) + 1); // (the flag saves the lesson state)
      status.replaceChildren(icon('check-circle', { size: 20 }), h('span', {}, V.saved));
      send();
    });
    return h('td', { dataset: { col: c } }, t);
  };
  const table = h('table', { class: 'm-ct-table' }, h('caption', { class: 'w-sr-only' }, T.title),
    h('thead', {}, h('tr', {}, h('td', {}, ''), cols.map(([, l]) => h('th', { scope: 'col' }, l)))),
    h('tbody', {}, [1, 2, 3].map((n) => h('tr', {}, h('th', { scope: 'row' }, h('span', { class: 'w-sr-only' }, T.rows[n - 1]), h('b', { 'aria-hidden': 'true' }, String(n))), cols.map((c) => cell(n, c))))));
  const again = h('button', { class: 'm-cr-btn m-ct-open', type: 'button', hidden: true, dataset: { action: 'coachReview' } }, icon('coach', { size: 24 }), h('span', {}, V.open));
  const done = h('button', { class: 'm-st-main', type: 'button', dataset: { action: 'tableReady' } }, V.done);
  const work = h('div', { class: 'm-ct' }, h('div', { class: 'm-ct-sheet' }, table), h('div', { class: 'm-ct-foot' }, h('p', { class: 'm-ct-note' }, V.note), status, again, done));
  Z.root.append(work);
  let mine = false; // (the panel this screen opened by itself closes with it; one the learner had open stays open)
  const openCoach = () => { if (launcher.getAttribute('aria-expanded') !== 'true') { launcher.click(); return true; } return false; };
  again.addEventListener('click', openCoach);
  done.addEventListener('click', () => { if (!ctx.revisit) ctx.flags.set('asked', 1); Z.finish(true); });
  // the table stands beside the panel, on the side the learner keeps it; no answer from the coach page: the self-check
  let framed = false;
  const watch = new MutationObserver(() => side());
  function side() {
    Z.root.dataset.dock = panel.dataset.dock || 'l';
    again.hidden = !panel.hidden;
    const f = !!panel.querySelector('.w-coach-frame');
    if (framed && !f && !gone) { gone = true; coachReview.failed = true; stop(); Z.root.remove(); launcher.getAttribute('aria-expanded') === 'true' && launcher.click(); ctx.zones.main.append(ctx.zones.instruction); selfCheck(ctx); return; }
    framed = f;
  }
  const hear = (e) => { if (e.data?.type === 'wawiwa-coach-ready') setTimeout(send, 60); };
  const stop = () => { watch.disconnect(); window.removeEventListener('message', hear); Z.off(); };
  watch.observe(panel, { attributes: true, attributeFilter: ['hidden', 'data-dock'], childList: true });
  window.addEventListener('message', hear);
  const t0 = setTimeout(() => { if (gone || !Z.root.isConnected) return; mine = openCoach(); ctx.zones.instruction.focus({ preventScroll: true }); side(); send(); }, still(ctx) ? 60 : 500);
  if (ctx.revisit || ctx.flags.get('asked')) Z.finish(false); else ctx.need(V.need);
  return { unmount: () => { gone = true; clearTimeout(t0); stop(); if (mine && launcher.getAttribute('aria-expanded') === 'true') launcher.click(); } };
}

function selfCheck(ctx) {
    const S = ctx.screen;
    const ans = { ...(ctx.flags.get('ans') || {}) };
    ctx.ui.buttons.backToCheck = selfCheck.back ??= ctx.ui.buttons.backToCheck; // back here: the result screen's own words again
    const rows = S.rows.map((r, i) => {
      const yes = h('button', { class: 'm-cr-tog', type: 'button', role: 'radio', 'aria-checked': String(ans[r.id] === 'yes'), dataset: { choice: 'yes' } }, ctx.ui.buttons.yes || 'Yes');
      const no = h('button', { class: 'm-cr-tog', type: 'button', role: 'radio', 'aria-checked': String(ans[r.id] === 'notYet'), dataset: { choice: 'notYet' } }, ctx.ui.buttons.notYet || 'Not yet');
      const fix = r.fix ? h('button', { class: 'm-cr-fix', type: 'button', hidden: ans[r.id] !== 'notYet', dataset: { fix: r.fix } }, icon('arrow-right', { size: 16 }), h('span', {}, r.fixLabel)) : null;
      // the kit's way back (as the result screen's "Back to the check"), in this screen's words while the learner is away
      fix?.addEventListener('click', () => { ctx.ui.buttons.backToCheck = S.back; ctx.reviewGo(r.fix); });
      const row = h('li', { class: 'm-cr-row', dataset: { row: r.id } }, h('span', { class: 'm-cr-n', 'aria-hidden': 'true' }, String(i + 1)), h('p', { id: `m-cr-q${i}` }, r.text),
        h('div', { class: 'm-cr-tools', role: 'radiogroup', 'aria-labelledby': `m-cr-q${i}` }, yes, no), fix);
      [yes, no].forEach((b) => b.addEventListener('click', () => {
        const c = b.dataset.choice; ans[r.id] = c;
        yes.setAttribute('aria-checked', String(c === 'yes')); no.setAttribute('aria-checked', String(c === 'notYet'));
        if (fix) fix.hidden = c !== 'notYet';
        if (!ctx.revisit) ctx.flags.set('ans', { ...ans });
        ctx.answer({ trackingId: r.trackingId, response: c === 'yes' ? 'a' : 'b', result: 'neutral' });
        paint();
      }));
      return row;
    });
    const body = h('div', { class: 'm-cr' }, S.line ? h('p', { class: 'm-cr-line' }, S.line) : null,
      h('p', { class: 'm-cr-or' }, S.or), h('ol', { class: 'm-cr-list' }, rows));
    frame(ctx, 'coachReview', { kind: 'panel', panel: 'light', head: { context: S.context }, body });
    function paint() {
      const all = S.rows.every((r) => ans[r.id]);
      if (all || ctx.flags.get('asked') || ctx.revisit) { ctx.complete(); ctx.unlockNext({ focus: false }); } else ctx.need(S.need);
    }
    paint();
    return {};
}