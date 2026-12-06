#!/usr/bin/env python3
"""Parity check (the gate): Talia's Mission Guide against this lesson's content, both ways.

  1. Nothing lost, order kept: every text node of the source page, in the source's order, is found in the content
     in the same order (word for word; only runs of white space are folded).
  2. Nothing added: every learner string in the content is one of the source's text nodes, a string put together
     from those by a stated rule (a heading repeated on the next screen of the same part, a file name on its button,
     the step names in the bar), or a kit interface string (content.ui). The coach tips are ours and are listed apart.
  3. Her structure: chapter names and minutes, the header, her diagram unchanged, nothing scored.

It reads the source page with its own parser (it shares no code with planning/build-content.py) and walks the content
by an explicit list of fields; a field it does not know stops the run, so new text cannot slip in unseen. The same
file serves Lessons 6 and 8; which page and which content: planning/lesson.json.

Run from the lesson folder:  python3 tests/parity.py     writes PARITY-REPORT.md, exits 1 on any miss.
"""
import json, os, re, sys, datetime
from collections import Counter
from html.parser import HTMLParser

HERE = os.path.dirname(os.path.abspath(__file__))
LESSON = os.path.dirname(HERE)
CFG = json.load(open(os.path.join(LESSON, 'planning', 'lesson.json'), encoding='utf-8'))
SRC = os.path.normpath(os.path.join(LESSON, CFG['source']))
ORIGINAL = CFG['original']
CONTENT = json.load(open(os.path.join(LESSON, CFG['content']), encoding='utf-8'))
REPORT = os.path.join(LESSON, 'PARITY-REPORT.md')


def fold(s):
    return re.sub(r'\s+', ' ', s).strip()


# ------------------------------------------------------------------ the source: text nodes in order
class Source(HTMLParser):
    """Every text node of <body>, in order, with the chain of tags and classes it sits in."""
    VOID = {'input', 'br', 'img', 'meta', 'link', 'hr', 'line', 'rect'}

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack, self.nodes, self.buf, self.script, self.attrs = [], [], '', '', []

    def flush(self):
        if self.buf:
            self.nodes.append((self.buf, [t for t, _ in self.stack], ' '.join(c for _, c in self.stack)))
            self.buf = ''

    def handle_starttag(self, tag, attrs):
        self.flush()
        a = dict(attrs)
        self.attrs.append((tag, a))
        if tag not in self.VOID:
            self.stack.append((tag, (a.get('class') or '') + (' #' + a['id'] if a.get('id') else '')))

    def handle_startendtag(self, tag, attrs):
        self.flush()
        self.attrs.append((tag, dict(attrs)))

    def handle_endtag(self, tag):
        self.flush()
        for i in range(len(self.stack) - 1, -1, -1):
            if self.stack[i][0] == tag:
                del self.stack[i:]
                return

    def handle_data(self, data):
        tags = [t for t, _ in self.stack]
        if 'script' in tags:
            self.script += data
        elif 'style' in tags or 'body' not in tags:
            return
        else:
            self.buf += data


def read_source(path):
    s = Source()
    s.feed(open(path, encoding='utf-8').read())
    s.flush()
    return s


RAW = open(SRC, encoding='utf-8').read()
src = read_source(SRC)
# not carried, with why (listed in the report): her page's own navigation pills (the kit's bar and menu take their
# place) and the line her page shows only in print ("Answer-free print version ...": hidden on screen in her page too)
CHROME = {'sticky': 'nav', 'po': 'print'}
html_atoms, chrome, part_names, h2s, svg_texts = [], {'nav': [], 'print': []}, [], [], []
for text, tags, classes in src.nodes:
    t = fold(text)
    if not t:
        continue
    kind = next((k for c, k in CHROME.items() if re.search(r'(^| )%s( |$)' % c, classes)), None)
    if kind:
        chrome[kind].append(t)
        continue
    html_atoms.append(t)
    if tags[-1] == 'span' and re.search(r'(^| )t( |$)', classes):
        part_names.append(t)
    if tags[-1] == 'h2':
        h2s.append(t)
    if 'svg' in tags:
        svg_texts.append(t)
