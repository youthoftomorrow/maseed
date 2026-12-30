// Duas (Rabbana, Ramadan, 19 topics, feelings, favourites), Hisn al-Muslim with recordings, Ruqyah and the Tasbih.
import { C, store, t, kn, isAr, esc, icon, head, getJSON, toast, player, copyText, shareText, shareImage, nf, dayOfYearSeed, $, $$ } from "./core.js";
import { ayahEnd } from "./script.js";
import { mushafData, ayahAudio } from "./quran.js";

const CAT_ICON = { rabbana: "hands", morningEvening: "sunrise", prayer: "mosque", mosque: "mosque", sleep: "moon", home: "map", meals: "heart",
  travel: "globe", weather: "sun", forgiveness: "refresh", anxiety: "heart", protection: "shield", illness: "plus", family: "people",
  gratitude: "star", knowledge: "book", provision: "calc", character: "people", fasting: "moon", hajj: "kaaba", grief: "moon" };
const COLORS = ["#4338a8", "#e2725b", "#2a8c8c", "#a2427a", "#d99a2b", "#6a4fb0", "#3d5aa6"];
const catTitle = (c) => isAr() ? c.ar : t(c.title);
const favs = () => new Set(store.get("favDuas", []));

export function duaCard(d, { open = true } = {}) {
  const fav = favs().has(d.id);
  return `<article class="dua" data-dua="${esc(d.id)}">
    <div class="title"><div class="grow">${open ? `<a href="#/dua/${esc(d.id)}" style="color:inherit;text-decoration:none">${esc(kn(d.title))}</a>` : esc(kn(d.title))}</div>
      <button class="iconbtn sm play" data-play aria-label="${esc(t("Play"))}" ${d.audio.length ? "" : "disabled title=\"" + esc(t("No recording is available for this dua yet.")) + "\""}>${icon("play")}</button></div>
    <div class="arabic">${esc(d.ar)}</div>
    ${d.tr ? `<div class="tr">${esc(d.tr)}</div>` : ""}
    <div class="en">${esc(d.en)}</div>
    <div class="ref">${icon("scroll")}<span>${esc(d.ref)}</span>${d.rep > 1 ? `<span class="badge coral">×${nf(d.rep)}</span>` : ""}</div>
    <div class="tools">
      <button class="iconbtn sm ${fav ? "on" : ""}" data-fav aria-label="${esc(t("Favourites"))}">${icon("heart")}</button>
      <button class="btn ghost sm" data-copy>${icon("copy")}${esc(t("Copy"))}</button>
      <button class="btn ghost sm" data-share>${icon("share")}${esc(t("Share"))}</button>
      <button class="btn ghost sm" data-img>${icon("download")}${esc(t("Share image"))}</button>
    </div></article>`;
}
/** One click handler for every dua card inside root. */
export function bindDuaCards(root, list) {
  root.addEventListener("click", (e) => {
    const card = e.target.closest("[data-dua]"); if (!card) return;
    const d = list.find((x) => x.id === card.dataset.dua); if (!d) return;
    const b = e.target.closest("button"); if (!b) return;
    if (b.hasAttribute("data-play")) player.play(d.audio.map((url, i) => ({ url, title: kn(d.title), sub: d.ref, group: `dua-${d.id}`, i })));
    if (b.hasAttribute("data-copy")) copyText(`${d.ar}\n\n${d.tr ? d.tr + "\n\n" : ""}${d.en}\n\n— ${d.ref}`);
    if (b.hasAttribute("data-share")) shareText(kn(d.title), `${d.ar}\n\n${d.en}\n\n— ${d.ref}`);
    if (b.hasAttribute("data-img")) shareImage({ arabic: d.ar, english: d.en, source: d.ref });
    if (b.hasAttribute("data-fav")) {
      const set = favs(); set.has(d.id) ? set.delete(d.id) : set.add(d.id); store.set("favDuas", [...set]);
      b.classList.toggle("on", set.has(d.id)); toast(t(set.has(d.id) ? "Saved" : "Removed"));
    }
  });
}
export const duaOfTheDay = () => { const pool = C.duas.filter((d) => d.audio.length); return pool[dayOfYearSeed() % pool.length]; };

