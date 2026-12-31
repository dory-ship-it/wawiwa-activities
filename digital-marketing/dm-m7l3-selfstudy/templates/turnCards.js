// DM M7 L3's own screen type turnCards (B3, F1; from DM M5 L3's toolCards): tall photo cards; a click turns the card in
// place and its photo stays, smaller, above the back's lines. All turned: Next, or, with screen.pick, one more step: keep
// the card that fits you (no right answer; not tracked).
// Content: cards [{ id, name, photo { src, position }, lines [{ lead, text }], reply }], labels { turn }, keyLine,
// pick { ask, need, button, kept }, needLabel. Look: lesson.css, m7-tc.
import { h } from '../src/util.js?v=3e5b393c';
import { glyph } from '../src/icons.js?v=3e5b393c';
import { img } from './phoneViews.js?v=3e5b393c';
import { spot } from './hand.js?v=3e5b393c';

export const turnCards = {
  mount(ctx) {
    const { screen, ui } = ctx;
    const seen = new Set(ctx.revisit ? screen.cards.map((c) => c.id) : []);
    let kept = ctx.flags.get('kept') || null;
    const say = h('p', { class: 'm7-tc-say', 'aria-live': 'polite' });
    const finish = () => { ctx.complete(); ctx.unlockNext({ focus: false }); };
    const cards = screen.cards.map((c) => {
      const el = h('article', { class: 'm7-tc-card', dataset: { id: c.id } });
      const paint = (live) => {
        const on = seen.has(c.id), keep = on && screen.pick && seen.size === screen.cards.length;
        el.dataset.open = String(on); el.dataset.kept = String(kept === c.id);
        const photo = img(c.photo.src, c.photo.position);
        if (!on) {
          const b = h('button', { class: 'm7-tc-front', type: 'button', 'aria-expanded': 'false' }, photo, h('span', { class: 'm7-tc-name' }, c.name), h('span', { class: 'm7-tc-turn' }, screen.labels.turn));
          b.addEventListener('click', () => turn(c)); el.replaceChildren(b); return;
        }
        const mine = kept === c.id;
        const k = keep ? h('button', { class: 'm7-tc-keep', type: 'button', 'aria-pressed': String(mine), 'aria-label': `${mine ? screen.pick.kept : screen.pick.button}: ${c.name}` }, mine ? glyph('g-check', { size: 16 }) : null, mine ? screen.pick.kept : screen.pick.button) : null;
        k?.addEventListener('click', () => { kept = c.id; ctx.flags.set('kept', kept); refresh(); el.querySelector('.m7-tc-keep').focus({ preventScroll: true }); finish(); });
        el.replaceChildren(...[photo, h('h2', { class: 'm7-tc-name', tabindex: '-1' }, c.name), h('div', { class: 'm7-tc-back' }, c.lines.map((l) => h('p', {}, h('b', {}, l.lead), l.text))), k].filter(Boolean));
        if (live) { el.classList.remove('m7-tc-in'); void el.offsetWidth; el.classList.add('m7-tc-in'); }
      };
      return { c, el, paint };
    });
    const refresh = () => {
      cards.forEach((x) => x.paint(false));
      const all = seen.size === screen.cards.length, c = screen.cards.find((x) => x.id === kept);
      say.textContent = !all ? '' : screen.pick ? (c ? c.reply : screen.pick.ask) : screen.keyLine;
      say.dataset.key = String(all);
    };
    function turn(c) {
      seen.add(c.id);
      const all = seen.size === screen.cards.length;
      if (all) { refresh(); if (!screen.pick) finish(); else ctx.need(screen.pick.need); } else ctx.need(screen.needLabel || ui.footer.need?.default);
      const x = cards.find((y) => y.c === c); x.paint(true); x.el.querySelector('h2').focus({ preventScroll: true });
    }
    const g = !ctx.revisit && !ctx.screen.ghost?.obvious ? ctx.ghost({ type: 'turn', steps: () => [spot(cards[0].el, 0.5, 0.8)] }) : null;
    ctx.shell({ name: 'turnCards', head: { context: screen.context || null, action: screen.lead || null, tools: [g ? g.button : null] },
      body: [h('div', { class: 'm7-tc', role: 'group', 'aria-labelledby': 'w-instruction', dataset: { interaction: '', n: String(cards.length) } }, cards.map((x) => x.el)), say], feedback: false });
    ctx.zones.setHintVisible?.(false);
    refresh();
    if (ctx.revisit) ctx.unlockNext({ focus: false }); else ctx.need(screen.needLabel || ui.footer.need?.default);
    return { unmount() {} };
  },
  words(screen) { return [['all', [screen.context, screen.lead, ...screen.cards.flatMap((c) => [c.name, ...c.lines.flatMap((l) => [l.lead, l.text])]), screen.keyLine || screen.pick?.ask]]]; },
};
