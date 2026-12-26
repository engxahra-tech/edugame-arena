// qparse.js — قراءة الأسئلة الملصقة أو المستوردة بعدة صيغ (بدون أي اعتماد على Firebase)
// الصيغ: (1) أسطر: سؤال ثم أ) ب) ج) د) مع * على الصحيح  (2) سطر واحد بفواصل | مع * على الصحيح
//        (3) جدول Excel/Sheets/CSV: سؤال، الصحيحة، خطأ1، خطأ2، خطأ3، تلميح، فئة

const AD = "٠١٢٣٤٥٦٧٨٩";
const LBL = { "أ": 0, "ا": 0, "إ": 0, "ب": 1, "ج": 2, "د": 3, "ه": 4, a: 0, b: 1, c: 2, d: 3, e: 4, 1: 0, 2: 1, 3: 2, 4: 3 };
const lab = s => LBL[String(s).toLowerCase().replace(/[٠-٩]/g, d => AD.indexOf(d))];
const OPT = /^\s*[\(\[]?([أاإبجدهA-Ea-e1-4١-٤])\s*[\)\]\.\-–—:：،]\s*(.*)$/;
const ANS = /^\s*(?:الجواب الصحيح|الإجابة الصحيحة|الاجابة الصحيحة|الجواب|الإجابة|الاجابة|answer|ans)\s*[:：\-]\s*(.+?)\s*$/i;
const HINT = /^\s*(?:تلميح|hint)\s*[:：]\s*(.+?)\s*$/i;
const CAT = /^\s*(?:الفئة|فئة|category|cat)\s*[:：]\s*(.+?)\s*$/i;
const QN1 = /^\s*(?:س\s*)?[\d٠-٩]+\s*[\.\)\-:：]\s*/;
const QN2 = /^\s*(?:السؤال|سؤال|Q)\s*[\d٠-٩]*\s*[:：\.\-]\s*/i;
const MK1 = /^\s*[*✓✔√☑]+\s*/;
const MK2 = /\s*(?:[*✓✔√☑]+|[\(\[]\s*(?:صح|صحيحة|صحيح|correct)\s*[\)\]])\s*$/i;
const mark = t => { let m = 0, s = String(t ?? ""); if (MK1.test(s)) { s = s.replace(MK1, ""); m = 1 } if (MK2.test(s)) { s = s.replace(MK2, ""); m = 1 } return [s.replace(/\s+/g, " ").trim(), m] };
const clean = s => String(s ?? "").replace(/\s+/g, " ").trim();
const hs = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) } return h >>> 0 };

export const LIM = { q: 300, o: 120, h: 80, k: 30 };

const mkItem = x => { x.r = Math.random() * 1e9 | 0; x.base = [...x.o]; x.auto = []; x.marks = x.marks || 0; x.extra = x.extra || 0; return x };

// ---------- CSV
export const CSVP = t => { const l1 = t.split("\n")[0], d = l1.includes("\t") ? "\t" : (l1.split(";").length > l1.split(",").length ? ";" : ","), rows = []; let r = [], c = "", q = 0; for (let i = 0; i < t.length; i++) { const ch = t[i]; if (q) { if (ch == '"') { if (t[i + 1] == '"') { c += '"'; i++ } else q = 0 } else c += ch } else if (ch == '"') q = 1; else if (ch == d) { r.push(c); c = "" } else if (ch == "\n" || ch == "\r") { if (ch == "\r" && t[i + 1] == "\n") i++; r.push(c); c = ""; rows.push(r); r = [] } else c += ch } if (c || r.length) { r.push(c); rows.push(r) } return rows };

