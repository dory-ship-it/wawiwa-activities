# FACTS: DM M5 L3, Advanced Optimisation

Stage 1 notes (21 Dec 2026). Working doc, English. Drive files are named, not linked (MAT-12); links are in `Self-Study Standard\MATERIALS.md`.

## The lesson
- Course: Digital Marketing Specialist (V2026), Module 5 "Search: SEO and AI Answer Engines", Lesson 3 of 4.
- Name (deck slide 1): **Advanced Optimisation**. Subtitle: "Advanced optimisation and ongoing SEO". Cover quote: "Get to the advanced stage only after all the basic, technical SEO is done." The hub title already matches the deck (MAT-16): no change.
- Rebuilt in Sept 2026 from the 2024 lesson "SEO Part 2: Advanced Optimization and Ongoing SEO" (2024 Module 9 Lesson 1, 43 slides). Its order, practices and minutes are kept. Domain lead for Module 5: Uri Nissani (files call him "the domain lead"; notes say "the 2024 lesson").
- Level: students have a tagged site, a keyword plan and a first monthly report. "This lesson is for when the basics are done."
- Class: 225 teaching minutes + 15 min break = 240. 59 slides. Student activity 72 min.
- Mapping: whole lesson is self-study (mapping "My choice").
- Case: **Clearview Physio**, fictional physiotherapy clinic, 14 Harbour Street, London E1 6AN ("Aldgate" in L4), +44 20 7946 0123, Mo-Fr 08:00-19:00, clearview-physio.example. Practice data only. Other examples kept from the 2024 lesson: Garmin watches (AI keywords), concerts in London (Event), WooCommerce / Yoast, mysite.com/product, /shoes/runner-x vs /sale/runner-x.

## Goals (slide 4 = trainer guide "Expected outcomes")
1. Complete and check a Google Business Profile.
2. Explain Schema.org structured data in JSON-LD, and test it in two validators.
3. Handle duplicate content with a canonical tag, and multilingual pages with hreflang.
4. Use a small PPC budget to test a keyword before a long SEO effort.
5. Choose between a long-tail and a focused keyword strategy.
6. Use AI for keyword research and drafts, and check what it says.

