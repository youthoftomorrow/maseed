// Knowledge hub: pillars, Islam & Sunnah, prophets (Muhammad ﷺ first) and their family tree, caliphs and companions,
// step-by-step guides with Tawaf/Sa'i counters, New to Islam, hadith collections and the 99 Names.
import { C, SURAHS, kn, store, t, isAr, esc, icon, head, player, copyText, shareImage, nf, dayOfYearSeed, modal, $, $$ } from "./core.js";
import { courseTiles } from "./learn.js";
import { schoolCard } from "./school.js";
import { circlesCard } from "./circles.js";
import { duaCard, bindDuaCards, duaOfTheDay } from "./duas.js";

const allArticles = () => [...C.pillars, ...C.islamSunnah, ...C.prophets, ...C.khulafa, ...C.companions];
const muhammad = () => C.prophets.find((p) => p.id === "muhammad");
const GUIDE_ICON = { umrah: "kaaba", hajj: "kaaba", wudu: "refresh", salah: "mosque", janazah: "moon" };
const GUIDE_AR = { umrah: "العمرة", hajj: "الحج", wudu: "الوضوء", salah: "الصلاة", janazah: "صلاة الجنازة" };
const COLORS = ["#4338a8", "#e2725b", "#2a8c8c", "#a2427a", "#d99a2b", "#6a4fb0"];
export const hadithOfTheDay = () => C.hadith[dayOfYearSeed() % C.hadith.length];

function articleTile(a, i, href = `#/article/${a.id}`) {
  return `<a class="tile" href="${href}" style="--c:${COLORS[i % COLORS.length]}"><span class="ico" style="font:700 22px var(--arabic)">${esc(a.ar.replace(/^(سيدنا |ال)/, "").trim().slice(0, 1))}</span>
    <div><b>${esc(isAr() ? a.ar : a.title)}</b>${isAr() ? "" : `<div class="ar">${esc(a.ar)}</div>`}</div><p>${esc(kn(a.subtitle))}</p></a>`;
}
function muhammadCard() {
  const m = muhammad();
  return `<a class="hero-card row" href="#/article/${m.id}" style="gap:18px"><span class="star">ﷺ</span>
    <div><div class="big">مُحَمَّدٌ رَسُولُ اللَّهِ</div><b>${esc(isAr() ? "خاتم النبيين" : "The Seal of the Prophets · خاتم النبيين")}</b><p>${esc(kn(m.subtitle))}</p></div></a>`;
}