export async function duasHome() {
  const today = duaOfTheDay();
  const tiles = [
    ["#/duas/rabbana", "Rabbana", "ربنا", "hands", "#4338a8", isAr() ? "٣٥ دعاءً من القرآن" : "35 duas from the Quran"],
    ["#/duas/fasting", "Ramadan", "رمضان", "moon", "#a2427a", isAr() ? "أدعية الصيام والإفطار" : "Fasting, iftar, Laylat al-Qadr"],
    ["#/duas/morningEvening", "Morning & Evening", "أذكار الصباح والمساء", "sunrise", "#d99a2b", isAr() ? "أذكار اليوم" : "Daily adhkar"],
    ["#/hisn", "Hisn al-Muslim", "حصن المسلم", "shield", "#2a8c8c", isAr() ? "١٣٢ بابًا مسموعًا" : "132 chapters, every dua voiced"],
    ["#/ruqyah", "Ruqyah", "الرقية الشرعية", "kaaba", "#6a4fb0", isAr() ? "آيات وأدعية مسموعة" : "Recited verses and duas"],
    ["#/tasbih", "Tasbih", "التسبيح", "beads", "#e2725b", isAr() ? "مسبحة رقمية" : "Digital prayer beads"],
  ];
  const html = `${head("Duas", "الأدعية والأذكار")}
    <div class="search" style="margin-bottom:14px">${icon("search")}<input type="search" data-q placeholder="${esc(t("Search duas"))}"></div>
    <div data-results class="hidden"></div>
    <div data-home>
      <div class="grid" style="--min:170px">${tiles.map(([href, en, ar, ic, c, sub]) => `<a class="tile" href="${href}" style="--c:${c}"><span class="ico">${icon(ic)}</span><div><b>${isAr() ? esc(ar) : esc(t(en))}</b>${isAr() ? "" : `<div class="ar">${esc(ar)}</div>`}</div><p>${esc(sub)}</p></a>`).join("")}</div>
      <h2 class="sec">${esc(t("How are you feeling?"))} <span class="ar">كيف حالك؟</span></h2>
      <div class="feel">${C.emotionTags.map((tag) => `<a class="chip" href="#/duas/feeling-${encodeURIComponent(tag)}">${esc(kn(tag[0].toUpperCase() + tag.slice(1)))}</a>`).join("")}</div>
      <h2 class="sec">${esc(t("Dua of the day"))} <span class="ar">دعاء اليوم</span></h2>
      <div data-today>${duaCard(today)}</div>
      <h2 class="sec">${esc(t("Categories"))} <span class="ar">التصنيفات</span><a href="#/duas/favourites">${icon("heart")} ${esc(t("Favourites"))}</a></h2>
      <div class="list">${C.duaCategories.map((c, i) => { const n = C.duas.filter((d) => d.cat === c.id).length; return `<a class="item" href="#/duas/${c.id}">
        <span class="iconbtn sm" style="background:${COLORS[i % COLORS.length]};color:#fff;border:0">${icon(CAT_ICON[c.id] || "hands")}</span>
        <div><div class="t">${esc(catTitle(c))}</div><div class="s">${nf(n)} ${esc(isAr() ? "دعاء" : "duas")}</div></div>
        ${isAr() ? "" : `<div class="end"><span class="ar" style="font-size:17px">${esc(c.ar)}</span></div>`}</a>`; }).join("")}</div>
    </div>`;
  return {
    title: "Duas", html,
    mount(root) {
      bindDuaCards(root, C.duas);
      const results = $("[data-results]", root), home = $("[data-home]", root);
      $("[data-q]", root).addEventListener("input", (e) => {
        const q = e.target.value.trim().toLowerCase();
        home.classList.toggle("hidden", !!q); results.classList.toggle("hidden", !q);
        if (!q) return;
        const hits = C.duas.filter((d) => [d.title, kn(d.title), d.tr, d.en, d.ref, d.ar, ...(d.tags || [])].join(" ").toLowerCase().includes(q)).slice(0, 40);
        results.innerHTML = hits.length ? hits.map((d) => duaCard(d)).join("") : `<div class="empty">${esc(isAr() ? "لا نتائج" : "No duas match.")}</div>`;
      });
    },
  };
}

