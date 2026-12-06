#!/usr/bin/env python3
"""The lesson map for an AI in Data chat coach's grounding pack: where each part of the lesson comes, in Talia's words.

Why (Maricopa final fixes, 6 Dec 2026): the coach sees the note of the current screen only. On the L14 Start screen
it told a learner that "Escalate is not a term used here", while M10 holds her game "Release, Hold or Escalate".
With this map the coach can say where a term comes instead of saying the lesson does not use it.

Built from the lesson's own content (content/*.json), nothing written by us but the section heading and the words
"film" and "game":
  - each chapter's title (her mission titles), then her part names in order (Try, Check, Learn · <her card title>, ...);
  - a game: the title of her game page (her file, opened inside the lesson), from content.links;
  - a film: marked "(optional film)" at its place;
  - her Learn card titles, and her bold terms on the chapter's screens (her own emphasis) that are names: a tab name (with "_") or a short
    capitalised term; file names, her labels (Rule, Pause, Ladder step) and loose phrases left out.

Usage, from the repo root:
  python3 tools/aiid-lesson-map.py ai-in-data/ai-in-data-l14-selfstudy-kit                print the section
  python3 tools/aiid-lesson-map.py ai-in-data/ai-in-data-l14-selfstudy-kit --into <grounding_pack.md>
        put the section into a grounding pack (replacing an earlier one), before "## When the learner is stuck"
        or, if the pack has no such section, before "## What the coach never gives".
"""
import html, json, os, re, sys

HEAD = '## Lesson map (where each part comes, in the guide\'s own words; the coach sees only the current screen\'s note)'


def plain(r):
    return r if isinstance(r, str) else ''.join(x['t'] for x in r)


def bold(r):
    return [] if isinstance(r, str) else [x['t'].strip() for x in r if x.get('b') and x['t'].strip()]


def texts(b):
    """every run list in a block, nested blocks included"""
    out = []
    for k in ('text', 'q'):
        if isinstance(b.get(k), (list, str)):
            out.append(b[k])
    for it in b.get('items', []) or []:
        if isinstance(it, (list, str)):
            out.append(it)
        elif isinstance(it, dict):
            out += [it.get('text', '')]
    for x in b.get('blocks', []) or []:
        out += texts(x)
    return out


def lesson_map(kit):
    kitj = json.load(open(os.path.join(kit, 'kit.json'), encoding='utf-8'))
    C = json.load(open(os.path.join(kit, kitj['content']), encoding='utf-8'))
    links = C.get('links') or {}

    def game_title(x):
        # her game page (her file), opened inside the lesson: its own <title>
        url = links.get(x.get('href', '').replace('@links.', ''), '')
        folder = url.rstrip('/').rsplit('/', 1)[-1]
        page = os.path.join(kit, '..', folder, 'index.html')
        if folder and os.path.exists(page):
            m = re.search(r'<title>(.*?)</title>', open(page, encoding='utf-8').read(), re.S)
            if m:
                return html.unescape(re.sub(r'\s+', ' ', m.group(1))).strip()
        return x['name']

    files = set()
    for s in C['screens']:
        for b in s.get('blocks', []) or []:
            if b['type'] == 'files':
                files |= {x['name'] for x in b['items']}
    lines = [HEAD]
    for ch in C['chapters']:
        parts, terms = [], []
        for s in [s for s in C['screens'] if s['chapter'] == ch['id']]:
            t = s['template']
            name = None
            if t in ('gPage', 'gSort', 'video'):
                name = s.get('instruction')
            elif t == 'gQuiz':
                name = s.get('eyebrow') or s.get('instruction')
            if t == 'video':
                name = 'an optional film'
            if name and name not in (ch['title'], ch['title'].partition(' · ')[2]) and (name not in parts or name == 'an optional film'):
                parts.append(name)
            for b in s.get('blocks', []) or []:
                if b['type'] == 'files':
                    for x in b['items']:
                        if x.get('game'):
                            g = 'her game "%s"' % game_title(x)
                            if g not in parts:
                                parts.append(g)
                if b['type'] == 'cards':                   # her Learn card titles
                    for x in b['items']:
                        t2 = plain(x.get('title', '')).strip().rstrip('.:')
                        if t2 and t2 not in terms and t2 not in ('Rule', 'Pause'):
                            terms.append(t2)
                for r in texts(b):
                    for w in bold(r):
                        w = w.rstrip('.:,')
                        if (w and w not in files and w not in terms and len(w) <= 60 and not w.endswith('?')
                                and not re.search(r'\.(docx|xlsx|html|md|txt|csv|pdf)$', w)
                                and not re.match(r'(Ladder step|Pause|Stuck|Step \d|Mission \d|Rule$|Run \d|Optional video|Check your|Reveal|Compare)', w)
                                and len(w) > 1 and ('_' in w or (w[0].isupper() and len(w.split()) <= 4))):
                            terms.append(w)
        line = '- %s' % ch['title']
        if parts:
            line += ': ' + '; '.join(parts)
        if terms:
            line = line.rstrip('.') + '. Terms: ' + ', '.join(terms)
        lines.append(line.rstrip('.') + '.')
    return lines + ['']


def main():
    kit = sys.argv[1]
    sec = lesson_map(kit)
    if '--into' not in sys.argv:
        print('\n'.join(sec))
        return
    path = sys.argv[sys.argv.index('--into') + 1]
    G = open(path, encoding='utf-8').read().split('\n')
    if HEAD in G:                                     # replace the earlier map
        i = G.index(HEAD)
        j = next((k for k in range(i + 1, len(G)) if G[k].startswith('## ')), len(G))
        del G[i:j]
    at = next((k for k, l in enumerate(G) if l.startswith('## When the learner is stuck')), None)
    if at is None:
        at = next(k for k, l in enumerate(G) if l.startswith('## What the coach never gives'))
    G[at:at] = sec
    open(path, 'w', encoding='utf-8').write('\n'.join(G))
    print('lesson map: %d lines, %d characters into %s' % (len(sec), len('\n'.join(sec)), path))


main()
