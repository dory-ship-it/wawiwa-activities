// The two film key pictures, 1920 x 1080, into planning/img/key1.jpg and key2.jpg. Run: node keys.mjs
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
const require = createRequire(new URL('../../../eai-m4l4-selfstudy/package.json', import.meta.url));
const pp = require('puppeteer-core');
const d = (u, m) => `data:${m};base64,${readFileSync(new URL(u, import.meta.url)).toString('base64')}`;
const f = (w) => `@font-face{font-family:A;font-weight:${w};src:url(${d(`../../../eai-m4l4-selfstudy/assets/fonts/assistant-latin-${w}-normal.woff2`, 'font/woff2')})}`;
const base = `*{box-sizing:border-box}${[400, 700, 800].map(f).join('')}body{margin:0;width:1920px;height:1080px;overflow:hidden;position:relative;font:400 34px/1.3 A;background:#000}div{position:absolute}.bg{inset:-20px;background-size:cover;background-position:center}`;
const k1 = `<style>${base}
.row{left:330px;top:300px;width:1260px;height:150px;border-radius:18px;background:rgba(236,247,246,.97);box-shadow:0 0 90px rgba(90,179,170,.75),0 30px 50px rgba(0,0,0,.6);color:#10293A}
.row span{position:absolute;top:28px;font-size:28px;color:#33515f}.row b{position:absolute;top:66px;font-size:42px}
.inv{left:660px;top:610px;width:600px;height:760px;background:#fffdf7;border-radius:8px;transform:perspective(1500px) rotateX(10deg) rotate(-3deg);box-shadow:0 50px 90px rgba(0,0,0,.85),0 0 100px rgba(90,179,170,.35);padding:44px;color:#16293A}
.inv h1{font:800 76px/1 A;margin:0 0 18px}.inv p{margin:0;font-size:34px;line-height:1.35}.inv i{display:block;height:3px;background:#b9b2a5;margin:22px 0}.lab{color:#fff;font:800 58px/1 A;text-shadow:0 4px 24px #000}</style>
<div class="bg" style="background-image:url(${d('../img/film1.jpg', 'image/jpeg')});filter:brightness(1.05)"></div><div style="inset:0;background:radial-gradient(circle at 50% 60%,transparent 40%,rgba(0,0,0,.55))"></div>
<div class="lab" style="left:330px;top:216px">Data</div><div class="lab" style="left:330px;top:760px">Files</div>
<div class="row"><span style="left:40px">Order</span><b style="left:40px">1043</b><span style="left:230px">Customer</span><b style="left:230px">Harbour Cafe</b><span style="left:600px">Status</span><b style="left:600px">Billed</b><span style="left:850px">Invoice</span><b style="left:850px;color:#1f6470">its place on the shelf</b></div>
<svg width="1920" height="1080" style="position:absolute;left:0;top:0"><path d="M1360 430 C1360 560 1110 520 1080 650" fill="none" stroke="#8fe0d6" stroke-width="16" opacity=".35"/><path d="M1360 430 C1360 560 1110 520 1080 650" fill="none" stroke="#d9fffa" stroke-width="6"/><circle cx="1360" cy="430" r="13" fill="#d9fffa"/></svg>
<div class="inv"><h1>Invoice</h1><p>Order 1043</p><p>Harbour Cafe</p><i></i><p>Coffee beans, 2 kg <span style="float:right">90</span></p><i></i><p><b>Total <span style="float:right">90</span></b></p></div>
<svg width="1920" height="1080" style="position:absolute;left:0;top:0"><circle cx="1080" cy="652" r="15" fill="#5AB3AA" stroke="#fff" stroke-width="5"/></svg>`;
const k2 = `<style>${base}
.s{left:130px;font:800 92px/1.22 A;color:#fff;text-shadow:0 4px 26px rgba(0,0,0,.9)}.t{color:#8fe0d6}
.old{left:1180px;top:560px;font:800 74px/1 A;color:#c9d2d6;transform:rotate(17deg);filter:blur(2.5px);opacity:.62}
.log{left:150px;top:700px;width:1130px;height:150px;background:#fffdf7;color:#16293A;border-radius:6px;transform:rotate(-2deg);box-shadow:0 40px 70px rgba(0,0,0,.8),0 0 0 6px rgba(242,181,74,.95);padding:42px 46px;font:700 46px/1.4 Consolas,monospace}
.log span{color:#A30000}</style>
<div class="bg" style="background-image:url(${d('../img/film2.jpg', 'image/jpeg')});filter:blur(5px) brightness(.62)"></div><div style="inset:0;background:linear-gradient(90deg,rgba(4,14,20,.72),rgba(4,14,20,.2))"></div>
<div class="old">doesn’t work</div>
<div class="s" style="top:210px">The status<br><span class="t">goes back to New</span><br><span class="t">after a reload.</span></div>
<svg width="1920" height="1080" style="position:absolute;left:0;top:0"><g stroke="#F2B54A" stroke-width="7" fill="none" opacity=".75"><path d="M1290 750 C1480 730 1620 690 1800 600"/><path d="M1290 800 C1500 790 1660 760 1860 690" opacity=".5"/></g></svg>
<div class="log">10:02:17  order status update, <span>failed</span></div>`;
const b = await pp.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const pg = await b.newPage(); await pg.setViewport({ width: 1920, height: 1080 });
for (const [n, h] of [['key1', k1], ['key2', k2]]) { await pg.setContent(`<!doctype html><meta charset="utf-8">${h}`); await pg.evaluate(() => document.fonts.ready); await pg.screenshot({ path: fileURLToPath(new URL(`../img/${n}.jpg`, import.meta.url)), type: 'jpeg', quality: 84 }); }
await b.close();
