// cardsPdf: the learner's cards file (EAI M2 L3, I2 and K1; round 5, 29 Nov 2026, Noy: "find something that works for
// any SCORM, wherever it sits: download it as a PDF"). One fillable PDF, made in the browser with no server, no storage
// and no library (a small PDF writer below), so it works in any LMS:
//   page 1        four steps with their pages, "Hand it in", a Name and a Date field (round 11, 30 Nov 2026)
//   pages 2-11    cards 1 to 10 (Lesson 3), the booklet's V2 card fields; card 1 is filled from the lesson's card
//   page 12       draft and check: slide 18's prompt, the targets, the booklet's review checklist
//   page 13       count and mark
//   pages 14-16   the home practice: cards 11 to 15, two per page, the home practice page's fields
//   page 17       the two AI checks: each prompt and its notes field
// Every box is a text field (AcroForm, NeedAppearances): Chrome, Edge and Acrobat Reader fill and save it. The words
// come from content.cardsFile; card 1's values from the lesson store (content.card.rows[].store).
// Exports: cardsPdf(ctx) -> Blob, downloadCards(ctx) -> the object URL (also for an "open in a new tab" link).

const W = 595, H = 842, M = 48;
const NAVY = '0.145 0.341 0.467', DEEP = '0.059 0.165 0.239', TEAL = '0.184 0.416 0.447', TQ = '0.353 0.702 0.667', MUTED = '0.333 0.384 0.424', INK = '0.086 0.161 0.227';

// static text is drawn in WinAnsi Helvetica: keep it to plain characters (en and em dashes become hyphens)
const DASH = new RegExp('[' + String.fromCharCode(8211, 8212) + ']', 'g');
const plain = (s) => String(s ?? '').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(DASH, '-').replace(/…/g, '...').replace(/[^\x20-\x7E]/g, '');
const esc = (s) => plain(s).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
// field values may hold any character: UTF-16BE hex with a byte-order mark
const hexText = (s) => '<FEFF' + [...String(s ?? '')].map((ch) => {
  const c = ch.codePointAt(0);
  if (c < 0x10000) return c.toString(16).padStart(4, '0');
  const v = c - 0x10000; return ((v >> 10) + 0xD800).toString(16) + ((v & 0x3FF) + 0xDC00).toString(16);
}).join('').toUpperCase() + '>';
// a rough Helvetica measure, enough to wrap lines
const width = (s, size, bold) => plain(s).length * size * (bold ? 0.56 : 0.52);
const wrap = (s, size, max, bold) => {
  const out = []; let line = '';
  for (const word of plain(s).split(/\s+/).filter(Boolean)) {
    const next = line ? line + ' ' + word : word;
    if (width(next, size, bold) > max && line) { out.push(line); line = word; } else line = next;
  }
  if (line) out.push(line);
  return out;
};

function writer() {
  const pages = [];
  let page = null;
  const newPage = () => { page = { ops: [], fields: [] }; pages.push(page); return page; };
  const op = (s) => page.ops.push(s);
  const text = (x, y, size, str, { bold = false, color = INK } = {}) => op(`BT /${bold ? 'F2' : 'F1'} ${size} Tf ${color} rg ${x} ${y} Td (${esc(str)}) Tj ET`);
  const para = (x, y, size, str, max, opts = {}) => { const lines = wrap(str, size, max, opts.bold); lines.forEach((l, i) => text(x, y - i * size * 1.35, size, l, opts)); return y - lines.length * size * 1.35; };
  const rect = (x, y, w, h, fill) => op(`${fill} rg ${x} ${y} ${w} ${h} re f`);
  const box = (x, y, w, h) => op(`0.75 0.82 0.86 RG 0.8 w ${x} ${y} ${w} ${h} re S`);
  const field = (name, x, y, w, h, value = '', multi = false) => page.fields.push({ name, rect: [x, y, x + w, y + h], value, multi });
  // a filled circle (four Bezier quarters)
  const disc = (cx, cy, r, fill) => { const k = r * 0.5523; op(`${fill} rg ${cx + r} ${cy} m ${cx + r} ${cy + k} ${cx + k} ${cy + r} ${cx} ${cy + r} c ${cx - k} ${cy + r} ${cx - r} ${cy + k} ${cx - r} ${cy} c ${cx - r} ${cy - k} ${cx - k} ${cy - r} ${cx} ${cy - r} c ${cx + k} ${cy - r} ${cx + r} ${cy - k} ${cx + r} ${cy} c f`); };
  return { pages, newPage, op, text, para, rect, box, field, disc };
}

