#!/usr/bin/env python3
"""Writes ai-in-data/AIID-coach-pack-for-Talia.md (and a .docx copy) from the live coach packs, word for word.

Talia (her email of 5 Dec 2026) allowed the coach for learners and asked for its texts and instructions, the model it
runs on, and what happens to what a learner types. Nothing here is retyped: every coach text is read from the files the
coach is built from (Practice Studio activities/aiid-l0N-coach: coach_prompts.md, grounding_pack.md, activity.json) and
from each lesson's offline tips (wawiwa-activities/ai-in-data/ai-in-data-l0N-selfstudy-kit: planning/coach.json and
content/l0N.json). The model and the caps are the values read from the live Worker on 6 Dec 2026 (MODEL below).

Usage, from the repo root:  python3 tools/make-aiid-coach-pack.py [<docx output path>]
"""
import json, os, re, sys
from collections import OrderedDict

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PS = '/Volumes/WawiwaPRO-G40/Wawiwa/Practice Studio'
OUT_MD = os.path.join(REPO, 'ai-in-data', 'AIID-coach-pack-for-Talia.md')
LESSONS = [4, 6, 8, 10, 12, 14]   # (10, 12, 14 added 6 Dec 2026, Phase 3 of the handoff)

# Read from the live Worker on 6 Dec 2026 with `wrangler deployments list` and `wrangler versions view` (read only):
# the deployment in force is version 2b349d20-aa31-483a-9171-558d5bbe851a (uploaded 22 Nov 2026).
MODEL = OrderedDict([
    ('Provider', 'Anthropic (Messages API), `LLM_PROVIDER = anthropic`, `LLM_BASE_URL = https://api.anthropic.com`'),
    ('Model', '`claude-opus-4-8` (`LLM_MODEL`). The coach pages ask for no other model, so every call uses this one.'),
    ('Models a page could ask for', '`claude-opus-4-8, claude-sonnet-5, claude-haiku-4-5` (`ALLOWED_MODELS`); not used by these pages'),
    ('Longest answer', '300 tokens per answer (`MAX_OUTPUT_TOKENS`), about 200 words; the prompt asks for at most 35 words'),
    ('Largest request', '60,000 characters (`MAX_INPUT_CHARS`)'),
    ('Per learner session', '60,000 tokens (`SESSION_TOKEN_CAP`), then the coach answers with offline tips only'),
    ('Pages allowed to call it', '`https://dory-ship-it.github.io` only (`ALLOWED_ORIGIN`)'),
    ('Test mode', 'off (`MOCK_MODE = false`)'),
    ('Version in force', '2b349d20-aa31-483a-9171-558d5bbe851a, deployed 22 Nov 2026 (read 6 Dec 2026)'),
])


def read(p):
    return open(p, encoding='utf-8').read()


def section(md, start, stop=r'^---\s*$'):
    lines, on = [], False
    for l in md.split('\n'):
        if re.match(start, l):
            on = True
            continue
        if on and re.match(stop, l):
            break
        if on:
            lines.append(l)
    return '\n'.join(lines).strip()


def unquote(block):
    return '\n'.join(re.sub(r'^> ?', '', l) for l in block.split('\n')).strip()


def fence(text):
    return '```text\n' + text.rstrip('\n') + '\n```'


