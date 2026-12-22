# CRACKS: DM M5 L3, Advanced Optimisation

Stage 2 (21 Dec 2026). Working doc, English. One card per key idea (CRK-01). Source: FACTS.md (slide numbers are the deck's). Kit read: CATALOG section 2. Course games: none yet (profile). UX skill loaded.

CRK-19 check against the course's built lessons:
- DM M2 L2 (`content/m2l2.json`): "long tail" appears only as a line of feedback (demand with a long tail); the funnel arithmetic is S28 `funnelCalc` (impressions to sales, illustrative rates). Card D2 uses another picture (people icons, the deck's own numbers) and one reminder line ("You met the funnel in Module 2"). M2 L2's bottle reveal game (K1) is not reused.
- DM M4 L1 (`content/m4l1.json`): E2 film "Kinfolk's keywords, two runs" already shows an assistant and the Keyword Planner's numbers (blank volumes left blank). Card E1 therefore takes a new angle (two assistants, two different lists for one question; then ideas against evidence) and gives M4 L1 one reminder line. M4 L1 E3 `pageMarks` (mark places on a page) and G1 gallery game: their mechanics are not reused here. Google Business Profile appears in M4 L1 only as a post channel in a task: no overlap.
- Not taught in any built lesson: the business profile's habits, structured data, the validators, canonical, hreflang, the PPC test, the paid tools.

Additions to the deck (MAT-10) are marked **ADDITION**: built only after Noy's OK. New scored items written from the deck's own words (MAT-09) are marked **NEW ITEM**.

Kit gaps found (to the lessons manager after the board, PRC-31): `highlight` and `spotCard` have no `dm` look yet; `caseCard` is "dm: possible, not styled"; a quiz with a figure that grows is not a listed variant; "match with lines" is an approved type not built yet; `revealGame` needs a new mechanic (the lens); a `stages` step that changes its picture on a Fix click (A2) may not exist.

Revised 21 Dec 2026 after Noy's notes: 0b (an example, announced), A2 (learn by fixing, no marking), B2 (reveal game with the deck's captures), B5 (slide 22's lists kept), C1 (the guess says it is not scored), C2 (film 2), C3 (practice after the film).

---

## 0. Opening: the basics come first (slides 1, 3, 4, 5, 55 line 1; BRD-06, BRD-08, CRK-20)
1. **Idea**: the lesson's central message, its cover quote: "Get to the advanced stage only after all the basic, technical SEO is done." The learner brings Lesson 2's work (keyword list, monthly report, a tagged site in Search Console) and leaves with a complete profile, validated markup, a test phrase and three findings, which Lesson 4 and Module 6 use.
2. **Hard or misread**: slide 3's heading "What you bring, what today adds, what it feeds" is the one Noy called confusing in M4 L1 (CPY-30); the quote reads as a slogan; a learner alone cannot tell whether their basics are done.
3. **What makes it obvious**: (a) the course's "Where you are" screen. (b) The quote becomes a gate: the basics rows of the course's own SEO checklist (Analytics tag, Search Console verified, sitemap submitted, SEO plugin, titles and descriptions; the student file "M5 SEO checklist") as cards; the learner marks each "Done" or "Not yet". All done: the gate opens onto today's eight topics, and the quote lands as the key line. Any "Not yet": the card says where it lives (Lesson 2) and that the lesson still works on the practice clinic. (c) Slide 3 as the table that opens, heading "Where this lesson fits in your course": your Lesson 2 files in, today's five additions, out to Lesson 4 and Module 6, the parts named (no "every channel").
4. **Why that beats text**: the learner checks their own site against the message instead of reading it; the bridge is their own files moving, not a syllabus.
5. **Library type**: `title` (course cover), `moduleMap`, `questionCards` (Done / Not yet, `closing.ifGap`) for the gate, `openTable` (columns) for slide 3, `goals` for slides 4-5.
6. **Source**: slides 1, 3, 4, 5, 55; trainer guide "The level"; student file M5 SEO checklist rows 1-27.

## 0b. First an example, then your own business; the example clinic (CPY-03, sharpened 21 Dec 2026)
1. **Idea**: the lesson shows each step first on an example business made for the course, Clearview Physio (a fictional physio clinic in London), then the learner does the same on their own business in the workbook. Its listing, its reviews and its code come back in chapters A to C.
2. **Hard or misread**: on the slides the clinic first appears in a note and in code; a learner alone meets "Clearview" with no idea where it came from, or takes it for a real business to copy (Noy, 21 Dec 2026).
3. **What makes it obvious**: two screens. (a) "Why an example first": the routine of the lesson in three beats drawn as a line: see it on the example, then do it on yours, then check it in the tool; why an example (its profile can be shown with mistakes, its code can be broken and tested safely; the deck's notes: "practice data"). (b) "Now, the example": the clinic as a case card: its photo, the line "A practice clinic made for this course: not a real business", and its four facts as a person reads them (name, 14 Harbour Street London E1 6AN, +44 20 7946 0123, Mo-Fr 08:00-19:00). Every later screen that uses it says "the example clinic" in its context line. The same four facts come back as code in B1.
4. **Why that beats text**: the learner knows from the start why a stranger's clinic is on the screen and what they will do with their own business after it.
5. **Library type**: (a) `stages` (three beats, shown one by one; or `twoCols` if three beats feel heavy); (b) a case card: `decision`-free, the chapter A `opener` with the case line or a `caseFile` look without the question (board to choose).
6. **Source**: student file "Clearview Physio structured data (practice)" ("fictional business, for Module 5 Lessons 3 and 4"); trainer guide "Screenshot status" ("The practice clinic (Clearview Physio) is a fictional business; its code is practice data"); slides 8, 10, 12, 17, 19.

## A1. What the profile is, and why (slides 6, 7)
1. **Idea**: a free listing on Search and Maps; four reasons: visibility in local searches, a higher click rate above the organic results, reviews that build trust, insights (calls, directions, visits).
2. **Hard or misread**: "a profile" is abstract; that it sits above the organic results is the point, and a list hides it.
3. **What makes it obvious**: the real places-pack capture (slide 6, 28 Sep 2026) large, in a browser frame; four numbered pins on it open the four reasons on the part of the page that proves each (the pack's position, the stars, the call and directions buttons). Action: open four pins (reading with motion).
4. **Why that beats text**: each reason is pointed at on the real result.
5. **Library type**: kept from slides 6 and 7 (CRK-06) as `explorer` tiles on the capture (the four reasons as tiles; each tile zooms the capture to its part). LAY-41: a real capture, no "illustration" mark needed.
6. **Source**: slides 6, 7.

## A2. Four habits of a good profile (slides 8, 9)
1. **Idea**: correct name and address exactly as on the site, no keywords in the name; as much information as possible; high-quality photos and videos; reply to reviews, good and bad.
2. **Hard or misread**: stuffing keywords into the name looks clever and breaks Google's guidelines (suspension); "exactly as on the site" is missed.
3. **What makes it obvious**: the habits are learned by fixing, not by finding (INT-11: the learner cannot mark what is wrong before knowing the habits; Noy, 21 Dec 2026). The example clinic's profile in two views side by side: the editor on the left (faithful rebuild, "Example screen, made for this lesson"), the listing as searchers see it on the right. Four habits, one at a time, each on the field it is about: (1) the name "Clearview Physio Best London Physiotherapist": the habit opens ("the real name, no keywords: it can get the profile suspended"), the learner clicks Fix, the name becomes "Clearview Physio" and the listing's warning goes; (2) the empty hours and categories: Fix fills them, the listing shows "Open until 19:00"; (3) two dark photos: Fix brings real photos into the listing; (4) a review with no reply: Fix posts a reply under it. Each fix changes the listing in plain sight (CRK-22). Not scored: this is where the habits are taught. The audit itself is the learner's own, at the workbook stop (A3), with the habits now known.
4. **Why that beats text**: each habit is seen as a before / after on the listing a customer reads, one fix at a time; nothing is marked before it is taught. Marking stays for B1 only (one marking action per lesson, CRK-20).
5. **Library type**: `stages` (four habits, one by one), each stage with a before / after picture of the listing and a Fix button (kit check: a stage that changes its picture on a click; otherwise the lesson's own screen, sketched in stage 4). **NEW ITEM** (the four faults come from slides 8 and 9 and their notes).
6. **Source**: slides 8, 9 (notes: the stuffed name; good answer: category, hours, website, 5+ photos, services, a reply to every review).

## A3. Workbook stop 1: your profile (slide 9)
1. **Idea**: real business: create or claim it at google.com/business; fictional Module 2 business: never create one, audit a real local competitor; write three things to add or fix.
2. **Hard or misread**: a learner with a fictional business creates a profile for it (suspended).
3. **What makes it obvious**: the stop names the fork in two lines (real / fictional) and opens the class page at section 1.
4. **Why that beats text**: the work happens in the workbook, where the coach reads it.
5. **Library type**: `workbookStop` (class page, section 1).
6. **Source**: slide 9; class page field 1.

## A4. Reply as if the next customer is reading (slide 10)
1. **Idea**: a good review: thank by name, mention what they liked, two sentences. A bad review: thank and acknowledge, offer a way to talk offline, no arguing, no private details.
2. **Hard or misread**: the reply is written to the reviewer; the real reader is the next customer; defending yourself or quoting the visit feels right.
3. **What makes it obvious**: the review on Clearview's profile, public; the learner picks a reply; it posts under the review, and the next customer's eyes see it. Two rounds: the slide's bad review ("Waited 25 minutes, nobody apologised.") and a good one. Wrong replies are the slide's own "don'ts" (one argues, one names the visit). **NEW ITEM** (replies written from the slide's rules; the bad-review answer is the notes' own).
4. **Why that beats text**: the learner sees their choice as the public sees it.
5. **Library type**: `decision` `pair` (one review at a time, two answers), the review as the raised card.
6. **Source**: slide 10 and its notes.

## B1. Schema.org, written in JSON-LD (slide 12)
1. **Idea**: structured data is code that states, in a fixed format, what the page says in words. Schema.org is the vocabulary, JSON-LD the format; not "JSON Schema".
2. **Hard or misread**: code scares a marketing learner; the three names get mixed (students search "JSON Schema").
3. **What makes it obvious**: the clinic's page (its four facts in words, 0b) beside its empty JSON-LD block. The learner marks each fact on the page with a highlighter (name, address, telephone, opening hours); each lands in its line of the code. Then the parts are named on the finished block: `@context: schema.org` = the vocabulary; the `<script type="application/ld+json">` wrapper = the format. One line: "Searching? The words are JSON-LD and Schema.org, not JSON Schema."
4. **Why that beats text**: the learner builds the idea "the same facts, for machines" with their own hand.
5. **Library type**: `highlight` (CRK-17: pull fields from a source into an artifact). Needs a `dm` look (kit gap). The clinic page is an example screen (LAY-41 mark). Graded matching, two Checks.
6. **Source**: slide 12 and notes; student file (the code); L4 slide "It states in a fixed format what the page says in words".

## B2. One vocabulary, many types (slides 13, 14, 15)
1. **Idea**: Schema.org has a type per kind of thing (Product, Event, LocalBusiness, Organization, Person, FAQPage, Review, Article), each with its properties; an Event can show its dates and venues under the result.
2. **Hard or misread**: eight types read as a list to memorise; what the properties are for is not seen.
3. **What makes it obvious**: a reveal game, "Google's lens" (CRK-13: a lot of new text met for the first time; a table that opens is still reading). Four pages lie on a desk, as people see them: a product page, a concert listing, the example clinic's page, a page of questions and answers. The learner drags a magnifying lens over each; under the lens the page turns into what a machine reads: its type label (Product, Event, LocalBusiness, FAQPage) and its properties lit on the parts they describe (name, price, availability, rating; dates and venue). Each opened page gives its card, each with the deck's own real picture, a different kind every time: the schema.org/Product capture (slide 13), the product markup in a real page's code with its property table (slide 14), the concerts-in-London result with its dates and venues under it (slide 15), the clinic's code. The summary at the end is slide 13: the eight types, "One vocabulary, many types", with "the full list is on schema.org, one page per type". Then the practice on the next screen: four new short cases, one page at a time, pick its type (scored). **NEW ITEM** (the cases, from the slide's own types).
4. **Why that beats text**: the lens shows the idea of the chapter, a second reading of the same page that only machines see, and the learner reads one type at a time with its real picture.
5. **Library type**: `revealGame` with a new mechanic, the lens (bottles were M2 L2, memory pairs M4 L1; a new mechanic is one module, CATALOG). Then `decision` `cases`.
6. **Source**: slides 13, 14, 15 and notes.

## B3. Three ways to add it; check the defaults (slides 16, 17, 18)
1. **Idea**: by hand (hard), a generator (OK), your content system (best: WooCommerce, Yoast); a generator fills in defaults you must check; check what your plugins already write before you add more.
2. **Hard or misread**: a generator feels safe; its default country (United States) stays in.
3. **What makes it obvious**: the ranking as three steps (hard / OK / best). Then three finished LocalBusiness blocks for the clinic, as three generators might have left them; one has `addressCountry: US` left in (the slide's own watch-for). The learner picks the block that is wrong; the right one shows its fix ("GB"). Feedback adds the plugins line.
4. **Why that beats text**: the learner catches the default the way it is caught in real work: late, in finished code.
5. **Library type**: `stages` (three, shown one by one) for slide 16; `spotCard` (one field drives what happens next, caught late) for slide 17. `spotCard` needs a `dm` look (kit gap). **NEW ITEM** (the three blocks from the clinic's code and slide 17).
6. **Source**: slides 16, 17, 18; student file.

## B4. Two tests, two questions (slides 19, 20, 21, 22): FILM
1. **Idea**: validator.schema.org asks "does it follow the vocabulary?"; the Rich Results Test asks "which Google features can it get?". One wrong property name ("phone" for "telephone") and the line is ignored. The FAQPage passes the first and is missing from the second: Google stopped FAQ rich results in May 2026.
2. **Hard or misread**: two tools with one purpose in learners' minds; the FAQPage "passing" and then vanishing looks like a bug; four slides of captures, each with a step, is heavy reading (CRK-12).
3. **What makes it obvious**: a short film over the real tools (screen capture, MED-31 (1)): paste the clinic's code, run, two items, zero errors; open one; change telephone to phone, run, the error; Google's test on the same code, two items, the FAQPage gone; the 2026 line. Stops: "Which line did the validator reject, and why?" and "Why is the FAQPage missing from Google's test?" (both from the notes).
4. **Why that beats text**: the sequence is a process in real tools; the moment the FAQPage disappears is seen, not described.
5. **Library type**: `video` with stops. Narration from slides 19-22 notes (MED-01). Recipe: the DM film pipeline (profile, MED-27). About 2 minutes.
6. **Source**: slides 19-22, notes; student file ("Try this: change telephone to phone").

## B5. Google decides; it never guarantees (slides 22, 23)
1. **Idea**: rich result types are being retired; do not promise a client a rich result from FAQ markup; structured data helps understanding, visibility, relevance, but Google decides whether to show a rich result.
2. **Hard or misread**: learners promise results; "valid" is read as "will show".
3. **What makes it obvious**: slide 22 first, its content whole: the two columns "Retired" (FAQ rich results, May 2026; in 2025 Course Info, Claim Review, Estimated Salary, Learning Video, Special Announcement, Vehicle Listing, Book Actions) and "Still shown, among others" (Product with price and reviews, Event, Local business, Recipe, Article, Video, Breadcrumb; check Google's search gallery), the retired ones struck through as they come in. Then a client's line on stage: "Add FAQ markup so we get those drop-downs on Google." Three replies; the right one follows slide 22 (the markup is harmless, the drop-downs are gone since May 2026, check the search gallery). After the answer, slide 23's three words and the key line: "Google decides whether to show a rich result. It never guarantees one." **ADDITION** (the client's line is not on a slide; it voices the notes' "do not promise a client").
4. **Why that beats text**: the 2026 change is met where it matters, in a promise to a client.
5. **Library type**: `decision` `single` (character: a quote on stage), then the key line (CPY-16).
6. **Source**: slides 22, 23 and notes.

## B6. Workbook stop 2: the schema on your site (slide 24)
1. **Idea**: run your homepage in both tools, list the types, find one your site should have, generate it, check the defaults, validate.
2. **Hard or misread**: two plugins writing the same type; a default left in; FAQ markup to chase a dead rich result (the watch-for).
3. **What makes it obvious**: the stop shows the five steps as a numbered list (CPY-05) and opens the class page at section 2.
4. **Why that beats text**: own site, own tools.
5. **Library type**: `workbookStop` (section 2).
6. **Source**: slide 24; class page fields 2, 3.

## C1. Duplicate content, by design or by accident (slide 27)
1. **Idea**: one piece of content in several places: a product under several categories (own addresses), our article already on media sites, the same article on our Facebook page. All three are duplicates, in different ways; Google picks one version and the others compete for nothing.
2. **Hard or misread**: learners think duplicates are only copied text from others; the product under two categories looks harmless.
3. **What makes it obvious**: the slide's three cases asked first, as the notes ask: "Duplicate content?" Yes / No for each. The screen says it is a guess and not scored (INT-11: the first meeting is never scored). Then all three turn "Yes", each with its different fix named (canonical / link to the original / site first), which the next screens teach.
4. **Why that beats text**: the guess makes the "all three" land as a surprise.
5. **Library type**: `warmup` (neutral, three cases), the fixes shown after.
6. **Source**: slide 27 and notes.

## C2. Declare the original: the canonical tag (slides 28, 29)
1. **Idea**: a link element in the head names the preferred version; search engines index and rank that one; it is a strong hint, not an order; add it (Yoast, by hand, Tag Manager), check it (view source), compare (URL Inspection: the canonical Google chose).
2. **Hard or misread**: "the tag decides" (it is a hint); learners never check which one Google chose.
3. **What makes it obvious**: FILM 2, "Declare the original" (about 2 minutes; CRS-14: a full DM lesson carries two films or more; Block C is the second heaviest). Over real screens (MED-31 (1)): two addresses of one product in two tabs, Google keeping one and the other "competing for nothing"; the canonical line added in the head (the 2024 code picture, slide 28), an arrow from copy to original; Yoast's automatic canonical; view source and Ctrl+F "canonical" on a real WordPress page; URL Inspection's "Google-selected canonical" (a strong hint, not an order); then the article from elsewhere with "This article was originally published on" (slide 30); then your own article: publish on the site, request indexing (the 2024 picture, slide 31), site: search, share with a link. Stops: "Where do you check which version Google chose?" and "What comes first: the post on the network or the page on your site?" (both from the notes).
4. **Why that beats text**: slides 28 to 31 are a process across real tools (head code, view source, Search Console, Google); a film walks it once in order.
5. **Library type**: `video` with two stops. Narration from slides 28-31 notes (MED-01). Recipe: the DM film pipeline (MED-27). A screen of ours drawn where no real capture exists (URL Inspection) carries the example mark (LAY-41).
6. **Source**: slides 28, 29, 30, 31 and notes.

## C3. Content from elsewhere, and your site first (slides 30, 31)
1. **Idea**: an article that appeared elsewhere first: say so in words and link to the original. Your own content: publish on your site first, request indexing, verify with site:, then share on the network with a link.
2. **Hard or misread**: the order (site, then network) is reversed in practice; "request indexing" and "site:" are skipped.
3. **What makes it obvious**: the practice right after film 2 (CRK-15: it practises, it does not repeat). The four steps of slide 31 as four cards out of order; the learner puts them in order (Publish, Request, Verify, Share); the 2024 lesson's reason lands after ("Google gives authority to the first place it discovers the content"). Scored.
4. **Why that beats text**: putting the steps in order is the rule.
5. **Library type**: `sortDeck` is for categories, not order; the approved "put in order" type is not built. Choice: `decision` `fill` (the steps drop into a four-slot line) if the kit allows four slots; else a `quiz` of two questions. Board decides; no new type spent here.
6. **Source**: slides 30, 31 and notes.

## C4. Multilingual sites and hreflang (slides 32, 33, 34)
1. **Idea**: each language or country version should rank for its own audience; hreflang tells engines how versions relate; the code is language first, then country (en, es-ES, es-MX, x-default); tags come in pairs, each version names the others and itself; a missing return tag and Google ignores the pair.
2. **Hard or misread**: codes read as noise; "pairs" and the return tag are missed (tags on one version only).
3. **What makes it obvious**: two pages, English and Spanish, linked both ways; the learner removes the return tag and the link breaks ("Google ignores the pair"). The code table kept from slide 33, opened row by row.
4. **Why that beats text**: the broken pair is seen.
5. **Library type**: kept from slides 32-34 as `openTable` (rows: en, es-ES, es-MX, x-default) with a two-page picture beside it; the broken-pair moment as its mark. 
6. **Source**: slides 32, 33, 34 and notes.

## C5. Canonical or hreflang? (slide 35): GAME, proposal
1. **Idea**: one original among copies (canonical, one-way) or versions for different languages and countries (hreflang, both ways, in pairs).
2. **Hard or misread**: the UK and US English pages look like duplicates and get a canonical; the printer copy gets hreflang.
3. **What makes it obvious**: a light web game, "Link the pages": each round two (or three) real-looking browser tabs arrive on a desk screen; the learner draws the link: a one-way arrow to the original (canonical) or a two-way link (hreflang), and for hreflang picks the codes. The slide's four cases (/shoes/ and /sale/; UK and US; About in Spanish and English; printer-friendly copy), each with the notes' answer and reason; a fifth round from slide 27 (the product under two categories). The metaphor of slides 28 and 34 (an arrow to the original; always in pairs) is the move itself (CRK-07).
4. **Why that beats text**: the learner acts out the difference: one direction against both directions. It also gives the lesson its game (CRK-20).
5. **Library type**: **new** (the approved "match with lines" type, not built; the one new type of this lesson). Why not `sortDeck`: two piles lose the one-way / two-way picture, which is the idea; why not `decision` `cases`: a click on a label is a quiz, not a link. **ADDITION** as a game (rounds from the deck; the desk scene is new); stage 4 sketch.
6. **Source**: slide 35 (key in notes), slides 27-34.

## D1. SEO takes months; a PPC test takes days (slides 37, 38)
1. **Idea**: SEO takes months, costs time and money, sometimes fails, and is hard to A/B test; a PPC campaign is immediate, capped (100 dollars), priced per click, easy to A/B test, and Analytics shows quality. Low-quality visits from PPC: the page will not do well in SEO either.
2. **Hard or misread**: PPC and SEO seen as rivals; the "test first" logic is missed.
3. **What makes it obvious**: two timelines on one calendar: SEO's line crawls across months; the PPC test's data arrives in a day or two, on the same phrase. Then the slide's tip as the key line.
4. **Why that beats text**: time is shown as length.
5. **Library type**: kept from slides 37-38 as `twoCols` (the problem / the idea) with a calendar picture; key line.
6. **Source**: slides 37, 38.

## D2. What does a 100-dollar test buy? (slide 39)
1. **Idea**: 100 dollars at 10 dollars a click is 10 clicks; at 3% conversion that is 0.3 conversions; about 10 conversions need about 333 clicks, about 3,300 dollars; so the test shows clicks and behaviour on the page, not whether the keyword sells.
2. **Hard or misread**: learners expect the 100 dollars to prove sales.
3. **What makes it obvious**: the deck's numbers on a card; four short questions in a row (the slide's four), each answer drawn: 10 people icons; a third of one person lit; the row of people growing to 333 with the cost counter at 3,300 dollars; then the answer to "what can it prove?". Reminder line: "You met the funnel in Module 2."
4. **Why that beats text**: 0.3 of a person and a 333-person row are a picture of "proves very little".
5. **Library type**: `quiz` (four questions) with a `people` figure that grows (decision `figure` kind `people` exists; a quiz with a growing figure is a kit gap to check). Scored.
6. **Source**: slide 39 and notes.

## D3. Long tail or focused (slides 40, 41, 42)
1. **Idea**: long tail: longer, specific phrases, low volume, less competition, clear intent, higher conversion, many pages of content. Focused: general phrases, high volume, broad, higher competition, vague intent, harder conversion. The business often decides: one product, a few focused phrases; many services, a longer list; test with PPC before investing in focused keywords.
2. **Hard or misread**: volume wins in learners' minds.
3. **What makes it obvious**: the deck's two phrases typed into a search box ("physio for lower back pain from sitting all day" against "physiotherapy london"); a slider between them moves four meters at once (volume, competition, intent, conversion), with the slide's for and against. Then the slide 42 rules as two quick cases: one product, many services. **ADDITION** for the slider picture; the cases are **NEW ITEM** from slide 42's own rules.
4. **Why that beats text**: the trade-off is one move, all four meters change together.
5. **Library type**: `twoCols` kept from slides 40-41 if the slider is not approved (slider is an approved new type, not built; this lesson's one new type goes to the game); then `decision` `pair` for slide 42.
6. **Source**: slides 40, 41, 42.

## D4. Your strategy, and your test phrase (slide 43)
1. **Idea**: long tail or focused for your business; the one phrase you would test with 100 dollars (the focused one you are least sure of). Module 6 asks for this phrase.
2. **Hard or misread**: no right answer; the phrase is forgotten before Module 6.
3. **What makes it obvious**: a poll (long tail / focused), the notes' good answer after, and one line: "Write your test phrase at the top of your keyword list: Module 6 starts from it."
4. **Why that beats text**: a personal choice, made and kept where Module 6 looks for it.
5. **Library type**: `poll` (CRK-10).
6. **Source**: slide 43; L4 slide "Next session" ("Bring ... Lesson 3's test phrase").

## E1. Two assistants, two lists; the planner decides (slides 45 to 48)
1. **Idea**: AI saves hours of keyword brainstorming; two assistants give two different lists for one question; neither is the market; ideas come from the assistant, evidence (real ranges, competition, bids) from the Keyword Planner. "AI sometimes lies."
2. **Hard or misread**: a confident list with numbers looks like research. Taught in M4 L1 (E2): one reminder line there; the new angle here is two assistants disagreeing on one question.
3. **What makes it obvious**: the Garmin question, the real Gemini answer (capture, 28 Sep 2026) beside ChatGPT's four groups; the learner sorts six statements into "Ideas: the assistant" and "Evidence: the Keyword Planner" (phrases grouped by intent; fast; a monthly volume of 12,000 from a chat; real ranges of monthly searches; competition and bid ranges; the list you keep). The key line after the second Check: "AI sometimes lies. Volumes come from the planner."
4. **Why that beats text**: the learner puts each claim where it belongs.
5. **Library type**: `sortDeck` (two piles, two Checks). Statements are slide 48's own lines; "a monthly volume of 12,000 from a chat" is a **NEW ITEM** from the notes ("an assistant can invent a search volume with full confidence").
6. **Source**: slides 45-48 and notes.

## E2. Content with AI: fluent at once (slides 49, 50)
1. **Idea**: an AI article is fluent at once; quality not sure; all true not sure either; others could get the same, definitely; a good solution perhaps, as a draft. Draft with AI, add what only you know, check every fact. Pages made at scale to rank are scaled content abuse. AI is already inside the tools (Yoast): suggestions, then your check.
2. **Hard or misread**: fluent reads as true.
3. **What makes it obvious**: the 2024 AI article (picture) on one side; the slide's five questions on the other; the learner answers each (High / Not sure / Definitely / Perhaps) before the deck's answer opens. The key line lands under the table. Yoast's keyphrase box (capture) as the last row: "the tools already do this".
4. **Why that beats text**: the learner judges the article before reading the verdict.
5. **Library type**: kept from slide 49 as `openTable` (rows), each row a predict-then-open (`questionTiles` chips if openTable cannot hold a pick). Not scored.
6. **Source**: slides 49, 50 and notes.

## E3. Workbook stop 3: the AI experiment (slide 51)
1. **Idea**: ask an assistant for an article for your site and for your market's keywords; judge both; compare with your Lesson 2 list; two lines each. No client data in a personal account.
2. **Hard or misread**: publishing the article as it came; pasting client names.
3. **What makes it obvious**: the stop lists the five steps and the privacy line, and opens section 3.
4. **Why that beats text**: own assistant, own list.
5. **Library type**: `workbookStop` (section 3).
6. **Source**: slide 51; class page field 4.

## F1. The paid tools (slide 53)
1. **Idea**: Semrush, Ahrefs, Moz Pro, Rank Tracker automate research, rank tracking and audits; none replaces Search Console, which is free and Google's own data.
2. **Hard or misread**: paid tools look like the real source of truth.
3. **What makes it obvious**: four tool tiles open their "known for" line; the fifth tile, Search Console, is the key line.
4. **Why that beats text**: short; the key line is the point.
5. **Library type**: kept from slide 53 as `openTable` (rows) or tiles; key line.
6. **Source**: slide 53.

## F2. Every finding: a number, a page and a fix (slide 54)
1. **Idea**: a site analysis (title and description, Analytics, Search Console, the checklist) ends with three findings, each with its evidence and its fix; "improve the content" is not a finding.
2. **Hard or misread**: vague findings.
3. **What makes it obvious**: the deck's three model findings as three evidence rows ("Title cut off at 72 characters"; "Target phrase at position 18 with 300 impressions"; "No LocalBusiness markup"); the learner picks the fix for each from a list (shorten to 60; two internal links from the blog; add it to match the business profile; plus "improve the content" as the vague trap).
4. **Why that beats text**: the learner builds a finding's shape before writing their own.
5. **Library type**: `decision` `fields` (rows, a select each, Check after all). Scored.
6. **Source**: slide 54 notes (good answer, watch for).

## F3. Workbook stop 4: your site's three findings (slide 54; no partner)
1. **Idea**: the class analyses a partner's site; alone, the learner analyses their own, from the Lesson 2 monthly report and the checklist, and the class page's coach plays the partner.
2. **Hard or misread**: no partner in self-study.
3. **What makes it obvious**: the stop says it in one line and opens section 4.
4. **Why that beats text**: the same task, with the coach as the second pair of eyes (as decided in M4 L1).
5. **Library type**: `workbookStop` (section 4).
6. **Source**: slide 54; class page field 5.

## F4. Summary, and the advanced rows done (slides 55, 56, 57)
1. **Idea**: the five summary lines; SEO is ongoing; the home practice (fix the three findings, add and validate the markup, finish the profile or the audit); next, Lesson 4 Inside the Answer (it opens the learner's validated markup).
2. **Hard or misread**: the summary reads as a list.
3. **What makes it obvious**: the opening gate comes back (CRK-21, light form): the checklist's advanced rows (Structured data, Local, Duplicates) as a self-check the learner ticks (Yes / Not yet); a "Not yet" names the home practice step that finishes it. Then the summary's key line, the home stop and the bridge to Lesson 4.
4. **Why that beats text**: the lesson closes on the learner's own checklist, the same object it opened with.
5. **Library type**: `decision` `selfcheck` (neutral), `closing` (key line), `homeStop` (home page), `end`. A full `caseCard` running through every chapter is not proposed: the workbook stops already carry the learner's own site, and `caseCard` has no `dm` look yet.
6. **Source**: slides 55-57; checklist rows 31-38; home page.

---

## Films, podcast, games (CRK-12, CRK-16, CRK-20, CRS-14)
- **Film 1, B4** "Two tests, two questions" (~2 min, real tools, two stops): Block B.
- **Film 2, C2** "Declare the original" (~2 min, real screens, two stops): Block C.
- **Game C5** "Link the pages" (light web game, the lesson's one new type). Proposal.
- **Reveal game B2** "Google's lens" (kit `revealGame`, a new mechanic, not a new type).
- **Podcast**: none (no slide of discussion points calls for one).

## Actions in lesson order (no action twice, CRK-20)
Open pins on a capture (A1) · fix a field and watch the listing change (A2) · pick a reply and see it posted (A4) · mark with a highlighter (B1, the lesson's only marking) · drag a lens (B2) · pick a type per page (B2 practice) · catch the wrong block (B3) · film stops (B4) · answer a client (B5) · guess yes / no (C1) · film stops (C2) · put steps in order (C3) · open the code rows and break a pair (C4) · draw a one-way or two-way link (C5) · answer with a growing figure (D2) · move between two phrases, then two cases (D3) · poll (D4) · sort into two piles (E1, the lesson's only sort) · predict, then open (E2) · pick a fix per row (F2) · tick a self-check (opening and F4, the same object on purpose).

## Learn before practice (INT-11)
Every scored item is taught on the same or an earlier screen: A2 teaches the four habits by fixing them (not scored), the learner's own audit comes at the workbook stop A3; A4 after A2's fourth habit (reply to reviews); B2 cases after the lens game; B3 after the three ways; B5 after film 1; C3 after film 2; C5 after film 2 and C4; D2 from the slide's own numbers; D3 cases after the two columns; E1 after the two lists; F2 from the deck's own model findings. C1 is a guess, not scored.

## Self-test (CRK-05)
- Text covered: B1 (the facts move into code), C5 (one arrow against two), D2 (the people row), A4 (the reply posted under the review) carry the idea without words. A1, B2, C4, F1 are kept slides with motion (reading screens, never two in a row: each is followed by an action).