export async function duaCategory({ cat }) {
  let list, title, ar;
  if (cat === "favourites") { const f = favs(); list = C.duas.filter((d) => f.has(d.id)); title = "Favourites"; ar = "المفضلة"; }
  else if (cat.startsWith("feeling-")) {
    const tag = decodeURIComponent(cat.slice(8)); list = C.duas.filter((d) => d.tags.includes(tag));
    title = kn(tag[0].toUpperCase() + tag.slice(1)); ar = "";
  } else { const c = C.duaCategories.find((x) => x.id === cat); list = C.duas.filter((d) => d.cat === cat); title = c?.title || cat; ar = c?.ar; }
  const playable = list.filter((d) => d.audio.length);
  const html = `${head(title, ar, { back: "#/duas", extra: playable.length ? `<button class="btn coral" data-all>${icon("play")}${esc(t("Play all"))}</button>` : "" })}
    ${list.length ? list.map((d) => duaCard(d)).join("") : `<div class="empty">${icon("heart")}<p>${esc(isAr() ? "لا شيء هنا بعد." : "Nothing here yet.")}</p></div>`}`;
  return {
    title, html,
    mount(root) {
      bindDuaCards(root, list);
      $("[data-all]", root)?.addEventListener("click", () => player.play(playable.flatMap((d) => d.audio.map((url) => ({ url, title: kn(d.title), sub: d.ref, group: `dua-${d.id}` })))));
    },
  };
}

