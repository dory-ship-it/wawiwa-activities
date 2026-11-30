# eai-m3l1-archive-game · The Archive

Keyboard game for EAI Module 3 Lesson 1 (data classification): the Wawiwa robot pushes 8 documents onto the PUBLIC / INTERNAL / CONFIDENTIAL / RESTRICTED pads (the four levels and definitions of Practical Tool 1, slide 16).

Built in Godot 4.7 (web export, no threads, so no special server headers). Do not edit these files by hand: the source is `/Volumes/WawiwaPRO-G40/Wawiwa/GitHub/wawiwa-games/godot-warehouse`; re-export there and copy `exports/web/*` here.

Fixed 16:9 stage. Download about 21.8 MB with gzip (wasm 10.05 MB, data 11.79 MB), measured 30 Nov 2026.

Touch (30 Nov 2026): on a touch screen, a finger anywhere on the stage places a virtual joystick under it; drag to move the robot, lift to stop. A fullscreen button sits top right where the browser allows it. Keyboard (WASD or arrows) works as before. There is no Slow time button in this game; that is The Implementer's Path.

Documents and walls (30 Nov 2026): a document can no longer be left stuck against a wall or a prop. Outside the play field (x beyond 7.4 m, z beyond -7.3 or 6.6) a soft bumper pushes it back, so it slides clear on its own when the robot steps away. No drag button was added.
