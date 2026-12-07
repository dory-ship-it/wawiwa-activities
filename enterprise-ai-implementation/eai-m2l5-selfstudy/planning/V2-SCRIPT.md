# V2 script: Copilot builds the model (draft 1, 6 Dec 2026, awaiting Noy)

Screen V2 in chapter 5 "Before the room", before the prompt notes (E1). Heading: "**Watch:** Copilot builds the model". No stops (E1 and the CFO room after it practise).
Why: the class has the trainer demonstrate the Copilot model twice, "because the hands-on depends on it" (trainer guide block E). The lesson had no demo (R25).
Source: L5 deck slide 11 and its note (the prompt word for word, why each assumption value, pre-commit the case for the deck, iterate with labor cost +/- 20%); the trainer guide front matter (the data rule on every AI Spot); Knowledge Check V2 Q21e and the L6 deck ("every ROI number against the source data").
Decided (FACTS.md decision 3): slide 11's own three runs (Base / Expected / Worst at 20% below) are not named in the film, so they never compete with slide 8's best / base / worst. The film shows the +/- 20% labor run, which the slide asks for and which does not clash.
Setting: a screen recording look, built in code: an Excel sheet and the Copilot pane, the prompt typed in, the model filling. No real client data, no face. The numbers on the sheet are the invoice case (slide 7), so V1 and V2 tell one story.
Voice: the Core voice (Laura, stability 0.50, style 0.15, speed 0.85). About 250 words: about 1 min 45 s.
Film character (Implementor profile): motion film, the sheet and the pane animated, music as true background, no shot twice, shots of about 5 s.

| # | Narration (spoken, full sentences) | Picture |
|---|---|---|
| 1 | You don't have to build the model cell by cell. Microsoft 365 Copilot in Excel can build the first draft for you. But only if you tell it what to assume. | An empty Excel sheet; the Copilot pane slides open at the right. |
| 2 | First, the data rule. Use an enterprise account, or anonymize. No confidential client data goes into a consumer AI tool. | A small lock badge on the pane: "Enterprise account". |
| 3 | Here is the prompt. Build a three-year ROI model for each opportunity. Eighty dollars an hour of loaded labor. A four percent vendor contract increase per year. And a thirty percent buffer on build-cost estimates. | The prompt types itself into the pane; each of the three assumptions highlights as it is spoken. |
| 4 | Every number in that prompt is an assumption. Eighty dollars is base salary plus benefits and tools. The thirty percent covers what happens between a demo and go-live. You will see why in the next screen. | The three highlights stay lit; small tags pop beside them: "loaded", "+4% / yr", "+30% build". |
| 5 | Copilot answers with three columns. Cumulative savings. Cumulative investment. And the break-even month for each initiative. | The sheet fills row by row: three column heads, numbers counting in, the break-even cell for the invoice case: month 2. |
| 6 | Before you look at the result, decide which case goes in your deck. Pre-commit. Otherwise you will pick the case that looks best. | A sticky note on the sheet's corner: "Deck: decided before the run". |
| 7 | Then stress it. Run it again with the labor cost twenty percent higher, and twenty percent lower. Watch the break-even month. Here it holds at month two. That is a robust case. | The labor cell flips to $96, then $64; the break-even cell recalculates each time and stays at month 2. |
| 8 | Last, check every number against its source. Where in the data does it come from? If you cannot answer, the CFO will ask. | A cursor traces one number back to its input cells; the trace lines light up. |
| 9 | Copilot drafts the model. You own every assumption in it. | Hold on the finished sheet; fade to the end card. |
| End | | End card: the red Wawiwa logo, "Skilling / the World / for AI", and at the bottom "ENTERPRISE AI IMPLEMENTATION SPECIALIST · MODULE 2 · LESSON 5". |

## Notes for review
- The prompt and its three assumption values are slide 11's, word for word in content (E1 shows the same prompt with the reasons, so the film points to it: "in the next screen").
- Line 7 is computed from the invoice case, not invented: at $64 an hour the savings are about $1.74M a year (about $145K a month) and at $96 about $2.62M; against $120K with month 1 for the build, both break even in month 2. "Robust" is the film's word for "the month does not move", not a deck term.
- Line 9 is a closing line written for the film, not a deck quote.
