#!/usr/bin/env python3
"""The live coach's pack for this lesson, written from the lesson's own content (content/*.json): the screen notes and
the grounding pack, in Talia's words. The coach is ours, not Talia's; it is live for learners since Talia allowed it for this course (5 Dec 2026); she gets its texts.

  screen-notes.md    one bullet per screen, in the format Practice Studio reads (generator/chat_screens_from_md.py):
                     - <screen id> (<present | practice>): <what the screen shows, cut to fit> <what the coach must not give>
                     A note holds only what the learner can see on arrival: never the text under a Reveal part.
  grounding_pack.md  her goal, what the learner builds, her Learn cards mission by mission, her "Stuck?" lines, and
                     what the coach never gives. Nothing here is written by us except the section names and the rules
                     of the coach.

Usage, from the lesson folder: python3 planning/coach-notes.py "<Practice Studio>/drafts/aiid-l0N-coach"
"""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
CFG = json.load(open(os.path.join(HERE, 'lesson.json'), encoding='utf-8'))
C = json.load(open(os.path.join(HERE, '..', CFG['content']), encoding='utf-8'))
TYPE = {'hello': 'present', 'idea': 'present', 'practice': 'practice'}
MAX = 700
CH = {c['id']: c['title'] for c in C['chapters']}
plain = lambda r: r if isinstance(r, str) else ''.join(x['t'] for x in r)
one = lambda t: re.sub(r'\s+', ' ', t).strip()
NAME = 'AI in Data, Lesson %d' % CFG['n']
FOLDER = os.path.basename(os.path.dirname(HERE))


def said(b):
    """(what the learner sees in this block, what the coach must not give)"""
    t = b['type']
    if t == 'p':
        return plain(b['text']), ''
    if t == 'list':
        return ' '.join('%s%s' % ('%d. ' % (i + 1) if b.get('ordered') else '', plain(x)) for i, x in enumerate(b['items'])), ''
    if t == 'turn':
        who = b.get('label') or {'you': 'The prompt sent', 'ai': 'The AI answered', 'fix': 'The fix'}[b['kind']]
        return '[%s: %s]' % (who, plain(b['text'])), ''
    if t == 'prompt':
        return 'An AI prompt the learner opens and copies ("%s").' % b['label'], ''
    if t == 'card':
        return '%s: %s' % (b['tag'], plain(b['text'])), ''
    if t == 'box':
        inner = [said(x)[0] for x in b['blocks']]
        return ' '.join(x for x in [b.get('title', '') + (':' if b.get('title') else '')] + inner if x), ' '.join(dict.fromkeys(g for g in (said(x)[1] for x in b['blocks']) if g))
    if t == 'table':
        return '[A table: %s; %d rows]' % (', '.join(b['head']), len(b['rows'])), ''
    if t == 'pre':
        return plain(b['text']), ''
    if t == 'cards':
        return ' '.join('%s: %s' % (c['title'], plain(c['text'])) for c in b['items']), ''
    if t == 'reveal' and b.get('q'):
        return '%s%s A closed answer the learner can open ("%s").' % ((b['tag'] + ': ') if b.get('tag') else '', plain(b['q']), b['summary']), 'Do not give what is under "%s"; the learner answers first and opens it to compare.' % b['summary']
    if t == 'svg':
        return '[A diagram: %s]' % b['alt'], ''
    if t == 'reveal':
        return 'A closed part the learner can open ("%s").' % b['summary'], 'Do not give what is under "%s"; the learner tries first and opens it to compare.' % b['summary']
    if t == 'files':
        g = [f['name'] for f in b['items'] if f.get('game')]
        return ('The game opens inside the lesson.' if g else ''), ('Do not give the answer of a case in the game.' if g else '')
    return '', ''


out = sys.argv[1]
os.makedirs(out, exist_ok=True)
lines = ['# Screen notes: %s (version B on the self-study kit)' % NAME, '',
         'Live for learners (Talia allowed the coach for this course, 5 Dec 2026; Dor approved this lesson 6 Dec). Written by wawiwa-activities/ai-in-data/%s/planning/coach-notes.py from the lesson\'s content: what each screen shows, in the words of Talia\'s Mission Guide, and what the coach must not give. Never an answer key.' % FOLDER, '']