export async function duaDetail({ id }) {
  const d = C.duas.find((x) => x.id === id) || C.ruqyah.duas.find((x) => x.id === id);
  if (!d) return { html: `<div class="empty">404</div>` };
  const html = `${head(kn(d.title), "", { back: `#/duas/${d.cat}` })}${duaCard(d, { open: false })}
    <div class="card center" style="margin-top:12px"><div class="label">${esc(t("Repeat"))} · ${nf(d.rep)} ${esc(t("times"))}</div>
      <button class="bead" data-count style="width:180px;margin:14px auto"><div><div class="n" data-n>0</div><div class="of">/ ${nf(d.rep)}</div></div></button>
      <button class="btn ghost sm" data-reset>${icon("refresh")}${esc(t("Reset"))}</button></div>`;
  return {
    title: kn(d.title), html,
    mount(root) {
      bindDuaCards(root, [d]);
      let n = 0;
      $("[data-count]", root).addEventListener("click", () => { n += 1; $("[data-n]", root).textContent = nf(n); if (n === d.rep) { navigator.vibrate?.([40, 60, 40]); toast("✓"); } });
      $("[data-reset]", root).addEventListener("click", () => { n = 0; $("[data-n]", root).textContent = nf(0); });
    },
  };
}

// ---------- Hisn al-Muslim ----------
const https = (u) => (u || "").replace(/^http:\/\//, "https://");
const wrapsWhole = (s) => { let depth = 0; for (let i = 0; i < s.length; i++) { if (s[i] === "(") depth++; if (s[i] === ")") depth--; if (depth === 0 && i < s.length - 1) return false; } return depth === 0; };
function stripParens(text) {
  let s = String(text || "").trim();
  if (!(s.startsWith("(") && s.endsWith(")") && wrapsWhole(s))) return s;
  s = s.slice(1, -1).trim(); while (s.startsWith(".")) s = s.slice(1).trim();
  return s;
}
const hasContent = (s) => /\p{L}/u.test(s || "");
function looksTransliterated(s) {
  const words = s.toLowerCase().split(/[^\p{L}]+/u).filter(Boolean);
  const english = new Set(["the", "you", "and", "of", "to", "is", "if", "then", "your", "in", "for", "say"]);
  return words.filter((w) => english.has(w)).length * 4 < Math.max(words.length, 1);
}
const firstList = (obj) => Object.values(obj || {})[0] || [];
async function hisnChapters() {
  const [en, ar] = await Promise.all([getJSON("https://www.hisnmuslim.com/api/en/husn_en.json"), getJSON("https://www.hisnmuslim.com/api/ar/husn_ar.json").catch(() => ({}))]);
  const arTitles = Object.fromEntries(firstList(ar).map((c) => [c.ID, c.TITLE]));
  return firstList(en).map((c) => ({ id: c.ID, title: c.TITLE.trim().replace(/^./, (x) => x.toUpperCase()), ar: arTitles[c.ID] || "", audio: https(c.AUDIO_URL) })).sort((a, b) => a.id - b.id);
}
/** Same repairs as the apps: the Arabic file fills a missing Arabic text or meaning; empty entries are dropped. */
async function hisnDuas(id) {
  const [en, ar] = await Promise.all([getJSON(`https://www.hisnmuslim.com/api/en/${id}.json`).catch(() => null), getJSON(`https://www.hisnmuslim.com/api/ar/${id}.json`).catch(() => null)]);
  const enList = firstList(en), arList = firstList(ar);
  if (!enList.length && !arList.length) throw new Error("empty");
  const byId = Object.fromEntries(arList.map((x) => [x.ID, x]));
  return (enList.length ? enList : arList).map((d) => {
    const other = byId[d.ID];
    const arabic = [d.ARABIC_TEXT, d.Text, other?.ARABIC_TEXT, other?.Text].map((x) => x && stripParens(x)).find(hasContent) || "";
    let tr = stripParens(d.LANGUAGE_ARABIC_TRANSLATED_TEXT || ""), en_ = stripParens(d.TRANSLATED_TEXT || "");
    if (!hasContent(en_) && hasContent(tr) && !looksTransliterated(tr)) { en_ = tr; tr = ""; }
    if (!hasContent(arabic) && !hasContent(en_)) return null;
    return { id: d.ID, ar: arabic, tr: hasContent(tr) ? tr : "", en: hasContent(en_) ? en_ : "", rep: Math.max(1, d.REPEAT || other?.REPEAT || 1), audio: https(d.AUDIO || other?.AUDIO) };
  }).filter(Boolean);
}
export async function hisnHome() {
  const chapters = await hisnChapters();
  const html = `${head("Hisn al-Muslim", "حصن المسلم", { back: "#/duas" })}
    <p class="muted" style="margin-top:-10px">${esc(isAr() ? "أذكار الكتاب والسنة لسعيد بن وهف القحطاني، مع التسجيلات الصوتية من hisnmuslim.com" : "Fortress of the Muslim by Sa'id ibn Wahf al-Qahtani, with recordings from hisnmuslim.com.")}</p>
    <div class="search" style="margin-bottom:12px">${icon("search")}<input type="search" data-q placeholder="${esc(t("Search duas"))}"></div>
    <div class="list">${chapters.map((c) => `<a class="item" href="#/hisn/${c.id}" data-name="${esc(`${c.title} ${c.ar}`.toLowerCase())}"><span class="num">${nf(c.id)}</span>
      <div class="grow"><div class="t">${esc(isAr() ? c.ar || c.title : c.title)}</div>${isAr() ? "" : `<div class="s ar" style="text-align:start">${esc(c.ar)}</div>`}</div>${icon("chevron-right", "flip")}</a>`).join("")}</div>`;
  return { title: "Hisn al-Muslim", html, mount(root) {
    $("[data-q]", root).addEventListener("input", (e) => { const q = e.target.value.trim().toLowerCase(); $$("[data-name]", root).forEach((a) => a.classList.toggle("hidden", !!q && !a.dataset.name.includes(q))); });
  } };
}
export async function hisnChapter({ id }) {
  const [chapters, duas] = await Promise.all([hisnChapters(), hisnDuas(Number(id))]);
  const ch = chapters.find((c) => c.id === Number(id)) || { title: "", ar: "" };
  const items = duas.map((d, i) => ({ id: `h${d.id}`, title: `${isAr() ? ch.ar : ch.title} · ${i + 1}`, ar: d.ar, tr: d.tr, en: d.en, ref: "Hisn al-Muslim", rep: d.rep, audio: d.audio ? [d.audio] : [], tags: [] }));
  const html = `${head(ch.title, ch.ar, { back: "#/hisn", extra: `<button class="btn coral" data-all>${icon("play")}${esc(t("Play all"))}</button>` })}
    ${items.map((d) => duaCard(d, { open: false })).join("")}`;
  return { title: ch.title, html, mount(root) {
    bindDuaCards(root, items);
    $("[data-all]", root).addEventListener("click", () => player.play(items.filter((d) => d.audio.length).map((d) => ({ url: d.audio[0], title: kn(d.title), sub: "Hisn al-Muslim" }))));
  } };
}

