// Builds planning/plan-he.html: the whole plan for Noy (STOP 1), one self-contained Hebrew page.
import { readFileSync, writeFileSync } from 'node:fs';
const P = new URL('../', import.meta.url);
const img = (f) => `data:image/png;base64,${readFileSync(new URL(f, P)).toString('base64')}`;
const font = (w) => `data:font/woff2;base64,${readFileSync(new URL(`../../eai-m2l3-selfstudy/assets/fonts/assistant-latin-${w}-normal.woff2`, P)).toString('base64')}`;

// ---- the lesson strip: [chapter, heading, layout, mark]
const S = [
  ['פתיחה', 'From Need to Specification', 'title'], ['פתיחה', 'Where you are in Module 4', 'map'], ['פתיחה', 'Send your Lesson 2 brief again', 'brief', 'חדש'],
  ['פתיחה', 'What did the platform decide for you in Lesson 2?', 'write'], ['פתיחה', 'By the end, one page', 'page'],
  ['1 Who decides', 'If you do not decide, the tool does', 'opener'], ['1 Who decides', 'Which part did your brief leave open?', 'five'], ['1 Who decides', 'Four words that are not the same', 'tiles', 'ניקוד'],
  ['1 Who decides', 'A prompt is for now. A specification stays', 'two'], ['1 Who decides', 'On the page, or in a prompt?', 'choice', 'ניקוד'], ['1 Who decides', 'Three things stopping buys you', 'three'],
  ['2 Problem first', 'A good problem comes before a good idea', 'opener'], ['2 Problem first', 'The problem before the solution', 'cols'], ['2 Problem first', 'Eight answers make one page', 'page', 'חדש'],
  ['2 Problem first', 'Who exactly is the tracker for?', 'choice', 'ניקוד'], ['2 Problem first', 'Listen: a product, or a moment?', 'scene', 'ניקוד'], ['2 Problem first', 'Who is it for, and which problem?', 'pagew'],
  ['3 One scenario', 'One short story beats ten features', 'opener'], ['3 One scenario', 'Watch: one request, start to finish', 'film', 'סרט'], ['3 One scenario', 'Click the view, the component, the action', 'app', 'ניקוד'],
  ['3 One scenario', 'Three scenarios. You can keep one', 'choice', 'ניקוד'], ['3 One scenario', 'What has to change, and how it happens once', 'pagew'], ['3 One scenario', 'Not every capability matters equally', 'appside', 'חדש'],
  ['3 One scenario', 'Sort your capabilities into three tiers', 'pagew'],
  ['4 Data and checks', 'A product is judged when things go wrong', 'opener'], ['4 Data and checks', 'A field is three decisions', 'appside', 'חדש'], ['4 Data and checks', 'Your data, field by field', 'pagew'],
  ['4 Data and checks', 'Three moments nobody plans for', 'app'], ['4 Data and checks', 'Can you answer it yes or no?', 'choice', 'ניקוד'], ['4 Data and checks', 'Write your checks', 'pagew'], ['4 Data and checks', 'Three lines on this page fail. Flag them', 'page', 'ניקוד'],
  ['5 Spec to build', 'Not one giant prompt', 'opener'], ['5 Spec to build', 'Build the first prompt from the page', 'derive', 'חדש'], ['5 Spec to build', 'Watch: five rounds, five checks', 'film', 'סרט'],
  ['5 Spec to build', 'It looks good. Does it pass?', 'appside', 'משחק'], ['5 Spec to build', 'You changed three things. What do you know?', 'choice', 'ניקוד'], ['5 Spec to build', 'The same frame on a different product', 'page'],
  ['6 Your pack', 'One pack, one page', 'opener'], ['6 Your pack', 'Your first prompt, from your page', 'derive'], ['6 Your pack', 'Let the coach check your page', 'coach'], ['6 Your pack', 'Your specification, complete', 'page'],
  ['6 Your pack', 'Your home practice: build the core', 'hand'], ['6 Your pack', 'Need, specification, build, test, fix, extend', 'cycle'], ['6 Your pack', 'You got {x} of {n} right', 'result'], ['6 Your pack', 'Lesson complete', 'title'],
];
const G = { // rough layout glyphs: boxes in a 160 x 90 frame
  title: '<i style="left:10px;top:28px;width:80px;height:10px"></i><i style="left:10px;top:44px;width:50px;height:6px;opacity:.5"></i><i class="r" style="left:10px;top:62px;width:34px;height:10px"></i><u></u>',
  map: '<i style="left:10px;top:14px;width:70px;height:7px"></i>' + [0, 1, 2, 3, 4, 5, 6].map((n) => `<i class="${n === 2 ? 't' : ''}" style="left:${12 + n * 20}px;top:38px;width:12px;height:12px;border-radius:50%"></i>`).join('') + '<i class="w" style="left:20px;top:62px;width:120px;height:14px"></i>',
  opener: '<u></u><i class="d" style="left:10px;top:20px;width:74px;height:54px"></i><i class="t" style="left:16px;top:28px;width:16px;height:16px"></i><i style="left:38px;top:30px;width:38px;height:8px"></i>',
  brief: '<i class="w" style="left:8px;top:22px;width:50px;height:56px"></i><i class="w" style="left:66px;top:26px;width:86px;height:38px"></i><i class="a" style="left:70px;top:20px;width:18px;height:6px"></i><i class="a" style="left:96px;top:20px;width:18px;height:6px"></i><i class="a" style="left:80px;top:68px;width:18px;height:6px"></i>',
  write: '<u></u><i class="w" style="left:36px;top:22px;width:88px;height:52px"></i><i class="l" style="left:44px;top:44px;width:72px;height:14px"></i>',
  page: '<i class="w" style="left:44px;top:14px;width:72px;height:70px"></i>' + [0, 1, 2, 3, 4, 5].map((n) => `<i class="l" style="left:50px;top:${22 + n * 10}px;width:60px;height:5px"></i>`).join(''),
  pagew: '<i class="w" style="left:10px;top:16px;width:96px;height:66px"></i><i class="l" style="left:16px;top:24px;width:84px;height:12px"></i><i class="l" style="left:16px;top:40px;width:84px;height:12px"></i><i class="w" style="left:112px;top:16px;width:40px;height:34px;opacity:.8"></i>',
  five: [0, 1, 2, 3, 4].map((n) => `<i class="${n === 1 ? 'a' : 'w'}" style="left:${8 + n * 30}px;top:34px;width:25px;height:34px"></i>`).join('') + '<i style="left:8px;top:14px;width:80px;height:7px"></i>',
  tiles: '<u></u>' + [0, 1, 2, 3].map((n) => `<i class="w" style="left:${10 + n * 36}px;top:28px;width:31px;height:42px"></i>`).join(''),
  two: '<i class="w" style="left:14px;top:26px;width:50px;height:50px"></i><i class="t" style="left:72px;top:48px;width:16px;height:4px"></i><i class="w" style="left:96px;top:26px;width:50px;height:14px"></i><i class="w" style="left:96px;top:44px;width:50px;height:14px;opacity:.6"></i><i class="w" style="left:96px;top:62px;width:50px;height:14px;opacity:.3"></i>',
  three: '<u></u>' + [0, 1, 2].map((n) => `<i class="w" style="left:${12 + n * 46}px;top:30px;width:40px;height:30px"></i>`).join('') + '<i class="t" style="left:30px;top:68px;width:100px;height:6px"></i>',
  choice: '<i class="w" style="left:34px;top:12px;width:92px;height:70px"></i><i class="l" style="left:42px;top:34px;width:76px;height:9px"></i><i class="l" style="left:42px;top:47px;width:76px;height:9px"></i><i class="l" style="left:42px;top:60px;width:76px;height:9px"></i>',
  cols: [0, 1, 2, 3].map((n) => `<i class="${n === 3 ? 'd' : 'w'}" style="left:${8 + n * 37}px;top:26px;width:33px;height:50px"></i>`).join(''),
  scene: '<u style="opacity:.9"></u>' + [0, 1, 2, 3].map((n) => `<i class="w" style="left:${18 + n * 34}px;top:${n % 2 ? 30 : 38}px;width:16px;height:16px;border-radius:50%"></i>`).join('') + '<i class="w" style="left:40px;top:62px;width:80px;height:14px"></i>',
  film: '<u></u><i class="d" style="left:28px;top:14px;width:104px;height:58px"></i><i class="w" style="left:72px;top:34px;width:16px;height:16px;border-radius:50%"></i><i class="t" style="left:28px;top:76px;width:104px;height:3px"></i>',
  app: '<i class="w" style="left:20px;top:22px;width:120px;height:58px"></i><i class="n" style="left:108px;top:28px;width:26px;height:8px"></i><i class="l" style="left:26px;top:44px;width:108px;height:5px"></i><i class="l" style="left:26px;top:54px;width:108px;height:5px"></i><i class="l" style="left:26px;top:64px;width:108px;height:5px"></i>',
  appside: '<i class="w" style="left:8px;top:24px;width:46px;height:52px"></i><i class="w" style="left:60px;top:24px;width:92px;height:44px"></i><i class="l" style="left:66px;top:42px;width:80px;height:5px"></i><i class="l" style="left:66px;top:52px;width:80px;height:5px"></i>',
  derive: '<i class="w" style="left:8px;top:18px;width:62px;height:66px"></i><i class="w" style="left:84px;top:18px;width:68px;height:18px"></i><i class="w" style="left:84px;top:40px;width:68px;height:18px"></i><i class="t" style="left:84px;top:62px;width:68px;height:18px;opacity:.6"></i><i class="t" style="left:70px;top:26px;width:14px;height:3px"></i>',
  coach: '<i class="w" style="left:26px;top:14px;width:108px;height:68px"></i><i class="t" style="left:60px;top:22px;width:40px;height:12px"></i><i class="l" style="left:34px;top:42px;width:92px;height:8px"></i><i class="l" style="left:34px;top:54px;width:92px;height:8px"></i><i class="l" style="left:34px;top:66px;width:92px;height:8px"></i>',
  hand: '<u></u><i class="w" style="left:10px;top:20px;width:66px;height:58px"></i><i class="w" style="left:84px;top:20px;width:66px;height:16px"></i><i class="w" style="left:84px;top:40px;width:66px;height:16px"></i><i class="w" style="left:84px;top:60px;width:66px;height:16px"></i>',
  cycle: '<i class="t" style="left:54px;top:18px;width:52px;height:52px;border-radius:50%;background:none;border:3px solid #5AB3AA"></i><i style="left:30px;top:76px;width:100px;height:6px"></i>',
  result: '<i class="t" style="left:14px;top:22px;width:44px;height:44px;border-radius:50%;background:none;border:4px solid #5AB3AA"></i><i class="w" style="left:70px;top:22px;width:80px;height:10px"></i><i class="w" style="left:70px;top:38px;width:80px;height:10px"></i><i class="w" style="left:70px;top:54px;width:80px;height:10px"></i>',
};
const strip = (() => { let ch = ''; let out = ''; S.forEach(([c, h, g, m], i) => { if (c !== ch) { out += `${ch ? '</div>' : ''}<h4>${c}</h4><div class="strip">`; ch = c; } out += `<figure><div class="fr">${G[g] || ''}${m ? `<b class="mk ${m === 'ניקוד' ? 'sc' : ''}">${m}</b>` : ''}</div><figcaption dir="ltr">${i + 1}. ${h}</figcaption></figure>`; }); return `${out}</div>`; })();