// ---------- جدول
function row2item(r) {
  const f = [0, 1, 2, 3, 4, 5, 6].map(i => clean(r[i]));
  if (!f[0]) return null;
  const cells = f.slice(1, 5).map(mark), starred = cells.some(x => x[1]);
  let o = [], c = -1, marks = 0;
  if (starred) { cells.forEach(([s, m]) => { if (!s) return; if (m) { marks++; if (c < 0) c = o.length } o.push(s) }) }
  else { o = cells.map(x => x[0]).filter(Boolean); c = cells[0][0] ? 0 : -1 }
  return mkItem({ q: f[0], o, c, marks, h: f[5], k: f[6], classic: !starred });
}
export function rows2items(rows) {
  rows = rows.filter(r => r.some(c => clean(c)));
  if (rows.length && /^(سؤال|السؤال|question|q)$/i.test(clean(rows[0][0]))) rows.shift();
  return rows.map(row2item).filter(Boolean);
}

// ---------- أسطر
function looksLines(t) {
  if (/\t/.test(t)) return false;
  const ls = t.split("\n").filter(l => l.trim());
  const opts = ls.filter(l => OPT.test(mark(l)[0])).length, pipes = ls.filter(l => l.includes("|")).length;
  return opts >= 2 && pipes < ls.length / 2;
}
function parseLines(t) {
  const out = []; let c = null;
  const nw = () => ({ q: "", o: [], c: -1, marks: 0, h: "", k: "", ans: null, extra: 0, classic: false });
  const flush = () => { if (c && (c.q || c.o.length)) out.push(c); c = null };
  for (const raw of t.split("\n")) {
    const line = raw.trim();
    if (!line) { flush(); continue }
    if (!(c && c.q) && line.split("|").length >= 3) { const it = row2item(line.split("|")); if (it) { flush(); out.push(it); continue } }
    c = c || nw();
    let m;
    if ((m = line.match(HINT))) { c.h = m[1]; continue }
    if ((m = line.match(CAT))) { c.k = m[1]; continue }
    if ((m = line.match(ANS)) && c.q) { c.ans = m[1]; continue }
    const [s2, mk] = mark(line), om = s2.match(OPT);
    if (om && c.q) {
      const li = lab(om[1]);
      if (li != null && li >= c.o.length) {
        if (c.o.length < 4) { if (mk) { c.marks++; if (c.c < 0) c.c = c.o.length } c.o.push(clean(om[2])); continue }
        if (!/[\d٠-٩]/.test(om[1])) { c.extra++; continue }
      }
    }
    if (c.o.length) { flush(); c = nw() }
    const first = !c.q, txt = first ? line.replace(QN2, "").replace(QN1, "") : line;
    c.q = clean((c.q ? c.q + " " : "") + txt);
  }
  flush();
  for (const x of out) if (x.ans != null && x.c < 0) {
    const a = clean(x.ans).replace(/[\.\)\]]+$/, ""); let i = a.length <= 2 ? lab(a.replace(/[\(\[]/g, "")) : null;
    if (i == null || i >= x.o.length) i = x.o.findIndex(s => s.toLowerCase() === a.toLowerCase());
    if (i >= 0 && i < x.o.length) x.c = i; else x.badAns = true;
  }
  return out.map(mkItem);
}

// ---------- نقطة الدخول
export function parseAny(t) {
  t = String(t || "").replace(/^﻿/, "").replace(/\r/g, "");
  if (!t.trim()) return [];
  if (looksLines(t)) return parseLines(t);
  const ls = t.split("\n").filter(l => l.trim()), l1 = ls[0];
  const rows = l1.includes("\t") ? ls.map(l => l.split("\t")) : l1.includes("|") ? ls.map(l => l.split("|")) : CSVP(t);
  return rows2items(rows);
}

// ---------- تعبئة الخيارات الناقصة: mode = cat | all | none
export function fill(items, mode) {
  const seen = new Set(), pool = [];
  items.forEach(x => { const a = x.base[x.c]; if (x.c >= 0 && a && !seen.has(a.toLowerCase())) { seen.add(a.toLowerCase()); pool.push({ a, k: x.k, it: x }) } });
  items.forEach(x => {
    x.o = [...x.base].slice(0, 4); x.auto = [];
    if (mode == "none" || x.c < 0 || x.o.length >= 4) return;
    const have = new Set(x.o.map(s => s.toLowerCase()));
    const ord = a => a.sort((p, q) => hs(p.a + "#" + x.r) - hs(q.a + "#" + x.r));
    let cand = pool.filter(p => p.it !== x && !have.has(p.a.toLowerCase()));
    if (mode == "cat" && x.k) cand = [...ord(cand.filter(p => p.k && p.k === x.k)), ...ord(cand.filter(p => !(p.k && p.k === x.k)))]; else cand = ord(cand);
    for (const p of cand) { if (x.o.length >= 4) break; x.auto.push(x.o.length); x.o.push(p.a) }
  });
}

