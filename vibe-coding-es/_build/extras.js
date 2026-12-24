/* ---------- Vibe Coding extras: copy, bring from another page, small exercises ---------- */
function say(btn, txt){ var s=btn.parentNode.querySelector('.said'); if(s) s.textContent=txt; }
function copyText(txt, btn){
  function old(){
    var t=document.createElement('textarea'); t.value=txt; t.setAttribute('readonly',''); t.style.cssText='position:fixed;left:-9999px;top:0';
    document.body.appendChild(t); t.select(); var ok=false; try{ ok=document.execCommand('copy'); }catch(e){} document.body.removeChild(t); btn.focus({preventScroll:true});
    say(btn, ok?'Copiado.':'No se pudo copiar. Selecciona el texto y cópialo a mano.');
  }
  if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){ say(btn,'Copiado.'); }, old); else old();
}
document.querySelectorAll('button[data-copy]').forEach(function(b){
  b.addEventListener('click', function(){ copyText(b.closest('.prb').querySelector('pre').textContent, b); }); });
document.querySelectorAll('button[data-assemble]').forEach(function(b){
  b.addEventListener('click', function(){
    var parts=[]; b.dataset.assemble.split(',').forEach(function(id){
      var ta=document.getElementById(id), v=String(ta.value||'').trim(); if(!v) return;
      parts.push(document.querySelector('label[for="'+id+'"]').textContent.trim()+'\n'+v); });
    if(!parts.length){ say(b,'Todavía no hay nada que copiar.'); return; }
    copyText(parts.join('\n\n'), b);
  }); });
/* Answers written on another page of this program, in this same browser. Never overwrites. */
document.querySelectorAll('button[data-from]').forEach(function(b){
  b.addEventListener('click', function(){
    var p=b.dataset.from.split('#'), s=null, ta=document.getElementById(b.dataset.to), got=[];
    try{ s=JSON.parse(localStorage.getItem('wawiwa:'+p[0])||'null'); }catch(e){}
    p[1].split(',').forEach(function(id){ var v=s&&s.a&&String(s.a[id]||'').trim(); if(v) got.push(v); });
    if(!got.length){ say(b,'No encontré esa respuesta en este navegador. Pégala desde tu PDF.'); return; }
    if(String(ta.value||'').trim()){ say(b,'Aquí ya hay texto. Bórralo primero si quieres traer el otro.'); return; }
    ta.value=got.join('\n\n'); ta.dispatchEvent(new Event('input',{bubbles:true})); say(b,'Listo. Revísalo y ajústalo.');
  }); });
/* A field that opens when another one has been filled in. */
document.querySelectorAll('textarea[data-after]').forEach(function(ta){
  var src=document.getElementById(ta.dataset.after), n=+ta.dataset.min||40, ph=ta.placeholder;
  function sync(){ var on=String(src.value||'').trim().length>=n||String(ta.value||'').trim().length>0;
    ta.readOnly=!on; ta.placeholder=on?ph:ta.dataset.wait; }
  src.addEventListener('input', sync); sync();
});
document.querySelectorAll('button[data-reveal]').forEach(function(b){
  b.addEventListener('click', function(){
    var src=document.getElementById(b.dataset.reveal), box=document.getElementById(b.getAttribute('aria-controls'));
    if(String(src.value||'').trim().length<(+b.dataset.min||40)){ say(b,b.dataset.wait); return; }
    say(b,''); box.hidden=!box.hidden; b.setAttribute('aria-expanded', String(!box.hidden));
  }); });
document.querySelectorAll('.spot').forEach(function(box){
  var its=[].slice.call(box.querySelectorAll('button[data-hit]')), chk=box.parentNode.querySelector('button[data-check]'), out=box.parentNode.querySelector('.exout');
  its.forEach(function(b){ b.addEventListener('click', function(){ b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed')!=='true')); }); });
  chk.addEventListener('click', function(){
    var hit=its.filter(function(b){return b.dataset.hit==='1';}), ok=hit.filter(function(b){return b.getAttribute('aria-pressed')==='true';}),
      extra=its.filter(function(b){return b.dataset.hit!=='1'&&b.getAttribute('aria-pressed')==='true';}).length;
    var h='Encontraste '+ok.length+' de '+hit.length+'.'+(extra?' Marcaste '+extra+' que sí puede'+(extra>1?'n':'')+' quedarse.':'');
    h+=ok.length?'<ul>'+ok.map(function(b){return '<li>'+esc(b.dataset.why)+'</li>';}).join('')+'</ul>':'';
    if(ok.length<hit.length) h+='<p>Quedan '+(hit.length-ok.length)+'. Lee otra vez, línea por línea.</p>';
    out.innerHTML=h;
  }); });
document.querySelectorAll('.quiz').forEach(function(box){
  var ss=[].slice.call(box.querySelectorAll('select')), chk=box.parentNode.querySelector('button[data-check]'), out=box.parentNode.querySelector('.exout');
  chk.addEventListener('click', function(){
    var done=ss.filter(function(s){return s.value;});
    if(done.length<ss.length){ out.textContent='Elige una respuesta en cada línea. Faltan '+(ss.length-done.length)+'.'; return; }
    var good=ss.filter(function(s){return s.value===s.dataset.a;}).length;
    out.innerHTML='Acertaste '+good+' de '+ss.length+'.<ul>'+ss.map(function(s,i){
      return '<li>'+(i+1)+': '+(s.value===s.dataset.a?'bien. ':'revísala. ')+esc(s.dataset.why)+'</li>'; }).join('')+'</ul>';
  }); });
