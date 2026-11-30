// pod: the kit's podcast template (src/templates/dm2.js), with a cover photo over its player (EAI M2 L3, H3; round 9,
// 29 Nov 2026, Noy approved the sketch: a photo related to the talk, in place of the empty top of the player).
// Exported as `podcast`, so it takes the kit template's place for this lesson; everything else is the kit's own.
// Content: screen.cover { src, position, alt }.
import { h } from '../src/util.js?v=X';
import { podcast as kitPodcast } from '../src/templates/dm2.js?v=X';

export const podcast = {
  scene: kitPodcast.scene,
  mount(ctx) {
    const r = kitPodcast.mount(ctx);
    const c = ctx.screen.cover;
    const pod = ctx.zones.main.querySelector('.d2-pod');
    if (c && pod) {
      const img = h('img', { class: 'm-pod-cover', src: c.src, alt: c.alt || '' });
      if (c.position) img.style.objectPosition = c.position;
      pod.prepend(img);
    }
    return r;
  },
};
