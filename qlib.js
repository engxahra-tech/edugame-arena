// qlib.js — منطق مشترك بين صفحة المعلم وصفحة الطالب (أنواع الأسئلة، التصحيح، الصور، الأصوات، السمات)
// حقول السؤال المحفوظ: q نص · o خيارات (2–4؛ في «كتابة الإجابة» هي الإجابات المقبولة) · c رقم الصحيح
// t نوع: (فارغ) اختيار واحد | m أكثر من إجابة | x كتابة الإجابة · cs أرقام الصحيح في m
// tl ثواني السؤال (5–120، الافتراضي 20) · p النقاط: 0 استطلاع بلا نقاط | 1 عادي | 2 مضاعف
// img صورة السؤال (data URL مصغّرة) · oi صور الخيارات · h تلميح · k فئة

export const COL = ["#e21b3c", "#1368ce", "#d89e00", "#26890c"], SH = ["▲", "◆", "●", "■"];
export const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const LS = { get: k => { try { return localStorage.getItem(k) } catch (e) { return null } }, set: (k, v) => { try { localStorage.setItem(k, v) } catch (e) { } } };
export { LS };

// ---------- التصحيح والنقاط
export const TL = [10, 15, 20, 30, 45, 60, 90, 120];
export const tlOf = q => Math.min(120, Math.max(5, +q.tl || 20));
export const ptsOf = q => q.p === 0 ? 0 : q.p === 2 ? 2 : 1;
export const maskOf = q => (q.t === "m" ? (q.cs && q.cs.length ? q.cs : [q.c]) : [q.c]).reduce((a, i) => a | (1 << i), 0);
export const nrm = s => String(s ?? "").toLowerCase().replace(/[ً-ٰٟـ]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[^\p{L}\p{N}]+/gu, " ").trim();
// null = سؤال بلا نقاط (استطلاع)، true/false = صحيح/خطأ
export const isOk = (q, a) => {
  if (!q || ptsOf(q) === 0) return null;
  if (!a) return false;
  if (q.t === "x") { const s = nrm(a.s); return !!s && q.o.some(o => nrm(o) === s) }
  if (q.t === "m") return a.c === maskOf(q);
  return a.c === q.c;
};
export const award = (q, a, t0) => { if (!isOk(q, a)) return 0; const f = 1 - Math.min(1, Math.max(0, (a.t - t0) / (tlOf(q) * 1000))) / 2; return Math.round(1000 * f) * ptsOf(q) };
export const dist = (q, answers) => {
  if (q.t === "x") return null;
  const d = q.o.map(() => 0);
  answers.forEach(a => { if (!a) return; if (q.t === "m") q.o.forEach((_, j) => { if (a.c & (1 << j)) d[j]++ }); else if (a.c >= 0 && a.c < d.length) d[a.c]++ });
  return d;
};
export const ansText = (q, a) => !a ? "—" : q.t === "x" ? (a.s || "—") : q.t === "m" ? (q.o.filter((_, j) => a.c & (1 << j)).join(" + ") || "—") : (q.o[a.c] ?? "—");
export const okText = q => q.t === "x" ? q.o.join(" / ") : q.t === "m" ? q.o.filter((_, j) => maskOf(q) & (1 << j)).join(" + ") : q.o[q.c];
// صح/خطأ: خياران أحدهما «صح» والآخر «خطأ» (بأي ترتيب) وليس استطلاعاً → يُعرض بقالب صح/خطأ
export const tfIdx = q => { if (!q || !q.o || q.o.length !== 2 || q.t === "m" || q.t === "x" || q.p === 0) return null; const t = q.o.map(o => nrm(o)), a = t.findIndex(x => /^(صح|صحيح|true)$/.test(x)), b = t.findIndex(x => /^(خطا|خاطئ|خطأ|غلط|false)$/.test(x)); return a >= 0 && b >= 0 && a !== b ? { t: a, f: b } : null };
export const kindName = q => ptsOf(q) === 0 ? "استطلاع" : q.t === "m" ? "أكثر من إجابة" : q.t === "x" ? "كتابة الإجابة" : q.o.length === 2 ? (q.o.every(o => /^(صح|صحيح|خطا|خطأ|خاطئ|true|false)$/i.test(nrm(o).replace(/ا$/, "ا"))) || (nrm(q.o[0]) === "صح" && nrm(q.o[1]) === "خطا") ? "صح أم خطأ" : "خياران") : "اختيار من متعدد";
// يزيل الصور من نسخة التقارير (تبقى خفيفة)
export const lite = q => { const { img, oi, ...r } = q; return r };

