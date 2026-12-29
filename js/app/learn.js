// Islam for Kids, Islam for Youth and Muslim Teens: units → lessons → quiz → certificate, like the apps. Each course has its own
// English/Arabic switch and saves its progress in this browser. Content: data/<kids|youth|teens>_curriculum.json.
import { store, isAr, esc, icon, loading, dayKey, shareCanvas, SURAHS, $, $$ } from "./core.js";
import { circlesCard } from "./circles.js";
import { youthParts, youthState, youthTap, kidsExtras } from "./youth.js";
import { loadHafs, ayahEnd, canvasQuranFont, arDigits } from "./script.js";

const txt = (en, ar) => ({ en, ar });
const COURSES = {
  kids: {
    id: "kids", file: "data/kids_curriculum.json", icon: "sparkle", grand: 12,
    name: txt("Islam for Kids", "الإسلام للأطفال"),
    hero: txt("Islam Fundamentals for Kids", "أساسيات الإسلام للأطفال"),
    lead: txt("Read a lesson, try it at home, then win stars in the quiz!", "اقرأ الدرس، وطبّقه في البيت، ثم اجمع النجوم في الاختبار!"),
    share: txt("Lessons, activities and quizzes", "دروس وأنشطة واختبارات"),
    grandNote: txt("12 surprise questions from every unit", "12 سؤالًا مفاجئًا من كل الوحدات"),
    certificate: txt("who finished every lesson and quiz in Islam Fundamentals for Kids. May Allah increase you in knowledge!",
      "على إتمام جميع دروس واختبارات أساسيات الإسلام للأطفال. زادك الله علمًا ونفع بك!"),
  },
  youth: {
    id: "youth", file: "data/youth_curriculum.json", icon: "moon", grand: 15,
    name: txt("Islam for Youth", "الإسلام للشباب"),
    hero: txt("Islam for Youth: Ages 13 to 18", "الإسلام للشباب: من 13 إلى 18 سنة"),
    lead: txt("Your manual: belief, worship, dealing with people and the Sirah.", "دليلك في العقيدة والعبادات والمعاملات والسيرة."),
    share: txt("A manual for Muslim teens: 47 interactive lessons", "دليل الشاب المسلم: 47 درسًا تفاعليًّا"),
    grandNote: txt("15 mixed questions from every unit", "15 سؤالًا متنوعًا من كل الوحدات"),
    certificate: txt("who finished every lesson and quiz in Islam for Youth. May Allah fill your heart with faith and make you a key to good!",
      "على إتمام جميع دروس واختبارات الإسلام للشباب. ملأ الله قلبك إيمانًا وجعلك مفتاحًا للخير!"),
  },
  teens: {
    id: "teens", file: "data/teens_curriculum.json", icon: "people", grand: 15,
    name: txt("Muslim Teens", "الشباب المسلم"),
    hero: txt("Growing Up Muslim in the West", "الشباب المسلم في الغرب"),
    lead: txt("Real situations, honest answers and a quiz for every unit.", "مواقف واقعية وإجابات صريحة واختبار لكل وحدة."),
    share: txt("25 lessons with quizzes", "25 درسًا مع اختبارات"),
    grandNote: txt("15 mixed questions from every unit", "15 سؤالًا متنوعًا من كل الوحدات"),
    certificate: txt("who finished every lesson and quiz in Muslim Teens. May Allah keep you firm and make you a light for others!",
      "على إتمام جميع دروس واختبارات الشباب المسلم. ثبّتك الله وجعلك نورًا لغيرك!"),
  },
};
export const TINT = { gold: "#9c6a10", purple: "#6a4fb0", blue: "#23709f", green: "#27794c", orange: "#b9532a", teal: "#1f7676" };
const tint = (unit) => TINT[unit.tint] || TINT.gold;

// The course files name Apple's SF Symbols; these are the closest drawings in the site's icon set.
const SYMBOLS = {
  "1.circle.fill": "one", "alarm.fill": "clock", "bag.fill": "bag", "bed.double.fill": "bed", "bird.fill": "bird", "book.closed.fill": "book", "book.fill": "book",
  "books.vertical.fill": "book", "bubble.left.and.exclamationmark.bubble.right.fill": "chat", "bubble.left.fill": "chat", "bubbles.and.sparkles.fill": "drop",
  "building.columns.fill": "columns", "building.fill": "mosque", "checkmark.seal.fill": "medal", "checkmark.shield.fill": "shield", "circle.hexagongrid.fill": "beads",
  "clock.fill": "clock", "cloud.rain.fill": "drop", "cross.case.fill": "heart", "dice.fill": "dice", "door.left.hand.open": "door", "drop.fill": "drop", "exclamationmark.shield.fill": "shield",
  "figure.2.and.child.holdinghands": "people", "figure.stand": "person", "figure.walk": "person", "person.fill": "person", "flame.fill": "flame", "fork.knife": "fork", "gift.fill": "gift",
  "globe.europe.africa.fill": "globe", "graduationcap.fill": "cap", "hand.raised.fill": "hands", "hand.wave.fill": "hands", "hands.and.sparkles.fill": "hands",
  "hands.sparkles.fill": "hands", "headphones": "headphones", "heart.circle.fill": "heart", "heart.fill": "heart", "heart.text.square.fill": "heart", "hourglass": "clock",
  "house.fill": "home", "iphone.gen3": "phone", "leaf.fill": "leaf", "magnifyingglass": "search", "map.fill": "map", "moon.fill": "moon", "moon.stars.fill": "moon",
  "mountain.2.fill": "mountain", "nosign": "ban", "pawprint.fill": "paw", "person.2.fill": "people", "person.2.wave.2.fill": "people", "person.3.fill": "people",
  "person.crop.circle.badge.questionmark": "person", "questionmark.bubble.fill": "question", "quote.bubble.fill": "chat", "quote.opening": "scroll", "scalemass.fill": "scales",
  "scope": "target", "shield.fill": "shield", "shield.lefthalf.filled": "shield", "sparkle": "sparkle", "sparkles": "sparkle", "speaker.wave.3.fill": "volume",
  "square.stack.3d.up.fill": "layers", "star.fill": "fav", "sun.max.fill": "sun", "sunrise.fill": "sunrise", "target": "target", "text.book.closed.fill": "book",
  "wand.and.stars": "sparkle", "xmark.circle.fill": "ban",
};
const sym = (name) => SYMBOLS[name] || "sparkle";

