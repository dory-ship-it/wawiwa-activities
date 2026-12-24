// Checks every built page in a real browser, with the coach's network blocked (so the offline rules answer).
//   PW=/path/to/node_modules-folder node vibe-coding-es/_build/test_pages.mjs [s03 ...]
// Per page: no script errors; every good example passes and every weak one gets its message; personal data is stopped before
// a call; the call carries the grounding and no lesson code; answers survive a reload; the PDF is valid; axe (WCAG 2.1 AA) in light
// and dark; no sideways scroll at 320; embed height (tallest of 1000 and 760 wide, everything open, + 16).
import {createServer} from 'node:http'; import {readFileSync, existsSync, writeFileSync} from 'node:fs'; import {execFileSync} from 'node:child_process';
import {join, dirname} from 'node:path'; import {fileURLToPath, pathToFileURL} from 'node:url';
const HERE=dirname(fileURLToPath(import.meta.url)), ROOT=dirname(HERE), PW=process.env.PW;
const {launch}=await import(pathToFileURL(join(PW,'br.mjs')).href); const AXE=readFileSync(join(PW,'node_modules/axe-core/axe.min.js'),'utf8');
const T=JSON.parse(execFileSync('python3',[join(HERE,'build.py'),'--tests'],{maxBuffer:1e8})); const want=process.argv.slice(2);
const ids=Object.keys(T).filter(i=>!want.length||want.some(w=>i.includes('-'+w+'-')));
const srv=createServer((q,r)=>{const p=join(ROOT,decodeURIComponent(q.url.split('?')[0]),'index.html'); if(!existsSync(p)){r.writeHead(404);return r.end();} r.writeHead(200,{'content-type':'text/html'}); r.end(readFileSync(p));}).listen(0);
const base='http://127.0.0.1:'+srv.address().port+'/';
const face=w=>`@font-face{font-family:Assistant;font-weight:${w};src:url(data:font/woff2;base64,${readFileSync(join(PW,`node_modules/@fontsource/assistant/files/assistant-latin-${w}-normal.woff2`)).toString('base64')})}`;
const FONTS=[400,600,700].map(face).join('');
const b=await launch(); const heights={}; let bad=0;
async function one(id){
  const errs=[], sent=[]; const say=m=>{errs.push(m);};
  const cx=await b.newContext({acceptDownloads:true}); const p=await cx.newPage();
  p.on('pageerror',e=>say('script error '+e)); let live=false;
  await cx.route('**/*',r=>{const u=r.request().url(); if(u.startsWith(base)) return r.continue();
    if(u.includes('fonts.googleapis')) return r.fulfill({contentType:'text/css',body:FONTS});
    if(u.includes('practice-studio-proxy')){ sent.push(r.request().postData()); return live?r.fulfill({contentType:'application/json',body:JSON.stringify({ok:true,text:'Prueba <b>en vivo</b>\\nlínea dos',usage:{input_tokens:1,output_tokens:1}})}):r.abort(); } return r.abort();});
  await p.goto(base+id+'/'); await p.evaluate(()=>document.fonts.ready);
  const act=await p.evaluate(()=>JSON.parse(document.getElementById('activity').textContent));
  const ask=async(t,v)=>{ return p.evaluate(async([t,v])=>{const a=document.getElementById(t); a.readOnly=false; a.value=v; a.dispatchEvent(new Event('input',{bubbles:true}));
      const o=document.getElementById('out-'+t); o.innerHTML=''; o.hidden=true; document.querySelector('button.coach[data-task="'+t+'"]').click();
      for(let i=0;i<200&&(o.hidden||!o.querySelector('.body'));i++) await new Promise(r=>setTimeout(r,10)); return o.innerText;},[t,v]); };
  const tick=(t,on)=>p.evaluate(([t,on])=>document.querySelectorAll('#card-'+t+' [data-chk]').forEach(c=>{c.checked=on;}),[t,on]);
  for(const t of act.task_ids){ const x=T[id][t]; if(!x){say(t+': no example answers');continue;}
    await tick(t,true); const ok=act.offline.ok[t];
    for(const g of [].concat(x.good)){ const got=await ask(t,g); if(!got.includes(ok)) say(`${t} GOOD fails: ${got.replace(/\s+/g,' ').slice(0,170)}`); }
    for(const [w,frag] of x.weak){ const got=await ask(t,w); if(!got.includes(frag)) say(`${t} WEAK "${w.slice(0,40)}" expected "${frag}": ${got.replace(/\s+/g,' ').slice(0,170)}`); } }
  const t0=act.task_ids[0]; let n=sent.length; const pii=await ask(t0,'Me escribe a ana.perez@correo.cl y su teléfono es +56 9 1234 5678 desde ayer'); if(sent.length!==n||!pii.includes('Alto')) say('personal data not stopped');
  n=sent.length; const key=await ask(t0,'Mi clave es sk-proj-abcdefghijk1234567890 y la pegué en el chat ayer'); if(sent.length!==n||!key.includes('Alto')) say('key not stopped');
  live=true; for(const t of act.task_ids) if(T[id][t]) await ask(t,[].concat(T[id][t].good)[0]); const last=JSON.parse(sent.at(-1)||'{}');
  if(!last.grounding||last.grounding.length<800) say('no grounding sent'); if(/\bC\d+\b/.test(last.call||'')) say('lesson code sent'); if(!/Rúbrica/.test(last.call||'')) say('no rubric sent');
  const lv=await p.evaluate(t=>document.getElementById('out-'+t).innerText,act.task_ids.at(-1)); if(!lv.includes('<b>en vivo</b>')) say('live reply not escaped/shown: '+lv);
  await p.evaluate(()=>document.querySelectorAll('[data-chk]').forEach(c=>{c.checked=true;c.dispatchEvent(new Event('change',{bubbles:true}));}));
  await p.click('#mkpath'); const path=await p.innerText('#pathout'); if(!path.includes(act.offline.all_pass)) say('path: '+path.slice(0,160));
  await p.reload(); const back=await p.evaluate(t=>document.getElementById(t).value,t0); if(back!==[].concat(T[id][t0].good)[0].replace(/\r/g,'')) say('answers not kept after reload');
  for(const sel of ['#mkpdf','#mkblank']){ const [d]=await Promise.all([p.waitForEvent('download',{timeout:8000}),p.click(sel)]); const f=readFileSync(await d.path()); const s=f.toString('latin1');
    if(!s.startsWith('%PDF-1.4')||!/%%EOF\s*$/.test(s)) say('bad pdf'); if(/https?:/.test(s)) say('address in pdf'); const nm=await p.evaluate(()=>[...document.querySelectorAll('a[download]')].at(-1).download); if(!/^Wawiwa - Vibe Coding S\d\d - (Práctica en (clase|casa)( \d)?|Demo Day)( - Plantilla en blanco)?\.pdf$/.test(nm)) say('pdf name '+nm);
    if(process.env.SHOTS) writeFileSync(join(process.env.SHOTS,id+(sel==='#mkpdf'?'':'-blank')+'.pdf'),f); }
  await p.evaluate(AXE);
  for(const scheme of ['light','dark']){ await p.emulateMedia({colorScheme:scheme,reducedMotion:'reduce'}); await p.evaluate(s=>{document.body.style.background=s==='dark'?'#0F1514':'#fff'; document.querySelectorAll('details').forEach(d=>d.open=true);},scheme);
    const v=await p.evaluate(async()=>(await axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa']})).violations.map(v=>v.id+' '+v.nodes.length+' '+v.nodes[0].html.slice(0,90))); if(v.length) say('axe '+scheme+': '+v.join(' | ')); }
  await p.emulateMedia({colorScheme:'light'}); let h=0; const each={};
  for(const w of [320,760,1000]){ await p.setViewportSize({width:w,height:900}); const m=await p.evaluate(()=>{document.querySelectorAll('[hidden]').forEach(e=>{if(e.closest('main')&&!e.closest('script'))e.hidden=false;}); return [document.documentElement.scrollWidth-innerWidth,Math.ceil(document.body.scrollHeight)];});
    if(m[0]>0) say('sideways scroll at '+w+': '+m[0]); each[w]=m[1]; if(w>400) h=Math.max(h,m[1]); }
  heights[id]=h+16;
  if(process.env.SHOTS){ await p.setViewportSize({width:760,height:900}); await p.screenshot({path:join(process.env.SHOTS,id+'.png'),fullPage:true}); }
  await cx.close(); if(errs.length) bad++; console.log((errs.length?'FAIL ':'ok   ')+id+' '+act.task_ids.length+' tasks, height '+heights[id]+errs.map(e=>'\n     - '+e).join(''));
}
const q=ids.slice(); await Promise.all([0,1,2].map(async()=>{ while(q.length){ const i=q.shift(); try{ await one(i);}catch(e){bad++;console.log('FAIL '+i+' '+e);} } }));
if(!want.length) writeFileSync(join(HERE,'heights.json'),JSON.stringify(Object.fromEntries(Object.entries(heights).sort()),null,1)+'\n');
await b.close(); srv.close(); console.log(bad?bad+' page(s) with problems':'all '+ids.length+' pages pass'); process.exit(bad?1:0);