// ---------- Ruqyah ----------
export async function ruqyahView() {
  const R = C.ruqyah;
  let data = null;
  try { data = await mushafData(); } catch { /* text optional; audio still works */ }
  const verses = (p) => data ? data.surahs[p.surah - 1].ayahs.filter((a) => a.numberInSurah >= p.from && a.numberInSurah <= p.to) : [];
  const passageItems = (p) => Array.from({ length: p.to - p.from + 1 }, (_, i) => ({ url: ayahAudio(p.surah, p.from + i), title: p.title, sub: "Mishary Alafasy", group: "ruqyah" }));
  const html = `${head("Ruqyah", "الرقية الشرعية", { back: "#/duas", extra: `<button class="btn coral" data-all>${icon("play")}${esc(t("Play all"))}</button>` })}
    <div class="notice indigo">${icon("info")}<div>${esc(isAr() ? "الرقية الشرعية: القرآن وأدعية النبي ﷺ للشفاء والتحصين. اقرأها على نفسك أو استمع إليها بنية الشفاء." : "Ruqyah shar'iyyah: the Quran and the Prophet's supplications for healing and protection. Recite them over yourself or listen with the intention of healing.")}</div></div>
    <h2 class="sec">${esc(isAr() ? "آيات الرقية" : "Verses")}</h2>
    ${R.passages.map((p, i) => `<article class="dua"><div class="title"><div class="grow">${esc(p.title)} <span class="ar muted">${esc(p.ar)}</span><div class="small muted">Quran ${p.surah}:${p.from}${p.to > p.from ? `–${p.to}` : ""}</div></div>
      <button class="iconbtn sm play" data-passage="${i}" aria-label="${esc(t("Play"))}">${icon("play")}</button></div>
      ${verses(p).length ? `<div class="arabic quran${data.hafs ? " hafs" : ""}" style="font-size:26px">${verses(p).map((a) => `${esc(a.text)} <span class="end-mark">${ayahEnd(a.numberInSurah, data.hafs)}</span>`).join(" ")}</div>` : ""}</article>`).join("")}
    <h2 class="sec">${esc(isAr() ? "أدعية من السنة" : "Duas from the Sunnah")}</h2>
    <div data-duas>${R.duas.map((d) => duaCard(d)).join("")}</div>
    <h2 class="sec">${esc(t("Hisn al-Muslim"))}</h2>
    <div class="chips">${R.hisnChapters.map((id) => `<a class="chip" href="#/hisn/${id}">${esc(t("Hisn al-Muslim"))} ${nf(id)}</a>`).join("")}</div>
    <h2 class="sec">${esc(t("Live radio"))}</h2>
    <button class="card row" data-radio style="width:100%;cursor:pointer;text-align:start">${icon("radio")}<div class="grow"><b>${esc(R.radio.name)}</b><div class="small muted">mp3quran.net</div></div>${icon("play")}</button>`;
  return { title: "Ruqyah", html, mount(root) {
    bindDuaCards($("[data-duas]", root), R.duas);
    root.addEventListener("click", (e) => {
      const p = e.target.closest("[data-passage]"); if (p) player.play(passageItems(R.passages[Number(p.dataset.passage)]));
      if (e.target.closest("[data-all]")) player.play(R.passages.flatMap(passageItems));
      if (e.target.closest("[data-radio]")) player.play([{ url: R.radio.url, title: R.radio.name, sub: "Live · mp3quran.net", group: "radio" }]);
    });
  } };
}

