// Builds planning/plan-he.html, the plan page for stop 1 (one self-contained Hebrew page). Run: node build-plan.mjs
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { chapters, screens } from './frames.mjs';
import { rows, films, added, out, klass, open } from './plan-data.mjs';
import { lines, cards, words } from './podcast-data.mjs';
const P = new URL('../', import.meta.url);
const L4 = new URL('../../../eai-m4l4-selfstudy/assets/', import.meta.url);
const b64 = (u) => readFileSync(u).toString('base64');
const img = (f) => (existsSync(new URL(`img/${f}`, P)) ? `data:image/jpeg;base64,${b64(new URL(`img/${f}`, P))}` : '');
const font = (n, w, f) => `@font-face{font-family:"${n}";font-weight:${w};src:url(data:font/woff2;base64,${b64(new URL(`fonts/${f}`, L4))}) format("woff2")}`;
const css = readFileSync(new URL('frames.css', import.meta.url), 'utf8');
const imgs = Object.fromEntries(['cover', 'ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6', 'film1', 'monday', 'table', 'vendor', 'bld', 'pod', 'k1', 'k2', 'k3', 'k4', 'k5', 'k6', 'c2', 'c4', 'c6', 'c7', 'c9', 'c11', 'doors'].map((k) => [k, img(`${k}.jpg`)]));
const vars = `:root{${Object.entries(imgs).map(([k, v]) => `--i-${k}:url(${v})`).join(';')}}`;
const icon = `data:image/png;base64,${b64(new URL('logo/wawiwa-logo.png', L4))}`;

const frame = (s, k) => {
  const inCh = screens.filter((x) => x.ch === s.ch);
  const at = inCh.indexOf(s);
  const im = s.img || (s.g === 'cover' ? 'cover' : '');
  const bg = im ? `style="background-image:var(--i-${im})"` : '';
  const bare = s.g === 'cover' && (s.id === 'O1' || s.id === 'END');
  return `<div class="fr g-${s.g}"><div class="bg" ${bg}></div>${bare ? '' : `<div class="bar"><img src="LOGO" alt=""><span class="ham"><i></i><i></i><i></i></span><span class="chn">Chapter ${s.ch + 1} of 7<b>${chapters[s.ch]}</b></span><span class="stp">${inCh.map((_, i) => `<i class="${i < at ? 'd' : i === at ? 'n' : ''}"></i>`).join('')}</span></div>`}
${s.h ? `<h2 class="hd">${s.h}</h2>` : ''}${s.s ? `<p class="sb">${s.s}</p>` : ''}${s.st[k][1].replace(/url\(IMG:(\w+)\)/g, 'var(--i-$1)')}
${bare ? '' : '<span class="nav pv">Previous</span><span class="nav nx">Next</span>'}</div>`;
};
const TAG = { memorable: 'הרגע שזוכרים', risk: 'מסוכן, ייבנה ראשון', new: 'מסך חדש, סקיצה', film: 'סרט', own: 'העבודה של הלומד', scored: 'לציון', game: 'משחקים ומנסים' };
const TYPE = { opener: 'פתיחת פרק. התמונה של הפרק והכרטיס של הקורס.', title: 'מסך הפתיחה של הקורס.', result: 'ציון, עם קישורים חזרה למה שפוספס. עובר ב-70.', end: 'סוף השיעור.' };
const data = screens.map((s) => ({ id: s.id, ch: s.ch, tags: (s.tag || []).map((t) => [t, TAG[t]]), he: s.he || null, line: TYPE[s.type] || '', name: s.h || (s.type === 'film' ? 'Film' : s.type === 'closing' ? 'Closing' : s.type === 'opener' ? chapters[s.ch] : s.type), st: s.st.map((x, k) => [x[0], frame(s, k)]) }));
const heCh = ['פתיחה', 'כמה רחוק זה מגיע', 'מי פועל כאן', 'להוכיח', 'לשאול את הספק', 'מוכן או לא', 'הכרטיס שלך'];
const mark = (m) => m.split(' ').filter(Boolean).map((t) => `<span class="tg ${t}">${TAG[t]}</span>`).join(' ');
const n = screens.length;

