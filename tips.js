window.N2T_TIPS = [
{ title: "איך בנוי מבחן של וקנין", html: `<p>בכל שמונת המועדים של 2024 ו־2025 המבנה כמעט זהה, כך שאפשר לדעת מראש מה יבוא בכל שאלה:</p>
<ul><li><b>1</b> (10 נק׳): שער לוגי באמצעות רכיב אחד שמותר להשתמש בו (Mux, HalfAdder, FullAdder).</li>
<li><b>2</b> (8): אלגברה בוליאנית או ייצוג מספרים, שאלה אמריקאית עם כמה תשובות נכונות.</li>
<li><b>3</b> (12): רכיב HDL שלם (FullAdder, Mux16, DMux8Way, RAM8, Bit).</li>
<li><b>4</b> (12): תוכנית אסמבלי, בדרך כלל על ביטים.</li>
<li><b>5</b> (8): תרגום VM לאסמבלי: סדר פעולות call או return, או ספירת פקודות.</li>
<li><b>6</b> (12): פונקציה ב־Jack על מערך או על המסך.</li>
<li><b>7</b> (8): קידוד פקודת אסמבלי לבינארי, לרוב פקודה מורחבת או לא נתמכת.</li>
<li><b>8</b> (12): קוד VM, או תרגום של קוד Jack ל־VM.</li>
<li><b>9</b> (10): מעקב אחרי Test Script של PC, CPU או ALU.</li>
<li><b>10</b> (8): שאלה אמריקאית על החומר של הסוף (VM, מערכת הפעלה, אסמבלר).</li></ul>
<p>בעמוד "שאלות חוזרות" אפשר לתרגל כל מספר שאלה בכל המועדים ברצף.</p>`, refs: [] },
{ title: "סימון Correct במודל לא אומר שהקוד עובד", html: `<p>בהרבה מבחנים מודל סימן Correct על תשובת קוד רק כי היא עברה קומפילציה. כשהרצנו את אותן תשובות על טסטים, חלק מהן נכשלו. אל תסתמכו על זה שהקוד "נראה נכון": הריצו את הטסטים הנוספים לפני שאתם מגישים, ותבדקו מקרי קצה כמו 0, מספר שלילי ו־‎-1.</p>`, refs: [] },
{ title: "שאלה 1: שער באמצעות רכיב אחד", html: `<p>מותר לחבר קבועים <code>true</code> ו־<code>false</code> לכניסות, וזה כל הטריק:</p>
<ul><li><code>Not(x)</code> הוא <code>Mux(a=true, b=false, sel=x)</code>.</li>
<li><code>And(x,y)</code> הוא <code>Mux(a=false, b=y, sel=x)</code>, ו־<code>Or(x,y)</code> הוא <code>Mux(a=y, b=true, sel=x)</code>.</li>
<li>ב־HalfAdder: <code>carry</code> הוא And ו־<code>sum</code> הוא Xor. Xor עם <code>true</code> נותן Not.</li>
<li>ב־FullAdder עם <code>c=true</code> מקבלים <code>sum = Xnor(a,b)</code> ו־<code>carry = Or(a,b)</code>.</li></ul>
<p>כדאי לכתוב קודם טבלת אמת קטנה ולחפש איזו יציאה של הרכיב כבר נותנת אותה.</p>`,
  refs: [["vaknin-2024A-A",1],["vaknin-2024A-B",1],["vaknin-2024B-A",1],["vaknin-2024B-B",1],["vaknin-2025A-A",1],["vaknin-2025A-B",1]] },
{ title: "ייצוג במשלים ל־2", html: `<ul><li><code>-x</code> הוא <code>!x + 1</code>. הטווח ב־16 ביט הוא ‎-32768 עד 32767.</li>
<li>‎-1 הוא 16 אחדות, ולכן <code>true</code> ב־Hack ו־Jack הוא ‎-1.</li>
<li>בשאלות על ביט מסוים של תוצאה, תנסו כמה ערכים קטנים ושליליים לפני שאתם מסמנים. שאלה 2 היא בדרך כלל עם כמה תשובות נכונות.</li></ul>`,
  refs: [["vaknin-2024A-B",2],["vaknin-2024B-A",2],["vaknin-2025A-B",2]] },
{ title: "Jack מחשב משמאל לימין, בלי סדר קדימויות", html: `<p>ב־Jack אין קדימות לאופרטורים: <code>i &lt; n - 1</code> מחושב כמו <code>(i &lt; n) - 1</code>. תמיד לשים סוגריים: <code>i &lt; (n - 1)</code>.</p>`,
  refs: [["vaknin-2024A-A",6],["vaknin-2024A-B",6],["vaknin-2024B-A",6],["vaknin-2024B-B",6]] },
{ title: "ב־Jack רק ‎-1 נחשב true", html: `<p>הקומפיילר מתרגם <code>if (cond)</code> ל־<code>not</code> ואחריו <code>if-goto</code>. לכן ערך כמו 1 נחשב false, כי <code>not 1</code> הוא ‎-2 ולא 0. לדוגמה, <code>if (x &amp; 1)</code> לא עובד כמו שמצפים. כותבים <code>if ((x &amp; 1) = 1)</code>.</p>`,
  refs: [["vaknin-2025B-A",6],["vaknin-2025A-B",6]] },
{ title: "סדר הפעולות ב־return", html: `<ol><li><code>FRAME = LCL</code></li><li><code>RET = *(FRAME-5)</code></li><li><code>*ARG = pop()</code></li><li><code>SP = ARG + 1</code></li><li><code>THAT</code>, <code>THIS</code>, <code>ARG</code>, <code>LCL</code> משוחזרים מ־FRAME-1 עד FRAME-4</li><li><code>goto RET</code></li></ol>
<p>שומרים את כתובת החזרה לפני <code>*ARG = pop()</code>, כי בפונקציה בלי ארגומנטים ARG מצביע בדיוק על התא של כתובת החזרה, וההשמה דורסת אותה.</p>`,
  refs: [["vaknin-2024A-A",5],["vaknin-2025B-B",5]] },
{ title: "סדר הפעולות ב־call", html: `<p><code>push return-address</code>, ואז <code>LCL</code>, <code>ARG</code>, <code>THIS</code>, <code>THAT</code>. אחר כך <code>ARG = SP - n - 5</code>, <code>LCL = SP</code>, <code>goto f</code>, והתווית של כתובת החזרה.</p>`,
  refs: [["vaknin-2024A-B",5]] },
{ title: "תרגום Jack ל־VM (שאלה 8)", html: `<ul><li>מתודה מתחילה ב־<code>push argument 0</code> ו־<code>pop pointer 0</code>. שדות הם <code>this i</code>, ו־static הוא <code>static i</code>.</li>
<li>בנאי מתחיל ב־<code>push constant nFields</code>, <code>call Memory.alloc 1</code>, <code>pop pointer 0</code>, ומחזיר <code>push pointer 0</code>.</li>
<li>קריאת <code>a[i]</code>: <code>push a</code>, <code>push i</code>, <code>add</code>, <code>pop pointer 1</code>, <code>push that 0</code>.</li>
<li>השמה <code>a[i] = b[j]</code>: קודם מחשבים את הכתובת של <code>a[i]</code>, אחר כך את הערך, שומרים אותו ב־<code>temp 0</code>, ורק אז <code>pop pointer 1</code>. אחרת חישוב הערך דורס את <code>that</code>.</li></ul>`,
  refs: [["vaknin-2024A-A",8],["vaknin-2024A-B",8],["vaknin-2024B-A",8],["vaknin-2024B-B",8],["vaknin-2025B-B",8]] },
{ title: "קידוד פקודות לבינארי (שאלה 7)", html: `<p>בטבלת ה־comp יש רק צורות מסוימות. למשל <code>D+M</code> ו־<code>D&amp;M</code> קיימים, אבל <code>M+D</code> ו־<code>M&amp;D</code> לא. בפקודות ההזזה של האוניברסיטה (<code>D&lt;&lt;</code>, <code>A&gt;&gt;</code> וכו׳) שני הביטים העליונים הם <code>101</code> ולא <code>111</code>. כשהשאלה שואלת על פקודה לא נתמכת, מפרקים אותה לכמה פקודות נתמכות.</p>`,
  refs: [["vaknin-2024A-A",7],["vaknin-2024A-B",7],["vaknin-2024B-A",7],["vaknin-2024B-B",7],["vaknin-2025A-B",7]] },
{ title: "מעקב אחרי Test Script (שאלה 9)", html: `<ul><li>רגיסטר מתעדכן רק בסוף המחזור, ב־<code>tock</code>. פלט אחרי <code>tick</code> (מסומן ב־<code>+</code>) עדיין מראה את הערך הישן.</li>
<li>ב־PC העדיפות היא reset, אחר כך load, אחר כך inc.</li>
<li>ב־CPU, <code>outM</code> ו־<code>writeM</code> הם צירופיים ומשתנים כבר באותו מחזור. A, D ו־PC מתעדכנים רק ב־tock.</li></ul>`,
  refs: [["vaknin-2024A-A",9],["vaknin-2024B-B",9],["vaknin-2024A-B",9],["vaknin-2025A-A",9]] },
{ title: "אסמבלי על ביטים (שאלה 4)", html: `<ul><li>בודקים את הביט הנמוך עם <code>@1</code> ו־<code>D=D&amp;A</code>.</li>
<li>הזזה שמאלה היא כפל ב־2: <code>D=D+M</code> כש־M שווה D, או בפקודת ההזזה של האוניברסיטה <code>D=D&lt;&lt;</code>. הזזה ימינה אפשרית רק עם <code>D=D&gt;&gt;</code>, והיא אריתמטית: היא משכפלת את ביט הסימן, כך ש־‎-8 הופך ל־‎-4.</li>
<li>לולאה על 16 ביטים צריכה מונה. מספר שלילי לא יגיע ל־0 בהזזה ימינה אריתמטית.</li></ul>`,
  refs: [["vaknin-2024A-A",4],["vaknin-2024B-A",4],["vaknin-2024B-B",4],["vaknin-2025B-B",4]] },
];