// ---------- Content, language, progress ----------
const loaded = {};
async function content(course) {
  if (loaded[course.id]) return loaded[course.id];
  const response = await fetch(course.file);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const raw = await response.json();
  const data = Array.isArray(raw) ? { units: raw } : raw;
  data.units.forEach((u) => u.lessons.forEach((l) => { l.key = course.id === "teens" ? `teen-${l.id}` : l.id; }));
  return (loaded[course.id] = data);
}
const arabicOn = (course) => store.get(`${course.id}Arabic`, isAr());
const progressOf = (course) => store.get(`${course.id}Progress`, { lessons: [], stars: {} });
function finish(course, key) {
  const p = progressOf(course);
  if (!p.lessons.includes(key)) { p.lessons.push(key); store.set(`${course.id}Progress`, p); }
}
function record(course, quiz, stars) {
  const p = progressOf(course);
  p.stars[quiz] = Math.max(stars, p.stars[quiz] || 0);
  store.set(`${course.id}Progress`, p);
}
const doneIn = (unit, p) => unit.lessons.filter((l) => p.lessons.includes(l.key)).length;
const earned = (units, p) => units.every((u) => doneIn(u, p) === u.lessons.length && (p.stars[u.id] || 0) >= 2);
/** Three stars for a perfect score, two from 75%, one from half. */
export const starsFor = (score, total) => !total ? 0 : score === total ? 3 : score * 4 >= total * 3 ? 2 : score * 2 >= total ? 1 : 0;
export const shuffled = (list) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ---------- Verse / hadith ----------
/** { arabic, isQuran, hafs, meaning, source } for a lesson's evidence, in the chosen Quran script. */
export function evidence(lesson, ar, hafs) {
  const pick = (v) => ar ? arDigits(v.ar) : v.en;
  if (lesson.verse) {
    const [s, range] = lesson.verse.ref.split(":"), [a, b = a] = range.split("-").map(Number), info = SURAHS[s - 1];
    let arabic = lesson.verse.arabic || "", useHafs = !!hafs;
    if (hafs && lesson.verse.words) {
      arabic = hafs.get(`${s}:${a}`).text.split(" ").slice(...lesson.verse.words).join(" ");
    } else if (!lesson.verse.words) {
      // The kids' verses are whole ayahs from the Hafs text; without the font the numbers fall back to brackets.
      arabic = Array.from({ length: b - a + 1 }, (_, i) => `${(hafs || plainHafs)?.get(`${s}:${a + i}`)?.text || ""} ${ayahEnd(a + i, useHafs)}`).join(" ");
    }
    return { arabic, isQuran: true, hafs: useHafs, meaning: pick(lesson.verse.meaning), source: ar ? `${info.name} · ${arDigits(range)}` : `${info.englishName} ${lesson.verse.ref}` };
  }
  if (lesson.hadith) return { arabic: lesson.hadith.arabic, isQuran: false, hafs: false, meaning: pick(lesson.hadith.meaning), source: pick(lesson.hadith.source) };
  return null;
}
// AlQuran Cloud text of the kids' verses, for the "device font" choice.
let plainHafs = null;
export async function deviceVerse(lesson) {
  if (!lesson.verse || lesson.verse.words) return;
  const { mushafData, stripBasmala } = await import("./quran.js");
  const data = await mushafData();
  plainHafs = { get(key) { const [s, n] = key.split(":").map(Number); return { text: stripBasmala(s, n, data.surahs[s - 1].ayahs[n - 1].text) }; } };
}

// ---------- Page frame ----------
/** A course page: `draw(k)` returns its HTML in the current language; the switch redraws without losing state. */
export function page(course, { title, back, draw, bind }) {
  return {
    title: course.name.en, html: `<div class="learn" data-course="${course.id}"></div>`,
    mount(root) {
      const box = $(".learn", root);
      const paint = () => {
        const ar = arabicOn(course);
        const k = (en, arabic) => ar ? arDigits(arabic ?? en) : String(en);
        box.lang = ar ? "ar" : "en"; box.dir = ar ? "rtl" : "ltr";
        const heading = title(k, ar);
        box.innerHTML = `<div class="learn-top"><a class="back" href="${back}">${icon("chevron-left", "flip")}${k("Back", "رجوع")}</a>
          <button class="chip" data-course-lang lang="${ar ? "en" : "ar"}">${ar ? "English" : "العربية"}</button></div>
          <h1 class="learn-title">${esc(heading)}</h1>${draw(k, ar)}`;
        document.title = `${heading} · MASEED · المسيد`;
      };
      paint();
      box.addEventListener("click", (e) => {
        if (e.target.closest("[data-course-lang]")) { store.set(`${course.id}Arabic`, !arabicOn(course)); paint(); $("[data-course-lang]", box).focus(); }
      });
      return bind?.(box, paint);
    },
  };
}
export const starRow = (n, k) => `<span class="stars" role="img" aria-label="${k(`${n} of 3 stars`, `${n} من 3 نجوم`)}">${[0, 1, 2].map((i) => `<i class="${i < n ? "on" : ""}">${icon("fav")}</i>`).join("")}</span>`;
export const bar = (value, total) => `<span class="bar"><i style="width:${total ? (value / total) * 100 : 0}%"></i></span>`;
export const langOf = (course) => { const ar = arabicOn(course); return [(en, a) => ar ? arDigits(a ?? en) : String(en), ar]; };

