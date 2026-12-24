# M4 L4 "UX and UI Improvement for Internal Tools": notes on the material around it
Read 2026-12-22 from Drive (view only). "S9" = slide 9. The English L4 deck was not re-read here; statements about it come from `FACTS.md` beside this file and from `../../eai-m4l3-selfstudy/planning/_neighbours-notes.md`. Anything marked **[inferred]** is a conclusion, not something read.

## 1. Which file is the true source
- **True source: "מצגת שיעור 5 - וויב קודינג.pptx", id `1sHgO6n1HC_0VRZdVk2T9hTkoTxlQEHFI`** (53 slides, cover "UI/UX Product Polish in the age of AI: from a system that works to a product that feels professional").
- The file in the hub, `1sCLzU7Yz-rUeQp7Sp-kO2G8tuzlUhTag`, is "מצגת שיעור 4 - מהצורך לאפיון.pptx" (38 slides, "From need to specification"). Its cover, all 38 slide headings checked: it is the L3 topic, with no mention of "Audit". **The hub link is wrong for this lesson.**
- A search of the whole Drive account for "design system audit" returns only two files: the English L4 deck and this source deck.

## 2. The audit prompts
**The source has NINE audit prompts, not eight.** The ninth, "Onboarding & Analytics Audit" (S47), is not in the English deck's list of eight. All nine are on the slides in full. The Hebrew was read from the slide text layer; S16, S34 and S38 were also compared by eye with the slide image. Each has the same side strip: 01 Analyze, 02 Report, 03 Modify. Line breaks, numbers and bullets follow the slide where seen by eye; on the others the list marks are **[inferred]**.

| # | Prompt | Source slide | Status |
|---|---|---|---|
| 1 | User flow | S16 | source verbatim (Hebrew) + translated |
| 2 | UX | S22 | source verbatim + translated (English deck prints its own version) |
| 3 | Design system | S28 | source verbatim + translated |
| 4 | Responsive | S32 | source verbatim + translated |
| 5 | Language / RTL | S34 | source verbatim + translated |
| 6 | States | S37 | source verbatim + translated |
| 7 | Microcopy | S38 | source verbatim + translated |
| 8 | Final polish | S51 | source verbatim + translated (English deck prints its own version) |
| 9 | Onboarding & Analytics (extra) | S47 | source verbatim + translated |

### 2.1 User Flow Audit (S16)
When, source: "משתמשים בו לפני שמתקנים מסכים בודדים." = Use it before fixing individual screens.

Source verbatim:
> מפה את כל המסכים והמעברים ביניהם. אל תשנה קוד.
> עבור התהליך המרכזי [תארו את התהליך]:
> 1. פרט את ה-Happy Path שלב אחר שלב.
> 2. זהה Alternative Flows, Error Flows ו-Edge Cases חסרים.
> 3. מצא מסכים ללא דרך יציאה או בלי צעד הבא ברור.
> 4. בדוק: אפס פריטים, כמות גדולה, Back, שתי לשוניות ועריכה במקביל.
>
> הצג טבלה: שלב, מצב, בעיה, חומרה, שינוי מינימלי.
> עצור והמתן לאישור.

Translated:
> Map all the screens and the transitions between them. Do not change code.
> For the main process [describe the process]:
> 1. Detail the happy path step by step.
> 2. Identify missing alternative flows, error flows and edge cases.
> 3. Find screens with no way out, or without a clear next step.
> 4. Check: zero items, a large quantity, Back, two tabs, and editing at the same time.
>
> Show a table: step, state, problem, severity, minimal change.
> Stop and wait for approval.

### 2.2 UX Audit (S22)
When: "משתמשים בו כשמסך ״מרגיש לא נכון״ אבל עדיין לא יודעים למה." = Use it when a screen "feels wrong" but you do not yet know why.

