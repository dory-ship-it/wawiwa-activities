// DM M5 L3's own screen type pictureSteps (P1; Noy's note on chapter 2, 21 Dec 2026, sketch4 P1: "a picture on each step"):
// a short row of steps, each a card with the picture of what happens in it on top and its numbered line under it, shown one
// by one with one "more" button; after the last, the key line. A presentation screen.
// layout "chat" (E1a, r10 fresh-eyes round, 21 Dec 2026: three cropped captures too small to read, LAY-41/LAY-42): one large
// assistant window at the left, drawn as text, shows the current step (step.chat); the numbered lines stand at the right, the
// current one marked.
// Near kit types (CRK-03): stages has the same reveal but no picture per step (a kit gap, sent to the lessons manager).
// Content: steps [{ n, text, image { src, alt, position, size } | chat { app, ask, lead, head, chips [], groups [] } }],
// layout ("chat"), mark (the window's Illustration line), keyLine, more (a ui.buttons key), eyebrow, instruction.
// Look: lesson.css, m5-ps.
import { h, reducedMotion } from '../src/util.js?v=29cc3d27';

function chatBody(c) {
  return [
    c.ask ? h('p', { class: 'm5-ps-ask' }, c.ask) : null,
    c.lead ? h('p', { class: 'm5-ps-lead' }, c.lead) : null,
    c.head ? h('p', { class: 'm5-ps-head' }, c.head) : null,
    c.chips ? h('ul', { class: 'm5-ps-chips' }, c.chips.map((x) => h('li', {}, x))) : null,
    c.groups ? h('ol', { class: 'm5-ps-groups' }, c.groups.map((x, i) => h('li', {}, h('b', {}, String(i + 1)), h('span', {}, x)))) : null,
  ];
}

export const pictureSteps = {
  mount(ctx) {
    const { screen, ui } = ctx;
    const chat = screen.layout === 'chat';
    let shown = ctx.revisit ? screen.steps.length : 1;
    const cards = screen.steps.map((s) => {
      const t = h('p', { class: 'm5-ps-t' }, h('b', { 'aria-hidden': 'true' }, String(s.n)), h('span', {}, s.text));
      if (chat) return h('li', { class: 'm5-ps-card' }, t);
      const pic = h('div', { class: 'm5-ps-pic', role: s.image.alt ? 'img' : null, 'aria-label': s.image.alt || null });
      // (CSSOM: the CSP blocks style attributes)
      Object.assign(pic.style, { backgroundImage: `url(${s.image.src})`, backgroundPosition: s.image.position || '50% 50%', backgroundSize: s.image.size || 'cover' });
      return h('li', { class: 'm5-ps-card' }, pic, t);
    });
    const key = h('p', { class: 'm5-ps-key' }, screen.keyLine);
    const more = h('button', { class: 'm5-ps-more', type: 'button', dataset: { action: 'more' } }, ui.buttons[screen.more] || ui.buttons.nextStage);
    const list = h('ol', { class: 'm5-ps-row' }, cards);
    const app = h('span', { class: 'm5-ps-app' });
    const body = h('div', { class: 'm5-ps-chat', 'aria-live': 'polite' });
    const win = chat ? h('figure', { class: 'm5-ps-win' },
      h('div', { class: 'm5-ps-chrome', 'aria-hidden': 'true' }, h('span', { class: 'm5-ps-dots' }, h('i'), h('i'), h('i')), app),
      body, screen.mark ? h('figcaption', { class: 'm5-ps-mark' }, screen.mark) : null) : null;
    function paint(user) {
      cards.forEach((c, i) => {
        c.dataset.wait = String(i >= shown); c.setAttribute('aria-hidden', String(i >= shown));
        if (chat) c.dataset.now = String(i === shown - 1);
        if (user && i === shown - 1 && !reducedMotion()) c.classList.add('m5-ps-in');
      });
      if (chat) {
        const c = screen.steps[shown - 1].chat;
        app.textContent = c.app;
        body.replaceChildren(...chatBody(c).filter(Boolean));
        if (user && !reducedMotion()) { body.classList.remove('m5-ps-in'); void body.offsetWidth; body.classList.add('m5-ps-in'); }
      }
      const all = shown >= cards.length;
      key.dataset.on = String(all); more.hidden = all;
      if (all) { ctx.complete(); ctx.unlockNext({ focus: user }); } else ctx.need(ui.footer.need?.stages || ui.footer.need?.default);
    }
    more.addEventListener('click', () => { shown += 1; paint(true); });
    const foot = h('div', { class: 'm5-ps-foot' }, more, key);
    const inner = chat ? [win, h('div', { class: 'm5-ps-side' }, list, foot)] : [list, foot];
    ctx.shell({ name: 'pictureSteps', kind: 'stage', head: { action: screen.lead || null }, body: [h('div', { class: 'm5-ps', dataset: { layout: chat ? 'chat' : 'row' } }, inner)], feedback: false });
    ctx.zones.setHintVisible?.(false);
    paint(false);
    return { unmount() {} };
  },
  words(screen) { return [['steps', [screen.lead, ...screen.steps.map((s) => s.text)]], ['key', [screen.keyLine]]]; },
};
