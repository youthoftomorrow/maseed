// Quran: surah/juz/bookmark home, translated reader with recitation, word by word, tafsir, compare and hifz mode, and the Mushaf.
import { loadHafs, hafsWords, ayahEnd, canvasQuranFont, textSheet } from "./script.js";
import { C, SURAHS, store, t, isAr, esc, icon, head, getJSON, toast, modal, player, copyText, shareImage, nf, render, $, $$ } from "./core.js";

const JUZ = ["1:1", "2:142", "2:253", "3:93", "4:24", "4:148", "5:82", "6:111", "7:88", "8:41", "9:93", "11:6", "12:53", "15:1", "17:1",
  "18:75", "21:1", "23:1", "25:21", "27:56", "29:46", "33:31", "36:28", "39:32", "41:47", "46:1", "51:31", "58:1", "67:1", "78:1"];
const PALETTE = [["#4338a8", "#e2725b"], ["#2a8c8c", "#4338a8"], ["#a2427a", "#f2a07b"], ["#3d5aa6", "#d99a2b"], ["#6a4fb0", "#2a8c8c"]];
const TRANSLATIONS = [["en.sahih", "Saheeh International"], ["en.pickthall", "Pickthall"], ["en.yusufali", "Yusuf Ali"], ["en.hilali", "Hilali & Khan"], ["ar.muyassar", "التفسير الميسر"]];
const TAFSIRS = [[169, "Ibn Kathir (English)"], [16, "التفسير الميسر"], [91, "تفسير السعدي"]];

export const reciter = () => C.reciters.find((r) => r.id === store.get("reciter", "alafasy")) || C.reciters[0];
const surahName = (n) => SURAHS[n - 1];
const pad3 = (n) => String(n).padStart(3, "0");
export const ayahAudio = (s, a) => `https://verses.quran.com/Alafasy/mp3/${pad3(s)}${pad3(a)}.mp3`;

const BASMALA = "بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ";
/** Page number for a verse, from the 604 mushaf page starts. */
export function pageOf(s, a) {
  const starts = C.mushafPages; let page = 1;
  for (let i = 0; i < starts.length; i++) { const [ss, aa] = starts[i]; if (ss < s || (ss === s && aa <= a)) page = i + 1; else break; }
  return page;
}

// ---------- Recitation ----------
/** Chapter audio for the chosen reciter, with Quran.com verse timings when the reciter has them. */
export async function chapterAudio(s, rec = reciter()) {
  if (rec.qcom) {
    try {
      const body = await getJSON(`https://api.quran.com/api/v4/chapter_recitations/${rec.qcom}/${s}?segments=true`);
      const f = body.audio_file;
      return { url: f.audio_url, timings: (f.timestamps || []).map((x) => ({ ayah: Number(x.verse_key.split(":")[1]), start: x.timestamp_from / 1000, end: x.timestamp_to / 1000 })) };
    } catch { /* fall back to the CDN copy */ }
  }
  return { url: chapterURL(rec, s), timings: await ayahTimings(rec, s) };
}
const chapterURL = (rec, s) => `${rec.cdn}${pad3(s)}.mp3`;
/** Each reciter's recording in mp3quran's ayah timings (the same files as `cdn`). */
const TIMING_ID = { alafasy: 123, sudais: 54, muaiqly: 102, ghamdi: 30, dosari: 92, shuraim: 31, alzain: 13, noreen: 138, sufi: 258, huthaify: 74 };
const timingCache = new Map();
/** Where each ayah starts in the CDN recording; empty when unknown or when the reading numbers the ayahs differently (al-Duri). */
async function ayahTimings(rec, s) {
  const key = `${rec.id}-${s}`;
  if (timingCache.has(key)) return timingCache.get(key);
  if (!TIMING_ID[rec.id]) return [];
  try {
    const list = (await getJSON(`https://www.mp3quran.net/api/v3/ayat_timing?surah=${s}&read=${TIMING_ID[rec.id]}`)).filter((x) => x.ayah > 0);
    const same = list.length === surahName(s).numberOfAyahs && list.every((x, i) => x.ayah === i + 1);
    timingCache.set(key, same ? list.map((x) => ({ ayah: x.ayah, start: x.start_time / 1000, end: x.end_time / 1000 })) : []);
    return timingCache.get(key);
  } catch { return []; }
}
export function reciterStrip(selected = reciter().id) {
  return `<div class="reciters" role="listbox" aria-label="${esc(t("Reciter"))}">${C.reciters.map((r, i) => {
    const [a, b] = PALETTE[i % PALETTE.length];
    const initials = r.name.split(" ").filter((w) => /^[A-Z]/.test(w)).slice(0, 2).map((w) => w[0]).join("");
    const short = isAr() ? r.ar.split(" ").slice(0, 2).join(" ") : r.name.split(" ").slice(-2).join(" ");
    return `<button class="reciter ${r.id === selected ? "on" : ""}" data-reciter="${r.id}" role="option" aria-selected="${r.id === selected}" title="${esc(r.name)}"><span class="av" style="--a:${a};--b:${b}">${initials}</span><span>${esc(short)}</span></button>`;
  }).join("")}</div>`;
}
/** Switching reciter mid-recitation keeps the ayah (via timings) or the same fraction of the track. */
export function bindReciterStrip(root, onSwitch) {
  root.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-reciter]"); if (!b) return;
    store.set("reciter", b.dataset.reciter);
    $$("[data-reciter]", root).forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-selected", x === b); });
    toast(isAr() ? reciter().ar : reciter().name);
    onSwitch?.(reciter());
  });
}