Source verbatim:
> בצע Audit של המסך. אל תשנה קוד.
> זהה בעיות ב-Visual Hierarchy, Navigation, Cognitive Load, Consistency, Feedback ו-Microcopy.
> לכל בעיה הצג:
> - מה הבעיה והיכן היא נמצאת
> - למה היא פוגעת במשתמש
> - חומרה: קריטי / גבוה / בינוני / נמוך
> - השינוי המינימלי המומלץ
>
> מיין לפי חומרה. עצור והמתן לאישור.
> אל תשנה מסכים או רכיבים שלא ביקשתי לבדוק.

Translated:
> Run an audit of the screen. Do not change code.
> Identify problems in visual hierarchy, navigation, cognitive load, consistency, feedback and microcopy.
> For each problem show:
> - what the problem is and where it is
> - why it hurts the user
> - severity: critical / high / medium / low
> - the recommended minimal change
>
> Sort by severity. Stop and wait for approval.
> Do not change screens or components I did not ask you to check.

### 2.3 Design System Audit (S28)
When: "משתמשים בו אחרי כמה סבבי בנייה כדי לזהות Design Drift." = Use it after several build rounds, to spot design drift.

Source verbatim:
> סרוק את הפרויקט. אל תשנה קוד.
> בדוק: Colors, Typography, Spacing, Border Radius, Shadows, Buttons ו-Components.
> - לכל קטגוריה הצג את כל הערכים הייחודיים וכמה פעמים כל ערך מופיע.
> - סמן כפילויות כמעט זהות וחריגות מהדפוס המרכזי.
> - הצע Design System מינימלי המבוסס על הערכים הנפוצים ביותר.
>
> הצג מיפוי: ערך קיים | ערך מומלץ | השפעה | סיכון.
> עצור והמתן לאישור.

Translated:
> Scan the project. Do not change code.
> Check: colors, typography, spacing, border radius, shadows, buttons and components.
> - For each category show all the unique values and how many times each value appears.
> - Mark near-identical duplicates and exceptions to the main pattern.
> - Propose a minimal design system based on the most common values.
>
> Show a mapping: existing value | recommended value | impact | risk.
> Stop and wait for approval.

### 2.4 Responsive Audit (S32)
When: "משתמשים בו לפני Demo Day ואחרי שינויי Layout משמעותיים." = Use it before Demo Day and after significant layout changes.

Source verbatim:
> בדוק את כל המסכים ברוחבים: 360, 390, 430, 768, 1024, 1280 ו-1920. אל תשנה קוד.
> דווח על:
> - גלילה אופקית, טקסט חתוך ותמונות שחורגות.
> - אלמנטים לחיצים קטנים מ-44x44.
> - טבלאות, Modals וניווט שנשברים בכל רוחב.
> - פעולות שזמינות רק ב-Hover.
> - רוחב או גובה קשיחים שמונעים התאמה.
>
> הצג טבלה: רוחב, מסך, בעיה, חומרה, שינוי מינימלי.
> עצור והמתן לאישור.

Translated:
> Check all the screens at these widths: 360, 390, 430, 768, 1024, 1280 and 1920. Do not change code.
> Report on:
> - Horizontal scrolling, cut-off text and images that overflow.
> - Clickable elements smaller than 44x44.
> - Tables, modals and navigation that break, at every width.
> - Actions available only on hover.
> - Fixed widths or heights that prevent adaptation.
>
> Show a table: width, screen, problem, severity, minimal change.
> Stop and wait for approval.

### 2.5 RTL Audit = "Language / RTL" (S34)
When: "משתמשים בו במערכת עברית או רב-לשונית לפני תיקוני עיצוב נקודתיים." = Use it in a Hebrew or multilingual system, before spot design fixes.

Source verbatim:
> בדוק תמיכת RTL. אל תשנה קוד.
> בדוק: Sidebar, Navigation, Tables, Forms, Modals ו-Breadcrumbs.
> 1. האם dir ו-lang מוגדרים נכון?
> 2. מצא שימושים ב-left/right והצע CSS Logical Properties.
> 3. בדוק אייקונים כיווניים: מה צריך להשתקף ומה אסור לשקף.
> 4. בדוק מספרים, תאריכים ותוכן עברי-אנגלי מעורב.
> 5. סמן שדות שצריכים dir=ltr: מייל, URL, טלפון וסיסמה.
>
> הצג טבלה: שובר / פוגם / קוסמטי. עצור והמתן לאישור.