// ---------- فحص عنصر: errs تمنع الاستيراد افتراضياً، warns تنبيه فقط
export function check(x, dupCount = 1) {
  const errs = [], warns = [], f = x.o.filter(Boolean);
  if (!x.q) errs.push("لا يوجد نص للسؤال");
  if (f.length < 2) errs.push("أقل من خيارين");
  else if (x.c < 0 || !x.o[x.c]) errs.push(x.badAns ? "لم أفهم سطر الجواب — اضغط الخيار الصحيح" : "لم تُحدَّد الإجابة الصحيحة — اضغط الخيار الصحيح");
  if (x.marks > 1) warns.push("أكثر من إجابة معلَّمة، اعتُمدت الأولى");
  if (x.extra) warns.push("أكثر من 4 خيارات: أُهمل الزائد");
  if (new Set(f.map(s => s.toLowerCase())).size < f.length) warns.push("خياران متطابقان");
  if (x.q && dupCount > 1) warns.push("سؤال مكرر في هذه الدفعة");
  if (x.q.length > LIM.q || x.o.some(s => s.length > LIM.o) || x.h.length > LIM.h || x.k.length > LIM.k) warns.push("نص طويل سيُقصّ");
  return { errs, warns };
}

// ---------- التحويل إلى بطاقات المحرر
const shuf = a => [...a].sort(() => Math.random() - .5);
export function toCards(items, { shuffle = false, defK = "" } = {}) {
  return items.map(x => {
    let idx = x.o.map((s, i) => i);
    if (x.classic || shuffle) idx = shuf(idx);
    const o = idx.map(i => x.o[i].slice(0, LIM.o)), c = Math.max(0, idx.indexOf(x.c));
    while (o.length < 4) o.push("");
    return { q: x.q.slice(0, LIM.q), h: (x.h || "").slice(0, LIM.h), k: (x.k || defK || "").slice(0, LIM.k), o, c };
  });
}

// ---------- نصوص مساعدة
export const AI_PROMPT = `اكتب لي [10] أسئلة اختيار من متعدد عن: [اكتب الموضوع هنا] للصف: [اكتب الصف هنا].

اكتب كل سؤال بهذا الشكل بالضبط، وبين كل سؤال وآخر سطر فارغ، ولا تكتب أي شرح أو ترقيم إضافي:

ما عاصمة مصر؟
أ) الرياض
ب) القاهرة *
ج) عمّان
د) الرباط
تلميح: أكبر مدن العالم العربي
فئة: جغرافيا

القواعد:
- لكل سؤال 4 خيارات بالضبط.
- ضع علامة * بعد الخيار الصحيح فقط، ونوّع موضع الصحيح بين الأسئلة.
- اجعل الخيارات الخاطئة معقولة ومن نوع الإجابة نفسه.
- لا يزيد السؤال عن 150 حرفاً، ولا الخيار عن 60 حرفاً.
- سطر «تلميح:» وسطر «فئة:» اختياريان (التلميح حتى 80 حرفاً والفئة حتى 30 حرفاً).`;

export const TEMPLATE_ROWS = [
  ["سؤال", "الإجابة الصحيحة", "خطأ 1", "خطأ 2", "خطأ 3", "تلميح", "فئة"],
  ["ما عاصمة مصر؟", "القاهرة", "الرياض", "عمّان", "الرباط", "أكبر مدن العالم العربي", "جغرافيا"],
  ["كم يساوي 7 × 8؟", "56", "54", "48", "63", "", "رياضيات"]
];
