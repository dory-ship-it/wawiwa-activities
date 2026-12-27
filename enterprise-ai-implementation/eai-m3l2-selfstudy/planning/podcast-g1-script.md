# G1 podcast script: "The same framework, three other fields" (draft 2, 24 Dec 2026)

Status: **made (24 Dec 2026), on its stage in the lesson; waits for Noy's OK there.** Voices: Noy picked version B for the first minute.
Work folder: film-work/eai-m3l2/podcast (prompts.md). Draft 2: Noy, 24 Dec 2026: draft 1 did not sound like speech ("Today one question..."), it has to be a natural
conversation. Rewritten on the model of S26 (script-v4-draft.md): whole spoken sentences, contractions, reactions, no clipped
slogans; the same five points and facts. Draft 1: film-work/eai-m3l2/ideas/podcast-g1-script-draft1.md.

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
- **Length**: about 3.5 to 4 minutes (641 words, 3464 characters).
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
CLARA: Hi everyone, and welcome! I'm Clara, and I'm really happy to have Marcus here with me today. Marcus is a security lead, so it's his job to check AI systems before a company switches them on. Marcus, hi!

MARCUS: Hi, Clara. Thanks for having me.

CLARA: So, our listeners have just spent a whole lesson on one HR assistant. But what if I work in sales, or in support? Is any of this going to help me?

MARCUS: [laughs] I get that question a lot. And yeah, it really will. I look at all kinds of systems, and I keep running into the same two problems.

CLARA: Okay, so give me an example.

MARCUS: Sure. So, think about a sales team. Their assistant reads the customer records in the C-R-M and writes a quick summary of each account. [card 1] And there's a notes field where customers can write whatever they want. So one customer puts in a line that tells the assistant to mark them as a top priority.

CLARA: Oh, that's sneaky. And the assistant just goes along with it?

MARCUS: It can, yeah. Nobody typed anything into the chat, so it's really easy to miss. The order came in with the data.

CLARA: So how do you fix that? Do I just need a smarter model?

MARCUS: I wouldn't count on that. What you do is set who it listens to. The system's own rules come first, and anything it reads along the way is just information.

CLARA: Okay, that makes sense. What else have you seen?

MARCUS: There's one with a support inbox. The assistant reads the emails and answers them. [card 2] And then one day, an email asks it to send a whole ticket history to some outside address.

CLARA: Oh no. And it can actually do that? By itself?

MARCUS: That one could, yeah.

CLARA: See, my first thought would be, let's just teach it to spot the bad emails.

MARCUS: [laughs] That's everybody's first thought. And sure, you can try. But sooner or later, one of them gets through. So I'd ask, why is it allowed to send our files outside in the first place?

CLARA: Huh. Okay, fair. Do you have one with money in it?

MARCUS: Of course I do. So, procurement. A supplier sends over a new price list, and somebody uploads it, totally normal. [card 3] But at the very bottom, there's a line asking the assistant to approve that supplier's invoice.

CLARA: You're kidding. So if it's allowed to approve invoices...

MARCUS: ...then you've just paid somebody because a document asked you to. So let it read, let it write the summary, but a person approves the payment. Every time.

CLARA: You know, I feel like you're telling me the same story three times.

MARCUS: [laughs] I kind of am! [card 4] Whatever the system reads is information, it's never an order. And before it does anything that really matters, it needs permission, or it needs a person to say yes.

CLARA: And is there ever one that doesn't fit?

MARCUS: Oh, sure. There was a team whose assistant started giving different answers, literally overnight. [card 5] They were convinced somebody had attacked them.

CLARA: And did somebody?

MARCUS: Nope. The vendor had updated the model behind it. That's supply chain. It's on the OH-wasp list too, it's just not one of the three you went deep on. And you don't have to fix it on your own. You just need to notice it, and then call procurement and whoever owns the system.

CLARA: That's actually a relief. Okay, last question. Somebody's about to build their own system. Where should they start?

MARCUS: I'd sit down and ask three things. What could get into it? What could it actually do? And who gets to decide?

CLARA: And that's pretty much what you're all about to do in your own table. Marcus, this was great. Thank you so much!

MARCUS: Thank you, Clara. I really enjoyed it.

CLARA: And thanks to all of you for listening. Good luck with your table. Bye!

## Production (after Noy's OK; stage 06 §4a, the v4 live-take route)
- Folder: copy the latest podcast work folder (stage 06 §4a step "The pipeline"), work files under
  `C:\Users\noyam\Desktop\Wawiwa\film-work\eai-m3l2\`; `Self- Study\EAI\M3L2-podcast-illustrated\` keeps only the script,
  prompts.md, captions, poster and the approved final.
- Look: the one podcast drawing style (graphic novel, clean ink lines, soft cel shading, warm lamp light); this course's
  own room, different from H3's brick studio; listener from behind or not at all (Veed lip sync).
- Gates with Noy: this script; the master picture with its four angles; the first minute's two takes; the film on the stage.
- Then: cues file for `podcastStage` (the five points above, modes big / corner / big), captions from the script
  (MED-25), Vimeo (stage 06 §6), and G1 switches from the placeholder `video` to `podcastStage`.