// ---------- Tasbih ----------
export async function tasbihView() {
  const presets = C.dhikr;
  let current = presets.find((p) => p.id === store.get("dhikrPreset")) || presets[0];
  const counts = () => store.get("dhikrCounts", {});
  const html = `${head("Tasbih", "التسبيح", { back: "#/duas" })}
    <div class="chips scroll" data-presets>${presets.map((p) => `<button class="chip ${p.id === current.id ? "on" : ""}" data-p="${p.id}">${esc(isAr() ? p.ar : p.tr)}</button>`).join("")}</div>
    <div class="tasbih">
      <div class="center"><div class="ar" style="font-size:34px;line-height:1.8" data-ar></div><div class="muted" data-en></div></div>
      <button class="bead" data-tap aria-label="${esc(t("Tasbih"))}">
        <svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="47" fill="none" stroke="rgba(242,192,102,.18)" stroke-width="3"/><circle data-ring cx="50" cy="50" r="47" fill="none" stroke="#f2c066" stroke-width="3" stroke-linecap="round" stroke-dasharray="295.3" stroke-dashoffset="295.3"/></svg>
        <div><div class="n" data-n>0</div><div class="of" data-of></div></div></button>
      <div class="row"><button class="btn ghost sm" data-reset>${icon("refresh")}${esc(t("Reset"))}</button>
        <select data-target style="width:auto" aria-label="${esc(t("Target"))}">${[33, 34, 99, 100, 1000].map((x) => `<option>${x}</option>`).join("")}</select></div>
      <div class="grid" style="--min:150px;width:100%;max-width:520px">
        <div class="stat"><b data-round>0</b><span>${esc(isAr() ? "الدورات" : "Rounds")}</span></div>
        <div class="stat"><b data-life>0</b><span>${esc(t("Lifetime"))}</span></div></div>
      <p class="small muted">${esc(isAr() ? "انقر الدائرة أو اضغط المسافة." : "Tap the bead or press the space bar.")}</p>
    </div>`;
  return { title: "Tasbih", html, mount(root) {
    let n = 0, rounds = 0;
    const target = () => Number(store.get(`target-${current.id}`, current.target));
    const paint = () => {
      $("[data-ar]", root).textContent = current.ar; $("[data-en]", root).textContent = isAr() ? "" : `${current.tr} — ${current.en}`;
      $("[data-n]", root).textContent = nf(n); $("[data-of]", root).textContent = `/ ${nf(target())}`;
      $("[data-ring]", root).style.strokeDashoffset = String(295.3 * (1 - (n % target()) / target()));
      $("[data-round]", root).textContent = nf(rounds); $("[data-life]", root).textContent = nf(counts()[current.id] || 0);
      $("[data-target]", root).value = String(target());
    };
    const tap = () => {
      n += 1; const c = counts(); c[current.id] = (c[current.id] || 0) + 1; store.set("dhikrCounts", c);
      if (n % target() === 0) { rounds += 1; navigator.vibrate?.([50, 80, 50]); } else navigator.vibrate?.(8);
      paint();
    };
    $("[data-tap]", root).addEventListener("click", tap);
    const onKey = (e) => { if (e.code === "Space" && !e.target.closest("input,select,textarea,button")) { e.preventDefault(); tap(); } };
    document.addEventListener("keydown", onKey);
    $("[data-reset]", root).addEventListener("click", () => { n = 0; rounds = 0; paint(); });
    $("[data-target]", root).addEventListener("change", (e) => { store.set(`target-${current.id}`, Number(e.target.value)); paint(); });
    $("[data-presets]", root).addEventListener("click", (e) => {
      const b = e.target.closest("[data-p]"); if (!b) return;
      current = presets.find((p) => p.id === b.dataset.p); store.set("dhikrPreset", current.id); n = 0; rounds = 0;
      $$("[data-p]", root).forEach((x) => x.classList.toggle("on", x === b)); paint();
    });
    paint();
    return () => document.removeEventListener("keydown", onKey);
  } };
}