Translated:
> Check RTL support. Do not change code.
> Check: sidebar, navigation, tables, forms, modals and breadcrumbs.
> 1. Are dir and lang set correctly?
> 2. Find uses of left/right and propose CSS logical properties.
> 3. Check directional icons: what needs to be mirrored and what must not be mirrored.
> 4. Check numbers, dates and mixed Hebrew-English content.
> 5. Mark fields that need dir=ltr: email, URL, phone and password.
>
> Show a table: breaking / damaging / cosmetic. Stop and wait for approval.

The source prompt is RTL only. The English deck calls it "language" and widens it; no wider prompt text was found.

### 2.6 States Audit (S37)
When: "משתמשים בו לכל מסך נתונים ולכל טופס." = Use it for every data screen and every form.

Source verbatim:
> עבור על כל מסך שמציג נתונים או מכיל טופס. אל תשנה קוד.
> בנה מטריצה שבה כל שורה היא מסך וכל עמודה היא מצב:
> Loading, Skeleton, Empty, Error, Success, Validation ו-Confirmation.
> - לכל תא סמן: קיים / חסר / קיים אך לקוי.
> - ציין Empty States ללא הכוונה, שגיאות טכניות או באנגלית, ופעולות בלתי הפיכות ללא Confirmation.
>
> מיין את הממצאים לפי חומרה והשפעה על ה-Flow.
> עצור והמתן לאישור.

Translated:
> Go through every screen that shows data or contains a form. Do not change code.
> Build a matrix in which every row is a screen and every column is a state:
> Loading, Skeleton, Empty, Error, Success, Validation and Confirmation.
> - For each cell mark: present / missing / present but poor.
> - Note empty states without guidance, errors that are technical or in English, and irreversible actions without confirmation.
>
> Sort the findings by severity and by impact on the flow.
> Stop and wait for approval.

### 2.7 Microcopy Audit (S38)
When: "משתמשים בו כשהמערכת נשמעת גנרית, טכנית או לא טבעית בעברית." = Use it when the system sounds generic, technical or unnatural in Hebrew.

Source verbatim:
> אסוף את כל הטקסט שמוצג למשתמש. אל תשנה קוד.
> בדוק: כפתורים, כותרות, Labels, Placeholders, שגיאות, הצלחות, Empty States ו-Tooltips.
> סמן:
> - טקסט באנגלית במערכת עברית
> - כפתורים גנריים: Submit, OK, אישור, שלח
> - שגיאות טכניות או מאשימות
> - ניסוחים לא טבעיים וחוסר אחידות במונחים
> - ערבוב יחיד/רבים או זכר/נקבה
>
> הצג טבלה עם ניסוח חלופי. עצור והמתן לאישור.

Translated:
> Collect all the text shown to the user. Do not change code.
> Check: buttons, headings, labels, placeholders, errors, success messages, empty states and tooltips.
> Mark:
> - English text in a Hebrew system
> - generic buttons: Submit, OK, Confirm ("אישור"), Send ("שלח")
> - errors that are technical or blame the user
> - unnatural wording and inconsistent terms
> - mixing singular/plural or masculine/feminine
>
> Show a table with alternative wording. Stop and wait for approval.

### 2.8 Product Polish Final Audit (S51)
When: "מריצים לפני Demo Day - רק אחרי שבחרתם Flow מרכזי." = Run it before Demo Day, only after you have chosen a main flow.

Source verbatim:
> בצע Audit סופי למערכת כולה. אל תשנה קוד.
> בדוק: Design System, Buttons, Components, Icons, Typography, Responsive, RTL, States, Forms, Microcopy, Favicon, Browser Title, Open Graph, App Icon, 404, Onboarding, Accessibility, Performance, Trust, Privacy, Licenses ו-User Flow.
> לכל קטגוריה הצג: ציון 1-5, שלושת הממצאים החמורים ביותר ומאמץ לתיקון.
> בסוף הצג 10 פעולות בעלות ההשפעה הגבוהה ביותר ביחס למאמץ.
> סמן מה חייב תיקון לפני Demo Day ומה יכול לחכות.
> עצור והמתן לאישור.