// ---------- Home ----------
async function homeView(course) {
  const data = await content(course), { units } = data;
  const lessonCount = units.reduce((n, u) => n + u.lessons.length, 0);
  let query = "", fullIntro = false;
  const lessonRow = (u, i, p, k) => {
    const l = u.lessons[i], done = p.lessons.includes(l.key);
    return `<a class="lesson-row" href="#/${course.id}/lesson/${u.id}/${i + 1}" style="--c:${tint(u)}"><span class="ico">${icon(sym(l.icon))}</span>
      <span class="grow"><small>${esc(k(`${u.title.en} · Lesson ${i + 1}`, `${u.title.ar} · الدرس ${i + 1}`))}</small><b>${esc(k(l.title.en, l.title.ar))}</b></span>
      ${done ? `<span class="tick" role="img" aria-label="${k("Finished", "مكتمل")}">${icon("check")}</span>` : icon("chevron-right", "flip")}</a>`;
  };
  const results = (k) => {
    const p = progressOf(course), q = query.toLowerCase();
    const hit = (l) => [l.title, l.story, l.understand, ...(l.signs || []), ...(l.solutions || []), ...(l.points || []), ...(l.ideas || []).flatMap((x) => [x.title, x.detail]), ...(l.facts || []).map((x) => x.text)].some((x) => x && (x.en.toLowerCase().includes(q) || x.ar.includes(query)));
    const rows = units.flatMap((u) => u.lessons.map((l, i) => hit(l) ? lessonRow(u, i, p, k) : "")).join("");
    return rows || `<p class="muted">${k("No lesson matches your search.", "لا يوجد درس يطابق بحثك.")}</p>`;
  };
  const plan = () => { const s = store.get("teensPlan", {}); return s.day === dayKey() ? s.done : []; };
  const planHTML = (k) => {
    const done = plan();
    return `<div class="row"><b class="grow">${k(`${done.length} of ${data.plan.length} today`, `${done.length} من ${data.plan.length} اليوم`)}</b><span style="width:110px;--c:var(--good)">${bar(done.length, data.plan.length)}</span></div>
      ${data.plan.map((x, i) => `<button class="plan-row ${done.includes(i) ? "on" : ""}" data-plan="${i}" aria-pressed="${done.includes(i)}"><span class="box">${icon("check")}</span><span><b>${esc(k(x.title.en, x.title.ar))}</b><small>${esc(k(x.detail.en, x.detail.ar))}</small></span></button>`).join("")}
      <small class="muted">${k("Resets every day.", "تبدأ من جديد كل يوم.")}</small>`;
  };
  return page(course, {
    title: (k) => k(course.name.en, course.name.ar), back: "#/knowledge",
    draw(k) {
      const p = progressOf(course), starTotal = Object.values(p.stars).reduce((a, b) => a + b, 0);
      const units_ = units.map((u, i) => `<a class="unit-row" href="#/${course.id}/unit/${u.id}" style="--c:${tint(u)}"><span class="ico">${icon(sym(u.icon))}</span>
        <span class="grow"><b>${esc(k(`${i + 1}. ${u.title.en}`, `${i + 1}. ${u.title.ar}`))}</b><small>${esc(k(u.subtitle.en, u.subtitle.ar))}</small>
        <span class="row">${bar(doneIn(u, p), u.lessons.length)}${starRow(p.stars[u.id] || 0, k)}</span></span></a>`).join("");
      const teens = course.id === "teens" ? `${circlesCard(!!k("", "1"))}
        <h2>${k("Today's plan", "خطة اليوم")}</h2><div class="card" data-planbox>${planHTML(k)}</div>
        <h2>${k("5 principles to remember", "خمسة مبادئ لا تنسها")}</h2>
        <div class="grid" style="--min:210px">${data.principles.map((x, i) => `<div class="card flat" style="margin:0"><span class="badge-star">${k(i + 1)}</span><b>${esc(k(x.title.en, x.title.ar))}</b><p class="muted small">${esc(k(x.detail.en, x.detail.ar))}</p></div>`).join("")}</div>
        <h2>${k("Who helps", "مسؤولية الجميع")}</h2>
        <div class="card helpers">${data.helpers.map((x) => `<div><b>${esc(k(x.title.en, x.title.ar))}</b><span>${esc(k(x.detail.en, x.detail.ar))}</span></div>`).join("")}</div>
        <div class="hero-card" style="margin-top:22px"><b>${k("A message to young Muslims in the West", "رسالة إلى الشباب المسلم في الغرب")}</b>${data.finalMessage.map((x) => `<p>${esc(k(x.en, x.ar))}</p>`).join("")}<p style="color:#f8dc9b;opacity:1;font-weight:650">${esc(k(data.closingDua.en, data.closingDua.ar))}</p></div>` : course.id === "youth" ? `
        <a class="lesson-row" style="margin-top:22px;--c:${TINT.blue}" href="#/teens"><span class="ico">${icon("people")}</span><span class="grow"><b>${k("Facing something hard?", "هل تواجه أمرًا صعبًا؟")}</b><small>${k("Muslim Teens: 25 lessons on real challenges", "الشباب المسلم: 25 درسًا عن تحديات حقيقية")}</small></span>${icon("chevron-right", "flip")}</a>` : `
        <div class="card" style="margin-top:22px"><b>${k("For parents and teachers", "للآباء والمعلمين")}</b><p class="small muted" style="margin:6px 0 0">${k(
          "Written for ages 7 to 12. One lesson a day is plenty: read it together, do the activity, then talk about the question. For detailed rulings, ask a scholar you trust.",
          "كُتبت لمن أعمارهم بين 7 و12 سنة. يكفي درس واحد في اليوم: اقرؤوه معًا، ونفّذوا النشاط، ثم تحاوروا في السؤال. وللأحكام التفصيلية اسألوا عالمًا تثقون به.")}</p></div>`;
      const intro = data.introduction ? `<div class="card" style="margin-top:14px">${data.introduction.slice(0, fullIntro ? 99 : 1).map((x) => `<p style="margin:0 0 8px">${esc(k(x.en, x.ar))}</p>`).join("")}<button class="btn ghost sm" data-intro>${fullIntro ? k("Show less", "عرض أقل") : k("Read more", "اقرأ المزيد")}</button></div>` : "";
      return `<div class="hero-card center"><div class="big">${esc(course.hero.ar)}</div>${k(course.hero.en, "") ? `<b style="font-size:19px">${esc(course.hero.en)}</b>` : ""}<p>${esc(k(course.lead.en, course.lead.ar))}</p>
          <div class="learn-stats"><span>${icon("book")}<b>${k(`${p.lessons.length}/${lessonCount}`)}</b> ${k("Lessons", "الدروس")}</span><span>${icon("fav")}<b>${k(`${starTotal}/${(units.length + 1) * 3}`)}</b> ${k("Stars", "النجوم")}</span></div></div>
        <div class="search" style="margin:14px 0"><input type="search" data-q value="${esc(query)}" placeholder="${k("Search lessons", "ابحث في الدروس")}" aria-label="${k("Search lessons", "ابحث في الدروس")}"></div>
        <div data-results class="stack ${query ? "" : "hidden"}">${query ? results(k) : ""}</div>
        <div data-home class="${query ? "hidden" : ""}">${intro}
          <div class="units">${units_}</div>
          <a class="hero-card row grand" href="#/${course.id}/quiz/grand">${icon("trophy")}<span class="grow"><b>${k("Grand Quiz", "الاختبار الكبير")}</b><p>${esc(k(course.grandNote.en, course.grandNote.ar))}</p></span>${starRow(p.stars.grand || 0, k)}</a>
          ${earned(units, p) ? `<a class="btn coral wide" href="#/${course.id}/certificate">${icon("medal")}${k("See my certificate", "شاهد شهادتي")}</a>`
            : `<p class="small muted row">${icon("medal")}<span>${k("Read every lesson and get two stars in each unit quiz to earn your certificate.", "اقرأ كل الدروس واحصل على نجمتين في اختبار كل وحدة لتنال شهادتك.")}</span></p>`}
          <a class="btn ghost wide" href="#/${course.id}/print/all/all">${icon("scroll")}${k("Print the lessons", "طباعة الدروس")}</a>
          <button class="btn ghost wide" data-share>${icon("image")}${k("Share this section as an image", "شارك هذا القسم كصورة")}</button>
          ${teens}</div>`;
    },
    bind(box, paint) {
      box.addEventListener("input", (e) => {
        if (!e.target.matches("[data-q]")) return;
        query = e.target.value.trim();
        const [k] = langOf(course);
        $("[data-results]", box).innerHTML = query ? results(k) : "";
        $("[data-results]", box).classList.toggle("hidden", !query); $("[data-home]", box).classList.toggle("hidden", !!query);
      });
      box.addEventListener("click", (e) => {
        const [k, ar] = langOf(course);
        if (e.target.closest("[data-intro]")) { fullIntro = !fullIntro; paint(); }
        if (e.target.closest("[data-share]")) shareCard({ ar, color: "#3d3290", icon: course.icon, caption: k(course.share.en, course.share.ar),
          title: k(course.hero.en, course.hero.ar), points: units.map((u) => k(u.title.en, u.title.ar)) });
        const row = e.target.closest("[data-plan]");
        if (row) {
          const i = Number(row.dataset.plan), done = plan();
          store.set("teensPlan", { day: dayKey(), done: done.includes(i) ? done.filter((x) => x !== i) : [...done, i] });
          $("[data-planbox]", box).innerHTML = planHTML(k); $(`[data-plan="${i}"]`, box).focus();
        }
      });
    },
  });
}