if src.script.strip():
    sys.exit('the source page has a script: this parity check is for her guides without one (Lesson 4 has its own)')
alt_texts = [a['aria-label'] for t, a in src.attrs if t == 'svg' and a.get('aria-label')]
html_set = set(html_atoms)

# ------------------------------------------------------------------ the content: learner strings in display order
problems = []
atoms = []  # (text, origin, where)   origin: html | derived | repeat


def put(text, origin, where):
    if text is None:
        return
    t = fold(str(text))
    if t:
        atoms.append((t, origin, where))


def runs(r, where):
    if isinstance(r, str):
        put(r, 'html', where)
    else:
        for x in r:
            unknown(x, {'t', 'b', 'i'}, where + ' run')
            put(x['t'], 'html', where)


def unknown(obj, known, where):
    extra = set(obj) - known
    if extra:
        problems.append('%s: field(s) the parity check does not know: %s' % (where, ', '.join(sorted(extra))))


file_buttons, content_svg = [], []


def block(b, where):
    t = b['type']
    w = '%s %s' % (where, t)
    if t == 'p':
        unknown(b, {'type', 'text', 'kind', 'k'}, w)
        if b.get('kind') not in (None, 'stuck', 'note'):
            problems.append('%s: an unknown kind of paragraph' % w)
        runs(b['text'], w)
    elif t == 'foot':
        unknown(b, {'type', 'text', 'k'}, w)
        put(b['text'], 'html', w)
    elif t == 'list':
        unknown(b, {'type', 'ordered', 'items', 'k'}, w)
        for i in b['items']:
            runs(i, w)
    elif t == 'reveal':
        unknown(b, {'type', 'summary', 'blocks', 'k'}, w)
        put(b['summary'], 'html', w)
        for x in b['blocks']:
            block(x, where)
    elif t == 'cards':
        unknown(b, {'type', 'items', 'k'}, w)
        for c in b['items']:
            unknown(c, {'title', 'text'}, w)
            put(c['title'], 'html', w)
            runs(c['text'], w)
    elif t == 'turn':
        unknown(b, {'type', 'kind', 'label', 'text', 'k'}, w)
        put(b['label'], 'html', w)
        runs(b['text'], w)
    elif t == 'svg':
        unknown(b, {'type', 'alt', 'markup', 'texts', 'k'}, w)
        for x in b['texts']:
            put(x, 'html', w)
        content_svg.append(b)
    elif t == 'files':
        unknown(b, {'type', 'items', 'k'}, w)
        for f in b['items']:
            unknown(f, {'name', 'href', 'download', 'game'}, w)
            file_buttons.append((f['name'], where))
    else:
        problems.append('%s: a block type the parity check does not know' % w)


BASE = {'id', 'chapter', 'coach', 'step', 'template', 'presentation', 'tracking', 'minutes', 'source', 'wordCount', 'words', 'last', 'cont', 'instruction'}
shown = {}
# the coach (Dor, 3 Dec 2026; live for learners since Talia allowed it, 5 Dec 2026): the only learner words that are ours. Every screen's tip must
# be one of the tips of planning/coach.json, marked as drafted; they are listed in the report, never mixed with hers.
COACH = json.load(open(os.path.join(LESSON, 'planning', 'coach.json'), encoding='utf-8'))
coach_tips = []
for s in CONTENT['screens']:
    c = s.get('coach') or {}
    unknown(c, {'kind', 'tip', 'tipDrafted'}, s['id'] + ' coach')
    if c.get('kind') not in ('hello', 'idea', 'practice'):
        problems.append('%s: coach kind %s' % (s['id'], c.get('kind')))
    if c.get('tip') not in COACH['tips'].values() or c.get('tipDrafted') is not True:
        problems.append('%s: a coach tip that is not one of planning/coach.json, or not marked as drafted' % s['id'])
    coach_tips.append(c.get('tip'))
    if s.get('tracking'):
        problems.append('%s: a tracked or scored item (her guide has no question with a key)' % s['id'])