function build(pagesSpec) {
  // objects: 1 catalog, 2 pages, 3 Helvetica, 4 Helvetica-Bold, then per page: page, contents, widgets
  const objs = [];
  const add = (body) => { objs.push(body); return objs.length; };
  add(''); add(''); add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'); add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
  const pageRefs = [], fieldRefs = [];
  for (const p of pagesSpec) {
    const stream = p.ops.join('\n');
    const contents = add(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
    const pageNo = add('');
    const annots = p.fields.map((f) => {
      const n = add(`<< /Type /Annot /Subtype /Widget /FT /Tx /T (${esc(f.name)}) /Rect [${f.rect.map((v) => v.toFixed(1)).join(' ')}] /F 4 /P ${pageNo} 0 R`
        + ` /DA (/Helv ${f.multi ? 9 : 10} Tf 0 g) /Ff ${f.multi ? 4096 : 0} /V ${hexText(f.value)} /MK << /BG [0.94 0.97 0.98] /BC [0.75 0.82 0.86] >> /Border [0 0 0.8] >>`);
      fieldRefs.push(n); return n;
    });
    objs[pageNo - 1] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contents} 0 R /Annots [${annots.map((a) => a + ' 0 R').join(' ')}] >>`;
    pageRefs.push(pageNo);
  }
  objs[0] = `<< /Type /Catalog /Pages 2 0 R /AcroForm << /Fields [${fieldRefs.map((r) => r + ' 0 R').join(' ')}] /NeedAppearances true /DA (/Helv 10 Tf 0 g) /DR << /Font << /Helv 3 0 R >> >> >> >>`;
  objs[1] = `<< /Type /Pages /Kids [${pageRefs.map((r) => r + ' 0 R').join(' ')}] /Count ${pageRefs.length} >>`;
  // every byte is ASCII (static text is plain, values are hex), so string length is byte length
  let out = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n'.replace(/[^\x00-\x7F]/g, 'x');
  const offsets = [];
  objs.forEach((body, i) => { offsets.push(out.length); out += `${i + 1} 0 obj\n${body}\nendobj\n`; });
  const xref = out.length;
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + offsets.map((o) => String(o).padStart(10, '0') + ' 00000 n \n').join('');
  out += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return out;
}

export function cardsPdf(ctx) {
  const F = ctx.content.cardsFile;
  const C = ctx.content.card;
  const R = Object.fromEntries(C.rows.map((r) => [r.id, r]));
  const mine = (id) => (R[id] ? ctx.store.get(R[id].store) || '' : '');
  const w = writer();
  const total = 1 + 10 + 1 + (ctx.content.cardsFile.count ? 1 : 0) + 3 + 1;
  let pageN = 0;
  const frame = (kicker, title, chip) => {
    w.newPage(); pageN += 1;
    w.rect(0, H - 78, W, 78, DEEP);
    w.text(M, H - 34, 9, kicker, { bold: true, color: TQ });
    w.text(M, H - 58, 18, title, { bold: true, color: '1 1 1' });
    if (chip) { const cw = width(chip, 9, true) + 18; w.rect(W - M - cw, H - 44, cw, 18, TQ); w.text(W - M - cw + 9, H - 38, 9, chip, { bold: true, color: DEEP }); }
    w.text(M, 26, 8, `${F.footer} - ${F.pageLabel} ${pageN} / ${total}`, { color: MUTED });
  };
  // a labelled box; returns the y under it
  const labelled = (name, label, hint, x, y, bw, bh, value, multi) => {
    w.text(x, y, 9, label, { bold: true, color: TEAL });
    if (hint) w.text(x + width(label, 9, true) + 8, y, 8, hint, { color: MUTED });
    w.box(x, y - 6 - bh, bw, bh);
    w.field(name, x, y - 6 - bh, bw, bh, value, multi);
    return y - 6 - bh - 14;
  };

  /* page 1 (Noy, 30 Nov 2026, round 11: "page 1 is unclear, too wordy and boring"): four steps, each with its
     pages, and "Hand it in"; the prompt, the aims and the checklist are on the page after card 10 */
  const P = { card1: 2, card2: 3, card10: 11, tools: 12, count: F.count ? 13 : 12 };
  P.home = P.count + 1; P.last = total;
  const pages = (s) => String(s).replace(/\{(\w+)\}/g, (_, k) => String(P[k] ?? ''));
  w.newPage(); pageN += 1;
  w.rect(0, H - 132, W, 132, DEEP);
  w.text(M, H - 44, 9, F.kicker, { bold: true, color: TQ });
  w.text(M, H - 84, 30, F.title, { bold: true, color: '1 1 1' });
  w.text(M, H - 108, 11, F.subtitle, { color: '0.81 0.89 0.88' });
  w.text(M, 26, 8, `${F.footer} - ${F.pageLabel} ${pageN} / ${total}`, { color: MUTED });
  let y = H - 162;
  w.text(M, y, 9, F.nameLabel, { bold: true, color: TEAL }); w.box(M + 40, y - 6, 260, 18); w.field('name', M + 40, y - 6, 260, 18);
  w.text(M + 330, y, 9, F.dateLabel, { bold: true, color: TEAL }); w.box(M + 360, y - 6, W - 2 * M - 360, 18); w.field('date', M + 360, y - 6, W - 2 * M - 360, 18);
  y -= 34;
  const fw1 = W - 2 * M;
  F.steps.forEach((s, i) => {
    const lines = wrap(pages(s.text), 10, fw1 - 92);
    const bh = 44 + lines.length * 13.5;
    w.rect(M, y - bh, fw1, bh, '0.953 0.965 0.965');
    w.rect(M, y - bh, 5, bh, s.home ? '0.91 0.435 0.361' : TQ);
    w.disc(M + 40, y - bh / 2, 20, DEEP);
    w.text(M + 40 - width(String(i + 1), 17, true) / 2, y - bh / 2 - 6, 17, String(i + 1), { bold: true, color: TQ });
    w.text(M + 76, y - 22, 13, s.title, { bold: true, color: INK });
    lines.forEach((l, k) => w.text(M + 76, y - 38 - k * 13.5, 10, l, { color: MUTED }));
    const tag = pages(s.tag), tw = width(tag, 8.5, true) + 16;
    w.rect(fw1 + M - tw - 12, y - 26, tw, 16, '0.875 0.933 0.925');
    w.text(fw1 + M - tw - 4, y - 21, 8.5, tag, { bold: true, color: TEAL });
    y -= bh + 12;
  });
  y -= 8;
  const hl = wrap(F.hand.text, 10.5, fw1 - 36);
  const hh = 40 + hl.length * 14;
  w.rect(M, y - hh, fw1, hh, DEEP);
  w.text(M + 18, y - 22, 13, F.hand.title, { bold: true, color: TQ });
  hl.forEach((l, k) => w.text(M + 18, y - 40 - k * 14, 10.5, l, { color: '1 1 1' }));
  y -= hh + 18;
  w.text(M, y, 9.5, F.fillNote, { color: MUTED });

  /* pages 2-11: cards 1 to 10 */
  const L = F.labels;
  for (let n = 1; n <= 10; n += 1) {
    const filled = n === 1;
    const v = (id) => (filled ? mine(id) : '');
    frame(`${F.cardWord} ${n} ${F.ofWord} 10 - ${F.lessonPart}`, filled ? (mine('pain') || F.card1Title) : F.nextTitle.replace('{n}', String(n)), filled ? F.fromLesson : null); // Noy, 30 Nov 2026: "Pain 3", not "Your next pain"
    const fw = W - 2 * M, half = (fw - 16) / 2;
    let yy = H - 108;
    yy = labelled(`c${n}_process`, L.process, L.processHint, M, yy, fw, 20, v('process'));
    yy = labelled(`c${n}_pain`, L.pain, L.painHint, M, yy, fw, 46, v('pain'), true);
    labelled(`c${n}_painowner`, L.painOwner, L.painOwnerHint, M, yy, half, 20, v('painOwner'));
    yy = labelled(`c${n}_owner`, L.owner, L.ownerHint, M + half + 16, yy, half, 20, v('owner'));
    yy = labelled(`c${n}_root`, L.root, L.rootHint, M, yy, fw, 46, v('root'), true);
    yy = labelled(`c${n}_opportunity`, L.opportunity, L.opportunityHint, M, yy, fw, 46, v('opportunity'), true);
    labelled(`c${n}_category`, L.category, null, M, yy, half, 20, v('category'));
    yy = labelled(`c${n}_sensitivity`, L.sensitivity, null, M + half + 16, yy, half, 20, v('sensitivity'));
    yy = labelled(`c${n}_tools`, L.tools, L.toolsHint, M, yy, fw, 20, v('tools'));
    labelled(`c${n}_effort`, L.effort, L.effortHint, M, yy, half, 20, v('effort'));
    yy = labelled(`c${n}_value`, L.value, L.valueHint, M + half + 16, yy, half, 20, v('value'));
    // student review (30 Nov 2026): slide 16 "bake the score into your opportunity card"
    labelled(`c${n}_source`, L.source, L.sourceHint, M, yy, half, 20, '');
    yy = labelled(`c${n}_integration`, L.integration, L.integrationHint, M + half + 16, yy, half, 20, '');
  }

  /* page 12: draft and check (round 11: moved here from page 1): slide 18's prompt, the aims, the checklist */
  frame(F.lessonPart, F.toolsTitle, null);
  let yt = H - 106;
  if (F.draft) {
    w.text(M, yt, 12, F.draft.title, { bold: true, color: DEEP }); yt -= 16;
    const lines = wrap(F.draft.prompt, 9, W - 2 * M - 20);
    w.rect(M, yt - lines.length * 12 - 8, W - 2 * M, lines.length * 12 + 16, '0.97 0.96 0.945');
    lines.forEach((l, k) => w.text(M + 10, yt - 4 - k * 12, 9, l, { color: INK }));
    yt -= lines.length * 12 + 22;
    yt = w.para(M, yt, 9, F.draft.after, W - 2 * M, { color: MUTED }) - 14;
  }
  w.text(M, yt, 12, F.aimTitle, { bold: true, color: DEEP }); yt -= 18;
  F.aim.forEach((s) => { w.rect(M, yt - 1, 5, 5, TQ); yt = w.para(M + 14, yt, 10, s, W - 2 * M - 14) - 2; });
  yt -= 14;
  w.text(M, yt, 12, F.checkTitle, { bold: true, color: DEEP }); yt -= 18;
  F.checklist.forEach((s) => { w.box(M, yt - 2, 9, 9); yt = w.para(M + 16, yt, 9.5, s, W - 2 * M - 16) - 3; });

  /* page 13: count and mark (K1 step 4; second student review, 30 Nov 2026) */
  if (F.count) {
    frame(F.count.title, F.count.title, null);
    let yc = H - 108;
    yc = w.para(M, yc, 10, F.count.line, W - 2 * M, { color: MUTED }) - 12;
    yc = labelled('count_categories', F.count.countLabel, null, M, yc, W - 2 * M, 90, '', true);
    labelled('count_boundary', F.count.boundaryLabel, null, M, yc, W - 2 * M, 150, '', true);
  }

  /* the home practice, cards 11 to 15, two per page */
  const HW = F.home;
  for (let p = 0; p < 3; p += 1) {
    frame(`${HW.kicker} - ${F.pageLabel} ${p + 1} / 3`, HW.title, HW.chip);
    let yy = H - 104;
    if (p === 0) { yy = w.para(M, yy, 10, HW.intro, W - 2 * M, { color: MUTED }) - 10; }
    for (const n of [11 + p * 2, 12 + p * 2].filter((k) => k <= 15)) {
      w.text(M, yy, 11, `${F.cardWord} ${n} ${F.ofWord} 15`, { bold: true, color: NAVY }); yy -= 18;
      const fw = W - 2 * M, half = (fw - 16) / 2;
      yy = labelled(`c${n}_pain`, HW.labels.pain, null, M, yy, fw, 40, '', true);
      labelled(`c${n}_painowner`, HW.labels.painOwner, HW.labels.required, M, yy, half, 20, '');
      yy = labelled(`c${n}_sponsor`, HW.labels.sponsor, null, M + half + 16, yy, half, 20, '');
      // second student review (30 Nov 2026): the next lesson places every card on value against effort, so the
      // home practice cards carry Root Cause, Effort, Value and Integration too
      yy = labelled(`c${n}_root`, HW.labels.root, null, M, yy, fw, 20, '');
      const q = (fw - 3 * 12) / 4;
      labelled(`c${n}_category`, HW.labels.category, null, M, yy, q, 20, '');
      labelled(`c${n}_effort`, HW.labels.effort, null, M + (q + 12), yy, q, 20, '');
      labelled(`c${n}_value`, HW.labels.value, null, M + 2 * (q + 12), yy, q, 20, '');
      yy = labelled(`c${n}_integration`, HW.labels.integration, null, M + 3 * (q + 12), yy, q, 20, '');
      yy = labelled(`c${n}_notes`, HW.labels.notes, null, M, yy, fw, 24, '', true) - 8;
    }
  }

  /* page 15: the two AI checks */
  frame(HW.kicker, HW.aiTitle, HW.chip);
  let ya = H - 106;
  ya = w.para(M, ya, 9.5, HW.rule, W - 2 * M, { bold: true, color: NAVY }) - 10;
  HW.checks.forEach((c, i) => {
    w.text(M, ya, 11, `${i + 1}. ${c.title}`, { bold: true, color: DEEP }); ya -= 16;
    const lines = wrap(c.prompt, 9.5, W - 2 * M - 20);
    w.rect(M, ya - lines.length * 12.8 - 8, W - 2 * M, lines.length * 12.8 + 16, '0.97 0.96 0.945');
    lines.forEach((l, k) => w.text(M + 10, ya - 4 - k * 12.8, 9.5, l, { color: INK }));
    ya -= lines.length * 12.8 + 24;
    ya = w.para(M, ya, 9, c.after, W - 2 * M, { color: MUTED }) - 4;
    ya = labelled(`ai${i + 1}`, c.field, null, M, ya, W - 2 * M, 96, '', true) - 8;
  });

  return new Blob([Uint8Array.from(build(w.pages), (ch) => ch.charCodeAt(0))], { type: 'application/pdf' });
}

// save the file; the URL stays valid for a link that opens it in a new tab (an LMS frame may block downloads)
let lastUrl = null;
export function downloadCards(ctx) {
  if (lastUrl) URL.revokeObjectURL(lastUrl);
  lastUrl = URL.createObjectURL(cardsPdf(ctx));
  const a = document.createElement('a');
  a.href = lastUrl; a.download = ctx.content.cardsFile.fileName; a.rel = 'noopener';
  document.body.append(a); a.click(); a.remove();
  return lastUrl;
}