// ---------- Home ----------
export async function quranHome() {
  const last = store.get("mushafPage", 1);
  const read = store.get("lastRead", null);
  const bookmarks = store.get("bookmarks", []);
  const html = `${head("Quran", "القرآن الكريم")}
    <a class="mushaf-hero" href="#/mushaf/${last}">
      <div style="flex:1;position:relative;z-index:1"><div class="big">المصحف الشريف</div><p>${esc(t("Continue from page"))} ${nf(last)} · ${esc(isAr() ? "٦٠٤ صفحات" : "604 pages")}</p></div>
      <span class="iconbtn" style="background:rgba(255,255,255,.15);border-color:rgba(255,255,255,.3);color:#fff">${icon("book")}</span></a>
    ${read ? `<a class="card row" href="#/surah/${read.s}?page=${read.p}" style="margin-top:12px;text-decoration:none;color:inherit">${icon("bookmark")}<div class="grow"><b>${esc(isAr() ? "تابع القراءة" : "Continue reading")}</b><div class="small muted">${esc(surahName(read.s).englishName)} · ${esc(t("Page"))} ${nf(read.p)}</div></div><span class="ar" style="font-size:22px">${esc(surahName(read.s).name)}</span></a>` : ""}
    <h2 class="sec">${esc(t("Reciter"))} <span class="ar">القارئ</span></h2>
    ${reciterStrip()}
    <div class="row wrap" style="margin:12px 0 14px;gap:10px">
      <div class="seg" role="tablist" data-tabs><button class="on" data-tab="0">${esc(t("Surahs"))}</button><button data-tab="1">${esc(t("Juz"))}</button><button data-tab="2">${esc(t("Bookmarks"))}</button></div>
      <div class="search grow" style="min-width:200px">${icon("search")}<input type="search" data-q placeholder="${esc(t("Search surahs"))}"></div>
    </div>
    <div class="pager" data-pager>
      <section><div class="list" data-surahs>${SURAHS.map((s) => `<a class="item" href="#/surah/${s.number}" data-name="${esc(`${s.number} ${s.englishName} ${s.englishNameTranslation} ${s.name}`.toLowerCase())}">
        <span class="num">${nf(s.number)}</span><div><div class="t">${esc(s.englishName)}</div><div class="s">${esc(s.englishNameTranslation)} · ${nf(s.numberOfAyahs)} ${esc(isAr() ? "آية" : "ayahs")} · ${esc(s.revelationType === "Meccan" ? (isAr() ? "مكية" : "Meccan") : (isAr() ? "مدنية" : "Medinan"))}</div></div>
        <div class="end"><span class="ar">${esc(s.name.replace(/^سُورَةُ\s*/, ""))}</span></div></a>`).join("")}</div></section>
      <section><div class="list">${JUZ.map((k, i) => { const [s, a] = k.split(":").map(Number); const p = pageOf(s, a); return `<a class="item" href="#/mushaf/${p}">
        <span class="num">${nf(i + 1)}</span><div><div class="t">${esc(isAr() ? `الجزء ${nf(i + 1)}` : `Juz ${i + 1}`)}</div><div class="s">${esc(surahName(s).englishName)} ${nf(s)}:${nf(a)} · ${esc(t("Page"))} ${nf(p)}</div></div>
        <div class="end"><span class="ar">${esc(surahName(s).name.replace(/^سُورَةُ\s*/, ""))}</span></div></a>`; }).join("")}</div></section>
      <section>${bookmarks.length ? `<div class="list">${bookmarks.map((b) => `<a class="item" href="#/surah/${b.s}?page=${pageOf(b.s, b.a)}&ayah=${b.a}">
        <span class="num">${icon("bookmark")}</span><div><div class="t">${esc(surahName(b.s).englishName)} ${nf(b.s)}:${nf(b.a)}</div><div class="s">${esc(t("Page"))} ${nf(pageOf(b.s, b.a))}</div></div>
        <div class="end"><button class="iconbtn sm" data-unmark="${b.s}:${b.a}" aria-label="${esc(t("Removed"))}">${icon("x")}</button></div></a>`).join("")}</div>`
        : `<div class="empty">${icon("bookmark")}<p>${esc(t("No bookmarks yet."))}</p></div>`}</section>
    </div>`;
  return {
    title: "Quran", html,
    mount(root) {
      bindReciterStrip(root);
      const pager = $("[data-pager]", root), tabs = $$("[data-tab]", root);
      const go = (i) => { pager.scrollTo({ left: (isAr() ? -1 : 1) * i * pager.clientWidth, behavior: "smooth" }); tabs.forEach((b, j) => b.classList.toggle("on", i === j)); };
      tabs.forEach((b) => b.addEventListener("click", () => go(Number(b.dataset.tab))));
      pager.addEventListener("scroll", () => { const i = Math.round(Math.abs(pager.scrollLeft) / pager.clientWidth); tabs.forEach((b, j) => b.classList.toggle("on", i === j)); }, { passive: true });
      $("[data-q]", root).addEventListener("input", (e) => {
        const q = e.target.value.trim().toLowerCase(); go(0);
        $$("[data-surahs] .item", root).forEach((a) => a.classList.toggle("hidden", !!q && !a.dataset.name.includes(q)));
      });
      root.addEventListener("click", (e) => {
        const un = e.target.closest("[data-unmark]"); if (!un) return;
        e.preventDefault();
        store.set("bookmarks", store.get("bookmarks", []).filter((b) => `${b.s}:${b.a}` !== un.dataset.unmark));
        un.closest(".item").remove(); toast(t("Removed"));
      });
    },
  };
}