L = []
L.append('# The AI coach in AI in Data, Lessons 4, 6, 8, 10, 12 and 14: its texts, its model, and what happens to what a learner types')
L.append('')
L.append('For Talia. Written 6 Dec 2026 by Claude for Dor, in answer to your email of 5 Dec (Lessons 10, 12 and 14 added the same day, when their version B was built). Every coach text below is copied from the files the coach is built from, word for word (by `wawiwa-activities/tools/make-aiid-coach-pack.py`). Anything not measured is marked **not measured**.')
L.append('')
L.append('## בעברית בקצרה (לדור)')
L.append('')
L.append('- זה הקובץ לטליה: כל הטקסטים של המאמן בשיעורים 4, 6, 8, 10, 12 ו־14 (גרסה ב), מילה במילה, המודל שעליו הוא רץ כפי שנקרא מה־Worker החי ב־6 בדצמבר, ומה קורה למה שסטודנט מקליד.')
L.append('- המודל: claude-opus-4-8 של Anthropic. נקרא מהגרסה החיה של ה־Worker, לא מהזיכרון.')
L.append('- מה שסטודנט מקליד: נבדק בדפדפן, הודעה עם שם, מייל, טלפון, מספר זהות, כתובת או תאריך לידה לא נשלחת בכלל; מספרים ארוכים ומיילים נמחקים לפני השליחה; ה־Worker מוחק שוב; אצלנו לא נשמר כלום; Anthropic מתחייבת בכתב לא לאמן על המידע.')
L.append('- תיקון מ־6 בדצמבר: המאמן בשיעור 14 אמר שהמונח Escalate לא קיים בשיעור, למרות שהמשחק במשימה 10 נקרא Release, Hold or Escalate. עכשיו הוא יודע שהוא רואה רק את המסך הנוכחי, ויש לו מפה של השיעור במילים של טליה.')
L.append('- פתוח אצלך לפי המדיניות: חלון השמירה של Anthropic ל־API (לא נקבע), והודעה של 30 יום למכללה.')
L.append('')
L.append('## 1. What the coach is')
L.append('')
L.append('The round button with the robot in the lesson\'s top bar opens a small chat panel beside the lesson. A learner may ask a question about the screen in front of them, or press one of the suggested questions. The coach answers in one or two short sentences. It is not part of your guide and nothing of it shows inside your pages. It knows only three things: its instructions (the system prompt), a summary of your lesson in your words (the grounding pack, which ends with a lesson map: your mission titles, part names, Learn card titles and game titles, so the coach knows where each part comes), and a note about the screen the learner is on (the screen note). It never sees the learner\'s workbook, answers in the lesson, or earlier screens.')
L.append('')
L.append('**Changed on 6 Dec 2026, before the course went to Maricopa.** On the Lesson 14 start screen a learner asked about Hold and Escalate, and the coach answered that Escalate is not a term used in the lesson, though Mission 10 holds your game "Release, Hold or Escalate". It only had the start screen\'s note. Two changes, in all six lessons: the system prompt now says the coach sees only the current screen, and when something is not there it says so and names where it comes, and never says the lesson does not use it; and the grounding pack now ends with the lesson map described above.')
L.append('')
L.append('If the live coach does not answer (no network, the session limit reached, an error), the panel shows a short offline tip instead. The offline tips are listed per lesson below.')
L.append('')
L.append('## 2. The model it runs on (read from the live Worker, 6 Dec 2026)')
L.append('')
L.append('The coach does not call the AI provider from the learner\'s browser. It calls Wawiwa\'s own relay (a Cloudflare Worker, `practice-studio-proxy`), which holds the company key and forwards the request. These are the values of the version of that relay in force on 6 Dec 2026, read from Cloudflare, not from a document:')
L.append('')
L.append('| Setting | Value |')
L.append('|---|---|')
L += ['| %s | %s |' % kv for kv in MODEL.items()]
L.append('')
L.append('## 3. What happens to what a learner types (for example, pasted data)')
L.append('')
L.append('1. **The box takes at most 300 characters.** Anything longer, for example a pasted block of rows, is cut at 300 characters by the browser before anything else happens.')
L.append('2. **A message with personal details is not sent at all.** In the learner\'s browser, before any network call, the coach checks the question for an email address, a government ID number, a phone or ID number, a street address, a postal code, a person\'s name, or a date of birth. If it finds one, nothing leaves the page: the learner sees "Not sent: your message looks like it contains ... Nothing left this page. Use the role or category instead", and asks again. This check is the same in every Wawiwa activity and an activity cannot switch it off.')
L.append('3. **What is sent, when it is sent.** The question (at most 300 characters), the screen note of the screen the learner is on, the learner\'s previous question and the coach\'s answer on the same screen (only the last one; the conversation starts over on every new screen), plus the fixed system prompt and grounding pack below. No name, login, email, student number, course record, or anything the learner typed into the lesson itself. Before sending, the browser also removes email addresses, ID-shaped numbers, street addresses, postcodes, phone-shaped numbers, any run of 9 or more digits, and key-like strings (dates and simple decimals are kept).')
L.append('4. **The relay removes them again.** The Worker runs the same removal a second time, so a changed page could not pass them on. It forwards only the prompt, the grounding pack and the call; it does not forward the learner\'s IP address, browser headers or cookies, and does not read the IP address. (From the relay\'s source file, `Practice Studio/proxy/worker.js`. That the deployed version runs exactly that file: **not checked**; the deployed version is of 22 Nov 2026.)')
L.append('5. **What Wawiwa keeps: nothing.** The relay has no database or storage of any kind (the live version has none attached: checked 6 Dec 2026), and the coach page stores nothing in the browser and sends nothing to the LMS. The relay\'s logging is off in its configuration file and was found and switched off in the Cloudflare dashboard on 28 Oct 2026; **not checked again on 6 Dec 2026**.')
L.append('6. **The provider (Anthropic).** The request is processed by Anthropic under its commercial terms with a data processing agreement. Anthropic confirmed in writing (9 Aug 2026) that it does not train its models on this data. How long Anthropic keeps API requests: **not set by Wawiwa yet** (an open item of Wawiwa\'s policy, owned by Dor). We do not claim "zero retention": Anthropic does not offer it on this plan.')
L.append('7. **What the learner sees about it.** Under the box: "Don\'t share personal info. The coach can make mistakes."')
L.append('')
L.append('**Not measured:** a real learner conversation on the live address for Lessons 6, 8, 10, 12 and 14 (Lesson 4 was tried once on 3 Dec 2026: the coach gave a clue, not the answer); how often the coach is used; what each conversation costs.')
L.append('')
L.append('## 4. The texts, lesson by lesson')
L.append('')
L.append('For each lesson: (a) the system prompt, sent with every question; (b) the call, the frame each question is sent in; (c) the grounding pack, sent with every question; (d) the coach panel\'s own texts; (e) the screen notes, one per screen; (f) the offline tips. Only (d) and (f) are shown to the learner as they are; (a), (b), (c) and (e) are instructions to the model, which the learner never sees.')
L.append('')

