// The board's pictures: one frame per screen, 1280 x 720, in the course's own look. Plan pictures only, not the lesson's code.
// Each screen: id, ch, g (ground: light | dark | full | cover | film), h (heading), s (sub line), st (states: [Hebrew label, body html]),
// he: { do, see, so } = "the learner does X, sees Y, and so understands Z", tag: memorable | risk | new | film | own | scored.
const T = (heads, rows, o = {}) => `<table class="t ${o.c || ''}"><tr>${heads.map((h) => `<th>${h}</th>`).join('')}</tr>${rows.map((r) => {
  const cls = r.cls || ''; const cells = r.c || r;
  return `<tr class="${cls}">${cells.map((c) => `<td>${c}</td>`).join('')}</tr>`;
}).join('')}</table>`;
const box = (x, y, w, h, html, c = '') => `<div class="b ${c}" style="left:${x}px;top:${y}px;width:${w}px;${h ? `height:${h}px;` : ''}">${html}</div>`;
const card = (x, y, w, h, html, c = '') => box(x, y, w, h, html, `card ${c}`);
const win = (x, y, w, h, title, html, c = '') => box(x, y, w, h, `<div class="wt"><i></i><i></i><i></i><span>${title}</span></div><div class="wb">${html}</div>`, `card win ${c}`);
const btn = (x, y, t, c = '') => box(x, y, 'auto', 0, t, `btn ${c}`).replace('width:autopx;', '');
const say = (x, y, w, t, c = '') => box(x, y, w, 0, t, `say ${c}`);
const hand = (x, y) => `<svg class="hand" style="left:${x}px;top:${y}px" width="44" height="44" viewBox="0 0 24 24"><path d="M8 12V4.5a1.5 1.5 0 0 1 3 0V11l.5-.1V9.5a1.4 1.4 0 0 1 2.8 0v1.7a1.4 1.4 0 0 1 2.6.6v.7a1.3 1.3 0 0 1 2.3.8V16c0 3.5-2.2 6-5.7 6-3 0-4.4-1.3-5.8-3.6l-2.9-4.6c-.9-1.5 1-2.7 2.1-1.5z" fill="#fff" stroke="#16293A" stroke-width="1.4"/></svg>`;
const svg = (html) => `<svg class="over" width="1280" height="720" viewBox="0 0 1280 720">${html}</svg>`;
const field = (l, v, c = '') => `<div class="f ${c}"><label>${l}</label><div>${v}</div></div>`;
const pill = (t, c) => `<span class="p ${c}">${t}</span>`;
const steps6 = ['The user acts', 'The system checks', 'The logic runs', 'A record is created', 'An answer comes back', 'The screen updates'];
const line6 = (y, on, mark = {}) => steps6.map((t, i) => box(64 + i * 194, y, 178, 92, `<b>${i + 1}</b>${t}`, `stn ${i + 1 < on ? 'ok' : ''} ${i + 1 === on ? 'now' : ''} ${mark[i + 1] || ''}`)).join('');
const log = [['09:14:02', 'New order created', 'succeeded'], ['09:14:05', 'New order created', 'succeeded'], ['09:21:47', 'User signed in', 'succeeded'], ['09:33:10', 'Confirmation email sent', 'failed'], ['09:33:11', 'Record has no email address', 'failed'], ['09:40:22', 'Order status updated', 'succeeded']];
const logT = (hot = []) => `<div class="log">${log.map((l, i) => `<div class="${hot.includes(i) ? 'hot' : ''}"><span>${l[0]}</span><span>${l[1]}</span><span class="${l[2] === 'failed' ? 'bad' : 'good'}">${l[2]}</span></div>`).join('')}</div>`;
const floors = (hot, extra = '') => ['Interface', 'Business logic', 'Data', 'Files', 'Hosting'].map((t, i) => box(470, 206 + i * 82, 560, 74, `<b>${t}</b><small>${['The screens a person meets', 'The rules that decide', 'Entities, records, fields', 'Documents and uploads', 'Where it all runs'][i]}</small>`, `floor ${hot === i ? 'hot' : ''}`)).join('') + box(1044, 206, 172, 402, '<b>Users and permissions</b><small>Crosses every layer</small>', `floor shaft ${hot === 5 ? 'hot' : ''}`) + extra;
const opener = (id, ch, h, s, img) => ({ id, ch, g: 'full', img, h: '', type: 'opener', st: [['', card(64, 190, 520, 330, `<div class="num">${ch}</div><h2>${h}</h2><p>${s}</p>`, 'navy')]] });
const film = (id, ch, title, img, he) => ({ id, ch, g: 'film', h: '', type: 'film', tag: ['film'], he, st: [['', box(0, 112, 1280, 0, `<b>Watch:</b> ${title}`, 'watch') + `<div class="b vid" style="left:290px;top:170px;width:700px;height:394px;background-image:url(IMG:${img})"><span class="play"></span></div>`]] });

export const chapters = ['Opening', 'One click', 'What it knows', 'Rules and truth', 'Eight questions', 'Evidence', 'Your system sheet'];

