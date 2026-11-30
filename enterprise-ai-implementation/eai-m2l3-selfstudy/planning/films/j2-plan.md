# J2 "Three AI checks" (AI Spots, slides 19 to 21): plan + script v2

## Final take (v2 film, 29 Nov 2026) - what was recorded and checked
Noy's notes: the prompts must read like a learner's, the NotebookLM source must not look like raw data, open with a
title card like the course's other films, and every word must be right. Recorded as a learner works at home:
- Check 1 (Claude, incognito chat, Noy's Wawiwa account): a short typed request + the learner's ten pains pasted; then
  "I sorted them myself before asking you. Show me only the ones where we disagree." + the learner's own list.
  Claude: "We disagree on three" (pains 1, 8, 9) and explains why each depends on the root cause.
- Check 2: the lesson's library page, "Download the list for NotebookLM"; NotebookLM (its screen now says
  "Gemini Notebook": notebooklm.google.com redirects to notebook.google.com) > Upload files > use-case-library.csv;
  "Which 3 cases in the library are closest to this pain? ..." > 1 Contract review + clause extraction, 2 Contract
  clause extraction & compare, 3 Pipeline hygiene + missing-field detection. STOP. Then "Adapt the closest one for
  Robert ..." > a contract register (parties, renewal dates, notice periods), no AI clause review.
- Check 3: "... check my interview notes for sensitive data ... Tag each flag Public, Internal, Confidential or
  Restricted." Claude: six flags, Internal / Confidential / Restricted (card ending 4471 = Restricted).
Facts checked against the persona cards (FACTS.md): Henrik's item reads "variance commentary at every close" (he
already drafts it with ChatGPT, so no "by hand"); the $40,000 is what a missed auto-renewal cost (not an exit fee);
Northeast 11 hours vs Pacific Heights 14 minutes, same CRM; 2-person listing team; 800+ contracts, Monday scan;
30 contracts waiting; Anita near retirement; off-boarding across 8+ systems. The tenant, phone, email, card and the
elevator contract are invented (555 number, example.com).
Narration (9 blocks, Laura 0.85): see `Desktop\Wawiwa\EAI film upgrade\m2l3\j2\make_script.py` and the VTT.