for n in LESSONS:
    pack = os.path.join(PS, 'activities', 'aiid-l%02d-coach' % n)
    kit = os.path.join(REPO, 'ai-in-data', 'ai-in-data-l%02d-selfstudy-kit' % n)
    prompts = read(os.path.join(pack, 'coach_prompts.md'))
    grounding = read(os.path.join(pack, 'grounding_pack.md'))
    A = json.load(open(os.path.join(pack, 'activity.json'), encoding='utf-8'))
    C = json.load(open(os.path.join(kit, 'content', 'l%02d.json' % n), encoding='utf-8'))
    tips = json.load(open(os.path.join(kit, 'planning', 'coach.json'), encoding='utf-8'))
    chat = A['chat']
    system = unquote(section(prompts, r'^## System prompt'))
    call = unquote(section(prompts, r'^## Chat call', stop=r'^## '))
    call = '\n'.join(l for l in call.split('\n') if not l.startswith('Placeholders'))
    L.append('### Lesson %d: %s' % (n, A['meta']['title'].split(' · ', 1)[-1]))
    L.append('')
    L.append('Live coach page: %s (Practice Studio pack `aiid-l%02d-coach`). Screens: %d.' % (tips['url'], n, len(chat['screens'])))
    L.append('')
    L.append('#### (a) System prompt (sent with every question)')
    L.append('')
    L.append(fence(system))
    L.append('')
    L.append('#### (b) The call (each question is sent in this frame; the words in braces are filled in by the page)')
    L.append('')
    L.append(fence(call.strip()))
    L.append('')
    L.append('#### (c) Grounding pack (sent with every question)')
    L.append('')
    L.append(fence(grounding.strip()))
    L.append('')
    L.append('#### (d) The coach panel\'s own texts (shown to the learner)')
    L.append('')
    L.append('| Where | Text |')
    L.append('|---|---|')
    for k, v in chat['ui'].items():
        if k in ('blocked_case', 'locked_line'):
            continue  # (no case or locked screen in this lesson: never shown)
        L.append('| %s | %s |' % (k, v.replace('|', '\\|')))
    types_used = {v['type'] for k, v in (chat['screens'].items() if isinstance(chat['screens'], dict) else chat['screens'])}
    for kind, o in chat['openings'].items():
        if kind not in types_used:
            continue  # (a type no screen of this lesson has: never shown)
        L.append('| opening line, %s screens | %s |' % (kind, o['line']))
        if o.get('chips'):
            L.append('| suggested questions, %s screens | %s |' % (kind, ' / '.join(o['chips'])))
    L.append('')
    used = sorted({s['coach']['kind'] for s in C['screens']})
    L.append('This lesson uses the screen types: %s ("present" for a page to read, "practice" for a page the learner works on). On a practice screen the coach never gives the answer.' % ', '.join(
        sorted({v['type'] for k, v in (chat['screens'].items() if isinstance(chat['screens'], dict) else chat['screens'])})))
    L.append('')
    L.append('#### (e) Screen notes (one per screen, sent with each question on that screen)')
    L.append('')
    rows = chat['screens'].items() if isinstance(chat['screens'], dict) else chat['screens']
    L.append(fence('\n\n'.join('%s (%s): %s' % (sid, v['type'], v['note']) for sid, v in rows)))
    L.append('')
    L.append('#### (f) Offline tips (shown when the live coach does not answer)')
    L.append('')
    count = {}
    for s in C['screens']:
        t = s['coach'].get('tip')
        count[t] = count.get(t, 0) + 1
    L.append('| Tip | Screens |')
    L.append('|---|---|')
    for k, v in tips['tips'].items():
        if count.get(v):
            L.append('| %s | %d |' % (v, count[v]))
    L.append('')

