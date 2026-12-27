# M4 L5 "Behind the Dashboard": what the material around the English deck adds
Read 2026-12-24 from Drive (view only). "EN S19" = English deck slide 19; "S19" = Hebrew source slide 19. Hebrew translated by me. **[inferred]** = my conclusion.

## 1. The two things that matter most
**A. The request tracker exists as a real table.** Read from the screenshots in EN S19 and L2 S21 (same 10 records):

| Field | Type as stored | Allowed values | Default |
|---|---|---|---|
| subject | string | | |
| category | string, list | IT, Facilities, HR, Finance, Procurement | none |
| due_date | string, format "date" | | none |
| priority | string, list | Low, Medium, High | Medium |
| status | string, list | Open, In progress, Done | Open |
| **is_late** | boolean | | false |

| Subject | Category | Due 2026 | Priority | Status |
|---|---|---|---|---|
| Renew software licence - design tool | Procurement | 10-18 | High | Open |
| New laptop for onboarding hire | IT | 10-21 | High | In progress |
| Reset meeting-room booking screen | IT | 10-22 | Low | Open |
| Fix shared drive permissions | IT | 10-23 | High | Open |
| Monthly expense report | Finance | 10-24 | Medium | In progress |
| Replace projector bulb in Room 2 | Facilities | 10-26 | Medium | Open |
| Prepare onboarding checklist | HR | 10-27 | Medium | In progress |
| Order kitchen supplies | Facilities | 10-29 | Low | Done |
| Vendor quote for office chairs | Procurement | 10-31 | Medium | Open |
| Update holiday calendar | HR | 11-02 | Low | Open |

Usable facts in it:
- **is_late is a sixth field that nobody's brief asked for.** L2 lists five fields. A true case of "one the tool added unasked" (EN S28). Whether the tool or the deck author added it is unknown.
- The rule behind it is EN S20: "Mark late requests", a backend function `markLateRequests`, scheduled daily at 8:00.
- **The flag is stored, not calculated.** "Fix shared drive permissions" (due 23 Oct) is false in L2 S21 and true in EN S19 / L6 S15; L6's run is dated 24 Oct 8:01. So between a due date passing and the next 08:00 run, field and date can disagree: a natural "two truths" case. **[inferred]**
- due_date is technically a string with a date format. Do not show this code next to "a date stored as text is wrong" without care: it looks like the fault but is a real date field.
- There is one entity only, no requester, no customer, no link. **The tracker cannot illustrate relationships or orphans as it stands.** No required fields are marked in the visible schema.

**B. Testing: promised but homeless.** The source spends 14 slides (S24-37) on testing. EN S1 and S27 say this moved to a participant card, and **no such card exists in Drive**. Yet L7 S43 says L5 contributes "**A data map, test scenarios and evidence**", and its notes say "testing sits in Lesson 5". L7 S34 then runs five tests. The planner must decide where test scenarios live. Raw content is in section 3.

## 2. Source deck, slide by slide (55 slides, 135 min; cover says "Lesson 6")
Only additions and differences. No screenshots of tools seen; examples are drawn tables. Slides not listed match the English or are minor (S8, 44 code agents; S51-53 appendices on users, files, keys; S54 glossary; S55 time map: never cut the demo or the practice).

