# תקציר: אימפלמנטור, מודול 3 שיעור 1, Zero Trust AI Security Principles and Data Handling

נכתב 10 בדצמבר 2026, אחרי קריאת החומרים (לקריאה בלבד). העובדות המלאות באנגלית ב-FACTS.md.

## על מה השיעור
המשפט שכל השיעור תלוי בו: **"ב-AI ארגוני לא מניחים שמידע מותר לשימוש רק כי הוא נגיש."** נגיש זו עובדה טכנית. מותר זו החלטה של הארגון.
השיעור הוא "עצירה לבדיקה" לפני מודולי הבנייה. הלומד לא מתחיל מקרה חדש: הוא פותח מחדש את המקרה שלו ממודולים 1 ו-2 (הקנבס, מפת התהליך, הארכיטקטורה, בעלי העניין) ומעביר אותו דרך עדשה של מידע ואבטחה, עם שלושה כלים.
בסוף יש לו: טבלת סיווג של מקורות המידע במקרה שלו, מפה של מי צריך לאשר מה ושאלה אחת לכל אחד, ורשימת בקרות מינימליות לפני בנייה. מזה הוא כותב בבית את **"מסמך מוכנות אבטחת מידע ופרטיות, חלק א'"**.
זה לא שיעור משפטי ולא שיעור סייבר. המיומנות המרכזית היא לזהות שיש כאן שאלה, ולדעת למי להעביר אותה.

## המטרות (ממערך השיעור והמצגת)
1. לסווג כל מקור מידע לאחת מארבע רמות (ציבורי, פנימי, סודי, מוגבל), עם משפט אחד של הסבר.
2. למפות את בעלי העניין של המידע, ולנסח לכל אחד שאלה אחת לפני בנייה.
3. להחליט על כל מקור: מותר בכלי AI ציבורי, דורש אישור (ממי), או אסור.
4. להגדיר בקרות מינימליות לפני שעוברים לבנייה.

## איך המצגת בנויה (44 שקפים)
1. פתיחה, מפת הקורס, ומה כבר יש לך ממודולים 1 ו-2.
2. המשפט המרכזי, ו"אמון אפס לא אומר חוסר אמון באנשים".
3. למה AI משנה את הסיכון: חמישה סוגי מידע (גם השאלה שהקלדת וגם התשובה של המודל), וכל חץ בארכיטקטורה שלך הופך לשאלת אבטחה.
4. Zero Trust: הרעיון ושישה עקרונות (העוגן: הרשאה לפי המשימה ולא לפי התפקיד, ו"הנח שתהיה פריצה").
5. כלי 1: ארבע רמות הסיווג, שקף לכל רמה, וטבלת סיכום "שמצלמים".
6. מודעות לרגולציה: אירופה, ארה"ב, אסיה, והצהרה שזה לא ייעוץ משפטי.
7. כלי 2: מפת 11 בעלי עניין. השיא: בעל התהליך הוא לא בעל המידע, ו-CISO הוא לא DPO.
8. כלי 3: עשר בקרות לפני בנייה, ורשימת "מה אסור להעלות בלי אישור".
9. הדגמה מלאה על מקרה ה-HR, שלב אחרי שלב.
10. התרגול בכיתה, שלוש טעויות נפוצות, שיעורי הבית, השער לפני הבנייה, וגשר לשיעור 2.

## מה חייב להישמר
- שלושת הכלים כפי שהם: ארבע הרמות עם טבלת הסיכום, 11 בעלי העניין, עשר הבקרות, ורשימת עשרת האסורים.
- המשפט המרכזי והמשפט המשני.
- מקרה ה-HR מהקורס (חברת שירותים, כ-400 עובדים, עוזר HR עם שליפה מהמסמכים והעברה לאדם). טבלת הסיווג מההדגמה, והמלכודת: "שאלה כללית של עובד" נראית תמימה אבל יש בה פרטים מזהים.
- שלוש הטעויות: "הכול פנימי", "בעל התהליך הוא בעל המידע", "שכחתי את התשובה של המודל".
- מה שהלומד ממלא: התרגול בכיתה (על המקרה שלו), ומסמך חלק א' בבית עם הרשימה לפני הגשה. **בלי שום מידע אמיתי מזהה.**
- דפי התרגול הקיימים (בכיתה ובבית, עם מאמן AI), והמשחק "הארכיון" (מיון שמונה מסמכים לארבע הרמות). השיעור לא חוזר על המיון של המשחק.

## המקום שלו בקורס
- **לפני**: מודול 2 נגמר בשיעור 6 בכיתה (מפת דרכים ומצגת להנהלה). שם כבר נאמר: "אבטחת מידע? רק להציף את השאלה. הפתרון במודול 3". השיעורים העצמיים של מודול 2 עבדו על מקרה אחר (NorthRiver). כאן חוזרים למקרה ה-HR של מודול 1.
- **אחרי**: שיעור 2 במודול (גם הוא עצמי) ממשיך ישר מכאן: אותו מקרה, "הסיווג שעשיתם בשיעור הקודם", חלק ב' של אותו מסמך. אחריו, מודול 4 (בנייה) מזכיר את זה כחוק שמיישמים תוך כדי בנייה.
- **שימי לב**: מודול 3 הוא הנושא הראשון בקורס שנפתח בלמידה עצמית, בלי שיעור בכיתה לפניו. בטבלת המיפוי הוא מסומן "לא מומלץ" לפורמט הזה. זה לא משנה את העבודה, אבל השיעור צריך פתיחה רכה במיוחד.

