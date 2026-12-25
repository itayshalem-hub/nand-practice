/* Nand2Tetris practice site. Static, no server: answers and progress live in localStorage. */
(() => {
"use strict";
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const app = $("app");
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- storage ---------- */
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} },
  json(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  keys(prefix) { const out = []; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(prefix)) out.push(k); } } catch (e) {} return out; },
};
// ns: "p" practice, "x" current full-exam attempt
const K = (ns, id, n, what) => `n2t:${ns}:${id}:q${n}:${what}`;

function ask(text, yes, no) {
  return new Promise(res => {
    const ov = document.createElement("div"); ov.className = "start"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
    ov.innerHTML = `<div class="card"><h2 style="font-size:24px">${esc(text)}</h2><div class="go2"><button class="btn go" data-a="1">${esc(yes)}</button>${no === null ? "" : `<button class="ghost" data-a="0">${esc(no || "ביטול")}</button>`}</div></div>`;
    ov.addEventListener("click", e => { const b = e.target.closest("button[data-a]"); if (!b) return; ov.remove(); res(b.dataset.a === "1"); });
    document.body.append(ov); ov.querySelector("button").focus();
  });
}

/* ---------- data loading ---------- */
const CAT = window.N2T_CATALOG || [];
const exams = {};
window.N2T_ADD = e => { exams[e.id] = e; };
function loadExam(id) {
  if (exams[id]) return Promise.resolve(exams[id]);
  return new Promise((res, rej) => {
    const s = document.createElement("script");
    s.src = `data/${id}.js`;
    s.onload = () => exams[id] ? res(exams[id]) : rej(new Error("missing"));
    s.onerror = () => rej(new Error("load"));
    document.head.append(s);
  });
}
const catOf = id => CAT.find(c => c.id === id);
const moedName = m => m === "אחר" ? "מועד אחר" : `מועד ${m}׳`;
const examTitle = c => c.moed ? `${c.semLabel || c.semester}, ${moedName(c.moed)}` : (c.semLabel || c.semester);

/* ---------- question helpers ---------- */
const LANG = { hdl: "HDL", asm: "ASM", vm: "VM", jack: "Jack" };
const KIND = { code: "קוד", mc: "אמריקאית", multi: "אמריקאית", number: "מספר", text: "תשובה קצרה", blanks: "השלמה", order: "סידור" };
const badgeOf = q => q.kind === "code" ? LANG[q.lang] : KIND[q.kind] || "";
const gradable = q => !q.incomplete;
const norm = s => String(s ?? "").trim().toLowerCase().replace(/\s+/g, " ").replace(/[״"׳']/g, "");
const tight = s => norm(s).replace(/[\s,;]/g, "");
function isSelfGraded(q) {
  if (q.kind !== "text") return false;
  if (q.pattern || q.pool || (q.alt && q.alt.length)) return false;
  const a = String(q.answer ?? "").trim();
  return a.length > 24 || a.includes("\n");
}
function matchOne(val, ans, alt, pattern) {
  const v = norm(val);
  if (!v) return false;
  if (pattern) { try { if (new RegExp(pattern).test(String(val).trim())) return true; } catch (e) {} }
  const opts = [ans, ...(alt || [])].filter(x => x !== undefined && x !== null);
  return opts.some(a => norm(a) === v || tight(a) === tight(v) || (isFinite(+a) && isFinite(+v) && v !== "" && +a === +v));
}
function gradeText(q, val) {
  if (q.pool) {
    const items = String(val || "").split(/[\n,]+/).map(s => s.trim()).filter(Boolean);
    const pool = q.pool.map(norm);
    const good = new Set(items.map(norm).filter(x => pool.includes(x)));
    return Math.min(1, good.size / (q.need || q.pool.length));
  }
  return matchOne(val, q.answer, q.alt, q.pattern) ? 1 : 0;
}

/* ---------- syntax colouring ---------- */
const KW = {
  hdl: "CHIP IN OUT PARTS BUILTIN CLOCKED true false",
  asm: "",
  vm: "push pop add sub neg eq gt lt and or not label goto if-goto function call return shiftleft shiftright argument local static constant this that pointer temp",
  jack: "class constructor function method field static var int char boolean void true false null this let do if else while return",
};
const kwSets = Object.fromEntries(Object.entries(KW).map(([k, v]) => [k, new Set(v.split(" ").filter(Boolean))]));
function paint(src, lang) {
  const kw = kwSets[lang] || new Set();
  const re = lang === "asm"
    ? /(\/\/[^\n]*)|(\([A-Za-z_.$:][\w.$:]*\))|(@[\w.$:]+)|\b(JGT|JEQ|JGE|JLT|JNE|JLE|JMP|null)\b|(-?\b\d+\b)/g
    : /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("[^"\n]*")|\b([A-Za-z_][\w-]*)\b(?=\s*\()|\b([A-Za-z_][\w-]*)\b|(\b\d+\b)/g;
  let out = "", i = 0;
  src.replace(re, (m, a, b, c, d, e, at) => {
    out += esc(src.slice(i, at));
    let cls = "";
    if (lang === "asm") cls = a ? "m" : b ? "c" : c ? "p" : d ? "k" : "n";
    else if (a) cls = "m";
    else if (b) cls = "n";
    else if (c) cls = kw.has(c) ? "k" : "c";
    else if (d) cls = kw.has(d) ? "k" : (lang === "hdl" && /^[a-z]/.test(d) ? "" : "");
    else cls = "n";
    out += cls ? `<span class="${cls}">${esc(m)}</span>` : esc(m);
    i = at + m.length; return m;
  });
  return out + esc(src.slice(i));
}

/* ---------- header ---------- */
function header(opts = {}) {
  const nav = [["#/", "מבחנים", "home"], ["#/recurring", "תרגול לפי נושא", "recurring"], ["#/tips", "טיפים", "tips"], ["#/tricks", "טריקים", "tricks"], ["#/help", "איך משתמשים", "help"], ["#/feedback", "משוב", "feedback"]];
  return `<header>
    <a class="brand" href="#/"><span>נאנד</span> לתרגול</a>
    ${opts.crumb ? `<span class="crumb">${opts.crumb}</span>` : `<nav class="navtop" aria-label="ניווט">${nav.map(([h, t, k]) => `<a href="${h}" ${opts.active === k ? 'aria-current="page"' : ""}>${t}</a>`).join("")}</nav>`}
    <span class="sp"></span>${opts.right || ""}</header>
  <aside class="ainote" role="note"><b>האתר נבנה בעזרת AI.</b> השאלות, הפתרונות וההסברים הוכנו בעזרת בינה מלאכותית, ועלולות להיות בהם טעויות, לכן כדאי לבדוק מול חומרי הקורס. גם מבנה המבחן האמיתי עשוי להיות שונה. <a class="ainote-fb" href="#/feedback">מצאתם טעות או יש לכם הצעה לשיפור? אשמח לשמוע</a></aside>`;
}

/* ---------- progress ---------- */
function examProgress(c) {
  const qs = c.q.filter(q => !q.incomplete);
  let sub = 0, ok = 0, pts = 0;
  for (const q of qs) {
    const st = store.json(K("p", c.id, q.n, "st"), null);
    if (st && st.sub) { sub++; if (st.frac >= 1) ok++; pts += (q.points || 0) * (st.frac || 0); }
  }
  const hist = store.json(`n2t:hist:${c.id}`, []);
  return { total: qs.length, sub, ok, pts, hist };
}

/* ---------- home ---------- */
let homeFilter = { lec: "all", q: "" };
function renderHome() {
  document.title = "נאנד לתרגול";
  const lecs = [...new Set(CAT.map(c => c.lecturer))];
  const order = ["יצחק וקנין", "Claude", "אביב יעיש", "מיכאל דורון", "אורי היינמן", "לא ידוע"];
  lecs.sort((a, b) => (order.indexOf(a) + 99) % 99 - (order.indexOf(b) + 99) % 99);
  const lecLabel = l => l === "Claude" ? "מבחנים בסגנון וקנין (Claude)" : l === "לא ידוע" ? "מרצה לא ידוע" : l;
  app.innerHTML = header({ active: "home" }) + `<div class="page">
    <div class="hero"><h1>מבחני נאנד לתרגול</h1>
    <p>מבחני עבר בקורס Nand2Tetris של האוניברסיטה העברית, עם סימולטור שמריץ HDL, אסמבלי, VM ו־Jack בדפדפן. אפשר לתרגל שאלה שאלה או לעשות מבחן מלא עם טיימר. ההתקדמות נשמרת בדפדפן שלך. <a href="#/help">פעם ראשונה כאן? איך משתמשים באתר</a></p></div>
    <div class="filters">
      <div class="chips" role="group" aria-label="סינון לפי מרצה">
        <button data-lec="all" aria-pressed="${homeFilter.lec === "all"}">הכול</button>
        ${lecs.map(l => `<button data-lec="${esc(l)}" aria-pressed="${homeFilter.lec === l}">${esc(lecLabel(l))}</button>`).join("")}
      </div>
      <input class="search" id="q" type="search" placeholder="חיפוש: שנה, מועד או נושא" value="${esc(homeFilter.q)}" aria-label="חיפוש">
    </div>
    <div id="list"></div></div>
    <div class="foot2">הטסטים, הפתרונות שמסומנים "של Claude" והמבחנים בסגנון וקנין נכתבו על ידי Claude ולא על ידי צוות הקורס. הסימולטור מבוסס על ה־web-ide הרשמי של nand2tetris.</div>`;
  const draw = () => {
    const q = norm(homeFilter.q);
    const list = CAT.filter(c => (homeFilter.lec === "all" || c.lecturer === homeFilter.lec) &&
      (!q || norm(`${c.semester} ${moedName(c.moed)} ${c.lecturer} ${c.q.map(x => x.topic).join(" ")}`).includes(q)));
    list.sort((a, b) => (a.lecturer === "Claude") - (b.lecturer === "Claude") ||
      (a.lecturer === "Claude" ? a.semester.localeCompare(b.semester) : b.semester.localeCompare(a.semester)) ||
      a.moed.localeCompare(b.moed));
    $("list").innerHTML = list.length ? `<div class="count">${list.length} מבחנים</div><div class="rows">${list.map(card).join("")}</div>`
      : `<p class="empty">לא נמצאו מבחנים.</p>`;
  };
  const card = c => {
    const p = examProgress(c), allInc = p.total === 0;
    const pct = p.total ? Math.round(100 * p.sub / p.total) : 0;
    const tags = [];
    if (c.lecturer === "Claude") tags.push(`<span class="mine">נכתב על ידי Claude</span>`);
    if (c.scanned) tags.push("<span>סרוק</span>");
    if (allInc) tags.push("<span>דף פתרונות בלבד</span>");
    else if (c.q.some(q => q.incomplete)) tags.push("<span>חלקי</span>");
    if (c.q.some(q => q.kind === "code")) tags.push(`<span>${c.q.filter(q => q.kind === "code").length} שאלות קוד</span>`);
    const last = p.hist.length ? p.hist[p.hist.length - 1] : null;
    return `<a class="row" href="#/e/${c.id}">
      <div class="r-main"><b>${esc(examTitle(c))}</b><span class="who">${c.lecturer === "Claude" ? "בסגנון וקנין" : esc(lecLabel(c.lecturer))} · ${c.q.length} שאלות</span>
        <div class="tags">${tags.join("")}</div></div>
      ${allInc ? `<div class="r-prog"><div class="pct"><span>רק התשובות של המרצה, בלי נוסח השאלות</span></div></div>` : `
      <div class="r-prog"><div class="bar" title="הוגשו ${p.sub} מתוך ${p.total}"><i class="g" style="width:${100 * p.ok / p.total}%"></i><i class="s" style="width:${100 * (p.sub - p.ok) / p.total}%"></i></div>
      <div class="pct"><span>הגשת <b>${pct}%</b> · ${p.ok} נכונות</span><span>${last ? (p.hist.length >= 2 ? `${p.hist.length} מבחנים מלאים · אחרון ${Math.round(last.score)}` : `מבחן מלא: ${Math.round(last.score)}`) : ""}</span></div></div>`}
    </a>`;
  };
  draw();
  app.querySelector(".chips").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    homeFilter.lec = b.dataset.lec;
    app.querySelectorAll(".chips button").forEach(x => x.setAttribute("aria-pressed", x === b));
    draw();
  });
  $("q").addEventListener("input", e => { homeFilter.q = e.target.value; draw(); });
}