// ---------- Unit ----------
async function unitView(course, { unit: id }) {
  const unit = (await content(course)).units.find((u) => u.id === id);
  if (!unit) { location.hash = `#/${course.id}`; return { html: loading() }; }
  return page(course, {
    title: (k) => k(unit.title.en, unit.title.ar), back: `#/${course.id}`,
    draw(k) {
      const p = progressOf(course);
      return `<div class="unit-head" style="--c:${tint(unit)}">${icon(sym(unit.icon))}<p>${esc(k(unit.subtitle.en, unit.subtitle.ar))}</p></div>
        <div class="stack">${unit.lessons.map((l, i) => `<a class="lesson-row" href="#/${course.id}/lesson/${unit.id}/${i + 1}" style="--c:${tint(unit)}"><span class="ico">${icon(sym(l.icon))}</span>
          <span class="grow"><small>${k(`Lesson ${i + 1}`, `الدرس ${i + 1}`)}</small><b>${esc(k(l.title.en, l.title.ar))}</b></span>${p.lessons.includes(l.key) ? `<span class="tick" role="img" aria-label="${k("Finished", "مكتمل")}">${icon("check")}</span>` : icon("chevron-right", "flip")}</a>`).join("")}
        <a class="lesson-row quiz" href="#/${course.id}/quiz/${unit.id}" style="--c:${tint(unit)}"><span class="ico">${icon("question")}</span><span class="grow"><b>${k(`Unit quiz · ${unit.quiz.length} questions`, `اختبار الوحدة · ${unit.quiz.length} ${unit.quiz.length > 10 ? "سؤالًا" : "أسئلة"}`)}</b></span>${starRow(p.stars[unit.id] || 0, k)}</a></div>
        <a class="btn ghost wide" href="#/${course.id}/print/${unit.id}/all">${icon("scroll")}${k("Print this unit", "طباعة هذه الوحدة")}</a>`;
    },
  });
}

