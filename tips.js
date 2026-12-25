window.N2T_TIPS = [
 {
  "title": "איך בנוי מבחן של וקנין",
  "html": "<p>בכל 14 המועדים שבארכיון של המודל, מ־2024 ועד 2026, יש 10 שאלות באותו סדר. בששת המועדים האחרונים (2025C ו־2026) הניקוד זהה בכולם: 10, 8, 12, 12, 8, 12, 8, 12, 10, 8. הנושא של כל שאלה כמעט קבוע, אבל במועדים האלה כמה מהן התרחבו:</p>\n<ul><li><b>1</b> (10 נק׳): שער לוגי שבונים מסוג רכיב אחד בלבד (Mux, ‏DMux, ‏HalfAdder, ‏FullAdder או Nor), או שאלה אמריקאית: איזה שרטוט או איזו פונקציה מתאימים למעגל.</li>\n<li><b>2</b> (8): ייצוג מספרים, משלים ל־2 או אלגברה בוליאנית, עם כמה תשובות נכונות. ב־2025 סמסטר ב׳ זה היה מעקב אחרי קוד Jack.</li>\n<li><b>3</b> (12): רכיב HDL שלם. לפעמים רכיב מהקורס (DMux, ‏RAM8, ‏Bit, ‏PC), ולפעמים רכיב חדש עם טבלת אמת (RangeCheck, ‏BitSorter, ‏OddOneOut, ‏DelayedBit).</li>\n<li><b>4</b> (12): תוכנית אסמבלי, בדרך כלל על הביטים של מספר. ב־2026 הופיעו גם תרגום של פקודת VM לאסמבלי (eq, ‏gt), כפל והחלפת ערכים.</li>\n<li><b>5</b> (8): בדרך כלל VM מול אסמבלי: call ו־return, ה־Bootstrap, או כמה פקודות צריך. לפעמים שאלה על החומרה (מה משפיע על ה־PC, מה נמצא ב־RAM16K).</li>\n<li><b>6</b> (12): פונקציה ב־Jack. ב־2025C וב־2026 זו כמעט תמיד פונקציה של מערכת ההפעלה: Screen.drawCircle, ‏Memory.alloc, ‏Math.multiply, ‏Keyboard.readLine או Sys.init. לפני כן בעיקר מערך או מסך.</li>\n<li><b>7</b> (8): קידוד פקודות (למשל כמה ביטים צריך לשנות כדי לקבל פקודה אחרת), או שאלה אמריקאית על השבבים: ALU, ‏ShiftRight, ‏ExtendAlu.</li>\n<li><b>8</b> (12, ובמועדים קודמים לפעמים 10): פונקציה בשפת VM (למשל הפיכת ביט, בדיקת ביט, ניקוי המסך), או תרגום של קוד Jack ל־VM.</li>\n<li><b>9</b> (10): תשובה מספרית שמשתנה ממועד למועד: מעקב אחרי Test Script של PC או CPU, מעקב אחרי ערכי הזיכרון אחרי קוד VM, ולפעמים שורת Jack אחת או תשובה בטקסט.</li>\n<li><b>10</b> (8): שאלה אמריקאית על החלק השני של הקורס (VM, מערכת הפעלה, אסמבלר, זיכרון).</li></ul>\n<p>במבחן עצמו יש גם מחשבון ותיבת הערות חופשית, שלא נבדקים. בשאלות קוד יש רק Precheck, שבודק שהקוד מתקמפל ולא מריץ טסטים. בעמוד \"תרגול לפי נושא\" אפשר לתרגל כל מספר שאלה בכל המועדים ברצף.</p>",
  "refs": []
 },
 {
  "title": "פתרון סטודנט הוא לא פתרון בדוק",
  "html": "<p>באתר מופיעים שלושה סוגי פתרונות: של המרצה, של סטודנט, ושל Claude. \"תשובת סטודנט\" היא מה שסטודנט הגיש במבחן, וליד היא הציון שמודל נתן לה: נכון, חלקי או שגוי.</p>\n<p>גם כשמודל סימן \"נכון\", זה לא אומר שהקוד עובד. הרצנו את 42 תשובות הקוד שסומנו כנכונות, ו־7 מהן נכשלו בטסטים. למשל ב־2024 סמסטר ב׳ מועד א׳ שאלה 6, הסטודנט כתב <code>while (i&lt;n-1)</code>. בגלל שב־Jack אין סדר קדימויות, זה מחושב כמו <code>(i&lt;n)-1</code>, והלולאה לא רצה אפילו פעם אחת.</p>\n<p>לכן אל תסמכו על תשובת סטודנט רק כי היא מסומנת כנכונה. כשאתם פותרים, הריצו גם את הטסטים הנוספים, ובדקו מקרים כמו 0, מספר שלילי ו־‎-1.</p>",
  "refs": [
   [
    "vaknin-2024B-A",
    6
   ]
  ]
 },
 {
  "title": "ייצוג במשלים ל־2",
  "html": "<ul><li><code>-x</code> הוא <code>!x + 1</code>. הטווח ב־16 ביט הוא ‎-32768 עד 32767.</li>\n<li>‎-1 הוא 16 אחדות, ולכן <code>true</code> ב־Hack ו־Jack הוא ‎-1.</li>\n<li>בשאלות על ביט מסוים של תוצאה, תנסו כמה ערכים קטנים ושליליים לפני שאתם מסמנים. שאלה 2 היא בדרך כלל עם כמה תשובות נכונות.</li></ul>",
  "refs": [
   [
    "vaknin-2024A-B",
    2
   ],
   [
    "vaknin-2024B-A",
    2
   ],
   [
    "vaknin-2025A-B",
    2
   ]
  ]
 },
 {
  "title": "סדר הפעולות ב־return",
  "html": "<ol><li><code>FRAME = LCL</code></li><li><code>RET = *(FRAME-5)</code></li><li><code>*ARG = pop()</code></li><li><code>SP = ARG + 1</code></li><li><code>THAT</code>, <code>THIS</code>, <code>ARG</code>, <code>LCL</code> משוחזרים מ־FRAME-1 עד FRAME-4</li><li><code>goto RET</code></li></ol>\n<p>שומרים את כתובת החזרה לפני <code>*ARG = pop()</code>, כי בפונקציה בלי ארגומנטים ARG מצביע בדיוק על התא של כתובת החזרה, וההשמה דורסת אותה.</p>",
  "refs": [
   [
    "vaknin-2024A-A",
    5
   ],
   [
    "vaknin-2025B-B",
    5
   ]
  ]
 },
 {
  "title": "סדר הפעולות ב־call",
  "html": "<p><code>push return-address</code>, ואז <code>LCL</code>, <code>ARG</code>, <code>THIS</code>, <code>THAT</code>. אחר כך <code>ARG = SP - n - 5</code>, <code>LCL = SP</code>, <code>goto f</code>, והתווית של כתובת החזרה.</p>",
  "refs": [
   [
    "vaknin-2024A-B",
    5
   ]
  ]
 },
 {
  "title": "תרגום Jack ל־VM (שאלה 8)",
  "html": "<ul><li>מתודה מתחילה ב־<code>push argument 0</code> ו־<code>pop pointer 0</code>. שדות הם <code>this i</code>, ו־static הוא <code>static i</code>.</li>\n<li>בנאי מתחיל ב־<code>push constant nFields</code>, <code>call Memory.alloc 1</code>, <code>pop pointer 0</code>, ומחזיר <code>push pointer 0</code>.</li>\n<li>קריאת <code>a[i]</code>: <code>push a</code>, <code>push i</code>, <code>add</code>, <code>pop pointer 1</code>, <code>push that 0</code>.</li>\n<li>השמה <code>a[i] = b[j]</code>: קודם מחשבים את הכתובת של <code>a[i]</code>, אחר כך את הערך, שומרים אותו ב־<code>temp 0</code>, ורק אז <code>pop pointer 1</code>. אחרת חישוב הערך דורס את <code>that</code>.</li></ul>",
  "refs": [
   [
    "vaknin-2024A-A",
    8
   ],
   [
    "vaknin-2024A-B",
    8
   ],
   [
    "vaknin-2024B-A",
    8
   ],
   [
    "vaknin-2024B-B",
    8
   ],
   [
    "vaknin-2025B-B",
    8
   ]
  ]
 },
 {
  "title": "קידוד פקודות לבינארי (שאלה 7)",
  "html": "<p>בטבלת ה־comp יש רק צורות מסוימות. למשל <code>D+M</code> ו־<code>D&amp;M</code> קיימים, אבל <code>M+D</code> ו־<code>M&amp;D</code> לא. בפקודות ההזזה של האוניברסיטה (<code>D&lt;&lt;</code>, <code>A&gt;&gt;</code> וכו׳) שני הביטים העליונים הם <code>101</code> ולא <code>111</code>. על פקודה \"לא נתמכת\" יש טריק בעמוד הטריקים.</p>",
  "refs": [
   [
    "vaknin-2024A-A",
    7
   ],
   [
    "vaknin-2024A-B",
    7
   ],
   [
    "vaknin-2024B-A",
    7
   ],
   [
    "vaknin-2024B-B",
    7
   ]
  ]
 },
 {
  "title": "מעקב אחרי Test Script (שאלה 9)",
  "html": "<ul><li>רגיסטר מתעדכן רק בסוף המחזור, ב־<code>tock</code>. פלט אחרי <code>tick</code> (מסומן ב־<code>+</code>) עדיין מראה את הערך הישן.</li>\n<li>ב־PC העדיפות היא reset, אחר כך load, אחר כך inc.</li>\n<li>ב־CPU, <code>outM</code> ו־<code>writeM</code> הם צירופיים ומשתנים כבר באותו מחזור. A, D ו־PC מתעדכנים רק ב־tock.</li></ul>",
  "refs": [
   [
    "vaknin-2024A-A",
    9
   ],
   [
    "vaknin-2024B-B",
    9
   ],
   [
    "vaknin-2024A-B",
    9
   ],
   [
    "vaknin-2025A-A",
    9
   ]
  ]
 },
 {
  "title": "אסמבלי על ביטים (שאלה 4)",
  "html": "<ul><li>בודקים את הביט הנמוך עם <code>@1</code> ו־<code>D=D&amp;A</code>.</li>\n<li>הזזה שמאלה היא כפל ב־2: <code>D=D+M</code> כש־M שווה D, או בפקודת ההזזה של האוניברסיטה <code>D=D&lt;&lt;</code>. להזזה ימינה משתמשים בפקודת ההזזה של האוניברסיטה, למשל <code>D=D&gt;&gt;</code>. היא אריתמטית: היא משכפלת את ביט הסימן, כך ש־‎-8 הופך ל־‎-4.</li>\n<li>לולאה על 16 ביטים צריכה מונה. מספר שלילי לא יגיע ל־0 בהזזה ימינה אריתמטית.</li></ul>",
  "refs": [
   [
    "vaknin-2024A-A",
    4
   ],
   [
    "vaknin-2024B-A",
    4
   ],
   [
    "vaknin-2024B-B",
    4
   ],
   [
    "vaknin-2025B-B",
    4
   ]
  ]
 }
];