export const screens = [
  { id: 'O1', ch: 0, g: 'cover', h: '', type: 'title', st: [['', box(64, 250, 640, 0, '<small>Module 4 · Lesson 5</small><h1>Behind the Dashboard: Data, Layers and System Management</h1><p>The interface is not the system. It is the window into it.</p>', 'title') + btn(64, 560, 'Start the lesson', 'red')]] },
  { id: 'O2', ch: 0, g: 'light', h: 'Built, specified, usable. Now look underneath', s: 'Module 4, seven lessons. You are on the fifth.', type: 'where you are',
    st: [['', svg('<line x1="150" y1="330" x2="1130" y2="330" stroke="#B9B2A5" stroke-width="4"/><line x1="150" y1="330" x2="800" y2="330" stroke="#255777" stroke-width="4"/>') + [1, 2, 3, 4, 5, 6, 7].map((n, i) => box(110 + i * 163, 290, 80, 80, n, `dot ${n < 5 ? 'done' : n === 5 ? 'today' : ''}`)).join('') + card(240, 440, 800, 110, '<p class="big">You have built it, specified it and polished it.<br>You have not yet seen what it is.</p>', 'mid')]],
    he: { do: 'רואה איפה הוא במודול', see: 'ארבעה שיעורים מאחוריו והיום הוא מסתכל מתחת', so: 'השיעור הזה עוסק במה שיש מתחת למסכים' } },
  { id: 'O3', ch: 0, g: 'dark', img: 'cover', h: 'Four questions about the app you built', s: 'Answer honestly. Nobody scores this.', type: 'four honest questions', tag: ['own'],
    st: [['בהתחלה', ['Where is what I typed stored?', 'How would I know if an action failed?', 'What happens if I delete a record by mistake?', 'Which rule does it follow that nobody wrote down?'].map((q, i) => card(64, 208 + i * 88, 720, 76, `<span class="q">${q}</span><span class="yn"><u>I know</u><u>Not yet</u></span>`, 'row')).join('') + card(840, 208, 376, 410, '<b class="pt">My system sheet</b>' + '<div class="ln"></div>'.repeat(8) + '<small>Eight lines, one page</small>', 'paper')],
      ['אחרי התשובות', ['Where is what I typed stored?', 'How would I know if an action failed?', 'What happens if I delete a record by mistake?', 'Which rule does it follow that nobody wrote down?'].map((q, i) => card(64, 208 + i * 88, 720, 76, `<span class="q">${q}</span><span class="yn"><u class="${i === 0 ? 'on' : ''}">I know</u><u class="${i ? 'on' : ''}">Not yet</u></span>`, 'row')).join('') + card(840, 208, 376, 410, '<b class="pt">My system sheet</b><div class="ln am">Did an action fail?</div><div class="ln am">A record deleted by mistake</div><div class="ln am">A rule nobody wrote</div>' + '<div class="ln"></div>'.repeat(5) + '<small>A blank line is a finding, not a failure</small>', 'paper')]],
    he: { do: 'עונה על ארבע שאלות על האפליקציה שבנה', see: 'כל "עוד לא" נרשם כשורה פתוחה בדף שלו', so: 'הוא בנה מערכת שהוא עוד לא מכיר, והיום הוא סוגר את השורות האלה' } },

  opener('W1', 1, 'One click', 'The user sees one action. Six things happen behind it.', 'ch1'),
  { id: 'A1', ch: 1, g: 'light', h: 'Be the system for one save', s: 'Someone pressed Save. Do what the system has to do.', type: 'do the system’s work', tag: ['new', 'risk'],
    st: [['המשתמש לחץ שמירה', line6(200, 1) + win(64, 326, 420, 270, 'What the user sees', field('Customer', 'Harbour Cafe') + field('Amount', '90') + field('Due date', '30 Feb 2027') + '<div class="abtn">Save</div>') + card(540, 326, 676, 270, '<h3>Your job starts when they press Save</h3><p>The user waits. You work.</p>', 'mid') + hand(330, 540)],
      ['צעד 2: הלומד בודק', line6(200, 2) + win(64, 326, 420, 270, 'What the user sees', field('Customer', 'Harbour Cafe') + field('Amount', '90') + field('Due date', '30 Feb 2027') + '<div class="abtn wait">Saving…</div>') + card(540, 326, 676, 270, '<h3>Check the form. Which field do you send back?</h3><div class="chips"><u>Customer: Harbour Cafe</u><u>Amount: 90</u><u class="am">Due date: 30 Feb 2027</u></div><p>There is no 30 February. The user fixes it and saves again.</p>') + hand(960, 440)],
      ['צעד 4: הלומד יוצר רשומה', line6(200, 4) + win(64, 326, 420, 270, 'What the user sees', field('Customer', 'Harbour Cafe') + field('Amount', '90') + field('Due date', '14 Jan 2027') + '<div class="abtn wait">Saving…</div>') + card(540, 326, 676, 270, '<h3>Drop the order into the right table</h3>' + T(['Number', 'Customer', 'Amount', 'Status', 'Created'], [['1041', 'Oak Bakery', '120', 'New', '09:02'], ['1042', 'Luna Studio', '45', 'New', '09:10'], { cls: 'new', c: ['1043', 'Harbour Cafe', '90', 'New', '09:14'] }])) + hand(870, 540)],
      ['בסוף', line6(200, 7) + win(64, 326, 420, 270, 'What the user sees', T(['Order', 'Customer', 'Status'], [{ cls: 'new', c: ['1043', 'Harbour Cafe', 'New'] }, ['1042', 'Luna Studio', 'New']]) + '<div class="okmsg">Saved. Order 1043.</div>') + card(540, 326, 676, 270, '<p class="huge">The user saw one action.<br>You performed six.</p>', 'mid')]],
    he: { do: 'הוא המערכת: בודק את הטופס, מפעיל את הכלל, יוצר את הרשומה, מחזיר תשובה', see: 'המשתמש מחכה כל הזמן הזה ורואה בסוף הודעה אחת', so: 'מאחורי לחיצה אחת יש שישה צעדים, וכל אחד יכול להיכשל לבדו' } },
  { id: 'A2', ch: 1, g: 'dark', img: 'ch1', h: 'It said saved. The list is empty. Where did it fail?', s: 'Mark the two steps you would suspect.', type: 'mark two suspects',
    st: [['בהתחלה', card(290, 214, 700, 96, '<p class="big">“I saved an order. It told me it worked. It is not in the list.”</p>', 'mid') + line6(380, 0)],
      ['אחרי הסימון', card(290, 214, 700, 96, '<p class="big">“I saved an order. It told me it worked. It is not in the list.”</p>', 'mid') + line6(380, 0, { 4: 'sus', 6: 'sus' }) + card(290, 510, 700, 100, '<p><b>Two suspects.</b> The record was never created, or it is there and the screen did not refresh. The log tells you which. You open it in chapter 5.</p>', 'mid fb')]],
    he: { do: 'מסמן את שני הצעדים החשודים', see: 'שני חשודים נשארים פתוחים עד שיפתח את היומן', so: 'השאלה הראשונה היא באיזה צעד, לא למה' } },
  { id: 'A3', ch: 1, g: 'light', h: 'Both faults start on Monday. When will someone notice?', s: 'Put each pin on the day you expect. Then run the two weeks.', type: 'pins on a calendar', tag: ['new'],
    st: [['הניחוש', ...[0].map(() => cal([[0, 'a'], [1, 'b']], false))], ['אחרי שהשבועות רצים', cal([[0, 'a'], [8, 'b']], true)]],
    he: { do: 'מנחש מתי ישימו לב לכל תקלה, ומריץ שבועיים', see: 'הכפתור החתוך מתגלה תוך דקות. המיילים שלא נשלחים מתגלים רק כשלקוח מתקשר', so: 'מה שנשבר במסך רואים מיד, ומה שנשבר מאחור מגלים מאוחר' } },
  film('F-A', 1, 'where an invoice goes', 'film1', { do: 'צופה בחשבונית אחת שיורדת במערכת, קומה אחר קומה', see: 'מה כל שכבה עושה לה, ושההזמנה מחזיקה רק הפניה לקובץ', so: 'אפליקציה היא ערימה של שכבות, ורשומה וקובץ יכולים להיפרד' }),
  { id: 'A5', ch: 1, g: 'light', h: 'Which layer needs the repair?', s: 'Read the report. Click the layer you would open.', type: 'click the layer', tag: ['scored'],
    st: [['דיווח 1 מתוך 3', card(64, 206, 360, 200, '<small>Report 1 of 3</small><p class="big">Orders past their due date are not marked late.</p>', 'mid') + floors(-1) + hand(720, 320)], ['אחרי הבחירה', card(64, 206, 360, 200, '<small>Report 1 of 3</small><p class="big">Orders past their due date are not marked late.</p>', 'mid') + floors(1) + card(64, 424, 360, 130, '<p><b>Business logic.</b> A rule decides what counts as late, so the repair is there, not on the screen.</p>', 'fb')]],
    he: { do: 'שולח שלושה דיווחים לשכבה הנכונה', see: 'השכבה נדלקת עם הסיבה', so: 'תקלה שייכת לשכבה, וגם התיקון שלה' } },

  opener('W2', 2, 'What it knows', 'A system is not its screens. It is what it knows, and the rules about it.', 'ch2'),
  { id: 'B1', ch: 2, g: 'light', h: 'Turn three request cards into a table', s: 'You know these from the request tracker. Drag each card into the drawer.', type: 'cards become rows', tag: ['new'],
    st: [['בהתחלה', [['New laptop', 'Equipment', '12 Jan 2027'], ['Badge', 'Access', '14 Jan 2027'], ['Printer toner', 'Supplies', '1 Mar 2027']].map((r, i) => card(64, 206 + i * 146, 400, 134, `<h3>${r[0]}</h3>${field('Category', r[1], 'in')}${field('Due date', r[2], 'in')}`, 'paper tilt')).join('') + card(560, 250, 656, 290, '<p class="ghost">Drop the cards here</p>', 'dash mid') + hand(400, 560)],
      ['בסוף', card(120, 214, 1040, 330, '<b class="tag3" style="left:20px;top:-18px">Entity: Request</b>' + T(['Subject', 'Category', 'Due date', 'Priority', 'Status'], [['New laptop', 'Equipment', '12 Jan 2027', 'High', 'Open'], { cls: 'new', c: ['Badge', 'Access', '14 Jan 2027', 'Medium', 'Open'] }, ['Printer toner', 'Supplies', '1 Mar 2027', 'Low', 'Done']], { c: 'lg colhot' }) + '<div class="three"><span><b>Entity</b>The kind of thing. One table.</span><span class="r"><b>Record</b>One of them. One row.</span><span class="c"><b>Field</b>One detail. One column.</span></div>')]],
    he: { do: 'גורר שלושה כרטיסי פנייה לתוך מגירה', see: 'כל כרטיס הופך לשורה, כל פרט לעמודה, והמגירה לטבלה', so: 'ישות, רשומה ושדה הם פשוט ערימה, כרטיס ופרט אחד בכרטיס' } },
  { id: 'B2', ch: 2, g: 'dark', img: 'ch2', h: 'Give each column its type. Watch what it can do', s: 'Right now every column is stored as text.', type: 'types bring a table to life', tag: ['new', 'scored'],
    st: [['הכול טקסט', card(64, 210, 1152, 260, T(['Customer', 'Amount', 'Due date', 'Paid', 'Invoice', 'Note'], [['Harbour Cafe', '90', '9 Feb 2027', 'yes', 'invoice-1043', 'Leave at the door'], ['Oak Bakery', '120', '12 Jan 2027', 'no', 'invoice-1041', ''], ['Luna Studio', '45', '3 Mar 2027', 'yes', 'invoice-1042', 'Call first']], { c: 'lg' }) + '<div class="six">' + '<span>Text</span>'.repeat(6) + '</div>') + ['Link to another entity', 'Number', 'Date and time', 'Yes or no', 'File', 'Text'].map((t, i) => box(64 + i * 194, 500, 178, 52, t, 'chip')).join('') + hand(330, 530)],
      ['אחרי ההתאמה', card(64, 210, 1152, 260, T(['Customer', 'Amount', 'Due date', 'Paid', 'Invoice', 'Note'], [{ cls: 'late', c: ['<a>Oak Bakery</a>', '120', '12 Jan 2027 · late', '☐', '<a>open</a>', ''.concat('')] }, ['<a>Harbour Cafe</a>', '90', '9 Feb 2027', '☑', '<a>open</a>', 'Leave at the door'], ['<a>Luna Studio</a>', '45', '3 Mar 2027', '☑', '<a>open</a>', 'Call first'], { cls: 'sum', c: ['', 'Total 255', 'Sorted', '1 unpaid', '', ''] }], { c: 'lg' })) + card(240, 510, 800, 84, '<p class="big">The type is the field’s first rule. It decides what you can ask later.</p>', 'mid')]],
    he: { do: 'מתאים סוג לכל עמודה', see: 'הסכומים מצטברים, התאריכים מסתדרים, האיחור נצבע והקובץ נפתח', so: 'הסוג קובע מה אפשר יהיה לעשות עם השדה, גם אם המסך נראה תקין' } },
  { id: 'B3', ch: 2, g: 'light', h: 'Tie each one to what belongs to it', s: 'Three pairs. Look at the shape your lines make.', type: 'tie the threads', tag: ['new'],
    st: [['לקוחות והזמנות', ties(1)], ['שלוש הצורות', ties(2)]],
    he: { do: 'מותח חוטים: עובד לכרטיס, לקוח להזמנות, סטודנטים לקורסים', see: 'נוצרות שלוש צורות: קו אחד, מניפה, רשת', so: 'הקשרים הם מה שהופך טבלאות למערכת, ויש להם שלוש צורות' } },
  { id: 'B4', ch: 2, g: 'dark', img: 'ch2', h: 'Rename one customer. See which orders follow', s: 'Harbour Cafe is now Harbour Kitchen. Change it once.', type: 'one change, two systems', tag: ['new', 'risk'],
    st: [['לפני', rename(false)], ['אחרי השינוי', rename(true)]],
    he: { do: 'משנה שם של לקוח אחד פעם אחת', see: 'במערכת אחת כל ההזמנות מתעדכנות. בשנייה הן נשארות עם השם הישן', so: 'קשר שרואים במסך הוא לא בהכרח קשר שהמערכת מכירה' } },
  { id: 'B5', ch: 2, g: 'light', h: 'Take one request through its whole life', s: 'Add it, find it, change it, remove it. Watch the table below.', type: 'four operations',
    st: [['אמצע', win(160, 200, 960, 130, 'Request tracker', '<div class="rowline"><b>Badge for the new team member</b><span class="p teal">Done</span><span class="abtn sm">Change status</span><span class="abtn sm gh">Delete</span></div>') + card(160, 350, 960, 160, T(['Subject', 'Category', 'Due date', 'Status'], [['New laptop', 'Equipment', '12 Jan 2027', 'Open'], { cls: 'new', c: ['Badge for the new team member', 'Access', '14 Jan 2027', 'Done'] }])) + ['Create', 'Read', 'Update', 'Delete'].map((t, i) => box(160 + i * 244, 542, 228, 52, `<b>${t[0]}</b>${t.slice(1)}`, `chip ${i < 3 ? 'on' : ''}`)).join('') + hand(790, 290)]],
    he: { do: 'יוצר פנייה, קורא אותה, משנה ומוחק', see: 'כל פעולה קורית גם בטבלה שמתחת', so: 'כמעט כל מערכת עושה אותן ארבע פעולות, וההבדל הוא למי מותר' } },
  { id: 'B6', ch: 2, g: 'dark', img: 'ch2', h: 'Draw the system you built', s: 'Open your build beside this page. No build? Use the orders app.', type: 'draw your own system', tag: ['new', 'own'],
    st: [['באמצע העבודה', card(64, 210, 400, 330, '<h3>Customers</h3><div class="fl"><span>Name</span><i>Text</i></div><div class="fl"><span>Email</span><i>Text</i></div><div class="fl"><span>City</span><i>Text</i></div><div class="fl add">+ Add a field</div>') + card(640, 210, 400, 330, '<h3>Orders</h3><div class="fl"><span>Customer</span><i>Link</i></div><div class="fl"><span>Amount</span><i>Number</i></div><div class="fl am"><span>Due date</span><i>Text</i></div><div class="fl"><span>Colour tag</span><i>Text · I never asked for it</i></div><div class="fl add">+ Add a field</div>') + box(1080, 330, 136, 90, '+ Add an entity', 'dash mid') + svg('<path d="M464 330 C540 330 560 290 640 290" stroke="#5AB3AA" stroke-width="5" fill="none"/><circle cx="640" cy="290" r="8" fill="#5AB3AA"/>') + box(64, 562, 976, 56, 'Does the tool know this link? <u>Yes, it is a link</u> <u class="on">No, only text</u> <u>I could not tell</u>', 'askline')]],
    he: { do: 'מצייר את המערכת שלו: ישויות, שדות, סוגים וקשר אחד', see: 'שרטוט אמיתי של מה שהוא בנה, ומה שהכלי הוסיף לבד', so: 'הוא מסוגל לקרוא את מבנה הנתונים של כל מערכת' } },

  opener('W3', 3, 'Rules and truth', 'It works. But is what is inside it right?', 'ch3'),
  { id: 'C1', ch: 3, g: 'light', h: 'Push each app until a rule wakes up', s: 'Four apps. Each one hides a rule. Find it.', type: 'find the hidden rule', tag: ['new'],
    st: [['לפני', rule(38, false)], ['הכלל התגלה', rule(50, true)]],
    he: { do: 'מגדיל הזמנה, מוסיף נרשם, מאשר, מזיז תאריך, עד שמשהו קורה לבד', see: 'הכלל קופץ ונכתב כמשפט "אם, אז", ולידו: אף אחד לא כתב אותו', so: 'הכללים לא נמצאים על המסך. מה שלא כתבת, משהו החליט במקומך' } },
  { id: 'C2', ch: 3, g: 'dark', img: 'ch3', h: 'Get an order past the rule', s: 'The rule: no discount above 10 percent.', type: 'walk round the gate', tag: ['new', 'risk'],
    st: [['הכלל בדפדפן', gate(0)], ['הלומד עקף אותו', gate(1)], ['הכלל עבר לשרת', gate(2)]],
    he: { do: 'מעביר הזמנה מסביב לכלל, ואז מזיז את הכלל לשרת ומנסה שוב', see: 'בפעם הראשונה ההזמנה נכנסת. בפעם השנייה היא נעצרת', so: 'כלל שנאכף רק בדפדפן לא נאכף' } },
  { id: 'C3', ch: 3, g: 'light', h: 'Use the app normally. Watch the data go wrong', s: 'Six ordinary actions. The screen stays happy.', type: 'nothing breaks, everything is wrong', tag: ['memorable', 'new', 'risk'],
    st: [['הכול נראה תקין', truth(0)], ['אחרי לחיצה כפולה', truth(1)], ['אחרי מחיקת לקוח', truth(2)], ['בסוף', truth(3)]],
    he: { do: 'עושה שש פעולות רגילות: לוחץ פעמיים, מוחק לקוח, שומר חצי טופס', see: 'למעלה האפליקציה אומרת שהכול בסדר. למטה הנתונים מתקלקלים שורה אחרי שורה', so: 'מערכת שעובדת יכולה להחזיק מידע לא נכון' } },
  { id: 'C4', ch: 3, g: 'dark', img: 'ch3', h: 'Three of these rows cannot be trusted. Flag them', s: 'Another shop, one ordinary morning.', type: 'flag the rows', tag: ['scored'],
    st: [['בהתחלה', card(64, 200, 1152, 400, T(['', 'Order', 'Customer', 'Amount', 'Due date', 'Created'], morning(), { c: 'lg' })) + hand(90, 330)], ['אחרי הבדיקה', card(64, 200, 1152, 400, T(['', 'Order', 'Customer', 'Amount', 'Due date', 'Created'], morning(true), { c: 'lg' }))]],
    he: { do: 'מסמן שלוש שורות שאי אפשר לסמוך עליהן', see: 'לכל שורה מופיע שם התקלה', so: 'הוא מזהה את התקלות האלה בטבלה אמיתית, לא רק מכיר את השמות' } },

  opener('W4', 4, 'Eight questions', 'Do not memorise where to click. Ask which question each area answers.', 'ch4'),
  { id: 'D1', ch: 4, g: 'light', h: 'Find the answer. Then find it in another tool', s: 'Click the area you would open.', type: 'one question, two dashboards', tag: ['new', 'scored'],
    st: [['הכלי הראשון', dash(0)], ['כלי אחר, שמות אחרים', dash(1)]],
    he: { do: 'עונה על שמונה שאלות: ארבע בכלי אחד, ארבע בכלי עם שמות אחרים, ושאלה אחת חוזרת בשניהם', see: 'השמות והמקום משתנים, השאלה והתשובה אותן', so: 'לומדים את השאלה, לא את התפריט' } },
  { id: 'D2', ch: 4, g: 'dark', img: 'ch4', h: 'One field on this screen is not stored anywhere', s: 'Click each field and see where it lands in the table.', type: 'screen against table', tag: ['new'],
    st: [['שדה שנשמר', screenTable(0)], ['שדה שלא קיים', screenTable(1)]],
    he: { do: 'לוחץ על כל שדה בטופס', see: 'קו יורד לעמודה שלו. מהטלפון לא יורד קו', so: 'אם השדה לא בטבלה, הוא לא במערכת, לא משנה מה המסך מראה' } },
  { id: 'D3', ch: 4, g: 'light', h: 'Which week needs a question?', s: 'Click the week you would ask about.', type: 'read two lines',
    st: [['אחרי הבחירה', chart()]],
    he: { do: 'בוחר את השבוע החשוד בגרף', see: 'השימוש קפץ וההזמנות לא', so: 'קפיצה בלי סיבה עסקית היא תקלה, או שימוש שאיש לא תכנן' } },
  { id: 'D4', ch: 4, g: 'dark', img: 'ch4', h: 'Now open the dashboard of your own build', s: 'Five things to look for. Come back with one line each.', type: 'go and look', tag: ['own'],
    st: [['באמצע העבודה', card(64, 206, 700, 340, '<small>2 of 5</small><h3>Open the log. Find the most recent failed action</h3><p>Copy the line exactly as it is written.</p><div class="ta">10:02:17  order status update, failed</div><div class="two"><u>The log was empty</u><u>I could not find a log</u></div>') + card(800, 206, 416, 340, '<b class="pt">My system sheet</b><div class="ln fill">My record is really there</div><div class="ln am">The last failed action</div><div class="ln">A rule nobody wrote</div><div class="ln">A file link, opened while signed out</div><div class="ln">A key I pasted into a chat: replace it</div>', 'paper')]],
    he: { do: 'פותח את האפליקציה שלו ומחפש חמישה דברים, גם קישור לקובץ פרטי ומפתח שהודבק בצ׳אט', see: 'כל ממצא נכנס לדף שלו. גם "לא מצאתי" נרשם', so: 'הוא יודע לחפש בכלי שלו, ושאלה בלי תשובה היא ממצא' } },

  opener('W5', 5, 'Evidence', 'Whoever brings evidence gets a fix. Whoever brings frustration gets a guess.', 'ch5'),
  film('F-E', 5, 'from “it does not work” to one useful sentence', 'film2', { do: 'צופה בתלונה אחת לאורך ערב עבודה', see: 'המשפט עצמו משתנה: בכל צעד הוא נעשה מדויק יותר', so: 'חמישה צעדים הופכים תלונה לבקשה שאפשר לתקן לפיה' }),
  { id: 'E2', ch: 5, g: 'light', h: 'The order form is broken. Is it?', s: 'Pin the line that answers each question.', type: 'the investigation', tag: ['new', 'risk', 'scored', 'game'],
    st: [['התלונה', inv(0)], ['הראיות מוצמדות', inv(1)], ['בודקים לפני שמסיקים', inv(2)]],
    he: { do: 'חוקר תלונה: מצמיד שורות מהיומן, פותח את הנתונים, בודק את החשד', see: 'הטופס תקין. ברשומה אחת חסרה כתובת מייל. ושתי ההזמנות הצמודות הן של לקוחות שונים', so: 'יומן לא מנחש, הוא רושם. ובודקים לפני שמסיקים' } },
  { id: 'E3', ch: 5, g: 'dark', img: 'ch5', h: 'Which message do you send to the tool?', s: 'You know what happened. Choose what to ask for.', type: 'send it, see what it touches', tag: ['scored'],
    st: [['הבחירה', msgs(0)], ['אחרי השליחה', msgs(1)]],
    he: { do: 'בוחר איזו בקשה לשלוח', see: 'ניחוש נוגע בחמישה מקומות ושובר דבר שעבד. בקשה עם ראיה נוגעת במקום אחד', so: 'מי שמביא ראיות מקבל תיקון' } },
  { id: 'E4', ch: 5, g: 'light', h: 'What must always work in your app?', s: 'Write five, and one thing it must refuse. Run the list after every change.', type: 'the always list', tag: ['own'],
    st: [['באמצע הכתיבה', card(64, 206, 640, 380, '<b class="pt">Must always work</b>' + ['Save a new order', 'Find an order in the list', 'Change a status, and it stays'].map((t, i) => `<div class="ln fill">${i + 1}. ${t}</div>`).join('') + '<div class="ln am">4. |</div><div class="ln">5.</div><b class="pt">Must always be refused</b><div class="ln fill">An order with an empty form</div>', 'paper sm') + svg('<g fill="none" stroke="#3E868F" stroke-width="6"><circle cx="970" cy="380" r="120"/></g>') + ['Build', 'Test', 'Change', 'Test again'].map((t, i) => box([900, 1040, 900, 760][i], [236, 354, 474, 354][i], 140, 52, t, 'chip on')).join('') + box(880, 350, 180, 60, 'One change<br>at a time', 'mid')]],
    he: { do: 'כותב חמישה דברים שחייבים תמיד לעבוד אצלו, ודבר אחד שהאפליקציה חייבת לסרב לו', see: 'רשימה שהוא מריץ אחרי כל שינוי', so: 'תיקון נגמר רק אחרי שבדקנו גם את מה שכבר עבד' } },

  opener('W6', 6, 'Your system sheet', 'One page that says what your system is, and what it did.', 'ch6'),
  { id: 'F1', ch: 6, g: 'light', h: 'Turn your evidence into one request', s: 'Write it now. You send it in the home practice.', type: 'build the request', tag: ['own'],
    st: [['באמצע הכתיבה', card(64, 206, 540, 370, field('What fails, and when', 'Changing a status goes back after a reload.', 'w') + field('What the log or the data shows', '10:02:17 order status update, failed', 'w') + field('What must keep working', 'Saving a new order', 'w')) + card(644, 206, 572, 370, '<small>Your request</small><p class="big">Changing a status goes back after a reload. The log shows: 10:02:17 order status update, failed.<br><br>Do not change code. Analyse the cause and propose one fix. Saving a new order must keep working.</p><div class="abtn">Copy</div>', 'chat')]],
    he: { do: 'כותב מה נכשל, מה הראיה ומה חייב להמשיך לעבוד', see: 'שלוש השורות נבנות לבקשה מוכנה לשליחה', so: 'בקשה טובה נשענת על ראיה, לא על תחושה' } },
  { id: 'F2', ch: 6, g: 'dark', img: 'ch6', h: 'This is the system you built', s: 'Two lines are still open. Finish them.', type: 'the whole sheet', tag: ['own'],
    st: [['הדף המלא', card(64, 200, 1152, 400, '<div class="cols"><div><b class="pt">The structure</b><div class="ln fill">Customers, Orders</div><div class="ln fill">Orders: customer, amount, due date, colour tag</div><div class="ln fill">Customer to orders: only text, not a link</div><div class="ln fill">Never asked for: a colour tag</div><div class="ln am">A rule nobody wrote: not found yet</div></div><div><b class="pt">The evidence</b><div class="ln fill">10:02:17 order status update, failed</div><div class="ln am">The failure most likely here: |</div><div class="ln am">One event worth measuring</div><div class="ln fill">My fix request</div></div></div><small>Your four questions from the start: 3 answered, 1 is a finding</small>', 'paper')]],
    he: { do: 'קורא את כל מה שכתב, ומשלים שתי שורות: מה הכי עלול להתקלקל אצלו, ואיזה אירוע כדאי למדוד', see: 'דף אחד עם שני חצאים, וארבע השאלות מההתחלה עם תשובות', so: 'המערכת שלו היא כבר לא קופסה שחורה' } },
  { id: 'F3', ch: 6, g: 'light', h: 'Tell the coach two things', s: 'The coach asks back. It does not give answers.', type: 'coach in the partner’s seat', tag: ['own'],
    st: [['', card(64, 210, 556, 330, '<h3>What did you find that you did not know was there?</h3><div class="ta">A colour tag on every order.</div>') + card(660, 210, 556, 330, '<h3>Which question could you not answer?</h3><div class="ta">Where the late rule runs.</div>')]],
    he: { do: 'מספר למאמן מה הפתיע אותו ומה נשאר בלי תשובה', see: 'המאמן שואל בחזרה איפה כדאי לחפש', so: 'השאלה שאין לה תשובה היא הממצא השימושי יותר' } },
  { id: 'F4', ch: 6, g: 'dark', img: 'ch6', h: 'Your home practice: finish the sheet and send one request', s: 'One page. Bring it to the next session.', type: 'home practice',
    st: [['', card(64, 216, 640, 340, '<ol><li>Copy your sheet into the practice page</li><li>Finish the lines that are still open</li><li>Send your fix request</li><li>Write what came back</li></ol><p>Dummy data only, and nothing identifying in a screenshot.</p><div class="abtn">Open the home practice</div>') + card(760, 216, 456, 340, '<b class="pt">Ready to copy</b><div class="ln fill">The structure</div><div class="ln fill">What nobody wrote down</div><div class="ln fill">The evidence</div><div class="ln fill">Risk, measure, request</div>', 'paper')]],
    he: { do: 'מעתיק את הדף לתרגול הבית ושולח את הבקשה', see: 'ארבעה חלקים מוכנים להעתקה, לפי הדף של דור', so: 'מה שכתב בשיעור הוא כבר רוב התרגול' } },
  { id: 'F5', ch: 6, g: 'dark', img: 'ch6', h: '', type: 'closing', st: [['', box(64, 220, 760, 0, '<h1 class="cl">Test before you publish. Work on dummy data. Ask for evidence, not for a guess.</h1><p>Next: The System Connects to the World</p>', 'title')]],
    he: { do: 'קורא שלושה הרגלים', see: 'מה בא בשיעור הבא', so: 'מה לקחת מכאן' } },
  { id: 'R1', ch: 6, g: 'light', h: 'Your result', type: 'result', st: [['', card(290, 230, 700, 220, '<p class="huge">10 of 11 right</p><p>Links back to what you missed.</p>', 'mid')]] },
  { id: 'END', ch: 6, g: 'cover', h: '', type: 'end', st: [['', box(0, 300, 1280, 0, '<h1>Lesson complete</h1>', 'title ctr')]] },
];

