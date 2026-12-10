# eai-m4l2-firstbuild-game-ja · 最初のビルド (The First Build, Japanese)

Japanese build of the lane-runner for EAI Module 4, Lesson 2. Pilot, 10 Dec 2026. Same game as `enterprise-ai-implementation/eai-m4l2-firstbuild-game`: eight gates from アイデア to 公開, the request tracker (依頼トラッカー) as the worked example, terms taken from the Japanese Lesson 2 deck and the EN-JA glossary.

The Japanese text was written by Claude and has not been reviewed by a native speaker. 要件ブリーフ and 受け入れチェック are still marked "review" in the glossary.

Built in Godot 4.7 (web export, no threads). Do not edit these files by hand: the source is `/Volumes/WawiwaPRO-G40/Wawiwa/GitHub/wawiwa-games/godot-firstbuild`; re-export there with the "Web JA" preset and copy `exports/firstbuild-web-ja/*` here. The Japanese font is a subset of Noto Sans JP (OFL) holding only the characters the game uses: after any change to a Japanese string run `python3 tools/subset_jp_font.py godot-firstbuild/main.gd godot-firstbuild/assets/fonts/NotoSansJP-subset.ttf` before exporting, or the new characters show as empty boxes.

Fixed 16:9 stage. Download about 14.7 MB with gzip (wasm 10.05 MB, data 4.63 MB), measured 10 Dec 2026.