const sk = (n, title, he) => `<div class="sk"><h4>${title}</h4><img src="${img(`sketches/sk-0${n}.png`)}" alt=""><p>${he}</p></div>`;
const story = (rows) => `<div class="sb">${rows.map(([shot, on, say], i) => `<div class="shot"><div class="f"><span>${i}</span><em dir="ltr">${on}</em></div><p dir="ltr" class="sh">${shot}</p><p dir="ltr" class="say">${say || '(music only)'}</p></div>`).join('')}</div>`;

const F1 = [
  ['Wide: a small open office at dusk, four desks', 'TITLE · One short story', ''],
  ['A phone lights with a chat message; she keeps typing', 'rail 1 · Before', 'A small team handles requests all day. They arrive in chat, by email, and at someone\'s desk.'],
  ['A colleague leans in, speaks, walks on; a sticky note joins a crowded monitor edge', 'chip · No single place', 'No single place collects them. So some get missed.'],
  ['Close: the sticky note, half hidden', 'rail 2 · card: Every request lands in one list', 'That is the before. What has to change: every request lands in one list.'],
  ['Over her shoulder: she opens a laptop', 'rail 3 · THE MAIN SCENARIO', 'Now the main scenario. Once, end to end.'],
  ['The tracker, full frame: the request list', 'box on the list · View', 'A team member opens the request list. The list is a view.'],
  ['The tracker: the pointer moves to Add request', 'rail 4 · box on the button · Component', 'They click Add request. The button is a component.'],
  ['The tracker: the form fills; pointer on Save', 'box on Save · Action', 'They fill in the required fields, and save. Saving is an action.'],
  ['The tracker: the list, the new request on top', 'rail 5 · soft highlight', 'The request appears in the list.'],
  ['Next morning, daylight: she opens the list first', 'chip · Comes back', 'And the next morning, this is where they look first.'],
  ['Wide: the team, the monitor edge clear of notes', 'BIG WORDS · One short story beats ten features', 'One short story beats ten features.'],
  ['The opening wide shot, blurred', 'chips: View · Component · Action, then END CARD', 'A second main scenario would mean the prioritising has not happened yet.'],
];
const F2 = [
  ['Wide: the implementer at a desk at night, one printed page by the keyboard', 'TITLE · Rounds, not leaps', ''],
  ['Close: the printed page, a pen on it', 'chip · The specification', 'The specification is written. Now the build. Not in one giant prompt.'],
  ['Hands type a short prompt in a plain prompt box', 'rail 1 · Structure', 'Round one: the basic structure. One prompt.'],
  ['The tracker, full frame: an empty shell', 'tick on 1', 'Then one check. Is the structure there?'],
  ['The tracker: the form appears; a request is saved', 'rail 2 · Form and save, then tick', 'Round two: the form, and save. Check it. Does a request really save?'],
  ['The tracker: the list with one request; then the empty list and its message', 'rail 3 · List and empty state, then tick', 'Round three: the list, and the empty state. Check both.'],
  ['The page on the desk, the tracker behind; a finger moves down the page', 'rail 4 · five boxes: three tick, two stay open', 'Round four: the acceptance checks. Criterion by criterion.'],
  ['The tracker: an overdue date with no mark, an amber ring round it', 'card · Record the gap', 'When a check fails, record the gap. Fix one change. Test again.'],
  ['The implementer leans back; three prompts stacked in the box', 'three arrows into one result, a question mark', 'Why one? Change three things, and if the result improves, you do not know which one did it. You cannot repeat it.'],
  ['Hands type one short line; the overdue date is now marked', 'BIG WORDS · One change. One check. One conclusion.', 'One change, one check, one conclusion.'],
  ['The tracker, the core complete; "Notifications" appears greyed at the side', 'rail 5 · Extensions', 'Only then, round five: extensions.'],
  ['The opening wide shot, blurred', 'chips: the five steps ticked, then END CARD', 'A round you can check is worth more than a leap you cannot.'],
];