Translated:
> Run a final audit of the whole system. Do not change code.
> Check: design system, buttons, components, icons, typography, responsive, RTL, states, forms, microcopy, favicon, browser title, Open Graph, app icon, 404, onboarding, accessibility, performance, trust, privacy, licenses and user flow.
> For each category show: a score of 1-5, the three most serious findings, and the effort to fix.
> At the end show the 10 actions with the highest impact relative to effort.
> Mark what must be fixed before Demo Day and what can wait.
> Stop and wait for approval.

### 2.9 Onboarding & Analytics Audit (S47), the ninth
When: "משתמשים בו אחרי שיש MVP עובד, לפני שמביאים משתמשים אמיתיים." = Use it once there is a working MVP, before bringing in real users.

Source verbatim:
> עבור על מסלול המשתמש החדש מהכניסה עד ההצלחה הראשונה. אל תשנה קוד.
> דווח על:
> - מסכים ריקים ללא הסבר, דוגמה או פעולה מוצעת.
> - שלבים מיותרים לפני הערך הראשון שהמשתמש מקבל.
> - הרשמה, טפסים או הרשאות שנדרשים מוקדם מדי.
> - נקודות נטישה סבירות ומה חסר בהן.
> - אירועים שכדאי למדוד בכל שלב, כולל שם האירוע והנתונים שנשמרים.
>
> הצג טבלה: שלב, חיכוך, אירוע למדידה, שינוי מינימלי.
> עצור והמתן לאישור.

Translated:
> Go through the new user's path from entry to the first success. Do not change code.
> Report on:
> - Empty screens without an explanation, an example or a suggested action.
> - Unnecessary steps before the first value the user receives.
> - Sign-up, forms or permissions required too early.
> - Likely drop-off points and what is missing there.
> - Events worth measuring at each step, including the event name and the data stored.
>
> Show a table: step, friction, event to measure, minimal change.
> Stop and wait for approval.

### 2.10 If the six are used in the English lesson **[inferred, for the builder]**
To sit in one family with the two prompts the English deck prints: "Demo Day" becomes "handover" (the deck did this in Final polish); add the severity scale blocking / damaging / cosmetic where the source says only "severity"; "Hebrew" becomes "the language your organisation uses". Microcopy's gender line and the English-in-Hebrew lines need a neutral form. These are adaptations, not source text.

