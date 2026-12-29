// The Hebrew table (one row per idea), the two film tables and the lists under them.
// Row: [idea, in the deck, slides, what the learner does and sees, grows from, marks, first screen id]
export const rows = [
  ['ארבע שאלות על מה שבניתי', 'שלוש מטרות על שקף, ו"איפה אנחנו"', '1–3, 18', 'עונה בכנות על ארבע שאלות על האפליקציה שלו. כל "עוד לא" נרשם כשורה פתוחה בדף שלו, והשאלות חוזרות בסוף עם תשובות', 'רשימת הבדיקה הפותחת ב-DM M5 L3', '', 'O3'],
  ['שמירה אחת, שישה צעדים', 'שישה כרטיסים לפי הסדר', '4, 5', 'הוא המערכת: בודק את הטופס, מפעיל כלל, יוצר רשומה, מחזיר תשובה. המשתמש רואה רק "נשמר"', 'חדש', 'risk', 'A1'],
  ['באיזה צעד זה נכשל', 'שאלה בהערות למרצה', '5', 'מסמן שני צעדים חשודים. הם נשארים פתוחים עד שהוא קורא יומן בפרק 5', 'המשך של המסך הקודם', '', 'A2'],
  ['מה רואים מיד ומה מגלים מאוחר', 'שתי עמודות: מלפנים ומאחור', '6', 'שם שתי סיכות על לוח שנה ומריץ שבועיים. תקלה אחת מתגלה תוך דקות, השנייה אחרי עשרה ימים', 'הקו שזז בזמן ב-DM M5 L3', '', 'A3'],
  ['שכבות, וקובץ מול שורה', 'שישה כרטיסים, ושקף על קבצים', '7, 15, 22', 'סרט: חשבונית אחת יורדת בבניין, קומה אחר קומה. אחריו שולח שלושה דיווחים לשכבה הנכונה', 'הסרטים של DM M2 L2', 'film', 'F-A'],
  ['ישות, רשומה, שדה', 'שלוש הגדרות', '9, 10', 'גורר כרטיסי פנייה למגירה. כל כרטיס הופך לשורה והמגירה לטבלה', '"כל כאב הופך לכרטיס" ב-EAI M2 L3', '', 'B1'],
  ['לכל שדה יש סוג', 'שישה כרטיסים ומשפט אזהרה', '11', 'מתאים סוג לכל עמודה. הטבלה מתעוררת: סכום, סדר לפי תאריך, סימון איחור, קובץ שנפתח', 'אותן עובדות, כתובות למכונה, ב-DM M5 L3', '', 'B2'],
  ['שלוש צורות של קשר', 'שלושה כרטיסים', '12', 'מותח חוטים בין לקוחות להזמנות. הצורה של החוטים היא התשובה', 'השיטה היא הציור, כמו עצם הדג ב-EAI M2 L3', '', 'B3'],
  ['האם הכלי יודע שיש קשר', 'שאלה בתחתית השקף', '12', 'משנה שם של לקוח פעם אחת. במערכת אחת הכול מתעדכן, בשנייה ההזמנות נשארות עם השם הישן', 'חדש', 'risk', 'B4'],
  ['ארבע הפעולות', 'ארבעה כרטיסים', '13', 'מעביר פנייה אחת מיצירה עד מחיקה, ורואה כל פעולה בטבלה שמתחת', 'האתר שגדל ב-DM M5 L3', '', 'B5'],
  ['המערכת שלי', 'תרגול בזוגות, 20 דקות', '28', 'מצייר את הישויות, השדות והקשר של מה שהוא בנה', 'חדש', '', 'B6'],
  ['כללים שאף אחד לא כתב', 'ארבעה זוגות "אם, אז"', '14', 'משחק עם ארבע אפליקציות עד שכלל מתעורר לבד, ואז רואה שאיש לא כתב אותו', 'חדש', '', 'C1'],
  ['כלל בדפדפן מול כלל בשרת', 'משפט אחד ורשימת בדיקה', '14, 20', 'עוקף כלל ומכניס הזמנה אסורה. מזיז את הכלל לשרת, מנסה שוב ונעצר', 'חדש', 'risk', 'C2'],
  ['עובד, ובכל זאת לא נכון', 'שישה כרטיסים', '16', 'משתמש באפליקציה כרגיל, שש פעולות. למעלה הכול ירוק, למטה הנתונים מתקלקלים. אחר כך מוצא שלוש תקלות בטבלה אחרת', 'הרגע של הבקבוקים ב-DM M2 L2', 'memorable risk', 'C3'],
  ['שמונה אזורים, שמונה שאלות', 'שני שקפי שמות ורשימות', '8, 17, 18, 21', 'מקבל שאלה ופותח את האזור הנכון. ואז אותה שאלה בכלי אחר, עם שמות אחרים', 'חדש', '', 'D1'],
  ['מה לא שמור בשום מקום', 'צילום מסך וארבע בדיקות', '19', 'לוחץ על כל שדה בטופס ורואה לאן הוא יורד. שדה אחד לא יורד לשום מקום', 'הזכוכית המגדלת ב-DM M5 L3', '', 'D2'],
  ['שימוש שקפץ בלי סיבה', 'שורה אחת ברשימה', '21', 'בוחר בגרף את השבוע שצריך לשאול עליו', 'גרף הסיבות ב-EAI M2 L3', '', 'D3'],
  ['לחפש אצלי', 'תרגול בזוגות, 20 דקות, ושקף על קבצים ומפתחות', '22, 28', 'פותח את האפליקציה שלו וחוזר עם חמש שורות. גם "לא מצאתי" הוא ממצא', 'תחנות חוברת העבודה ב-DM M2 L2', '', 'D4'],
  ['מ"לא עובד" למשפט שימושי', 'חמישה צעדים', '23, 24', 'סרט: תלונה אחת שנעשית מדויקת יותר בכל צעד', 'הסרטים של DM M2 L2', 'film', 'F-E'],
  ['לקרוא יומן', 'שש שורות ושלוש מסקנות', '25', 'חוקר תלונה: מצמיד שורות לשאלות, פותח את הנתונים ובודק את החשד. זה המשחק של השיעור', 'לחפור עד הסיבה ב-EAI M2 L3', 'risk', 'E2'],
  ['ניחוש מול ראיה', 'שתי עמודות', '26', 'בוחר מה לשלוח לכלי ורואה במה זה נגע: בחמישה מקומות או באחד', 'התשובה ללקוח ב-DM M2 L2', '', 'E3'],
  ['מה חייב תמיד לעבוד', 'ארבעה צעדים ומשפט', '27', 'כותב חמישה דברים שחייבים לעבוד, ואחד שחייב להיחסם', 'חדש', '', 'E4'],
  ['דף המערכת שלי', 'שיעורי בית, עמוד אחד', '28–30', 'כותב בקשה מהראיות שלו, משלים את הדף, מספר למאמן מה הפתיע, וממשיך לתרגול הבית', 'הכרטיס שהולך ונבנה ב-EAI M2 L3', '', 'F1'],
];

