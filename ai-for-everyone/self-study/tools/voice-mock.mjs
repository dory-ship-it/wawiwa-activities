// A stand-in for the ElevenLabs endpoint tools/voice.mjs calls, for testing the pipeline without a key
// and without spending characters. It answers with a plain tone (no speech) as long as the text would
// take to say, and with character times spread evenly over it.
// NEVER commit what it produces: tools/voice.mjs marks such tracks "mock": true in i18n/voice-cache.json
// and tools/check.mjs fails on them. Use it on a copy of the folder.
// Run:  node tools/voice-mock.mjs [port]        (default 8787), then, in the copy:
//       ELEVENLABS_API_URL=http://127.0.0.1:8787 ELEVENLABS_API_KEY=mock node tools/voice.mjs
import http from 'node:http';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const PORT = Number(process.argv[2] || 8787);
const SEC_PER_CHAR = 0.062;
http.createServer((req, res) => {
  const m = /^\/v1\/text-to-speech\/([^/]+)\/with-timestamps/.exec(req.url || '');
  if (req.method !== 'POST' || !m) { res.writeHead(404, { 'Content-Type': 'application/json' }); res.end('{"detail":"not found"}'); return; }
  if (req.headers['xi-api-key'] !== 'mock') { res.writeHead(401, { 'Content-Type': 'application/json' }); res.end('{"detail":{"status":"invalid_api_key","message":"the mock only accepts the key \\"mock\\""}}'); return; }
  let body = '';
  req.on('data', (c) => { body += c; });
  req.on('end', () => {
    const text = String(JSON.parse(body).text || '');
    const chars = [...text];
    const dur = Math.max(0.6, chars.length * SEC_PER_CHAR);
    const tone = 180 + (m[1].charCodeAt(0) % 5) * 40; // a different pitch per voice
    // MOCK_AUDIO=<file>: answer with that recording instead of a tone (to run real speech through the loudness pass)
    const r = process.env.MOCK_AUDIO ? { status: 0, stdout: readFileSync(process.env.MOCK_AUDIO) } : spawnSync(process.env.FFMPEG || 'ffmpeg', ['-hide_banner', '-loglevel', 'error', '-f', 'lavfi', '-i', `sine=frequency=${tone}:sample_rate=44100:duration=${dur.toFixed(3)}`, '-af', 'volume=0.2', '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '128k', '-f', 'mp3', 'pipe:1'], { maxBuffer: 64 * 1024 * 1024 });
    if (r.status !== 0) { res.writeHead(500, { 'Content-Type': 'application/json' }); res.end(JSON.stringify({ detail: 'ffmpeg failed: ' + String(r.stderr).slice(0, 200) })); return; }
    const alignment = { characters: chars, character_start_times_seconds: chars.map((_, i) => +(i * SEC_PER_CHAR).toFixed(3)), character_end_times_seconds: chars.map((_, i) => +((i + 1) * SEC_PER_CHAR).toFixed(3)) };
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ audio_base64: r.stdout.toString('base64'), alignment, normalized_alignment: alignment }));
    console.log(`mock voice ${m[1]}: ${chars.length} characters → ${dur.toFixed(1)} s tone`);
  });
}).listen(PORT, '127.0.0.1', () => console.log(`mock ElevenLabs endpoint on http://127.0.0.1:${PORT} (key: mock)`));
