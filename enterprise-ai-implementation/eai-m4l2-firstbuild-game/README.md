# eai-m4l2-firstbuild-game · The First Build

Lane-runner for EAI Module 4, Lesson 2 ("The First App: Building It in Practice"). Pilot, 10 Dec 2026. Wawi the robot runs down a street from the IDEA arch to the PUBLISHED arch, building the lesson's worked example, the internal request tracker. Eight gates, one per teaching point of the deck (brief, plan, data, test, rounds, improve, acceptance, publish); at each gate the three answers stand on the road as cards, one per lane, and the student runs into the strongest move. Every result shows one line of why, in the lesson's words. No coach, chat or PDF inside the game, no platform name, no drawn product interface.

Same engine and mechanics as The Implementer's Path (`eai-m1-implementers-path-game`): arrow keys or swipes to change lane, Space or swipe up to jump, the round Slow time button (5 seconds, 8 to recharge), decision zone at 3.2 m/s. No detours in this game.

Built in Godot 4.7 (web export, no threads, so no special server headers). Do not edit these files by hand: the source is `/Volumes/WawiwaPRO-G40/Wawiwa/GitHub/wawiwa-games/godot-firstbuild` (text and slide numbers in its `PRD.md`); re-export there with the "Web" preset and copy `exports/firstbuild-web/*` here.

Fixed 16:9 stage. Download about 14.6 MB with gzip (wasm 10.05 MB, data 4.53 MB), measured 10 Dec 2026.

Japanese build of the same project: `enterprise-ai-implementation-ja/eai-m4l2-firstbuild-game-ja`.