## Key terms
Google Business Profile (was Google My Business) · claim / verify · places pack · keyword stuffing in the name · review replies · structured data · Schema.org (the vocabulary) · JSON-LD (the format) · not "JSON Schema" · types: Product, Event, LocalBusiness, Organization, Person, FAQPage, Review, Article · properties (@type, name, offers, aggregateRating; telephone not phone) · three ways to add it (by hand / generator / content system: WooCommerce, Yoast) · generator defaults · validator.schema.org ("does it follow the vocabulary?") · Rich Results Test ("which Google features can it get?") · rich result, retired types (FAQ May 2026) · search gallery · duplicate content · canonical tag (rel=canonical, a strong hint, not an order) · Google-selected canonical (URL Inspection) · republished content ("originally published on") · site first, then the network (request indexing, site: search) · multilingual sites · hreflang (language, then country: en, es-ES, es-MX, x-default; always in pairs, return tag) · WPML, Polylang · PPC test (100 dollars, 10 dollars a click, 3% conversion) · long tail vs focused · AI keyword ideas vs Keyword Planner evidence ("AI sometimes lies") · scaled content abuse · AI inside the tools (Yoast keyphrase box) · paid tools: Semrush, Ahrefs, Moz Pro, Rank Tracker · Search Console (free, Google's own data) · the SEO checklist · three findings: evidence + fix.

## Slide by slide (minutes from the trainer guide)
**Opening** (0)
1. Cover. Quote. Students bring their monthly report (L2 home practice) and their site open.

**Block A · Google Business Profile** (slides 2-10, 35 min; practice 15, replies 3)
2. Divider.
3. Where today sits (2): three columns. You already have (L1 connected tagged site; L2 keyword plan for every page; L2 first monthly report) / Today adds (5 items) / It feeds (L4 cited in AI answers; Module 6 the PPC test in Google Ads). Heading "What you bring, what today adds, what it feeds": the same heading Noy called confusing in M4 L1 (CPY-30); the screen gets a one-idea heading.
4. Lesson outcomes (1): six numbered lines.
5. Today (2): agenda of eight numbered topics, "in the order clients ask about them".
6. What it is (4): real capture of the places pack on a local search (28 Sep 2026) + four lines: free tool for Search and Maps; claim/create, then verify; address, phone, hours, website, photos, reviews; was Google My Business.
7. Why (4): four numbered reasons: visibility in local searches; higher click rate, above organic; reviews build trust; insights (calls, directions, visits).
8. How (4): four habits: correct name and address exactly as on the site, no keywords in the name; as much information as possible; high-quality photos and videos; respond to reviews promptly, good and bad. Watch for: "Clearview Physio Best London Physiotherapist" breaks Google's guidelines, can get suspended.
9. Class task (15, solo): create/claim (real business) or audit a real local competitor (fictional business, never create a profile for it); check name, primary category, address, hours, website; photos, services, review replies; write three things to add or fix. Good answer: primary category right, hours, website with tracked link, 5+ real photos, services, a reply to every review; audit ends with three things missing. Capture: google.com/business.
10. Reviews (3): two columns. Good review: thank by name, mention what they liked, two sentences. Bad review: thank and acknowledge, offer a way to talk offline, no arguing, no private details. Ask: "Waited 25 minutes, nobody apologised." Good answer: "Thank you for telling us, and sorry for the wait. Please call us on the clinic number so we can put this right."

**Block B · Structured data: Schema.org** (slides 11-24, 60 min; practice 15)
11. Divider.
12. What is it (5): capture of a JSON-LD block for the clinic + three cards: Schema.org = the vocabulary; JSON-LD = the format, a script block in the page; not "JSON Schema". Shared project of Google, Bing, Yahoo, later Yandex.
13. Types (4): capture schema.org/Product + eight numbered types.
14. Example, a product (4): property table (@type Product; name, image, description; brand; offers: price, availability; review, aggregateRating) + 2024 code picture.
15. Example, an event (4): 2024 picture of events under a result (concerts in London) + Event properties.
16. Three ways (3): by hand (slow, error-prone, full control) / a generator / your content system (best). Ranked hard / OK / best.
17. A generator (4): capture webcode.tools, LocalBusiness for the clinic; default country United States left in. "Check every default it filled in."
18. Your CMS (4): WooCommerce product data (2024 picture) + Yoast Schema tab (capture). "Check what your plugins already write before you add more"; two plugins = duplicate markup.
19. validator.schema.org (5): two captures: two items (Physiotherapy, FAQPage), 0 errors 0 warnings; one item opened. Paste URL or code.
20. An error (3): capture: "phone" not a Schema.org property, should be "telephone"; search engines ignore that line. Ask: where to look the name up? Good answer: the type's page at schema.org (schema.org/LocalBusiness).
21. Rich Results Test (4): capture: two valid items (Local business, Organization); the FAQPage is not listed. Two tests, two questions. L4 returns to it.
22. 2026, what changed (3): Retired: FAQ rich results May 2026; in 2025 Course Info, Claim Review, Estimated Salary, Learning Video, Special Announcement, Vehicle Listing, Book Actions. Still shown: Product, Event, Local business, Recipe, Article, Video, Breadcrumb. Check Google's search gallery. Don't promise a client an FAQ rich result.
23. Summary (2): three words: Understanding / Visibility / Relevance. "Google decides whether to show a rich result. It never guarantees one."
24. Class task (15, solo): homepage in validator.schema.org; list types; same URL in Rich Results Test; find one type the site should have and does not; generate it, check defaults, validate. Capture: wawiwa-tech.com in the validator. Good answer: WordPress + Yoast sites already have Organization (or Person), WebSite, WebPage, BreadcrumbList; the missing one is usually LocalBusiness with address, phone, hours matching the profile exactly. Watch for: two plugins writing the same type; generator default country; FAQ markup chasing a dead rich result.

**Break** (slide 25, 15 min)

**Block C · Duplicate content and multilingual sites** (slides 26-35, 40 min; room exercise 5)
26. Divider.
27. Duplicate content (5): three numbered cases (product under several categories with own addresses; our article already published by media sites; same article on our Facebook page). Asked as questions first. Good answer: all three, in different ways: canonical / link to original / publish on site first. Google picks one version, the others compete for nothing.
28. Canonical (4): 2024 code picture + three lines; "a strong hint, not an order".
29. Add and check (4): code line `<link rel="canonical" href="https://www.mysite.com/product/">` + three columns: Add it (Yoast automatic self-canonical, Advanced for another address; by hand or Tag Manager) / Check it (view source, search "canonical") / Compare (URL Inspection: the canonical Google chose; different? find out why).
30. Republishing (3): quote "This article was originally published on sitename." + link to the original.
31. Social (5): four steps Publish (site first) / Request (indexing, Search Console) / Verify (site:yoursite.com/the-page) / Share (on the network, with a link). Two 2024 assumptions: first place discovered gets authority; a site that gets a link and traffic.
32. Multilingual (4): three columns: several languages / one language several countries (About page for England and US) / the goal (each version ranks for its own audience, no competition).
33. hreflang (5): 2024 pictures + code table: en (English, any country), es-ES (Spain), es-MX (Mexico), x-default (everyone else). Language first, then country.
34. Implementation (5): head link elements; always in pairs; missing return tag = Google ignores the pair; WPML, Polylang. Watch for: tags on one version only; every version lists every other and itself.
35. Room exercise (5): canonical or hreflang? Key: 1 /shoes/ and /sale/ = canonical; 2 UK and US English pages = hreflang en-GB and en-US, each naming the other; 3 About in Spanish and English = hreflang es and en; 4 printer-friendly copy = canonical to the normal article.

**Block D · PPC for keyword testing, and strategy** (slides 36-43, 30 min; pairs 6, discussion 3)
36. Divider.
37. The problem (4): four numbered challenges (months; investment; sometimes no ranking or no conversions; hard to A/B test organic) + "So: why not test the keywords with a PPC campaign first?"
38. The idea (5): 2024 picture SEO plus PPC + five lines: immediate (a day or two); capped budget, 100 dollars; 10 dollars a click, chosen geography; easy A/B tests, Analytics shows quality; low-quality PPC visits = the page will not do well in SEO either. Module 6 builds the campaign.
39. Pairs exercise (6): budget 100, CPC 10, conversion 3%. Key: 10 clicks; 0.3 conversions expected (shows click and on-page behaviour, not sales); ~333 clicks for ~10 conversions = ~3,300 dollars; so it fits cheaper keywords or measures engagement. 10 dollars is high for many markets, low for legal or insurance.
40. Long tail (4): example "physio for lower back pain from sitting all day"; for: less competition, clear intent, higher conversion; against: low volume per phrase, many in-depth pages.
41. Focused (4): example "physiotherapy london"; for: higher volume, coverage across pages; against: higher competition, vague intent, harder to convert.
42. Choose (4): five numbered rules: one product = a few focused phrases; many services = longer list; more keywords, more content; fewer keywords, usually more competition; test with PPC before investing in focused. Notes add the four 2024 questions: audience behaviour, niche or general, how much content, competition.
43. Discussion (3): long tail or focused for your business? Which one phrase would you test with 100 dollars? Good answer: service businesses with many needs usually long tail; single product or strong local brand can go focused; test the focused phrase you are least sure of.

**Block E · Using AI for SEO** (slides 44-51, 35 min; experiment 10)
44. Divider.
45. Statement (2): "AI will change SEO. We can use it for our needs, and check it."
46. Keywords with Gemini (6): capture, Gemini 28 Sep 2026, prompt "What are the best keywords to focus on when selling Garmin watches online in the UK?"; returns phrases grouped by intent; saves hours; does not know the real volumes.
47. Another assistant (3): ChatGPT's four groups: product, model, feature, comparison (with an example each). "Two assistants, two lists. Neither is the market."
48. Check it (5): IDEAS from the assistant (phrases by intent, fast, volumes are guesses) vs EVIDENCE from the Keyword Planner (real ranges, competition and bids, the list you keep). "AI sometimes lies." The lesson's bottom line.
49. Content with AI (6): 2024 picture of an AI article + table: language level high / quality not sure / all true not sure either / could others get the same definitely / a good solution perhaps, as a draft. "Draft with AI. Add what only you know. Check every fact." Scaled content abuse (2026 policy).
50. Inside the tools (3): capture Yoast keyphrase box ("search, AI, and beyond", related keyphrases); Semrush, Ahrefs AI features; "suggestions, then your check".
51. Class task (10, solo): ask for an article (comparison or advantages); is it good, true, publishable; ask for your market's keywords; compare with your L2 list; two lines each. Good answer: fluent but generic, at least one wrong or uncheckable claim; keywords overlap half, a few worth checking in the planner; nobody publishes it as it came. Watch for: client data in a personal account.

**Block F · Tools, site analysis, and summary** (slides 52-59, 25 min; pairs 15)
52. Divider.
53. Paid tools (4): table Semrush (Keyword Magic Tool, competitors, audits) / Ahrefs (links, Content Explorer) / Moz Pro (rank tracking, audits) / Rank Tracker (SEO PowerSuite, desktop). "None replaces Search Console: it is free, and it is Google's own data."
54. Class task (15, pairs): analyse your partner's site: title and description; Analytics traffic from Google; Search Console positions and target pages; the SEO checklist; three findings, each with evidence and fix. Start from the L2 monthly report. Good answer examples: "Title cut off at 72 characters: shorten to 60." "Target phrase at position 18 with 300 impressions: two internal links from the blog." "No LocalBusiness markup: add it to match the business profile." Watch for: vague findings; each needs a number, a page and a fix.
55. Summary (3): five numbered lines (advanced only after the checklist basics; stay in touch with market demand; structured data, canonicals and hreflang help engines read the site; test expensive keywords with PPC, check what AI tells you; SEO is ongoing).
56. Home practice (1): fix the three findings from your partner; add the missing structured data and validate in both tools; finish the profile or the competitor audit.
57. Next session (1): M5 L4 Inside the Answer: four lines.
58. Questions (1). 59. Thank you.

## What students receive, fill in, hand in
- **Class practice** ("5. Hands-on Practice", local page `dm-m5l3-class`, Practice Studio coached canvas, 55 min): "Class practice: profile, schema, and a site analysis". Four sections, five fields: 1 Business profile (real: create or claim; fictional: audit a competitor): three things to add or fix, and why. 2 The schema on your site (both tools): the types each tool lists; the type your site should have and what you checked after generating it. 3 The AI experiment: two lines on the article, two on the keywords. 4 Your partner's site: three findings, each with evidence and a fix. Not the hand-in; nothing leaves the device.
- **Home practice** ("6. Home Practice", local page `dm-m5l3-home`, 60 min): "Fix, mark up, validate". 1 The three fixes, each with its date. 2 The markup: what each tool says now; name, address and phone identical in the markup, the site and the profile? **Hand-in**: upload to the course: the three fixes, screenshots of the markup in both tools, and the profile or the audit.
- Student files (Module files / Student files): **Clearview Physio structured data (practice)**: two JSON-LD blocks (Physiotherapy with name, url, telephone, priceRange ££, PostalAddress 14 Harbour Street, London, E1 6AN, GB, openingHours Mo-Fr 08:00-19:00; FAQPage with two questions: first assessment 45 minutes with a written plan; no GP referral needed), and "Try this: change telephone to phone and run the validator again." **M5 SEO checklist** (sheet, 42 rows, Uri Nissani's 2024 checklist updated Sept 2026): Analytics, Search Console, Plugins, Forms and leads, Tags and content, Speed and mobile, Structured data (Organization or LocalBusiness valid; details match), Local (GBP claimed, verified, complete, replies), Errors and redirects (404s, duplicates: canonical), AI answers (L4). Status Done / Not needed / Next month. Also in the folder: M5 L2 keyword research sheet, M5 L2 site tree, llms.txt example, L4 prompts, Read me. "For Rise (student downloads)": M5 L3 practice files.zip (not opened).
- Rubric ids on the class page: d6_judgment, d4_evidence_verification, d3_ai_direction.

## Neighbours
- **Before: M5 L2 "Keywords and the Console"** (deck read, slides only): five-step keyword research, five sources, competitor keywords (site:, menus, Semrush/Similarweb/SpyFu), Keyword Planner (ranges), Trends and autocomplete, prioritise (relevance first), AI drafts titles and descriptions (checked word for word); Search Console's four numbers, the queries table, the routine (report, analyse, decide, act), branded filter, AI answers inside the numbers, sitemap and pages, links; the monthly routine and pricing; the seven-page monthly report (traffic, exposure, keyword analysis, tasks, technical, competition with "if so: a PPC campaign", summary); **Google Business Profile introduced (7 min), "A full practice in Lesson 3"**; redirects, cannibalisation, site move, 404s, accessibility, lifecycle; site tree and the SEO cycle with the checklist. Home practice: finish the cycle, **write the first monthly report, bring it to Lesson 3**. Its "Next session" slide lists for L3: business profile, structured data, duplicates and multilingual, AI for SEO.
- **After: M5 L4 "Inside the Answer"** (deck read, slides only): three AI surfaces, AEO/GEO/entity SEO, how an answer is built, Google's guidance (do / ignore), writing to be quoted, the entity (name, address, phone identical everywhere; Organization or LocalBusiness markup; business profile), **Block C recaps L3's Schema.org in JSON-LD and the FAQPage change, then tests students' own markup ("Open your Lesson 3 markup")**, llms.txt, server logs, the Generative AI report, asking the engines. Its next session: M6 L1 Google Ads, "Bring your keyword list and Lesson 3's test phrase" ("Lesson 3's 100-dollar test is where the two meet").
- So this lesson must leave the learner with: validated markup on their site (for L4 Block C), a complete profile or audit (the entity, L4), and **one test phrase** for a 100-dollar PPC test (M6 L1).
- **Referenced, known, not re-taught**: M5 L1: the places pack on a local search, white hat and black hat (Block F). M5 L2: keyword plan, monthly report, Keyword Planner, GBP intro. Module 2: the learner's own business (may be fictional; then never create a profile for it). Module 4 L3: checking AI content (M4 L1 self-study taught illusion of certainty and the five questions; CRK-19 for Block E).
- Self-study lessons around it: M4 L1 (ongoing) before; M6 L2 "Keywords and Structure" (planned) after.

## Proposal: what the self-study covers
- The whole lesson (mapping: self-study). Six chapters follow blocks A to F, in the deck's order.
- The learner brings: their site and its Search Console, the L2 keyword list and monthly report, their Module 2 business. A "bring" screen early.
- Every class exercise becomes the learner's own action with the deck's own key: review reply (good/bad habits, slide 10 answer), canonical or hreflang (4 cases, slide 35 key), the three duplicate cases (slide 27 key), the 100-dollar test (slide 39 key), long tail or focused (slides 40-42), ideas vs evidence (slide 48). Generic UI copy marked pilotCopy; any new scored item is written from the deck's own definitions and marked on the board (MAT-09).
- Real captures carry the lesson (places pack, validator, the phone error, Rich Results Test, Gemini, Yoast): CRK-06 and LAY-41 say show them as real screens. The validator sequence (paste the clinic code, run, zero errors; change telephone to phone, the error; Google's test, the FAQPage gone) is the strongest film candidate (screen-capture style, which Noy liked in M4 L1 D1).
- Heavy reading (CRK-12): Block B (14 slides, 60 min) is the heaviest: one film there. Block C (canonical and hreflang code) is the next: a game candidate (CRK-20 asks for at least one game or podcast): "canonical or hreflang", or the publish-order steps.
- Workbook stops (CRS-12, BRD-22): the class page has four sections that follow the four class tasks (slides 9, 24, 51, 54). Stops where the trainer stops the room: after Block A (profile), after Block B (schema), in Block E (AI experiment), in Block F (site analysis). The end opens the home practice page. Board to decide whether four stops or fewer (M4 L1 used one).
- Pair work alone (slide 54, field 5, home field 1): no partner in self-study. Decision: the learner analyses their own site with the checklist and the L2 report, and the class page's coach plays the partner (as decided for M4 L1). Shown on the board.
- Continuity (BRD-06, BRD-08): the course's "Where you are" screen, then the lesson's own bridge: L2's report and keyword list in, validated markup and a test phrase out (to L4 and M6).

## Questions and decisions
### Decided without the head of field (MAT-08)
- Lesson name: the deck's; hub title already matches.
- Clearview Physio's city: this deck and L4 say London (14 Harbour Street, E1 6AN; L4 says Aldgate). The M4 L1 deck ran its ads "in Leeds". This lesson follows its own deck: London. Minor (a fictional case), listed for the head of field.
- Pair tasks: the learner's own site, the coach as partner (above).
- Slide 19 vs 21 item names: the validator lists "Physiotherapy" and "FAQPage"; the Rich Results Test lists "Local business" and "Organization" (Google files a Physiotherapy business under both features). Shown as the captures show it; no scored item depends on the item names.
- Slide 22's list of retired rich result types is taken from the deck as is. The scored point is only the one both L3 and L4 decks state: FAQ rich results stopped in May 2026; the markup stays valid.
- Slide 33 note has a typo ("picture shows the codes"): not on screen, ignored.
- The class task on slide 24 uses wawiwa-tech.com as its real-site example; the self-study uses the clinic code and the learner's own site.
### No critical gaps found
Every class exercise has its answer in the notes and the trainer guide; they agree. The practice pages follow the same tasks.

## Sources
- Read: M5 L3 deck (Google Slides, 59 slides, with speaker notes); M5 L3 trainer guide (Doc); M5 L3 change report (Doc); class and home practice (local pages `dm-m5l3-class`, `dm-m5l3-home`, which the guide says are the same practice as the PDFs); Student files: Clearview Physio structured data, M5 SEO checklist; M5 L2 deck and M5 L4 deck (slide text); M4 L1 self-study FACTS (family, pattern).
- Not opened: the hands-on and home practice PDFs (print copies of the pages), the slide sync check PDF, the PowerPoint decks, "M5 L3 practice files.zip", "0. WHAT CHANGED IN MODULE 5", the M5 audit, the M5 L1 deck (only its two references above are used).