## 3. Source deck by slide (53 slides; speaker notes not visible in the preview)
| S | Content |
|---|---|
|1|Cover|
|2|"Some of you already built a system. It probably works. But is it really good for the user?" "A system can be beautiful, correct and frustrating at the same time." From "it works" to "it is clear to me what to do".|
|3|Link to previous lesson: Design Thinking, Jobs to Be Done, Lean Startup. "Only after understanding the task do we decide how the screen will look."|
|4|Goal: turn vague criticism into a precise fix. Five steps: spot a problem, name it, explain the damage, ask for a fix, check again. "The central ability is not to 'design' but to diagnose, phrase and critique."|
|5|Section: three layers, three questions|
|6|UI how does it look / UX did I succeed / Product design why does it exist. "The AI gives UI almost for free. You still bring the UX and the product logic."|
|7|"Beautiful can still be bad" + screenshot of the study-task app|
|8|**Exercise, 90 s in pairs: "What is wrong with this screen?"** Five signs: hierarchy, primary action, consistency, load, states. Uses a made screen (see below).|
|9|**Before / After picture**: "The same information. One clearer decision."|
|10|Product polish = gap between "works" and "feels like a product": states, microcopy, RTL, responsive, consistency, brand details; "trust is built from dozens of details"|
|11|Section: a product is a process, not a collection of beautiful screens|
|12|Four questions before moving a pixel (user, task, success "and in how much time or how many steps", what gets in the way). "No answers: too early to design."|
|13|Ask for a screen, get a screen; plan a flow, get a product. Costly failures are between the screens.|
|14|**Worked flow**: a new user opens a first project (below)|
|15|Exercise: reality enters. Email already exists / connection drops while saving / no data yet / Back in the middle / save succeeded, where do we land? For each: what the user sees, what was saved, next step.|
|16|User Flow Audit|
|17|Vocabulary: visual hierarchy (one primary action per screen), information architecture, navigation (where am I, where can I go, how do I get back). "If the user has to read everything to know what matters, there is no hierarchy."|
|18|Layout (grid, alignment, grouping), whitespace "is not wasted area", consistency. "Design drift starts when every prompt adds a small new rule."|
|19|Feedback ("Got it. Working. Here is the result."), cognitive load ("every decision, memory or decoding is a price the user pays"), error prevention ("A good error message matters. Preventing the error is better.")|
|20|**Before / After picture**: real-time validation. Before: late error and lost information. After: guidance in real time and information kept.|
|21|Do not ask the AI to "improve the design": Analyze, Report, Modify. "First a report. Then a choice. Only then a change."|
|22|UX Audit|
|23|Section: stop accumulating decisions, start working with a system of rules and components|
|24|**Design drift, three buttons**: Screen 1 "שמירה" (Save) round and blue; Screen 2 "עדכון" (Update) square and purple; Screen 3 "Submit" turquoise and in English. "A design system reduces the decisions the AI can reinvent."|
|25|One component, four variants: Primary, Secondary, Danger, Ghost. "One change in the component updates every place it appears."|
|26|21st.dev and shadcn/ui: "a starting point, not a product identity". Check the source, check the licence, adapt to the system, document use. "'I found it on the internet' does not mean 'I may use it'."|
|27|**Component adaptation, before/after**: as found, "Create Project" (purple, other font, different spacing, English, LTR); after, "יצירת פרויקט" (existing tokens, same radius, same icon library, natural Hebrew, RTL). "Ask the AI to use only components that already exist in the project."|
|28|Design System Audit|
|29|Section: the product meets reality|
|30|Mobile-first or desktop-first: start from context of use. Mobile: short, on the move, one hand (status update, photo, approval). Desktop: long and complex (tables, comparison, analysis, many actions).|
|31|**Before / After picture**: "Responsive changes structure, not only size." Dashboard on desktop, tablet, phone.|
|32|Responsive Audit|
|33|**RTL, wrong / right**: only `text-align: right` (sidebar stays left, arrows reversed, table behaves as LTR) against real RTL (correct dir and lang, logical CSS, adapted navigation, directional icons mirrored, LTR fields kept). Plus numbers, dates, phone; Hebrew and English on one line.|
|34|RTL Audit|
|35|Six states in pictures: loading, empty, error, success, validation, confirmation. "A product is not only the state in which everything works."|
|36|**States and microcopy, bad / good** (below)|
|37|States Audit|
|38|Microcopy Audit|
|39|Eight details: one icon library; favicon and app icon; browser title and Open Graph; fonts; onboarding and 404; accessibility; performance; trust and privacy|
|40|Section: onboarding and analytics, learning after the MVP|
|41|"The first 60 seconds decide whether the user stays." Empty screen as opportunity; time to value; gradual exposure beats a long tour|
|42|Sign-up opens an account, onboarding opens a first success. "Sign-up is measured by completion. Onboarding is measured by success."|
|43|Four questions, each with a use: role → what the dashboard shows; goal → which templates; experience → which features; alone or team → invitations. "Do not ask a question if you will not do anything with the answer."|
|44|**Onboarding bad / good**: seven form screens before the product, no skip, no progress, answers change nothing; against one question per screen, skippable, progress shown, first screen differs. "If not, the questions were a survey."|
|45|Exercise, 10 min in pairs: plan your four screens (what it does in one sentence; one question that changes something; first success, not a tour; one clear next action)|
|46|Analytics: funnel, time to value, retention, five user conversations. Names GA4, PostHog, session replay|
|47|Onboarding & Analytics Audit|
|48|Business enrichment: white label, multi-tenancy|
|49|Vibe coding in organisations. Good fit: internal tools, prototype/MVP, department workflow, dashboard, proof of concept. Needs professional review: payments and sensitive data, strict regulation, high scale, complex core integrations. "The limit is the level of risk, security, complexity and responsibility."|
|50|AI inside a product reduces friction: classifies, fills fields, summarises, suggests next action, spots anomalies, natural-language search, explains an error. "Not every product needs a chatbot. Every product needs less unnecessary work."|
|51|Final Audit|
|52|"'Works' is a first stage. 'Clear, consistent, pleasant and trustworthy' is a product." "Do not add another feature before you have fixed the main flow."|
|53|**Final exercise, 40-45 min, Product Polish Sprint in pairs**: before capture; choose main flow; audit; identify at least 5 problems; choose 3-5 significant; fix with AI; check desktop, mobile, RTL; after capture and explain why better. Present: the problem, who was hurt, what changed, how the AI helped, why better.|