export async function knowledgeHome() {
  const h = hadithOfTheDay();
  const html = `${head("Islamic Knowledge", "المعرفة الإسلامية")}
    <div class="grid" style="--min:300px">
      <div><h2 class="sec" style="margin-top:0">${esc(t("Dua of the day"))}</h2>${duaCard(duaOfTheDay())}</div>
      <div><h2 class="sec" style="margin-top:0">${esc(t("Hadith of the day"))}</h2>
        <a class="quote" href="#/hadith/hadith/${h.id}" style="display:block;color:inherit;text-decoration:none"><div class="arabic">${esc(h.ar)}</div><p>${esc(h.en)}</p><div class="small muted">${esc(h.narrator)} · ${esc(h.source)}</div></a></div>
    </div>
    <h2 class="sec">${esc(t("Kids & teens"))} <span class="ar">الأطفال والشباب</span></h2>
    ${schoolCard()}
    ${courseTiles()}
    ${circlesCard()}
    <h2 class="sec">${esc(isAr() ? "أركان الإسلام الخمسة" : "5 Pillars of Islam")}</h2>
    <div class="grid" style="--min:180px">${C.pillars.map((a, i) => articleTile(a, i)).join("")}</div>
    <h2 class="sec">${esc(t("Guides"))} <span class="ar">الأدلة</span></h2>
    <div class="grid" style="--min:180px">${C.guides.map((g, i) => `<a class="tile" href="#/guide/${g.id}" style="--c:${COLORS[(i + 2) % COLORS.length]}"><span class="ico">${icon(GUIDE_ICON[g.id] || "book")}</span><div><b>${esc(isAr() ? GUIDE_AR[g.id] || kn(g.title) : g.title)}</b></div><p>${esc(kn(g.subtitle))}</p></a>`).join("")}
      <a class="tile" href="#/new-muslim" style="--c:#2a8c8c"><span class="ico">${icon("heart")}</span><div><b>${esc(t("New to Islam"))}</b>${isAr() ? "" : `<div class="ar">مسلم جديد</div>`}</div><p>${esc(isAr() ? "خطوات بسيطة وتعليم الأساسيات" : "Simple first steps, and how to teach the basics")}</p></a></div>
    <h2 class="sec">${esc(t("Prophets"))} <span class="ar">قصص الأنبياء</span><a href="#/prophets">${esc(isAr() ? "الكل" : "All 25")} ›</a></h2>
    ${muhammadCard()}
    <div class="grid" style="--min:170px;margin-top:12px">${C.prophets.filter((p) => p.id !== "muhammad").slice(0, 6).map((a, i) => articleTile(a, i)).join("")}</div>
    <div class="row wrap" style="margin-top:12px"><a class="btn soft" href="#/tree">${icon("tree")}${esc(t("Family tree"))}</a><a class="btn soft" href="#/companions">${icon("people")}${esc(t("Companions"))}</a></div>
    <h2 class="sec">${esc(t("Hadith"))} <span class="ar">الحديث</span></h2>
    <div class="grid" style="--min:200px">
      <a class="tile" href="#/hadith/nawawi" style="--c:#4338a8"><span class="ico">${icon("scroll")}</span><div><b>${esc(isAr() ? "الأربعون النووية" : "An-Nawawi's 40 Hadith")}</b></div><p>${nf(C.nawawi.length)} ${esc(isAr() ? "حديثًا" : "hadith")}</p></a>
      <a class="tile" href="#/hadith/qudsi" style="--c:#a2427a"><span class="ico">${icon("star")}</span><div><b>${esc(t("Hadith Qudsi"))}</b></div><p>${nf(C.qudsi.length)}</p></a>
      <a class="tile" href="#/hadith/hadith" style="--c:#2a8c8c"><span class="ico">${icon("book")}</span><div><b>${esc(t("Collection"))}</b></div><p>${nf(C.hadith.length)}</p></a>
      <a class="tile" href="#/names" style="--c:#d99a2b"><span class="ico" style="font:22px var(--arabic)">الله</span><div><b>${esc(t("Names of Allah"))}</b></div><p>${nf(99)}</p></a>
    </div>
    <h2 class="sec">${esc(isAr() ? "الإسلام والسنة" : "Islam & Sunnah")}</h2>
    <div class="grid" style="--min:220px">${C.islamSunnah.map((a, i) => articleTile(a, i + 3)).join("")}</div>
    <h2 class="sec">${esc(t("Popular surahs"))} <span class="ar">سور مختارة</span></h2>
    <div class="list">${C.popularSurahs.map((p) => `<a class="item" href="#/surah/${p.surah}${p.ayah ? `?ayah=${p.ayah}` : ""}"><span class="num">${nf(p.surah)}</span><div><div class="t">${esc(isAr() ? p.ar : p.title)}</div><div class="s">${esc(kn(p.note))}</div></div>${isAr() ? "" : `<div class="end"><span class="ar">${esc(p.ar)}</span></div>`}</a>`).join("")}</div>`;
  return { title: "Knowledge", html, mount(root) { bindDuaCards(root, C.duas); } };
}