def heading(s, w):
    """Her part name and its minutes: hers the first time a part shows them, a stated repeat on its later screens.
    A page of a section's own text (before its first part) stands under the section's name: put together by a rule."""
    part = re.sub(r'\.a\d+$', '', s.get('source', w))
    seen = shown.setdefault(part, set())
    name = s['instruction']
    if name in part_names:
        put(name, 'repeat' if name in seen else 'html', w + ' part name')
        seen.add(name)
    else:
        put(name, 'derived', w + ' section name')
    if s.get('chip'):
        chip = '· ' + s['chip']  # her line is "Try · 8 min": the dot before the minutes is drawn as the chip
        put(chip, 'repeat' if chip in seen else 'html', w + ' minutes')
        seen.add(chip)


for s in CONTENT['screens']:
    w = s['id']
    tpl = s['template']
    verb = s['step'].get('verb')
    put(verb, 'derived', w + ' step')
    if tpl == 'title':
        unknown(s, BASE | {'kicker', 'sub', 'quote', 'start', 'styles', 'photo', 'layout'}, w)
        put(s['instruction'], 'html', w)
        # her header line is one line, "course · Self-study Mission Guide · about N minutes ...": shown as the
        # small line over the title (her course name) and the line under it (the rest)
        put(s['kicker'] + ' · ' + s['sub'], 'html', w + ' header line')
        if s['quote']:
            problems.append(w + ': a quote on the title screen (she wrote none)')
    elif tpl == 'opener':
        unknown(s, BASE | {'lead', 'label', 'ground', 'number', 'squareIcon'}, w)
        # her section heading is one line, "M1 · Decision Before Data" (or "Start Here · 5 min"): the opener shows
        # its two halves; her line of minutes ("16 min · Try 8 · Check 3 ...") is under it
        whole = ' · '.join(x for x in (s.get('label'), s['instruction']) if x)
        if whole in html_set:
            put(whole, 'html', w + ' section heading')
            put(s.get('lead'), 'html', w + ' minutes line')
        else:
            put(' · '.join(x for x in (s.get('label'), s['instruction'], s.get('lead')) if x), 'html', w + ' section heading')
        if s.get('number') and s.get('label') != 'M' + s['number']:
            problems.append(w + ': the number on the opener is not her mission number')
    elif tpl == 'video':
        unknown(s, BASE | {'title', 'ground', 'media', 'stops'}, w)
        # (the film screen has no chip: her part line stands whole as its heading, "Go Deeper · optional")
        name, _, rest = s['instruction'].partition(' · ')
        heading({**s, 'instruction': name, 'chip': rest or None}, w)
        put(s['title'], 'html', w)
        if s['stops']:
            problems.append(w + ': the film has stop questions (the source has none)')
    elif tpl == 'gPage':
        # (tone, ground, photo: the look only, no words)
        unknown(s, BASE | {'chip', 'tone', 'ground', 'photo', 'blocks'}, w)
        if s.get('tone', 'light') not in ('light', 'dark') or s.get('photo') is not False or s.get('ground', {}).get('kind') not in ('dots', 'darkblur'):
            problems.append(w + ': a look field with an unknown value')
        heading(s, w)
        for b in s['blocks']:
            block(b, w)
    else:
        problems.append('%s: a template the parity check does not know: %s' % (w, tpl))

# ------------------------------------------------------------------ 1. nothing lost, order kept
stream = [a for a in atoms if a[1] in ('html', 'repeat')]
pos, lost = 0, []
for t in html_atoms:
    hit = next((i for i in range(pos, len(stream)) if stream[i][0] == t and stream[i][1] == 'html'), None)
    if hit is None:
        anywhere = [a[2] for a in atoms if a[0] == t]
        lost.append((t, 'present on %s, but out of order' % anywhere[0] if anywhere else 'not in the content'))
    else:
        pos = hit + 1

