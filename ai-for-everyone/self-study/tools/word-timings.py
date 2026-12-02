# Word timings for one audio or video file with faster-whisper (base.en, word_timestamps), as
# i18n/en-fixes.json asks for the screen-3 narrator cut. The audio is decoded by ffmpeg to 16 kHz mono
# float PCM and handed over as an array. Not part of the build: run it once, in a temporary venv, and keep
# the JSON in tools/data/ (tools/cut-media.mjs reads tools/data/6GMs0qeAUBD.words.json).
#   python3 -m venv /tmp/w && /tmp/w/bin/pip install faster-whisper
#   /tmp/w/bin/python tools/word-timings.py source/storyline-published/story_content/6GMs0qeAUBD_44100_56_0.mp3 tools/data/6GMs0qeAUBD.words.json
import sys, json, subprocess
import numpy as np
from faster_whisper import WhisperModel
pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-f', 'f32le', '-ac', '1', '-ar', '16000', '-'], capture_output=True, check=True).stdout
audio = np.frombuffer(pcm, dtype=np.float32)
m = WhisperModel('base.en', device='cpu', compute_type='int8')
segs, info = m.transcribe(audio, word_timestamps=True, beam_size=5, vad_filter=False)
words = [{'w': w.word.strip(), 'start': round(float(w.start), 3), 'end': round(float(w.end), 3), 'p': round(float(w.probability), 3)} for s in segs for w in s.words]
json.dump({'file': sys.argv[1], 'model': 'faster-whisper base.en, word_timestamps', 'words': words}, open(sys.argv[2], 'w'), indent=1)
print(' '.join(f"{w['w']}[{w['start']}-{w['end']}]" for w in words))