export async function articleView({ id }) {
  const a = allArticles().find((x) => x.id === id);
  if (!a) return { html: `<div class="empty">404</div>` };
  const back = C.prophets.includes(a) ? "#/prophets" : C.khulafa.includes(a) || C.companions.includes(a) ? "#/companions" : "#/knowledge";
  const html = `${head(a.title, a.ar, { back })}
    <p class="muted" style="margin-top:-10px">${esc(kn(a.subtitle))}</p>
    ${a.keyAr ? `<div class="keyverse"><div class="arabic">${esc(a.keyAr)}</div>${a.keyMeaning && !isAr() ? `<p style="margin:8px 0 0">${esc(a.keyMeaning)}</p>` : ""}${a.keyRef ? `<div class="small muted">${esc(kn(a.keyRef))}</div>` : ""}</div>` : ""}
    <div class="prose">${a.sections.map((s) => `${s.h ? `<h3>${esc(kn(s.h))}</h3>` : ""}<p>${esc(kn(s.b))}</p>`).join("")}</div>
    ${a.refs.length ? `<div class="refs"><b>${esc(t("Sources"))}</b><ul>${a.refs.map((r) => `<li>${esc(kn(r))}</li>`).join("")}</ul></div>` : ""}`;
  return { title: a.title, html };
}

export async function prophetsView() {
  const html = `${head("Stories of the Prophets", "قصص الأنبياء", { back: "#/knowledge", extra: `<a class="btn soft" href="#/tree">${icon("tree")}${esc(t("Family tree"))}</a>` })}
    ${muhammadCard()}
    <div class="grid" style="--min:180px;margin-top:14px">${C.prophets.filter((p) => p.id !== "muhammad").map((a, i) => articleTile(a, i)).join("")}</div>`;
  return { title: "Prophets", html };
}

export async function treeView() {
  const node = (n) => `<li class="${n.generations ? "gen" : ""}">
      <${n.prophet ? `a href="#/article/${n.id}"` : "span"} class="node ${n.id === "muhammad" ? "muhammad" : ""}">
        <b>${esc(isAr() ? n.ar : n.name)}</b>${isAr() ? "" : `<span class="ar">${esc(n.ar)}</span>`}
        <span class="small" style="opacity:.75">${esc(kn(n.relation))}</span><span class="badge ${n.source === "Quran" ? "indigo" : n.source === "Hadith" ? "coral" : ""}">${esc(kn(n.source))}</span>
      </${n.prophet ? "a" : "span"}>${n.children.length ? `<ul>${n.children.map(node).join("")}</ul>` : ""}</li>`;
  const html = `${head("Family tree of the prophets", "شجرة الأنبياء", { back: "#/prophets" })}
    <div class="notice indigo">${icon("info")}<div>${esc(isAr() ? "الخط المتصل: أب وابن أو أخ. المتقطع: بينهما أجيال كثيرة. الشارة تبيّن المصدر: القرآن والحديث يقين، وأنساب المؤرخين تقريبية." : "Solid line: parent and child (or siblings). Dashed: many generations between. The badge shows the source: Quran and hadith are certain; historians' genealogies are approximate.")}</div></div>
    <div class="card scroll-x" style="margin-top:14px"><div class="tree"><ul>${node(C.familyTree)}</ul></div></div>`;
  return { title: "Family tree", html };
}

export async function companionsView() {
  const html = `${head("Companions of the Prophet ﷺ", "الصحابة الكرام", { back: "#/knowledge" })}
    <h2 class="sec">${esc(t("Rightly guided caliphs"))} <span class="ar">الخلفاء الراشدون</span></h2>
    <div class="grid" style="--min:200px">${C.khulafa.map((a, i) => articleTile(a, i)).join("")}</div>
    <h2 class="sec">${esc(t("Companions"))} <span class="ar">من أعلام الصحابة</span></h2>
    <div class="grid" style="--min:200px">${C.companions.map((a, i) => articleTile(a, i + 2)).join("")}</div>
    <h2 class="sec">${esc(t("The ten promised Paradise"))} <span class="ar">العشرة المبشرون بالجنة</span></h2>
    <div class="list">${C.tenPromised.map((p, i) => `<${p.article ? `a href="#/article/${p.article}"` : "div"} class="item"><span class="num">${nf(i + 1)}</span><div class="grow"><div class="t">${esc(isAr() ? p.ar : p.name)}</div>${p.note ? `<div class="s">${esc(kn(p.note))}</div>` : ""}</div>${isAr() ? "" : `<div class="end"><span class="ar">${esc(p.ar)}</span></div>`}</${p.article ? "a" : "div"}>`).join("")}</div>
    <div class="refs"><b>${esc(t("Sources"))}</b><ul>${C.tenPromisedRefs.map((r) => `<li>${esc(kn(r))}</li>`).join("")}</ul></div>`;
  return { title: "Companions", html };
}

