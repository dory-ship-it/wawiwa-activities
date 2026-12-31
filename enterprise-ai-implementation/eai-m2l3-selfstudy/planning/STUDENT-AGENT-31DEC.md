# EAI M2 L3: the student agent's report of 31 Dec 2026, what was done

Report: `Self-Study Standard\student-reviews\eai-m2l3-2026-12-31.md`. Design, structure, screens, points and score unchanged.

## Fixed
- **Own card at full field length (blocker):** Save stays on the stage on E4, G2, H5 and I2 at 1280x720 and 1366x650. The full-length states are in `tests/states.mjs` (also B3 and K4), and they fail if Save leaves the stage.
- **H4:** a guess earns nothing, "Ask IT" does not lower the score (`templates/gaugeOpen.js`; the right answer reads 0 / 2 and 3 questions for IT). The time bar is a range until IT answers.
- **H0:** "Personal data" left out of the Restricted examples, so H0, H1 and the J2 film do not contradict each other.
- **D1, E4:** tools for every category, from this deck only (slides 6, 7, 9, 17). Tools are optional for Process Redesign.
- **G2:** the category is checked again after the root cause, with the booklet's line from bone to category.
- **K1, K2, PDF page 1:** say what card 1 still needs; a place to stop before the check.
- **I1:** the model card shows all of OP-014 (slide 17).
- **F5:** Check no longer covers the feedback. **F6:** counting causes is named as a simplification.
- **B1, J2, D2, E2:** options no longer give the answer away (length, place, shared words).
- One-line fixes: C0, C2, E1, E3, F1, H1, I2, K3, K4, the library.

## Tracking
B1's right option is now the third (c), J2's the first (a). G2 has one new unscored interaction, `M2L3_G2_4`. Blossom reports of earlier attempts keep the old letters.

## Left, and why
- The last situation of C2 and E2 turns into a done box: Noy, 25 Nov 2026.
- No hint per item after the first Check: Noy, 29 and 30 Nov 2026 (the kit's behaviour). F5 and J1 got one general question to think with.
- The H3 and J2 films: films stay as they are.
- A "not scored" label on H4: Noy wants no such tags.
- The minutes in the menu; the HR and Finance spotlights, which are only in the library.

## For the head of field
1. Are names, phones and emails Restricted (slide 14: PII) or Confidential (H1, and the J2 film)? Meanwhile the lesson tags customers' contact details Confidential and does not name PII under Restricted.
2. What do S, M, L and XL, and Low, Medium and High, stand for (weeks, money)? Meanwhile the learner gets one example, Henrik's invoice card (OP-014): M effort, High value; the model card on I1 shows its $340k a year.
3. Slide 6 names no tools for Agents & Copilots and for Document AI. Meanwhile we use the deck's own from slides 7, 9 and 17: Copilot, Claude, ChatGPT; Azure AI Document Intelligence.

## For Dor (the home practice and class pages, not changed)
1. The home page says 75 minutes; the lesson names no time for the home practice. Is 75 still right?
2. "Pain / opportunity" is one column there, two fields in the lesson; pages 14 to 16 of the cards file copy it.
3. No data sensitivity column there, although the second AI check is about sensitivity.
4. "Bring to class tomorrow" does not fit a self-study learner.
5. The prompt says "Scan these interview transcripts" (also in the cards file), but learners hold notes.
6. The class page's rule, the dominant branch sets the category, was only there; G2 now says it too. Same wording wanted?
7. "April 2026 catalog" is dated.
