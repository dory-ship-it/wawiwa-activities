// Row: [topic, slides, in the original deck, how it looks in the lesson, what the learner does, marks, first screen id, model]
export const rows = [
  ['סוכן הוא מחיר, לא שדרוג', '1, 3', 'משפט אחד', 'אותה תזכורת נשלחת בשתי דרכים, וליד הסוכן מתארך חשבון', 'שולח ומשווה', 'new', 'O3', 'חדש'],
  ['מחליטים לפי ראיות', '2', 'ארבע נקודות', 'ארבע השאלות, על רקע הקורס', 'רק קורא', '', 'O4', 'M5 L4'],
  ['מה כבר קיים בארגון', '4', 'שישה כרטיסים עם שאלות', 'משרד בערב, ושישה מקומות ללחוץ עליהם', 'לוחץ, ובכל מקום מקבל שאלה לשאול לפני שבוחרים', '', 'A1', 'הסיור במשרד ב-DM M4 L1'],
  ['מה ספק גדול לא מבטיח', '5', 'טבלה של שש שורות וארבע עמודות', 'חוברת של ספק וזכוכית מגדלת', 'מזיז את הזכוכית ומגלה מה לא כתוב', '', 'A2', 'הזכוכית ב-DM M5 L3'],
  ['ארבע הנחות שגויות', '6', 'ארבעה זוגות של משפט ותשובה', 'מנהלת אומרת את המשפט, והלומד עונה לה', 'בוחר תשובה. ניסיון אחד, לציון', 'scored', 'A3', 'חדר ההנהלה ב-M2 L5'],
  ['סביבת לימוד מול ארגון', '7', 'שלוש שורות', 'שלוש שאלות על הארגון שלו', 'כותב', 'own', 'A4', 'M3 L1'],
  ['אותה בקשה בשלושה פתרונות', '8', 'טבלה והדגמה של 10 דקות', 'שלושה מסלולים זה מתחת לזה', 'שולח בקשה, רואה היכן כל אחד עוצר, ואחר כך ממיין את ההבדלים. המיון לציון', 'scored', 'B1', 'ההשוואה ב-M2 L3'],
  ['ארבע האפשרויות', '9', 'טבלה', 'ציר אחד, ממוכן ועד בנייה', 'מתקדם לאורך הציר, ואז מתאים אפשרות לארבעה צרכים. ההתאמה לציון', 'scored', 'B3', 'M4 L1 בדיגיטל'],
  ['איפה הכלי עוצר לאדם', '10-13', 'ארבעה שקפים עם צילומי מסך', 'חמישה כלים בחלון אחד', 'מוצא בכל כלי את השלב שמחכה לאדם', '', 'B5', 'לשוניות הכלים ב-DM M4 L1'],
  ['המקרה האמיתי: לונה', '14', 'ארבע עובדות', 'קומיקס של חמישה ציורים', 'פותח ציור אחר ציור ומנחש מי החליט', 'new', 'C1', 'חדש'],
  ['מאצילים משימה, לא אחריות', '15-17', 'שלושה כרטיסים ומשחק תפקידים', 'ארבע פעולות ושלוש דרגות', 'קובע עד איפה הסוכן הולך, ואז פותר שני מצבים. המצבים לציון', 'scored', 'C2', 'M3 L2'],
  ['מה מצדיק סוכן', '18', 'שלוש נקודות, 3 דקות', 'משחק: כותבים את הדרך מראש, עד שזה כבר לא משתלם', 'מוסיף ענף ועוד ענף, ובוחר אם להמשיך', 'game memorable new', 'D1', 'חדש'],
  ['סיבה טובה או התלהבות', '18 + מדריך למדריך', 'לא במצגת', 'שישה אנשים בפגישה, בקול', 'שומע ומחליט אם הסיבה מספיקה. לציון', 'scored', 'D2', 'הקולות ב-M2 L3'],
  ['שישה תהליכים', '18 + מדריך למדריך', 'לא במצגת', 'טבלה ששתי שורות בה כבר מלאות', 'ממלא ארבע. שתי בדיקות, לציון', 'scored', 'D3', 'מילוי המפה ב-DM M4 L1'],
  ['דף הראיות', '20', 'טבלה ריקה', 'רשימות של עמית וארבעה מרקרים', 'מסמן, והמשפטים נוחתים בדף הראיות', '', 'E1', 'המרקרים ב-DM M5 L3'],
  ['מטריצת ההחלטה', '21', 'טבלה ריקה ו-40 דקות עבודה', 'סרטון, שאלה אחת, ואז עמוד התרגול', 'צופה, מוצא תא שאסור להשאיר, וממלא מטריצה משלו', 'film scored own', 'E2V', 'סרט, ואז M2 L3'],
  ['מה הכי פשוט שעדיין עובד', '24', 'שאלה אחת', 'החשבון מהפתיחה חוזר ומתקצר', 'מוריד מורכבות עד שהפתרון נשבר, וחוזר צעד אחד', 'new', 'E4', 'חדש, בסיס מהפתיחה'],
  ['שלושה מסלולים ופתרון פשוט יותר', '22, 23', 'שלושה כרטיסים ועבודה בזוגות', 'המאמן במקום בן הזוג', 'כותב נימוק והמאמן מאתגר אותו', 'own', 'E5', 'M3 L1'],
  ['פלטפורמה יכולה להיסגר', '25', 'ארבעה כרטיסים', 'ציר זמן', 'גורר עד סוף 2026 ורואה מה קיבל תאריך סגירה', '', 'F1', 'ציר השנים בקורס'],
  ['כרטיס מלאי', '26', 'תשעה שדות', 'הכרטיס עצמו', 'ממלא שלושה, את השאר בבית', 'own', 'F2', 'M2 L5'],
  ['כמה ארגונים משתמשים בסוכנים', '27', 'שלושה מספרים', 'מאה נקודות', 'מנחש ורואה את המספר. לא לציון', '', 'F3', 'מסכי הניחוש של הקורס'],
  ['שיעורי בית וסיום', '28-30', 'רשימה, שלוש נקודות ומשפט', 'מה להשלים ומה להביא, ואז משפט הסיום', 'מעתיק ופותח את התרגול הביתי', 'own', 'F4', 'M5 L4'],
];
export const films = [
  { title: 'Watch: filling the decision matrix', img: 'film1', he: 'כדקה וחצי. מטריצה ריקה על שולחן, ופתקים שמנסים להיכנס אליה.', why: 'למה סרטון: ממלאים מטריצה תא אחרי תא, וקשה להבין את זה מטבלה גמורה. החפץ שמוביל הוא פתק הראיה: יש פתק שנכנס, יש פתק שנדחה, ויש פתק שכתוב עליו "לא ברור, כי". השולחן הוא המקום היחיד בסרט, והמצלמה נעה מעליו.', rows: [
    [1, 15, 'From above: a hand lays an empty grid on a dark desk. Rows and columns light up one by one. The title.', 'Seven rows and four options make twenty-eight empty cells, and the quickest way to fill them is to write down what you already believe. So before a slip goes in, it has to answer one question: who saw this?', 'Paper, low music'],
    [2, 15, 'A slip slides in: 11.4 to 6 minutes, five cases. It drops into Business value and the cell turns turquoise.', 'Let’s start with value. Someone timed five cases by hand, then ran the same five through the automation, and the average went from 11.4 minutes to 6. They measured it, so it goes in.', 'One clear landing'],
    [3, 16, 'The next slip: Feels safe, a well-known product. It touches the grid and the cell pushes it back to the edge of the desk.', 'The next one says the configured agent feels safe, because it’s a well-known product. That may even turn out to be true. But nobody has checked it, so there’s nothing here to put in the cell, and the slip comes back.', 'Music stops, a soft knock'],
    [4, 21, 'A blank slip over Cost. The pen writes: Unclear, because we counted runs, not what one costs. It lands with a light blue edge.', 'Then we get to cost. They counted the runs, but they don’t know what one run costs. That’s no reason to guess, and it’s no reason to hide it either. So they write “unclear”, and they write why. Now that cell tells them exactly what to find out next.', 'Pen, music returns'],
    [5, 15, 'The camera drifts along the last column. Most of it is empty. One slip: Unclear, because we have not built one yet.', 'And over here is the custom build. Nobody has built one yet, so most of this column stays empty, and that’s allowed. It doesn’t lose because it’s empty. It just can’t win on a feeling.', 'Quiet'],
    [6, 14, 'The camera rises. The whole grid, partly full, every slip in place. The refused slip still lies outside. End card.', 'When you step back, the table isn’t full, and it doesn’t have to be. But you can point at any slip in it and say where it came from, and that’s a decision you can defend.', 'Close'],
  ] },
];
export const added = [
  'המסך של שתי התזכורות, משחק המסלולים והמסך של "להוריד עד שנשבר". אלה דרכים להראות את הרעיון, לא תוכן חדש. אין בהם מחירים שהמצאתי.',
  'הציורים בקומיקס. העובדות הן רק ארבע העובדות שבמצגת ומה שנאמר על לונה בשיעור 1.',
  'הרשימות של העמית: 11.4 דקות מגיע מהחומרים. 6 דקות, הרצה אחת מתוך שלוש ותוצאת הכפתור Decline הן דוגמה שלי.',
  'הניסוח של ארבעת הצרכים, של שני המצבים ושל התשובות השגויות. התשובות הנכונות מהמצגת.',
  'התמונות של המשרד והפגישה. לאף אחד בהן אין שם.',
];
export const klass = [
  ['פתיחה', '10', 'נשמר', ''],
  ['מה קיים בארגון, ספקים והנחות', '15', 'מורחב', 'הלומד לבד, אז במקום לשמוע הוא מגלה ועונה'],
  ['הדגמה: שלושה פתרונות וכלים', '20', 'נשמר', 'הלומד מפעיל בעצמו במקום לצפות'],
  ['המקרה של לונה', '5', 'נשמר', ''],
  ['משחק תפקידים', '15', 'מקוצר', 'הבחירה בשיעור, הנימוק המלא בעמוד התרגול'],
  ['מה מצדיק סוכן', '3', 'מורחב מאוד', 'זה הרעיון המרכזי, ובכיתה הוא מקבל שלוש דקות'],
  ['דף ראיות', '10', 'נשמר', 'הלומד מתאמן על רשימות של אחר, ואז על שלו'],
  ['מטריצת החלטה', '40', 'עמוד התרגול', 'זו עבודה על התהליך שלו'],
  ['מסלולים ועבודה בזוגות', '20', 'נשמר', 'המאמן במקום בן הזוג'],
  ['פלטפורמות וכרטיס מלאי', '15', 'נשמר', 'שלושה שדות בשיעור, השאר בבית'],
  ['סיכום ושיעורי בית', '15', 'נשמר', ''],
];
export const out = [
  ['ההפסקה (שקופית 19)', 'אין בה צורך בלמידה עצמית'],
  ['מחירים של Microsoft כמסך משלהם (12)', 'הם מופיעים ליד הכלי, עם הערה שהם משתנים. לא שואלים עליהם'],
  ['סרטון על שלושת הפתרונות (8)', 'בשיעורים קודמים כבר יש סרטונים כאלה. כאן הלומד מפעיל בעצמו'],
  ['פודקאסט', 'הוא היה חוזר על הקומיקס ועל הקולות בפגישה'],
];
export const open = [
  ['', 'M5 L5, slide 25: the three dates (1 Nov, 30 Nov, 1 Dec 2026) have passed. Did each product close as announced, and should the slide change to past tense?'],
  ['', 'M5 L5: Lesson 1, slide 3 tells learners “Keep your answers. We come back to them in Lesson 5”, but no Lesson 5 slide returns to that vote. Is the role-play on slides 16 and 17 meant to be that return?'],
  ['', 'M5 L5, slide 21: is there a run cost figure learners may use? No file in the practice pack has one, so the cost row stays “Unclear” for everyone.'],
];