const html = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>התוכנית: מוכן לפיילוט?</title><style>
${font('Assistant', 400, 'assistant-latin-400-normal.woff2')}${font('Assistant', 700, 'assistant-latin-700-normal.woff2')}${font('Assistant', 800, 'assistant-latin-800-normal.woff2')}${font('Roboto', 400, 'roboto-latin-400-normal.woff2')}${font('Roboto', 700, 'roboto-latin-700-normal.woff2')}
${vars}
${css}
</style></head><body><main>
<h1>מוכן לפיילוט? התוכנית</h1>
<p class="lead">הלומד בנה סוכן ובדק אותו. בשיעור הזה הוא לומד מה צריך כדי שארגון יסכים להפעיל אותו: כמה רחוק הנזק יכול להגיע, איך מוכיחים שהגבלה באמת עובדת, ומי מוסמך להחליט. הוא יוצא עם כרטיס אישור לסוכן שלו.</p>
<p>${n} מסכים, פתיחה ושישה פרקים, סרטון, פודקאסט, קומיקס, משחק, ${screens.reduce((a, s) => a + (s.scored || 0), 0)} נקודות לציון. הרגע שזוכרים: משמרת הלילה בבניין.</p>
<nav aria-label="תוכן הדף"><a href="#board">ללחוץ על המסכים</a><a href="#table">הטבלה</a><a href="#films">הסרטון</a><a href="#pod">הפודקאסט</a><a href="#more">תוספות ומה בחוץ</a></nav>
<h2 id="board">המסכים, לפי הסדר</h2>
<p>אלה ציורים של התוכנית, לא מסכים בנויים. כשיש כמה שלבים, הכפתורים שמתחת למסך מראים מה קורה אחרי הפעולה.</p>
<section class="viewer" aria-label="לוח המסכים"><div class="stagewrap" dir="ltr"><div id="stage"></div></div>
<div class="ctl"><button id="prev">הקודם</button><div id="states"></div><button id="next">הבא</button></div>
<div id="info" aria-live="polite"></div>
<div id="thumbs"></div></section>
<h2 id="table">רעיון אחרי רעיון</h2><div class="scroll"><table class="plan"><tr><th>הנושא</th><th>במצגת</th><th>איך זה נראה בשיעור</th><th>מה הלומד עושה</th></tr>${rows.map((r) => `<tr><th scope="row"><button class="go" data-id="${r[6]}">${r[0]}</button>${r[5] ? `<br>${mark(r[5])}` : ""}</th><td>${r[2]}<br><small>שקופיות <bdi>${r[1]}</bdi></small></td><td>${r[3]}<br><small>מבוסס על: ${r[7]}</small></td><td>${r[4]}</td></tr>`).join("")}</table></div>
<h2>המסלול האישי</h2><p>יש שניים. הראשון שקט: עשר השאלות הראשונות לציון מראות מי בטוח ומי צריך עזרה, וארבעה מסכים בלי ציון משתנים לפי זה. השני גלוי: הלומד בוחר איך מאשרים סוכנים בארגון שלו, ומאז הוועדה שלו בנויה ככה. השאלות לציון זהות לכולם.</p><ul>${screens.filter((s) => s.he?.path).map((s) => `<li><button class="go" data-id="${s.id}"><bdi>${s.h}</bdi></button><br>מי שפספס: ${s.he.path[0]}.<br>מי שהצליח: ${s.he.path[1]}.</li>`).join("")}</ul><h2 id="films">הסרטון</h2>${films.map((f) => `<h3><bdi dir="ltr">${f.title}</bdi></h3><p>${f.he} ${f.why}</p>${img(f.img) ? `<div class="keyp" role="img" aria-label="הרגע החזק בסרטון" style="background-image:url(${img(f.img)})"><span dir="ltr">${f.big}</span></div>` : ''}<div class="scroll"><table dir="ltr" class="film"><tr><th>#</th><th>Sec</th><th>What we see</th><th>Narration</th><th>Sound</th></tr>${f.rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table></div>`).join('')}
<h2 id="pod">הפודקאסט</h2><h3><bdi dir="ltr">Watch: the call at 02:14</bdi></h3><p>פחות משלוש דקות, ${words} מילים. אותו אולפן ואותם שני אנשים של הקורס. למה פודקאסט: כאן חשוב לשמוע אדם, כי מנהל ה-IT נראה ללומדים כמי שתמיד אומר לא. המספרים מופיעים רק על הכרטיסים שעולים במסך.</p><div class="pod" dir="ltr">${lines.map((l) => `<p><b>${l[0]}</b> ${l[1]}${l[2] ? `<i>Card ${l[2]}: ${cards[l[2] - 1][0]}</i>` : ""}</p>`).join("")}</div>
<h2 id="more">מה הוספתי למצגת</h2><ul>${added.map((x) => `<li>${x}</li>`).join('')}</ul>
<h2>מה לא קיבל מסך, ולמה</h2><ul>${out.map(([a, b]) => `<li><b>${a}.</b> ${b}</li>`).join('')}</ul>
<h2>השיעור בכיתה מול הלמידה העצמית</h2><div class="scroll"><table class="plan"><tr><th>החלק</th><th>דקות בכיתה</th><th>כאן</th><th>למה</th></tr>${klass.map((r) => `<tr><th scope="row">${r[0]}</th><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join("")}</table></div><h2>שאלות לראש התחום, מוכנות להעברה</h2><p>השיעור לא מחכה להן.</p><ol dir="ltr">${open.map((x) => `<li>${x[1]}</li>`).join("")}</ol></main><script>
const LOGO=${JSON.stringify(icon)},HE=${JSON.stringify(heCh)},D=${JSON.stringify(data).replace(/<\/script/g, '<\\/script')};
let i=0,k=0;const $=(q)=>document.querySelector(q);const f=(h)=>h.replaceAll('LOGO',LOGO);
function fit(){const w=$('.stagewrap');const z=w.clientWidth/1280;$('#stage').style.transform='scale('+z+')';w.style.height=720*z+'px'}
function show(){const s=D[i];$('#stage').innerHTML=f(s.st[k][1]);
$('#states').innerHTML=s.st.length>1?s.st.map((x,n)=>'<button class="s'+(n===k?' on':'')+'" data-k="'+n+'" aria-pressed="'+(n===k)+'">'+x[0]+'</button>').join(''):'';
$('#info').innerHTML='<p class="where">'+HE[s.ch]+' · '+(i+1)+' מתוך '+D.length+' '+s.tags.map(t=>'<span class="tg '+t[0]+'">'+t[1]+'</span>').join(' ')+'</p>'+(s.he?'<p><b>הלומד:</b> '+s.he.do+'.</p><p><b>רואה:</b> '+s.he.see+'.</p><p><b>ולכן מבין:</b> '+s.he.so+'.</p>'+(s.he.path?'<p><b>מסלול אישי, מי שפספס:</b> '+s.he.path[0]+'.</p><p><b>מי שהצליח:</b> '+s.he.path[1]+'.</p>':''):'<p>'+s.line+'</p>');
document.querySelectorAll('.th').forEach((t,n)=>t.toggleAttribute('data-on',n===i));$('#prev').disabled=!i;$('#next').disabled=i===D.length-1;fit()}
function go(n,m=0){i=Math.max(0,Math.min(D.length-1,n));k=m;show()}
$('#next').onclick=()=>k<D[i].st.length-1?go(i,k+1):go(i+1);$('#prev').onclick=()=>k?go(i,k-1):go(i-1);
$('#states').onclick=(e)=>{if(e.target.dataset.k)go(i,+e.target.dataset.k)};
$('#thumbs').innerHTML=HE.map((c,ch)=>'<div class="tc"><b>'+c+'</b><div>'+D.map((s,n)=>s.ch===ch?'<button class="th" data-n="'+n+'" aria-label="'+s.name.replace(/"/g,'')+'"><span dir="ltr"><span>'+f(s.st[s.st.length-1][1])+'</span></span></button>':'').join('')+'</div></div>').join('');
$('#thumbs').onclick=(e)=>{const b=e.target.closest('.th');if(b){go(+b.dataset.n);$('#board').scrollIntoView()}};
document.querySelectorAll('.go').forEach(b=>b.onclick=()=>{go(D.findIndex(s=>s.id===b.dataset.id));$('#board').scrollIntoView()});
addEventListener('resize',fit);show();
</script></body></html>`;
writeFileSync(new URL('plan-he.html', P), html);
console.log(n, 'screens', Math.round(html.length / 1024), 'KB');
