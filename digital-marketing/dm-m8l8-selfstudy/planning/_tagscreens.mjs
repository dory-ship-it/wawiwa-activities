// Draws the five tag screens of F0 after the deck's captures (slides 64 to 67), without the deck's red marks and with no account number.
// node planning/_tagscreens.mjs  writes assets/img/m8l8/tag-*.png and prints each clickable place in percent.
import puppeteer from 'puppeteer-core';
import { chromePath } from '../tools/lib.mjs';
const W = 900, H = 400;
const css = `*{box-sizing:border-box}body{margin:0;width:${W}px;height:${H}px;background:#fff;font:400 22px/1.3 "Segoe UI",sans-serif;color:#1d2226;position:relative;overflow:hidden}b{font-weight:600}small{display:block;font-size:18px;color:#4b5963}
.menu{padding:26px 34px;width:430px;border-right:1px solid #d5dbe0;height:100%}.menu p{margin:0;padding:15px 0 15px 46px}.menu h1{margin:0 0 8px;font:600 25px/1.4 "Segoe UI"}.row{display:flex;align-items:center;gap:20px;height:104px;border-top:1px solid #d5dbe0;padding:0 26px}.row i{width:44px;height:44px;border-radius:50%;background:#dfe7ec;flex:none}
.pad{padding:26px 40px}.link{color:#0a66c2;font-weight:600}.id{display:inline-block;padding:6px 18px;background:#eef1f3;letter-spacing:4px;margin-left:12px;font-weight:600}.card{margin:18px;border:1px solid #d5dbe0;border-radius:10px;height:364px;padding:0 30px}.card h1{margin:0 -30px;padding:16px 30px;font:400 23px/1.3 "Segoe UI";border-bottom:1px solid #e3e7ea}.in{border:1px solid #aeb8bf;border-radius:4px;height:46px;margin-top:4px}
.btn{display:inline-block;background:#0a66c2;color:#fff;font-weight:600;padding:12px 26px;border-radius:3px}.drop{margin-top:10px;width:430px;border:1px solid #d5dbe0;box-shadow:0 6px 18px rgba(0,0,0,.14);padding:8px 0}.drop div{padding:12px 24px}`;
const S = {
  'tag-menu': `<div class="menu"><h1>Analyze</h1><p id="insight">Insight tag</p><p id="demo">Website demographics</p><p id="conv">Conversion tracking</p></div>`,
  'tag-way': `<div style="padding:22px 26px 14px;font-weight:600">Choose how to install your tag</div><div class="row" id="self"><i></i><div><b>I will install the tag myself</b><small>Get the tag code to add to your website</small></div></div><div class="row" id="dev"><i></i><div><b>I will send the tag to a developer</b><small>Send the tag by email, with instructions</small></div></div><div class="row" id="gtm"><i></i><div><b>I will use a tag manager</b><small>Add the tag without changing your website’s code</small></div></div>`,
  'tag-id': `<div class="pad"><b>I will use a tag manager</b><p style="margin:14px 0 0">Copy your LinkedIn partner ID, and go to the tag manager you want to use.</p><p class="link" id="more" style="margin:10px 0;width:fit-content;padding:8px 0">Learn more about using tag managers</p><p id="pid" style="margin:14px 0;width:fit-content;padding:6px 0">Your partner ID: <span class="id">0000000</span></p><div style="border-top:1px solid #b9c2c8;margin-top:26px"></div><p class="link" id="go" style="margin:8px 0;width:fit-content;padding:8px 0">Google tag manager</p></div>`,
  'tag-gtm': `<div class="card"><h1>Tag Configuration</h1><small style="margin-top:14px">Tag type</small><div class="in" id="type" style="height:66px;display:flex;align-items:center;padding:0 18px"><b>LinkedIn Insight</b></div><div id="field" style="margin-top:16px;width:420px"><small>Insight Tag ID</small><div class="in"></div></div><div id="adv" style="margin-top:20px;width:fit-content;padding:8px 0">› &nbsp;Advanced Settings</div></div>`,
  'tag-new': `<div class="pad"><span class="btn">Create Conversion &nbsp;▾</span><div class="drop"><div id="on"><b>Online Conversion</b><small>Track activity on your website</small></div><div id="off"><b>Offline Conversion</b><small>Track offline activity</small></div></div></div>`,
};
const b = await puppeteer.launch({ executablePath: chromePath(), headless: true }), p = await b.newPage();
await p.setViewport({ width: W, height: H, deviceScaleFactor: 2 });
for (const [n, html] of Object.entries(S)) {
  await p.setContent(`<style>${css}</style>${html}`);
  await p.screenshot({ path: `assets/img/m8l8/${n}.png` });
  console.log(n, JSON.stringify(await p.evaluate((w, h) => [...document.querySelectorAll('[id]')].map((e) => { const r = e.getBoundingClientRect(); return [e.id, ...[(r.left - 8) / w, r.top / h, (r.width + 16) / w, r.height / h].map((v) => +(v * 100).toFixed(1))]; }), W, H)));
}
await b.close();
