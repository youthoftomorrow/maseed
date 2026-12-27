// Youth Discussion Circles: ten two-hour meetings about the challenges of young Muslims. Each has a leader's guide with a
// timer, a sheet for participants, cards to cut out and a feedback sheet. Content: data/circles.json (design/circles).
import { isAr, esc, icon, loading, $ } from "./core.js";
import { loadHafs } from "./script.js";
import { page, evidence, deviceVerse, langOf, TINT } from "./learn.js";

const COURSE = { id: "teens", name: { en: "Youth Discussion Circles", ar: "حلقات نقاش الشباب" } }; // shares the Muslim Teens language switch
const LEAD = { en: "Ten two-hour meetings: a story, a talk built on questions, group discussion and activities.", ar: "عشرة لقاءات، كل لقاء ساعتان: قصة، ومحاضرة حوارية، ونقاش في مجموعات، وأنشطة." };
let data = null;
async function content() {
  if (data) return data;
  const response = await fetch("data/circles.json");
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return (data = await response.json());
}
const script = async () => { const hafs = await loadHafs(); if (!hafs) await deviceVerse({ verse: {} }).catch(() => {}); return hafs; };
const tint = (s) => TINT[s.tint] || TINT.gold;
const lines = (n) => '<span class="write-line"></span>'.repeat(n);