### Worked examples worth using
1. **Flow (S14)**: entry → sign-up → create project → save → project screen. Alternative: the email already exists, move to sign-in without losing information. Error: the connection dropped, save a draft and explain how to continue.
2. **Microcopy (S36)**: empty state "No data" → "There are no projects yet. Create a first project to start working." Error "Error 500: request failed" → "We could not save. The information was kept as a draft, try again." Rule: "Good microcopy includes: what happened, what was kept, and what can be done now." "'OK' and 'Submit' do not tell the user what will happen."
3. **Late or live validation (S20)**: long form where the error comes at the end and data disappears, against an inline message under one phone-like field with the data kept.
4. **Hierarchy (S9)**: before, a crowded dashboard (table, donut, bars, line chart and lists all the same weight); after, one strong blue button, one table, charts smaller underneath.
5. **Three buttons (S24)** and **found component adapted (S27)**.
6. **RTL wrong / right (S33)**.

### Running example app and pictures
- The only named app is **"Study Tasks"**, a student task manager, seen in a **Base44** editor screenshot on S7 and S8 (same picture). Menu: Dashboard, Tasks, Add Task, Settings. Purple "+ New Task" top right. Cards: Upcoming 5, In Progress 3, Completed 12, Overdue 2. Table "Upcoming Tasks" with priority (High/Medium/Low) and status (In Progress, Pending, Completed, Not Started) chips. Two donuts, by course and by status. Chat at left. It carries a platform name and logo, so it cannot be reused as is under the lesson's "no platform named" rule.
- Observed on that picture, not stated on the slide **[inferred]**: status and priority chips share colours, the two donuts repeat the cards, a completed item sits in "Upcoming", and overdue items are counted but not listed. The slide gives no answer key.
- The other examples speak of "projects", not requests. **The request tracker does not appear anywhere in the source.**
- S9, S20, S31, S35 are generic mock-ups with grey bars for text, no readable content. Slides looked at as images: 1, 7, 8, 9, 14, 16, 20, 24, 27, 31, 33, 34, 35, 36, 38. The rest were read as text only.

### In the source, not in the English lesson
Checked against FACTS.md only: the ninth audit prompt and analytics (S46, S47); four onboarding questions and the four-screen exercise (S43, S45); white label (S48); when vibe coding suits an organisation (S49); AI inside the product (S50); information architecture, navigation, whitespace as terms (S17, S18); live validation picture (S20); library names (S26); exact widths and 44x44 (S32).