# ------------------------------------------------------------------ 2. nothing added
added = []
for t, origin, where in atoms:
    if origin in ('html', 'repeat') and t not in html_set:
        added.append((t, where))
repeats = [(t, w) for t, o, w in atoms if o == 'repeat']
# every atom of hers is in the content exactly as often as in the source, or is a stated repeat
need, have = Counter(html_atoms), Counter(t for t, o, _ in atoms if o == 'html')
for t in have:
    if have[t] > need[t]:
        added.append(('%s (%d times in the content, %d in the source)' % (t, have[t], need[t]), 'an unstated repeat'))

# strings put together by a rule
derived_ok, derived_bad = [], []
for t, origin, where in atoms:
    if origin != 'derived':
        continue
    if where.endswith('step'):
        ok = t in chrome['nav'] or t in part_names
        rule = 'the step name in the bar: her own pill for the section (Start, M1 .. Close) or her part name'
    elif where.endswith('section name'):
        ok = any(h == t or h.startswith(t + ' · ') or h.endswith(' · ' + t) for h in h2s)
        rule = "a page of a section's own text, under the section's name (her heading without its minutes or its label)"
    else:
        ok, rule = False, '?'
    (derived_ok if ok else derived_bad).append((t, where, rule))
for name, where in file_buttons:
    here = [a[0] for a in atoms if a[2].split(' ')[0] == where]
    (derived_ok if name in here and name in html_set else derived_bad).append((name, where + ' file button', 'a button for a file she names in bold on the same screen'))

# ------------------------------------------------------------------ 3. her structure
struct_bad = []
if len(CONTENT['chapters']) != len(h2s):
    struct_bad.append('%d chapters, %d sections in her guide' % (len(CONTENT['chapters']), len(h2s)))
budgets = {}
last_h2 = None
for text, tags, classes in src.nodes:
    t = fold(text)
    if tags and tags[-1] == 'h2' and t:
        last_h2 = t
    if re.search(r'(^| )budget( |$)', classes) and t:
        budgets[last_h2] = t
for ch, h2 in zip(CONTENT['chapters'], h2s):
    m = re.fullmatch(r'(.*) · (\d+) min', h2)
    want = m.group(1) if m else h2
    if ch['title'] != want:
        struct_bad.append('chapter %s title: %s (her heading: %s)' % (ch['id'], ch['title'], h2))
    line = budgets.get(h2) or (m and m.group(2) + ' min')
    mins = float(re.match(r'([\d.]+) min', line).group(1)) if line else None
    if ch['minutes'] != mins:
        struct_bad.append('chapter %s minutes: %s (her line: %s)' % (ch['id'], ch['minutes'], line))
h1 = fold(next(t for t, tags, c in src.nodes if tags and tags[-1] == 'h1'))
top = fold(next(t for t, tags, c in src.nodes if tags and tags[-1] == 'p' and 'header' in tags))
if CONTENT['ui']['header'] != h1 or not top.startswith(CONTENT['ui']['menu']['kicker'] + ' · ') or CONTENT['lesson']['title'] not in h1 or CONTENT['lesson']['program'] != CONTENT['ui']['menu']['kicker']:
    struct_bad.append('the header, the menu line or the lesson title is not her header text')
for k in ('tooltips', 'characters', 'diagrams'):
    if CONTENT.get(k):
        problems.append('content.%s is not empty (her guide has none)' % k)
if [k for k in CONTENT['guide'] if k != '$comment']:
    problems.append('content.guide holds lines (her page has no script lines)')
# her diagram: her own markup, character for character, with her description
if len(content_svg) != len(alt_texts):
    problems.append('%d diagrams in the content, %d in her guide' % (len(content_svg), len(alt_texts)))
for b in content_svg:
    if b['markup'] not in RAW or b['alt'] not in alt_texts or [fold(x) for x in b['texts']] != svg_texts:
        problems.append('her diagram is not carried unchanged (markup, description or labels)')

