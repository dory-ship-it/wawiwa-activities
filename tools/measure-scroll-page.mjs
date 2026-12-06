// Embed height of a scrolling page (version A rule, AI in Data handoff of 6 Dec 2026): every <details> open, every
// [hidden] Learn card shown, at widths 560 and 1000 (and 760, 820 for the record); the tallest + 16.
// Usage (from the repo root): node tools/measure-scroll-page.mjs <folder> [<folder> ...]
// Uses the puppeteer-core installed for the kit tests (ai-for-everyone/self-study/node_modules).
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, extname, resolve } from 'node:path';
const ROOT = resolve('.');
const { default: puppeteer } = await import(join(ROOT, 'ai-for-everyone/self-study/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js'));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.vtt': 'text/vtt' };
const server = createServer((req, res) => {
  let p = join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if (existsSync(p) && statSync(p).isDirectory()) p = join(p, 'index.html');
  if (!existsSync(p)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': TYPES[extname(p)] || 'application/octet-stream' });
  res.end(readFileSync(p));
}).listen(0);
const port = server.address().port;
const chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const browser = await puppeteer.launch({ executablePath: chrome, headless: true, args: ['--no-first-run', '--hide-scrollbars', '--mute-audio'] });
const page = await browser.newPage();
for (const folder of process.argv.slice(2)) {
  const out = {};
  for (const w of [560, 760, 820, 1000]) {
    await page.setViewport({ width: w, height: 900 });
    await page.goto(`http://127.0.0.1:${port}/${folder}/`, { waitUntil: 'networkidle0' });
    await page.evaluate(() => document.fonts.ready);
    const h = await page.evaluate(async () => {
      document.querySelectorAll('details').forEach((d) => { d.open = true; });
      document.querySelectorAll('[hidden]').forEach((el) => { if (!el.closest('script,template,noscript')) el.hidden = false; });
      await new Promise((r) => setTimeout(r, 300));
      return Math.ceil(Math.max(document.documentElement.scrollHeight, document.body.scrollHeight));
    });
    out[w] = h;
  }
  const max = Math.max(...Object.values(out));
  console.log(folder, JSON.stringify(out), 'tallest', max, 'embedHeight', max + 16);
}
await browser.close();
server.close();