## 4. Lecture 5 (26 August, 132 min; summary pp. 19-22)
The summary is AI-generated and says it may contain inaccuracies.
**Taught**
- AI builds interfaces fast, not always convenient or functional. Quote (translated): "What is beautiful will not always be good enough... try to understand yourselves as a user, how you would enjoy using the system." UI = the visual; UX = the psychology of use, number of clicks, overall feeling. Design Thinking, Lean Startup.
- Terms: state, microcopy, RTL (ask the AI explicitly for menus and text aligned right), responsiveness (computer, tablet, phone), consistency, white label.
- **Input validation**: low-code tools sometimes miss it. Give the AI rules for fields, e.g. a phone number must have 10 digits and a valid prefix; an ID number is checked by its check digit, not only length. Better in real time than only on "Send".
- **Browser extension as a "mystery user"**: install Claude or ChatGPT for Chrome, give it a role ("you are a new student looking for information"), it scans the live site and reports UX gaps, broken buttons, design problems, such as dark text on a dark background.
- 21st.dev: find a component, Copy Prompt, paste in Base, ask it to adopt the style. Fonts often need a licence by number of users; use free Google Fonts (Rubik, Heebo, Google Sans).
- Onboarding: guided tour (as in Canva), a first questionnaire about the user (age, profession, how they found us) to target the audience, fast first success to prevent drop-off.

**Exercises**: no in-class UX exercise is recorded. The only task is the course's mid-project (25%). **The summary does not mention the audit prompts, Analyze-Report-Modify, severity, design drift or the sprint.** Whether they were taught that day is unknown.

**A second summary file**, "vibe coding — סיכומים.pdf" (`1TN7CV624rKWf4yRu3pGFiEVVj-o-oGY3`, 49 pp), has the same lecture 5 plus a digest of this source deck (pp. 43-46). The digest describes the UX prompt and names the final audit, but prints none of the prompts. It adds nothing beyond the deck.

## 5. M4 L5 "Behind the Dashboard: Data, Layers and System Management" (30 slides)
1 title, "The interface is not the system. It is the window into it." · 2 where we are; L4 = "An interface a colleague can actually use" · 3 objectives: read your data structure, find where logic runs, work from evidence · 4 section A, one click · 5 one save, six steps (user acts, system checks, logic runs, record created, answer comes back, screen updates) · 6 frontend / backend · 7 six layers · 8 same layer, different name per tool · 9 section B · 10 entity, record, field · 11 field types · 12 relationships · 13 create, read, update, delete · 14 business logic as if-then · 15 data against files · 16 six data-integrity failures (double click, duplicate customer, change that never saved, orphan, half record, two truths) · 17 section C · 18 eight areas, eight questions · 19 data area · 20 logic area · 21 logs, analytics, consumption · 22 users, files, keys · 23 section D, evidence instead of guessing · 24 reproduce, observe, find evidence, fix, re-test · 25 reading a log · 26 guess request against evidence request · 27 build, test, change, test again; keep 5-7 things that must always work · 28 practice: audit your own build as a system · 29 homework: system sheet · 30 summary.

**What it assumes from L4**
- A usable, polished interface, and a build to open: "something one of you built in Lesson 2, 3 or 4" (S28). No build: the trainer lends one.
- **The method**. S23 notes: "the same discipline as Lesson 4's audit method, pointed at faults instead of at the interface." S26 notes: "the same analyse-then-report-then-modify shape as Lesson 4... one method, pointed at the interface last lesson and at faults this lesson."
- One focused change, then re-test (S24, S27).
- It does **not** ask for the handover note, the audit report or the prompts by name.

**Border, so L4 does not pre-teach**: why a save failed underneath (six steps), the layers, logs, server against browser rules. L4 may own what the user sees when a save fails, or a double click from missing feedback; L5 owns what happened to the data.