| S | What it adds |
|---|---|
| 3 | Day goal 3 is "plan a test instead of being impressed by a screen", dropped in English |
| 6 | Five layers plus users crossing all, as English. S47's closing list is different: interface, data, logic, **testing, evidence** |
| 7 | Tool names: Base44 = Data tab (Entities), app file library, Backend Functions, Logs. Lovable = Database in Lovable Cloud (Postgres), Storage "Buckets", Edge functions, Logs |
| 10 | **Drawn customer table**: name, email, status (active / pending / inactive), joined. Table = entity, highlighted row = record, highlighted column = field. Israeli names: replace |
| 15 | **Worked record**: customer "The little flower shop", 14.07.2026, 1,280, "awaiting payment", field "invoice file" pointing to invoice 2026-114.pdf. Storage also holds a product photo, signed contract, CSV export |
| 16 | Adds: "The demonstration succeeded. That does not mean the information is right." |
| 18 | Base44 map: Data, Users, Logs, Analytics, Code/Functions, **Workflows ("what happens by itself")**, Domains, Settings. Differs from the eight questions of EN S18 (which are S43) |
| 19 | "At least **six** areas": data, users, files, logic, integrations, evidence and consumption. Three demonstrated: data, logic, evidence |
| 21 | Wording is softer: critical rules must be enforced "**also** on the server side" (גם בצד השרת). EN S20 says "run on the server". A browser check for convenience is fine |
| 25 | **Development / Test / Production**: "where breaking is allowed and where it is not". In some tools preview and published app **share the same data**: check, do not assume |
| 26 | Dummy (fills a screen), mock (imitates a structure), test data (built for scenarios). Base44 has a separate test database; the published app always uses production |
| 32 | Four repair prompts (section 3) |
| 40 | Log has **four columns: time, type (record / user / action / error), event, result**; English drops type. A log says what was done, when, **by whom**, and what failed. Source says "**probably** a double click"; English adds "check customer and amount". Keep the English |
| 41 | Names L4's Analyse → Report → Modify as the same principle |
| 42 | Analytics terms: visits, users, events, conversion, funnel, retention. Measure one event of real success: not "signed in" but "completed the action we built it for". "Numbers show where it breaks. Users explain why." |
| 46 | Practice 20 min, nine questions: adds happy path, three edge cases, one negative test. Each pair shows **the one thing that surprised them most** |

## 3. Handout / QA content
**No handout, QA card, trainer guide or lesson plan for L5 was found.** The content the English notes describe is in the source:
- **Five kinds of test (S27)**: functional (does it do what was defined), happy path, edge case, negative (it should stop, not crash), regression (what broke after my fix). Sixth, the owner's: acceptance.
- **Edge cases (S28)**: no records yet; 5,000 in one list; Back mid-process; a 300-character name; two people editing one record; connection drops during save.
- **Negative tests (S29)**, try → should → warning sign:
  - save an empty form → blocked, names the missing field → saved empty
  - negative price → rejected → saved as is
  - due date in the past → warns or marks → silence
  - Save five times quickly → one record → five records
  - delete a record others depend on → blocks or warns → linked data breaks
- **Test prompts (S31)**: map all routes and mark the untested; 10 edge cases for [screen] with expected behaviour; **data map**: "Check the data structure of the main process. For each step say what information is created, changed or deleted, and mark any place where a duplicate or inconsistency could arise."; 10-step manual script.
- **Repair prompts (S32)**, all fit this lesson's evidence section:
  1. Reproduce: "A user reported that [fault]. Before you fix it, explain what you think caused it, and which log or data would confirm or refute that."
  2. Focused fix: "Fix only [the problem]. Do not change other files or the design, and do not add libraries. At the end list exactly which files you changed and why."
  3. Verify: "After the fix run the process end to end, and show me the log lines that prove it succeeded and the field that was updated in the table."
  4. Regression: "Re-check the five main actions that worked before, and report if any was harmed."
  - Line: "A fix without evidence is only a promise." (תיקון בלי ראיה הוא רק הבטחה)
- **Browser agent as tester (S33-35)**: four personas (new customer, in a hurry, troublemaker, accessibility). Finding = what I did, what I expected, what happened; severity blocking / disturbing / improvement; state limits. It acts inside your account: use a test environment, verify critical findings by hand.

## 4. Lecture summaries
Both PDFs are AI-generated, dated 31 Aug, lectures 1-5 only. The source deck was uploaded in September, so **this lesson is in neither**. The 49-page file's file digests cover earlier decks and, on pp. 47-49, the syllabus. What touches L5:
- 12 Aug: **a real fault story**: publishing gave error 404. Sign-in was built by default; it was switched off, but the first page still pointed to a page that no longer existed. Also: two kinds of credits, one for building by chat, one for what the running app does in the background (consumption).
- 26 Aug: field rules to give the AI (phone: 10 digits and valid prefix; ID check digit).
- Course guide p. 24: if **automatic fix fails twice, stop** and analyse the problem outside the tool. A good practical rule for section D.

