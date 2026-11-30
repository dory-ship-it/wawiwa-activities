# eai-m1l5-architecture-game · The Seven Layers

Keyboard game for EAI Module 1 Lesson 5. It replaces the three.js "AI Architecture 3D Simulator" (`m1l5-architecture-3d`, kept on disk so old links keep working) and teaches the same thing: an AI solution has seven layers and the model is only one box of seven, every data-flow arrow is a question, and every architecture needs at least one human approval gate and at least one failure path.

Wawi the robot walks a rooftop deck and builds the architecture on a board with seven sockets: raises each layer (or marks it N/A), drags numbered data-flow cables between layers, adds HUMAN GATE posts, sensitivity tags (public, internal, confidential, restricted) and failure-path flags, pins an open question on the stakeholder board, then presses RUN. Five failure scenarios hit the build one by one; the Debrief card gives a score out of 100 and one line of why per requirement and per scenario. The layer names, requirements, scenarios, status lines, scoring and Debrief text are word for word from the old simulator (only "click" became "press Space", and the tags use the four levels of the Lesson 5 deck).

No coach, chat, AI, PDF, export or network call inside the game. Nothing is saved: the student takes a screenshot of the Debrief card and of the board.

Controls: arrows or WASD move, 1 to 5 choose the tool, Space uses it, N marks N/A, Q / E choose the failure type, Z undo, Tab hides the requirements panel, C overview camera, Enter RUN.

Built in Godot 4.7 (web export, no threads, so no special server headers). Do not edit these files by hand: the source is `/Volumes/WawiwaPRO-G40/Wawiwa/GitHub/wawiwa-games/godot-architect` (spec in its `PRD.md`). To rebuild: `godot --headless --path godot-architect --export-release "Web" ../exports/architect-web/index.html` in `wawiwa-games`, then copy `exports/architect-web/*` here.

Fixed 16:9 stage, embed at 1000:560. Download about 14.8 MB with gzip (wasm 10.05 MB, data 4.67 MB, js 0.07 MB), measured 30 Nov 2026 (with touch controls).

Touch: on a touch screen a floating joystick (drag on the left half) moves Wawi, a round USE button bottom right does what Space does (its label says what: ADD, GATE, TAG, FLAG, RUN, PIN), the tool chips, the failure-type picker, the requirements title bar and the Debrief buttons are tappable, small UNDO / VIEW / N/A / CANCEL buttons sit above USE, and a fullscreen button sits top right where the browser allows it. On a phone the whole UI is drawn larger. The typed open question is keyboard only.

Joystick mark (30 Nov 2026): on a touch screen a resting joystick is drawn bottom left with the caption DRAG HERE TO MOVE and a swaying knob, so the student sees where the thumb goes. After the first drag the caption goes and the mark stays faint. The joystick itself still appears under the finger anywhere on the left half.