export async function guideView({ id }) {
  const g = C.guides.find((x) => x.id === id);
  if (!g) return { html: `<div class="empty">404</div>` };
  let lastStage = null;
  const steps = g.steps.map((s, i) => {
    const stage = s.stage && s.stage !== lastStage ? `<span class="badge coral stage">${esc(kn(s.stage))}</span>` : ""; lastStage = s.stage || lastStage;
    return `<div class="step" data-n="${nf(i + 1)}">${stage}<div class="card"><b>${esc(kn(s.title))}</b><p style="margin:6px 0 0;white-space:pre-line">${esc(kn(s.detail))}</p>
      ${s.ar ? `<div class="keyverse" style="margin:12px 0 0"><div class="arabic" style="font-family:var(--arabic);font-size:22px">${esc(s.ar)}</div>${s.meaning && !isAr() ? `<p class="small" style="margin:6px 0 0">${esc(s.meaning)}</p>` : ""}</div>` : ""}</div></div>`;
  }).join("");
  const counter = (key, label, total) => `<div class="card center" data-counter="${key}" data-total="${total}"><div class="label">${esc(label)}</div>
      <div class="counter-big" data-v>0</div><div class="muted small">/ ${nf(total)}</div>
      <div class="beads-row" style="margin:10px 0">${Array.from({ length: total }, () => "<i></i>").join("")}</div>
      <div class="row" style="justify-content:center"><button class="btn coral" data-inc>${icon("plus")}${esc(isAr() ? "شوط" : "Circuit")}</button><button class="btn ghost" data-zero>${icon("refresh")}${esc(t("Reset"))}</button></div></div>`;
  const tools = [];
  if (g.tools.includes("tawafCounter")) tools.push(counter(`tawaf-${id}`, isAr() ? "عداد الطواف" : "Tawaf counter", 7));
  if (g.tools.includes("saiCounter")) tools.push(counter(`sai-${id}`, isAr() ? "عداد السعي" : "Sa'i counter", 7));
  if (g.tools.includes("ihramChecklist")) tools.push(`<div class="card"><div class="label">${esc(isAr() ? "محظورات الإحرام" : "Ihram checklist: avoid while in ihram")}</div>${C.ihramProhibitions.map((p, i) => `<label class="check"><input type="checkbox" data-ihram="${i}"><span>${esc(kn(p))}</span></label>`).join("")}</div>`);
  const html = `${head(g.title, GUIDE_AR[g.id], { back: "#/knowledge" })}
    <p class="muted" style="margin-top:-10px">${esc(kn(g.subtitle))}</p>
    ${tools.length ? `<div class="grid" style="--min:240px;margin-bottom:20px">${tools.join("")}</div>` : ""}
    <div class="timeline">${steps}</div>
    ${g.notes.length ? `<div class="refs"><b>${esc(isAr() ? "ملاحظات ومصادر" : "Notes & sources")}</b><ul>${g.notes.map((n) => `<li>${esc(kn(n))}</li>`).join("")}</ul></div>` : ""}`;
  return { title: g.title, html, mount(root) {
    $$("[data-counter]", root).forEach((box) => {
      const key = box.dataset.counter, total = Number(box.dataset.total);
      const paint = () => { const v = store.get(key, 0); $("[data-v]", box).textContent = nf(v); $$(".beads-row i", box).forEach((b, i) => b.classList.toggle("on", i < v)); };
      $("[data-inc]", box).addEventListener("click", () => { const v = Math.min(total, store.get(key, 0) + 1); store.set(key, v); navigator.vibrate?.(v === total ? [60, 80, 60] : 20); paint(); });
      $("[data-zero]", box).addEventListener("click", () => { store.set(key, 0); paint(); });
      paint();
    });
  } };
}

