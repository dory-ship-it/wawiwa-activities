#!/usr/bin/env python3
"""The live coach's screen notes for this lesson, written from the lesson's own content (content/l04.json).

One bullet per screen, in the format Practice Studio reads (generator/chat_screens_from_md.py):
  - <screen id> (<present | practice>): <what the screen shows, in Talia's words, cut to fit> <what the coach must not give>
A note holds only what the learner can see on arrival: never the right option of a question, a count, the class of a
change, or the text under "Compare with the expected answer". The coach is a test (Dor, 3 Dec 2026), not Talia's.

Usage: python3 planning/coach-notes.py "<Practice Studio>/drafts/aiid-l04-coach/screen-notes.md"
"""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
C = json.load(open(os.path.join(HERE, '..', 'content', 'l04.json'), encoding='utf-8'))
TYPE = {'hello': 'present', 'idea': 'present', 'practice': 'practice'}
MAX = 700
CH = {c['id']: c['title'] for c in C['chapters']}
plain = lambda r: r if isinstance(r, str) else ''.join(x['t'] for x in r)
one = lambda t: re.sub(r'\s+', ' ', t).strip()


def said(b):
    """(what the learner sees in this block, what the coach must not give)"""
    t = b['type']
    if t in ('p', 'rule'):
        return plain(b['text']), ''
    if t == 'list':
        return ' '.join('%s%s' % ('%d. ' % (i + 1) if b.get('ordered') else '', plain(x)) for i, x in enumerate(b['items'])), ''
    if t == 'table':
        return ' '.join('%s: %s.' % (r[0], ' / '.join(r[1:]).rstrip('.')) for r in b['rows']), ''
    if t == 'pre':
        return '[%s %s]' % (b['label'].rstrip(':.'), 'A prompt the learner copies.' if b['kind'] == 'prompt' else 'A real reply, shown as it was.'), ''
    if t == 'reveal':
        return 'Pause question: %s' % plain(b['q']), 'Do not give the expected answer of the pause question; the learner opens it to compare.'
    if t == 'checks':
        return 'A list to tick, no score: ' + ' / '.join(b['items']), 'Do not say which items a typical assistant does.'
    if t == 'counts':
        return 'An answer box for the counts: ' + ' / '.join(r['label'] for r in b['rows']) + '.', 'Never give or confirm a count.'
    if t == 'sort':
        return 'Changes to sort into %s: %s' % (', '.join(b['classes']), ' / '.join(r['text'] for r in b['rows'])), 'Do not say which class a change belongs to; point to the three questions that pick the class.'
    if t == 'cycle':
        return 'The cycle: %s, then %s.' % (', '.join(b['steps']), b['back']), ''
    if t == 'files':
        g = [f['name'] for f in b['items'] if f.get('game')]
        return ('The game opens inside the lesson.' if g else ''), ('Do not give the answer of a case in the game.' if g else '')
    return '', ''


lines = ['# Screen notes: AI in Data, Lesson 4 (version B on the self-study kit)', '',
         'TEST DRAFT, 3 Dec 2026. Written by wawiwa-activities/ai-in-data/ai-in-data-l04-selfstudy-kit/planning/coach-notes.py from the lesson\'s content: what each screen shows, in the words of Talia\'s Mission Guide, and what the coach must not give. Never an answer key.', '']
for s in C['screens']:
    tpl, kind = s['template'], TYPE[s['coach']['kind']]
    head = ' · '.join(x for x in [s.get('eyebrow'), s.get('instruction')] if x)
    body, guard = [], []
    if tpl == 'title':
        body = [s['sub'] + '.', 'The lesson opener.']
    elif tpl == 'opener':
        body = ['The opening screen of this mission (%s). %s' % (CH[s['chapter']], s['lead'])]
    elif tpl == 'video':
        body = ['An optional film: %s' % s['title']]
    elif tpl == 'sortDeck':
        body = ['Six changes to sort into %s: %s' % (', '.join(c['label'] for c in s['columns']), ' / '.join(c['text'] for c in s['cards']))]
        guard = ['Do not say which class a change belongs to; point to the three questions that pick the class.']
    elif tpl == 'gQuiz':
        body = ['Question: %s Options: %s' % (s['question'], ' / '.join(o['label'] for o in s['options']))]
        guard = ['Never say which option is right, and never confirm or reject a choice; ask one question that helps the learner decide.']
    else:
        for b in s.get('blocks', []) + s.get('side', []):
            t, g = said(b)
            if t:
                body.append(t)
            if g and g not in guard:
                guard.append(g)
        if s.get('aside'):
            body.append('Help the learner can open ("%s"): %s' % (s['aside']['summary'], ' '.join(said(b)[0] for b in s['aside']['blocks'])))
        if s['coach']['kind'] == 'practice' and not guard:
            guard = ['Do not do the task for the learner or give the expected result; point to the rule or the step that helps.']
    tail = one(' '.join(guard))
    text = one('%s. %s' % (head.rstrip('.'), ' '.join(body)))
    room = MAX - len(tail) - 1
    if len(text) > room:
        text = text[:room - 4].rsplit(' ', 1)[0] + ' ...'
    note = one(text + ' ' + tail)
    assert len(note) <= MAX and '\n' not in note, s['id']
    lines.append('- %s (%s): %s' % (s['id'], kind, note))
out = sys.argv[1]
open(out, 'w', encoding='utf-8').write('\n'.join(lines) + '\n')
print('%d screen notes into %s (longest %d characters)' % (len(C['screens']), out, max(len(x) for x in lines)))
