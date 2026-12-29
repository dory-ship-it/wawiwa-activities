# eai-m3l1-archive-game · The Archive

Game for EAI Module 3 Lesson 1. Version 4, live since 28 Dec 2026 at the same address, so the Rise embed did not change.

The student pushes 8 documents onto the four levels with no verdict. Then the AI goes live on those tags: wrong ones leak or lock people out, come back, and are fixed. The Restricted document is "Security diagram", as in `eai-m3l1-archive-game-v2`.

Plain web page on three.js, no Godot, about 3 MB before gzip. Reading happens only while the game stands still. No coach, chat, PDF or network call inside. Embed at 1000:560.

Do not edit these files by hand. Source: `wawiwa-games/web-games/archive/` (branch `claude/project-thread-iwd1tv` until it is merged). Build: `python3 web-games/pack.py archive en`, then copy the folder here.

Way back to the Godot version: revert the commit that brought version 4 here. Its source is `wawiwa-games/godot-warehouse`.