for s in C['screens']:
    tpl, kind = s['template'], TYPE[s['coach']['kind']]
    head = s.get('instruction', '')
    body, guard = [], []
    if tpl == 'gPage' and not CH[s['chapter']].endswith(head):
        head = CH[s['chapter']] + ' · ' + head
    elif tpl == 'gPage':
        head = CH[s['chapter']]
    if tpl == 'title':
        body = [s['sub'] + '.', 'The lesson opener.']
    elif tpl == 'opener':
        body = ['The opening screen of this section (%s). %s' % (CH[s['chapter']], s.get('lead') or '')]
    elif tpl == 'video':
        body = ['An optional film (%s). %s' % (CH[s['chapter']], s['title'])]
    elif tpl == 'gQuiz':
        head = CH[s['chapter']] + ' · ' + (s.get('eyebrow') or head)
        body = ['A question: %s Options: %s.' % (s['question'], '; '.join(o['label'] for o in s['options']))]
        guard = ['Do not say which option is right and do not give the feedback; ask one question that helps the learner decide.']
    else:
        for b in s['blocks']:
            t, g = said(b)
            if t:
                body.append(t)
            if g and g not in guard:
                guard.append(g)
        if s['coach']['kind'] == 'practice' and not guard:
            guard = ['Do not do the task for the learner or give the expected result; point to the idea or the step that helps.']
    tail = one(' '.join(guard))
    text = one('%s. %s' % (head.rstrip('.'), ' '.join(body)))
    room = MAX - len(tail) - 1
    if len(text) > room:
        text = text[:room - 4].rsplit(' ', 1)[0] + ' ...'
    note = one(text + ' ' + tail)
    assert len(note) <= MAX and '\n' not in note, s['id']
    lines.append('- %s (%s): %s' % (s['id'], kind, note))
open(os.path.join(out, 'screen-notes.md'), 'w', encoding='utf-8').write('\n'.join(lines) + '\n')
print('%d screen notes into %s/screen-notes.md (longest %d characters)' % (len(C['screens']), out, max(len(x) for x in lines)))

# ---------------------------------------------------------------- the grounding pack, in her words
title = next(s for s in C['screens'] if s['template'] == 'title')
G = ['# Grounding pack: %s self-study coach' % NAME, '',
     'Live for learners (Talia allowed the coach for this course, 5 Dec 2026; she gets its texts). Source: Talia\'s Lesson %d Mission Guide, in her words (written by wawiwa-activities/ai-in-data/%s/planning/coach-notes.py from the lesson\'s content). The coach reasons only from this pack and the current screen\'s note. Wawiwa IP only: never add learner text here. Sent with every call.' % (CFG['n'], FOLDER), '',
     '## The lesson', title['instruction'] + '. ' + title['kicker'] + '.', '']
by_ch = {c['id']: [s for s in C['screens'] if s['chapter'] == c['id'] and s['template'] == 'gPage'] for c in C['chapters']}
first = C['chapters'][0]['id']
G += ['## %s (her opening text)' % C['chapters'][0]['title']]
for s in by_ch[first]:
    for b in s['blocks']:
        if b['type'] == 'p' and not b.get('kind'):
            G.append('- ' + one(plain(b['text'])))
G.append('')
stuck = []
for c in C['chapters'][1:]:
    cards, plainp = [], []
    for s in by_ch[c['id']]:
        for b in s['blocks']:
            if b['type'] == 'cards':
                cards += ['- %s: %s' % (x['title'], one(plain(x['text']))) for x in b['items']]
            if b['type'] == 'p' and b.get('kind') == 'stuck':
                stuck.append('- %s: %s' % (c['title'], one(plain(b['text']))))
            if b['type'] == 'p' and not b.get('kind') and s.get('tone') == 'dark':
                plainp.append(one(plain(b['text'])))
        if plainp and s.get('tone') == 'dark':
            # (a key-idea page: its heading and its lines on one line; Lesson 14's Learn cards are such pages)
            cards.append('- %s: %s' % (s['instruction'], ' '.join(plainp)) if s['instruction'] != c['title'] else '- ' + ' '.join(plainp))
            plainp = []
    if cards:
        G += ['## %s' % c['title']] + cards + ['']
G += ['## When the learner is stuck (the guide\'s own "Stuck?" lines)'] + stuck + ['']
G += ['## What the coach never gives',
      'Which option of a question is right, and its feedback; what stands under a closed part of the guide (an answer to compare, a check of the result, a model answer, the diagnosis of a real run); the answer of a case in the game; and the learner\'s own decisions. The learner tries first and opens the Reveal to compare; the coach points to the idea or the question that helps.', '',
      '## The learner\'s own data and data safety',
      'Roles, not names. No real names, identifiers or specific internal policy; a generalized version only. Everything in the lesson is made up, and real personal data never goes into an assistant.', '',
      '## Coaching voice',
      'One to two sentences, at most about 35 words. Plain, warm, ends with a question when useful. No em dashes. Never gives the answer on practice screens.', '']
open(os.path.join(out, 'grounding_pack.md'), 'w', encoding='utf-8').write('\n'.join(G))
print('grounding pack: %d lines, %d characters into %s/grounding_pack.md' % (len(G), len('\n'.join(G)), out))

# the lesson map (Maricopa final fixes, 6 Dec 2026): where each part of the lesson comes, in her words, so the coach can
# say "not on this screen, it comes in M10" instead of "the lesson does not use it" (wawiwa-activities/tools/aiid-lesson-map.py)
import subprocess
subprocess.run([sys.executable, os.path.join(HERE, '..', '..', '..', 'tools', 'aiid-lesson-map.py'), os.path.dirname(HERE),
                '--into', os.path.join(out, 'grounding_pack.md')], check=True)
