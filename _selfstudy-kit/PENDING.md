# Kit changes waiting for the next kit pass

Noted by the main self-study session while another writer held the kit. Apply them, then delete the line.

(Kit 0.3.1, 7 Dec 2026, applied every line that stood here: warmup as the decision's panel, the ui keys check, moduleMap
format, the Crack lines, test-review, INT-18, INT-19, the chapters menu, homeStop, the media.js catch, walk-wrong. See
CHANGELOG 0.3.1.)

- kit self-test: 0.3.2 shipped `tools/test-review.mjs` with a parse error (an apostrophe inside a single-quoted string),
  so test:review crashed in every lesson. Fixed in 0.3.3. Add a `node --check` pass over every kit `src` and `tools`
  script to check.mjs (or a kit `npm test`) so a kit file that doesn't parse can never sync. (EAI M2 L5, 10 Dec 2026)
- podcastStage caption over the big film is BY DESIGN (Noy's 0.2.10 shot fix: the caption sits inside the film, as on any
  player). `check-overflow` flags "overlap: w-ps-film / w-ps-caption" in the big phases: add an exception (a caption
  inside its own film is not an overlap), the same for `.w-caption` inside `.w-player-col`. Then the DM lesson can get its
  S26 seeked-to-182 s state back. (podcast session via the old kit session, 10 Dec 2026)
- podcastStage cues: one long VTT cue wraps to 3 lines in the corner phase and runs into the Previous/Next row. Rule for
  CATALOG + MED lint in check.mjs: a podcast or film cue is at most 84 characters (warn above), and podcastStage clamps the
  caption to 2 lines as a safety net. The podcast build already writes cues of 84 characters at most.
- From the first student-agent walk (EAI M2 L5, 10 Dec 2026; report in Self-Study Standard\student-reviews):
  (a) scored screens carry no mark, so a learner can't tell which one-try items count: add a small "Scored" tag on
  graded screens (kit-wide, CPY rule);
  (b) result/end show "Not passed" with no next step: the result and end templates say what it means and what to do,
  from ui strings;
  (c) handoff copy cards (F3): a stray dash under each card title (`.w-copy-id`), and rows ending in "…" that the
  student read as cut-off text: drop the dash, and show full lines (or a clear "see the file" cue) instead of an
  ellipsis; (the "Saved" overlap was the lesson's own templates, fixed there)
  (e) flags map variant: the per-field `feedback` ("Sound: …") never shows (E2);
  (d) decision option order: check warns when the right answer has the same position, or is always the longest, in
  every round of a multi-round decision (E0).
- sortDeck 0.3.4: right after the first Check, while a wrong card flies back to the deck, it still stands in its pile and
  the column runs ~60 px past Next for about a second (DM S07: piles 476-718 against Next 657, settled 442-642). Keep the
  pile's height while the card leaves (or remove it from the flow at once), and make the kit's walk/state helpers wait
  until animations end and the piles hold still before measuring. (DM session, 10 Dec 2026)
- walk clicks too fast: the podcast pause bug (0.3.5) passed walk because puppeteer's click has no delay. Make the kit's
  walk/state helpers click with a human delay (`{ delay: 120 }`) and add a play, pause, play check on every video and
  podcastStage screen (`scratchpad` prototype: pausetest.mjs, 13 Dec 2026).
- shots with a remote (Vimeo) film sometimes catch the frame before the seek paints (DM V1 stop 1, one run in two). In
  `tools/shots.mjs` (or the states' video helpers), before `page.screenshot` wait until no `.w-video` is seeking and
  `readyState >= 2` (or await `seeked`), then the usual 450 ms. Not a learner issue. (Vimeo session, 8 Dec 2026)
- INT-04 (show what changed on the first Check: kept items badged, wrong ones flash, then "your pick / the right one") is
  built for highlight only; sortDeck, flags and decision `fields` still lack it. The student agent confirmed it on M2 L5
  B2 (sortDeck) and E2 (flags): the first Check gives no reason.
- Uncommitted kit work as of 7 Dec 2026: 0.2.11 (revealGame, media registry, warmup strings, DM workbook width; main
  session), 0.2.12 (highlight feedback; kit session), 0.3.0 (the one frame, the darkblur ground, ctx.shell, template
  words; kit session), 0.3.1 (the rest of the frame, the placed veil, decision variants, PENDING; kit session) and 0.3.2
  (the figure panels as before, the red Start allowed; kit session).
  Commit them together with Noy's OK.