/* ---------- recurring ---------- */
const FAM = {
  "hdl-combinational": "HDL: שערים צירופיים", "hdl-sequential": "HDL: רכיבים סדרתיים", "hdl-alu-cpu": "ALU, CPU ו־CpuMul",
  "boolean-algebra": "אלגברה בוליאנית", "number-representation": "ייצוג מספרים", "asm": "אסמבלי", "vm-translation": "תרגום VM",
  "vm-code": "כתיבת קוד VM", "jack-code": "כתיבת Jack", "compiler": "קומפיילר", "os-memory": "מערכת הפעלה וזיכרון", "other": "אחר",
};
let recLec = "יצחק וקנין";
function qStatus(id, q) {
  const st = store.json(K("p", id, q.n, "st"), null);
  if (st && st.sub) return st.frac >= 1 ? ["נכונה", "g"] : ["הוגשה", "b"];
  if (store.get(K("p", id, q.n, "ans")) !== null) return ["בעבודה", "w"];
  return ["", ""];
}
function renderRecurring() {
  document.title = "תרגול לפי נושא · נאנד לתרגול";
  const lecs = ["יצחק וקנין", "אביב יעיש", "Claude", "לפי נושא"];
  app.innerHTML = header({ active: "recurring" }) + `<div class="page">
    <div class="hero"><h1>תרגול לפי נושא</h1><p>תרגול של סוג שאלה אחד ברצף. בחירת מרצה מציגה את אותו מספר שאלה בכל המועדים שלו, ו"לפי נושא" מקבץ שאלות מכל המבחנים.</p></div>
    <div class="filters"><div class="chips" role="group" aria-label="בחירת קיבוץ">${lecs.filter(l => l === "לפי נושא" || CAT.some(c => c.lecturer === l)).map(l => `<button data-l="${esc(l)}" aria-pressed="${recLec === l}">${esc(l === "Claude" ? "המבחנים של Claude" : l)}</button>`).join("")}</div></div>
    <div class="rec" id="rec"></div></div>`;
  const draw = () => {
    let rows = [];
    if (recLec === "לפי נושא") {
      const by = {};
      for (const c of CAT) for (const q of c.q) if (!q.incomplete) (by[q.family || "other"] ||= []).push([c, q]);
      rows = Object.keys(FAM).filter(f => by[f]).map(f => ({ title: FAM[f], sub: `${by[f].length} שאלות`, items: by[f] }));
    } else {
      const cs = CAT.filter(c => c.lecturer === recLec).sort((a, b) => b.semester.localeCompare(a.semester) || a.moed.localeCompare(b.moed));
      const max = Math.max(0, ...cs.map(c => c.q.length));
      for (let n = 1; n <= max; n++) {
        const items = cs.map(c => [c, c.q.find(q => q.n === n)]).filter(([, q]) => q && !q.incomplete);
        if (!items.length) continue;
        const fams = [...new Set(items.map(([, q]) => FAM[q.family] || ""))].filter(Boolean);
        const pts = [...new Set(items.map(([, q]) => q.points))];
        rows.push({ title: `שאלה ${n}`, sub: `${pts.join("/")} נק׳ · ${fams.slice(0, 2).join(", ")}`, items });
      }
    }
    $("rec").innerHTML = rows.map(r => `<div class="recrow"><h3>${esc(r.title)} <small>${esc(r.sub)}</small></h3><ul>${r.items.map(([c, q]) => {
      const st = qStatus(c.id, q);
      return `<li><a href="#/e/${c.id}/${q.n}?m=p"><span>${esc(q.topic)}<small>${esc(examTitle(c))}${recLec === "לפי נושא" ? " · " + esc(c.lecturer) : ` · שאלה ${q.n}`}</small></span>${st[0] ? `<span class="st ${st[1]}">${st[0]}</span>` : ""}</a></li>`;
    }).join("")}</ul></div>`).join("") || `<p class="empty">אין שאלות.</p>`;
  };
  draw();
  app.querySelector(".chips").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return; recLec = b.dataset.l;
    app.querySelectorAll(".chips button").forEach(x => x.setAttribute("aria-pressed", x === b)); draw();
  });
}

/* ---------- tips ---------- */
function tipSec(t) {
  return `<section class="tip"><h3>${esc(t.title)}</h3>${t.html}
      ${t.refs && t.refs.length ? `<div class="refs">${t.refs.map(r => { const c = catOf(r[0]); return c ? `<a href="#/e/${r[0]}/${r[1]}?m=p">${esc(c.lecturer.split(" ").pop())} ${esc(examTitle(c))}, שאלה ${r[1]}</a>` : ""; }).join("")}</div>` : ""}</section>`;
}
function renderTips() {
  document.title = "טיפים · נאנד לתרגול";
  app.innerHTML = header({ active: "tips" }) + `<div class="page">
    <div class="hero"><h1>טיפים ולקחים ממבחני עבר</h1><p>איך בנוי המבחן ומה כדאי לדעת לכל סוג שאלה. כל טיפ מקושר לשאלות שבהן הוא רלוונטי. למלכודות שחוזרות בשאלות יש עמוד נפרד: <a href="#/tricks">טריקים</a>. נכתב על ידי Claude מתוך המבחנים והפתרונות.</p></div>
    <div class="tips">${(window.N2T_TIPS || []).map(tipSec).join("")}</div></div>`;
}
function renderTricks() {
  document.title = "טריקים · נאנד לתרגול";
  app.innerHTML = header({ active: "tricks" }) + `<div class="page">
    <div class="hero"><h1>טריקים שחוזרים בשאלות</h1><p>מלכודות ותשובות שמופיעות שוב ושוב, מכל המרצים, ומה צריך לזכור כדי לא ליפול בהן. כל טריק מקושר לשאלות שבהן הוא מופיע. נאספו על ידי Claude מתוך התשובות הנכונות במבחני העבר.</p></div>
    <div class="tips tricks">${(window.N2T_TRICKS || []).map(tipSec).join("")}</div></div>`;
}

/* ---------- help ---------- */
function renderHelp() {
  document.title = "איך משתמשים · נאנד לתרגול";
  app.innerHTML = header({ active: "help" }) + `<div class="page">
    <div class="hero"><h1>איך משתמשים באתר</h1><p>כל מה שצריך לדעת כדי להתחיל, והסבר על כל חלק באתר.</p></div>
    <div class="help">${window.N2T_HELP || ""}</div></div>`;
}

/* ---------- feedback ---------- */
const FEEDBACK_FORM = "https://docs.google.com/forms/d/e/1FAIpQLScgt7zf40N59IDkZ9dOXVesjBcbFZsvcCj2isx-fDyQkziVew/viewform";
function renderFeedback() {
  document.title = "משוב · נאנד לתרגול";
  app.innerHTML = header({ active: "feedback" }) + `<div class="page">
    <div class="hero"><h1>משוב על האתר</h1><p>מצאתם טעות בשאלה או בפתרון, יש לכם הערה או רעיון לשיפור? אשמח מאוד לשמוע. כל הערה עוזרת לשפר את האתר לכל מי שמתרגל בו.</p><p class="fb-note">אפשר להשאיר שם וטלפון או מייל אם תרצו שאחזור אליכם, ואפשר גם לשלוח בלי שם.</p></div>
    <div class="fbbox"><iframe src="${FEEDBACK_FORM}?embedded=true" title="טופס משוב" loading="lazy">טוען…</iframe></div>
    <p class="fb-alt">הטופס לא נטען? <a href="${FEEDBACK_FORM}" target="_blank" rel="noopener">פתחו אותו בחלון חדש</a>.</p></div>`;
}

/* ---------- exam page ---------- */
let S = null; // current exam session state
let timerId = null;
function stopTimer() { clearInterval(timerId); timerId = null; }

async function openExam(id, n, params) {
  let e;
  try { e = await loadExam(id); } catch (err) { app.innerHTML = header() + `<div class="page"><p class="empty">לא הצלחתי לטעון את המבחן.</p><a class="btn" href="#/">חזרה לרשימה</a></div>`; return; }
  const c = catOf(id);
  const allInc = e.questions.every(q => q.incomplete);
  const att = store.json(`n2t:att:${id}`, null); // running full exam
  let mode = params.get("m") === "p" ? "practice" : (att && !att.done ? "exam" : (S && S.id === id ? S.mode : "practice"));
  if (allInc) mode = "read";
  const fresh = !S || S.id !== id;
  S = { id, e, c, mode, n: n || (S && S.id === id ? S.n : e.questions[0].n), att };
  if (!(S.n === 0 && HAS_CHEAT) && !e.questions.find(q => q.n === S.n)) S.n = e.questions[0].n;
  document.title = `${examTitle(c)} · ${c.lecturer} · נאנד לתרגול`;
  renderExamShell();
  if (fresh && !n && !allInc && !(att && !att.done)) showStart();
  if (att && !att.done && mode === "exam") startTimer();
}

const HAS_CHEAT = typeof N2T_CHEAT === "string";
function renderCheat() {
  const first = qs()[0];
  $("main").innerHTML = `<section class="sheet cheatsheet">
      <div class="kicker"><span class="badge">דף עזר</span><span>הדף הרשמי של הקורס</span></div>
      <h1>דף העזר של המבחן</h1>
      <p class="note">זה דף העזר שמופיע במודל של הקורס תחת Exam Preparation (בשם Cheatsheet). השאלות במבחן מפנות אליו, למשל לשמות הפינים של השבבים ולגודל המסך. אפשר לחזור אליו בכל רגע מהלשונית "דף עזר" בתחילת שורת השאלות.</p>
      ${N2T_CHEAT}
    </section>
    <div class="navq"><span></span><button class="btn" data-n="${first.n}">שאלה ${first.n} ←</button></div>`;
  $("main").querySelector(".navq").addEventListener("click", ev => { const b = ev.target.closest("button[data-n]"); if (b) go(+b.dataset.n); });
  renderCounts();
}