const html = `<!DOCTYPE html><html lang="he" dir="rtl"><head><meta charset="utf-8"><title>Implementor M4 L3: התוכנית</title><style>
@font-face{font-family:A;font-weight:400;src:url(${font(400)})}@font-face{font-family:A;font-weight:700;src:url(${font(700)})}@font-face{font-family:A;font-weight:800;src:url(${font(800)})}
body{font-family:A,Arial,sans-serif;margin:0;background:#f4f6f7;color:#16293A;line-height:1.55;font-size:17px}
main{max-width:1180px;margin:0 auto;padding:28px 28px 80px}h1{font-size:34px;margin:0 0 6px}h2{font-size:26px;margin:44px 0 10px;border-right:6px solid #255777;padding-right:12px}h3{font-size:20px;margin:22px 0 6px;color:#255777}h4{margin:16px 0 6px;font-size:16px;color:#2F6A72}
nav{position:sticky;top:0;background:#16293A;padding:10px 28px;display:flex;gap:18px;flex-wrap:wrap;z-index:5}nav a{color:#fff;text-decoration:none;font-weight:700;font-size:15px}
table{border-collapse:collapse;width:100%;background:#fff;font-size:15.5px}th,td{border:1px solid #d5dde2;padding:8px 10px;vertical-align:top;text-align:right}th{background:#255777;color:#fff}
.box{background:#fff;border-radius:10px;padding:14px 18px;margin:10px 0;border:1px solid #d5dde2}.new{background:#fff7e3;border-color:#F2B54A}
.strip{display:grid;grid-template-columns:repeat(7,1fr);gap:10px;direction:ltr}figure{margin:0}.fr{position:relative;aspect-ratio:16/9;background:#0f2a3b;border-radius:6px;overflow:hidden}
.fr i{position:absolute;display:block;background:#dfe9ee;border-radius:2px;transform-origin:0 0}.fr i.w{background:#fff}.fr i.t{background:#5AB3AA}.fr i.a{background:#F2B54A}.fr i.r{background:#EE3124}.fr i.d{background:#1d4257}.fr i.l{background:#b9c8d0}.fr i.n{background:#255777}
.fr u{position:absolute;inset:0;background:linear-gradient(120deg,#2c5a6b,#0f2a3b 70%);opacity:.7}.fr{container-type:inline-size}.fr>i{scale:calc(100cqw/160px)}
.mk{position:absolute;top:4px;right:4px;background:#F2B54A;color:#16293A;font-size:11px;border-radius:8px;padding:0 6px;font-weight:700}.mk.sc{background:#5AB3AA}
figcaption{font-size:11.5px;line-height:1.25;margin-top:3px;color:#33454f;text-align:left}
.sk{margin:18px 0 30px}.sk img{width:100%;border-radius:8px;border:1px solid #c9d3d9;display:block}.sk p{margin:8px 0 0}
.sb{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;direction:ltr}.shot .f{aspect-ratio:16/9;background:linear-gradient(140deg,#14394a,#0b1f2c);border-radius:6px;position:relative;display:flex;align-items:flex-end;padding:8px}
.shot .f span{position:absolute;top:6px;left:8px;color:#8fe0d6;font-weight:800}.shot .f em{font-style:normal;color:#fff;font-size:13px;font-weight:700;background:#0008;border-radius:4px;padding:2px 6px}
.shot p{margin:4px 0 0;font-size:13px;text-align:left}.shot .sh{color:#5a6b77}.shot .say{font-weight:700}
li{margin:3px 0}.q{direction:ltr;text-align:left;background:#fff;border:1px solid #d5dde2;border-radius:8px;padding:10px 16px;font-size:15px}
</style></head><body><nav><a href="#brief">מה בשיעור</a><a href="#crack">טבלת הפיצוח</a><a href="#strip">רצועת השיעור</a><a href="#board">הלוח</a><a href="#sk">סקיצות</a><a href="#films">סרטים</a><a href="#cover">כיסוי והחלטות</a></nav><main>
<h1>Implementor M4 L3 · From Need to Specification</h1><p>התוכנית המלאה לאישור: מה בשיעור, איך כל רעיון מפוצח, כל המסכים ברצף, סקיצות למסכים החדשים ותסריטי הסרטים. 45 מסכים, כ-83 דקות, 10 שאלות עם ניקוד, 2 סרטים, סצנת קולות אחת ומשחק אחד.</p>

<h2 id="brief">מה בשיעור</h2>
<div class="box"><b>הרעיון הגדול.</b> בשיעור 2 הלומדים בנו אפליקציה (מעקב בקשות לצוות קטן) מבריף מוכן. כאן הם לומדים לכתוב את הבריף הזה בעצמם: אפיון קצר של עמוד אחד, שמונה שאלות, על רעיון משלהם. מהאפיון גוזרים פרומפט ראשון וקריטריוני קבלה שאפשר לענות עליהם כן או לא. המשפט שהכול תלוי בו: אם לא מחליטים, הכלי מחליט במקומך.</div>
<div class="box"><b>מה הלומד מוציא.</b> "האפיון שלי", עמוד אחד שמתמלא לאורך השיעור: שמונה תשובות, שלוש רמות עדיפות, טבלת שדות קטנה, רשימת בדיקות כן/לא ופרומפט ראשון. בסוף הוא מעביר אותו לדף תרגול הבית הקיים של השיעור, ושם בונה את הליבה ומשווה לקריטריונים.</div>
<div class="box"><b>הדוגמה שמלווה את השיעור.</b> מעקב הבקשות מהמצגת, מצויר פעם אחת כאפליקציה קטנה שנראית אמיתית, וחוזר בפתיחה, בפרקים 3 עד 5 ובשני הסרטים. הלומד לוחץ עליה, משנה בה ובודק אותה.</div>
<div class="box"><b>המקום בקורס.</b> לפניו בכיתה: שיעורים 1 ו-2 של המודול. אחריו: שיעור 4 (למידה עצמית) על שיפור חוויית המשתמש, שעובד על מה שנבנה כאן. לכן השיעור הזה לא מלמד עיצוב וחוויה, רק מה לבקש ואיך לבדוק.</div>
<div class="box"><b>מה קראתי.</b> מצגת השיעור כולה עם הערות המרצה, דף התרגול ודף תרגול הבית של השיעור, מצגות שיעורים 1, 2, 4 ו-5 (דרך עוזר), המצגת העברית המקורית וסיכומי ההרצאות. לא נמצאו מדריך למרצה או קובצי תרגול נפרדים לשיעור. במקור העברי הדוגמה היא מנהל משימות לסטודנט; הולכים לפי המצגת האנגלית.</div>

<h2 id="crack">טבלת הפיצוח</h2>
<table><tr><th>נושא (שקפים)</th><th>במצגת המקורית</th><th>איך זה נראה בשיעור</th><th>מה הלומד עושה</th></tr>
<tr><td>הפתיחה: מי מחליט (2, 4)</td><td>שקף "איפה אנחנו" ומשפט פתיחה; המרצה שואל מה הפלטפורמה החליטה לבד בשיעורי הבית</td><td class="new">חדש: הבריף של שיעור 2, מילה במילה, ליד מסך ריק. האפליקציה נבנית מול הלומד, ותגים מסמנים מה ביקשת ומה אף אחד לא ביקש</td><td>לוחץ "שלח", פותח ארבעה תגים, והמשפט המרכזי נוחת בסוף. לא נספר</td></tr>
<tr><td>חמשת החלקים (9)</td><td>חמישה כרטיסים; המרצה ממקם דוגמה מהכיתה</td><td>חמשת החלקים כמו בשקף, ומעליהם השורה שהלומד עצמו כתב</td><td>כותב מה הפלטפורמה החליטה עבורו בשיעור 2 ובוחר לאיזה חלק זה שייך. לא נספר</td></tr>
<tr><td>רעיון, בעיה, השערת ערך, מוצר (5)</td><td>ארבעה כרטיסי הגדרה</td><td>ארבעה אריחים שמתהפכים לגרסה של מעקב הבקשות</td><td>הופך את הארבעה, ואז עונה לאיזה מהם שייך משפט אחד. נספר</td></tr>
<tr><td>פרומפט מול אפיון, למה לעצור (6, 7)</td><td>שלושה כרטיסים ועוד שלושה</td><td>אנימציה: עמוד אחד נשאר נעוץ, ופתקי פרומפט באים והולכים. אחריה שלושת הרווחים כמו בשקף</td><td>שלושה סבבים: השורה שייכת לעמוד או לפרומפט? נספר</td></tr>
<tr><td>מרחב הבעיה (8)</td><td>ארבעה שלבים בשורה</td><td>ארבע עמודות כמו בשקף; העמודה "פתרון" נעולה עד שנפתחו שלוש הראשונות</td><td>פותח לפי הסדר. לא נספר</td></tr>
<tr><td>שמונה השאלות (10)</td><td>שמונה אריחים ממוספרים</td><td class="new">חדש: העמוד של הלומד מגיע ריק, שמונה שורות נוחתות זו על זו</td><td>נותן שם לרעיון אחד משלו</td></tr>
<tr><td>שאלה 1: למי (12)</td><td>שלושה כרטיסים; המרצה דוחק מ"תפקיד" ל"אדם במצב"</td><td>שלוש תשובות שהולכות ומתחדדות</td><td>בוחר את התשובה שמתארת אדם אחד במצב. נספר</td></tr>
<tr><td>שאלה 2: איזו בעיה (13)</td><td>תיאור חלש מול מדויק; הכיתה מנסחת מחדש בקול</td><td>סצנה: צוות קטן סביב שולחן, כל אחד אומר ניסוח של הבעיה בקולו. <b>תוספת לאישורך:</b> שניים מארבעת המשפטים נכתבו לשיעור</td><td>ממיין כל משפט: שם מוצר או רגע שמשהו משתבש, ומשלים משפט מסכם. נספר</td></tr>
<tr><td>שאלות 3, 4 ו-6: תרחיש אחד (14, 17)</td><td>שתי שורות של חמישה שלבים</td><td>סרט קצר: בקשה אחת מ"הלכה לאיבוד" עד "ברשימה", על המסך האמיתי של המעקב</td><td>צופה; לוחץ על המסך איפה התצוגה, הרכיב והפעולה (נספר); בוחר איזה תרחיש משאירים (נספר)</td></tr>
<tr><td>ליבה, תומך, עתידי; המינימום (15, 16)</td><td>ארבעה כרטיסים והגדרה</td><td class="new">חדש: מעקב הבקשות עם מתג של שלוש רמות; האפליקציה גדלה ומצטמצמת מול העיניים</td><td>מזיז את המתג; אחר כך ממיין את היכולות של הרעיון שלו לשלוש רמות</td></tr>
<tr><td>שאלה 7: מידע (18)</td><td>שני כרטיסים ודוגמת שדה הסטטוס; המרצה שואל על שדה התאריך</td><td class="new">חדש: הלומד בוחר את סוג שדה התאריך, והרשימה ממוינת מולו: כטקסט המיון שגוי, כתאריך נכון</td><td>בוחר סוג ורואה את התוצאה; אחר כך ממלא טבלת שדות לרעיון שלו</td></tr>
<tr><td>שאלה 8: איך נדע שזה עובד (19)</td><td>חמש בדיקות ושלושה מצבי קצה</td><td>שלושת מצבי הקצה כשלושה מצבים של האפליקציה; חמש הבדיקות לצידם, כמו בשקף</td><td>עובר בין המצבים; ארבעה סבבים: אפשר לענות על זה כן או לא? (נספר); כותב בדיקות משלו</td></tr>
<tr><td>שלוש דרכים להיכשל (20)</td><td>שלושה כרטיסים</td><td>עמוד אפיון גמור של מוצר קטן אחר. <b>תוספת לאישורך:</b> העמוד הפגום נכתב לשיעור</td><td>מסמן את שלוש השורות שנכשלות; כל אחת מראה חץ "חזור שאלה אחת". נספר</td></tr>
<tr><td>מאפיון לפרומפט (22 עד 24)</td><td>ארבעה ושלושה כרטיסים; המרצה כותב פרומפט חי</td><td class="new">חדש: העמוד בצד אחד ושלושה בלוקים ריקים בצד שני; לחיצה מושכת את השורות מהעמוד אל הפרומפט</td><td>בונה את הפרומפט של המעקב בשלוש לחיצות; בפרק האחרון את שלו, ומעתיק</td></tr>
<tr><td>סדר בנייה ובדיקה (25, 26)</td><td>חמישה שלבים, ארבעה צעדים ותיבת הסבר</td><td>סרט שני: המעקב גדל סיבוב אחרי סיבוב. אחריו <b>המשחק</b>: גרסה שנראית טוב, וחמש הבדיקות</td><td>מפעיל את האפליקציה ונותן פסיקה לכל בדיקה; שתיים נכשלות; מתקן שינוי אחד ובודק שוב. אחר כך שאלה אחת (נספר)</td></tr>
<tr><td>העברה למוצר אחר (27)</td><td>שלושה כרטיסים</td><td>אותו עמוד; היפוך מחליף את שורות המעקב ברשימת משימות אישית</td><td>הופך את העמוד</td></tr>
<tr><td>תרגול, שיעורי בית, סיכום (28 עד 30)</td><td>תרגול בזוגות, רשימת הגשה, שלושה כרטיסים</td><td>המאמן יושב בכיסא של בן הזוג ושואל את שלוש שאלות הבקרה של המרצה; מעבר לדף תרגול הבית עם העתקה; מחזור שש המילים</td><td>עונה למאמן (או לבדיקה עצמית), מעתיק את העמוד שלו לדף תרגול הבית</td></tr></table>

<h2 id="strip">רצועת השיעור</h2><p>כל המסכים לפי הסדר, עם הכותרת האמיתית ומבנה גס. כתום: מסך חדש, סרט או משחק. טורקיז: שאלה עם ניקוד.</p>${strip}
<div class="box"><b>מה בדקתי ברצועה.</b> אין שני מסכי בחירה רצופים; אין שלוש כותרות רצופות באותה תבנית משפט; העמוד של הלומד חוזר שבע פעמים, כל פעם אחרי מסך מסוג אחר; האפליקציה מופיעה בחמישה מצבים שונים ולא פעמיים ברצף.</div>

<h2 id="board">הלוח, פרק אחרי פרק</h2>
<h3>פתיחה (כ-6 דקות)</h3><ol><li>מסך הפתיחה על תמונת הקורס, עם המשפט "We do not plan everything. We do not build blind."</li><li>איפה אנחנו במודול 4, והיכרות עם המאמן.</li><li><b>חדש:</b> הבריף של שיעור 2 נשלח שוב, והאפליקציה נבנית. המשפט המרכזי נוחת כאן.</li><li>הלומד כותב מה הפלטפורמה החליטה עבורו בשיעור 2.</li><li>מה יוצא בסוף: עמוד אחד.</li></ol>
<h3>פרק 1 · Who decides (כ-9 דקות)</h3><ol><li>פותח פרק.</li><li>חמשת החלקים, עם השורה של הלומד.</li><li>ארבעה אריחים: רעיון, בעיה, השערת ערך, מוצר, ושאלה (ניקוד).</li><li>אנימציה: העמוד נשאר, הפרומפטים מתחלפים.</li><li>שלושה סבבים: לעמוד או לפרומפט (ניקוד).</li><li>שלושה רווחים של עצירה, והמשפט "מאפיינים רק עד שיודעים מה בודקים".</li></ol>
<h3>פרק 2 · Problem first (כ-12 דקות)</h3><ol><li>פותח פרק.</li><li>מרחב הבעיה בארבע עמודות, האחרונה נעולה.</li><li><b>חדש:</b> העמוד של הלומד מגיע; הוא בוחר רעיון אחד.</li><li>שאלה 1 על המעקב (ניקוד).</li><li>סצנת הקולות: מוצר או רגע (ניקוד).</li><li>הלומד כותב את תשובות 1 ו-2 שלו; התשובות של המעקב לצידו כדוגמה.</li></ol>
<h3>פרק 3 · One scenario (כ-15 דקות)</h3><ol><li>פותח פרק.</li><li>סרט 1.</li><li>לחיצה על התצוגה, הרכיב והפעולה במסך המעקב (ניקוד).</li><li>שלושה תרחישים, משאירים אחד (ניקוד).</li><li>הלומד כותב את תשובות 3 ו-4.</li><li><b>חדש:</b> מתג שלוש הרמות על המעקב, והגדרת המינימום.</li><li>הלומד ממיין את היכולות שלו לרמות וכותב את תשובות 5 ו-6.</li></ol>
<h3>פרק 4 · Data and checks (כ-15 דקות)</h3><ol><li>פותח פרק.</li><li><b>חדש:</b> שדה הוא שלוש החלטות: סוג שדה התאריך והמיון.</li><li>הלומד ממלא טבלת שדות (תשובה 7).</li><li>שלושה מצבי קצה באפליקציה, וחמש הבדיקות.</li><li>ארבעה סבבים: אפשר לענות כן או לא? (ניקוד).</li><li>הלומד כותב את הבדיקות שלו (תשובה 8); ניסוח כמו "עובד טוב" מקבל הערה שקטה.</li><li>עמוד פגום: מסמנים שלוש שורות (ניקוד).</li></ol>
<h3>פרק 5 · Spec to build (כ-14 דקות)</h3><ol><li>פותח פרק.</li><li><b>חדש:</b> בונים את הפרומפט הראשון מהעמוד.</li><li>סרט 2.</li><li><b>המשחק:</b> נראה טוב, אבל האם עובר? חמש בדיקות על גרסה ראשונה.</li><li>שאלה: שינית שלושה דברים והתוצאה השתפרה (ניקוד).</li><li>אותה מסגרת על מוצר אחר.</li></ol>
<h3>פרק 6 · Your pack (כ-12 דקות)</h3><ol><li>פותח פרק.</li><li>הפרומפט הראשון של הלומד, מהעמוד שלו, עם עריכה והעתקה.</li><li>המאמן בכיסא של בן הזוג, עם שלוש שאלות הבקרה של המרצה.</li><li>העמוד השלם.</li><li>תרגול הבית: בונים את הליבה. שש שורות ההגשה מהשקף, והעתקה לדף הקיים.</li><li>מחזור שש המילים והמשפט הסוגר.</li><li>תוצאה, ומסך סיום.</li></ol>

<h2 id="sk">סקיצות למסכים החדשים</h2><p>שבעה מסכים חדשים בגודל האמיתי, ועוד סצנת הקולות שהיא סוג מסך קיים עם תמונה חדשה.</p>
${sk(1, '1 · הפתיחה: הבריף חוזר', 'מה רואים: משמאל הבריף של שיעור 2 מילה במילה, מימין האפליקציה שנבנתה. בהגעה המסך הימני ריק והכפתור אומר Send the brief. אחרי השליחה האפליקציה נבנית, תג ירקרק מסמן מה שביקשת, וארבעה תגים כתומים מסמנים מה שהבריף לא אמר. הלומד פותח את הארבעה, ורק אז נוחת המשפט למטה. מפצח: כל החלטה שדילגת עליה עדיין מתקבלת.')}
${sk(2, '2 · העמוד של הלומד', 'מה רואים: עמוד אחד עם שמונה שורות ממוספרות. בכל שלב נפתחות לכתיבה רק השורות שנלמדו עכשיו, והשאר מחכות. מימין התשובות של מעקב הבקשות כדוגמה. העמוד חוזר שבע פעמים ומתמלא. מפצח: אפיון הוא עמוד אחד, והוא שלך.')}
<div class="sk"><h4>3 · סצנת הקולות (סוג מסך קיים)</h4><img src="${img('sketches/ref/01-G1-first-voice.png')}" alt=""><p>כך נראה סוג המסך הזה בשיעור M2 L3. אצלנו: תמונה חדשה של צוות קטן של ארבעה סביב שולחן, כל אחד אומר בקולו ניסוח של הבעיה, והלומד ממיין: שם מוצר או רגע שמשהו משתבש. ארבעה שמות כלליים לתגים: Maya, Tom, Priya, Lucas.</p></div>
${sk(3, '4 · לוחצים על חלקי המסך', 'מה רואים: מסך המעקב גדול במרכז. שלושה סבבים: לחץ על התצוגה, לחץ על הרכיב, לחץ איפה קורית הפעולה. מה שנמצא מקבל תווית. ניסיון אחד לכל סבב, עם שורת הסבר. מפצח: תצוגה, רכיב ופעולה הם שלושה דברים שונים.')}
${sk(4, '5 · מתג שלוש הרמות', 'מה רואים: מתג משמאל, האפליקציה מימין. במצב Core יש רק רשימה וכפתור הוספה; ב-Supporting מתווספים עריכה, סטטוס וסינון (מסומנים); ב-Future מתווספים התראות, שיתוף וקישור ליומן. אחרי שראה את שלושתם נוחת המשפט. מפצח: "רק הליבה" הוא מסך קטן יותר שרואים בעיניים.')}
${sk(5, '6 · שדה הוא שלוש החלטות', 'מה רואים: שדה הסטטוס כבר מוחלט, כמו בשקף. הלומד בוחר את סוג שדה התאריך. כשהוא בוחר Text הרשימה ממוינת לא נכון (מרץ לפני ינואר) והודעה מסבירה למה; כשהוא בוחר Date המיון מסתדר. Required ו-Default נשארים ההחלטה שלו, כי המצגת לא קובעת אותם. מפצח: מחיר של החלטה שדולגה.')}
${sk(6, '7 · מהעמוד לפרומפט', 'מה רואים: העמוד של המעקב משמאל, שלושה בלוקים מימין. לחיצה על בלוק מדליקה את השורות שהוא נגזר מהן ומושכת את הטקסט. הבלוק השלישי, Boundaries, הוא זה שאנשים שוכחים, ולכן הוא האחרון והמודגש. מפצח: פרומפט נגזר מהאפיון, לא נכתב מאפס.')}
${sk(7, '8 · המשחק: נראה טוב, האם עובר?', 'מה רואים: גרסה ראשונה של המעקב שנראית גמורה, ומימין חמש הבדיקות מהשקף. בכל בדיקה הלומד עושה את הדבר באפליקציה (כאן: משאיר את הנושא ריק ולוחץ שמירה) ונותן פסיקה. שתי בדיקות נכשלות. אז הוא בוחר פער אחד, שולח שינוי אחד ובודק שוב. בסוף נוחת המשפט: "Looks good" still does not mean "works correctly". לא נספר.')}

<h2 id="films">הסרטים</h2><p>שניהם לפי מתכון הסרטים של הקורס: צילום כהה בגוון טורקיז, כותרת לבנה בשנייה הראשונה, פס התקדמות דק, קריין אחד, בלי עצירות, כרטיס סיום של מודול 4 שיעור 3. המסך של המעקב בסרט הוא האפליקציה האמיתית של השיעור, במסך מלא. הדמויות לפי תפקיד בלבד, כמו במצגת.</p>
<h3>סרט 1 · One request, start to finish (כ-70 שניות, פרק 3)</h3><p>התפקיד: להראות את התרחיש הראשי כסיפור אחד בזמן, ולקרוא בשם לתצוגה, לרכיב ולפעולה ברגע שהם מופיעים. שלוש שורות נכתבו לסרט מהשקפים: הפתיחה, הסגירה והשורה "מה צריך להשתנות".</p>${story(F1)}
<h3>סרט 2 · Five rounds, five checks (כ-80 שניות, פרק 5)</h3><p>התפקיד: להראות את סדר הבנייה כגדילה בזמן, אותה אפליקציה אחרי כל סיבוב עם הבדיקה שלו, ואז את כלל השינוי האחד.</p>${story(F2)}
<h3>הקולות בסצנה של פרק 2</h3><div class="q">1. "We need a request-management app." (from the slide: a product)<br>2. "We miss requests because there is no single place that collects what the team has to handle." (from the slide: a moment)<br>3. "A dashboard with filters would sort this out." (written for the lesson: a product)<br>4. "Last week two of us answered the same request, and another one got no answer at all." (written for the lesson: a moment)</div>

<h2 id="cover">כיסוי, החלטות ושאלות</h2>
<h3>מה מהשיעור בכיתה נשאר ומה עובר הביתה</h3><table><tr><th>חלק בכיתה</th><th>דקות</th><th>בשיעור</th><th>עובר לתרגול הבית</th></tr>
<tr><td>הוראה, חלקים א, ב, ג</td><td>כ-92</td><td>הפתיחה ופרקים 1 עד 5</td><td></td></tr><tr><td>עצירה: שאלות 1 עד 4 על המקרה שלך</td><td>10</td><td>נכתבות מיד אחרי שכל אחת נלמדת</td><td></td></tr>
<tr><td>תרגול א: שמונה תשובות, רמות, מודל נתונים, קריטריונים</td><td>20</td><td>העמוד של הלומד</td><td></td></tr><tr><td>תרגול ב: פרומפט ראשון</td><td rowspan="3">25</td><td>נגזר מהעמוד שלו</td><td></td></tr>
<tr><td>תרגול ב: בניית הליבה</td><td>המשחק, על הדוגמה</td><td>הבנייה של הלומד עצמו (צריך פלטפורמה וזמן; השיעור לא נוקב בשם פלטפורמה, כמו המצגת)</td></tr><tr><td>תרגול ב: בן הזוג מריץ את הקריטריונים</td><td>המאמן בכיסא של בן הזוג</td><td>קריטריון אחר קריטריון על הבנייה האמיתית</td></tr>
<tr><td>שיעורי בית וסיכום</td><td>14</td><td>מסך תרגול הבית והמסך הסוגר</td><td>החבילה כולה</td></tr></table>
<h3>מה החלטתי בלי ראש התחום</h3><ul><li>למעקב הבקשות אין במצגת תשובה כתובה לשאלה 1, לשאלה 3 ולפרומפט הראשון (המרצה כותב אותו חי). כתבתי אותם מעובדות המצגת ומהבריף של שיעור 2, ואף שאלה עם ניקוד לא תלויה בניסוח שלהם.</li><li>בשקף 18 יש שישה שדות, בשיעור 2 חמישה. הולכים לפי שקף 18.</li><li>שדה התאריך: מלמדים רק את הסוג. "חובה" ו"ברירת מחדל" נשארים החלטה של הלומד.</li><li>בשיעור 2 הבריף ביקש גם סינון וסטטוס, וכאן הם "תומך". שורה אחת אומרת את זה במפורש.</li><li>שם השיעור הבא: לפי המצגת שלו, UX and UI Improvement for Internal Tools.</li><li>בלי מסלול אישי ובלי מבחן מסכם: רוב התרגול הוא על המקרה של הלומד, ושני השיעורים הקודמים נגמרו במבחן.</li><li>בלי פודקאסט: אין שקף של נקודות לדיון. הקולות נמצאים בסצנה.</li></ul>
<h3>שאלות לראש התחום (להעברה כמו שהן)</h3><div class="q">1. M4 L3, slides 12, 14 and 24: the deck gives the request tracker a problem statement, tiers, steps, fields and checks, but no written answer to question 1 (who), question 3 (what has to change) and no text of the first prompt. For self-study we wrote all three from the deck's own facts and L2's brief. Please confirm or send your wording.<br>2. M4 L3 slide 18 lists six fields (adds notes); M4 L2 gives the same request five. Which is intended? We follow slide 18.<br>3. Slide 18 notes ask the room for the due-date field's type, required flag and default. Is there an intended answer for "required" and "default"? We teach only the type.<br>4. Slide 30 names the next lesson "UX for MVPs: screens, content and ready-made components"; the L4 deck is titled "UX and UI Improvement for Internal Tools". We use the L4 deck's title.<br>5. The Hebrew source deck has a "limits of the method" slide that is not in the English L3 deck. Was it dropped on purpose? We left it out.</div>
</main></body></html>`;
writeFileSync(new URL('plan-he.html', P), html);
console.log('plan-he.html', Math.round(html.length / 1024), 'KB');