// ---------- الصور: تصغير ثم تحويل إلى data URL
export async function toImg(file, { max = 480, bytes = 60000 } = {}) {
  const url = URL.createObjectURL(file);
  try {
    const im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error("img")); i.src = url });
    const k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight));
    let w = Math.max(1, Math.round(im.naturalWidth * k)), h = Math.max(1, Math.round(im.naturalHeight * k)), q = .82, out = "";
    const c = document.createElement("canvas");
    for (let i = 0; i < 10; i++) {
      c.width = w; c.height = h;
      const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.drawImage(im, 0, 0, w, h);
      out = c.toDataURL("image/webp", q);
      if (!out.startsWith("data:image/webp")) out = c.toDataURL("image/jpeg", q);
      if (out.length * .75 <= bytes) break;
      if (q > .5) q -= .12; else { w = Math.max(1, Math.round(w * .85)); h = Math.max(1, Math.round(h * .85)) }
    }
    return out;
  } finally { URL.revokeObjectURL(url) }
}
export const imgFromClip = e => { const it = [...((e.clipboardData || {}).items || [])].find(i => i.kind === "file" && /^image\//.test(i.type)); return it ? it.getAsFile() : null };

// ---------- الأصوات (هادئة؛ تُكتم من زر 🔊)
let ac;
export const fx = { on: () => LS.get("qa_snd") !== "0", setOn(v) { LS.set("qa_snd", v ? "1" : "0"); if (!v) music(false) }, musicOn: () => LS.get("qa_mus") === "1" };
function tone(f, d = .12, t = "sine", v = .05, dl = 0) {
  if (!fx.on()) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume();
    const o = ac.createOscillator(), g = ac.createGain(), t0 = ac.currentTime + dl;
    o.type = t; o.frequency.value = f; g.gain.setValueAtTime(.0001, t0); g.gain.linearRampToValueAtTime(v, t0 + .015); g.gain.exponentialRampToValueAtTime(.0001, t0 + d);
    o.connect(g); g.connect(ac.destination); o.start(t0); o.stop(t0 + d + .03);
  } catch (e) { }
}
export const sfx = {
  tick: () => tone(880, .05, "sine", .03), pick: () => tone(560, .06, "sine", .04),
  ok: () => { tone(523, .14, "sine", .06); tone(659, .18, "sine", .05, .1) }, bad: () => tone(200, .26, "sine", .06),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .28, "sine", .06, i * .14))
};
let mt = null;
export function music(on) {
  clearInterval(mt); mt = null;
  if (!on || !fx.on()) return;
  const N = [262, 330, 392, 330, 294, 370, 440, 370]; let i = 0;
  mt = setInterval(() => tone(N[i++ % 8], .5, "sine", .022), 520);
}