function ns() { return S.mode === "exam" || S.mode === "review" ? "x" : "p"; }
function qs() { return S.e.questions; }
function curQ() { return qs().find(q => q.n === S.n); }
function stOf(q) { return store.json(K(ns(), S.id, q.n, "st"), null); }
const timesTxt = n => n >= 2 ? `הגשת ${n} פעמים` : "";
function statusOf(q) {
  if (q.incomplete) return ["רק פתרון", ""];
  const st = stOf(q);
  if (st && st.sub) {
    if (S.mode === "exam") return ["הוגשה", "s"];
    if (st.self === undefined && isSelfGraded(q) && S.mode !== "review") return ["הוגשה", "s"];
    return st.frac >= 1 ? ["נכונה", "g"] : st.frac > 0 ? [`${Math.round(st.frac * 100)}%`, "b"] : ["שגויה", "b"];
  }
  if (store.get(K(ns(), S.id, q.n, "ans")) !== null) return ["בעבודה", "w"];
  return ["טרם התחלת", ""];
}

function renderExamShell() {
  const { c, e } = S;
  const gq = qs().filter(gradable);
  const right = S.mode === "read" ? "" : `
    <button class="allbtn" id="openAll" aria-controls="drawer" aria-expanded="false">כל השאלות <b id="cnt"></b></button>
    <span id="timer" ${S.mode === "exam" ? "" : "hidden"}></span>
    ${S.mode === "exam" ? `<button class="finish" id="finish">סיום המבחן</button>` : ""}
    ${S.mode === "practice" ? `<button class="finish" id="submitAll">הגשת כל השאלות</button>` : ""}
    ${S.mode === "review" ? `<span class="badge">מעבר על המבחן</span><button class="ghost" id="toPractice">חזרה לתרגול</button>` : `<div class="seg" role="group" aria-label="מצב">
      <button id="mPractice" aria-pressed="${S.mode === "practice"}">תרגול חופשי</button>
      <button id="mExam" aria-pressed="${S.mode === "exam"}">מבחן מלא</button></div>`}`;
  app.innerHTML = header({ crumb: `<a href="#/" style="color:inherit">כל המבחנים</a> · ${esc(c.lecturer)} · <b>${esc(examTitle(c))}</b>`, right }) +
    `<nav class="strip" id="qs" aria-label="שאלות המבחן">${HAS_CHEAT ? `<button class="refbtn" data-n="0" title="דף העזר של המבחן"><b>דף עזר</b><small>מהמבחן</small></button>` : ""}${qs().map(q => `<button style="--w:${Math.max(4, q.points || 6)}" data-n="${q.n}" title="${esc(q.topic)}"><b>${q.n}</b><small>${q.points != null ? q.points + " נק׳ · " : ""}${esc(badgeOf(q))}</small></button>`).join("")}</nav>
    <main id="main"></main>
    <div class="ovl" id="ovl"></div>
    <aside class="drawer" id="drawer" aria-label="כל השאלות" aria-hidden="true">
      <div class="dh"><h2>כל השאלות</h2><button class="x2" id="closeAll" aria-label="סגירה">✕</button></div>
      <div class="sum"><div><b id="sSub">0</b><span>הוגשו</span></div><div><b id="sOk">0</b><span>נכונות</span></div><div><b id="sLeft">0</b><span>נשארו</span></div></div>
      <ul class="ql" id="ql"></ul>
      <p class="legend" id="legend"></p>
    </aside>`;
  $("qs").addEventListener("click", ev => { const b = ev.target.closest("button"); if (b) go(+b.dataset.n); });
  if ($("openAll")) { $("openAll").onclick = () => drawer(true); $("closeAll").onclick = () => drawer(false); $("ovl").onclick = () => drawer(false); }
  $("ql").addEventListener("click", ev => { const b = ev.target.closest("button"); if (b) { drawer(false); go(+b.dataset.n); } });
  if ($("mPractice")) { $("mPractice").onclick = () => showStart("practice"); $("mExam").onclick = () => showStart("exam"); }
  if ($("submitAll")) $("submitAll").onclick = submitAll;
  if ($("finish")) $("finish").onclick = async () => { if (await ask("לסיים את המבחן ולראות ציון?", "סיום המבחן", "המשך לפתור")) finishExam(); };
  if ($("toPractice")) $("toPractice").onclick = () => { S.mode = "practice"; renderExamShell(); };
  renderQuestion();
}

function drawer(on) {
  renderCounts();
  $("drawer").classList.toggle("on", on); $("ovl").classList.toggle("on", on);
  $("drawer").setAttribute("aria-hidden", !on); $("openAll").setAttribute("aria-expanded", on);
  if (on) $("closeAll").focus();
}
function renderCounts() {
  if (!$("ql")) return;
  const gq = qs().filter(gradable);
  const st = qs().map(statusOf);
  const sub = gq.filter(q => stOf(q)?.sub).length;
  const ok = gq.filter(q => (stOf(q)?.frac || 0) >= 1 && stOf(q)?.sub).length;
  $("ql").innerHTML = qs().map((q, i) => `<li class="${q.n === S.n ? "cur" : ""}"><button data-n="${q.n}"><span class="num">${q.n}</span><span class="nm">${esc(q.topic)}<small>${q.points != null ? q.points + " נקודות · " : ""}${esc(badgeOf(q))}${S.mode === "practice" && (stOf(q)?.cnt || 0) >= 2 ? " · " + timesTxt(stOf(q).cnt) : ""}</small></span>${st[i][0] ? `<span class="st ${st[i][1]}">${st[i][0]}</span>` : ""}</button></li>`).join("");
  $("sSub").textContent = sub; $("sOk").textContent = S.mode === "exam" ? "–" : ok; $("sLeft").textContent = gq.length - sub;
  if ($("cnt")) $("cnt").textContent = `${sub}/${gq.length}`;
  if ($("times") && S.mode === "practice") $("times").textContent = timesTxt(stOf(curQ())?.cnt || 0);
  $("legend").textContent = S.mode === "exam" ? "במצב מבחן רואים רק מה הוגש. הציון יופיע בסוף." : "נכונה = כל הטסטים עברו, או שהתשובה תואמת. התשובות נשמרות בדפדפן שלך.";
  app.querySelectorAll(".strip button").forEach(b => { b.toggleAttribute("aria-current", +b.dataset.n === S.n); if (+b.dataset.n === S.n) b.setAttribute("aria-current", "true"); });
}

function go(n) {
  if (!(n === 0 && HAS_CHEAT) && !qs().find(q => q.n === n)) return;
  S.n = n;
  history.replaceState(null, "", `#/e/${S.id}/${n}`);
  renderQuestion();
  window.scrollTo({ top: 0, behavior: RM ? "auto" : "smooth" });
}

/* ---------- one question ---------- */
function promptHtml(q) {
  let html = q.prompt || "";
  const figs = q.figures || [];
  if (figs.length) {
    const box = document.createElement("div"); box.innerHTML = html;
    const kids = [...box.children];
    for (const f of [...figs].reverse()) {
      const el = document.createElement("div"); el.className = "figure";
      el.innerHTML = `<img src="${esc(f.src)}" alt="${esc(f.alt || "איור מתוך המבחן")}" loading="lazy">`;
      const at = f.after === undefined || f.after === null ? null : kids[f.after];
      if (at) at.after(el); else box.append(el);
    }
    html = box.innerHTML;
  }
  return html;
}

function renderQuestion() {
  if (S.n === 0 && HAS_CHEAT) return renderCheat();
  const q = curQ();
  const main = $("main");
  const idx = qs().indexOf(q);
  const prev = qs()[idx - 1], next = qs()[idx + 1];
  const srcLine = [`מתוך ${S.c.lecturer === "Claude" ? "מבחן שכתב Claude בסגנון של יצחק וקנין" : `המבחן של ${S.c.lecturer}`}, ${examTitle(S.c)}.`];
  if (q.kind === "code") srcLine.push("הטסטים נכתבו על ידי Claude, והתוצאות הצפויות שלהם חושבו מהפתרון המלא.");
  main.innerHTML = `<section class="sheet">
      <div class="kicker"><span class="badge">${esc(badgeOf(q))}</span><span>${esc(q.topic)}</span><span id="times">${S.mode === "practice" ? timesTxt(stOf(q)?.cnt || 0) : ""}</span>${q.points != null ? `<span class="pts">${q.points} נקודות</span>` : ""}</div>
      <h1>שאלה ${q.n}</h1>
      ${q.incomplete ? `<p class="note warn">בקובץ המקורי יש רק את הפתרון של המרצה לשאלה הזאת, בלי הנוסח המלא שלה.</p>` : ""}
      <div class="prompt">${promptHtml(q)}</div>
      ${q.code && q.code.allowed ? `<p class="note">מגבלה בשאלה: ${esc(q.code.allowed)}. הסימולטור לא בודק את זה, רק את הפלט.</p>` : ""}
      <p class="src">${esc(srcLine.join(" "))}</p>
    </section>
    <section class="ide" id="ide"></section>`;
  const ide = $("ide");
  if (q.incomplete) { ide.innerHTML = `<div class="sols">${solsHtml(q, true)}</div>`; }
  else if (q.kind === "code") renderCode(q, ide);
  else renderAnswer(q, ide);
  const nav = document.createElement("div"); nav.className = "navq";
  nav.innerHTML = `${prev ? `<button class="btn" data-n="${prev.n}">→ שאלה ${prev.n}</button>` : "<span></span>"}${next ? `<button class="btn" data-n="${next.n}">שאלה ${next.n} ←</button>` : (S.mode === "exam" ? `<button class="btn go" id="finish2">סיום המבחן</button>` : "<span></span>")}`;
  nav.addEventListener("click", ev => { const b = ev.target.closest("button[data-n]"); if (b) go(+b.dataset.n); });
  ide.append(nav);
  if ($("finish2")) $("finish2").onclick = async () => { if (await ask("לסיים את המבחן ולראות ציון?", "סיום המבחן", "המשך לפתור")) finishExam(); };
  renderCounts();
  if (S.mode === "review") showSolutions(q); else if (S.mode === "practice" && stOf(q)?.sub) offerSolutions(q);
}

function msgBox(el, text, cls, frac) {
  el.className = cls || ""; el.innerHTML = "";
  const s = document.createElement("span"); s.textContent = text; el.append(s);
  if (frac != null) { const b = document.createElement("span"); b.className = "meter"; b.innerHTML = `<i style="width:${Math.round(frac * 100)}%"></i>`; el.append(b); }
}

function saveState(q, frac, extra = {}) {
  const prev = stOf(q);
  // count real submissions; a self-grade after a submission is not a new one
  const cnt = (prev && prev.sub ? (prev.cnt || 1) : 0) + (extra.self !== undefined ? 0 : 1);
  store.set(K(ns(), S.id, q.n, "st"), JSON.stringify({ sub: true, frac, at: Date.now(), ...extra, cnt: Math.max(1, cnt) }));
  renderCounts();
}

function afterSubmit(q, frac, okText) {
  const m = $("msg");
  if (S.mode === "exam") { msgBox(m, "התשובה נשמרה. הציון יוצג בסוף המבחן.", ""); return; }
  if (isSelfGraded(q)) { msgBox(m, "התשובה נשמרה. פתחו את הפתרון, השוו ובחרו אם צדקתם.", ""); }
  else msgBox(m, okText || (frac >= 1 ? "נכון!" : frac > 0 ? `נכון חלקית (${Math.round(frac * 100)}%)` : "לא נכון"), frac >= 1 ? "ok" : "bad", q.kind === "code" ? frac : null);
  offerSolutions(q);
}

