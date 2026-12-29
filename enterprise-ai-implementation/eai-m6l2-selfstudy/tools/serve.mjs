// Tiny static server for local preview (adapted from genai-for-marketing/s1-ai-awareness/tools/test-fit.mjs).
// Usage: npm run serve  (the port is kit.json "port"; PORT env to change it). Serves this lesson folder only.
import http from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { join, normalize, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = normalize(join(dirname(fileURLToPath(import.meta.url)), '..'));
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.mp3': 'audio/mpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.vtt': 'text/vtt; charset=utf-8', '.xml': 'application/xml',
};

// pipe a file to the response and close the file when the browser drops the request (a video range
// request is often cancelled): a bare pipe() keeps the file open, and after about a thousand video
// loads in one test run the server stalled
function send(stream, res) {
  stream.on('error', () => res.destroy());
  res.on('close', () => stream.destroy());
  stream.pipe(res);
}

// kit.json "siblings": folders next to the lesson whose files the content names as ../<folder>/... (the old EAI
// M1 L4 v3 kept its films in ../eai-m1l4-selfstudy-v2/, archived 10 Dec 2026; films now play from Vimeo). Locally the
// page's ../<folder>/ is /<folder>/ on this server, mapped to that sibling folder.
let SIBLINGS = null;
async function siblings() {
  if (!SIBLINGS) { const { KIT } = await import('./kit.mjs'); SIBLINGS = (KIT.siblings || []).map((s) => [`/${s}/`, normalize(join(ROOT, '..', s))]); }
  return SIBLINGS;
}

export async function startServer(port = 0) {
  const sib = await siblings();
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p.endsWith('/')) p += 'index.html';
    const from = sib.find(([prefix]) => p.startsWith(prefix));
    const base = from ? from[1] : ROOT;
    const file = from ? normalize(join(base, p.slice(from[0].length))) : normalize(join(ROOT, p));
    if (!file.startsWith(base) || !existsSync(file) || !statSync(file).isFile()) { res.writeHead(404); res.end('not found'); return; }
    const type = TYPES[extname(file).toLowerCase()] || 'application/octet-stream';
    const size = statSync(file).size;
    // byte ranges (the video player seeks with Range requests, as on any real web server or LMS)
    const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
    if (range) {
      const start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
      const end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
      if (start >= size || start > end) { res.writeHead(416, { 'Content-Range': `bytes */${size}` }); res.end(); return; }
      res.writeHead(206, { 'Content-Type': type, 'Cache-Control': 'no-store', 'Accept-Ranges': 'bytes', 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': end - start + 1 });
      send(createReadStream(file, { start, end }), res);
      return;
    }
    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store', 'Accept-Ranges': 'bytes', 'Content-Length': size });
    send(createReadStream(file), res);
  });
  return new Promise((resolve) => server.listen(port, '127.0.0.1', () => resolve(server)));
}

if (process.argv[1] && normalize(process.argv[1]) === normalize(fileURLToPath(import.meta.url))) {
  const { KIT } = await import('./kit.mjs');
  const server = await startServer(Number(process.env.PORT) || KIT.port || 8140);
  console.log(`Serving ${ROOT} at http://127.0.0.1:${server.address().port}/  (dev jump: ?screen=S05; the whole lesson: /review.html)`);
}