// ---------- Pieces used on screen and on paper ----------
const tools = (k, ar, hafs) => {
  const g = (v) => esc(k(v.en, v.ar));
  return {
    g,
    list: (items, tag = "ul") => `<${tag}>${items.map((x) => `<li>${g(x)}</li>`).join("")}</${tag}>`,
    quote(item, label) {
      const q = evidence(item, ar, hafs);
      return `<div class="keyverse center"><div class="label">${label || (q.isQuran ? k("From the Quran", "من القرآن") : k("From the Sunnah", "من السنة"))}</div>${q.arabic.trim() ? `<div class="arabic ${q.hafs ? "hafs" : ""}" lang="ar" dir="rtl">${esc(q.arabic)}</div>` : ""}<p>${esc(q.meaning)}</p><div class="small muted">${esc(q.source)}</div></div>`;
    },
  };
};
const minutesText = (k, n) => k(`${n} minutes`, `${n} ${n > 10 ? "دقيقة" : "دقائق"}`);
function partBody(id, s, k, ar, hafs) {
  const { g, list, quote } = tools(k, ar, hafs), say = (text) => `<p class="circle-say">${text}</p>`;
  if (id === "welcome") return `${say(k("Greet everyone by name, read the circle agreement, then listen to the verse and its meaning.", "سلّم على الجميع بأسمائهم، واقرأ ميثاق الحلقة، ثم استمعوا إلى الآية ومعناها."))}${quote(s.opening)}<h4>${k("Today we will", "سنتعلم اليوم")}</h4>${list(s.goals)}`;
  if (id === "icebreaker") return `<h4>${g(s.icebreaker.title)}</h4>${list(s.icebreaker.steps, "ol")}`;
  if (id === "story") return `<p class="circle-story">${g(s.story.text)}</p><h4>${k("Ask", "اسأل")}</h4>${list(s.story.questions)}`;
  if (id === "talk") return s.talk.map((t, i) => `<div class="circle-point"><h4><span class="num">${k(i + 1)}</span>${g(t.message)}</h4><p class="circle-ask">${icon("question")}<span><b>${k("Ask first:", "اسأل أولًا:")}</b> ${g(t.ask)}</span></p><p>${g(t.explain)}</p>${t.evidence.map((e) => quote(e)).join("")}</div>`).join("");
  if (id === "break") return say(k("Water, a snack and fresh air. If it is time for prayer, pray together now.", "ماء ووجبة خفيفة وهواء طلق. وإن دخل وقت الصلاة فصلّوا جماعة الآن."));
  if (id === "discussion") return `${say(k("Groups of five or six. Choose someone to lead, someone to write and someone to report back.", "مجموعات من خمسة أو ستة. اختاروا من يدير ومن يكتب ومن يعرض النتائج."))}${s.discussion.map((d, i) => `<div class="circle-q"><b>${k(i + 1)}. ${g(d.question)}</b><p>${icon("info")}<span>${g(d.hint)}</span></p></div>`).join("")}`;
  if (id === "activity") return `<h4>${g(s.activity.title)}</h4>${list(s.activity.steps, "ol")}<p class="circle-ask">${icon("question")}<span><b>${k("To close:", "للختام:")}</b> ${g(s.activity.close)}</span></p>`;
  if (id === "situations") return `${say(k("Read a card, let them answer first, then add what is missing.", "اقرأ البطاقة، ودعهم يجيبون أولًا، ثم أكمل ما نقص."))}${s.situations.map((r, i) => `<div class="circle-q"><b>${k(i + 1)}. ${g(r.text)}</b><p>${icon("check")}<span>${g(r.response)}</span></p></div>`).join("")}`;
  return `<h4>${k("Everyone chooses one small step", "يختار كل واحد خطوة صغيرة")}</h4>${list(s.steps)}<h4>${k("Challenge of the week", "تحدي الأسبوع")}</h4><p>${g(s.challenge)}</p>${quote(s.dua, k("Closing dua", "دعاء الختام"))}`;
}
function clock(plan, id) { const i = plan.findIndex((p) => p.id === id), from = plan.slice(0, i).reduce((n, p) => n + p.minutes, 0); return [from, from + plan[i].minutes]; }
const hm = (m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
function sessionBody(s, plan, k, ar, hafs, timed) {
  const { g, list } = tools(k, ar, hafs);
  return `<div class="circle-two"><section class="learn-box" style="--c:${TINT.blue}">${icon("list")}<div><h2>${k("You need", "تحتاج إلى")}</h2>${list(s.materials)}</div></section>
      <section class="learn-box" style="--c:#c2453d">${icon("shield")}<div><h2>${k("Take care", "انتبه")}</h2><p>${g(s.care)}</p></div></section></div>
    ${plan.map((p) => { const [a, b] = clock(plan, p.id); return `<section class="circle-part" id="part-${p.id}"><header><span class="when" dir="ltr">${k(`${hm(a)} – ${hm(b)}`)}</span><h2>${g(p.title)}</h2><small>${minutesText(k, p.minutes)}</small>${timed ? `<button class="chip no-print" data-timer="${p.id}">${icon("clock")}<span>${k("Start", "ابدأ")}</span></button>` : ""}</header>${partBody(p.id, s, k, ar, hafs)}</section>`; }).join("")}`;
}

// ---------- Home ----------
async function circlesHome() {
  const { sessions, plan } = await content();
  return page(COURSE, {
    title: (k) => k(COURSE.name.en, COURSE.name.ar), back: "#/teens",
    draw: (k) => `<div class="hero-card center"><div class="big">${COURSE.name.ar}</div>${k(1, "") ? `<b style="font-size:19px">${COURSE.name.en}</b>` : ""}<p>${k(LEAD.en, LEAD.ar)}</p>
        <div class="learn-stats"><span>${icon("people")}<b>${k(sessions.length)}</b> ${k("Sessions", "لقاءات")}</span><span>${icon("clock")}<b>${k(120)}</b> ${k("Minutes each", "دقيقة لكل لقاء")}</span></div></div>
      <a class="lesson-row" style="--c:${TINT.green};margin-top:14px" href="#/circles/guide"><span class="ico">${icon("cap")}</span><span class="grow"><b>${k("How to lead a circle", "كيف تدير الحلقة؟")}</b><small>${k("Read this before your first meeting", "اقرأ هذا قبل أول لقاء")}</small></span>${icon("chevron-right", "flip")}</a>
      <h2>${k("The sessions", "اللقاءات")}</h2>
      <div class="stack">${sessions.map((s, i) => `<a class="lesson-row" href="#/circles/${s.id}" style="--c:${tint(s)}"><span class="ico">${icon(s.icon)}</span><span class="grow"><small>${k(`Session ${i + 1}`, `اللقاء ${i + 1}`)}</small><b>${esc(k(s.title.en, s.title.ar))}</b><small>${esc(k(s.subtitle.en, s.subtitle.ar))}</small></span>${icon("chevron-right", "flip")}</a>`).join("")}</div>
      <h2>${k("The two hours", "برنامج الساعتين")}</h2>
      <div class="circle-bar" aria-hidden="true">${plan.map((p) => `<i style="flex:${p.minutes}"></i>`).join("")}</div>
      <div class="card circle-plan">${plan.map((p) => `<div><span dir="ltr">${k(hm(clock(plan, p.id)[0]))}</span><b>${esc(k(p.title.en, p.title.ar))}</b><small>${minutesText(k, p.minutes)}</small></div>`).join("")}</div>
      <a class="btn ghost wide" href="#/circles/print/all">${icon("scroll")}${k("Print the sessions", "طباعة اللقاءات")}</a>
      <p class="small muted">${k("For Muslim youth from Sudanese families, ages 13 to 18, led by a responsible adult. Ask a scholar you trust about detailed rulings.", "للشباب المسلم من الأسر السودانية، من سن 13 إلى 18 سنة، بإشراف شخص بالغ مسؤول. وللأحكام التفصيلية اسألوا عالمًا تثقون به.")}</p>`,
  });
}

// ---------- How to lead ----------
const guideBody = (guide, k) => guide.map((x) => `<section class="circle-part"><header><h2>${esc(k(x.title.en, x.title.ar))}</h2></header><ul>${x.items.map((i) => `<li>${esc(k(i.en, i.ar))}</li>`).join("")}</ul></section>`).join("");
async function guideView() {
  const { guide } = await content();
  return page(COURSE, {
    title: (k) => k("How to lead a circle", "كيف تدير الحلقة؟"), back: "#/circles",
    draw: (k) => `<a class="btn coral no-print" style="margin:4px 0 12px" href="#/circles/print/guide">${icon("scroll")}${k("Print this guide", "طباعة هذا الدليل")}</a>${guideBody(guide, k)}`,
  });
}

// ---------- One session ----------
async function sessionView({ id }) {
  const { sessions, plan } = await content(), at = sessions.findIndex((s) => s.id === id), s = sessions[at];
  if (!s) { location.hash = "#/circles"; return { html: loading() }; }
  const hafs = await script(), next = sessions[at + 1];
  let running = null, ends = 0, tick = 0;
  const show = (box) => {
    const [k] = langOf(COURSE), left = Math.ceil((ends - Date.now()) / 1000);
    box.querySelectorAll("[data-timer]").forEach((b) => {
      const on = b.dataset.timer === running, text = !on ? k("Start", "ابدأ") : left > 0 ? k(`${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`) : k("Time is up", "انتهى الوقت");
      b.classList.toggle("on", on); b.classList.toggle("late", on && left <= 0); b.setAttribute("aria-pressed", on); $("span", b).textContent = text;
    });
    if (!running || left <= 0) { clearInterval(tick); tick = 0; }
  };
  return page(COURSE, {
    title: (k) => k(s.title.en, s.title.ar), back: "#/circles",
    draw(k, ar) {
      return `<div class="lesson-sub" style="--c:${tint(s)}"><span class="ico">${icon(s.icon)}</span>${k(`Session ${at + 1} of ${sessions.length} · 120 minutes`, `اللقاء ${at + 1} من ${sessions.length} · 120 دقيقة`)}</div>
        <a class="btn coral no-print" style="margin:12px 0" href="#/circles/print/${s.id}">${icon("scroll")}${k("Print this session", "طباعة هذا اللقاء")}</a>
        <div class="circle" style="--c:${tint(s)}">${sessionBody(s, plan, k, ar, hafs, true)}</div>
        <h2 class="no-print">${k("Lessons to read before or after", "دروس تُقرأ قبل اللقاء أو بعده")}</h2>
        <div class="stack no-print">${s.lessons.map((l) => `<a class="lesson-row" href="#/teens/lesson/${l.unit}/${l.n}" style="--c:${tint(s)}"><span class="ico">${icon("book")}</span><span class="grow"><b>${esc(k(l.title.en, l.title.ar))}</b></span>${icon("chevron-right", "flip")}</a>`).join("")}</div>
        ${next ? `<a class="btn ghost wide no-print" href="#/circles/${next.id}">${k("Next session", "اللقاء التالي")}: ${esc(k(next.title.en, next.title.ar))}</a>` : ""}`;
    },
    bind(box) {
      box.addEventListener("click", (e) => {
        const b = e.target.closest("[data-timer]");
        if (b) { const id = b.dataset.timer; running = running === id ? null : id; if (running) { ends = Date.now() + plan.find((p) => p.id === id).minutes * 60000; clearInterval(tick); tick = setInterval(() => box.isConnected ? show(box) : clearInterval(tick), 1000); } show(box); }
        else if (e.target.closest("[data-course-lang]")) show(box);
      });
    },
  });
}

// ---------- Print ----------
const SHEETS = ["leader", "participant", "cards", "feedback"];
async function printView({ id }) {
  const { sessions, plan, guide } = await content(), at = sessions.findIndex((s) => s.id === id), only = id === "guide";
  if (at < 0 && !only && id !== "all") { location.hash = "#/circles"; return { html: loading() }; }
  const hafs = await script(), show = { leader: true, participant: true, cards: true, feedback: id === "all", guide: id === "all" };
  let whole = at < 0;
  return page(COURSE, {
    title: (k) => only ? k("Print the guide", "طباعة الدليل") : k("Print the sessions", "طباعة اللقاءات"), back: only ? "#/circles/guide" : at < 0 ? "#/circles" : `#/circles/${id}`,
    draw(k, ar) {
      const { g, quote } = tools(k, ar, hafs);
      const paper = (c, caption, title, body, cls = "") => `<article class="handout circle ${cls}" style="--c:${c}"><div class="sheet-head"><img src="assets/icon-512.png" alt=""><span>${caption}</span></div><h2 class="handout-title">${title}</h2>${body}</article>`;
      const head = (s, i, what) => `${k(`${COURSE.name.en} · Session ${i + 1}`, `${COURSE.name.ar} · اللقاء ${i + 1}`)} · ${what}`;
      const draw = {
        leader: (s, i) => paper(tint(s), head(s, i, k("Leader's guide", "دليل القائد")), g(s.title), sessionBody(s, plan, k, ar, hafs, false)),
        participant: (s, i) => paper(tint(s), head(s, i, k("Participant's sheet", "ورقة المشارك")), g(s.title), `<p>${k("Name", "الاسم")}: ................................</p>${quote(s.opening)}
          <h3>${k("What we talked about", "ما تحدثنا عنه")}</h3><div class="circle-notes">${s.talk.map((t, n) => `<div class="circle-note"><b>${k(n + 1)}. ${g(t.message)}</b>${lines(3)}</div>`).join("")}</div>
          <h3>${k("A question I still have", "سؤال ما زال عندي")}</h3>${lines(1)}
          <h3>${k("My one step this week", "خطوتي هذا الأسبوع")}</h3><ul class="circle-ticks">${s.steps.map((x) => `<li><i></i>${g(x)}</li>`).join("")}<li><i></i>${k("My own idea:", "فكرة من عندي:")} ................................</li></ul>
          <h3>${k("Challenge of the week", "تحدي الأسبوع")}</h3><p>${g(s.challenge)}</p>${quote(s.dua, k("Dua", "دعاء"))}`, "one-page"),
        cards: (s, i) => paper(tint(s), head(s, i, k("Cards to cut out", "بطاقات للقص")), g(s.title), `<div class="circle-cards">${s.situations.map((r) => `<div><small>${k("What would you do?", "ماذا ستفعل؟")}</small><p>${g(r.text)}</p></div>`).join("")}${s.discussion.map((d) => `<div><small>${k("Discuss", "ناقشوا")}</small><p>${g(d.question)}</p></div>`).join("")}</div>`),
      };
      const feedback = () => paper(TINT.green, k(COURSE.name.en, COURSE.name.ar), k("How was this session?", "كيف كان هذا اللقاء؟"), `<p>${k("No name needed. Your honest words help us.", "لا حاجة إلى كتابة الاسم. كلامك الصادق يفيدنا.")}</p>
        <table class="circle-rate"><tr><th></th>${[k("Yes", "نعم"), k("A little", "قليلًا"), k("Not yet", "ليس بعد")].map((x) => `<th>${x}</th>`).join("")}</tr>${[k("I felt safe to speak or to stay silent.", "شعرت بالأمان في الكلام والصمت."), k("I learned something I can use.", "تعلمت شيئًا أستطيع تطبيقه."), k("The activity was useful.", "كان النشاط نافعًا."), k("I would bring a friend.", "أود أن أحضر صديقًا.")].map((x) => `<tr><td>${x}</td>${"<td><i></i></td>".repeat(3)}</tr>`).join("")}</table>
        ${[k("One sentence I will remember:", "جملة سأتذكرها:"), k("Something to change next time:", "شيء نغيّره في المرة القادمة:"), k("A topic I want us to discuss:", "موضوع أريد أن نناقشه:"), k("I would like to talk to someone privately. My name:", "أود أن أتحدث مع أحد على انفراد. اسمي:")].map((x) => `<h3>${x}</h3>${lines(2)}`).join("")}`);
      const guideSheet = () => paper(TINT.green, k(COURSE.name.en, COURSE.name.ar), k("How to lead a circle", "كيف تدير الحلقة؟"), guideBody(guide, k));
      const button = `<div><button class="btn coral" data-print>${icon("scroll")}${k("Print or save as PDF", "طباعة أو حفظ PDF")}</button></div>`;
      if (only) return `<div class="card no-print print-panel">${button}</div>${guideSheet()}`;
      const option = (key, label) => `<label class="print-option"><input type="checkbox" data-show="${key}" ${show[key] ? "checked" : ""}><span>${label}</span></label>`;
      const chosen = whole ? sessions.map((s, i) => [s, i]) : [[sessions[at], at]];
      const sheets = (show.guide ? guideSheet() : "") + chosen.map(([s, i]) => SHEETS.map((x) => show[x] && draw[x] ? draw[x](s, i) : "").join("")).join("") + (show.feedback ? feedback() : "");
      return `<div class="card no-print print-panel"><b>${k("What should be printed?", "ماذا تريد أن تطبع؟")}</b>
        ${at < 0 ? "" : `<div class="chips-row">${[["one", k("This session", "هذا اللقاء")], ["all", k("All ten sessions", "اللقاءات العشرة كلها")]].map(([key, label]) => `<button class="chip ${whole === (key === "all") ? "on" : ""}" data-scope="${key}" aria-pressed="${whole === (key === "all")}">${label}</button>`).join("")}</div>`}
        ${option("leader", k("Leader's guide, with hints and suggested answers", "دليل القائد مع الإرشادات والإجابات المقترحة"))}${option("participant", k("Participant's sheet, to write on", "ورقة المشارك للكتابة فيها"))}${option("cards", k("Question and situation cards to cut out", "بطاقات الأسئلة والمواقف للقص"))}${option("feedback", k("Feedback sheet", "ورقة تقييم اللقاء"))}${option("guide", k("How to lead a circle", "كيف تدير الحلقة؟"))}
        ${sheets ? button : `<p class="muted">${k("Choose at least one sheet.", "اختر ورقة واحدة على الأقل.")}</p>`}</div>${sheets}`;
    },
    bind(root, paint) {
      root.addEventListener("click", (e) => {
        if (e.target.closest("[data-print]")) window.print();
        const chip = e.target.closest("[data-scope]");
        if (chip) { whole = chip.dataset.scope === "all"; paint(); $(`[data-scope="${chip.dataset.scope}"]`, root).focus({ preventScroll: true }); }
      });
      root.addEventListener("change", (e) => { const key = e.target.dataset.show; if (key) { show[key] = e.target.checked; paint(); $(`[data-show="${key}"]`, root).focus({ preventScroll: true }); } });
    },
  });
}

/** The way in from the Knowledge page (site language) and from Muslim Teens (its own language). */
export function circlesCard(ar = isAr()) {
  return `<a class="hero-card row" href="#/circles" style="margin-top:14px"><span class="star">${icon("chat")}</span><div><div class="${ar ? "big" : ""}" style="font-size:22px;font-weight:700">${ar ? COURSE.name.ar : COURSE.name.en}</div><p>${ar ? LEAD.ar : LEAD.en}</p></div></a>`;
}
export function circleRoutes(route) {
  route("/circles", circlesHome); route("/circles/guide", guideView); route("/circles/print/:id", printView); route("/circles/:id", sessionView);
}