export async function newMuslimView({ mode = "new" }) {
  const N = C.newMuslim;
  const steps = (list) => `<div class="timeline">${list.map((s, i) => `<div class="step" data-n="${nf(i + 1)}"><div class="card"><b>${esc(kn(s.title))}</b><p style="margin:6px 0 0">${esc(kn(s.detail))}</p></div></div>`).join("")}</div>`;
  const refs = (list) => `<div class="refs"><ul>${[].concat(list).map((r) => `<li>${esc(kn(r))}</li>`).join("")}</ul></div>`;
  const newer = `
    <div class="hero-card" style="text-align:center"><div class="big">${esc(N.shahadah.ar)}</div>${isAr() ? "" : `<p style="font-style:italic">${esc(N.shahadah.tr)}</p><p>${esc(N.shahadah.en)}</p>`}
      <button class="btn" style="background:#f2c066;color:#2b2470;margin-top:12px" data-shahadah>${icon("volume")}${esc(isAr() ? "استمع" : "Listen")}</button>
      <p class="small" style="opacity:.75">${esc(isAr() ? "الشهادتان كما يرفعهما المؤذن في الأذان (عاقب عزيز)." : "The two testimonies as the muezzin calls them in the Adhan (Aaqib Azeez).")}</p></div>
    <h2 class="sec">${esc(isAr() ? "كيف تصبح مسلمًا" : "Becoming Muslim")}</h2>${steps(N.becoming)}${refs(N.becomingRefs)}
    <h2 class="sec">${esc(isAr() ? "خطة الأشهر الأولى" : "Your first months")}</h2>
    <div class="grid" style="--min:240px">${N.plan.map((p) => `<div class="card"><span class="badge coral">${esc(kn(p.period))}</span><ul style="margin:10px 0 0;padding-inline-start:18px">${p.steps.map((s) => `<li>${esc(kn(s))}</li>`).join("")}</ul></div>`).join("")}</div>
    <div class="row wrap" style="margin-top:12px"><a class="btn soft" href="#/guide/wudu">${esc(isAr() ? "دليل الوضوء" : "Wudu guide")}</a><a class="btn soft" href="#/guide/salah">${esc(isAr() ? "دليل الصلاة" : "Salah guide")}</a></div>${refs(N.planRef)}
    <h2 class="sec">${esc(isAr() ? "أركان الإيمان الستة" : "Six pillars of faith")}</h2>
    <div class="grid" style="--min:200px">${N.iman.map((p, i) => `<div class="tile" style="--c:${COLORS[i % COLORS.length]}"><span class="ico" style="font:16px var(--arabic)">${nf(i + 1)}</span><div><b>${esc(isAr() ? p.ar : p.title)}</b>${isAr() ? "" : `<div class="ar">${esc(p.ar)}</div>`}</div><p>${esc(kn(p.detail))}</p></div>`).join("")}</div>${refs(N.imanRef)}
    <h2 class="sec">${esc(isAr() ? "أركان الإسلام الخمسة" : "Five pillars of Islam")}</h2>
    <div class="grid" style="--min:180px">${C.pillars.map((a, i) => articleTile(a, i)).join("")}</div>
    <h2 class="sec">${esc(isAr() ? "عبارات يومية" : "Everyday phrases")}</h2>
    <div class="list">${N.phrases.map((p, i) => `<div class="item"><button class="iconbtn sm play" data-phrase="${i}" aria-label="${esc(t("Play"))}">${icon("play")}</button><div class="grow">${isAr() ? "" : `<div class="t">${esc(p.tr)} — ${esc(p.en)}</div>`}<div class="s">${esc(kn(p.when))}</div></div><div class="end"><span class="ar">${esc(p.ar)}</span></div></div>`).join("")}</div>
    <h2 class="sec">${esc(isAr() ? "الحلال والحرام" : "Halal and haram basics")}</h2>${steps(N.halalHaram)}${refs(N.halalHaramRefs)}`;
  const helper = `<div class="notice indigo">${icon("heart")}<div>${esc(isAr() ? "علّم كما علّم النبي ﷺ: بالرفق والتيسير والتدرج." : "Teach the way the Prophet ﷺ taught: gently, making things easy, one step at a time.")}</div></div>
    <h2 class="sec">${esc(isAr() ? "كيف تعلّم الأساسيات" : "How to teach the basics")}</h2>${steps(N.teaching)}${refs(N.teachingRefs)}`;
  const html = `${head("New to Islam", "مسلم جديد", { back: "#/knowledge" })}
    <div class="seg" style="margin-bottom:16px"><a href="#/new-muslim?mode=new" class="chip ${mode !== "help" ? "on" : ""}">${esc(isAr() ? "أنا جديد في الإسلام" : "I'm new to Islam")}</a> <a href="#/new-muslim?mode=help" class="chip ${mode === "help" ? "on" : ""}">${esc(isAr() ? "أساعد شخصًا" : "I'm helping someone")}</a></div>
    ${mode === "help" ? helper : newer}`;
  return { title: "New to Islam", html, mount(root) {
    root.addEventListener("click", (e) => {
      if (e.target.closest("[data-shahadah]")) player.play([{ url: "assets/audio/shahadah.m4a", title: "Shahadah · الشهادتان", sub: "Aaqib Azeez" }]);
      const p = e.target.closest("[data-phrase]");
      if (p) { const ph = N.phrases[Number(p.dataset.phrase)]; player.play(ph.audio.map((url) => ({ url, title: ph.tr, sub: ph.en }))); }
    });
  } };
}