// ---------- السمات
const TH = ["", "ocean", "sunset", "dark"], THN = { "": "🎨 بنفسجي", ocean: "🌊 محيط", sunset: "🌇 غروب", dark: "🌙 داكن" };
export function theme(n) { if (n == null) n = LS.get("qa_th") || ""; if (!TH.includes(n)) n = ""; document.documentElement.dataset.th = n; LS.set("qa_th", n); return n }
export const cycleTheme = () => theme(TH[(TH.indexOf(document.documentElement.dataset.th || "") + 1) % TH.length]);
theme();
// شريط أزرار صغير أسفل الصفحة: صوت · موسيقى (للمعلم) · سمة
export const AR = ["أ", "ب", "ج", "د"];
export function arena() {
  document.body.classList.add("arena");
  if (document.getElementById("bgf")) return;
  const d = document.createElement("div"); d.id = "bgf"; d.setAttribute("aria-hidden", "true");
  const E = [..."📚✏️🎯⭐🧠🎨🔤🎲🏆💡🔬📐"];
  d.innerHTML = Array.from({ length: 12 }, (_, i) => `<span style="left:${(i * 83 + 7) % 96}%;animation-duration:${22 + (i * 5) % 20}s;animation-delay:-${(i * 3.7) % 24}s;font-size:${1.6 + (i % 3) * .5}rem">${E[i % E.length]}</span>`).join("");
  document.body.prepend(d);
}
export function toolbar({ musicBtn = false } = {}) {
  arena();
  if (document.getElementById("qtb")) return;
  const d = document.createElement("div"); d.id = "qtb";
  d.innerHTML = `<button type=button id=qb-s title="تشغيل/كتم الأصوات"></button>${musicBtn ? '<button type=button id=qb-m title="موسيقى غرفة الانتظار"></button>' : ""}<button type=button id=qb-t title="تغيير السمة"></button>`;
  document.body.appendChild(d);
  const s = d.querySelector("#qb-s"), m = d.querySelector("#qb-m"), t = d.querySelector("#qb-t");
  const paint = () => { s.textContent = fx.on() ? "🔊" : "🔇"; if (m) { m.textContent = fx.musicOn() ? "🎵" : "🎵✕"; m.style.opacity = fx.musicOn() ? 1 : .6 } t.textContent = THN[document.documentElement.dataset.th || ""].split(" ")[0]; t.title = "السمة: " + THN[document.documentElement.dataset.th || ""] };
  s.onclick = () => { fx.setOn(!fx.on()); paint() };
  if (m) m.onclick = () => { LS.set("qa_mus", fx.musicOn() ? "0" : "1"); paint(); window.dispatchEvent(new Event("qa-music")) };
  t.onclick = () => { cycleTheme(); paint() };
  paint();
}

// ---------- أسماء مسيئة (فلتر بسيط؛ المعلم يستطيع الطرد دائماً)
const BAD = ["كلب", "حمار", "غبي", "حقير", "خنزير", "زفت", "fuck", "shit", "bitch", "porn", "dick", "stupid", "idiot"];
export const badName = n => { const s = nrm(n).replace(/(.)\1+/g, "$1").replace(/ /g, ""); return BAD.some(w => s.includes(nrm(w).replace(/(.)\1+/g, "$1"))) };

// ---------- رابط الصورة/النص في واجهة: وسم صورة آمن
export const imgTag = (src, cls = "qimg") => src ? `<img class="${cls}" src="${esc(src)}" alt="">` : "";