/* --- code questions --- */
const IS_MAC = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
const EDOPT = { beh: (store.get("n2t:beh") ?? "1") === "1", live: store.get("n2t:live") === "1" };
const JAVA_KW = "abstract assert boolean break byte case catch char class const continue default do double else enum extends final finally float for goto if implements import instanceof int interface long native new package private protected public return short static strictfp super switch synchronized this throw throws transient try void volatile while true false null".split(" ");
const PAIRS = { "(": ")", "[": "]", "{": "}", '"': '"' }, CLOSERS = ")]}\"";
/* basic word completion (under the auto-complete toggle) */
function renderCode(q, ide) {
  const c = q.code, key = K(ns(), S.id, q.n, "ans");
  const starter = c.starter || "";
  const ro = S.mode === "review";
  const vis = c.tests.filter(t => t.visible), hid = c.tests.filter(t => !t.visible);
  const extraFiles = Object.entries(c.extra || {}).filter(([n]) => n !== "Main" || q.lang !== "jack");
  ide.innerHTML = `
    <div class="tabs"><span class="tab">${esc(c.file || (c.chip || c.name) + "." + q.lang)}</span><span class="sp"></span>${ro ? "" : `<button class="ghost" id="edset" title="הגדרות העורך, כמו Cmd+, או Ctrl+, במבחן" aria-expanded="false">הגדרות עורך <kbd>${IS_MAC ? "⌘" : "Ctrl"},</kbd></button><button class="ghost" id="reset">איפוס התשובה</button>`}</div>
    <div class="edset" id="edpanel" hidden><b>הגדרות העורך (כמו במבחן)</b>
      <label class="chk"><input type="checkbox" id="opBeh" ${EDOPT.beh ? "checked" : ""}> Enable Behaviours (סגירת סוגריים ומרכאות)</label>
      <label class="chk"><input type="checkbox" id="opLive" ${EDOPT.live ? "checked" : ""}> Enable Live Autocompletion (הצעות תוך כדי כתיבה)</label>
      <small>גם בלי זה, Ctrl+רווח או Alt+רווח מציגים הצעות: מילות מפתח של Java ומילים שכבר כתובות בקוד.</small></div>
    <div class="code"><div class="gut" id="gut" aria-hidden="true">1</div><ul class="acpop" id="acpop" role="listbox" hidden></ul>
      <div class="wrap"><pre id="hl" aria-hidden="true"></pre><textarea id="code" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="קוד ${esc(LANG[q.lang])}" ${ro ? "readonly" : ""}></textarea></div></div>
    ${extraFiles.length ? `<details class="extra-files"><summary>קבצים נוספים שהשאלה נותנת (${extraFiles.map(([n]) => esc(n)).join(", ")})</summary>${extraFiles.map(([n, s]) => `<pre>${paint(s, q.lang)}</pre>`).join("")}</details>` : ""}
    <div class="act">
      ${S.mode === "exam" ? "" : `<button class="btn go" id="run">הרצת טסטים <kbd>Ctrl ↵</kbd></button>`}
      ${ro ? "" : `<button class="btn" id="precheck" title="כמו Precheck במבחן: בודק רק שהקוד מתקמפל">Precheck</button>`}
      ${ro ? "" : `<button class="btn${S.mode === "exam" ? " go" : ""}" id="submit">${S.mode === "exam" ? "הגשת תשובה" : "הגשת השאלה"}</button>`}
      ${S.mode === "exam" || !hid.length ? "" : `<label class="chk"><input type="checkbox" id="more"> גם ${hid.length} טסטים נוספים</label>`}
    </div>
    <div id="msg" role="status"></div>
    <div class="tests" id="res"></div>
    <div class="sols" id="sols" hidden></div>`;
  const code = $("code"), hl = $("hl"), gut = $("gut");
  code.value = store.get(key) ?? starter;
  const draw = () => { const v = code.value; hl.innerHTML = paint(v, q.lang) + "\n"; gut.textContent = Array.from({ length: v.split("\n").length }, (_, i) => i + 1).join("\n"); };
  const sync = () => { hl.scrollTop = code.scrollTop; hl.scrollLeft = code.scrollLeft; gut.scrollTop = code.scrollTop; };
  const save = () => { if (!ro) store.set(key, code.value); };
  draw();
  code.addEventListener("input", () => { draw(); sync(); save(); });
  code.addEventListener("scroll", sync);
  /* word completion */
  const pop = $("acpop");
  let acList = [], acSel = 0, acStart = 0;
  const vocab = () => {
    const set = new Set(JAVA_KW);
    for (const w of code.value.match(/[A-Za-z_$][\w$]+/g) || []) set.add(w);
    return [...set];
  };
  const acHide = () => { pop.hidden = true; acList = []; };
  const acPick = i => {
    const w = acList[i]; if (!w) return;
    const s0 = code.selectionStart;
    code.setRangeText(w, acStart, s0, "end");
    acHide(); draw(); sync(); save(); code.focus();
  };
  const acDraw = () => { pop.innerHTML = acList.map((w, i) => `<li role="option" data-i="${i}" ${i === acSel ? 'aria-selected="true"' : ""}>${esc(w)}</li>`).join(""); };
  const acShow = forced => {
    const s0 = code.selectionStart;
    if ((!forced && !EDOPT.live) || ro || s0 !== code.selectionEnd) return acHide();
    const before = code.value.slice(0, s0), m = before.match(/[A-Za-z_$][\w$]*$/);
    if (!forced && (!m || /[\w$]/.test(code.value[s0] || "") || /\/\/[^\n]*$/.test(before))) return acHide();
    const pre = m ? m[0] : "", low = pre.toLowerCase();
    let seen = false;
    const all = vocab().filter(w => { if (w === pre && !seen) { seen = true; return false; } return w.toLowerCase().startsWith(low); });
    all.sort((a, b) => (b.startsWith(pre) - a.startsWith(pre)) || a.localeCompare(b));
    acList = all.slice(0, 40);
    if (!acList.length) return acHide();
    acSel = 0; acStart = s0 - pre.length; acDraw();
    const cs = getComputedStyle(code), fs = parseFloat(cs.fontSize) || 15; let lh = parseFloat(cs.lineHeight) || 1.65; if (lh < 5) lh *= fs;
    const probe = document.createElement("span"); probe.textContent = "0000000000"; probe.style.cssText = `font:${cs.font};position:absolute;visibility:hidden;white-space:pre`;
    document.body.appendChild(probe); const cw = probe.getBoundingClientRect().width / 10; probe.remove();
    const lines = before.split("\n"), line = lines.length - 1, col = lines[line].replace(/\t/g, "    ").length - pre.length;
    const wrap = code.parentElement;
    pop.style.left = Math.max(0, wrap.offsetLeft + parseFloat(cs.paddingLeft) + col * cw - code.scrollLeft) + "px";
    pop.style.top = (parseFloat(cs.paddingTop) + (line + 1) * lh - code.scrollTop + 2) + "px";
    pop.hidden = false;
  };
  code.addEventListener("input", e => { if (e.inputType && !/^insert(Text|CompositionText)?$|^deleteContentBackward$/.test(e.inputType)) return acHide(); if (!pop.hidden && !EDOPT.live) return acShow(true); acShow(false); });
  code.addEventListener("blur", () => setTimeout(acHide, 150));
  code.addEventListener("scroll", acHide);
  code.addEventListener("click", acHide);
  pop.addEventListener("pointerdown", e => { const li = e.target.closest("li"); if (li) { e.preventDefault(); acPick(+li.dataset.i); } });
  code.addEventListener("keydown", e => {
    if (!ro && (e.code === "Space" || e.key === " ") && ((e.ctrlKey && !e.metaKey) || (e.altKey && !e.ctrlKey && !e.metaKey))) { e.preventDefault(); e.stopImmediatePropagation(); acShow(true); return; }
    if ((e.metaKey || e.ctrlKey) && e.key === ",") { e.preventDefault(); e.stopImmediatePropagation(); togglePanel(); return; }
    if (pop.hidden || !acList.length) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); e.stopImmediatePropagation(); acSel = (acSel + (e.key === "ArrowDown" ? 1 : acList.length - 1)) % acList.length; acDraw(); }
    else if ((e.key === "Tab" && !e.shiftKey) || (e.key === "Enter" && !e.ctrlKey && !e.metaKey)) { e.preventDefault(); e.stopImmediatePropagation(); acPick(acSel); }
    else if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); acHide(); }
    else if (e.key === "ArrowLeft" || e.key === "ArrowRight" || e.key === "Home" || e.key === "End") acHide();
    else if (e.key.length === 1 && !/[\w$]/.test(e.key)) acHide();
  });
  code.addEventListener("keydown", e => {
    if (ro) return;
    if (e.key === "Tab" && !e.shiftKey) { e.preventDefault(); code.setRangeText("    ", code.selectionStart, code.selectionEnd, "end"); draw(); save(); }
    const ac = EDOPT.beh, s0 = code.selectionStart, s1 = code.selectionEnd, v = code.value;
    const done = () => { e.preventDefault(); draw(); sync(); save(); };
    if (e.key === "Enter" && !e.ctrlKey && !e.metaKey) {
      const line = v.slice(0, s0).split("\n").pop(), ind = line.match(/^\s*/)[0];
      if (ac && s0 === s1 && "{([".includes(v[s0 - 1] || "x") && PAIRS[v[s0 - 1]] === v[s0]) { code.setRangeText("\n" + ind + "    \n" + ind, s0, s1, "start"); code.selectionStart = code.selectionEnd = s0 + ind.length + 5; return done(); }
      code.setRangeText("\n" + ind, s0, s1, "end"); return done();
    }
    if (ac && !e.ctrlKey && !e.metaKey && !e.altKey) {
      if (s0 === s1 && CLOSERS.includes(e.key) && v[s0] === e.key) { code.selectionStart = code.selectionEnd = s0 + 1; e.preventDefault(); return; }
      if (PAIRS[e.key] && (e.key !== '"' || !/\w/.test(v[s0 - 1] || ""))) {
        if (s0 === s1 && /\w/.test(v[s0] || "")) return;
        code.setRangeText(e.key + v.slice(s0, s1) + PAIRS[e.key], s0, s1, "start"); code.selectionStart = s0 + 1; code.selectionEnd = s1 + 1; return done();
      }
      if (e.key === "Backspace" && s0 === s1 && s0 > 0 && PAIRS[v[s0 - 1]] && PAIRS[v[s0 - 1]] === v[s0]) { code.setRangeText("", s0 - 1, s0 + 1, "start"); return done(); }
    }
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); ($("run") || $("precheck")).click(); }
  });
  const panel = $("edpanel");
  const togglePanel = on => { if (!panel) return; const show = on ?? panel.hidden; panel.hidden = !show; $("edset").setAttribute("aria-expanded", show); if (show) $("opLive").focus(); else code.focus(); };
  if ($("edset")) $("edset").onclick = () => togglePanel();
  if (panel) {
    panel.addEventListener("keydown", e => { if (e.key === "Escape" || ((e.metaKey || e.ctrlKey) && e.key === ",")) { e.preventDefault(); togglePanel(false); } });
    $("opBeh").onchange = e => { EDOPT.beh = e.target.checked; store.set("n2t:beh", EDOPT.beh ? "1" : "0"); };
    $("opLive").onchange = e => { EDOPT.live = e.target.checked; store.set("n2t:live", EDOPT.live ? "1" : "0"); if (!EDOPT.live) acHide(); };
  }
  if ($("precheck")) $("precheck").onclick = () => precheck(q, code.value);
  if ($("reset")) $("reset").onclick = async () => { if (code.value !== starter && !(await ask("למחוק את התשובה ולחזור לשלד?", "מחיקה"))) return; code.value = starter; draw(); store.del(key); $("res").innerHTML = ""; msgBox($("msg"), ""); };
  if ($("run")) $("run").onclick = () => runTests(q, code.value, $("more") && $("more").checked ? c.tests : vis);
  if ($("submit")) $("submit").onclick = async () => {
    if (S.mode === "exam") {
      const ok = await precheck(q, code.value, true);
      const all = ok ? await runTests(q, code.value, c.tests, false, true) : null;
      const frac = all ? all.filter(x => x).length / c.tests.length : 0;
      saveState(q, frac, { n: c.tests.length });
      return;
    }
    const out = await runTests(q, code.value, c.tests, true);
    if (!out) { saveState(q, 0); offerSolutions(q); return; }
    const frac = out.filter(x => x).length / out.length;
    saveState(q, frac, { n: c.tests.length });
    afterSubmit(q, frac, frac >= 1 ? `כל ${c.tests.length} הטסטים עברו` : `${Math.round(frac * c.tests.length)} מתוך ${c.tests.length} טסטים עברו`);
  };
}