## מקורות שקראתי
- [מצגת השיעור](https://docs.google.com/presentation/d/1fEydAL_AX_QzCGp_geMq_N9pu3QbiocQMogr0_3V4hY/edit), כל 44 השקפים עם הערות הדובר.
- [מערך השיעור בעברית](https://drive.google.com/file/d/1PGw33srPNkjMxuZ0DzoNVQ-4K5VUsaSK/view), כל 23 העמודים (טבלת זמנים, דוגמה ממולאת, מדריך בעלי עניין).
- [מצגת המקור](https://drive.google.com/file/d/1bYL9Y3DWDnBfcGF0JBFDOOuqZfAvXjqa/view): השוויתי את השקפים שהמצגת שלנו שינתה.
- [תיקיית מודול 3](https://drive.google.com/drive/folders/1b7ihIoH3bylsonIDNfg8BSCuLz--1UkM): אין בה מדריך למדריך, מבחן ידע או דף עבודה. מערך השיעור משמש במקום מדריך.
- [מצגת שיעור 2 במודול](https://docs.google.com/presentation/d/1xzRdImsms3Z4FieMY_b026tDgz2KYl3eZWjBP3Hm6Is/edit), ומצגות שיעור 6 במודול 2 ושיעור 1 במודול 4.
- דפי התרגול בכיתה ובבית של השיעור, המשחק, דפי התרגול של השיעורים הסמוכים, טבלת המיפוי.
- השיעורים העצמיים שכבר בנינו (מודול 1 שיעור 4, מודול 2 שיעורים 3 ו-5), בשביל המקרה והמשפחה. צילמתי עשרה מסכים מהשיעור של מודול 2 שיעור 3 כמסכי ייחוס.

## ההצעה שלי (כבר החלטתי, אלא אם תגידי אחרת)
- **השיעור מלמד את כל החומר**, כי אין שיעור בכיתה. המשימות של התרגול בכיתה עוברות לאורך השיעור, על המקרה של הלומד, ויוצאות בקובץ אחד בסוף (כמו בשיעור 3 במודול 2).
- **הבדיקה בזוגות** הופכת לבדיקה עצמית מול שלוש הטעויות הנפוצות.
- **שיעורי הבית** נשארים דף התרגול הקיים (חלק א', עם המאמן), והקובץ מהשיעור הוא נקודת ההתחלה שלו.
- **בכל מקום שבו הקבצים סותרים**, הולכים לפי המצגת (למשל העיקרון השישי, עשר הבקרות ורשימת האסורים). הכול כתוב ב-FACTS.md ויופיע בלוח.

## שאלות אלייך
1. **האם למקרה ה-HR יש דמות עם שם?** במצגת יש רק "מנהלת ה-HR", בלי שם. בהגדרות הקורס כתוב "דנה נשארת", אבל בשיעור 4 של מודול 1 הורדנו את דנה כי היא לא הופיעה בחומרים. ההצעה שלי: "מנהלת ה-HR" בלי שם, כמו במצגת. אם תעדיפי את דנה, אחזיר אותה לכל השיעורים של המקרה.

## שאלות לראש התחום (אפשר להעביר כמו שהן)
לא מחכים לתשובות: על כל אחת החלטתי מתוך המצגת, וההחלטות כתובות ב-FACTS.md. אף שאלה בציון לא תלויה בפרט שנוי במחלוקת. תשובה שתגיע אחר כך תחליף את ההחלטה.

1. **The four sensitivity levels are taught twice, with different content.** EAI-M02-L03 slide 14 (and the M2 Knowledge Check, Q4 and Q6) defines Restricted as "personal and health data, payment data, trade secrets" and gives a "where AI may run" column (no constraints / a vendor with a DPA / a private cloud / on-prem or a compliant cloud with legal review). EAI-M03-L01 slides 12 to 16 define Restricted as security-architecture diagrams, logs with sensitive content, credentials and board material, and use the columns "Public AI tool?" and "Approval needed". The M3 lesson plan's worked example classifies an employee question with medical content as Confidential, where M2 would call health data Restricted. Which definition should a learner use where they differ, in particular for health and medical data? It matters because learners take both lessons and M2's knowledge check scores the M2 version.
2. **Principle 6 of Zero Trust.** EAI-M03-L01 slide 10 says "Assume breach"; the source deck and the Hebrew lesson plan say "Data-driven policy". We follow the Wawiwa deck. Is that the intended change?
3. **The ten minimum controls.** Slide 29 and the class and home practices list: user roles identified, model output handling defined, escalation path to InfoSec/DPO exists, no real identifying data used in testing. The source deck and the lesson plan list instead: logging sensitivity considered, retention/deletion checked, access restrictions defined, open legal/security questions documented. We follow slide 29. Is that the intended list?
4. **Three cells of the HR classification.** The deck's demo table (slide 33) leaves out the model output, the chat log and the employee identifiers used for human escalation; the lesson plan classifies them as "depends on content", Confidential and "Restricted/Confidential". It also answers "may a general employee question go into a public tool?" as "depends, check" in one place and "No, without identity protection" in another (the deck says "No, may contain identifiers"). What are the intended levels for the model output and the escalation identifiers? The self-study lesson keeps these cells out of every scored question until then.