// ---------- مؤثرات القالب للطالب (موجة اللمس، انفجار، وميض، اهتزاز، نقاط طائرة، بطاقة التغذية الراجعة)
export const CH = {
  ok: ["أحسنت! إجابة صحيحة 👏", "ممتاز! عقلك سريع ⚡", "رائع جداً! استمر هكذا 🌟", "أنت نجم المسابقة ⭐", "عبقري! لا شيء يوقفك 🚀", "إجابة في الصميم 🎯", "مذهل! معلوماتك قوية 💪"],
  fast: ["سرعة البرق! ⚡ إجابة صحيحة وسريعة", "ما شاء الله! سريع ودقيق 🏎️"],
  bad: ["لا بأس، الخطأ أول خطوات التعلّم 🌱", "لا تقلق، السؤال القادم لك! 💪", "محاولة جيدة! الفرصة القادمة أقرب مما تتخيل 🚀", "تعلّمت شيئاً جديداً الآن، وهذا مكسب بحد ذاته 📚"],
  run: ["لا تستسلم! الأبطال ينهضون بعد كل عثرة 💪", "خذ نفساً عميقاً وركّز، أنت قادر على العودة بقوة 🔥"],
  time: ["انتهى الوقت ⏰ لا بأس، ركّز في السؤال التالي وستنجح!", "الوقت انتهى ⏳ لكن الفرصة القادمة بين يديك 💫"],
  poll: ["شكراً لمشاركتك رأيك 🌟"]
};
let lastCh = "";
export const pick = a => { let t, n = 0; do { t = a[Math.random() * a.length | 0]; n++ } while (t === lastCh && a.length > 1 && n < 6); return lastCh = t };
const calm = () => { try { return matchMedia("(prefers-reduced-motion:reduce)").matches } catch (e) { return false } };
const PEN = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568];
sfx.good = st => { const f = PEN[Math.min(st | 0, 8)]; tone(f, .16, "sine", .06); tone(f * 1.25, .2, "sine", .04, .09); if (st >= 3) [784, 988].forEach((g, i) => tone(g, .18, "sine", .05, .25 + i * .09)) };
sfx.late = () => [392, 311].forEach((f, i) => tone(f, .25, "sine", .05, i * .16));
export const vfx = {
  last: { x: innerWidth / 2, y: innerHeight / 2 },
  ripple(el, e, el0 = 0) {
    if (calm() || !el) return; const r = el.getBoundingClientRect(), s = Math.max(r.width, r.height) * 2;
    const d = document.createElement("span"); d.className = "rp"; const x = (e && e.clientX != null && e.clientX > 0 ? e.clientX : r.left + r.width / 2) - r.left, y = (e && e.clientY != null && e.clientY > 0 ? e.clientY : r.top + r.height / 2) - r.top;
    d.style.cssText = `width:${s}px;height:${s}px;left:${x - s / 2}px;top:${y - s / 2}px`; if (el0) d.style.animationDelay = "-" + el0 + "ms"; el.appendChild(d); setTimeout(() => d.remove(), 650 - el0);
  },
  flash(k) { if (calm()) return; const f = document.createElement("div"); f.className = "flsh " + k; document.body.appendChild(f); setTimeout(() => f.remove(), 520) },
  shake(el) { if (calm() || !el) return; el.classList.remove("shk"); void el.offsetWidth; el.classList.add("shk"); setTimeout(() => el.classList.remove("shk"), 500) },
  pts(txt, x = vfx.last.x, y = vfx.last.y) { if (calm()) return; const e = document.createElement("div"); e.className = "fp"; e.textContent = txt; e.style.left = x + "px"; e.style.top = y + "px"; document.body.appendChild(e); setTimeout(() => e.remove(), 1000) },
  boom(n = 36, x = vfx.last.x, y = vfx.last.y) {
    if (calm()) return; const c = document.createElement("canvas"); c.className = "boom"; const W = c.width = innerWidth, H = c.height = innerHeight; document.body.appendChild(c);
    const g = c.getContext("2d"), K = ["#6d3df5", "#f2a900", "#26c281", "#ff5d73", "#38bdf8", "#ffe98a"], P = Array.from({ length: n }, () => { const a = Math.random() * 6.283, s = Math.random() * 7 + 3; return { x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 4, r: Math.random() * 5 + 3, c: K[Math.random() * K.length | 0], rot: Math.random() * 6, vr: (Math.random() - .5) * .4, life: 1 } });
    let f = 0; (function step() { g.clearRect(0, 0, W, H); P.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .28; p.vx *= .99; p.rot += p.vr; p.life -= .014; if (p.life <= 0) return; g.save(); g.globalAlpha = Math.max(0, p.life); g.translate(p.x, p.y); g.rotate(p.rot); g.fillStyle = p.c; g.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); g.restore() }); if (++f < 90) requestAnimationFrame(step); else c.remove() })();
  },
  // بطاقة التغذية الراجعة (مثل القالب): أيقونة · حكم · عبارة تشجيع · الإجابة الصحيحة
  card({ ok, icon, verdict, cheer, right, ms = 3400 }) {
    document.querySelectorAll(".fbov").forEach(e => e.remove());
    const o = document.createElement("div"); o.className = "fbov " + (ok === null ? "po" : ok ? "ok" : "bad"); o.setAttribute("role", "status");
    o.innerHTML = `<div class="fb-card"><div class="fb-icon" aria-hidden="true">${icon}</div><p class="verdict">${esc(verdict)}</p><p class="cheer">${esc(cheer)}</p>${right ? `<p class="fb-right">الإجابة الصحيحة: ${esc(right)}</p>` : ""}<button class="btn fbx" type="button">متابعة</button></div>`;
    const close = () => { o.classList.add("out"); setTimeout(() => o.remove(), 250) };
    o.onclick = close; document.body.appendChild(o); setTimeout(close, ms); return o;
  },
  clear() { document.querySelectorAll(".fbov,.boom,.fp,.flsh").forEach(e => e.remove()) }
};
document.addEventListener("pointerdown", e => { vfx.last = { x: e.clientX, y: e.clientY } }, true);