window.N2T_TRICKS = [
 {
  "title": "Jack מחשב משמאל לימין, בלי סדר קדימויות",
  "html": "<p>ב־Jack אין קדימות לאופרטורים: <code>i &lt; n - 1</code> מחושב כמו <code>(i &lt; n) - 1</code>. תמיד לשים סוגריים: <code>i &lt; (n - 1)</code>.</p>",
  "refs": [
   [
    "vaknin-2024A-A",
    6
   ],
   [
    "vaknin-2024A-B",
    6
   ],
   [
    "vaknin-2024B-A",
    6
   ],
   [
    "vaknin-2024B-B",
    6
   ]
  ]
 },
 {
  "title": "אמת ושקר ב־Jack: if מול while",
  "html": "<p>true הוא ‎-1 ו־false הוא 0, אבל הקומפיילר של הקורס מתרגם את <code>if</code> ואת <code>while</code> בצורה שונה:</p>\n<ul><li><code>if (cond)</code>: כל ערך שאינו 0 נחשב אמת. לכן <code>if (x &amp; 1)</code> נכנס לבלוק כשהביט התחתון דלוק.</li>\n<li><code>while (cond)</code>: הקומפיילר עושה <code>not</code> ואז <code>if-goto</code> ליציאה. הלולאה ממשיכה רק כש־cond שווה בדיוק ‎-1. ערך כמו 1 או 2 יוצא מהלולאה.</li></ul>\n<p>כשבודקים ביט בתוך תנאי של while, כותבים <code>((x &amp; 1) = 1)</code>. הסימולטור באתר מתנהג כמו הקומפיילר של הקורס.</p>",
  "refs": [
   [
    "vaknin-2025B-A",
    2
   ],
   [
    "vaknin-2025B-A",
    6
   ],
   [
    "vaknin-2025A-B",
    6
   ]
  ]
 },
 {
  "title": "שער באמצעות רכיב אחד: לחבר קבועים",
  "html": "<p>מותר לחבר קבועים <code>true</code> ו־<code>false</code> לכניסות, וזה כל הטריק:</p>\n<ul><li><code>Not(x)</code> הוא <code>Mux(a=true, b=false, sel=x)</code>.</li>\n<li><code>And(x,y)</code> הוא <code>Mux(a=false, b=y, sel=x)</code>, ו־<code>Or(x,y)</code> הוא <code>Mux(a=y, b=true, sel=x)</code>.</li>\n<li>ב־HalfAdder: <code>carry</code> הוא And ו־<code>sum</code> הוא Xor. Xor עם <code>true</code> נותן Not.</li>\n<li>ב־FullAdder עם <code>c=true</code> מקבלים <code>sum = Xnor(a,b)</code> ו־<code>carry = Or(a,b)</code>.</li></ul>\n<p>כדאי לכתוב קודם טבלת אמת קטנה ולחפש איזו יציאה של הרכיב כבר נותנת אותה.</p>",
  "refs": [
   [
    "vaknin-2024A-A",
    1
   ],
   [
    "vaknin-2024A-B",
    1
   ],
   [
    "vaknin-2024B-A",
    1
   ],
   [
    "vaknin-2024B-B",
    1
   ],
   [
    "vaknin-2025A-A",
    1
   ],
   [
    "vaknin-2025A-B",
    1
   ]
  ]
 },
 {
  "title": "פקודה \"לא נתמכת\" שמתקצרת לפקודה רגילה",
  "html": "<p>כששואלים אם פקודה מוזרה נתמכת או מה הקידוד שלה, קודם מפשטים אותה אלגברית. כמעט תמיד היא יוצאת פקודה רגילה מהטבלה:</p>\n<ul><li><code>-x-1 = !x</code>, <code>x+!x = -1</code>, <code>(x+1)+!x = 0</code>.</li>\n<li>דה מורגן: <code>!(!x | !y) = x&amp;y</code>, ו־<code>!(!x+!y) = x+y+1</code> (הקידוד 010111).</li>\n<li>הזזה אריתמטית של ‎-1 נשארת ‎-1, והזזה של 0 נשארת 0.</li></ul>",
  "refs": [
   [
    "vaknin-2024A-B",
    7
   ],
   [
    "vaknin-2024B-A",
    7
   ],
   [
    "vaknin-2024B-B",
    7
   ],
   [
    "vaknin-2025B-A",
    7
   ],
   [
    "yaish-2020-B",
    9
   ],
   [
    "yaish-2020-A",
    6
   ],
   [
    "yaish-2018-other",
    3
   ]
  ]
 },
 {
  "title": "ספירת פקודות מינימלית בתרגום VM",
  "html": "<p>שאלות \"כמה פקודות לכל הפחות\" חוזרות. המספרים שכדאי לזכור:</p>\n<ul><li><code>pop static</code> או <code>pop temp</code>: 5, כי הכתובת קבועה ואין צורך לחשב אותה.</li>\n<li><code>not</code> ו־<code>neg</code>: 3 (<code>@SP</code>, <code>A=M-1</code>, <code>M=!M</code>), בלי לשנות את SP.</li>\n<li><code>add</code>, <code>sub</code>, <code>and</code>, <code>or</code>: 5.</li>\n<li><code>label</code> ו־<code>function f 0</code> מתורגמים לשורה אחת: תווית בסוגריים, כמו <code>(LOOP)</code>. כל פקודה אחרת צריכה יותר משורה אחת.</li></ul>",
  "refs": [
   [
    "heinemann-2013-A",
    5
   ],
   [
    "heinemann-2013-B",
    4
   ],
   [
    "vaknin-2025A-A",
    5
   ],
   [
    "vaknin-2024B-B",
    5
   ],
   [
    "yaish-2022Summer-B",
    7
   ],
   [
    "vaknin-2025B-A",
    5
   ]
  ]
 },
 {
  "title": "מי מקצה איזה זיכרון",
  "html": "<ul><li>ארגומנטים: הפונקציה הקוראת, שדוחפת אותם למחסנית לפני <code>call</code>.</li>\n<li>משתנים מקומיים: התרגום של <code>function f k</code>, שדוחף k אפסים למחסנית.</li>\n<li>שדות: <code>Memory.alloc</code> בתוך ה־constructor, כשהאובייקט נוצר.</li>\n<li>משתנים סטטיים: ה־VM translator הופך <code>static i</code> לסמל <code>File.i</code>, וה־Assembler נותן לסמלים כתובות מ־16 והלאה, לפי הסדר שבו הוא פוגש אותם.</li></ul>\n<p>שתי מלכודות שחוזרות. ראשית, constructor לא מקצה זיכרון למשתנה סטטי. שנית, אי אפשר לדעת שסטטי יקבל בדיוק את כתובת 16: אם הקוד לא משתמש בו הוא לא מקבל כתובת בכלל, ומחלקות אחרות ומערכת ההפעלה יכולות לקבל כתובות לפניו. ומי מגביל כמה סטטיים יש? המחסנית מתחילה ב־256, וה־VM translator קובע את זה, ולכן מגדילים את המקום לסטטיים דרכו.</p>",
  "refs": [
   [
    "heinemann-2013-A",
    7
   ],
   [
    "heinemann-2013-B",
    5
   ],
   [
    "vaknin-2025B-A",
    10
   ],
   [
    "heinemann-2015-B",
    3
   ],
   [
    "vaknin-2024A-B",
    10
   ],
   [
    "yaish-2022Summer-A",
    1
   ]
  ]
 },
 {
  "title": "פונקציית void מחזירה ערך",
  "html": "<p>גם פונקציה מסוג void מסתיימת ב־<code>push constant 0</code> ו־<code>return</code>, ומי שקורא לה עם <code>do</code> זורק את הערך עם <code>pop temp 0</code>. בשאלות על מצב המחסנית או על מספר פקודות צריך לספור את זה.</p>",
  "refs": [
   [
    "vaknin-2024A-A",
    10
   ],
   [
    "doron-2017-B",
    9
   ]
  ]
 },
 {
  "title": "מה באמת חייבים לשחזר ב־return",
  "html": "<p>שואלים לפעמים אם אפשר לוותר על שחזור אחד המצביעים. THAT לא חייב להשתחזר, כי הקומפיילר תמיד קובע <code>pointer 1</code> לפני כל שימוש ב־that. את THIS כן חייבים לשחזר, כי מתודה של הקורא ממשיכה להשתמש בו. ושינוי סדר כמו שמירת כתובת החזרה אחרי <code>*ARG = pop()</code> נשבר בפונקציה בלי ארגומנטים, כי אז ARG מצביע בדיוק על כתובת החזרה.</p>",
  "refs": [
   [
    "heinemann-2013-A",
    10
   ],
   [
    "heinemann-2015-B",
    10
   ],
   [
    "yaish-2020-B",
    12
   ],
   [
    "vaknin-2025B-B",
    5
   ]
  ]
 },
 {
  "title": "אורך תוכנית וגודל הרגיסטרים",
  "html": "<p>מספר הפקודות בתוכנית מוגבל בגודל ה־ROM. כל קפיצה עוברת דרך A, ולכן A צריך להיות רחב מספיק כדי להחזיק כל כתובת ב־ROM וגם כל כתובת ב־RAM. גם PC צריך להיות רחב מספיק לכל כתובת ב־ROM.</p>",
  "refs": [
   [
    "vaknin-2024B-A",
    10
   ],
   [
    "doron-2017-A",
    4
   ],
   [
    "yaish-2020-B",
    2
   ]
  ]
 },
 {
  "title": "קפיצה וגישה ל־M באותה פקודה",
  "html": "<p>A משמש באותו מחזור גם ככתובת ל־RAM (בשביל M) וגם ככתובת הקפיצה ב־ROM. לכן פקודה כמו <code>M=M+1;JMP</code> קופצת לכתובת שהיא אותו מספר שב־A, ובדרך כלל זה לא מה שרוצים. כשכותבים קוד, מפרידים: קודם הגישה ל־M, ואז <code>@LABEL</code> וקפיצה.</p>",
  "refs": [
   [
    "vaknin-2025A-A",
    7
   ],
   [
    "doron-2017-A",
    2
   ]
  ]
 },
 {
  "title": "מה Memory.peek יכול לקרוא",
  "html": "<p><code>Memory.peek</code> קורא כל כתובת ב־RAM: מחסנית, heap, מסך, מקלדת והסגמנטים. הוא לא יכול לקרוא את ה־ROM, ולא את הרגיסטרים A, D ו־PC, כי הם לא חלק מה־RAM.</p>",
  "refs": [
   [
    "vaknin-2025A-B",
    10
   ],
   [
    "yaish-2020-B",
    1
   ]
  ]
 },
 {
  "title": "אילו שבבים מחוברים לשעון",
  "html": "<p>שבב מחובר לשעון אם יש בתוכו רכיב עם זיכרון: DFF, ‏Bit, ‏Register, ‏PC, ‏RAM8 עד RAM16K, וגם CPU כי יש בו רגיסטרים. ALU, ‏ShiftLeft, ‏ShiftRight ו־ExtendAlu הם צירופיים ולא מחוברים לשעון, גם אם הם גדולים.</p>\n<p>אותו רעיון עונה על \"אילו שבבים בנינו מ־Nand בלבד\": רק הצירופיים, כמו Mux, ‏Add16 ו־ALU. כל שבב עם זיכרון צריך גם DFF, ולכן הוא לא בנוי מ־Nand בלבד.</p>",
  "refs": [
   [
    "heinemann-2013-B",
    2
   ],
   [
    "yaish-2022Summer-B",
    1
   ],
   [
    "heinemann-2013-A",
    2
   ],
   [
    "vaknin-2025A-B",
    5
   ]
  ]
 },
 {
  "title": "מספרים של המסך והמקלדת",
  "html": "<ul><li>המסך: 256 שורות על 512 עמודות, 32 מילים בשורה, 8192 מילים מכתובת 16384. המקלדת היא מילה אחת בכתובת 24576.</li>\n<li>פיקסל בעמודה x נמצא במילה <code>x/16</code> בביט <code>x%16</code>. ביט 0 הוא הפיקסל השמאלי ביותר.</li>\n<li>הפיקסל הימני במילה הוא ביט 15, כלומר המספר ‎-32768. אי אפשר לטעון אותו ישירות עם <code>@</code>, אז טוענים <code>@32767</code> ואז <code>D=!A</code> או <code>D=A+1</code>.</li>\n<li>מסך הטקסט של Output הוא 23 שורות על 64 תווים.</li></ul>",
  "refs": [
   [
    "yaish-2022Summer-A",
    2
   ],
   [
    "yaish-2022Summer-A",
    6
   ],
   [
    "heinemann-2015-B",
    5
   ],
   [
    "doron-2017-B",
    5
   ],
   [
    "yaish-2023A-A",
    1
   ],
   [
    "yaish-2023A-A",
    6
   ],
   [
    "yaish-2022Summer-B",
    2
   ]
  ]
 },
 {
  "title": "הזזה ימינה היא לא חילוק ב־2",
  "html": "<p>הזזה ימינה אריתמטית מעגלת כלפי מטה, וחילוק ב־Jack מעגל כלפי 0. ההבדל מופיע רק במספרים שליליים אי־זוגיים: <code>#(-3)</code> הוא ‎-2, ו־<code>-3/2</code> הוא ‎-1. לעומת זאת הזזה שמאלה תמיד שווה לכפל ב־2, גם כשיש גלישה.</p>",
  "refs": [
   [
    "yaish-2023A-A",
    8
   ],
   [
    "yaish-2023A-B",
    8
   ]
  ]
 },
 {
  "title": "קריאה למתודה לפי הטיפוס המוצהר",
  "html": "<p>ב־Jack הקומפיילר בוחר איזו מתודה לקרוא לפי הטיפוס שהמשתנה הוצהר איתו, לא לפי האובייקט שבאמת נמצא בו. והקומפיילר כמעט לא בודק כלום:</p>\n<ul><li>אם קוראים לפונקציה כאילו היא מתודה, האובייקט נדחף כארגומנט ראשון וכל הארגומנטים זזים מקום אחד.</li>\n<li>אם function משתמשת בשדה, אין <code>this</code> שהוגדר בה, ולכן אי אפשר לדעת מה יודפס.</li></ul>\n<p>בשאלות \"מה יודפס\" עוקבים אחרי קוד ה־VM שיוצא, לא אחרי מה שהתכוון מי שכתב.</p>",
  "refs": [
   [
    "yaish-2022Summer-B",
    10
   ],
   [
    "heinemann-2013-A",
    3
   ],
   [
    "heinemann-2013-B",
    7
   ]
  ]
 },
 {
  "title": "pointer 0 ו־pointer 1",
  "html": "<p><code>pointer 0</code> הוא כתובת 3 (THIS) ו־<code>pointer 1</code> הוא כתובת 4 (THAT). <code>pop pointer 0</code> כותב לתוך THIS עצמו, לא לאובייקט שהוא מצביע עליו.</p>",
  "refs": [
   [
    "yaish-2023A-B",
    1
   ]
  ]
 }
];
