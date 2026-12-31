// DM M8 L8's own screen type toneAds (E3; Noy on the first build, four ads at once, 28 Dec 2026: too crowded, so one ad at a time).
// A big ad as the feed shows it, and two answers beside it: Good or Too pushy. After the four, Check. Two checks: a wrong answer stays
// marked as wrong, and only those ads come back; at the end each ad shows what the reader says. One graded matching.
// Content: cards [{ n, by, tone, text, push (the words that push), img, at, column: good or pushy, reply }], promoted, ask, says, retry,
// final { title, lead, leadShown }, reader, needLabel. Look: lesson.css, l8-tf.
import { h, reducedMotion } from '../src/util.js?v=86810be0';
import { glyph } from '../src/icons.js?v=86810be0';
import { checkButton } from '../src/templates/decision.js?v=86810be0';
import { stage8 } from './stage8.js?v=86810be0';

const NS = 'http://www.w3.org/2000/svg';
const thumb = () => {
  const s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path');
  for (const [k, v] of [['viewBox', '0 0 24 24'], ['width', '28'], ['height', '28'], ['aria-hidden', 'true']]) s.setAttribute(k, v);
  for (const [k, v] of [['d', 'M7 11v9h9l3-7v-3h-6l1-6-2-1-5 8zM7 11H4v9h3'], ['fill', 'none'], ['stroke', 'currentColor'], ['stroke-width', '2.2'], ['stroke-linejoin', 'round']]) p.setAttribute(k, v);
  s.append(p); return s;
};

export const toneAds = {
  mount(ctx) {
    const { screen, ui, zones } = ctx, L = screen.says, tid = screen.tracking[0].id, P = screen.cards, set = {}, wrong = {}, done = {};
    let at = 0, checks = 0, over = false, wait = 0;
    const check = checkButton(ui, ui.buttons.check, () => doCheck(), screen.needLabel);
    const tabs = P.map((p, i) => { const b = h('button', { class: 'l8-tf-tab', type: 'button', dataset: { n: String(p.n), state: '' } }, L.ad.replace('{n}', p.n), h('i', { 'aria-hidden': 'true' })); b.addEventListener('click', () => { clearTimeout(wait); show(i, true); }); return b; });
    const by = h('b', {}), logo = h('i', { 'aria-hidden': 'true' }), text = h('p', {}), img = h('img', { alt: '' });
    const post = h('article', { class: 'l8-tf-post' }, h('header', {}, logo, h('div', {}, by, h('small', {}, screen.promoted))), text, img);
    const chips = ['good', 'pushy'].map((v) => { const b = h('button', { class: 'l8-tf-chip', type: 'button', 'aria-pressed': 'false', dataset: { v } }, thumb(), L[v]); b.addEventListener('click', () => judge(v)); return b; });
    const mark = h('p', { class: 'l8-tf-mark', 'aria-live': 'polite', hidden: true }), reply = h('div', { class: 'l8-tf-reply', hidden: true }, h('img', { src: screen.reader, alt: '' }), h('q', {}));
    const s = stage8(ctx, 'toneAds', h('div', { class: 'l8-tf' }, post, h('section', { class: 'l8-tf-side', dataset: { interaction: '' } }, h('nav', { 'aria-label': L.ads }, tabs), h('h2', {}, screen.ask), h('div', { class: 'l8-tf-chips', role: 'group', 'aria-label': screen.ask }, chips), mark, reply, zones.band)));
    function paint() {
      const p = P[at], locked = over || !!done[p.n], good = !!done[p.n], w = wrong[p.n];
      tabs.forEach((b, i) => { const n = P[i].n, st = done[n] ? 'yes' : wrong[n] && !set[n] || over ? 'no' : set[n] ? 'set' : ''; b.dataset.state = st; b.setAttribute('aria-current', String(i === at)); b.lastChild.replaceChildren(...(st === 'yes' || st === 'set' ? [glyph('g-check', { size: 15 })] : st === 'no' ? [glyph('g-cross', { size: 13 })] : [])); });
      by.textContent = p.by; logo.dataset.tone = p.tone; if (!img.src.endsWith(p.img)) img.src = p.img; img.style.objectPosition = p.at;
      const k = over && p.push ? p.text.indexOf(p.push) : -1;
      text.replaceChildren(...(k < 0 ? [p.text] : [p.text.slice(0, k), h('mark', {}, p.push), p.text.slice(k + p.push.length)]));
      chips.forEach((b) => { const v = b.dataset.v; b.setAttribute('aria-pressed', String(!locked && set[p.n] === v)); b.dataset.state = locked && v === p.column ? 'yes' : !good && w === v && (over || !set[p.n]) ? 'no' : ''; b.disabled = locked; });
      const back = !over && w && !set[p.n];
      mark.hidden = !(locked || back); mark.dataset.ok = String(good); mark.textContent = good ? L.right : over ? L.shown.replace('{x}', L[w]).replace('{y}', L[p.column]) : back ? L.wrong.replace('{x}', L[w]) : '';
      reply.hidden = !over; reply.lastChild.textContent = p.reply;
      check.disabled = over || !P.every((x) => done[x.n] || set[x.n]);
    }
    function show(i, user) { const moved = i !== at; at = i; paint(); if (user && moved && !reducedMotion()) post.animate([{ opacity: 0, transform: 'translateX(30px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' }); }
    function judge(v) {
      const p = P[at]; if (over || done[p.n]) return;
      set[p.n] = v; paint(); clearTimeout(wait);
      const next = P.findIndex((x) => !done[x.n] && !set[x.n]);
      if (next >= 0) wait = setTimeout(() => show(next, true), 650);
    }
    function doCheck() {
      checks += 1; clearTimeout(wait);
      const response = P.map((p) => `${p.n}.${done[p.n] ? p.column : set[p.n]}`).join(',');
      const bad = P.filter((p) => !done[p.n] && set[p.n] !== p.column);
      P.forEach((p) => { if (bad.includes(p)) wrong[p.n] = set[p.n]; else done[p.n] = true; });
      if (bad.length && checks < 2) { bad.forEach((p) => { delete set[p.n]; }); ctx.secondTry?.(); s.say(screen.retry); show(P.indexOf(bad[0]), true); return; }
      finish(bad, response, true);
    }
    function finish(bad, response, user) {
      over = true; zones.setTool(); if (user) ctx.answer({ trackingId: tid, response, result: bad.length ? 'wrong' : 'correct' });
      s.title(screen.final.title); s.say(bad.length ? screen.final.leadShown : screen.final.lead); show(bad.length ? P.indexOf(bad[0]) : 0, user); s.finish(user, false);
    }
    if (ctx.revisit) { P.forEach((p) => { done[p.n] = true; }); finish([], '', false); } else { zones.setTool(check); paint(); }
    return { unmount() { clearTimeout(wait); } };
  },
  words(screen) { const p = screen.cards[0]; return [['ad', [screen.lead, p.by, p.text, screen.ask, screen.says.good, screen.says.pushy]]]; },
};
