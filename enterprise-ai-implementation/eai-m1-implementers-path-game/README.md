# eai-m1-implementers-path-game · The Implementer's Path

Keyboard lane-runner for EAI Module 1. It replaces the Build vs Buy decision game (`eai-m1-decision-game`, `eai-m1-decision-game-3d`) and teaches the same thing: the five calls (scope the capability, the data, Build vs Buy, failure, metric) and the two detours (rescope, sunk cost), with the options and consequences word for word from Practice Studio `activities/eai-m1-decision-game-3d/activity.json`. No coach, chat, PDF or written reflections inside the game: the reflections live on the M1 practice pages.

Wawi the robot runs down a street; at each gate the three answers stand on the road as cards, one per lane, and the student runs into the card of the strongest call (v2). A weak call on scope or on Build vs Buy sends the student on a detour.

Built in Godot 4.7 (web export, no threads, so no special server headers). Do not edit these files by hand: the source is `/Volumes/WawiwaPRO-G40/Wawiwa/GitHub/wawiwa-games/godot-runner`; re-export there and copy `exports/runner-web/*` here.

Fixed 16:9 stage. Download about 14.6 MB with gzip (wasm 10.05 MB, data 4.52 MB), measured 30 Nov 2026 (v3).

Touch and Slow time (v3): on a touch screen, swipe left or right (or tap the left or right third) to change lane, swipe up to jump, and a fullscreen button sits top right where the browser allows it. The round Slow time button, bottom right (click, tap, or the S or Shift key), slows the run to a quarter for 5 seconds so the student can read the question and the cards, then recharges for 8 seconds.

Reading time (30 Nov 2026): the situation line under the question is always shown and is larger (20 px, 26 px on a touch screen, was 15 px; a long one wraps to two lines), the consequence line is 26 px on a touch screen, and the run inside a decision zone is slower (3.2 m/s, was 4.2: about 14 seconds to read and choose instead of about 11). Slow time is unchanged (5 seconds, 8 to recharge).
