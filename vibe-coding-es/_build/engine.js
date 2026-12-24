
(function(){
"use strict";
var ACT = JSON.parse(document.getElementById('activity').textContent);
var LIVE = { enabled:true, proxy_url:'https://practice-studio-proxy.dory-08e.workers.dev',
  session_token_cap:25000, model:null,
  grounding:(document.getElementById('grounding-pack')||{}).textContent||'' };
var CALL_TIMEOUT_MS = 30000, usedTokens = 0;
var KEY = 'wawiwa:'+ACT.meta.id;
var IDS = __IDS__;

/* ---------- persistence: on-device only ---------- */
function save(){
  var s={a:{},c:[]};
  IDS.forEach(function(i){ var e=document.getElementById(i); if(e) s.a[i]=e.value; });
  document.querySelectorAll('[data-chk]').forEach(function(b){ if(b.checked) s.c.push(b.dataset.chk); });
  try{ localStorage.setItem(KEY, JSON.stringify(s)); }catch(e){}
}
(function load(){
  var s; try{ s=JSON.parse(localStorage.getItem(KEY)||'null'); }catch(e){}
  if(!s) return;
  IDS.forEach(function(i){ var e=document.getElementById(i); if(e&&s.a&&s.a[i]!=null) e.value=s.a[i]; });
  (s.c||[]).forEach(function(n){ var b=document.querySelector('[data-chk="'+n+'"]'); if(b) b.checked=true; });
})();
document.addEventListener('input', save); document.addEventListener('change', save);

/* ---------- redact before anything leaves the page ---------- */
var REDACT=[
  {re:/[\w.+-]+@[\w-]+\.[\w.]{2,}/g, sub:'[email removed]'},
  {re:/\+\d{1,3}(?:[\s.()\-]*\d){7,}/g, sub:'[number removed]'},  /* a phone number with a country code: +52 55 1234 5678 */
  {re:/\b\d{3}[-\s]\d{2,3}[-\s]\d{4}\b/g, sub:'[id removed]'},
  {re:/\b\d{1,5}\s*(?:st|nd|rd|th)?[\s,]+[A-Za-z0-9.'\u2019-]+[\s,]+(?:street|st|avenue|ave|road|rd|boulevard|blvd|lane|ln|drive|dr|court|ct|place|pl|way)\b/gi, sub:'[address removed]'},
  {re:/\b(?:zip|postal)\s*code\b\s*(?:is|:|=|,)?\s*[A-Za-z0-9][A-Za-z0-9-]{2,9}\b/gi, sub:'[postcode removed]'},
  /* Spanish phrasing (16 Dec 2026): the same details the on-screen check blocks */
  {re:/\bmi\s+(?:n[uú]mero\s+(?:de\s+)?)?(?:celular|cel|m[oó]vil|tel[eé]fono|tel|whats\s?app)\s*(?:es|:|=)?\s*[+(]?\d[\d\s().\-]*/gi, sub:'[number removed]'},
  {re:/\bmi\s+(?:correo(?:\s+electr[oó]nico)?|e-?mail|mail)\s*(?:es|:|=)?\s*[\w.+-]+\s*(?:@|arroba(?![A-Za-z]))\s*[\w.-]*/gi, sub:'[email removed]'},
  {re:/\b(?:calle|avenida|av\.?|avda\.?|bulevar|boulevard|blvd\.?|calzada|callej[oó]n|prolongaci[oó]n)\s+[A-ZÁÉÍÓÚÑ0-9][A-Za-z0-9ÁÉÍÓÚÑáéíóúñü.'’-]*(?:\s+[A-Za-zÁÉÍÓÚÑáéíóúñü.'’-]+){0,3}?\s*,?\s*(?:#|n[uú]m\.?|no\.?|n[°º]\.?)?\s*\d{1,5}\b/gi, sub:'[address removed]'},
  {re:/\bcolonia\s+(?!(?:de|del|la|el|los|las|y)(?![A-Za-zÁÉÍÓÚÑáéíóúñü]))[A-ZÁÉÍÓÚÑ][A-Za-zÁÉÍÓÚÑáéíóúñü'’-]+/gi, sub:'[address removed]'},
  {re:/\b(?:c\.\s?p\.|c[oó]digo\s+postal)\s*(?:es|:|=)?\s*\d{4,5}\b/gi, sub:'[postcode removed]'},
  {re:/\bme\s+llamo\s+["“']?(?!(?:la|el|los|las|lo|le|un|una|a|al|de|del|que|por|para|con|en|y|o|mucho|poco|as[ií])(?![A-Za-zÁÉÍÓÚÑáéíóúñü]))[A-ZÁÉÍÓÚÑ][A-Za-zÁÉÍÓÚÑáéíóúñü'’-]+/gi, sub:'[name removed]'},
  {re:/\b(?:mi|su|tu)\s+(?:[a-záéíóúñ]+\s+){0,2}nombre\s*(?:completo\s*|real\s*)?(?:es|era|:|=)\s*["“']?(?!(?:la|el|los|las|lo|le|un|una|a|al|de|del|que|por|para|con|en|y|o|mucho|poco|as[ií])(?![A-Za-zÁÉÍÓÚÑáéíóúñü]))[A-ZÁÉÍÓÚÑ][A-Za-zÁÉÍÓÚÑáéíóúñü'’-]+/gi, sub:'[name removed]'},
  {re:/\b(?:nombre\s+(?:completo|real|legal)|apellidos?)\s*(?:es|son|era|:|=)\s*["“']?(?!(?:la|el|los|las|lo|le|un|una|a|al|de|del|que|por|para|con|en|y|o|mucho|poco|as[ií])(?![A-Za-zÁÉÍÓÚÑáéíóúñü]))[A-ZÁÉÍÓÚÑ][A-Za-zÁÉÍÓÚÑáéíóúñü'’-]+/gi, sub:'[name removed]'},
  {re:/\b(?:el|la)\s+(?:cliente|clienta|colega|colaborador(?:a)?|emplead[oa]|gerente|contacto|estudiante|candidat[oa]|persona|due[ñn][oa]|propietari[oa]|soci[oa]|v[ií]ctima|reclutador(?:a)?)\b[^.\n]{0,28}?\b(?:se\s+llama|llamad[oa]|de\s+nombre|cuyo\s+nombre\s+es)\s*["“']?(?!(?:la|el|los|las|lo|le|un|una|a|al|de|del|que|por|para|con|en|y|o|mucho|poco|as[ií])(?![A-Za-zÁÉÍÓÚÑáéíóúñü]))[A-ZÁÉÍÓÚÑ][A-Za-zÁÉÍÓÚÑáéíóúñü'’-]+/gi, sub:'[name removed]'},
  {re:/\b(?:fecha\s+de\s+nacimiento|naci[oó]?\s+el|nacid[oa]\s+el)\s*(?:es|:|=)?\s*\d[\w\s\/.\-]{0,20}/gi, sub:'[date removed]'},
  {re:/(?:\+?\d[\d\-\s().]{7,}\d)/g, sub:'[number removed]'},
  {re:/\b\d{7,}\b/g, sub:'[digits removed]'},
  {re:/\b[A-Za-z0-9_\-]{24,}\b/g, sub:'[token removed]'}
];
/* ---------- amounts are not phone numbers (this program only) ---------- */
function amounts(t){
  var N='(?:\\d{1,3}(?:[.,]\\d{3}){2,}|\\d{7,10})', C='(?:USD|US\\$|CLP|MXN|\\$|€)\\s?', W='(?=\\s*(?:USD|d[oó]lares|dollars|pesos|personas|people|clientes|customers|usuarios|users|hogares|households|empresas|companies|businesses|negocios|restaurantes?|restaurants?|estudiantes|students|unidades|units)(?![a-záéíóúñ]))';
  function f(m){ var d=m.replace(/^\D+/,''), p=m.slice(0,m.length-d.length); return p+(Math.round(Number(d.replace(/[.,]/g,''))/1e4)/100)+' M'; }
  t=String(t||'').replace(/\b(brand|product|company|business|app|startup|project|venture)(?:'s|’s)?\s+name\b/gi,'$1 title'); /* a brand name is not a person's name */
  return String(t||'').replace(new RegExp(C+N+'(?![\\d-])','gi'),f).replace(new RegExp('(^|[^\\d+(.,-])('+N+')'+W,'gi'),function(m,a,b){return a+f(b);});
}
function redact(t){ var o=amounts(t); REDACT.forEach(function(p){p.re.lastIndex=0;o=o.replace(p.re,p.sub);}); return o; }
/* Widened 2026-08-27. The old test was email-or-seven-digits, which let a
   name, a street and a postcode straight through. These mirror the gate in
   engine/live.js: they block the VALUE and allow the CATEGORY. */
var LOOKS_REAL = [
  /* Vibe Coding: keys and webhook addresses never belong on this page */
  /\b(?:sk|pk|rk)[-_][A-Za-z0-9_-]{12,}|\bAIza[\w-]{20,}|\bgh[pousr]_\w{20,}|\bxox[abprs]-[\w-]{10,}|\bhook\.[a-z0-9]+\.make\.com\/\S+|\bhooks\.slack\.com\/\S+/,
  /\b(?=[A-Za-z0-9_]{0,80}\d)(?=[A-Za-z0-9_]{0,80}[A-Za-z])[A-Za-z0-9_]{32,}\b/,
  /[\w.+-]+@[\w-]+\.[\w.]{2,}/,
  /\b\d{3}[-\s]\d{2,3}[-\s]\d{4}\b/,
  /\b\d{7,}\b/,
  /\b\d{1,5}\s*(?:st|nd|rd|th)?[\s,]+[A-Za-z0-9.'’-]+[\s,]+(?:street|st|avenue|ave|road|rd|boulevard|blvd|lane|ln|drive|dr|court|ct|place|pl|way)\b/i,
  /\b(?:zip|postal)\s*code\b\s*(?:is|:|=|,)?\s*[A-Za-z0-9][A-Za-z0-9-]{2,9}\b/i,
  /\b(?:full|real|last|first|maiden|legal)\s+name\s*(?:is|was|:|=)\s*["“']?[A-Z][A-Za-z'’-]+/,
  /\b(?:his|her|their|my)\s+(?:[a-z]+\s+){0,2}name\s*(?:is|was|:|=)\s*["“']?[A-Z][A-Za-z'’-]+/i,
  /\b(?:is|was|are|were)\s+named\s+["“']?[A-Z][A-Za-z'’-]+\s+[A-Z][A-Za-z'’-]+/,
  /\bsurname\s*(?:is|was|:|=)\s*["“']?[A-Z][A-Za-z'’-]+/i,
  /\b(?:the\s+(?:owner|manager|contact|partner|target|victim|customer|client|employee|colleague|student|person|candidate|recruiter))\b[^.\n]{0,28}\b(?:named|name\s*(?:is|was|:|=)|called)\s*["“']?[A-Z][A-Za-z'’-]+/i,
  /\b(?:date\s+of\s+birth|d\.?o\.?b\.?|born(?:\s+on)?)\s*(?:is|:|=)?\s*\d/i,
  /* Added 16 Dec 2026: phone numbers written with a country code and spaces, the Mexican
     local format, and the same personal details in Spanish phrasing. */
  /\+\d{1,3}(?:[\s.()\-]*\d){7,}/,
  /(?:\(\d{2,3}\)\s?|\b\d{2}[\s.\-])\d{4}[\s.\-]\d{4}\b/,
  /\bme\s+llamo\s+["“']?(?!(?:la|el|los|las|lo|le|un|una|a|al|de|del|que|por|para|con|en|y|o|mucho|poco|as[ií])(?![A-Za-zÁÉÍÓÚÑáéíóúñü]))[A-ZÁÉÍÓÚÑ][A-Za-zÁÉÍÓÚÑáéíóúñü'’-]+/i,
  /\b(?:mi|su|tu)\s+(?:[a-záéíóúñ]+\s+){0,2}nombre\s*(?:completo\s*|real\s*)?(?:es|era|:|=)\s*["“']?(?!(?:la|el|los|las|lo|le|un|una|a|al|de|del|que|por|para|con|en|y|o|mucho|poco|as[ií])(?![A-Za-zÁÉÍÓÚÑáéíóúñü]))[A-ZÁÉÍÓÚÑ][A-Za-zÁÉÍÓÚÑáéíóúñü'’-]+/i,
  /\b(?:nombre\s+(?:completo|real|legal)|apellidos?)\s*(?:es|son|era|:|=)\s*["“']?(?!(?:la|el|los|las|lo|le|un|una|a|al|de|del|que|por|para|con|en|y|o|mucho|poco|as[ií])(?![A-Za-zÁÉÍÓÚÑáéíóúñü]))[A-ZÁÉÍÓÚÑ][A-Za-zÁÉÍÓÚÑáéíóúñü'’-]+/i,
  /\b(?:el|la)\s+(?:cliente|clienta|colega|colaborador(?:a)?|emplead[oa]|gerente|contacto|estudiante|candidat[oa]|persona|due[ñn][oa]|propietari[oa]|soci[oa]|v[ií]ctima|reclutador(?:a)?)\b[^.\n]{0,28}?\b(?:se\s+llama|llamad[oa]|de\s+nombre|cuyo\s+nombre\s+es)\s*["“']?(?!(?:la|el|los|las|lo|le|un|una|a|al|de|del|que|por|para|con|en|y|o|mucho|poco|as[ií])(?![A-Za-zÁÉÍÓÚÑáéíóúñü]))[A-ZÁÉÍÓÚÑ][A-Za-zÁÉÍÓÚÑáéíóúñü'’-]+/i,
  /\b(?:calle|avenida|av\.?|avda\.?|bulevar|boulevard|blvd\.?|calzada|callej[oó]n|prolongaci[oó]n)\s+[A-ZÁÉÍÓÚÑ0-9][A-Za-z0-9ÁÉÍÓÚÑáéíóúñü.'’-]*(?:\s+[A-Za-zÁÉÍÓÚÑáéíóúñü.'’-]+){0,3}?\s*,?\s*(?:#|n[uú]m\.?|no\.?|n[°º]\.?)?\s*\d{1,5}\b/i,
  /\bcolonia\s+(?!(?:de|del|la|el|los|las|y)(?![A-Za-zÁÉÍÓÚÑáéíóúñü]))[A-ZÁÉÍÓÚÑ][A-Za-zÁÉÍÓÚÑáéíóúñü'’-]+/i,
  /\b(?:c\.\s?p\.|c[oó]digo\s+postal)\s*(?:es|:|=)?\s*\d{4,5}\b/i,
  /\bmi\s+(?:n[uú]mero\s+(?:de\s+)?)?(?:celular|cel|m[oó]vil|tel[eé]fono|tel|whats\s?app)\s*(?:es|:|=)?\s*[+(]?\d/i,
  /\bmi\s+(?:correo(?:\s+electr[oó]nico)?|e-?mail|mail)\s*(?:es|:|=)?\s*[\w.+-]+\s*(?:@|arroba(?![A-Za-z]))/i,
  /\b(?:fecha\s+de\s+nacimiento|naci[oó]?\s+el|nacid[oa]\s+el)\s*(?:es|:|=)?\s*\d/i
];
function looksReal(t){ var s=amounts(t); return LOOKS_REAL.some(function(re){ re.lastIndex=0; return re.test(s); }); }

/* ---------- live coach ---------- */
function liveOn(){ return LIVE.enabled && LIVE.proxy_url && usedTokens < LIVE.session_token_cap; }
function system(){ return __SYSTEM__; }
function callProxy(kind, call){
  if(!liveOn()) return Promise.reject(new Error('live_off'));
  var ctl = typeof AbortController!=='undefined' ? new AbortController() : null;
  var timer = ctl && setTimeout(function(){ ctl.abort(); }, CALL_TIMEOUT_MS);
  return fetch(LIVE.proxy_url, { method:'POST', headers:{'Content-Type':'application/json'},
    signal: ctl?ctl.signal:undefined,
    body: JSON.stringify({kind:kind, system:system(), grounding:LIVE.grounding, call:callText(call),
      session:{used_tokens:usedTokens}})
  }).then(function(r){ if(timer) clearTimeout(timer);
    return r.json().then(function(d){
      if(!r.ok||!d.ok) throw new Error('proxy_error');
      var u=d.usage||{}; usedTokens += (u.input_tokens||0)+(u.output_tokens||0);
      return d.text||'';
    });
  }).catch(function(e){ if(timer) clearTimeout(timer); throw e; });
}

/* ---------- offline coach: declarative, driven by ACT.offline ----------
   Identical on every page in the module. What differs per lesson lives in the
   activity JSON, so a rule change is a content edit, never a code edit. */
function tickCount(task){ return document.querySelectorAll((task?'#card-'+task+' ':'')+'[data-chk]:checked').length; }
function reRules(list){ return (list||[]).map(function(s){ return new RegExp(s,'i'); }); }
function anyHit(res, t){ return res.some(function(r){ r.lastIndex=0; return r.test(t); }); }
function review(code){ var m=ACT.lesson_map||{}; return code && m[code] ? ' Dónde repasarlo: '+m[code] : ''; }
/* Returns the first rule this answer fails, or null when it passes them all. */
function firstFail(task, t){
  var rules=(ACT.offline&&ACT.offline.rules&&ACT.offline.rules[task])||[], i, r;
  for(i=0;i<rules.length;i++){
    r=rules[i];
    if(r.pass_any && anyHit(reRules(r.pass_any), t)) return {pass:true, ok:r.ok};
    if(r.min_ticks!=null && tickCount(task)<r.min_ticks)
      return {text:String(r.msg).replace('{ticks}', tickCount(task)), review:r.review, path:r.path};
    if(r.min_len!=null && t.length<r.min_len) return r;
    if(r.any && !anyHit(reRules(r.any), t)) return r;
    if(r.none && anyHit(reRules(r.none), t)) return r;
    if(r.none_short && anyHit(reRules(r.none_short), t) && t.length<(r.short_under||90)) return r;
  }
  return null;
}
function offline(task, v){
  var t=String(v||'').trim(), o=ACT.offline||{};
  if(t.length<12) return {verdict:'empty', text:'Todavía no hay nada que revisar. Primero escribe una línea: en esta tarea, eso significa '+((o.first_line||{})[task]||'una línea tuya.')};
  if(looksReal(t)) return {verdict:'pii', text:o.pii_text||'Alto: eso parece un dato real. Esta práctica es solo a nivel de descripción. Reemplaza el identificador con una descripción y vuelve a revisar.'};
  var f=firstFail(task, t);
  if(f&&f.pass) return {verdict:'ok', text:f.ok||(o.ok||{})[task]||'Anotado.'};
  if(f) return {verdict:'gap', text:f.msg?String(f.msg).replace('{ticks}', tickCount(task))+review(f.review):f.text+review(f.review)};
  return {verdict:'ok', text:(o.ok||{})[task]||'Anotado.'};
}

/* The coach is told to coach against the rules in the activity config, so it is sent them:
   this task's offline rules in order, each as what is checked and the message for a miss.
   Built from ACT.offline, so it can never drift from the offline coach (16 Dec 2026). */
var RUBRIC_UI={head:'Rúbrica de {task}, revisada en orden; la primera regla que no se cumple es lo que falta nombrar:',
  min_ticks:'Al menos {n} casillas marcadas (ahora {ticks}). Si no:', min_len:'Al menos {n} caracteres. Si no:',
  any:'Debe estar presente. Si falta:', none:'No debe aparecer. Si aparece:',
  none_short:'No debe aparecer en una respuesta corta (menos de {n} caracteres). Si aparece:',
  pass_any:'Si aparece, la tarea está completa:', review:'repasar', ok:'Cuando se cumplen todas las reglas:'};
function rubricFor(task){
  var o=ACT.offline||{}, rules=(o.rules||{})[task]||[], U=RUBRIC_UI, lines=[U.head.replace('{task}', task)];
  rules.forEach(function(r, i){
    var k=r.pass_any?'pass_any':(r.min_ticks!=null?'min_ticks':(r.min_len!=null?'min_len':(r.none_short?'none_short':(r.none?'none':'any'))));
    var n=k==='min_ticks'?r.min_ticks:(k==='min_len'?r.min_len:(k==='none_short'?(r.short_under||90):''));
    var m=String(k==='pass_any'?(r.ok||''):(r.msg||'')).replace('{ticks}', tickCount(task));
    lines.push((i+1)+'. '+U[k].replace('{n}', n).replace('{ticks}', tickCount(task))+' '+m+((ACT.lesson_map||{})[r.review]?' ('+U.review+' '+ACT.lesson_map[r.review]+')':''));
  });
  if((o.ok||{})[task]) lines.push(U.ok+' '+o.ok[task]);
  return lines.join('\n');
}

/* ---------- wire the coach buttons ---------- */
var NOTE_LIVE='Coach de IA · basado en el material de esta sesión';
var NOTE_OFF='Revisado en este dispositivo con la rúbrica de esta sesión.';
/* mode: 'live'    the reply came back from the proxy
   'offline' a genuine fallback, proxy unreachable or token cap reached
   'plain'   a local pre-check before any call was made, so it claims neither */
/* Line breaks (Shikama, Orlab, 16 Sep 2026: line-break characters shown in the
   coach when asking in Japanese). A line break the model writes as text (a
   literal "\\n", "\\r\\n" or "<br>") becomes a real one; text in `backticks` stays. */
function normReply(txt){
  var parts=String(txt==null?'':txt).split('`');
  for(var i=0;i<parts.length;i+=2){
    parts[i]=parts[i].replace(/\r\n?/g,'\n').replace(/\\r\\n|\\n/g,'\n').replace(/<br\s*\/?>/gi,'\n');
  }
  return parts.join('`').replace(/[ \t]+\n/g,'\n').replace(/\n{3,}/g,'\n\n').trim();
}
/* The coach call goes to the proxy as text. An object here reached the model
   as "[object Object]", so the coach never saw the answer. */
function callText(call){
  if(call==null) return '';
  if(typeof call!=='object') return String(call);
  return Object.keys(call).map(function(k){
    var v=call[k]; return k+': '+(typeof v==='string'?v:JSON.stringify(v));
  }).join('\n');
}
function render(el, txt, mode){
  el.hidden=false;
  var note = mode==='live' ? NOTE_LIVE : (mode==='offline' ? NOTE_OFF : '');
  el.innerHTML='<div class="ch"><span class="mark"><svg viewBox="0 0 24 24"><path d="M12 3.6l1.55 4.85L18.4 10l-4.85 1.55L12 16.4l-1.55-4.85L5.6 10l4.85-1.55z"/></svg></span><b>Coach</b></div>'
    + '<p class="body">'+normReply(txt).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/\n/g,'<br>')+'</p>'
    + (note?'<span class="note">'+note+'</span>':'');
}
document.querySelectorAll('button.coach').forEach(function(btn){
  btn.addEventListener('click', function(){
    var task=btn.dataset.task, ta=document.getElementById(task), out=document.getElementById('out-'+task);
    var v=ta.value;
    var off=offline(task, v);
    if(off.verdict==='empty'||off.verdict==='pii'){ render(out, off.text, 'plain'); return; }
    btn.disabled=true; var old=btn.textContent; btn.textContent='Revisando…';
    var ticks=[].map.call(document.querySelectorAll('#card-'+task+' [data-chk]:checked'), function(b){return b.nextElementSibling.textContent;});
    callProxy('task_feedback', {
      task_id:task, rubric:rubricFor(task), lesson_places:Object.keys(ACT.lesson_map||{}).map(function(k){ return ACT.lesson_map[k]; }), /* names only: a code like C4 sent here came back in the reply to the student (24 Dec 2026) */
      checklist_ticked:ticks, answer:redact(v)
    }).then(function(txt){ render(out, txt||off.text, txt?'live':'offline'); })
      .catch(function(){ render(out, off.text, 'offline'); })
      .then(function(){ btn.disabled=false; btn.textContent=old; });
  });
});

/* ---------- personal path ---------- */
/* ---------- personal path ----------
   The same rules again, read across every answer at once, so the path is never
   out of step with what the coach said task by task. */
/* An empty answer is not a pass (16 Dec 2026): unanswered tasks are named by their card
   number, and the all-pass line only appears when every task is answered and passes. */
function cardNo(id){ var c=document.querySelector('#card-'+id+' .cn'); return c?String(c.textContent).trim():id; }
function notAnswered(list){
  var l=list.length>1?list.slice(0,-1).join(', ')+' y '+list[list.length-1]:list[0];
  return 'Todavía sin responder: '+l+'. '+(list.length>1?'Escribe esas respuestas':'Escribe esa respuesta')+' y vuelve a crear tu ruta.';
}
function buildPath(){
  var out=[], seen={}, o=ACT.offline||{}, empty=[];
  IDS.forEach(function(id){
    var v=String((document.getElementById(id)||{}).value||'').trim();
    if(!v){ empty.push(cardNo(id)); return; }
    var f=firstFail(id, v);
    if(!f||f.pass) return;
    var line=(f.path||f.msg||f.text), key=String(line).slice(0,40);
    if(seen[key]) return; seen[key]=1;
    out.push([String(line).replace('{ticks}', tickCount(id)), (ACT.lesson_map||{})[f.review]||'']);
  });
  if(empty.length) out.unshift([notAnswered(empty), '']);
  if(!out.length) out.push([o.all_pass||'Tienes lo que necesita la tarea. Escríbela mientras lo tienes fresco.', (ACT.lesson_map||{})[o.all_pass_review]||'']);
  var el=document.getElementById('pathout'); el.hidden=false;
  el.innerHTML='<ul>'+out.map(function(p){
    return '<li>'+String(p[0]).replace(/&/g,'&amp;').replace(/</g,'&lt;')
      + (p[1]?'<span class="rev">'+ACT.personal_path_ui.review_prefix+p[1]+'</span>':'')+'</li>';
  }).join('')+'</ul>'+resources();
}
/* Outside reading, straight from the pack's resources list, rendered under the
   routing advice and coloured as a link, never as body text. */
function esc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;'); }
function resources(){
  var r=ACT.resources||[]; if(!r.length) return '';
  return '<div class="reslist"><span class="reshead">'
    + esc((ACT.personal_path_ui||{}).resources_heading||'Lecturas adicionales opcionales') + '</span>'
    + r.map(function(x){
        return '<p class="resitem"><a class="reslink" href="'+encodeURI(x.url)
          + '" target="_blank" rel="noopener">'+esc(x.title)+' ('+esc(x.source)+')</a>'
          + '<span class="reswhy">'+esc(x.why)+'</span></p>';
      }).join('') + '</div>';
}
document.getElementById('mkpath').addEventListener('click', buildPath);
/* Textareas print empty or clipped, so mirror each answer into a bordered
   block that only exists on paper, and stamp the Wawiwa footer line. */
function printViews(){
  IDS.forEach(function(i){
    var ta=document.getElementById(i); if(!ta) return;
    var pv=document.getElementById('pv-'+i);
    if(!pv){ pv=document.createElement('div'); pv.className='pv'; pv.id='pv-'+i;
      ta.parentNode.insertBefore(pv, ta.nextSibling); }
    pv.textContent = String(ta.value||'').trim() || 'Sin responder.';
  });
  var pf=document.getElementById('printfoot');
  if(pf) pf.textContent = 'Wawiwa Tech · '+ACT.meta.program+' · '+ACT.meta.module
    + ' · '+ACT.meta.lesson+' · Solo para uso interno';
}
window.addEventListener('beforeprint', printViews);
/* ---------- Save as PDF: a small self-contained PDF 1.4 writer, no libraries ----------
   The page builds the file itself instead of calling window.print(), so the saved
   PDF never carries a browser print header, print footer or the page URL.
   Base-14 Helvetica only: nothing is embedded and the text stays real and selectable. */
var WPDF=(function(){
"use strict";
/* Adobe base-14 advance widths, 1/1000 em, for codes 32..126 of WinAnsiEncoding.
   Real widths, so the line wrapping below is exact rather than guessed. */
var WR=('278 278 355 556 556 889 667 191 333 333 389 584 278 333 278 278 556 556 556 556 556 556 '
 +'556 556 556 556 278 278 584 584 584 556 1015 667 667 722 722 667 611 778 722 278 500 667 556 '
 +'833 722 778 667 778 722 667 611 722 667 944 667 667 611 278 278 278 469 556 333 556 556 500 '
 +'556 556 278 556 556 222 222 500 222 833 556 556 556 556 333 500 278 556 500 722 500 500 500 '
 +'334 260 334 584').split(' ');
var WB=('278 333 474 556 556 889 722 238 333 333 389 584 278 333 278 278 556 556 556 556 556 556 '
 +'556 556 556 556 333 333 584 584 584 611 975 722 722 722 722 667 611 778 722 278 556 722 611 '
 +'833 722 778 667 778 722 667 611 722 667 944 667 667 611 333 278 333 584 556 333 556 611 556 '
 +'611 556 333 611 611 278 278 556 278 889 611 611 611 611 389 556 333 611 556 778 556 556 500 '
 +'389 280 389 584').split(' ');
/* The handful of non-ASCII characters these practices actually use. All of them exist
   in WinAnsi, so they are written as their WinAnsi code with a real width. */
var EXT={'‘':[145,222,278],'’':[146,222,278],'“':[147,333,500],
 '”':[148,333,500],'–':[150,556,556],'—':[151,1000,1000],
 '…':[133,1000,1000],'·':[183,278,278],'©':[169,737,737],
 '•':[149,350,350],'§':[167,556,556],'°':[176,400,400],
 /* es-MX copy: Spanish letters, WinAnsi code, Helvetica width, Helvetica-Bold width */
 'á':[225,556,556],'é':[233,556,556],'í':[237,278,278],'ó':[243,556,611],'ú':[250,556,611],
 'ñ':[241,556,611],'ü':[252,556,611],'Á':[193,667,722],'É':[201,667,667],'Í':[205,278,278],
 'Ó':[211,778,778],'Ú':[218,722,722],'Ñ':[209,722,722],'Ü':[220,722,722],'¿':[191,611,611],
 '¡':[161,333,333],'«':[171,556,556],'»':[187,556,556],'º':[186,365,365],'ª':[170,370,370]};
var EXTW={},EK;
for(EK in EXT){ EXTW[EXT[EK][0]]=[EXT[EK][1],EXT[EK][2]]; }
/* Anything else is turned into a sensible ASCII equivalent rather than a broken glyph. */
var TR={' ':' ','\t':' ','‑':'-','‒':'-','―':'-','−':'-',
 '′':"'",'″':'"','«':'"','»':'"','‚':',','„':'"',
 '‹':'<','›':'>','×':'x','½':'1/2','¼':'1/4','¾':'3/4',
 '→':'->','←':'<-','⇒':'=>','≤':'<=','≥':'>=','≠':'!=',
 '≈':'~','±':'+/-','™':'(TM)','®':'(R)','€':'EUR','£':'GBP',
 'é':'e','è':'e','ê':'e','à':'a','á':'a','â':'a','ä':'a',
 'ç':'c','í':'i','î':'i','ó':'o','ô':'o','ö':'o','ú':'u',
 'ü':'u','ñ':'n','ß':'ss','‐':'-','ʼ':"'",'­':''};
/* Belt and braces: the whole point of this exporter is a PDF with no address in it,
   so anything URL-shaped is removed before it can reach the page. */
function noUrl(s){
  return String(s==null?'':s)
    .replace(/\bhttps?:\/\/\S+/gi,'')
    .replace(/\bwww\.\S+/gi,'')
    .replace(/\babout:blank\b/gi,'')
    .replace(/\b[\w-]+(?:\.[\w-]+)*\.(?:io|com|org|net|dev|co|gov|edu|ai|app)\b(?:\/[^\s]*)?/gi,'')
    .replace(/[ \t]{2,}/g,' ');
}
function codes(s){
  var o=[],i,ch,t;
  s=noUrl(s).replace(/\r\n?/g,'\n');
  for(i=0;i<s.length;i++){
    ch=s.charAt(i);
    if(ch==='\n'){ o.push(10); continue; }
    if(ch>=' '&&ch<='~'){ o.push(ch.charCodeAt(0)); continue; }
    if(EXT[ch]){ o.push(EXT[ch][0]); continue; }
    t=TR[ch];
    if(t!=null){ for(var j=0;j<t.length;j++) o.push(t.charCodeAt(j)); continue; }
    /* unknown character: dropped, never emitted as a broken glyph */
  }
  return o;
}
function cw(c,b){
  if(c>=32&&c<=126) return +(b?WB:WR)[c-32];
  if(EXTW[c]) return EXTW[c][b?1:0];
  return 0;
}
function wid(cs,sz,b){ var w=0,i; for(i=0;i<cs.length;i++) w+=cw(cs[i],b); return w*sz/1000; }
/* PDF literal string: escape the three characters that matter, keep bytes as bytes */
function lit(cs){
  var s='',i,c;
  for(i=0;i<cs.length;i++){
    c=cs[i];
    if(c===40||c===41||c===92) s+='\\';
    s+=String.fromCharCode(c);
  }
  return s;
}
function wrapc(cs,sz,b,maxw){
  var lines=[],cur=[],i,w,word,ww,sw=cw(32,b)*sz/1000,curw=0,words,p,paras=[],start=0;
  for(i=0;i<=cs.length;i++){ if(i===cs.length||cs[i]===10){ paras.push(cs.slice(start,i)); start=i+1; } }
  for(p=0;p<paras.length;p++){
    words=[]; start=0;
    for(i=0;i<=paras[p].length;i++){
      if(i===paras[p].length||paras[p][i]===32){ if(i>start) words.push(paras[p].slice(start,i)); start=i+1; }
    }
    cur=[]; curw=0;
    if(!words.length){ lines.push([]); continue; }
    for(i=0;i<words.length;i++){
      word=words[i]; ww=wid(word,sz,b);
      if(ww>maxw){ /* a single token wider than the column: split it by character */
        if(cur.length){ lines.push(cur); cur=[]; curw=0; }
        var seg=[],sgw=0,k;
        for(k=0;k<word.length;k++){
          var cwd=cw(word[k],b)*sz/1000;
          if(sgw+cwd>maxw&&seg.length){ lines.push(seg); seg=[]; sgw=0; }
          seg.push(word[k]); sgw+=cwd;
        }
        if(seg.length){ cur=seg; curw=sgw; }
        continue;
      }
      w=curw?curw+sw+ww:ww;
      if(w>maxw&&cur.length){ lines.push(cur); cur=word.slice(0); curw=ww; }
      else { if(cur.length) cur.push(32); cur=cur.concat(word); curw=w; }
    }
    lines.push(cur);
  }
  return lines;
}
var COL={ink:[0.200,0.271,0.306],mut:[0.361,0.431,0.467],teal:[0.353,0.702,0.667],
 tealtx:[0.180,0.431,0.463],navy:[0.145,0.341,0.467],rule:[0.812,0.886,0.886]};
function n3(v){ return (Math.round(v*1000)/1000)+''; }

function Doc(){
  this.pw=595.28; this.ph=841.89; this.mg=56.7;          /* A4 portrait, 20mm margins */
  this.x0=this.mg; this.x1=this.pw-this.mg; this.cw=this.x1-this.x0;
  this.topY=this.ph-this.mg; this.botY=this.mg+40;        /* 40pt reserved for the footer */
  this.ops=[[]]; this.pi=0; this.y=this.topY;
}
Doc.prototype.page=function(){ this.ops.push([]); this.pi++; this.y=this.topY; };
Doc.prototype.room=function(h){ if(this.y-h<this.botY) this.page(); };
/* start a new page rather than leave a heading or an accent rule orphaned at the foot */
Doc.prototype.reserve=function(h){ if(this.y-h<this.botY) this.page(); };
Doc.prototype.line=function(x,y,w,th,col){
  this.ops[this.pi].push({k:'r',x:x,y:y,w:w,h:th,c:col});
};
Doc.prototype.rule=function(th,col,before,after){
  this.y-=(before||0);
  this.room(th+2);
  this.line(this.x0,this.y,this.cw,th,col||COL.rule);
  this.y-=(th+(after||0));
};
/* One flowed text block. Wrapping is measured, so no line can pass the right margin. */
Doc.prototype.text=function(t,o){
  o=o||{};
  var sz=o.size||10.5, b=!!o.bold, ind=o.indent||0, lead=o.lead||(sz*1.32);
  var col=COL[o.col||'ink'], f=b?'F2':(o.italic?'F3':'F1');
  var cs=codes(t), maxw=this.cw-ind, ls=wrapc(cs,sz,b,maxw), i;
  this.y-=(o.before||0);
  if(o.keep){ var need=lead*Math.min(ls.length,2)+ (o.after||0) + 14; if(this.y-need<this.botY) this.page(); }
  for(i=0;i<ls.length;i++){
    if(this.y-lead<this.botY) this.page();
    this.y-=lead;
    if(ls[i].length) this.ops[this.pi].push({k:'t',x:this.x0+ind,y:this.y,s:lit(ls[i]),f:f,z:sz,c:col});
    if(o.bar) this.line(this.x0+ind-9,this.y-lead*0.22,1.7,lead,COL.teal);
  }
  this.y-=(o.after||0);
  return this;
};
/* Serialise: pages, fonts, a real xref table and startxref. */
function serialise(doc,footL,footR,title){
  var np=doc.ops.length,i,j,body=[],parts=[],pos=0,offs=[];
  /* footer on every page, sized down or wrapped so it always fits the column */
  var fsz=7.2, avail=doc.cw-72, fl=codes(footL), lines=null;
  while(fsz>5.9&&wid(fl,fsz,false)>avail) fsz-=0.3;
  lines=wrapc(fl,fsz,false,avail);
  if(lines.length>2) lines=lines.slice(0,2);
  for(i=0;i<np;i++){
    var ops=doc.ops[i];
    ops.push({k:'r',x:doc.x0,y:doc.mg+27,w:doc.cw,h:0.6,c:COL.rule});
    for(j=0;j<lines.length;j++)
      ops.push({k:'t',x:doc.x0,y:doc.mg+17-j*(fsz+1.6),s:lit(lines[j]),f:'F1',z:fsz,c:COL.mut});
    var pn=codes(footR.replace('{n}',i+1).replace('{m}',np));
    ops.push({k:'t',x:doc.x1-wid(pn,fsz,false),y:doc.mg+17,s:lit(pn),f:'F1',z:fsz,c:COL.mut});
  }
  function stream(ops){
    var s='',k,o,c;
    for(k=0;k<ops.length;k++){
      o=ops[k]; c=o.c;
      if(o.k==='r') s+=n3(c[0])+' '+n3(c[1])+' '+n3(c[2])+' rg '+n3(o.x)+' '+n3(o.y)+' '+n3(o.w)+' '+n3(o.h)+' re f\n';
      else s+='BT /'+o.f+' '+n3(o.z)+' Tf '+n3(c[0])+' '+n3(c[1])+' '+n3(c[2])+' rg 1 0 0 1 '+n3(o.x)+' '+n3(o.y)+' Tm ('+o.s+') Tj ET\n';
    }
    return s;
  }
  var kids='',objs=[];
  objs[1]='<< /Type /Catalog /Pages 2 0 R >>';
  objs[3]='<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';
  objs[4]='<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>';
  objs[5]='<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Oblique /Encoding /WinAnsiEncoding >>';
  for(i=0;i<np;i++){
    var pno=6+i*2, cno=pno+1, st=stream(doc.ops[i]);
    kids+=(i?' ':'')+pno+' 0 R';
    objs[pno]='<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+n3(doc.pw)+' '+n3(doc.ph)+'] '
      +'/Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> /Contents '+cno+' 0 R >>';
    objs[cno]={len:st.length,data:st};
  }
  objs[2]='<< /Type /Pages /Kids ['+kids+'] /Count '+np+' >>';
  var info=6+np*2;
  objs[info]='<< /Title ('+lit(codes(title))+') /Author (Wawiwa Tech) /Creator (Wawiwa practice page) /Producer (Wawiwa practice page) >>';
  function put(s){ parts.push(s); pos+=s.length; }
  put('%PDF-1.4\n%âãÏÓ\n');
  for(i=1;i<objs.length;i++){
    if(objs[i]==null) continue;
    offs[i]=pos;
    if(typeof objs[i]==='string') put(i+' 0 obj\n'+objs[i]+'\nendobj\n');
    else put(i+' 0 obj\n<< /Length '+objs[i].len+' >>\nstream\n'+objs[i].data+'endstream\nendobj\n');
  }
  var xr=pos, size=objs.length, pad=function(v){ var s=''+v; while(s.length<10) s='0'+s; return s; };
  var x='xref\n0 '+size+'\n0000000000 65535 f \n';
  for(i=1;i<size;i++) x+=(offs[i]==null?pad(0)+' 00000 f \n':pad(offs[i])+' 00000 n \n');
  put(x);
  put('trailer\n<< /Size '+size+' /Root 1 0 R /Info '+info+' 0 R >>\nstartxref\n'+xr+'\n%%EOF\n');
  var all=parts.join(''),u=new Uint8Array(all.length);
  for(i=0;i<all.length;i++) u[i]=all.charCodeAt(i)&255;
  return u;
}
return {Doc:Doc,serialise:serialise,COL:COL,noUrl:noUrl};
})();

/* ---------- read the page into an ordered list of blocks, then lay it out ---------- */
function pdfText(el){ return String((el&&el.textContent)||'').replace(/\s+/g,' ').trim(); }
/* >>> BLANK PDF >>> */
var PDF_BLANK=false;
/* <<< BLANK PDF <<< */
function pdfBuild(){
  var d=new WPDF.Doc(), M=ACT.meta||{};
  var prog=M.program||'', mod=M.module||'', les=M.lesson||'';
  /* header: programme, module and lesson, then the practice title */
  d.text(prog,{size:9.5,bold:true,col:'tealtx',after:1});
  d.text([mod,les].filter(Boolean).join(' · '),{size:9.5,col:'mut',after:6});
  d.rule(1.8,WPDF.COL.teal,0,10);
  var h1=document.querySelector('.wrap h1');
  d.text(pdfText(h1)||M.title||'Práctica',{size:19,bold:true,col:'navy',lead:24,after:12});
  if(PDF_BLANK) d.text('Plantilla en blanco',{size:9.5,bold:true,col:'tealtx',after:10}); /* BLANK PDF */

  var wrap=document.querySelector('.wrap'), kids=wrap?wrap.children:[], i, firstLead=true;
  function chkList(ul){
    var items=ul.querySelectorAll('li'),k;
    for(k=0;k<items.length;k++){
      var li=items[k], cb=li.querySelector('input[type=checkbox]');
      if(!cb) continue;
      var sp=cb.parentNode.querySelector('span'), sel=li.querySelector('select');
      var mark=(cb.checked&&!PDF_BLANK)?'[x] ':'[ ] ';
      var extra=sel?(':  '+(PDF_BLANK?'____________':sel.value)):'';
      d.text(mark+pdfText(sp)+extra,{size:9.8,col:'ink',indent:10,lead:13.2,after:0.5});
    }
    d.y-=4;
  }
  function ynList(ul){
    var items=ul.querySelectorAll('li'),k;
    for(k=0;k<items.length;k++){
      var li=items[k], q=li.querySelector('.ynq'), r=li.querySelector('input[type=radio]:checked');
      var st=PDF_BLANK?'Sí / No':(r?(r.value==='yes'?'Sí':'No'):'sin responder');
      d.text(pdfText(q)+':  '+st,{size:9.8,col:'ink',indent:10,lead:13.2,after:0.5});
    }
    d.y-=4;
  }
  function qsList(ul){
    var items=ul.querySelectorAll('li'),k;
    for(k=0;k<items.length;k++)
      d.text('·  '+pdfText(items[k]),{size:9.6,col:'mut',indent:10,lead:12.8,after:1});
    d.y-=3;
  }
  /* >>> BLANK PDF >>> */
  function blankLines(ta){
    var n=Math.max(4,Math.min(10,(parseInt(ta.getAttribute('rows'),10)||3)+1)),j;
    for(j=0;j<n;j++){ d.room(22); d.y-=22; d.line(d.x0+12,d.y,d.cw-12,0.6,WPDF.COL.rule); }
    d.y-=10;
  }
  /* <<< BLANK PDF <<< */
  function answer(ta){
    d.reserve(PDF_BLANK?130:40);
    var lab=ta.id?document.querySelector('label[for="'+ta.id+'"]'):null;
    d.text(lab?pdfText(lab):'Tu respuesta',{size:8.6,bold:true,col:'mut',before:3,after:2});
    if(PDF_BLANK){ blankLines(ta); return; }
    var v=String(ta.value||'').replace(/[ \t]+\n/g,'\n').trim();
    if(v) d.text(v,{size:10.2,col:'ink',indent:12,lead:13.6,after:7,bar:true});
    else d.text('Sin responder.',{size:10.2,col:'mut',indent:12,lead:13.6,after:7,bar:true});
  }
  function walk(node){
    var c=node.children,k;
    for(k=0;k<c.length;k++){
      var e=c[k],cl=e.className||'',tag=e.tagName;
      if(/\b(row|out|cn|pv|prs|ex|tw)\b/.test(cl)) continue;
      if(tag==='H3'||tag==='SCRIPT'||tag==='STYLE'||tag==='BUTTON') continue;
      if(tag==='TEXTAREA'){ answer(e); continue; }
      if(tag==='LABEL'||tag==='SELECT'||tag==='INPUT') continue;
      if(tag==='UL'){
        if(/\bchk\b/.test(cl)) chkList(e);
        else if(/\byn\b/.test(cl)) ynList(e);
        else qsList(e);
        continue;
      }
      if(tag==='P'){
        if(/\binstr\b/.test(cl)) d.text(pdfText(e),{size:10.4,col:'ink',after:4});
        else if(/\baid\b/.test(cl)) d.text(pdfText(e),{size:9.6,col:'mut',after:4});
        else d.text(pdfText(e),{size:9.8,col:'mut',after:4});
        continue;
      }
      if(e.children&&e.children.length) walk(e);
    }
  }
  function card(sec){
    d.reserve(62);
    d.rule(1.6,WPDF.COL.teal,9,6);
    var cn=sec.querySelector('.cn'), h3=sec.querySelector('h3');
    var head=[cn?pdfText(cn):'',h3?pdfText(h3):''].filter(Boolean).join('   ');
    if(head) d.text(head,{size:13,bold:true,col:'navy',lead:16.5,after:5,keep:true});
    walk(sec);
    d.y-=4;
  }
  function pathPanel(){
    var po=document.getElementById('pathout');
    if(PDF_BLANK||!po||po.hidden||!pdfText(po)) return;
    d.reserve(70);
    d.rule(1.8,WPDF.COL.navy,12,7);
    d.text('Tu ruta personal',{size:14,bold:true,col:'navy',lead:18,after:5,keep:true});
    var lis=po.querySelectorAll('ul > li'),k;
    for(k=0;k<lis.length;k++){
      var li=lis[k], rev=li.querySelector('.rev'), rv=rev?pdfText(rev):'';
      var cl2=li.cloneNode(true), r2=cl2.querySelector('.rev');
      if(r2) r2.parentNode.removeChild(r2);
      d.text('•  '+pdfText(cl2),{size:10.2,col:'ink',indent:4,lead:13.6,after:2});
      if(rv) d.text(rv,{size:9.2,col:'mut',indent:18,lead:12.4,after:5});
    }
    var rl=po.querySelector('.reslist');
    if(rl){
      var hd=rl.querySelector('.reshead');
      d.text(hd?pdfText(hd):'Lecturas adicionales opcionales',{size:8.8,bold:true,col:'mut',before:5,after:4});
      var items=rl.querySelectorAll('.resitem');
      for(k=0;k<items.length;k++){
        var a=items[k].querySelector('.reslink'), why=items[k].querySelector('.reswhy');
        d.text(pdfText(a),{size:9.8,bold:true,col:'tealtx',indent:4,lead:13,after:1});
        if(why) d.text(pdfText(why),{size:9.2,col:'mut',indent:4,lead:12.4,after:4});
      }
    }
  }
  for(i=0;i<kids.length;i++){
    var e=kids[i],cl=e.className||'',tag=e.tagName;
    if(tag==='H1'||tag==='SCRIPT'||tag==='STYLE') continue;
    if(/\b(warn|foot|printfoot)\b/.test(cl)) continue;      /* as on paper, the warning is not printed */
    if(/\bstage\b/.test(cl)){
      var sp=e.querySelector('span');
      d.reserve(64);
      d.text(pdfText(sp).toUpperCase(),{size:9,bold:true,col:'tealtx',before:12,after:4,keep:true});
      d.rule(0.7,WPDF.COL.rule,0,4);
      continue;
    }
    if(/\bpathpanel\b/.test(cl)){ pathPanel(); continue; }
    if(tag==='SECTION'&&/\bcard\b/.test(cl)){ card(e); continue; }
    if(tag==='P'){
      if(firstLead&&/\blead\b/.test(cl)){ firstLead=false; continue; }  /* duplicates the header line */
      d.text(pdfText(e),{size:9.8,col:'mut',after:5});
      continue;
    }
  }
  var footL='Wawiwa Tech · '+prog+' · '+mod+' · '+les+' · Solo para uso interno';
  return WPDF.serialise(d,footL,'Página {n} de {m}',pdfFileName().replace(/\.pdf$/,''));
}
/* Wawiwa - EAI M3 L1 - Class Practice.pdf, the same shape in every practice */
function pdfFileName(){
  var id=String((ACT.meta||{}).id||'practice');
  var m=/^vc-s(\d+)-(class|home)(\d?)/.exec(id);
  if(id==='vc-s10-home-es') return 'Wawiwa - Vibe Coding S10 - Demo Day.pdf';
  if(m) return 'Wawiwa - Vibe Coding S'+m[1]+' - '+(m[2]==='class'?'Práctica en clase':'Práctica en casa')+(m[3]?' '+m[3]:'')+'.pdf';
  return 'Wawiwa - '+id.replace(/[^\w -]/g,' ')+'.pdf';
}
/* Rise embeds the practice in an iframe. A cross-origin frame downloads normally; the one
   case a browser refuses a Blob download is a sandboxed frame with an opaque origin and no
   allow-downloads, and no event reports it. So the download is always attempted first, and
   the standalone tab opens only on that evidence, never instead of a download that works. */
function pdfDownloadBlocked(){
  if(window.self===window.top) return false;
  /* when the embedding page is same-origin the sandbox attribute itself is authoritative */
  try{
    var fe=window.frameElement;
    if(fe&&fe.getAttribute){
      var sb=fe.getAttribute('sandbox');
      if(sb!=null) return !/\ballow-downloads\b/.test(sb);
      return false;
    }
  }catch(e){}
  /* otherwise: an opaque origin means a sandbox, and a sandbox refuses Blob downloads
     unless allow-downloads was granted, which nothing in the frame can read */
  try{ window.localStorage.getItem('wawiwa:probe'); }catch(e){ return true; }
  try{ if(String(document.location.origin)==='null') return true; }catch(e){ return true; }
  return false;
}
function pdfStandalone(){ try{ window.open(location.href,'_blank'); }catch(e){} }
document.getElementById('mkpdf').addEventListener('click', function(){
  buildPath(); printViews();
  var bytes;
  try{ bytes=pdfBuild(); }
  catch(err){ pdfStandalone(); return; }
  var started=false;
  try{
    var url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));
    var a=document.createElement('a');
    a.href=url; a.download=pdfFileName(); a.rel='noopener'; a.tabIndex=-1; a.setAttribute('aria-hidden','true');
    a.style.cssText='position:fixed;left:-9999px;top:0;width:1px;height:1px';
    document.body.appendChild(a);
    a.click();
    started=true;
    setTimeout(function(){
      try{ a.parentNode.removeChild(a); }catch(e){}
      try{ URL.revokeObjectURL(url); }catch(e){}
    },5000);
  }catch(err2){ started=false; }
  if(!started||pdfDownloadBlocked()) pdfStandalone();
});
/* >>> BLANK PDF >>> */
/* the blank template: the same file, built with PDF_BLANK on, so it carries
   no answer, no tick, no choice and no personal path. Works at any time. */
document.getElementById('mkblank').addEventListener('click', function(){
  var bytes;
  PDF_BLANK=true;
  try{ bytes=pdfBuild(); }
  catch(err){ PDF_BLANK=false; pdfStandalone(); return; }
  PDF_BLANK=false;
  var started=false;
  try{
    var url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));
    var a=document.createElement('a');
    a.href=url; a.download=pdfFileName().replace(/\.pdf$/,' - Plantilla en blanco.pdf'); a.rel='noopener'; a.tabIndex=-1; a.setAttribute('aria-hidden','true');
    a.style.cssText='position:fixed;left:-9999px;top:0;width:1px;height:1px';
    document.body.appendChild(a);
    a.click();
    started=true;
    setTimeout(function(){
      try{ a.parentNode.removeChild(a); }catch(e){}
      try{ URL.revokeObjectURL(url); }catch(e){}
    },5000);
  }catch(err2){ started=false; }
  if(!started||pdfDownloadBlocked()) pdfStandalone();
});
/* <<< BLANK PDF <<< */
})();