L.append('## 5. How to change something')
L.append('')
L.append('Send Dor the lesson, the part (a to f) and the new wording. A change is rebuilt and live within the day (after Dor publishes it). The rules on personal data in (a) stay as they are: they are a condition of Wawiwa\'s approval to run a live coach.')
L.append('')
open(OUT_MD, 'w', encoding='utf-8').write('\n'.join(L))
print('wrote %s (%d lines, %d characters)' % (OUT_MD, len(L), len('\n'.join(L))))

# ---------------------------------------------------------------- the .docx copy
if len(sys.argv) > 1:
    from docx import Document
    from docx.shared import Pt
    from docx.enum.text import WD_ALIGN_PARAGRAPH
    from docx.oxml.ns import qn
    doc = Document()
    doc.styles['Normal'].font.name = 'Calibri'
    doc.styles['Normal'].font.size = Pt(10.5)

    def inline(p, text):
        for part in re.split(r'(\*\*[^*]+\*\*|`[^`]+`)', text):
            if part.startswith('**') and part.endswith('**'):
                p.add_run(part[2:-2]).bold = True
            elif part.startswith('`') and part.endswith('`'):
                r = p.add_run(part[1:-1])
                r.font.name = 'Consolas'
            elif part:
                p.add_run(part)

    lines = '\n'.join(L).split('\n')
    i = 0
    while i < len(lines):
        l = lines[i]
        if l.startswith('```'):
            j = i + 1
            buf = []
            while not lines[j].startswith('```'):
                buf.append(lines[j])
                j += 1
            for b in buf:
                p = doc.add_paragraph()
                p.paragraph_format.space_after = Pt(0)
                r = p.add_run(b)
                r.font.name = 'Consolas'
                r.font.size = Pt(8.5)
            i = j + 1
            continue
        if l.startswith('|'):
            rows = []
            while i < len(lines) and lines[i].startswith('|'):
                if not re.match(r'^\|[-| ]+\|$', lines[i]):
                    rows.append([c.strip().replace('\\|', '|') for c in re.split(r'(?<!\\)\|', lines[i].strip())[1:-1]])
                i += 1
            t = doc.add_table(rows=len(rows), cols=len(rows[0]))
            t.style = 'Table Grid'
            for r, row in enumerate(rows):
                for c, cell in enumerate(row):
                    inline(t.cell(r, c).paragraphs[0], cell)
                    if r == 0:
                        for run in t.cell(r, c).paragraphs[0].runs:
                            run.bold = True
            continue
        m = re.match(r'^(#{1,4}) (.*)', l)
        if m:
            doc.add_heading(m.group(2), level=len(m.group(1)) - (0 if len(m.group(1)) == 1 else 0))
        elif re.match(r'^\d+\. ', l):
            inline(doc.add_paragraph(style='List Number'), re.sub(r'^\d+\. ', '', l))
        elif l.startswith('- '):
            p = doc.add_paragraph(style='List Bullet')
            inline(p, l[2:])
            if re.search(r'[֐-׿]', l):
                p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
                p.paragraph_format.element.get_or_add_pPr().append(p.paragraph_format.element.makeelement(qn('w:bidi'), {}))
        elif l.strip():
            inline(doc.add_paragraph(), l)
        i += 1
    doc.save(sys.argv[1])
    print('wrote', sys.argv[1])