/* Precheck, like the exam's CodeRunner: one "Compile" row, no behaviour tests */
async function precheck(q, src, isSubmit) {
  const box = $("res"), m = $("msg");
  if (!window.N2T) { msgBox(m, "הסימולטור לא נטען. נסו לרענן את הדף.", "bad"); return false; }
  msgBox(m, "בודק…"); box.innerHTML = "";
  await new Promise(r => setTimeout(r, 20));
  let r; try { r = await runOne(q, src, q.code.tests[0]); } catch (e) { r = { ok: false, error: String(e && e.message || e) }; }
  const ok = !!(r && r.ok);
  box.innerHTML = `<div class="pchk"><b>${isSubmit ? "התשובה נשמרה" : "Precheck only"}</b><table dir="ltr"><tr><th></th><th>Test case</th><th>Got</th></tr><tr class="${ok ? "ok" : "bad"}"><td>${ok ? "✓" : "✕"}</td><td>Compile</td><td>${ok ? "Your code has compiled successfully" : `<pre>${esc(r && r.error || "Compilation failed")}</pre>`}</td></tr></table></div>`;
  msgBox(m, isSubmit ? (ok ? "התשובה נשמרה. כמו במבחן, רואים רק אם הקוד מתקמפל, והציון מופיע בסוף." : "התשובה נשמרה, אבל הקוד לא עבר קומפילציה.") : (ok ? "הקוד מתקמפל. כמו במבחן, Precheck לא מריץ טסטים." : "הקוד לא עבר קומפילציה."), ok ? "ok" : "bad");
  return ok;
}

function cmpOut(log, t) {
  const c = N2T.compareOut(log, t.cmp || "");
  if (c.pass || t.nonzero == null) return c;
  // the question only asks for "some value other than 0" in one column
  const rows = s => s.trim().split("\n").slice(1).map(l => l.split("|").map(x => x.trim()).filter((x, i, a) => i > 0 && i < a.length - 1));
  const a = rows(log), b = rows(t.cmp || "");
  const ok = a.length === b.length && a.every((r, i) => r.length === b[i].length && r.every((v, j) => j === t.nonzero ? v !== "" && +v !== 0 : v === b[i][j]));
  return { pass: ok, diff: c.diff };
}
async function runOne(q, src, t) {
  const c = q.code, extra = { ...(c.extra || {}), ...(t.files || {}) };
  if (q.lang === "hdl") return N2T.runHdlTest({ files: { ...extra, [c.chip]: src }, chip: c.chip, tst: t.tst });
  if (q.lang === "asm") return N2T.runAsmTest({ asm: src, tst: t.tst });
  if (q.lang === "vm") return N2T.runVmTest({ vm: { ...extra, [c.name]: src }, tst: t.tst });
  if (q.lang === "jack") return N2T.runJackTest({ jack: { ...extra, [c.name]: src }, tst: t.tst });
}

async function runTests(q, src, tests, isSubmit, silent) {
  const box = $("res"), m = $("msg");
  if (!window.N2T) { if (!silent) msgBox(m, "הסימולטור לא נטען. נסו לרענן את הדף.", "bad"); return null; }
  if (!silent) { msgBox(m, "מריץ…"); box.innerHTML = ""; }
  await new Promise(r => setTimeout(r, 20));
  const res = [];
  for (const t of tests) {
    let r;
    try { r = await runOne(q, src, t); } catch (e) { r = { ok: false, error: String(e && e.message || e) }; }
    if (!r.ok) {
      if (!silent) { msgBox(m, "הקוד לא עבר קומפילציה או נתקע", "bad"); const p = document.createElement("pre"); p.className = "err"; p.textContent = r.error || ""; box.append(p); }
      return null;
    }
    const cmp = cmpOut(r.log, t);
    res.push({ t, pass: cmp.pass, log: r.log, diff: cmp.diff });
  }
  if (silent) return res.map(x => x.pass);
  box.innerHTML = res.map(x => `<div class="t" style="--c:${x.pass ? "var(--ok)" : "var(--bad)"}"><span class="dot">${x.pass ? "✓ עבר" : "✕ נכשל"}</span><span class="io">${esc(x.t.name)}</span><span class="who">${x.t.visible ? "בסיסי" : "נוסף"}</span>
    ${x.pass ? "" : `<details ${res.filter(y => !y.pass).indexOf(x) === 0 ? "open" : ""}><summary>מה יצא לעומת מה שצריך</summary><div class="diff"><div><small>צפוי</small><pre>${esc(x.t.cmp)}</pre></div><div><small>התקבל</small><pre>${esc(x.log)}</pre></div></div></details>`}</div>`).join("");
  const n = res.filter(x => x.pass).length;
  if (!isSubmit) msgBox(m, `${n} מתוך ${res.length} טסטים עברו`, n === res.length ? "ok" : "bad", n / res.length);
  return res.map(x => x.pass);
}

/* --- non-code questions --- */
const HEB = "אבגדהוזחטיכלמנסעפצקרשת";
function renderAnswer(q, ide) {
  const key = K(ns(), S.id, q.n, "ans");
  const saved = store.json(key, null);
  const ro = S.mode === "review";
  const self = isSelfGraded(q);
  let body = "";
  if (q.kind === "mc" || q.kind === "multi") {
    const sel = new Set(saved || []);
    body = `<p class="crumb">${q.kind === "multi" ? "סמנו את כל התשובות הנכונות. כל תשובה נכונה שסימנתם מוסיפה חלק מהניקוד, וכל תשובה שגויה מורידה חלק, אבל הציון בשאלה לא יורד מתחת ל־0." : "בחרו תשובה אחת."}</p><div class="choices" id="choices">${q.options.map((o, i) =>
      `<label class="choice ${sel.has(i) ? "on" : ""}"><input type="${q.kind === "mc" ? "radio" : "checkbox"}" name="opt" value="${i}" ${sel.has(i) ? "checked" : ""} ${ro ? "disabled" : ""}><span class="lt">${HEB[i] || i + 1}.</span><span>${o}</span></label>`).join("")}</div>`;
  } else if (q.kind === "blanks") {
    body = q.blanks.map((b, i) => `<div class="field" id="f${i}"><label for="b${i}">${b.label || `(${i + 1})`}</label><input id="b${i}" class="mono" value="${esc((saved || [])[i] || "")}" autocomplete="off" ${ro ? "readonly" : ""}></div>`).join("");
  } else if (q.kind === "order") {
    body = `<p class="crumb">לחצו על האפשרויות לפי הסדר הנכון. לחיצה על ✕ מוציאה אפשרות ממקומה.</p><div class="slots" id="slots"></div><div class="bank" id="bank"></div>`;
  } else {
    const big = self || q.pool;
    body = `<div class="field" id="f0"><label for="t0">${q.pool ? `התשובה (${q.need} פריטים, כל אחד בשורה)` : "התשובה שלך"}</label>${big ? `<textarea id="t0" ${ro ? "readonly" : ""}>${esc(saved || "")}</textarea>` : `<input id="t0" class="${q.kind === "number" || /^[01*\s-]+$/.test(q.answer || "") ? "mono" : ""}" value="${esc(saved || "")}" autocomplete="off" ${q.kind === "number" ? 'inputmode="numeric"' : ""} ${ro ? "readonly" : ""}>`}</div>`;
  }
  ide.innerHTML = `<div class="answer">${body}
    <div class="act">${ro ? "" : `<button class="btn go" id="submit">${S.mode === "exam" ? "שמירת התשובה" : "הגשת התשובה"}</button>${S.mode === "practice" && !stOf(q)?.sub ? `<button class="ghost" id="peek">להציג פתרון בלי להגיש</button>` : ""}`}</div>
    <div id="msg" role="status"></div><div id="self"></div></div><div class="sols" id="sols" hidden></div>`;

  // input handling
  const read = () => {
    if (q.kind === "mc" || q.kind === "multi") return [...ide.querySelectorAll("input[name=opt]:checked")].map(x => +x.value);
    if (q.kind === "blanks") return q.blanks.map((_, i) => $("b" + i).value);
    if (q.kind === "order") return order.slice();
    return $("t0").value;
  };
  let order = q.kind === "order" ? (saved || []) : null;
  const drawOrder = () => {
    if (q.kind !== "order") return;
    const slots = q.order.length;
    $("slots").innerHTML = Array.from({ length: slots }, (_, i) => { const it = order[i]; return `<div class="slot ${it !== undefined ? "full" : ""}" data-i="${i}"><span>${it !== undefined ? q.items[it] : '<span class="crumb">ריק</span>'}</span>${it !== undefined && !ro ? `<button data-rm="${i}" aria-label="הוצאה">✕</button>` : "<span></span>"}</div>`; }).join("");
    $("bank").innerHTML = q.items.map((it, i) => `<button data-add="${i}" ${order.includes(i) || ro ? "disabled" : ""}>${it}</button>`).join("");
  };
  drawOrder();
  if (q.kind === "order" && !ro) {
    $("bank").onclick = ev => { const b = ev.target.closest("button[data-add]"); if (!b || order.length >= q.order.length) return; order.push(+b.dataset.add); store.set(key, JSON.stringify(order)); drawOrder(); };
    $("slots").onclick = ev => { const b = ev.target.closest("button[data-rm]"); if (!b) return; order.splice(+b.dataset.rm, 1); store.set(key, JSON.stringify(order)); drawOrder(); };
  }
  if (!ro) ide.querySelector(".answer").addEventListener("input", () => {
    const v = read(); store.set(key, typeof v === "string" ? v : JSON.stringify(v));
    if (q.kind === "mc" || q.kind === "multi") ide.querySelectorAll(".choice").forEach(l => l.classList.toggle("on", l.querySelector("input").checked));
  });
  if (q.kind !== "mc" && q.kind !== "multi" && q.kind !== "blanks" && q.kind !== "order" && saved !== null && typeof saved !== "string") { /* text saved as JSON string */ }
  const t0 = $("t0"); if (t0 && saved === null) { const raw = store.get(key); if (raw !== null) t0.value = raw; }

  if ($("submit")) $("submit").onclick = () => {
    const v = read();
    store.set(key, typeof v === "string" ? v : JSON.stringify(v));
    const frac = grade(q, v);
    if (self && S.mode !== "exam") { saveState(q, 0, { pending: true }); afterSubmit(q, 0); return; }
    saveState(q, frac);
    afterSubmit(q, frac);
  };
  if ($("peek")) $("peek").onclick = () => showSolutions(q, true);
}
function grade(q, v) {
  if (q.kind === "multi") {
    // partial credit: each correct option chosen adds 1/(#correct), each wrong option chosen subtracts the same, never below 0
    const a = new Set(v || []), b = new Set(q.correct);
    const good = [...a].filter(x => b.has(x)).length, bad = a.size - good;
    const f = (good - bad) / b.size;
    return Math.max(0, Math.round(f * 1000) / 1000);
  }
  if (q.kind === "mc") { const a = new Set(v), b = new Set(q.correct); return a.size === b.size && [...a].every(x => b.has(x)) ? 1 : 0; }
  if (q.kind === "blanks") { const ok = q.blanks.filter((b, i) => matchOne(v[i], b.answer, b.alt, b.pattern)).length; return ok / q.blanks.length; }
  if (q.kind === "order") return q.order.length === v.length && q.order.every((x, i) => x === v[i]) ? 1 : 0;
  if (q.kind === "number") return matchOne(v, q.answer, q.alt, q.pattern) ? 1 : 0;
  if (isSelfGraded(q)) return 0;
  return gradeText(q, v);
}
function selfGrade(q) {
  const box = $("self");
  box.innerHTML = `<div class="selfgrade"><span>אחרי שקראתם את הפתרון: האם צדקתם?</span><button class="btn" data-f="1">צדקתי</button><button class="btn" data-f="0.5">חלקית</button><button class="btn" data-f="0">טעיתי</button></div>`;
  box.onclick = ev => { const b = ev.target.closest("button[data-f]"); if (!b) return; const f = +b.dataset.f; saveState(q, f, { self: f }); box.innerHTML = ""; msgBox($("msg"), f >= 1 ? "סומן כנכון" : f > 0 ? "סומן כנכון חלקית" : "סומן כשגוי", f >= 1 ? "ok" : "bad"); };
}