v2 (29 Nov 2026): follows the J2 placeholder the main session put in `content/m2l3.json` (1:30, four parts, the stop at
0:52 on Robert's contracts). The library lookup now uses Robert's pain and ends just before 0:52 with the three closest
cases on screen.

**Job of the film**: show, for real, the three AI checks the learner runs on the cards in the home practice:
(1) classify and compare with Claude (slide 19, "calibration, not productivity"), (2) the use-case lookup in NotebookLM
(slide 20, "find the 3 closest", adapt the closest, never copy it), (3) the sensitivity flag scan of an interview
transcript (slide 21, a flag report before any recommendation). It ends on the Lesson 1 rule: never put real client data
into a consumer AI account.

**Kind**: a real screen recording in Noy's Chrome (Claude.ai and NotebookLM), narrated by Laura, with English captions.
House style of the recording: ordinary screen look, a normal arrow cursor (drawn in after, since tab capture does not
record it), no zoom, no pan, no click rings, no labels; long prompts are pasted, short follow-ups are typed; the AI
answers stream in real time and the picture holds on each answer long enough to read. Tool waiting time is cut.

**Only invented NorthRiver data.** Nothing real, nothing from a client.

## Before recording (Noy)
1. Noy opens Claude.ai and NotebookLM in her Chrome and signs in herself. Claude never types a password or code.
2. Which Claude account: if it is a Wawiwa work account, good; either way the data is invented and the narration says the rule.
3. Privacy in the frame: a new chat, the sidebar closed (no chat history), and her name and avatar blurred in the edit.
4. Permissions she gives once: Chrome's "Share this tab" dialog (one click), a new NotebookLM notebook in her account
   ("Use-case library (course demo)"; she can delete it after), downloading the library CSV and the recording file
   (a .webm of about 100 to 200 MB) to her Downloads folder. At the end I list the files she can delete.

## The data (all invented, from the persona cards)

**Ten pains** (check 1). The learner's own classification is fixed before Claude is asked, so the comparison is honest:

| # | Pain | Learner's category |
|---|---|---|
| 1 | Month-end close takes 14 days across three accounting systems (Sarah) | Workflow Automation |
| 2 | Paper checks still go to 30% of vendors (Sarah) | Workflow Automation |
| 3 | Henrik writes the variance commentary by hand at every close | Agents & Copilots |
| 4 | Leads arrive from 6 portals and are routed by hand (Diana) | Workflow Automation |
| 5 | The Northeast doesn't use the CRM; its leads wait 11 hours (Diana) | Process Redesign |
| 6 | Listing copy for 84 properties, written by two people (Diana) | Agents & Copilots |
| 7 | 800+ contracts in SharePoint with no metadata (Robert) | Document AI |
| 8 | 30 contracts waiting for legal review (Robert) | Process Redesign |
| 9 | Only Anita knows the Northeast portfolio (Marcus) | Agents & Copilots |
| 10 | Off-boarding is manual and leaks access across 8+ systems (Lin) | Workflow Automation |

The Boston vendor case is left out on purpose (it is the lesson's F6 decision and the module's knowledge check Q13).

**Prompt 1** (from the home practice, cut to ten): "Here are ten pains from a client engagement. Classify each into one of
five solution categories: Agents & Copilots, Workflow Automation, BI, Document AI / OCR, Process Redesign. Answer as a
table: pain number, category, one sentence of reasoning. Mark any pain where you are uncertain."
**Prompt 2**: "Here is my own classification. List only the pains where we disagree, with your reason and mine side by side."

**Check 2** (Robert's pain), typed into NotebookLM with the library CSV as its only source:
"Robert, General Counsel: 800+ contracts in SharePoint with no metadata. A manual scan every Monday. Two auto-renewals
missed, one cost $40k. He is open to metadata extraction, not to AI contract review. Find the 3 closest cases."
Expected from the library (30 cases, deck slides 7 to 11): "Contract review + clause extraction", "Contract clause
extraction & compare", "Compliance-checklist auto-fill". These three stay on screen at the stop.
After the stop: "Adapt the closest case for Robert: extract only parties, renewal dates and notice periods into a
register. No AI clause review." The answer on screen is the adapted case: contract metadata extraction into a register.
The CSV is the lesson's own library (`library/`, the "Download the list for NotebookLM" button).

**Check 3 transcript** (invented, about 120 words): a short interview excerpt with Robert Pak that contains a tenant's
full name, phone and email (PII), a refund paid to a card ending 4471 (payment data) and a vendor contract that
auto-renews for three years unless notice is given 90 days before (contract terms). All names and numbers are fictional
(555 phone numbers, an example.com email).
**Prompt 3** (slide 21 plus the home practice): "Before I make any recommendation, scan this interview transcript for
data-sensitivity concerns: personal data, health data, payment or account data, contract terms, trade secrets. Give me a
flag report as a table: the flag, the exact phrase, the sensitivity tier (Public, Internal, Confidential, Restricted), and
the control it needs."

## Script (the main session's draft, spoken wording tuned; final after the real run)

| # | Time (target) | Screen | Narration |
|---|---|---|---|
| 1 | 0:00-0:30 | A new Claude chat. Prompt 1 with the ten pains pasted and sent; the table streams in. Prompt 2 with the learner's list; Claude lists only the disagreements; hold | First check. Classify your pains yourself. Then ask Claude to classify the same list. Put both side by side, and look only at the rows where you disagree. That is calibration, not productivity. |
| 2 | 0:30-0:50 | NotebookLM: the notebook with the library CSV as its source; Robert's pain typed; "Find the 3 closest cases"; the three cases appear with citations and stay on screen | Second check. Load the use-case library into NotebookLM, and ask for the three closest cases to one pain. Here, Robert's contracts. Then adapt the closest one. Never copy it. |
| 3 | 0:50-0:52 | hold on the three cases | Which case would you adapt for Robert? |
| STOP | 0:52 (exact time from the voice) | held frame, dimmed, the pulsing "?"; the three cases still readable | |
| 4 | 0:53-0:59 | The adapt prompt typed; NotebookLM's answer: metadata extraction into a register, no clause review | The closest case, cut down to what Robert accepts. His dates go into a register, and no AI reads his clauses. |
| 5 | 0:59-1:26 | Back in Claude: the transcript pasted with Prompt 3; the flag report streams in; hold on the table | Third check. Scan an interview transcript for personal data, payment data and contract terms. You get a flag report before you recommend anything. And one rule for every AI check. Never put real client data into a consumer AI account. |
| End | 1:26-1:30 | End card (fixed layout) | |

Segment 1 is tight: 30 s for two prompts and two answers. If the real answers need longer holds, the stop moves later
(at most to about 0:58) and the new time goes to the main session.

## The stop (from the main session)
"Robert wants his renewal dates under control, and no AI clause review. Which close case do you adapt?"
Note sent to the main session: the library holds no "metadata extraction into a register" case and no "legal chatbot",
so the three cases NotebookLM shows will not match options a/b/c word for word. Suggested fix on their side: make the
question about how to adapt the closest case (a: use clause review as it is / b: keep only metadata into a register /
c: add a chatbot over all contracts).

## How it is recorded and edited (demo-screen-recording skill, method B)
Tab capture in Noy's Chrome (getDisplayMedia + MediaRecorder, started from an injected button; Noy clicks Share once),
the Claude-in-Chrome overlay removed from the page before recording, every action logged with its time; then in the
edit: constant 30 fps, cut the waiting, keep the streaming, hold on answers, draw the cursor, blur her name/avatar,
5-frame crossfades between the three checks, Laura's narration and a quiet music bed, captions, end card.
Output `assets/video/j2-v1.mp4` (+ `.en.vtt`, poster, cues), 1920x1080, under 15 MB.