## 5. Screenshots
They exist only as pictures inside the decks (names from the image titles). No separate library folder found.
| Library id | Deck | Shows |
|---|---|---|
| EAI-M04-L05-S19 | EN S19, two images (Base44) | `Request.jsonc` schema; records table "Request (10)" with **Production / Test** switch, no due_date column in view |
| -S20 | EN S20 (Base44) | Scheduled daily 8:00 → Mark late requests, action type "Backend function" |
| -S21 | EN S21 (Lovable) | Server log. **All visible lines are INFO / 200 ok; no failure.** Technical web requests, not business events: does not illustrate EN S25 |
| L2 | S4, 16, 18-21, 25 (Lovable) | Home (3 late, 6 coming up, 10 total), list, dashboard menu, full table with due_date (S21, clearest) |
| L6 | S10, 15, 22, 26 (Base44) | Calendar connector; **run history** (Completed, 54.5 s, 100%); list with overdue rows; masked secret |

Images carry platform interfaces and web addresses: redraw rather than reuse. **[inferred]**

## 6. Seams
**From L2** (details in `../../eai-m4l3-selfstudy/planning/_neighbours-notes.md`): already taught are table / fields / records, "Every screen you built is a view over a table", dashboard = Data, Access, Analytics, Settings, and tests "add then find", "change status then reload", "leave a required field empty". So entity/record/field is a **return with a new word**, not a first meeting. L3 adds a sixth field, **notes**, absent from the real table; statuses Open / In progress / Done match.

**To L6** (deck `1yUQTRVjeKZvsldGcnrju7N2Rkqh30ZTR7T-MkL9fSlY`):
- Relies on: "The data, the layers and the evidence underneath it" (S2). S15 notes: run history "connects straight back to Lesson 5's evidence section".
- **Do not pre-teach**: trigger and action, automation, integration, API request/response, the secrets store. EN S20's picture is already a scheduled automation: L5 should ask only "what does this rule do and when does it run".
- Keys: L6 owns "exposed = stolen, revoke and issue a new one". L5 keeps one sentence.
- L6 S14 has a new request set to status "**received**", and "mark them late" as if a status. The real statuses have no "received", and late is a separate field. Follow the table.
- The confirmation email in EN S25's log needs an email field; the tracker has none. The log is an **order** system, not the tracker.

**To L7** (searched for L5 links only, not re-read in full): S14 leans on "entities and records from Lesson 5"; S33 collects "the system sheet and tests from Lessons 5 and 6", including a **data map**. Requester, handler, internal note and permission rows start in L7.

**Existing practice pages** `eai-m4l5-class` and `eai-m4l5-home` (class text read; home not): class = five coached tasks matching EN S28, no testing task.

## 7. Contradictions
1. EN S7 says "Six layers" while its notes say users are "not a seventh layer, it crosses all of them": five stacked, one crossing.
2. Running example shifts: requests, orders, customers, students. Only orders/customers support relationships, orphans and the email fault.

## 8. Looked for, not found or not read
- L5 handout, QA card, trainer guide, lesson plan, "demo cards", screenshot library: searched the Module 4 folder, Wawiwa and JA subfolders, and Drive search ("EAI-M04-L05", "participant handout/card", "negative testing", "SCREENSHOT-LIB", "trainer guide" + "request tracker"). Only decks came back. A Spanish L5 deck exists (not opened).
- Speaker notes of the source: not shown in the web view, and the Slides connector cannot open the pptx. All 55 slides read as text; S1, 10, 17, 18, 40 seen as images.
- 22-page lecture PDF: contents and keyword check only; lecture text was read in the 49-page file.