function markAnswer(q) {
  const key = K(ns(), S.id, q.n, "ans");
  const raw = store.get(key); let v = null; try { v = raw === null ? null : JSON.parse(raw); } catch (e) { v = raw; }
  if (q.kind === "mc" || q.kind === "multi") {
    document.querySelectorAll(".choice").forEach((l, i) => { if (q.correct.includes(i)) l.classList.add("right"); else if (l.querySelector("input").checked) l.classList.add("wrong"); });
  } else if (q.kind === "blanks") {
    q.blanks.forEach((b, i) => { const f = $("f" + i); if (!f) return; const ok = matchOne($("b" + i).value, b.answer, b.alt, b.pattern); f.classList.toggle("right", ok); f.classList.toggle("wrong", !ok); if (!ok && !f.querySelector(".want")) f.insertAdjacentHTML("beforeend", `<span class="want">התשובה: <code>${esc(b.answer)}</code></span>`); });
  } else if (q.kind === "order") {
    document.querySelectorAll(".slot").forEach((s, i) => { const want = q.order[i]; const got = (v || [])[i]; s.classList.add(got === want ? "right" : "wrong"); if (got !== want) s.insertAdjacentHTML("beforeend", ""); });
  } else if (!isSelfGraded(q) && $("f0")) {
    const ok = gradeText(q, $("t0").value) >= 1 || (q.kind === "number" && matchOne($("t0").value, q.answer, q.alt, q.pattern));
    $("f0").classList.toggle("right", ok); $("f0").classList.toggle("wrong", !ok);
  }
}

function answerKeyHtml(q) {
  if (q.kind === "mc" || q.kind === "multi") return `<p><b>התשובה הנכונה:</b> ${q.correct.map(i => HEB[i] + ".").join(", ")}</p>`;
  if (q.kind === "blanks") return `<p><b>התשובות:</b></p><ul>${q.blanks.map(b => `<li>${b.label || ""} <code>${esc(b.answer)}</code>${b.alt && b.alt.length ? ` (מתקבל גם: ${b.alt.map(esc).join(", ")})` : ""}</li>`).join("")}</ul>`;
  if (q.kind === "order") return `<p><b>הסדר הנכון:</b></p><ol>${q.order.map(i => `<li>${q.items[i]}</li>`).join("")}</ol>`;
  if (q.kind === "number" || q.kind === "text") {
    if (q.pool) return `<p><b>תשובות אפשריות</b> (כל ${q.need} מהן): ${q.pool.map(x => `<code>${esc(x)}</code>`).join(" ")}</p>`;
    const a = String(q.answer ?? "");
    return a.includes("\n") || a.length > 60 ? `<p><b>תשובה לדוגמה:</b></p><pre dir="auto">${esc(a)}</pre>` : `<p><b>התשובה:</b> <code>${esc(a)}</code>${q.alt && q.alt.length ? ` (מתקבל גם: ${q.alt.slice(0, 6).map(esc).join(", ")}${q.alt.length > 6 ? "…" : ""})` : ""}</p>`;
  }
  return "";
}

const FULL_LABELS = /^(התשובה[^:]{0,30}|למה האפשרויות האחרות שגויות|למה[^:]{0,40}|איך הפתרון עובד[^:]{0,30}|מה הטסטים בודקים|הערה|טבלת האמת|טבלה|בדיקה|דוגמה[^:]{0,30}|יחד):\s*(.*)$/;
/* "a=0,b=1 → x; a=1,b=0 → y; ..." (3+ items) becomes a real table */
function truthTable(text) {
  const parts = text.split(/;\s*\u200f?\s*/);
  if (parts.length < 3) return null;
  let pre = "", post = "";
  const first = parts[0], ci = first.lastIndexOf(": ");
  if (!/→/.test(first.slice(ci + 1))) return null;
  if (ci >= 0 && /[\u0590-\u05FF]/.test(first.slice(0, ci))) { pre = first.slice(0, ci + 1); parts[0] = first.slice(ci + 2); }
  const last = parts[parts.length - 1], m = last.match(/^(.*?)(\.\s+(?=[\u0590-\u05FF]).*|\.\s*)$/);
  if (m) { parts[parts.length - 1] = m[1]; post = m[2].replace(/^\.\s*/, ""); }
  const rows = parts.map(x => x.split("→").map(y => y.trim()));
  const okL = l => /^\(\s*[\d\s,]+\)$/.test(l) || /^[A-Za-z]\w*\s*=\s*-?\w{1,6}(\s*,\s*[A-Za-z]\w*\s*=\s*-?\w{1,6})*$/.test(l) || /^[01]+$/.test(l);
  if (rows.some(r => r.length !== 2 || !r[0] || !r[1] || !okL(r[0]) || r[1].length > 40 || /[\u0590-\u05FF]/.test(r[1]))) return null;
  const kv = rows.map(([l]) => l.split(/\s*,\s*/).map(x => x.split("=").map(y => y.trim())));
  const named = kv.every(r => r.every(x => x.length === 2 && /^[A-Za-z]\w*$/.test(x[0]))) && kv.every(r => r.map(x => x[0]).join() === kv[0].map(x => x[0]).join());
  const head = named ? kv[0].map(x => x[0]) : ["קלט"];
  const body = rows.map(([l, r], i) => `<tr>${(named ? kv[i].map(x => x[1]) : [l]).map(v => `<td>${esc(v)}</td>`).join("")}<td class="out">${esc(r)}</td></tr>`).join("");
  return `${pre ? `<p>${esc(pre)}</p>` : ""}<table class="tt2"><thead><tr>${head.map(h => `<th>${esc(h)}</th>`).join("")}<th>תוצאה</th></tr></thead><tbody>${body}</tbody></table>${post ? `<p>${esc(post)}</p>` : ""}`;
}
function para(t) { return truthTable(t) || `<p>${esc(t)}</p>`; }
function testsCards(t) {
  const i = t.search(/נסתרים|הנסתרים/), j = t.search(/גלויים|הגלויים/);
  if (i < 0 || j < 0 || j > i) return null;
  const vis = t.slice(j, i).replace(/^ה?גלויים:?\s*/, "").replace(/[;.,\s]+$/, "").replace(/\s+ו־?$/, "");
  const hid = t.slice(i).replace(/^ה?נסתרים:?\s*/, "").replace(/[.\s]+$/, "");
  const pre = t.slice(0, j).replace(/[:\s]+$/, "");
  return `${pre ? `<p>${esc(pre)}</p>` : ""}<div class="tcards"><div><b>גלויים</b><p>${esc(vis)}</p></div><div><b>נסתרים</b><p>${esc(hid)}</p></div></div>`;
}
function fullHtml(t) {
  const out = []; let sec = null, list = null;
  const closeList = () => { if (list) { sec.body.push(`<${list.tag} class="${list.cls}">${list.items.join("")}</${list.tag}>`); list = null; } };
  const open = (label) => { closeList(); if (sec) out.push(sec); sec = { label, body: [] }; };
  open("");
  for (const raw of t.split("\n")) {
    const l = raw.trim(); if (!l) continue;
    const m = l.match(FULL_LABELS);
    if (m) {
      open(m[1].trim());
      if (m[2]) sec.body.push(/^מה הטסטים/.test(sec.label) ? (testsCards(m[2]) || para(m[2])) : para(m[2]));
      continue;
    }
    const num = l.match(/^(\d+(?:-\d+)?)[.)]\s+(.*)$/), bul = l.match(/^[-•]\s+(.*)$/);
    if (num || bul) {
      const tag = num ? "ol" : "ul", cls = num ? "steps" : "pts";
      if (!list || list.tag !== tag) { closeList(); list = { tag, cls, items: [] }; }
      const txt = (num ? num[2] : bul[1]);
      const lm = txt.match(/^([^:]{1,40}):\s+(.*)$/);
      list.items.push(`<li${num ? ` data-n="${num[1]}"` : ""}>${lm && /[\u0590-\u05FF]/.test(lm[1]) ? `<b>${esc(lm[1])}:</b> ${truthTable(lm[2]) || esc(lm[2])}` : (truthTable(txt) || esc(txt))}</li>`);
      continue;
    }
    closeList(); sec.body.push(para(l));
  }
  closeList(); out.push(sec);
  return out.filter(x => x.body.length || x.label).map(x => {
    const ans = /^התשובה/.test(x.label);
    return `<div class="fsec${ans ? " ans" : ""}${/^מה הטסטים/.test(x.label) ? " tests" : ""}">${x.label ? `<h3>${esc(x.label)}</h3>` : ""}${x.body.join("")}</div>`;
  }).join("");
}
function solsHtml(q, withKey) {
  const s = q.sol || {}, out = [];
  if (withKey && q.kind !== "code") { const k = answerKeyHtml(q); if (k && !(q.incomplete && !q.answer && !q.correct)) out.push(`<div class="sol"><h2>התשובה</h2>${k}</div>`); }
  const lang = q.lang || "";
  const block = (cls, title, tag, o, vd) => `<div class="sol ${cls}"><h2>${title}${vd ? `<span class="vd ${vd}">${{ correct: "נכונה", partial: "נכונה חלקית", incorrect: "שגויה" }[vd] || ""}</span>` : ""}</h2>${tag ? `<p class="tag">${tag}</p>` : ""}${o.html ? `<div class="html">${o.html}</div>` : ""}${o.code ? `<pre>${paint(o.code, lang)}</pre>` : ""}${o.passes ? `<p class="tag">בסימולטור: ${esc(o.passes)} טסטים עברו</p>` : ""}</div>`;
  if (s.lecturer && (s.lecturer.code || s.lecturer.html)) out.push(block("", "פתרון המרצה", "מתוך הקובץ שפורסם", s.lecturer));
  if (s.student && (s.student.code || s.student.html)) out.push(block("stu", "תשובת סטודנט", "מהמבחן שנסרק, כפי שנבדק אז", s.student, s.student.verdict));
  if (s.mine && (s.mine.code || s.mine.html)) out.push(block("mine", "פתרון של Claude", "בעירבון מוגבל: נכתב על ידי Claude כי לא היה פתרון מלא ונכון בקובץ" + (s.mine.note && s.mine.note !== "בעירבון מוגבל" ? ` · ${esc(s.mine.note)}` : ""), s.mine));
  if (q.explain) out.push(`<div class="sol"><h2>הרעיון בקצרה</h2><div class="html expl">${q.explain}</div></div>`);
  if (q.full) out.push(`<details class="sol full" open><summary>הסבר מלא, צעד אחר צעד</summary><div class="fullx">${fullHtml(q.full)}</div></details>`);
  return out.join("") || `<p class="crumb">אין פתרון בקובץ לשאלה הזאת.</p>`;
}
function offerSolutions(q) {
  const box = $("sols"); if (!box || S.mode !== "practice") return;
  box.innerHTML = `<div class="reveal"><button class="btn" id="reveal">הצגת הפתרון</button></div>`; box.hidden = false;
  $("reveal").onclick = () => showSolutions(q, true);
}
function showSolutions(q, scroll) {
  const box = $("sols"); if (!box || S.mode === "exam") return;
  box.innerHTML = (S.mode === "practice" ? `<div class="reveal"><button class="ghost" id="hide">הסתרת הפתרון</button></div>` : "") + solsHtml(q, true); box.hidden = false;
  if ($("hide")) $("hide").onclick = () => { document.querySelectorAll(".choice,.field,.slot").forEach(x => x.classList.remove("right", "wrong")); document.querySelectorAll(".want").forEach(x => x.remove()); $("self") && ($("self").innerHTML = ""); offerSolutions(q); };
  if (q.kind !== "code") markAnswer(q);
  const st = stOf(q);
  if (st && st.pending && st.self === undefined && S.mode === "practice") selfGrade(q);
  if (scroll) box.scrollIntoView({ behavior: RM ? "auto" : "smooth", block: "start" });
}