function cal(pins, run) {
  const d = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  let h = '';
  for (let w = 0; w < 2; w++) for (let i = 0; i < 5; i++) h += box(400 + i * 164, 212 + w * 150, 154, 138, `<b>${d[i]}</b>`, `day ${run ? 'past' : ''}`);
  h += card(64, 212, 300, 138, '<b class="k ka">A</b><p>The Save button is cut off on a small screen</p>') + card(64, 362, 300, 138, '<b class="k kb">B</b><p>Confirmation emails are not sent</p>');
  h += pins.map(([i, k], n) => box(400 + (i % 5) * 164 + 24 + (n && i === pins[0][0] ? 60 : 0), 212 + Math.floor(i / 5) * 150 + 52, 56, 56, k.toUpperCase(), `pin p${k}`)).join('');
  h += run ? card(400, 520, 810, 84, '<p><b>A</b> Monday, 9:05. The first user cannot save. &nbsp; <b>B</b> Thursday, a week later. A customer calls.</p>', 'mid fb') : btn(400, 530, 'Run two weeks', '') + hand(560, 545);
  return h;
}
function ties(n) {
  if (n === 1) return card(180, 230, 280, 86, '<h3>Harbour Cafe</h3>', 'mid') + card(180, 380, 280, 86, '<h3>Oak Bakery</h3>', 'mid') + ['Order 1043', 'Order 1047', 'Order 1052', 'Order 1041'].map((t, i) => card(820, 212 + i * 88, 280, 70, `<h3>${t}</h3>`, 'mid')).join('') + svg('<g stroke="#3E868F" stroke-width="5" fill="none"><path d="M460 273 C640 273 640 247 820 247"/><path d="M460 273 C640 273 640 335 820 335"/><path d="M460 273 C640 273 640 423 820 423" stroke-dasharray="10 8"/></g>') + hand(780, 420) + box(180, 580, 920, 0, 'Pair 2 of 3 · customers and orders', 'mid cap');
  const shp = [['One to one', 'An employee and their card', '<path d="M60 90H240"/>', [90], [90]], ['One to many', 'A customer and their orders', '<path d="M60 90C150 90 150 30 240 30M60 90H240M60 90C150 90 150 150 240 150"/>', [90], [30, 90, 150]], ['Many to many', 'Students and courses', '<path d="M60 30H240M60 30L240 90M60 90L240 30M60 90L240 150M60 150H240M60 150L240 90"/>', [30, 90, 150], [30, 90, 150]]];
  return shp.map((s, i) => card(64 + i * 392, 214, 368, 330, `<svg width="300" height="180" style="display:block;margin:6px auto" stroke="#3E868F" stroke-width="5" fill="none">${s[2]}${s[3].map((y) => `<circle cx="50" cy="${y}" r="16" fill="#255777" stroke="none"/>`).join('')}${s[4].map((y) => `<circle cx="250" cy="${y}" r="16" fill="#5AB3AA" stroke="none"/>`).join('')}</svg><h3>${s[0]}</h3><p>${s[1]}</p>`, 'ctr')).join('');
}
function rename(after) {
  const n = after ? 'Harbour Kitchen' : 'Harbour Cafe';
  const col = (x, t, linked) => card(x, 300, 560, 250, `<h3>${t}</h3>` + T(['Order', 'Customer', 'Amount'], ['1043', '1047', '1052'].map((o, i) => ({ cls: after ? (linked ? 'new' : 'badr') : '', c: [o, linked ? `<a>${n}</a>` : 'Harbour Cafe', ['90', '60', '150'][i]] }))));
  return card(340, 200, 600, 76, `<div class="rowline"><span>Customer name</span><b class="${after ? 'inp on' : 'inp'}">${n}</b><span class="abtn sm">Save once</span></div>`) + col(64, 'System 1: the order holds a link', true) + col(656, 'System 2: the order holds a copy', false) + (after ? card(340, 566, 600, 60, '<p>Three orders for a customer who no longer exists by that name.</p>', 'mid fb') : hand(870, 240));
}
function rule(v, on) {
  return win(64, 206, 560, 340, 'A shop · app 1 of 4', `<h3>Your basket</h3><div class="rng"><i style="width:${v * 1.4}%"></i><b style="left:${v * 1.4}%"></b></div><p class="huge">${v}</p><div class="rowline"><span>Delivery</span><b class="${on ? 'good' : ''}">${on ? 'Free' : '6'}</b></div>`) + (on ? card(664, 206, 552, 150, '<small>The rule you woke up</small><p class="big"><b>If</b> the order passes 50, <b>then</b> delivery becomes free.</p>', 'fb') + card(664, 376, 552, 170, '<h3>Who decided on 50?</h3><p>It is not in the specification. The tool chose it.</p><p><b>If you did not write a rule, something decided it for you.</b></p>', 'amb') : card(664, 206, 552, 340, '<p class="ghost">The rule appears here</p>', 'dash mid') + hand(330, 335));
}
function gate(s) {
  const z = (x, t, sub, body) => box(x, 214, 352, 336, `<b>${t}</b><small>${sub}</small>${body}`, 'zone');
  return z(64, 'The browser', 'What the user has open', '') + z(464, 'The server', s === 2 ? 'Checks every order' : 'Takes what arrives', '')
    + z(864, 'The data', 'Orders', `<div class="fl"><span>Order 1048</span><i>5%</i></div><div class="fl"><span>Order 1049</span><i>10%</i></div>${s === 1 ? '<div class="fl am"><span>Order 1050</span><i>40%</i></div>' : ''}`)
    + box(s === 2 ? 720 : 320, 300, 26, s === 2 ? 238 : 140, '', 'gatebar') + box(s === 2 ? 600 : 200, 300, 108, 0, 'Max 10%', 'rulelab')
    + (s === 0 ? box(96, 370, 170, 62, 'Order 1050<br>discount 40%', 'ord') + hand(236, 410) : '')
    + (s === 1 ? svg('<path d="M110 400 C110 500 200 498 420 498 S800 498 850 470 S880 440 900 432" stroke="#C98500" stroke-width="6" fill="none" stroke-dasharray="14 10"/>') : '')
    + (s === 2 ? svg('<path d="M110 400 C110 500 200 498 420 498 H500" stroke="#C98500" stroke-width="6" fill="none" stroke-dasharray="14 10"/>') + box(540, 466, 150, 62, 'Order 1050<br>Refused', 'ord bad') : '')
    + box(240, 566, 800, 0, ['The form stops it. Now find another way in.', 'It never used the form, so the rule never ran.', 'Now every road passes the rule.'][s], 'mid cap w');
}
function truth(s) {
  const base = [['1041', 'Oak Bakery', '120', 'New', '09:02'], ['1042', 'Luna Studio', '45', 'New', '09:10']];
  const rows = [...base];
  if (s >= 1) rows.push({ cls: 'badr', c: ['1043', 'Harbour Cafe', '90', 'New', '09:14:02'] }, { cls: 'badr', c: ['1044', 'Harbour Cafe', '90', 'New', '09:14:05'] });
  if (s >= 2) rows[0] = { cls: 'badr', c: ['1041', '<em>nobody</em>', '120', 'New', '09:02'] };
  if (s >= 3) { rows.push({ cls: 'badr', c: ['1045', 'Harbour Cafe', '<em>empty</em>', 'New', '09:31'] }, { cls: 'badr', c: ['1046', 'Harbor Café', '60', 'Shipped / New', '09:40'] }); }
  const names = ['A double click', 'An orphan', 'A half-finished record', 'The same customer, three times', 'A change that never saved', 'Two truths'];
  const on = [0, 1, 2, 6][s];
  return win(64, 196, 780, 140, 'Orders', `<div class="rowline"><span class="abtn">${['Place order', 'Place order', 'Delete customer', 'Change status'][s]}</span><span class="okmsg in">${['Ready', 'Order saved. Thank you!', 'Customer deleted.', 'Status changed.'][s]}</span></div>`) + card(64, 344, 780, 288, '<small>Underneath, in the data</small>' + T(['Order', 'Customer', 'Amount', 'Status', 'Created'], rows, { c: s === 3 ? 'xs' : '' }))
    + card(880, 196, 336, 410, `<p class="huge sm">${on} of 6</p>` + names.map((n, i) => `<div class="ln ${i < on ? 'badl' : ''}">${i < on ? n : ''}</div>`).join('') + (s === 3 ? '<p><b>Nothing crashed. Nothing here can be trusted.</b></p>' : ''), 'paper') + (s === 0 ? hand(200, 268) : '');
}
function morning(done) {
  const r = [['1201', 'Pine Hotel', '310', '18 Jan 2027', '08:41'], ['1202', 'Bloom Florist', '75', '19 Jan 2027', '08:52'], ['1203', 'Bloom Florist', '75', '19 Jan 2027', '08:52'], ['1204', 'North Gym', '', '', '09:05'], ['1205', 'Pine Hotel', '95', '22 Jan 2027', '09:20'], ['1206', '(deleted customer)', '140', '25 Jan 2027', '09:31']];
  const f = { 2: 'A double click?', 3: 'A half-finished record', 5: 'An orphan' };
  return r.map((x, i) => ({ cls: done && f[i] ? 'badr' : '', c: [done && f[i] ? `<span class="flag">⚑ ${f[i]}</span>` : '<span class="flag o">⚐</span>', ...x] }));
}
function dash(t) {
  const a = ['Data', 'Functions', 'Logs', 'Analytics', 'Files', 'Publish', 'Import and export', 'Backups'];
  const b = ['Version history', 'Deploy', 'Storage', 'Database', 'Usage', 'Scripts', 'Server code', 'Run output'];
  const m = t ? b : a; const hot = t ? 7 : 2;
  return card(64, 200, 1152, 80, `<div class="rowline"><small>${t ? 'Second tool' : 'First tool'}</small><b class="big">What actually happened when the email failed?</b></div>`) + win(64, 296, 1152, 336, t ? 'A code agent: the project you own' : 'An app-builder platform', `<div class="dash ${t ? 'dk' : ''}"><nav>${m.map((x, i) => `<span class="${i === hot ? 'on' : ''}">${x}</span>`).join('')}</nav><div>${logT([3, 4])}</div></div>`) + hand(180, t ? 565 : 395);
}
function screenTable(s) {
  return win(64, 200, 1152, 130, 'New customer', `<div class="ff">${['Name: Harbour Cafe', 'Email: orders@example.com', 'Phone: 555 0100', 'City: London'].map((x, i) => `<span class="${(s ? 2 : 0) === i ? 'on' : ''}">${x}</span>`).join('')}</div>`) + card(64, 420, 1152, 130, T(['Name', 'Email', 'City', 'Customer name', 'Created'], [['Harbour Cafe', 'orders@example.com', 'London', '', '2 Jan 2027']], { c: 'lg' }))
    + svg(s ? '<path d="M770 306 V372" stroke="#F2B54A" stroke-width="6" stroke-dasharray="10 8"/><circle cx="770" cy="388" r="14" fill="none" stroke="#F2B54A" stroke-width="5"/>' : '<path d="M200 306 V420" stroke="#5AB3AA" stroke-width="6"/>') + (s ? card(300, 566, 680, 60, '<p><b>Phone goes nowhere.</b> Not in the table, so not in the system.</p>', 'mid fb') : hand(240, 296));
}
function chart() {
  const u = [60, 64, 58, 66, 62, 170, 188, 182]; const o = [50, 55, 52, 58, 54, 56, 53, 57];
  const p = (a) => a.map((v, i) => `${150 + i * 90},${520 - v * 1.5}`).join(' ');
  return card(64, 206, 760, 370, '') + svg(`<rect x="555" y="222" width="90" height="320" fill="#FFE9BF"/><line x1="110" y1="520" x2="800" y2="520" stroke="#B9B2A5" stroke-width="2"/><polyline points="${p(u)}" fill="none" stroke="#255777" stroke-width="5"/><polyline points="${p(o)}" fill="none" stroke="#3E868F" stroke-width="5" stroke-dasharray="4 7"/><g font-family="Assistant" font-size="18" fill="#16293A">${u.map((_, i) => `<text x="${140 + i * 90}" y="548">${i + 1}</text>`).join('')}<text x="690" y="230" font-weight="700" fill="#255777">Usage</text><text x="690" y="420" font-weight="700" fill="#2F6A72">Orders</text></g>`) + card(860, 206, 356, 370, '<h3>Week 6</h3><p>Usage almost tripled. Orders did not move.</p><p>Either something is broken and keeps repeating, or somebody is using the app in a way nobody planned.</p><p><b>Both are worth knowing early.</b></p>', 'fb');
}
function inv(s) {
  const q = [['Did the orders save?', '09:14:02 New order created, succeeded'], ['What failed?', '09:33:10 Confirmation email sent, failed'], ['Why?', '09:33:11 Record has no email address, failed']];
  const L = win(64, 206, 640, 300, s === 2 ? 'Data area' : 'Logs', s === 2 ? T(['Order', 'Customer', 'Amount', 'Email', 'Created'], [{ cls: 'new', c: ['1043', 'Harbour Cafe', '90', 'orders@example.com', '09:14:02'] }, { cls: 'badr', c: ['1044', 'Oak Bakery', '35', '<em>empty</em>', '09:14:05'] }]) + '<p>Two orders, three seconds apart. A double click?</p><p><b>Different customer, different amount. Two real orders.</b></p>' : logT(s ? [0, 3, 4] : []));
  return L + card(744, 206, 472, 90, '<p class="big">“The order form is broken! My customer got no confirmation.”</p>', 'amb') + q.map((x, i) => card(744, 312 + i * 86, 472, 74, `<b>${x[0]}</b>${s ? `<div class="pinl">${x[1]}</div>` : '<div class="pinl e">Pin a line here</div>'}`, 'slot')).join('') + (s ? card(64, 526, 640, 74, `<p><b>${s === 2 ? 'Check before you conclude.' : 'The form is fine.'}</b> ${s === 2 ? 'The email is missing on one record.' : 'One record has no email address.'}</p>`, 'mid fb') : hand(600, 400));
}
function msgs(s) {
  const m = ['“The form does not work. Fix it.”', '“Sending a confirmation fails. The log shows a missing email field. Do not change code: analyse the cause and propose one fix.”', '“The log shows a missing email field. Rebuild the form, the emails and the customer page, so that it never happens again.”'];
  const parts = ['Order form', 'Email check', 'Emails', 'Customer page', 'Order list', 'Status'];
  if (!s) return m.map((t, i) => card(64 + i * 392, 230, 368, 290, `<p class="big">${t}</p><div class="abtn" style="position:absolute;left:24px;bottom:24px">Send</div>`, 'chat')).join('') + hand(545, 478);
  const map = (x, t, hot, bad) => card(x, 210, 560, 330, `<h3>${t}</h3><div class="parts">${parts.map((p, i) => `<span class="${hot.includes(i) ? (i === bad ? 'x' : 'h') : ''}">${p}${i === bad ? '<br><small>worked before</small>' : ''}</span>`).join('')}</div>`);
  return map(64, 'The guess touched five parts', [0, 2, 3, 4, 5], 4) + map(656, 'The evidence touched one', [1], -1) + card(240, 560, 800, 60, '<p>One cause, one fix, and you approve it before anything changes.</p>', 'mid fb');
}