// ---------- Reader ----------
export async function surahView({ n, page, ayah }) {
  const s = Number(n), meta = surahName(s);
  const edition = store.get("translation", isAr() ? "ar.muyassar" : "en.sahih");
  const body = await getJSON(`https://api.alquran.cloud/v1/surah/${s}/editions/quran-uthmani,${edition}`);
  const [arabic, trans] = body.data;
  const hafs = await loadHafs(), cls = hafs ? " hafs" : "", basm = hafs?.get("1:1").text || BASMALA;
  const ayahs = arabic.ayahs.map((a, i) => ({ n: a.numberInSurah, ar: hafs?.get(`${s}:${a.numberInSurah}`)?.text || stripBasmala(s, a.numberInSurah, a.text), tr: trans.ayahs[i]?.text || "", page: a.page }));
  const pages = [...new Set(ayahs.map((a) => a.page))];
  const pageNo = Number(page) && pages.includes(Number(page)) ? Number(page) : (ayah ? ayahs.find((a) => a.n === Number(ayah))?.page : pages[0]) || pages[0];
  const shown = ayahs.filter((a) => a.page === pageNo);
  const pi = pages.indexOf(pageNo);
  const marks = new Set(store.get("bookmarks", []).map((b) => `${b.s}:${b.a}`));
  const hifz = store.get("hifz", { on: false, level: 0.5, repeat: 3 });
  store.set("lastRead", { s, p: pageNo });
  const arName = meta.name.replace(/^سُورَةُ\s*/, "");

  const masked = (text, seed) => {
    const words = text.split(" ");
    return words.map((w, i) => (((i + 1) * 9301 + seed * 49297) % 233280) / 233280 < hifz.level ? `<span class="masked" data-peek>${esc(w)}</span>` : esc(w)).join(" ");
  };
  const html = `${head(meta.englishName, arName, { back: "#/quran" })}
    <p class="muted" style="margin-top:-12px">${esc(meta.englishNameTranslation)} · ${nf(meta.numberOfAyahs)} ${esc(isAr() ? "آية" : "ayahs")} · ${esc(t("Page"))} ${nf(pageNo)} (${nf(pi + 1)}/${nf(pages.length)})</p>
    ${reciterStrip()}
    <div class="reader-bar">
      <button class="btn coral sm" data-play-surah>${icon("play")}${esc(t("Play surah"))}</button>
      <select data-edition style="width:auto;flex:1;min-width:150px" aria-label="${esc(t("Translation"))}">${TRANSLATIONS.map(([id, name]) => `<option value="${id}" ${id === edition ? "selected" : ""}>${esc(name)}</option>`).join("")}</select>
      <button class="iconbtn ${hifz.on ? "on" : ""}" data-hifz title="${esc(t("Memorise"))}" aria-label="${esc(t("Memorise"))}">${icon("beads")}</button>
      <button class="iconbtn" data-style title="${esc(t("Mushaf style"))}" aria-label="${esc(t("Mushaf style"))}">Aa</button>
      <a class="iconbtn" href="#/mushaf/${pageNo}" title="Mushaf" aria-label="Mushaf">${icon("book")}</a>
    </div>
    ${hifz.on ? `<div class="card" style="margin-bottom:12px"><div class="grid" style="--min:220px">
      <div class="field"><label>${esc(t("Hide words"))}: <span data-lv>${nf(Math.round(hifz.level * 100))}%</span></label><input type="range" min="0" max="1" step="0.1" value="${hifz.level}" data-level></div>
      <div class="field"><label>${esc(t("Repeat each ayah"))}</label><select data-rep>${[1, 2, 3, 5, 7, 10].map((x) => `<option ${x === hifz.repeat ? "selected" : ""}>${x}</option>`).join("")}</select></div>
    </div><p class="small muted" style="margin:8px 0 0">${esc(isAr() ? "في وضع الحفظ تُتلى كل آية بصوت العفاسي وتتكرر بالعدد المختار. انقر الكلمة المخفية لرؤيتها." : "In memorise mode each ayah is recited by Alafasy and repeated the chosen number of times. Tap a hidden word to peek.")}</p></div>` : ""}
    <div class="card" data-page style="touch-action:pan-y">
      ${pi === 0 && s !== 1 && s !== 9 ? `<div class="bismillah${cls}">${basm}</div>` : ""}
      ${shown.map((a) => `<div class="ayah" id="a${a.n}" data-ayah="${a.n}">
        <div class="arabic${cls}">${hifz.on ? masked(a.ar, a.n) : esc(a.ar)} <span class="end-mark">${ayahEnd(a.n, !!hafs)}</span></div>
        <div class="trans ${edition.startsWith("ar") ? "ar" : ""}">${esc(a.tr)}</div>
        <div class="tools">
          <span class="badge indigo">${nf(s)}:${nf(a.n)}</span>
          <button class="iconbtn sm" data-from="${a.n}" title="${esc(t("Play from here"))}" aria-label="${esc(t("Play from here"))}">${icon("play")}</button>
          <button class="iconbtn sm ${marks.has(`${s}:${a.n}`) ? "on" : ""}" data-mark="${a.n}" aria-label="${esc(t("Bookmark"))}">${icon("bookmark")}</button>
          <button class="btn ghost sm" data-wbw="${a.n}">${esc(t("Word by word"))}</button>
          <button class="btn ghost sm" data-tafsir="${a.n}">${esc(t("Tafsir"))}</button>
          <button class="btn ghost sm" data-compare="${a.n}">${esc(t("Compare"))}</button>
          <button class="iconbtn sm" data-copy="${a.n}" aria-label="${esc(t("Copy"))}">${icon("copy")}</button>
          <button class="iconbtn sm" data-img="${a.n}" aria-label="${esc(t("Share image"))}">${icon("share")}</button>
        </div></div>`).join("")}
    </div>
    <div class="mushaf-nav">
      ${pi > 0 ? `<a class="btn ghost" href="#/surah/${s}?page=${pages[pi - 1]}">${icon("chevron-left", "flip")}${esc(t("Previous"))}</a>` : s > 1 ? `<a class="btn ghost" href="#/surah/${s - 1}">${icon("chevron-left", "flip")}${esc(surahName(s - 1).englishName)}</a>` : ""}
      ${pi < pages.length - 1 ? `<a class="btn" href="#/surah/${s}?page=${pages[pi + 1]}">${esc(t("Next"))}${icon("chevron-right", "flip")}</a>` : s < 114 ? `<a class="btn" href="#/surah/${s + 1}">${esc(surahName(s + 1).englishName)}${icon("chevron-right", "flip")}</a>` : ""}
    </div>`;

  return {
    title: meta.englishName, html,
    mount(root) {
      if (ayah) setTimeout(() => document.getElementById(`a${ayah}`)?.scrollIntoView({ behavior: "smooth", block: "center" }), 50);
      let track = null;
      const playSurah = async (fromAyah = 1) => {
        if (hifz.on) {
          const items = ayahs.filter((a) => a.n >= fromAyah).map((a) => ({ url: ayahAudio(s, a.n), title: `${meta.englishName} ${s}:${a.n}`, sub: "Mishary Alafasy", group: `surah-${s}`, ayah: a.n }));
          player.play(items, { eachRepeat: hifz.repeat }); return;
        }
        track = await chapterAudio(s);
        const timing = track.timings.find((x) => x.ayah === fromAyah);
        player.play([{ url: track.url, title: `${meta.englishName} · ${arName}`, sub: isAr() ? reciter().ar : reciter().name, group: `surah-${s}`, start: timing ? timing.start : 0 }]);
      };
      bindReciterStrip(root, async () => {
        const st = player.state();
        if (!st.item || st.item.group !== `surah-${s}` || hifz.on) return;
        const cur = track?.timings.find((x) => st.time >= x.start && st.time < x.end);
        const fraction = st.duration ? st.time / st.duration : 0;
        const wasPlaying = st.playing;
        track = await chapterAudio(s);
        const timing = cur && track.timings.find((x) => x.ayah === cur.ayah);
        player.play([{ url: track.url, title: `${meta.englishName} · ${arName}`, sub: isAr() ? reciter().ar : reciter().name, group: `surah-${s}`, start: timing ? timing.start : undefined }]);
        if (!timing && fraction) player.audio.addEventListener("loadedmetadata", () => player.seek(fraction), { once: true });
        if (!wasPlaying) player.audio.addEventListener("playing", () => player.audio.pause(), { once: true });
      });
      const unsub = player.subscribe((st) => {
        let current = null;
        if (st.item?.group === `surah-${s}`) current = st.item.ayah ?? track?.timings.find((x) => st.time >= x.start && st.time < x.end)?.ayah;
        $$("[data-ayah]", root).forEach((el) => el.classList.toggle("playing", Number(el.dataset.ayah) === current));
      });
      root.addEventListener("click", async (e) => {
        const b = e.target.closest("button, [data-peek]"); if (!b) return;
        if (b.dataset.peek !== undefined) { b.classList.toggle("masked"); return; }
        if (b.hasAttribute("data-play-surah")) return playSurah(1);
        if (b.dataset.from) return playSurah(Number(b.dataset.from));
        if (b.hasAttribute("data-style")) return textSheet(render);
        if (b.hasAttribute("data-hifz")) { store.set("hifz", { ...hifz, on: !hifz.on }); render(); return; }
        const a = ayahs.find((x) => x.n === Number(b.dataset.mark || b.dataset.wbw || b.dataset.tafsir || b.dataset.compare || b.dataset.copy || b.dataset.img));
        if (!a) return;
        if (b.dataset.mark) {
          const list = store.get("bookmarks", []), key = `${s}:${a.n}`, has = list.some((x) => `${x.s}:${x.a}` === key);
          store.set("bookmarks", has ? list.filter((x) => `${x.s}:${x.a}` !== key) : [...list, { s, a: a.n }]);
          b.classList.toggle("on", !has); toast(t(has ? "Removed" : "Saved"));
        }
        if (b.dataset.copy) copyText(`${a.ar}\n\n${a.tr}\n\n— Quran ${s}:${a.n}`);
        if (b.dataset.img) shareImage({ arabic: a.ar, arabicFont: canvasQuranFont(52, !!hafs), english: edition.startsWith("ar") ? "" : a.tr, source: `Quran · ${meta.englishName} ${s}:${a.n}` });
        if (b.dataset.wbw) wordByWord(s, a.n);
        if (b.dataset.tafsir) tafsir(s, a.n);
        if (b.dataset.compare) compare(s, a.n);
      });
      $("[data-edition]", root).addEventListener("change", (e) => { store.set("translation", e.target.value); render(); });
      $("[data-level]", root)?.addEventListener("input", (e) => { $("[data-lv]", root).textContent = `${nf(Math.round(e.target.value * 100))}%`; });
      $("[data-level]", root)?.addEventListener("change", (e) => { store.set("hifz", { ...hifz, level: Number(e.target.value) }); render(); });
      $("[data-rep]", root)?.addEventListener("change", (e) => store.set("hifz", { ...hifz, repeat: Number(e.target.value) }));
      const swipe = swipeNav($("[data-page]", root), (dir) => {
        const target = dir > 0 ? (pi < pages.length - 1 ? `#/surah/${s}?page=${pages[pi + 1]}` : s < 114 ? `#/surah/${s + 1}` : null) : (pi > 0 ? `#/surah/${s}?page=${pages[pi - 1]}` : null);
        if (target) location.hash = target;
      });
      return () => { unsub(); swipe(); };
    },
  };
}
export function stripBasmala(s, n, text) {
  const clean = text.replace(/^\uFEFF/, "");
  if (n !== 1 || s === 1 || s === 9) return clean;
  const words = clean.split(" ");
  // AlQuran Cloud puts the basmala inside each surah's first ayah; the reader shows it once as a heading instead.
  return words.length > 4 && words[0].replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "") === "بسم" ? words.slice(4).join(" ") : clean;
}
/** Horizontal swipe → callback(+1 next / -1 previous); in RTL the directions mirror. Returns an unbind function. */
export function swipeNav(el, cb, { rtlBook = false } = {}) {
  let x0 = null, y0 = null;
  const start = (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; };
  const end = (e) => {
    if (x0 == null) return;
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
    if (Math.abs(dx) < 60 || Math.abs(dy) > Math.abs(dx)) return;
    const forward = rtlBook ? dx > 0 : (isAr() ? dx > 0 : dx < 0);
    cb(forward ? 1 : -1);
  };
  el.addEventListener("touchstart", start, { passive: true }); el.addEventListener("touchend", end);
  return () => { el.removeEventListener("touchstart", start); el.removeEventListener("touchend", end); };
}