// ---------- Lesson ----------
/** Everything between a lesson's heading and its buttons; used on screen and on paper. */
function lessonBody(course, unit, lesson, hafs, k, ar, { state = null, answers = true } = {}) {
  const c = tint(unit), teens = course.id === "teens";
  const box = (ic, title, text, color) => `<section class="learn-box" style="--c:${color}">${icon(ic)}<div><h2>${title}</h2><p>${esc(text)}</p></div></section>`;
  const list = (title, items, ic, color, k) => `<section class="learn-box list-box" style="--c:${color}"><div><h2>${title}</h2><ul>${items.map((x) => `<li>${icon(ic)}<span>${esc(k(x.en, x.ar))}</span></li>`).join("")}</ul></div></section>`;
  const quote = (k, ar) => {
    const q = evidence(lesson, ar, hafs);
    if (!q || !q.arabic.trim()) return q ? `<div class="keyverse center"><p>${esc(q.meaning)}</p><div class="small muted">${esc(q.source)}</div></div>` : "";
    return `<div class="keyverse center"><div class="label">${q.isQuran ? k("From the Quran", "من القرآن") : k("From the Sunnah", "من السنة")}</div>
      <div class="arabic ${q.hafs ? "hafs" : ""}" lang="ar">${esc(q.arabic)}</div><p>${esc(q.meaning)}</p><div class="small muted">${esc(q.source)}</div></div>`;
  };
  const g = (v) => k(v.en, v.ar);
  const parts = course.id === "youth" ? youthParts({ lesson, k, c, box, quote: quote(k, ar), tint: TINT, state, answers }) : teens ? `
        ${list(k("The challenge", "التحدي"), lesson.signs, "info", TINT.orange, k)}
        ${box("sparkle", k("Understand it", "افهم الأمر"), g(lesson.understand), c)}
        ${quote(k, ar)}
        ${list(k("What Islam teaches you to do", "ماذا يعلّمك الإسلام؟"), lesson.solutions, "check", TINT.green, k)}
        <div class="hero-card"><b style="color:#f8dc9b">${k("They faced it too", "قدوات من قبلنا")}</b><p style="opacity:1">${esc(g(lesson.example))}</p><small style="color:#f8dc9b">${esc(g(lesson.exampleSource))}</small></div>
        ${box("chat", k("Words you can use", "كلمات يمكنك قولها"), g(lesson.say), TINT.blue)}
        ${box("target", k("This week's challenge", "تحدي الأسبوع"), g(lesson.activity), TINT.orange)}
        ${box("question", k("Ask yourself", "اسأل نفسك"), g(lesson.reflect), TINT.purple)}
        ${lesson.note ? box("phone", k("Get help now", "اطلب المساعدة الآن"), g(lesson.note), "#c2453d") : ""}` : `
        ${list(k("Remember", "تذكّر"), lesson.points, "fav", c, k)}
        ${quote(k, ar)}
        ${kidsExtras({ lesson, k, box, tint: TINT, state, answers })}
        ${box("hands", k("Try it!", "جرّب بنفسك!"), g(lesson.activity), TINT.orange)}
        ${box("chat", k("Talk about it", "تحاوروا"), g(lesson.talk), TINT.blue)}`;
  return `<p class="story">${esc(g(lesson.story))}</p><div class="stack">${parts}</div>`;
}
async function lessonView(course, { unit: id, n }) {
  const unit = (await content(course)).units.find((u) => u.id === id), i = Number(n) - 1, lesson = unit?.lessons[i];
  if (!lesson) { location.hash = `#/${course.id}`; return { html: loading() }; }
  const hafs = await loadHafs();
  if (!hafs) await deviceVerse(lesson).catch(() => {});
  const last = i === unit.lessons.length - 1, c = tint(unit), teens = course.id === "teens", state = course.id === "youth" ? youthState(lesson) : teens ? null : {};
  const next = last ? `#/${course.id}/quiz/${unit.id}` : `#/${course.id}/lesson/${unit.id}/${i + 2}`;
  return page(course, {
    title: (k) => k(lesson.title.en, lesson.title.ar), back: `#/${course.id}/unit/${unit.id}`,
    draw(k, ar) {
      return `<div class="lesson-sub" style="--c:${c}"><span class="ico">${icon(sym(lesson.icon))}</span>${k(`${unit.title.en} · Lesson ${i + 1} of ${unit.lessons.length}`, `${unit.title.ar} · الدرس ${i + 1} من ${unit.lessons.length}`)}</div>
        <a class="btn coral no-print" style="margin:12px 0" href="#/${course.id}/print/${unit.id}/${i + 1}">${icon("scroll")}${k("Print this lesson", "طباعة هذا الدرس")}</a>
        ${lessonBody(course, unit, lesson, hafs, k, ar, { state })}
        <div class="learn-actions"><a class="btn coral wide" href="${next}" data-done>${last ? k("Done! Start the quiz", "أنهيت! ابدأ الاختبار") : k("Done! Next lesson", "أنهيت! الدرس التالي")}</a>
          ${i > 0 ? `<a class="btn ghost" href="#/${course.id}/lesson/${unit.id}/${i}">${icon("chevron-left", "flip")}${k("Previous", "السابق")}</a>` : ""}
          <button class="btn ghost" data-share>${icon("image")}${k("Share as image", "مشاركة كصورة")}</button></div>`;
    },
    bind(root, paint) {
      root.addEventListener("click", (e) => {
        const focus = state && youthTap(e, lesson, state);
        if (focus) { paint(); $(focus, root)?.focus({ preventScroll: true }); }
        if (e.target.closest("[data-done]")) finish(course, lesson.key);
        if (e.target.closest("[data-share]")) {
          const [k, ar] = langOf(course);
          shareCard({ ar, color: c, icon: sym(lesson.icon), caption: k(`${course.name.en} · ${unit.title.en}`, `${course.name.ar} · ${unit.title.ar}`), title: k(lesson.title.en, lesson.title.ar),
            listTitle: teens ? k("What Islam teaches you to do", "ماذا يعلّمك الإسلام؟") : course.id === "youth" ? k("Big ideas", "أفكار كبيرة") : k("Remember", "تذكّر"),
            points: (teens ? lesson.solutions : course.id === "youth" ? lesson.ideas.map((x) => x.title) : lesson.points).map((x) => k(x.en, x.ar)), quote: evidence(lesson, ar, hafs) });
        }
      });
    },
  });
}