/* ---------- start screen & full exam ---------- */
function showStart(pref) {
  const q = qs(), gq = q.filter(gradable);
  const pick = { m: pref || "practice" };
  const hist = store.json(`n2t:hist:${S.id}`, []);
  const segs = gq.map(x => { const st = store.json(K("p", S.id, x.n, "st"), null); const cls = st && st.sub ? (st.frac >= 1 ? "g" : "b") : store.get(K("p", S.id, x.n, "ans")) !== null ? "w" : ""; return `<i style="--w:${x.points || 6}" class="${cls}" title="שאלה ${x.n}"></i>`; }).join("");
  const sub = gq.filter(x => store.json(K("p", S.id, x.n, "st"), null)?.sub).length;
  const ok = gq.filter(x => { const st = store.json(K("p", S.id, x.n, "st"), null); return st?.sub && st.frac >= 1; }).length;
  const pts = gq.reduce((a, x) => a + (x.points || 0), 0);
  const ov = document.createElement("div"); ov.className = "start"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
  ov.innerHTML = `<div class="card">
    <div><div class="crumb">${esc(S.c.lecturer)}</div><h2>${esc(examTitle(S.c))}</h2></div>
    <div class="facts"><span>${q.length} שאלות</span>${pts ? `<span>${pts} נקודות</span>` : ""}${q.some(x => x.sol?.lecturer) ? "<span>פתרונות מרצה</span>" : ""}${q.some(x => x.kind === "code") ? "<span>טסטים בסימולטור</span>" : ""}${HAS_CHEAT ? "<span>דף עזר רשמי</span>" : ""}${S.c.scanned ? "<span>שאלות מתוך סריקה</span>" : ""}</div>
    <div class="prog"><h3>ההתקדמות שלך במבחן הזה</h3><div class="segs">${segs}</div>
      <p>${sub ? `הגשת ${sub} מתוך ${gq.length} שאלות (${Math.round(100 * sub / gq.length)}%), ${ok} מהן נכונות.` : "עוד לא הגשת אף שאלה במבחן הזה."}</p>
      <p>${hist.length ? `${hist.length >= 2 ? `עשית את המבחן הזה ${hist.length} פעמים במצב מבחן מלא. ` : ""}ציונים אחרונים: ${hist.slice(-3).map(h => `${Math.round(h.score)}/${h.max}`).join(", ")}` : "עוד לא עשית את המבחן הזה במצב מבחן מלא."}</p></div>
    <div class="pick"><h3>איך לפתור?</h3><div class="opts">
      <button class="opt" data-m="practice" aria-pressed="${pick.m === "practice"}"><b>תרגול חופשי</b><span>עוברים בין שאלות כרצונך, מריצים טסטים, ופותחים את הפתרון בלחיצה מתי שרוצים.</span></button>
      <button class="opt" data-m="exam" aria-pressed="${pick.m === "exam"}"><b>מבחן מלא</b><span>כמו במבחן האמיתי: טיימר, דף העזר של הקורס, בשאלות קוד רק Precheck שבודק קומפילציה, וציון ופתרונות בסוף. מתחילים מדף נקי.</span>
        <span class="mins" role="radiogroup" aria-label="זמן המבחן">${[[0, "שעתיים"], [25, "תוספת 25%: 2:30"], [50, "תוספת 50%: 3:00"]].map(([e, t]) => `<label class="ext"><input type="radio" name="ext" value="${e}"${(+store.get("n2t:ext") || 0) === e ? " checked" : ""}> ${t}</label>`).join("")}</span></button>
    </div></div>
    <div class="go2"><button class="btn go" id="begin">התחלה</button><a class="ghost" href="#/">חזרה לרשימת המבחנים</a></div></div>`;
  document.body.append(ov);
  ov.querySelector(".opts").addEventListener("click", ev => { const b = ev.target.closest(".opt"); if (!b || ev.target.id === "mins") return; pick.m = b.dataset.m; ov.querySelectorAll(".opt").forEach(x => x.setAttribute("aria-pressed", x === b)); });
  ov.querySelector("#begin").onclick = () => {
    const ext = +(ov.querySelector('input[name="ext"]:checked')?.value || 0); store.set("n2t:ext", ext); const mins = 120 * (1 + ext / 100);
    ov.remove();
    if (pick.m === "exam") beginExam(mins); else { S.mode = "practice"; stopTimer(); renderExamShell(); }
  };
  ov.querySelector("a.ghost").onclick = () => ov.remove();
  ov.querySelector("#begin").focus();
}
function beginExam(mins) {
  for (const k of store.keys(`n2t:x:${S.id}:`)) store.del(k);
  S.att = { start: Date.now(), mins, done: false };
  store.set(`n2t:att:${S.id}`, JSON.stringify(S.att));
  S.mode = "exam"; S.n = HAS_CHEAT ? 0 : qs()[0].n; renderExamShell(); startTimer();
}
function startTimer() {
  stopTimer();
  const att = S.att || store.json(`n2t:att:${S.id}`, null); if (!att) return;
  const lim = att.mins * 60e3;
  const f = () => {
    const t = $("timer"); if (!t || S.mode !== "exam") { stopTimer(); return; }
    const s = Math.max(0, Math.round((lim - (Date.now() - att.start)) / 1000));
    t.textContent = Math.floor(s / 3600) + ":" + String(Math.floor(s / 60) % 60).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
    if (s <= 0) { stopTimer(); finishExam(true); }
  };
  f(); timerId = setInterval(f, 1000);
}
// practice: submit every answered question that wasn't submitted yet
async function submitAll() {
  const todo = qs().filter(gradable).filter(q => !stOf(q)?.sub && store.get(K("p", S.id, q.n, "ans")) !== null);
  if (!todo.length) { await ask("אין שאלות שענית עליהן ועוד לא הגשת.", "הבנתי", null); return; }
  if (!(await ask(`להגיש עכשיו ${todo.length} שאלות שענית עליהן ועוד לא הגשת?`, "הגשה", "ביטול"))) return;
  let ok = 0, part = 0, self = 0;
  for (const q of todo) {
    const ans = store.get(K("p", S.id, q.n, "ans"));
    if (isSelfGraded(q)) { saveState(q, 0, { pending: true }); self++; continue; }
    let frac = 0;
    if (q.kind === "code") { const r = []; for (const t of q.code.tests) { try { const o = await runOne(q, ans, t); r.push(o.ok && cmpOut(o.log, t).pass); } catch (e) { r.push(false); } } frac = r.filter(x => x).length / r.length; saveState(q, frac, { n: q.code.tests.length }); }
    else { let v = ans; if (q.kind === "mc" || q.kind === "multi" || q.kind === "blanks" || q.kind === "order") { try { v = JSON.parse(ans); } catch (e) {} } frac = grade(q, v); saveState(q, frac); }
    if (frac >= 1) ok++; else if (frac > 0) part++;
  }
  renderQuestion();
  const n = todo.length - self;
  await ask(`הוגשו ${todo.length} שאלות.${n ? ` ${ok} מתוך ${n} נכונות${part ? `, ${part} נכונות חלקית` : ""}.` : ""}${self ? ` ${self} שאלות פתוחות מחכות שתשוו לפתרון ותסמנו אם צדקתם.` : ""} הפתרונות נפתחים בכל שאלה בלחיצה על "הצגת הפתרון".`, "הבנתי", null);
}