# the source page against Talia's original student file (only a film in place of a "coming soon" line may differ)
orig_note = 'not compared (the production folder is not mounted)'
if os.path.exists(ORIGINAL):
    o = read_source(ORIGINAL)
    oa = Counter(fold(t) for t, tags, c in o.nodes if fold(t))
    sa = Counter(fold(t) for t, tags, c in src.nodes if fold(t))
    only_o = sorted((oa - sa).elements())
    only_s = sorted((sa - oa).elements())
    orig_note = 'the same %d text nodes, except: only in her original %s; only in version A %s' % (sum((oa & sa).values()), only_o or 'nothing', only_s or 'nothing')
    # a film stands where her line said "coming soon": her line without those two words stays as the film's title.
    # Lines Talia herself took out (lesson.json "removedByTalia", her email of 5 Dec 2026) are in her original only.
    removed = Counter(x['text'] for x in CFG.get('removedByTalia', []))
    gone = sorted((Counter(only_o) & removed).elements())
    if gone != sorted(removed.elements()):
        problems.append('lesson.json removedByTalia: not every removed line is gone from version A (%s)' % sorted((removed - Counter(gone)).elements()))
    only_o = sorted((Counter(only_o) - removed).elements())
    if len(only_o) != len(only_s) or any(a != b + ' coming soon.' for a, b in zip(only_o, only_s)) or o.script != src.script:
        problems.append('version A differs from Talia\'s original beyond the film in place of "coming soon" and the lines she took out')

ui_strings = []


def collect(o):
    if isinstance(o, dict):
        for k, v in o.items():
            if not k.startswith('$'):
                collect(v)
    elif isinstance(o, list):
        for v in o:
            collect(v)
    elif isinstance(o, str):
        ui_strings.append(o)


collect(CONTENT['ui'])

# ------------------------------------------------------------------ the report
misses = len(lost) + len(added) + len(derived_bad) + len(struct_bad) + len(problems)
L = []
L.append('# Parity report: Lesson %d Mission Guide (Talia) against the kit lesson (version B)' % CFG['n'])
L.append('')
L.append('Written by `tests/parity.py` on %s. Source: `%s`. Content: `%s`.' % (datetime.date.today().isoformat(), os.path.relpath(SRC, os.path.join(LESSON, '..', '..')), CFG['content']))
L.append('')
L.append('**Result: %s.** %d misses.' % ('PASS' if not misses else 'FAIL', misses))
L.append('')
L.append('| Check | Result |')
L.append('|---|---|')
L.append('| Source text nodes carried, in the source\'s order | %d of %d |' % (len(html_atoms) - len(lost), len(html_atoms)))
L.append('| Learner strings in the content that are not hers (and not kit interface, and not the coach tips below) | %d |' % len(added))
L.append('| Coach tips: OURS, not hers (listed below) | %d different lines on %d screens |' % (len(set(coach_tips)), len(coach_tips)))
L.append('| Her diagrams, her own markup unchanged | %d of %d |' % (len(content_svg), len(alt_texts)))
L.append('| Questions with a key, scores | none in her guide, none in the lesson |')
L.append('| Version A page against Talia\'s original student file | %s |' % orig_note)
L.append('| Taken out with Talia\'s approval, 5 Dec 2026 (both versions; lesson.json removedByTalia) | %s |' % ('; '.join('"%s" (%s)' % (x['text'], x['where']) for x in CFG.get('removedByTalia', [])) or 'nothing'))
L.append('')
if lost:
    L.append('## Lost or out of order')
    L += ['- "%s": %s' % x for x in lost]
    L.append('')
if added or derived_bad or struct_bad or problems:
    L.append('## Added, or not explained')
    L += ['- "%s" (%s)' % x for x in added]
    L += ['- "%s" (%s; rule: %s)' % x for x in derived_bad]
    L += ['- %s' % x for x in struct_bad + problems]
    L.append('')