// ---------- Print: one lesson, its unit or the whole section, with the unit quiz and its answers shown or hidden ----------
function quizOnPaper(unit, k, ar, answers) {
  const g = (v) => esc(k(v.en, v.ar)), letters = ar ? ["أ", "ب", "ج", "د"] : ["A", "B", "C", "D"];
  // The right answer comes first in the file: turn the options, always by the same amount, so paper and key agree.
  const turned = (q, i) => q.options.map((_, j) => q.options[(j + (i * 5 + 1)) % q.options.length]);
  return `<article class="handout paper-quiz" style="--c:${tint(unit)}"><h2 class="handout-title">${k(`Quiz: ${unit.title.en}`, `اختبار: ${unit.title.ar}`)}</h2>
    <ol>${unit.quiz.map((q, i) => `<li><b>${g(q.question)}</b><div class="paper-options">${turned(q, i).map((o, j) => `<span>${letters[j]}) ${g(o)}</span>`).join("")}</div></li>`).join("")}</ol>
    ${answers ? `<div class="answers"><b>${k("Answers", "الإجابات")}</b><ol>${unit.quiz.map((q, i) => `<li><b class="filled">${letters[turned(q, i).indexOf(q.options[0])]}) ${g(q.options[0])}</b><br><small>${g(q.why)}</small></li>`).join("")}</ol></div>` : ""}</article>`;
}
async function printView(course, { unit: id, n }) {
  const { units } = await content(course), whole = id === "all", unit = whole ? units[0] : units.find((u) => u.id === id), at = n === "all" ? 0 : Number(n) - 1;
  if (!unit?.lessons[at]) { location.hash = `#/${course.id}`; return { html: loading() }; }
  let scope = whole ? "section" : n === "all" ? "unit" : "lesson";
  const show = { quiz: scope !== "lesson", answers: true }, hafs = await loadHafs();
  if (!hafs) await deviceVerse({ verse: {} }).catch(() => {});
  return page(course, {
    title: (k) => scope === "lesson" ? k("Print the lesson", "طباعة الدرس") : k("Print the lessons", "طباعة الدروس"),
    back: whole ? `#/${course.id}` : n === "all" ? `#/${course.id}/unit/${unit.id}` : `#/${course.id}/lesson/${unit.id}/${at + 1}`,
    draw(k, ar) {
      const scopes = [...(whole || n === "all" ? [] : [["lesson", k("This lesson", "هذا الدرس")]]), ...(whole ? [] : [["unit", k("The whole unit", "الوحدة كاملة")]]), ["section", k("The whole section", "القسم كاملًا")]];
      const option = (key, label) => `<label class="print-option"><input type="checkbox" data-show="${key}" ${show[key] ? "checked" : ""}><span>${label}</span></label>`;
      const sheet = (u, l, i) => `<article class="handout" style="--c:${tint(u)}"><div class="sheet-head"><img src="assets/icon-512.png" alt=""><span>${esc(k(`${course.name.en} · ${u.title.en} · Lesson ${i + 1}`, `${course.name.ar} · ${u.title.ar} · الدرس ${i + 1}`))}</span></div>
        <h2 class="handout-title">${esc(k(l.title.en, l.title.ar))}</h2>${lessonBody(course, u, l, hafs, k, ar, { answers: show.answers })}</article>`;
      return `<div class="card no-print print-panel"><b>${k("What should be printed?", "ماذا تريد أن تطبع؟")}</b><div class="chips-row">${scopes.map(([key, label]) => `<button class="chip ${scope === key ? "on" : ""}" data-scope="${key}" aria-pressed="${scope === key}">${label}</button>`).join("")}</div>
        ${option("quiz", k("Add the unit quiz", "إضافة اختبار الوحدة"))}${show.quiz || course.id !== "teens" ? option("answers", course.id !== "teens" ? k("Show the answers", "إظهار الإجابات") : k("Show the quiz answers", "إظهار إجابات الاختبار")) : ""}
        <div><button class="btn coral" data-print>${icon("scroll")}${k("Print or save as PDF", "طباعة أو حفظ PDF")}</button></div></div>
        ${(scope === "section" ? units : [unit]).map((u) => u.lessons.map((l, i) => scope === "lesson" && i !== at ? "" : sheet(u, l, i)).join("") + (show.quiz ? quizOnPaper(u, k, ar, show.answers) : "")).join("")}`;
    },
    bind(root, paint) {
      root.addEventListener("click", (e) => {
        if (e.target.closest("[data-print]")) window.print();
        const chip = e.target.closest("[data-scope]");
        if (chip) { scope = chip.dataset.scope; if (scope !== "lesson") show.quiz = true; paint(); $(`[data-scope="${scope}"]`, root).focus({ preventScroll: true }); }
      });
      root.addEventListener("change", (e) => { const key = e.target.dataset.show; if (key) { show[key] = e.target.checked; paint(); $(`[data-show="${key}"]`, root).focus({ preventScroll: true }); } });
    },
  });
}

