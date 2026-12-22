// DM M5 L3's own screen type habitFix, v2 (A2). v1 (sketch1 frames 1 to 3, approved 21 Dec 2026) showed a rebuilt profile
// editor; Noy, the same day, on the built screen: "not clear at all what to do... it doesn't look like a screenshot" (CRK-22),
// and in her second round: "the small phone confused me". v2: no editor. One habit card at a time (left): the habit, the one
// field it is about (the wrong part struck), and one labelled button that says what it does ("Fix the name"). Right: the
// listing large, in a browser frame "Google Maps · what searchers see", the same height as the card (LAY-46), the part the
// habit changes marked on it. A press: the struck part leaves, the field turns right, the listing changes in plain sight, the
// next habit comes in. After the fourth: the four habits ticked and the key line, Next. The small track of the four habits
// sits in the head's right slot. The demo hand points to the button on arrival. Not tracked.
// Content: habits [{ n, short, title, text, button, part (the listing part it changes: name | details | photos | reviews),
// field { label, keep, strike, after } }], listing { label, rating, count, address, buttons, category, hoursBefore,
// hoursAfter, reviewsBefore, reviewsAfter, photos }, labels { habit ("Habit {n} of {total}"), address, hours, reviews, mark },
// keyLine, doneTitle, needLabel. Look: lesson.css, m5-hf.
import { h, fmt, reducedMotion } from '../src/util.js?v=17fd5a73';
import { glyph } from '../src/icons.js?v=17fd5a73';