L.append('## What is in the content beside her text nodes, and why')
L.append('')
L.append('**Her own lines repeated as a heading (%d).** A part that takes more than one screen shows its part name and its minutes again on each screen. No new words.' % len(repeats))
L.append('')
rc = Counter(t for t, _ in repeats)
L += ['- "%s" x %d' % kv for kv in sorted(rc.items(), key=lambda kv: -kv[1])]
L.append('')
L.append('**Put together from her words by a rule (%d).**' % len(derived_ok))
L.append('')
dc = Counter((r, t) for t, w, r in derived_ok)
by_rule = {}
for (r, t), n in dc.items():
    by_rule.setdefault(r, []).append('%s%s' % (t, ' x %d' % n if n > 1 else ''))
L += ['- %s: %s' % (r, '; '.join(sorted(v))) for r, v in by_rule.items()]
op = [x for x in CONTENT['screens'] if x['template'] == 'opener']
ex = '; '.join('"%s" and "%s"' % ((x['label'], x['instruction']) if x.get('label') else (x['instruction'], x['lead'])) for x in op[:2])
L.append('- one line of hers shown in two places: her header line (her course name over the title, the rest under it); her section heading on the opener (%s); her part line ("Try · 8 min": the name as the heading, the minutes as the chip beside it, without the dot).' % ex)
L.append('- chapter names in the menu: her section headings (without the minutes); the bar and the menu line: her header.')
L.append('')
L.append('**Kit interface strings (%d, `content.ui`).** Buttons, the bar, the menu, the film player (Previous, Next, Close, Captions, Transcript and so on). Not lesson content; none is shown inside her text.' % len(ui_strings))
L.append('')
L.append('## The coach: ours, not hers (live for learners: Talia allowed it, 5 Dec 2026)')
L.append('')
L.append('The coach is not part of Talia\'s guide. Talia allowed it for learners (her email, 5 Dec 2026; Dor approved 6 Dec); its texts are ours and she reviews them (`ai-in-data/AIID-coach-pack-for-Talia.md`). In the lesson it is the round button in the bar; nothing of it is shown inside her pages. Two things are ours:')
L.append('')
L.append('- **The live coach page** (`kit.json` coach.url: %s), framed in the coach panel. Its prompt, grounding pack and screen notes were written from her guide (Practice Studio, `activities/aiid-l%02d-coach`).' % (COACH['url'], CFG['n']))
L.append('- **%d offline tips** (`planning/coach.json`), shown only when the live page does not answer, as the reply to the chip "What do I do here?":' % len(set(coach_tips)))
tc = Counter(coach_tips)
L += ['  - "%s" x %d' % kv for kv in sorted(tc.items(), key=lambda kv: -kv[1])]
L.append('')
L.append('## Source text not carried, with why')
L.append('')
L.append('**Her page\'s own navigation (%d labels).** The kit\'s bar, chapter menu, Previous and Next take their place: %s.' % (len(chrome['nav']), '; '.join('"%s"' % t for t in chrome['nav'])))
L.append('')
if chrome['print']:
    L.append('**Her print-only line (%d).** Her page hides it on screen and shows it only on paper; the lesson is not printed: %s.' % (len(chrome['print']), '; '.join('"%s"' % t for t in chrome['print'])))
    L.append('')
L.append('Everything else on her page is in the content.')
L.append('')
open(REPORT, 'w', encoding='utf-8').write('\n'.join(L))
print('parity: %s, %d misses (%d of %d source text nodes in order; %d repeats; %d derived; %d navigation labels and %d print-only line not carried; %d coach tips of ours on %d screens). Report: PARITY-REPORT.md'
      % ('PASS' if not misses else 'FAIL', misses, len(html_atoms) - len(lost), len(html_atoms), len(repeats), len(derived_ok), len(chrome['nav']), len(chrome['print']), len(set(coach_tips)), len(coach_tips)))
for x in (lost[:12] + added[:12] + derived_bad[:12] + struct_bad + problems):
    print('  MISS', x)
sys.exit(1 if misses else 0)