export const films = [
  { title: 'Where an invoice goes', he: 'חשבונית אחת יורדת בבניין. כל קומה היא שכבה. כ-100 שניות.', img: 'key1.jpg',
    why: 'החשבונית מובילה את הסרט, כי היא היחידה שעוברת בכל השכבות וגם נפרדת מהשורה שלה. הבניין בא מהמילה "שכבות".',
    rows: [
      ['1', '14', 'The invoice alone, large, in the light at the top. It slips over the rail and starts to fall.', 'This is an invoice. Somebody attaches it to an order, presses Save, and from where they sit, that’s the end of it. But it has only just gone in.', 'Paper, then air'],
      ['2', '21', 'It passes the top floor, where the order screen glows. On the next floor a stamp comes down on it: Billed.', 'The screen it went through is the interface, the top layer, and the only one most people ever see. Right under it are the rules. One of them looks at the order and decides what happens next, so now the order is marked as billed.', 'A stamp'],
      ['3', '16', 'The data floor: rows of light. The order’s row opens to take the invoice, and keeps only one thin line.', 'Below the rules is the data. And here’s what surprises people: the invoice isn’t in the row. All the order keeps is a reference, one small line that says where to find it.', 'A soft click'],
      ['4', '20', 'The invoice lands whole on a shelf. A thread runs up to its row. Then it is taken away: the thread still points at an empty shelf.', 'The invoice itself lives one floor down, with the other files, exactly as it arrived. So the two can come apart. Delete the file here, and the order up there still points to it, only now it points at an empty shelf.', 'It lands. Later, silence'],
      ['5', '24', 'The camera reaches the ground and sees the whole building stand on it. Then a door on every floor lights up at once.', 'All of this has to run somewhere. That’s hosting, the ground the building stands on. And one thing has no floor of its own, and that’s who may come in. Users and permissions cross every layer, because a locked door upstairs doesn’t help much if this shelf opens for anyone with the link.', 'Locks, floor by floor'],
      ['6', '7', 'The whole building from outside. One floor flickers yellow.', 'So the next time something breaks, don’t start with why. Ask which layer.', 'Music returns, end card'],
    ] },
  { title: 'From “it does not work” to one useful sentence', he: 'תלונה אחת, ערב אחד. המשפט עצמו משתנה מול העיניים. כ-115 שניות.', img: 'key2.jpg',
    why: 'המשפט הוא מה שמשתנה לאורך חמשת הצעדים, ולכן הוא מוביל את הסרט. כל צעד מחליף בו מילה מעורפלת בעובדה.',
    rows: [
      ['1', '16', 'A small shop’s back office at night. She types. The sentence stands large in the room: “The status doesn’t work. Fix it.”', '“The status doesn’t work. Fix it.” It’s a fair thing to say at the end of a long day. But send it like that, and the tool has to guess where the problem is.', 'Rain, typing'],
      ['2', '22', 'She stops and deletes nothing. The order: New becomes Shipped, reload, New again. A second order does the same.', 'So before she sends anything, she makes it happen again. She changes an order to shipped, reloads the page, and it’s back to new. She tries another one, and it does the same. Good, because a fault you can repeat is a fault you can check later.', 'The same two clicks, twice'],
      ['3', '19', '“doesn’t work” falls out of the sentence. In its place: “goes back to New after a reload”.', 'Now she writes down what she did and what she saw, not what she thinks. “I changed an order to shipped. After a reload it was new again.” And the sentence is already better, because it says where it hurts.', 'Words land'],
      ['4', '20', 'The log rolls in like a till receipt and stops on one line. That line slides into the sentence.', 'What it doesn’t say yet is what the system did, so she opens the log. At two minutes past ten, the update failed. And in the data area the order is still new. The screen was showing a change that was never saved.', 'Receipt printer, stop'],
      ['5', '14', 'The finished request leaves. One short answer comes back, one part of the app lights up.', 'With that in hand, she asks for one thing: find the cause, propose one fix, and don’t change any code yet. The answer is short, and so is the fix.', 'One clear note'],
      ['6', '22', 'The status stays Shipped. She also saves a new order and opens the list. The rain has stopped.', 'Then she tries again, and the status stays. She saves a new order too, and opens the list, because those worked this morning and they still have to. Most of the time spent fixing things goes on guessing where the problem is. She didn’t have to guess.', 'Rain fades, end card'],
    ] },
];