## 6. M4 L7 "Who May Do What, and the Final Project" (46 slides): only what it takes from L4
- S3: L4 = "An interface a colleague can use, improved one step at a time". S43 table: L4 added "**A UX audit, before and after**".
- S33 notes: the project file connects "**the improvement record from Lesson 4**". "Do not ask for anything to be rewritten."
- S32 required scope, user experience: "Computer and phone, correct language, clear feedback".
- S35 assessment, user experience evidence: "**Before and after, clear feedback, a phone-view check**". Areas are marked complete, partial, or not verified.
- S34 notes: an empty-state check and a phone-view check sit inside test 1. Test 2: a missing required field blocks sending "with an explanation".
- **S36 project review prompt**: "The same method as Lesson 4: analyse, report, and only then change." Checks "the user's sequence of actions, the screen states and data saving"; "Tell apart gaps that block handover from improvements that can wait."; "Stop and wait for me to choose the fix." Same 01 Analyze, 02 Report, 03 Modify strip. S28 permissions audit has the same shape and adds "not verified".
- S15: "Showing only the relevant actions is convenience, not protection": a limit on what a UX fix can claim.
- S45 homework: a **one-page handover** (purpose and users, access and operation, state of the tests, agreed next step), "limits and gaps". "Your partner checks it can be understood without a verbal explanation."
- **Onboarding is not picked up**. "Polish" appears only in passing ("polished", S3).

So the learner needs to leave L4 with: before and after captures, the unedited audit, the fixes, and the findings left open with reasons.

## 7. Contradictions and seams
1. **Eight or nine prompts**: English deck 8, source 9 (Onboarding & Analytics dropped, though onboarding stays as an English slide).
2. **Severity scale**: source UX prompt = critical / high / medium / low; English = blocking / damaging / cosmetic everywhere. That three-step scale exists in the source only in the RTL prompt (שובר / פוגם / קוסמטי). Other source prompts say only "severity".
3. **States**: the source slide (S35) and English slide have six states; the source States prompt lists **seven columns** (adds Skeleton). Used unchanged it contradicts "six states".
4. **Final audit list**: the source has app icon, trust, licenses and user flow; the English printed version leaves these out and says "error page" and "privacy signals". Its deadline "Demo Day" became "handover".
5. **How many problems**: source sprint = at least 5 found, 3-5 fixed; English = three fixes.
6. **Situations**: source S15 has five (email exists, connection drop, no data, Back, after save). English slide 11 has six (adds missing required field and duplicate; no email case).
7. **Example product**: source = "projects" and a student task app; L2, L3, L5 and L7 = request tracker. L4's tracker faults have to be written new.
8. **Sign-in / email example**: source flow begins with sign-up. L2-L3's tracker has none, and L7 deals with sign-in.
9. **"State" in the lecture** means the system's screens ("Dashboard, user management and so on"); the source and English decks use it for loading, empty, error and so on. Follow the decks.
10. **RTL** is expanded in the lecture summary as "Left to Right": an error in the summary.
11. **Onboarding questions**: the lecture suggests collecting age, profession and how the user found us; the source says never ask what you will not use (S43). Follow the source.
12. **"Handover note"**: L4 uses it for findings left unfixed; L7's "one-page handover" is the whole project page; L7 calls L4's product "improvement record" and "a UX audit, before and after". Three names for one object. Keep L4's own term and say it later joins the project file **[inferred recommendation]**.
13. **L5's recap** calls L4 "polished" while L4 leaves findings open on purpose. Minor.

## 8. Looked for and not found
- **"Lesson Overview", "prompt card", trainer guide for L4: none** in the Module 4 folder, its Wawiwa subfolder or the JA subfolder (which holds only L2 and L6). Hebrew trainer guides exist only for source lessons 1 and 2. A Drive search for "EAI-M04-L04" gives no such file either. "Lesson Overview" may be a Rise lesson **[inferred]**; Rise was not checked.
- **English text of the six missing prompts**: not in Drive, not in the local `enterprise-ai-implementation` folder. `eai-m4l4-class/index.html` holds only a paraphrase of the UX prompt in its coach pack; it and `eai-m4l4-home` have none of the other prompts.
- A wider local search of `wawiwa-activities` stopped at its time limit; hits outside the EAI folder were unrelated test scripts.
- Speaker notes of the Hebrew source: not visible in the preview (file not downloaded).
- An answer key for the "what is wrong with this screen" exercise: none.
- A filled-in audit report example: none in the source. L7 S29 shows two rows of a permissions report, the nearest model for the look of a finding.