async function finishExam(timeUp) {
  stopTimer();
  const gq = qs().filter(gradable);
  // code answers saved but never "saved" with the button: grade them now
  for (const q of gq) {
    const st = store.json(K("x", S.id, q.n, "st"), null), ans = store.get(K("x", S.id, q.n, "ans"));
    if (st || ans === null) continue;
    let frac = 0;
    if (q.kind === "code") { const r = await (async () => { const res = []; for (const t of q.code.tests) { try { const o = await runOne(q, ans, t); res.push(o.ok && cmpOut(o.log, t).pass); } catch (e) { res.push(false); } } return res; })(); frac = r.filter(x => x).length / r.length; }
    else { let v = ans; try { v = JSON.parse(ans); } catch (e) {} frac = grade(q, v); }
    store.set(K("x", S.id, q.n, "st"), JSON.stringify({ sub: true, frac, auto: true }));
  }
  const rows = gq.map(q => { const st = store.json(K("x", S.id, q.n, "st"), null); const self = isSelfGraded(q); return { q, frac: st?.frac || 0, self, sub: !!st }; });
  const max = gq.reduce((a, q) => a + (q.points || 0), 0);
  const selfMax = rows.filter(r => r.self).reduce((a, r) => a + (r.q.points || 0), 0);
  const score = rows.filter(r => !r.self).reduce((a, r) => a + r.frac * (r.q.points || 0), 0);
  const att = store.json(`n2t:att:${S.id}`, {}) || {};
  att.done = true; store.set(`n2t:att:${S.id}`, JSON.stringify(att));
  const hist = store.json(`n2t:hist:${S.id}`, []); hist.push({ score, max, at: Date.now(), mins: att.mins, used: Math.round((Date.now() - (att.start || Date.now())) / 60000) }); store.set(`n2t:hist:${S.id}`, JSON.stringify(hist));
  S.mode = "review"; renderExamShell();
  const ov = document.createElement("div"); ov.className = "start results"; ov.setAttribute("role", "dialog");
  ov.innerHTML = `<div class="card"><div><div class="crumb">${esc(S.c.lecturer)} · ${esc(examTitle(S.c))}</div><h2>${timeUp ? "הזמן נגמר" : "סיימת את המבחן"}</h2></div>
    <div><span class="big">${Math.round(score)}</span> <span class="crumb">מתוך ${max - selfMax}${selfMax ? ` נקודות שנבדקו אוטומטית. עוד ${selfMax} נקודות בשאלות פתוחות שתבדקו מול הפתרון.` : " נקודות"}</span></div>
    <table><thead><tr><th>שאלה</th><th>נושא</th><th>ניקוד</th></tr></thead><tbody>${rows.map(r => `<tr><td>${r.q.n}</td><td>${esc(r.q.topic)}</td><td>${r.self ? "פתוחה" : r.sub ? `${Math.round(r.frac * (r.q.points || 0) * 10) / 10}/${r.q.points}` : `0/${r.q.points} (לא נענתה)`}</td></tr>`).join("")}</tbody></table>
    <div class="go2"><button class="btn go" id="rev">מעבר על התשובות והפתרונות</button><a class="ghost" href="#/">לרשימת המבחנים</a></div></div>`;
  document.body.append(ov);
  ov.querySelector("#rev").onclick = () => { ov.remove(); go(qs()[0].n); };
  ov.querySelector("a").onclick = () => ov.remove();
}

/* ---------- bidi: keep English, code and formulas readable inside Hebrew text ---------- */
const HEB_RE = /[\u0590-\u05FF]/;
const LAT = "A-Za-z0-9\u00C0-\u024F";
const SYM = "\u0300-\u036f\u00AF\u00B2\u00B3\u00B9\u2070-\u209F\u2190-\u21FF\u2200-\u22FF\u00B7\u00D7\u00AC\u2032";
const LTR_RUN = new RegExp(`[${LAT}(\\[¬"'${SYM}][${LAT}${SYM}\\s()\\[\\]{}=+\\-*/<>!&|^~.,;:'"_@#$%?]*`, "g");
const HAS_LAT = new RegExp(`[${LAT}]`);
const SKIP_SEL = ".cheat,table.tt2,textarea,input,button,select,pre,code,kbd,script,style,svg,math,.code,.ltr,.badge,.tab,[dir=ltr],.tt table,.io,.acpop,.gut";
const BLOCK_TAGS = new Set("P LI TD TH DD DT H1 H2 H3 H4 H5 H6 SUMMARY LABEL DIV SECTION ASIDE BLOCKQUOTE FIGCAPTION".split(" "));
const INLINE_BOUNDARY = new Set("BR IMG TABLE UL OL PRE DETAILS".split(" "));
const cnt = (str, c) => str.split(c).length - 1;
function trimRun(t) {
  let lead = "", trail = "";
  const tr = () => { const m = t.match(/[\s.,;:]+$/); if (m) { trail = m[0] + trail; t = t.slice(0, -m[0].length); } };
  tr();
  while (t.endsWith(")") && cnt(t, ")") > cnt(t, "(")) { trail = ")" + trail; t = t.slice(0, -1); tr(); }
  const ml = t.match(/^\s+/); if (ml) { lead = ml[0]; t = t.slice(ml[0].length); }
  while (t.startsWith("(") && cnt(t, "(") > cnt(t, ")")) { lead += "("; t = t.slice(1); }
  let rest = "";
  while (cnt(t, "(") > cnt(t, ")")) { const i = t.lastIndexOf("("); rest = t.slice(i) + trail + rest; trail = ""; t = t.slice(0, i); tr(); }
  return [lead, t, trail, rest];
}
function splitRuns(txt, parts) {
  let last = 0, found = false;
  txt.replace(LTR_RUN, (run, at) => {
    const [lead, core, trail, rest] = trimRun(run);
    if (!core && !rest) return run;
    found = true;
    parts.push([txt.slice(last, at) + lead, false]);
    if (core) {
      const segs = core.split(/(,\s+)/);
      if (segs.length > 1 && !core.includes("(") && !segs.filter((x, i) => i % 2 === 0).every(x => x.includes("="))) segs.forEach((x, i) => parts.push([x, i % 2 === 0 ? true : "sep"]));
      else parts.push([core, true]);
    }
    parts.push([trail, false]);
    if (rest) { parts.push(["(", false]); splitRuns(rest.slice(1), parts); }
    last = at + run.length; return run;
  });
  if (!found) return false;
  parts.push([txt.slice(last), false]);
  return true;
}
const isLtrEl = n => n.nodeType === 1 && !BLOCK_TAGS.has(n.tagName) && !INLINE_BOUNDARY.has(n.tagName) && !HEB_RE.test(n.textContent) && (HAS_LAT.test(n.textContent) || n.matches(".ltr"));
function wrapGroup(nodes) {
  if (!nodes.length) return;
  if (nodes.length === 1 && nodes[0].nodeType === 1 && nodes[0].matches(".ltr, code, kbd")) return;
  const text = nodes.map(n => n.textContent).join("");
  if (!/[A-Za-z\u00C0-\u024F]/.test(text) && !/[=→←⋅·+*<>⊕∧∨]/.test(text)) return;
  if (!/[A-Za-z\u00C0-\u024F]/.test(text) && text.trim().length < 3) return;
  const el = document.createElement("span"); el.dir = "ltr";
  const SPLIT = /(?<=;)\s+|\s+\/\s+|(?<=[.;])\s+(?=[A-Za-z0-9(*])/;
  const lines = text.split(SPLIT).filter(Boolean);
  const long = (lines.length > 1 && (text.length >= 40 && /;\s/.test(text) || text.length >= 60) || text.length >= 70) && nodes.every(n => n.nodeType === 3);
  el.className = long ? "ltr blk" : "ltr";
  if (!long && nodes[0].parentElement && nodes[0].parentElement.closest(".sol")) {
    if (/[⋅·⊕∧∨̄̅]/.test(text) || /^[a-z]$/.test(text.trim())) el.classList.add("mth");
    else if (text.length <= 32) el.classList.add("pill");
  }
  nodes[0].before(el);
  if (long) { lines.forEach((ln, i) => { if (i) el.append(document.createElement("br")); el.append(ln); }); nodes.forEach(n => n.remove()); }
  else el.append(...nodes);
}
function processInline(parent) {
  // split direct text children into neutral text and LTR-candidate text nodes
  for (const n of [...parent.childNodes]) {
    if (n.nodeType !== 3 || !/[A-Za-z0-9\u00C0-\u024F\u2200-\u22FF]/.test(n.nodeValue)) continue;
    const parts = [];
    if (!splitRuns(n.nodeValue, parts)) continue;
    const frag = document.createDocumentFragment();
    for (const [t, isL] of parts) if (t) { const tn = document.createTextNode(t); if (isL === "sep") tn.__sep = true; else if (isL) tn.__ltr = true; frag.append(tn); }
    n.replaceWith(frag);
  }
  // group consecutive LTR atoms (allowing whitespace or bare operators between them)
  let group = [], pend = [];
  const flush = () => { wrapGroup(group); group = []; pend = []; };
  for (const n of [...parent.childNodes]) {
    if (n.nodeType === 3 && n.__ltr) { group.push(...pend, n); pend = []; continue; }
    if (n.nodeType === 1 && isLtrEl(n) && !n.closest(SKIP_SEL.replace(",.ltr", "")) ) { group.push(...pend, n); pend = []; continue; }
    if (n.nodeType === 1 && n.matches("code,kbd") ) { group.push(...pend, n); pend = []; continue; }
    if (n.nodeType === 3 && group.length && !n.__sep && /^[\s=+\-*⋅·()→,⊕]*$/.test(n.nodeValue) && n.nodeValue.length < 6) { pend.push(n); continue; }
    flush();
    if (n.nodeType === 1 && !BLOCK_TAGS.has(n.tagName) && !n.matches(SKIP_SEL) && HEB_RE.test(n.textContent)) processInline(n);
  }
  flush();
}
function fixBidi(root) {
  if (!root) return;
  const blocks = [root, ...root.querySelectorAll([...BLOCK_TAGS].join(","))].filter(b => !b.closest(SKIP_SEL));
  for (const b of blocks) {
    const hasText = [...b.childNodes].some(n => (n.nodeType === 3 && n.nodeValue.trim()) || (n.nodeType === 1 && !BLOCK_TAGS.has(n.tagName)));
    if (!hasText) continue;
    if (!HEB_RE.test(b.textContent)) { if (HAS_LAT.test(b.textContent) && /^(P|LI|DD|DT|TD|H[1-6]|SUMMARY)$/.test(b.tagName)) b.classList.add("ltrp"); continue; }
    processInline(b);
  }
}
let bidiQueued = false;
new MutationObserver(() => { if (bidiQueued) return; bidiQueued = true; requestAnimationFrame(() => { bidiQueued = false; fixBidi(app); }); }).observe(app, { childList: true, subtree: true });

/* ---------- router ---------- */
function route() {
  document.querySelectorAll(".start").forEach(x => x.remove());
  const h = location.hash.replace(/^#/, "") || "/";
  const [path, query] = h.split("?");
  const params = new URLSearchParams(query || "");
  const parts = path.split("/").filter(Boolean);
  if (parts[0] !== "e") { stopTimer(); S = null; }
  if (!parts.length) return renderHome();
  if (parts[0] === "recurring") return renderRecurring();
  if (parts[0] === "tips") return renderTips();
  if (parts[0] === "help") return renderHelp();
  if (parts[0] === "tricks") return renderTricks();
  if (parts[0] === "feedback") return renderFeedback();
  if (parts[0] === "e" && parts[1]) {
    if (S && S.id === parts[1] && parts[2] && !params.get("m")) { if (+parts[2] !== S.n) { S.n = +parts[2]; renderQuestion(); } return; }
    if (params.get("m") === "p" && S && S.id === parts[1]) { S.mode = "practice"; S.n = +parts[2] || S.n; stopTimer(); renderExamShell(); return; }
    return openExam(parts[1], parts[2] ? +parts[2] : 0, params);
  }
  renderHome();
}
addEventListener("hashchange", route);
document.addEventListener("keydown", e => {
  if (!S) return;
  if (e.key === "Escape" && $("drawer")?.classList.contains("on")) drawer(false);
  if (e.altKey && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
    e.preventDefault(); const i = qs().indexOf(curQ()); const t = qs()[i + (e.key === "ArrowLeft" ? 1 : -1)]; if (t) go(t.n);
  }
});
route();
})();