async function wordByWord(s, a) {
  modal(`<h3>${esc(t("Word by word"))} · ${s}:${a}</h3><div data-body>${'<div class="spinner"></div>'}</div>`, {
    async onMount(m) {
      try {
        const body = await getJSON(`https://api.quran.com/api/v4/verses/by_key/${s}:${a}?words=true&word_fields=text_uthmani&language=en`);
        const words = body.verse.words.filter((w) => w.char_type_name !== "end"), hw = await hafsWords(s, a, words.length);
        $("[data-body]", m).innerHTML = `<div class="words">${words.map((w, i) => `<button class="word" data-audio="${esc(w.audio_url || "")}"><div class="w${hw ? " hafs" : ""}">${esc(hw ? hw[i] : w.text_uthmani)}</div><small>${esc(w.transliteration?.text || "")}</small><small><b>${esc(w.translation?.text || "")}</b></small></button>`).join("")}</div><p class="small muted">${esc(isAr() ? "انقر الكلمة لسماعها." : "Tap a word to hear it.")} Quran.com</p>`;
        m.addEventListener("click", (e) => { const w = e.target.closest("[data-audio]"); if (w?.dataset.audio) new Audio(`https://verses.quran.com/${w.dataset.audio}`).play(); });
      } catch { $("[data-body]", m).innerHTML = `<p>${esc(t("Couldn't load. Check your connection."))}</p>`; }
    },
  });
}
async function tafsir(s, a, id = store.get("tafsir", isAr() ? 16 : 169)) {
  modal(`<h3>${esc(t("Tafsir"))} · ${s}:${a}</h3><div class="seg" style="margin:10px 0">${TAFSIRS.map(([tid, name]) => `<button data-t="${tid}" class="${tid === id ? "on" : ""}">${esc(name)}</button>`).join("")}</div><div class="tafsir" data-body><div class="spinner"></div></div>`, {
    async onMount(m, close) {
      m.addEventListener("click", (e) => { const b = e.target.closest("[data-t]"); if (b) { store.set("tafsir", Number(b.dataset.t)); close(); tafsir(s, a, Number(b.dataset.t)); } });
      try {
        const body = await getJSON(`https://api.quran.com/api/v4/tafsirs/${id}/by_ayah/${s}:${a}`);
        const doc = new DOMParser().parseFromString(body.tafsir.text, "text/html");
        const paras = [...doc.body.querySelectorAll("p, h2, h3, h4")].map((p) => p.textContent.trim()).filter(Boolean);
        const text = paras.length ? paras : [doc.body.textContent.trim()];
        $("[data-body]", m).innerHTML = text.map((p) => `<p class="${/[؀-ۿ]/.test(p.slice(0, 40)) ? "rtl" : ""}">${esc(p)}</p>`).join("") + `<p class="small muted">${esc(body.tafsir.resource_name || "")} · Quran.com</p>`;
      } catch { $("[data-body]", m).innerHTML = `<p>${esc(t("Couldn't load. Check your connection."))}</p>`; }
    },
  });
}
async function compare(s, a) {
  modal(`<h3>${esc(t("Compare"))} · ${s}:${a}</h3><div data-body><div class="spinner"></div></div>`, {
    async onMount(m) {
      try {
        const body = await getJSON(`https://api.alquran.cloud/v1/ayah/${s}:${a}/editions/quran-uthmani,${TRANSLATIONS.map(([id]) => id).join(",")}`);
        $("[data-body]", m).innerHTML = body.data.map((ed) => `<div class="card flat"><div class="label">${esc(ed.edition.englishName)}</div><div class="${ed.edition.language === "ar" ? "quran" : ""}" style="${ed.edition.language === "ar" ? "font-size:24px" : ""}">${esc(ed.text)}</div></div>`).join("");
      } catch { $("[data-body]", m).innerHTML = `<p>${esc(t("Couldn't load. Check your connection."))}</p>`; }
    },
  });
}