export const habitFix = {
  mount(ctx) {
    const { screen, ui } = ctx;
    const L = screen.labels || {};
    const habits = screen.habits, li = screen.listing;
    let cur = 0, done = false, busy = false;

    const track = h('ol', { class: 'm5-hf-track', 'aria-label': screen.instruction },
      habits.map((hb, i) => h('li', { dataset: { i: String(i) } }, `${hb.n} ${hb.short}`)));

    // the habit card
    const kicker = h('p', { class: 'm5-hf-kicker' });
    const hTitle = h('h3', { class: 'm5-hf-title' }), hText = h('p', { class: 'm5-hf-text' });
    const fLabel = h('small', { class: 'm5-hf-flabel' });
    const fKeep = h('span', { class: 'm5-hf-keep' }), fStrike = h('s', { class: 'm5-hf-strike' }), fAfter = h('span', { class: 'm5-hf-after' });
    const field = h('div', { class: 'm5-hf-field' }, fLabel, h('p', { class: 'm5-hf-fv' }, fKeep, fStrike, fAfter));
    const fixBtn = h('button', { class: 'm5-hf-fix', type: 'button', dataset: { action: 'fix' } });
    const habitView = h('div', { class: 'm5-hf-habit' }, hTitle, hText, field, fixBtn);
    const doneView = h('div', { class: 'm5-hf-done', hidden: true },
      h('h3', { class: 'm5-hf-title' }, screen.doneTitle),
      h('p', { class: 'm5-hf-key' }, screen.keyLine));
    const card = h('section', { class: 'm5-hf-card', 'aria-live': 'polite' }, habitView, doneView);

    // the listing, as searchers see it
    const photoBox = h('div', { class: 'm5-hf-photos', dataset: { part: 'photos' } });
    const name = h('h3', { class: 'm5-hf-name', dataset: { part: 'name' } });
    const cat = h('span', { class: 'm5-hf-cat' });
    const hours = h('span', {}), reviews = h('span', {});
    const detailsRow = h('p', { class: 'm5-hf-row', dataset: { part: 'details' } }, h('b', {}, L.hours), hours);
    const reviewsRow = h('p', { class: 'm5-hf-row', dataset: { part: 'reviews' } }, h('b', {}, L.reviews), reviews);
    const listing = h('section', { class: 'm5-hf-win', 'aria-label': li.label },
      h('div', { class: 'm5-hf-chrome', 'aria-hidden': 'true' }, h('span', { class: 'm5-hf-wdots' }, h('i'), h('i'), h('i')), h('span', { class: 'm5-hf-url' }, li.label)),
      photoBox,
      h('div', { class: 'm5-hf-lbody' }, name,
        h('p', { class: 'm5-hf-meta' }, li.rating + ' ', h('span', { class: 'm5-hf-stars', 'aria-hidden': 'true' }, '★★★★★'), ' ' + li.count, cat),
        h('div', { class: 'm5-hf-btns', 'aria-hidden': 'true' }, li.buttons.map((b) => h('span', {}, b))),
        h('p', { class: 'm5-hf-row' }, h('b', {}, L.address), li.address), detailsRow, reviewsRow));
    const parts = { name, details: detailsRow, photos: photoBox, reviews: reviewsRow };

    let nFixed = 0;
    const fixed = (i) => i < nFixed || done;
    function paintListing() {
      const p = (part) => habits.findIndex((hb) => hb.part === part);
      const nameH = habits[p('name')];
      name.textContent = fixed(p('name')) ? nameH.field.after : nameH.field.keep + ' ' + nameH.field.strike;
      cat.textContent = fixed(p('details')) ? ' · ' + li.category : '';
      hours.textContent = fixed(p('details')) ? li.hoursAfter : li.hoursBefore;
      hours.className = fixed(p('details')) ? 'ok' : 'bad';
      reviews.textContent = fixed(p('reviews')) ? li.reviewsAfter : li.reviewsBefore;
      reviews.className = fixed(p('reviews')) ? 'ok' : 'bad';
      photoBox.replaceChildren(...(fixed(p('photos')) ? li.photos.map((src) => h('img', { src, alt: '' })) : (li.photosBefore || []).map((src) => h('img', { src, alt: '', class: 'm5-hf-dim' }))));
      Object.entries(parts).forEach(([k, el]) => { const i = p(k); el.dataset.state = fixed(i) ? 'ok' : !done && i === cur && nFixed === cur ? 'now' : ''; });
    }
    function paintHabit() {
      const hb = habits[cur];
      kicker.textContent = fmt(L.habit, { n: hb.n, total: habits.length });
      hTitle.textContent = hb.title; hText.textContent = hb.text;
      fLabel.textContent = hb.field.label;
      fKeep.textContent = hb.field.keep ? hb.field.keep + ' ' : '';
      fStrike.textContent = hb.field.strike || ''; fAfter.textContent = '';
      field.dataset.state = 'wrong';
      fixBtn.textContent = hb.button;
      habitView.classList.remove('m5-hf-in'); void habitView.offsetWidth; habitView.classList.add('m5-hf-in');
    }
    function paintTrack() {
      track.querySelectorAll('li').forEach((el, i) => { el.dataset.state = fixed(i) ? 'done' : i === cur && nFixed === cur ? 'now' : 'next'; if (i === cur && !done) el.setAttribute('aria-current', 'step'); else el.removeAttribute('aria-current'); });
    }
    function finish() { done = true; habitView.hidden = true; doneView.hidden = false; paintTrack(); paintListing(); }

    fixBtn.addEventListener('click', () => {
      if (done || busy) return;
      const hb = habits[cur];
      busy = true; fixBtn.disabled = true;
      // the fix in plain sight: the struck part leaves, the right value comes in, the listing part turns right
      field.dataset.state = 'fixing';
      const wait = reducedMotion() ? 0 : 650;
      setTimeout(() => {
        fKeep.textContent = ''; fStrike.textContent = ''; fAfter.textContent = hb.field.after; field.dataset.state = 'fixed';
        nFixed = cur + 1; paintTrack(); paintListing();
        setTimeout(() => {
          busy = false; fixBtn.disabled = false;
          if (nFixed >= habits.length) { finish(); ctx.complete(); ctx.unlockNext({ focus: true }); return; }
          cur = nFixed; paintHabit(); paintTrack(); paintListing(); fixBtn.focus();
        }, reducedMotion() ? 0 : 1100);
      }, wait);
    });

    // the hand points to the button; it presses nothing (INT-19)
    const g = !ctx.revisit ? ctx.ghost({ type: 'fix', steps: () => [{ el: fixBtn, sweep: true }] }) : null;
    ctx.shell({ name: 'habitFix', head: { context: screen.context || null, action: screen.lead || null, tools: [g ? g.button : null, track] },
      body: [h('div', { class: 'm5-hf', dataset: { interaction: '' } }, h('div', { class: 'm5-hf-pair' }, card, listing), h('p', { class: 'm5-hf-mark' }, L.mark))], feedback: false });
    ctx.zones.setHintVisible?.(false);
    paintHabit(); paintTrack(); paintListing();
    if (ctx.revisit) { finish(); ctx.unlockNext({ focus: false }); } else ctx.need(screen.needLabel || ui.footer.need?.default);
    return { unmount() {} };
  },
  words(screen) {
    return [['head', [screen.context, screen.lead]], ['habit', [...screen.habits].map((hb) => [hb.title, hb.text]).sort((a, b) => b.join(' ').length - a.join(' ').length)[0]], ['done', [screen.doneTitle, screen.keyLine]]]; // one habit shows at a time
  },
};