// ---------- Quiz ----------
async function quizView(course, { unit: id }) {
  const { units } = await content(course), unit = units.find((u) => u.id === id);
  if (!unit && id !== "grand") { location.hash = `#/${course.id}`; return { html: loading() }; }
  const title = unit ? unit.title : txt("Grand Quiz", "الاختبار الكبير"), c = unit ? tint(unit) : "#4338a8";
  // The first option in the file is the right answer; both questions and options are shuffled for display.
  const start = () => ({ index: 0, score: 0, picked: null, items: shuffled(unit ? unit.quiz : units.flatMap((u) => u.quiz)).slice(0, unit ? undefined : course.grand).map((q) => ({ q, options: shuffled(q.options) })) });
  let quiz = start();
  return page(course, {
    title: (k) => k(`Quiz: ${title.en}`, `اختبار: ${title.ar}`), back: unit ? `#/${course.id}/unit/${id}` : `#/${course.id}`,
    draw(k) {
      const item = quiz.items[quiz.index], total = quiz.items.length;
      if (!item) {
        const n = starsFor(quiz.score, total);
        return `<div class="card center result"><div class="trophy">${icon(n === 3 ? "trophy" : "fav")}</div>${starRow(n, k)}<h2 tabindex="-1" data-focus>${k(`${quiz.score} out of ${total}`, `${quiz.score} من ${total}`)}</h2>
          <p>${[k("Every learner starts somewhere. Read the lessons again, then try once more!", "كل متعلّم يبدأ بخطوة. راجع الدروس ثم حاول من جديد!"), k("Good start! Read the lessons again and come back.", "بداية طيبة! راجع الدروس ثم عد إلينا."),
            k("Great work! One more try could win the third star.", "عمل رائع! محاولة أخرى وتنال النجمة الثالثة."), k("Perfect! May Allah increase you in knowledge.", "ممتاز! زادك الله علمًا.")][n]}</p>
          <button class="btn coral wide" data-again>${icon("refresh")}${k("Try again", "حاول مرة أخرى")}</button>
          <button class="btn ghost wide" data-share>${icon("image")}${k("Share my result", "شارك نتيجتي")}</button>
          <a class="btn ghost wide" href="#/${course.id}">${k("Back to lessons", "العودة إلى الدروس")}</a></div>`;
      }
      const right = item.q.options[0], picked = quiz.picked;
      return `<div style="--c:${c}">${bar(quiz.index, total)}<p class="small muted">${k(`Question ${quiz.index + 1} of ${total}`, `السؤال ${quiz.index + 1} من ${total}`)}</p>
        <h2 class="question" tabindex="-1" data-focus>${esc(k(item.q.question.en, item.q.question.ar))}</h2>
        <div class="stack">${item.options.map((o, i) => { const state = !picked ? "" : o === right ? "right" : o === picked ? "wrong" : "";
          return `<button class="answer ${state}" data-pick="${i}" ${picked ? "disabled" : ""}><span class="grow">${esc(k(o.en, o.ar))}</span>${state ? icon(state === "right" ? "check" : "x") : ""}${state ? `<span class="sr">${state === "right" ? k("Right answer", "الإجابة الصحيحة") : k("Not this one", "ليست هذه")}</span>` : ""}</button>`; }).join("")}</div>
        <div role="status">${picked ? `<div class="feedback ${picked === right ? "good" : ""}"><b>${picked === right ? k("Well done, MashaAllah!", "أحسنت، ما شاء الله!") : k("Good try! Now you know:", "محاولة جيدة! والآن تعلّمت:")}</b><p>${esc(k(item.q.why.en, item.q.why.ar))}</p>
          <button class="btn coral wide" data-next>${quiz.index + 1 === total ? k("See my stars", "شاهد نجومي") : k("Next", "التالي")}</button></div>` : ""}</div></div>`;
    },
    bind(box, paint) {
      box.addEventListener("click", (e) => {
        const pick = e.target.closest("[data-pick]"), item = quiz.items[quiz.index];
        if (pick && item && !quiz.picked) {
          quiz.picked = item.options[Number(pick.dataset.pick)];
          if (quiz.picked === item.q.options[0]) quiz.score++;
          paint(); $("[data-next]", box).focus({ preventScroll: true }); $("[data-next]", box).scrollIntoView({ block: "nearest", behavior: "smooth" });
        } else if (e.target.closest("[data-next]")) {
          quiz.picked = null; quiz.index++;
          if (quiz.index === quiz.items.length) record(course, id, starsFor(quiz.score, quiz.items.length));
          paint(); $("[data-focus]", box).focus({ preventScroll: true }); window.scrollTo({ top: 0 });
        } else if (e.target.closest("[data-again]")) { quiz = start(); paint(); window.scrollTo({ top: 0 }); }
        else if (e.target.closest("[data-share]")) {
          const [k, ar] = langOf(course), total = quiz.items.length, n = starsFor(quiz.score, total);
          shareCard({ ar, color: c, icon: n === 3 ? "trophy" : "fav", caption: k(`${course.name.en} · ${title.en}`, `${course.name.ar} · ${title.ar}`), title: k(`${quiz.score} out of ${total}`, `${quiz.score} من ${total}`), stars: n,
            footnote: k("Alhamdulillah, I finished this quiz! Can you try it too?", "الحمد لله، أنهيت هذا الاختبار! هل تجرّبه أنت أيضًا؟") });
        }
      });
    },
  });
}

// ---------- Certificate ----------
async function certificateView(course) {
  const { units } = await content(course);
  if (!earned(units, progressOf(course))) { location.hash = `#/${course.id}`; return { html: loading() }; }
  let name = "", canvas = null, turn = 0;
  const redraw = async (box) => {
    const [k, ar] = langOf(course), mine = ++turn;
    const drawn = await drawCard({ ar, color: "#3d3290", icon: "medal", caption: k("This is to celebrate", "نهنّئ"), title: name || "✦ ✦ ✦", heading: k("Certificate of Learning", "شهادة تقدير"),
      footnote: k(course.certificate.en, course.certificate.ar), dua: "رَبِّ زِدْنِي عِلْمًا" });
    if (mine !== turn) return;
    canvas = drawn;
    const img = $("[data-cert]", box); if (img) img.src = canvas.toDataURL("image/png");
  };
  return page(course, {
    title: (k) => k("My Certificate", "شهادتي"), back: `#/${course.id}`,
    draw: (k) => `<img class="cert" data-cert alt="${k("Certificate of Learning", "شهادة تقدير")}"><div class="field"><label for="cert-name">${k("Write your name", "اكتب اسمك")}</label><input id="cert-name" data-name maxlength="40" autocomplete="off" value="${esc(name)}"></div>
      <button class="btn coral wide" data-share style="margin-top:12px">${icon("share")}${k("Share or save", "مشاركة أو حفظ")}</button>`,
    bind(box) {
      redraw(box);
      box.addEventListener("input", (e) => { if (e.target.matches("[data-name]")) { name = e.target.value.trim(); redraw(box); } });
      box.addEventListener("click", (e) => { if (e.target.closest("[data-course-lang]")) redraw(box); if (e.target.closest("[data-share]") && canvas) shareCanvas(canvas, "maseed-certificate.png"); });
    },
  });
}

