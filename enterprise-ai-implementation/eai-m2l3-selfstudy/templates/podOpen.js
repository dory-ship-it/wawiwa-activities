// podcast, with the transcript open from the start (EAI M2 L3, H3). Kit 0.2.8 opens the podcast's transcript from a
// button beside the speed button, closed at first. Noy, 3 Dec 2026: H3 stays as it was (the script beside the player)
// until she decides on the podcast forms; this lesson-level option keeps it that way without a kit change.
// screen.transcriptOpen: true presses the Transcript button once on arrival (the learner can still close it).
// Exported as `podcast`, so it takes the kit template's place for this lesson; everything else is the kit's own.
import { podcast as kitPodcast } from '../src/templates/dm2.js?v=X';

export const podcast = {
  scene: kitPodcast.scene,
  mount(ctx) {
    const r = kitPodcast.mount(ctx);
    const btn = ctx.zones.main.querySelector('.d2-pod-trbtn');
    if (ctx.screen.transcriptOpen && btn && btn.getAttribute('aria-pressed') !== 'true') btn.click();
    return r;
  },
};
