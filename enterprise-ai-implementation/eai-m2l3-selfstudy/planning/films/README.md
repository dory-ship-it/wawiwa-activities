# EAI M2 L3 films: plan (v1, 29 Nov 2026, for Noy's approval)

Three films. Nothing is produced until Noy approves this plan. The film session never edits `content/m2l3.json`,
`lesson.css`, `templates/` or `src/`; it reports the paths, durations, stop times and caption files to the main session.

| Film | Screen | Kind | Length (est.) | Stops |
|---|---|---|---|---|
| B1 "Six weeks later" | ch2 | NorthRiver story film | about 1:04 (content says 1:00) | 1, kept near 0:27 |
| F4 "One cold building in Boston" | ch6 | NorthRiver story film | about 0:53 (content says 0:50) | none |
| J2 "Three AI checks" | ch J (AI Spots) | real screen recording, narrated | about 1:35 | 1, proposed near 0:42 |

Details and scripts: `b1-plan.md`, `f4-plan.md`, `j2-plan.md`.

## Shared rules (Noy's)
- **Voice**: ElevenLabs Laura `GZ4PpFJV8ikEGUtBrjK7`, eleven_multilingual_v2, stability 0.50, similarity 0.80, style 0.15,
  speed 0.85, speaker boost, no break tags; recorded in blocks (one per segment), 2 takes per block, the take with no
  stall inside a sentence wins (word timings checked against the script). Aim 150 to 165 words per minute.
- **Look** = the course's film family (EAI M1 L4 r12): photoreal footage, dark teal grade, fine grain, soft vignette,
  glass cards with turquoise accents, coral only for a problem. Short labels only. Role tag the first time a person
  appears ("Sarah Chen · CFO").
- **No shot twice.** Every clip and still appears once. Shots 2 to 5 s, something moves in every frame, soft dissolves.
- **Stops** look like the reference: the picture dims and a pulsing "?" circle appears from the middle of the last
  sentence; the lesson player shows the question. The stop sits before the answer line, so the narration after it confirms.
- **End card**: the fixed layout (logo, "Skilling the World for AI", `ENTERPRISE AI IMPLEMENTATION · MODULE 2 · LESSON 3`),
  on the film's own blurred last shot, about 4 s.
- **Music**: true background (peak 0.19, ducked under the voice). ElevenLabs music and SFX were blocked by the API key in
  earlier rounds, so the score and soft SFX are code-built; it can be swapped later without re-rendering the picture.
- **Captions**: WebVTT, English, cue per sentence or clause, from the real word timings.
- **Facts** only from the persona cards and the lesson content. What is invented is listed in each plan.

## Outputs (beside the old files, never overwriting)
`assets/video/b1-v1.mp4`, `b1-v1.en.vtt`, `b1-v1-poster.jpg`, `b1-v1.cues.json` (stops and segments), and the same for
`f4-v1.*` and `j2-v1.*`. 1920x1080, H.264, 30 fps, under 15 MB each (lesson size). Each film pops up in chat for
Noy before anything replaces a placeholder.

Work files (plates, clips, voice takes, frames, renders) live outside the repo, in
`Desktop\Wawiwa\EAI film upgrade\m2l3\` (`b1\`, `f4\`, `j2\`), like the earlier EAI films.

## Tools and licences
Plates: Hugging Face FLUX Krea / Z-Image; motion: Wan 2.2 image-to-video (3 s clips); character angles: Qwen angles /
FLUX Kontext. A person must check the commercial licence of each model before the films reach students.
J2 is recorded in Noy's Chrome on Claude.ai and NotebookLM; she signs in herself; no credentials are typed by Claude.
