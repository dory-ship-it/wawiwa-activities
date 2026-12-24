# -*- coding: utf-8 -*-
"""Patterns shared by the offline rules. JavaScript regex syntax, tested case-insensitive.
Put Z after a word instead of \\b when it can end in an accented letter."""
Z = r'(?![a-záéíóúñü])'
# an opinion instead of something you can see on the screen
OPINION = [r'\b(m[aá]s |muy |mejor(ar)? el )?(bonit[oa]s?|fe[oa]s?|linda?s?|lindo|modern[oa]s?|profesional(es)?|intuitiv[oa]s?|atractiv[oa]s?|amigable|elegante|agradable)' + Z]
VAGUE = [r'\bhaz(lo|la)? (que )?(se vea |sea )?mejor' + Z, r'\bmejora(r)? (el|la|todo|la app|el dise[ñn]o|la pantalla)' + Z, r'\barregla(r)?( el dise[ñn]o| todo| la app)?\s*[.!]?\s*$', r'\bno funciona\s*[.!]?\s*$']
CROWD = [r'\b(todo el mundo|cualquiera|cualquier (persona|usuario)|toda la gente|tod[oa]s (las|los) (personas|usuarios)|la gente en general|personas en general)' + Z]
# a number of lines / numbered items
def lines(n): return [r'^(?:[^\n]*\S[^\n]*\n+){%d}[^\n]*\S' % (n - 1)]
FAILED = [r'\b(fall[oóa]\w*|no (se )?(guard|apareci|cambi|actualiz|filtr|muestra|mostr|avis|dej|funcion|carg|respond|lleg|pas)\w*|error|se rompi[oó]|desapareci\w*|se borr[oó]|dos veces|duplicad\w*|vac[ií]\w*|se cort\w*|se corta)' + Z]