// ---------- Share picture ----------
const SANS = '-apple-system, "Segoe UI", Roboto, "Noto Sans Arabic", sans-serif';
async function iconImage(name, color) {
  const svg = icon(name).replace("<svg", `<svg xmlns="http://www.w3.org/2000/svg" width="132" height="132" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" color="${color}"`);
  const img = new Image(); img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await img.decode().catch(() => {});
  return img;
}
/** Lesson, result, section or certificate as a 1080 px wide picture with the MASEED mark; its height follows the text. */
export async function drawCard({ ar, color, icon: ic, heading, caption, title, stars, listTitle, points = [], quote, footnote, dua }) {
  const W = 1080, PAD = 72, measure = document.createElement("canvas").getContext("2d");
  const [glyph, mark] = await Promise.all([iconImage(ic, "#fff"), (async () => { const m = new Image(); m.src = "assets/brand-mark.png"; await m.decode().catch(() => {}); return m; })()]);
  const lines = (text, font, max, rtl) => {
    measure.font = font; measure.direction = rtl ? "rtl" : "ltr";
    const out = []; let line = "";
    for (const w of text.split(/\s+/)) { const test = line ? `${line} ${w}` : w; if (measure.measureText(test).width > max && line) { out.push(line); line = w; } else line = test; }
    if (line) out.push(line);
    return out;
  };
  const ops = []; let y = 0;
  const text = (value, { font, size, lh = size * 1.4, fill, align = "center", max = W - PAD * 2, rtl = ar, inset = 0 }) => {
    const x = align === "center" ? W / 2 : rtl ? W - PAD - inset : PAD + inset;
    for (const l of lines(value, font, max - inset, rtl)) { const at = y + lh * 0.72; ops.push((g) => { g.font = font; g.fillStyle = fill; g.direction = rtl ? "rtl" : "ltr"; g.textAlign = align === "center" ? "center" : "start"; g.fillText(l, x, at); }); y += lh; }
  };
  // Header
  y = 56; { const at = y; ops.push((g) => glyph.width && g.drawImage(glyph, W / 2 - 60, at, 120, 120)); } y += 140;
  if (heading) { text(heading, { font: `700 44px ${SANS}`, size: 44, fill: "#f8dc9b" }); y += 6; }
  text(caption, { font: `600 32px ${SANS}`, size: 32, fill: "rgba(255,255,255,.88)" }); y += 6;
  text(title, { font: `700 60px ${SANS}`, size: 60, lh: 78, fill: "#fff" });
  if (stars != null) { const at = y + 64; ops.push((g) => { g.font = "76px serif"; g.textAlign = "center"; g.direction = "ltr"; [0, 1, 2].forEach((i) => { g.fillStyle = i < stars ? "#ffd76a" : "rgba(255,255,255,.35)"; g.fillText("★", W / 2 + (i - 1) * 96, at); }); }); y += 90; }
  const headerEnd = y + 44; y = headerEnd + 48;
  // Body
  const ink = "#2a2340";
  if (listTitle) { text(listTitle, { font: `700 38px ${SANS}`, size: 38, fill: color, align: "start" }); y += 12; }
  for (const p of points) {
    const at = y + 34; ops.push((g) => { g.font = "30px serif"; g.fillStyle = "#d99a2b"; g.direction = "ltr"; g.textAlign = "center"; g.fillText("★", ar ? W - PAD - 16 : PAD + 16, at); });
    text(p, { font: `400 34px ${SANS}`, size: 34, lh: 48, fill: ink, align: "start", inset: 50 }); y += 14;
  }
  if (quote?.arabic) {
    y += 20; const top = y; y += 34; const slot = ops.length; ops.push(null);
    const font = quote.isQuran ? canvasQuranFont(48, quote.hafs) : '46px "Amiri", "Geeza Pro", "Noto Naskh Arabic", serif';
    text(quote.arabic, { font, size: 48, lh: 94, fill: ink, max: W - PAD * 2 - 80, rtl: true }); y += 8;
    text(quote.meaning, { font: `400 30px ${SANS}`, size: 30, lh: 44, fill: ink, max: W - PAD * 2 - 80 }); y += 8;
    text(quote.source, { font: `600 27px ${SANS}`, size: 27, fill: "#9c6a10", max: W - PAD * 2 - 80 }); y += 28;
    const bottom = y; ops[slot] = (g) => { g.fillStyle = "rgba(255,255,255,.75)"; g.strokeStyle = "#d9b45f"; g.lineWidth = 3; g.beginPath(); g.rect(PAD, top, W - PAD * 2, bottom - top); g.fill(); g.stroke(); };
  }
  if (footnote) { y += 10; text(footnote, { font: `600 36px ${SANS}`, size: 36, lh: 54, fill: ink }); }
  if (dua) { y += 16; text(dua, { font: '56px "Amiri", "Geeza Pro", serif', size: 56, lh: 96, fill: "#9c6a10", rtl: true }); }
  const FOOT = 190, H = Math.max(points.length ? 1350 : 1080, Math.ceil(y + 56 + FOOT));
  const canvas = document.createElement("canvas"); canvas.width = W; canvas.height = H;
  const g = canvas.getContext("2d");
  g.fillStyle = "#fbf5e6"; g.fillRect(0, 0, W, H);
  const head = g.createLinearGradient(0, 0, W, headerEnd); head.addColorStop(0, color); head.addColorStop(1, "#1f1a55");
  g.fillStyle = head; g.fillRect(0, 0, W, headerEnd);
  g.fillStyle = "#1f1a55"; g.fillRect(0, H - FOOT, W, FOOT); g.fillStyle = "#d99a2b"; g.fillRect(0, H - FOOT, W, 5);
  ops.forEach((op) => op(g));
  if (mark.width) g.drawImage(mark, W / 2 - 210, H - FOOT + 45, 100, 100);
  g.textAlign = "left"; g.direction = "ltr"; g.fillStyle = "#f2c066"; g.font = '50px "Amiri", "Geeza Pro", serif'; g.fillText("المسيد", W / 2 - 84, H - FOOT + 92);
  g.fillStyle = "#fff"; g.font = "700 26px Georgia, serif"; g.fillText("M A S E E D", W / 2 - 84, H - FOOT + 138);
  return canvas;
}
export async function shareCard(options) { shareCanvas(await drawCard(options), "maseed.png"); }

/** The big tiles for the Knowledge page. */
export function courseTiles() {
  return `<div class="grid course-tiles" style="--min:260px">${Object.values(COURSES).map((c) => { const p = progressOf(c), [k, ar] = [(en, a) => isAr() ? a : en, isAr()];
    return `<a class="hero-card row" href="#/${c.id}"><span class="star">${icon(c.icon)}</span><div><div class="${ar ? "big" : ""}" style="font-size:22px;font-weight:700">${esc(k(c.name.en, c.name.ar))}</div><p>${esc(k(c.lead.en, c.lead.ar))}</p>${p.lessons.length ? `<small style="color:#f8dc9b">${ar ? `أنهيت ${arDigits(p.lessons.length)} من الدروس` : `${p.lessons.length} lessons finished`}</small>` : ""}</div></a>`; }).join("")}</div>`;
}
export function learnRoutes(route) {
  for (const c of Object.values(COURSES)) {
    route(`/${c.id}`, () => homeView(c)); route(`/${c.id}/unit/:unit`, (p) => unitView(c, p)); route(`/${c.id}/lesson/:unit/:n`, (p) => lessonView(c, p));
    route(`/${c.id}/quiz/:unit`, (p) => quizView(c, p)); route(`/${c.id}/print/:unit/:n`, (p) => printView(c, p)); route(`/${c.id}/certificate`, () => certificateView(c));
  }
}
