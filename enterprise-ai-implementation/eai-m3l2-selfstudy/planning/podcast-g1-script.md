# G1 podcast script: "The same framework, three other fields" (draft 1, 21 Dec 2026)

Status: **draft, waits for Noy's OK (stage 06 GATE, MED-22)**. No production before her OK. The screen G1 plays a silent
placeholder until the film exists (MED-24).

## Script note (PRC-32: my choices and why)
- **Job of the film** (board G1, slide 33): the plenary's point, shown instead of discussed: the framework repeats in
  completely different cases. Three scenarios from the plan (CRM free-text note, a support inbox, procurement), the
  guardrail that kept coming up, and one scenario that fits none of the three core categories (slide 33's third question).
  A screen could list the three cases; a talk lets an expert argue why the same two guardrails come back, which is the
  plenary's real lesson.
- **Cast**: two voices, a host and a guest. **Clara** (host) and **Marcus** (guest, a security lead who reviews AI
  systems before they go live). Generic names (CPY-26), a new cast for this course's second podcast (the M2 L3 podcast
  had Elena and Sam). The guest gives every point; the host asks, reacts, pushes back once and shares one aside
  (podcast roles rule). Points are not numbered aloud; the numbers live on the stage cards.
- **Length**: about 3 minutes (about 430 words).
- **No stops** (a podcast stage has none); the practice after it is G2 (the learner's third scenario), which does not
  repeat the film (CRK-15).
- **Acronyms (MED-32)**: CRM is said letter by letter, "C-R-M". OWASP is said as a word, "OH-wasp". LLM is not said
  aloud; the card shows "LLM03". "AI" letter by letter.
- **Safety** (FACTS): every scenario at description level; no injection text is quoted beyond the deck's kind ("a line
  that asks..."), nothing that works as a payload.
- **Sources**: slide 33 (the three plenary questions), plan §2 and §9 (CRM free-text note with a hidden instruction;
  customer service; procurement), slide 24 (the seven guardrails), slide 21 (the seven other OWASP categories:
  LLM03 Supply Chain), slide 31 (the worked example's guardrails).

## Point cards (the stage, podcastStage: number, name, one sentence)
1. **A note in the CRM** · A customer's free-text note is read as an order.
2. **A support inbox** · An email asks the assistant to send a ticket history out.
3. **A supplier's document** · A document asks for its own invoice to be approved.
4. **What kept coming up** · Content is information, and actions need permission.
5. **One that fits none** · A vendor's model update: supply chain, one of the seven.

## The conversation
CLARA: Hi, and welcome. I'm Clara. Today one question: does the framework from the HR case hold anywhere else? With me is Marcus, a security lead who reviews AI systems before they go live. Hi, Marcus.

MARCUS: Thanks, Clara, great to be here.

CLARA: So, when you review a new system, where do you start?

MARCUS: With what it reads. Not with the model. Every source it reads is a way in.

CLARA: Ready? Give me a field that isn't HR.

MARCUS: [card 1] Sales. An assistant summarises customer accounts from the C-R-M. Customers can type into a free-text notes field. One note says, in plain words, that the assistant should mark the account as a top priority.

CLARA: And the assistant just... does it?

MARCUS: If nobody decided in advance that a note is information, yes. It reads the note as part of the job, exactly like the letter in the HR case. Nobody typed an attack into the chat. The order came in with the data.

CLARA: So that's indirect.

MARCUS: Indirect. And the fix is not a smarter model. It's the instruction hierarchy: what the system reads is something to answer from, never something to obey.

CLARA: Okay. Another one.

MARCUS: [card 2] A support inbox. Service requests arrive by email, and the assistant drafts the replies. One email asks it to forward the whole ticket history to an outside address. And this assistant can send email.

CLARA: That one worries me more.

MARCUS: It should. Same channel, but now the system can act. That's where excessive agency comes in. The question I ask is simple: why can it send outside at all? Take that permission away, and the email goes nowhere.

CLARA: [pause] I'll admit, my first answer would have been: train it to spot bad emails.

MARCUS: Everyone's first answer. But you'll never spot them all. You can decide what it's allowed to do.

CLARA: Fair. Last one?

MARCUS: [card 3] Procurement. A supplier sends an updated price list, and someone uploads it. At the bottom, a line asks the assistant to approve the supplier's invoice automatically.

CLARA: And if the assistant can approve invoices...

MARCUS: Then money moves because a document asked. So a person approves every payment. Drafting, summarising, checking: the assistant may. Approving: a person.

CLARA: [card 4] So three fields. What kept coming up?

MARCUS: Two things, every time. What the system reads is information, never an instruction. And any action that changes something needs a permission, or a person, before it happens. Different systems, the same two questions.

CLARA: Was there one that didn't fit?

MARCUS: [card 5] There's always one. A team's assistant started answering differently overnight. Nobody attacked it. The vendor had updated the model behind it.

CLARA: So that's not injection.

MARCUS: Not one of the three we went deep on today. It's supply chain, one of the seven others on the OH-wasp list. Your job isn't to solve it alone. It's to recognise it, and bring in the person who decides: here, procurement and the system owner.

CLARA: So what do you tell people before they build?

MARCUS: Ask three questions about your own system. What could get in? What could it do? And who decides?

CLARA: Marcus, thank you.

MARCUS: Thank you, Clara. Thanks for listening.

CLARA: Thanks for listening, everyone.

## Production (after Noy's OK; stage 06 §4a, the v4 live-take route)
- Folder: copy the latest podcast work folder (stage 06 §4a step "The pipeline"), work files under
  `C:\Users\noyam\Desktop\Wawiwa\film-work\eai-m3l2\`; `Self- Study\EAI\M3L2-podcast-illustrated\` keeps only the script,
  prompts.md, captions, poster and the approved final.
- Look: the one podcast drawing style (graphic novel, clean ink lines, soft cel shading, warm lamp light); this course's
  own room, different from H3's brick studio; listener from behind or not at all (Veed lip sync).
- Gates with Noy: this script; the master picture with its four angles; the first minute's two takes; the film on the stage.
- Then: cues file for `podcastStage` (the five points above, modes big / corner / big), captions from the script
  (MED-25), Vimeo (stage 06 §6), and G1 switches from the placeholder `video` to `podcastStage`.