// ---------- Mushaf ----------
const quranText = {};
/** Whole Uthmani text, once (cached for offline), grouped by page. */
export async function mushafData() {
  const hafs = await loadHafs(), key = hafs ? "hafs" : "cloud";
  if (quranText[key]) return quranText[key];
  if (hafs) {
    const pages = Array.from({ length: 605 }, () => []), surahs = Array.from({ length: 114 }, (_, i) => ({ number: i + 1, ayahs: [] }));
    for (const a of hafs.values()) { pages[a.page].push({ s: a.s, n: a.n, text: a.text, juz: a.juz }); surahs[a.s - 1].ayahs.push({ numberInSurah: a.n, text: a.text }); }
    return (quranText[key] = { pages, surahs, hafs: true });
  }
  const body = await getJSON("https://api.alquran.cloud/v1/quran/quran-uthmani");
  const pages = Array.from({ length: 605 }, () => []);
  for (const surah of body.data.surahs) for (const a of surah.ayahs) pages[a.page].push({ s: surah.number, n: a.numberInSurah, text: a.text, juz: a.juz });
  return (quranText[key] = { pages, surahs: body.data.surahs, hafs: false });
}
/** Recitation from the Mushaf: whole surahs by the chosen reciter, from any ayah to the end of the Quran. */
const recital = { page: 0, resume: null };
const mushafItem = () => { const item = player.state().item; return item?.group === "mushaf" ? item : null; };
function recitedAyah(st) {
  if (st.item?.group !== "mushaf") return null;
  const list = timingCache.get(`${st.item.rec}-${st.item.surah}`);
  if (!list?.length) return null;
  let ayah = 1;
  for (const x of list) if (x.start <= st.time + 0.05) ayah = x.ayah; else break;
  return { s: st.item.surah, n: ayah };
}
async function recite(data, s, n) {
  const rec = reciter(), timings = await ayahTimings(rec, s);
  recital.resume = null; recital.page = pageOf(s, n);
  const items = [];
  for (let x = s; x <= 114; x++) items.push({ url: chapterURL(rec, x), title: `${surahName(x).englishName} · ${surahName(x).name.replace(/^سُورَةُ\s*/, "")}`, sub: isAr() ? rec.ar : rec.name, group: "mushaf", surah: x, rec: rec.id, stopOnError: true });
  // From ayah 1 the surah starts at its basmala.
  items[0].start = n === 1 ? 0 : timings.find((x) => x.ayah === n)?.start ?? 0;
  player.play(items);
  if (!timings.length && n > 1) {
    // No matching timings: start at the same share of the text.
    const text = data.surahs[s - 1].ayahs, size = (list) => list.reduce((sum, a) => sum + a.text.length, 0);
    player.audio.addEventListener("loadedmetadata", () => { if (mushafItem()?.surah === s) player.seek(size(text.slice(0, n - 1)) / size(text)); }, { once: true });
  }
  if (s < 114) ayahTimings(rec, s + 1);
}
export async function mushafView({ page }) {
  const p = Math.min(604, Math.max(1, Number(page) || 1));
  const data = await mushafData();
  const ayahs = data.pages[p], basm = data.hafs ? data.surahs[0].ayahs[0].text : BASMALA;
  store.set("mushafPage", p);
  const first = ayahs[0];
  const surahsOnPage = [...new Set(ayahs.map((a) => a.s))];
  let body = "";
  for (const a of ayahs) {
    if (a.n === 1) {
      body += `</div><div class="banner">سُورَةُ ${esc(surahName(a.s).name.replace(/^سُورَةُ\s*/, ""))}</div>${a.s !== 1 && a.s !== 9 ? `<div class="basm">${basm}</div>` : ""}<div class="text">`;
    }
    body += `<span class="a" data-a="${a.s}:${a.n}">${esc(data.hafs ? a.text : stripBasmala(a.s, a.n, a.text))}</span> <span class="num">${ayahEnd(a.n, data.hafs)}</span> `;
  }
  const html = `
    <div class="row wrap" style="justify-content:space-between;margin-bottom:12px">
      <a class="back" href="#/quran" style="margin:0">${icon("chevron-left", "flip")}${esc(t("Quran"))}</a>
      <div class="row">
        <button class="iconbtn" data-style title="${esc(t("Mushaf style"))}" aria-label="${esc(t("Mushaf style"))}">Aa</button>
        <button class="iconbtn" data-size="-2" aria-label="A-">${icon("minus")}</button><button class="iconbtn" data-size="2" aria-label="A+">${icon("plus")}</button>
        <button class="iconbtn" data-jump aria-label="${esc(t("Page"))}">${icon("list")}</button>
      </div>
    </div>
    <div class="reader-bar mushaf-bar">
      <button class="btn coral sm" data-play-page></button>
      <label class="reciter-pick"><span>${esc(t("Reciter"))}</span><select data-pick-reciter>${C.reciters.map((r) => `<option value="${r.id}" ${r.id === reciter().id ? "selected" : ""}>${esc(isAr() ? r.ar : r.name)}</option>`).join("")}</select></label>
    </div>
    <article class="paper${data.hafs ? " hafs-page" : ""}" data-paper lang="ar">
      <div class="head"><span>${esc(surahsOnPage.map((s) => surahName(s).name.replace(/^سُورَةُ\s*/, "")).join(" · "))}</span><span>الجزء ${nf(first.juz)}</span></div>
      <div class="text">${body}</div>
      <div class="foot"><span>${nf(p)}</span></div>
    </article>
    <div class="mushaf-nav">
      <a class="btn" href="#/mushaf/${Math.min(604, p + 1)}" aria-label="${esc(t("Next"))}">${icon("chevron-left")}${esc(t("Next"))}</a>
      <span class="muted">${esc(t("Page"))} ${nf(p)} / ${nf(604)}</span>
      <a class="btn ghost" href="#/mushaf/${Math.max(1, p - 1)}" aria-label="${esc(t("Previous"))}">${esc(t("Previous"))}${icon("chevron-right")}</a>
    </div>
    <p class="small muted center">${esc(isAr() ? "اسحب يمينًا للصفحة التالية كما في المصحف، أو استخدم الأسهم." : "Swipe right for the next page, like a printed mushaf, or use the arrow keys (← next).")}</p>`;
  return {
    title: "Mushaf", html,
    mount(root) {
      const paper = $("[data-paper]", root);
      const go = (d) => { const np = p + d; if (np >= 1 && np <= 604) location.hash = `#/mushaf/${np}`; };
      const unSwipe = swipeNav(paper, go, { rtlBook: true });
      const onKey = (e) => { if (e.target.closest("input, select, textarea")) return; if (e.key === "ArrowLeft") go(1); if (e.key === "ArrowRight") go(-1); };
      document.addEventListener("keydown", onKey);
      // Ready before the tap, so the browser still counts the tap as the reason to play.
      surahsOnPage.forEach((s) => ayahTimings(reciter(), s));
      const playBtn = $("[data-play-page]", root);
      let label = "";
      const onState = (st) => {
        const here = recitedAyah(st), key = here ? `${here.s}:${here.n}` : null;
        $$("[data-a]", root).forEach((el) => el.classList.toggle("hl", el.dataset.a === key));
        const next = st.item?.group === "mushaf" && st.playing ? "pause" : "play";
        if (next !== label) { label = next; playBtn.innerHTML = `${icon(next)}${esc(next === "pause" ? (isAr() ? "إيقاف مؤقت" : "Pause") : (isAr() ? "التلاوة من هذه الصفحة" : "Recite from this page"))}`; }
        if (!here) return;
        // Follow the recitation onto the next page, unless the reader has turned to another one.
        const target = pageOf(here.s, here.n), before = recital.page;
        recital.page = target;
        if (st.playing && before === p && target !== p) location.hash = `#/mushaf/${target}`;
      };
      const unsub = player.subscribe(onState);
      onState(player.state());
      $("[data-pick-reciter]", root).addEventListener("change", (e) => {
        const st = player.state(), item = mushafItem(), here = recitedAyah(st);
        store.set("reciter", e.target.value);
        toast(isAr() ? reciter().ar : reciter().name);
        surahsOnPage.forEach((s) => ayahTimings(reciter(), s));
        if (!item) return;
        // The new reciter takes over at the same ayah; when paused, at the next play.
        const at = here || (surahsOnPage.includes(item.surah) ? ayahs.find((a) => a.s === item.surah) : { s: item.surah, n: 1 });
        if (st.playing) recite(data, at.s, at.n);
        else { player.stop(); recital.resume = { s: at.s, n: at.n, page: pageOf(at.s, at.n) }; }
      });
      root.addEventListener("click", (e) => {
        if (e.target.closest("[data-play-page]")) {
          const st = player.state();
          if (mushafItem() && st.playing) return player.toggle();
          if (mushafItem() && recital.page === p) return player.toggle();
          const at = recital.resume?.page === p ? recital.resume : first;
          return recite(data, at.s, at.n);
        }
        if (e.target.closest("[data-style]")) return textSheet(render);
        const size = e.target.closest("[data-size]");
        if (size) { const v = Math.min(44, Math.max(20, store.get("quranSize", 30) + Number(size.dataset.size))); store.set("quranSize", v); document.documentElement.style.setProperty("--quran-size", `${v}px`); }
        if (e.target.closest("[data-jump]")) {
          modal(`<h3>${esc(isAr() ? "انتقل إلى" : "Go to")}</h3>
            <div class="field"><label>${esc(t("Page"))}</label><input type="number" min="1" max="604" value="${p}" data-pg></div>
            <div class="field" style="margin-top:10px"><label>${esc(t("Surahs"))}</label><select data-sv>${SURAHS.map((s) => `<option value="${s.number}">${s.number}. ${esc(s.englishName)} — ${esc(s.name)}</option>`).join("")}</select></div>
            <div class="field" style="margin-top:10px"><label>${esc(t("Juz"))}</label><select data-jv>${JUZ.map((k, i) => `<option value="${k}">${esc(isAr() ? `الجزء ${i + 1}` : `Juz ${i + 1}`)}</option>`).join("")}</select></div>
            <button class="btn" style="margin-top:14px" data-go>${esc(isAr() ? "انتقل" : "Go")}</button>`, {
            onMount(m, close) {
              let target = p;
              $("[data-pg]", m).addEventListener("input", (ev) => (target = Number(ev.target.value)));
              $("[data-sv]", m).addEventListener("change", (ev) => (target = pageOf(Number(ev.target.value), 1)));
              $("[data-jv]", m).addEventListener("change", (ev) => { const [s, a] = ev.target.value.split(":").map(Number); target = pageOf(s, a); });
              $("[data-go]", m).addEventListener("click", () => { close(); location.hash = `#/mushaf/${Math.min(604, Math.max(1, target))}`; });
            },
          });
        }
        const ay = e.target.closest("[data-a]");
        if (ay) {
          const [s, n] = ay.dataset.a.split(":").map(Number);
          recite(data, s, n);
        }
      });
      return () => { unSwipe(); unsub(); document.removeEventListener("keydown", onKey); };
    },
  };
}