export const added = [
  'הסיפור של מערכת ההזמנות: שמות הלקוחות, הסכומים והתאריכים. המצגת מדברת על הזמנות ולקוחות, בלי דוגמה מלאה.',
  'שתי התקלות בלוח השנה, והיום שבו כל אחת מתגלה.',
  'ההנחה של 10 אחוז במסך שבו עוקפים כלל.',
  'ההזמנה השנייה ביומן שייכת ללקוח אחר. במצגת כתוב רק "בדקו לפני שמסיקים".',
  'הגרף של השימוש מול ההזמנות.',
  'התקלה בסרט השני. היא אחת מהשש שבשקף 16, והשורה ביומן נכתבה בשבילה.',
  'דבר אחד שהאפליקציה חייבת לסרב לו. שיעור 7 מצפה שיגיעו משיעור 5 עם תרחישי בדיקה, והמצגת שלנו לא נותנת כאלה.',
];
export const out = [
  ['שמות התפריטים בכלים אמיתיים (שקף 8)', 'נשארים שני כלים כלליים, כמו במצגת. שמות של מוצרים מתיישנים.'],
  ['ניהול משתמשים והרשאות (שקפים 7, 22)', 'רק מוזכר בסרט. זה הנושא של שיעור 7.'],
  ['מפתחות (שקף 22)', 'שורה אחת בבדיקה של האפליקציה שלי. שיעור 6 מלמד את זה.'],
  ['ההפסקה, הסיור החי והדיווח בכיתה', 'אין בלמידה עצמית. המאמן שואל את שתי שאלות הסיכום.'],
];