const COLLECTIONS = { nawawi: ["An-Nawawi's 40 Hadith", "الأربعون النووية"], qudsi: ["Hadith Qudsi", "الأحاديث القدسية"], hadith: ["Hadith collection", "مختارات من الحديث"] };
export async function hadithList({ coll = "nawawi" }) {
  const list = C[coll] || C.nawawi;
  const [en, ar] = COLLECTIONS[coll] || COLLECTIONS.nawawi;
  const h = hadithOfTheDay();
  const html = `${head(en, ar, { back: "#/knowledge" })}
    <div class="chips" style="margin-bottom:14px">${Object.entries(COLLECTIONS).map(([k, [e, a]]) => `<a class="chip ${k === coll ? "on" : ""}" href="#/hadith/${k}">${esc(isAr() ? a : e)}</a>`).join("")}</div>
    ${coll === "hadith" ? `<div class="label">${esc(t("Hadith of the day"))}</div><a class="quote" href="#/hadith/hadith/${h.id}" style="display:block;color:inherit;text-decoration:none;margin:8px 0 18px"><div class="arabic">${esc(h.ar)}</div><p>${esc(h.en)}</p></a>` : ""}
    <div class="list">${list.map((x, i) => `<a class="item" href="#/hadith/${coll}/${x.id}"><span class="num">${nf(x.n || i + 1)}</span><div class="grow"><div class="t">${esc(x.title || x.en.slice(0, 90) + (x.en.length > 90 ? "…" : ""))}</div><div class="s">${esc(x.narrator)} · ${esc(x.source)}</div></div>${x.arTitle && !isAr() ? `<div class="end"><span class="ar" style="font-size:16px">${esc(x.arTitle)}</span></div>` : ""}</a>`).join("")}</div>`;
  return { title: en, html };
}
export async function hadithView({ coll, id }) {
  const list = C[coll] || []; const i = list.findIndex((x) => String(x.id) === String(id)); const h = list[i];
  if (!h) return { html: `<div class="empty">404</div>` };
  const html = `${head(h.title || `${COLLECTIONS[coll][0]} ${h.n || i + 1}`, h.arTitle, { back: `#/hadith/${coll}` })}
    <div class="quote"><div class="arabic">${esc(h.ar)}</div><p style="font-size:17.5px">${esc(h.en)}</p>
      <div class="small muted">${esc(isAr() ? "رواه" : "Narrated by")} ${esc(h.narrator)} · ${esc(h.source)} · <span class="badge good">${esc(h.grade)}</span></div>
      <div class="tools row" style="margin-top:12px"><button class="btn ghost sm" data-copy>${icon("copy")}${esc(t("Copy"))}</button><button class="btn ghost sm" data-img>${icon("download")}${esc(t("Share image"))}</button></div></div>
    ${h.reflection ? `<h2 class="sec">${esc(isAr() ? "تأمل" : "Reflection")}</h2><div class="prose"><p>${esc(h.reflection)}</p></div>` : ""}
    <div class="mushaf-nav">${i > 0 ? `<a class="btn ghost" href="#/hadith/${coll}/${list[i - 1].id}">${icon("chevron-left", "flip")}${esc(t("Previous"))}</a>` : ""}${i < list.length - 1 ? `<a class="btn" href="#/hadith/${coll}/${list[i + 1].id}">${esc(t("Next"))}${icon("chevron-right", "flip")}</a>` : ""}</div>`;
  return { title: "Hadith", html, mount(root) {
    $("[data-copy]", root).addEventListener("click", () => copyText(`${h.ar}\n\n${h.en}\n\n— ${h.narrator} · ${h.source}`));
    $("[data-img]", root).addEventListener("click", () => shareImage({ arabic: h.ar, english: h.en, source: `${h.narrator} · ${h.source}` }));
  } };
}

export async function namesView() {
  const html = `${head("99 Names of Allah", "أسماء الله الحسنى", { back: "#/knowledge" })}
    <div class="keyverse"><div class="arabic">﴿وَلِلَّهِ الْأَسْمَاءُ الْحُسْنَىٰ فَادْعُوهُ بِهَا﴾</div><p class="small" style="margin:6px 0 0">${esc(isAr() ? "الأعراف ١٨٠" : "\"To Allah belong the best names, so invoke Him by them.\" — Quran 7:180")}</p></div>
    <div class="search" style="margin-bottom:12px">${icon("search")}<input type="search" data-q placeholder="${esc(isAr() ? "ابحث" : "Search the names")}"></div>
    <div class="names-grid">${C.names.map((n) => `<button class="name-card" data-name="${n.n}" data-text="${esc(`${n.tr} ${n.en} ${n.ar}`.toLowerCase())}"><div class="n">${nf(n.n)}</div><div class="ar">${esc(n.ar)}</div><div class="tr">${esc(n.tr)}</div><div class="en">${esc(n.en)}</div></button>`).join("")}</div>
    <p class="small muted">${esc(isAr() ? "التسجيلات: محمد صادق وعيسى إينون (ويكيميديا كومنز، CC BY-SA 4.0)." : "Recordings: Mohammed Sadiq and Eesa Inoon (Wikimedia Commons, CC BY-SA 4.0).")}</p>`;
  return { title: "99 Names", html, mount(root) {
    $("[data-q]", root).addEventListener("input", (e) => { const q = e.target.value.trim().toLowerCase(); $$("[data-text]", root).forEach((c) => c.classList.toggle("hidden", !!q && !c.dataset.text.includes(q))); });
    root.addEventListener("click", (e) => {
      const c = e.target.closest("[data-name]"); if (!c) return;
      const n = C.names[Number(c.dataset.name) - 1];
      modal(`<div class="center"><div class="badge indigo">${nf(n.n)} / ${nf(99)}</div><div class="ar" style="font-size:56px;color:var(--primary);line-height:1.7">${esc(n.ar)}</div><h3>${esc(n.tr)}</h3><p class="muted">${esc(n.en)}</p>
        <button class="btn coral" data-say>${icon("volume")}${esc(isAr() ? "انطق" : "Pronounce")}</button></div><div class="prose" style="margin-top:16px"><p>${esc(n.reflection)}</p></div>`, {
        onMount(m) { $("[data-say]", m).addEventListener("click", () => n.audio && new Audio(n.audio).play()); },
      });
    });
  } };
}
