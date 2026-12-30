// Boots the MASEED web app: language, theme, content, navigation, routes, the mini player and the Adhan watcher.
import { store, t, isAr, esc, icon, setLang, applyTheme, loadContent, route, render, player, nf, $ } from "./core.js";
import { prayerView, qiblaView, startAdhanWatcher } from "./prayer.js";
import { monthView } from "./month.js";
import { quranHome, surahView, mushafView } from "./quran.js";
import { duasHome, duaCategory, duaDetail, hisnHome, hisnChapter, ruqyahView, tasbihView } from "./duas.js";
import { knowledgeHome, articleView, prophetsView, treeView, companionsView, guideView, newMuslimView, hadithList, hadithView, namesView } from "./knowledge.js";
import { learnRoutes } from "./learn.js";
import { circleRoutes } from "./circles.js";
import { parentRoutes } from "./parents.js";
import { watchQuotes } from "./script.js";
import { schoolRoutes } from "./school.js";
import { moreView, trackerView, calendarView, ramadanView, khatmahView, zakatView, mosquesView, liveView, settingsView, aboutView } from "./tools.js";

const TABS = [["#/prayer", "Prayer", "mosque"], ["#/quran", "Quran", "book"], ["#/duas", "Duas", "hands"], ["#/knowledge", "Knowledge", "star"], ["#/more", "More", "grid"]];
const RAIL = [
  [null, "Worship"], ["#/qibla", "Qibla", "compass"], ["#/tracker", "Tracker", "tracker"], ["#/tasbih", "Tasbih", "beads"], ["#/calendar", "Calendar", "calendar"], ["#/ramadan", "Ramadan", "moon"],
  [null, "Learn"], ["#/school", "Classes", "tree"], ["#/kids", "Kids", "sparkle"], ["#/youth", "Islam for Youth", "moon"], ["#/teens", "Muslim Teens", "people"], ["#/circles", "Youth Circles", "chat"], ["#/hisn", "Hisn al-Muslim", "shield"], ["#/ruqyah", "Ruqyah", "kaaba"], ["#/hadith/nawawi", "Hadith", "scroll"], ["#/names", "Names of Allah", "star"], ["#/new-muslim", "New to Islam", "heart"], ["#/parents", "Parents", "people"],
  [null, "Tools"], ["#/khatmah", "Khatmah", "book"], ["#/zakat", "Zakat", "calc"], ["#/mosques", "Mosques", "map"], ["#/live", "Live radio", "radio"],
];

function shell() {
  const brand = `<a class="brand" href="#/prayer"><span class="brand-mark"><img src="assets/brand-mark.png" alt=""></span><span><b>MASEED</b><span class="ar">المسيد</span></span></a>`;
  const langBtn = `<button class="chip" data-lang>${isAr() ? "English" : "العربية"}</button>`;
  document.getElementById("app").innerHTML = `
    <div class="shell">
      <nav class="rail" aria-label="MASEED">${brand}
        ${TABS.map(([href, label, ic]) => `<a class="nav" data-nav href="${href}">${icon(ic)}<span>${esc(t(label))}</span></a>`).join("")}
        ${RAIL.map(([href, label, ic]) => href ? `<a class="nav" data-nav href="${href}">${icon(ic)}<span>${esc(t(label))}</span></a>` : `<div class="group">${esc(t(label))}</div>`).join("")}
        <div class="foot">${langBtn}<a class="chip" href="#/settings">${icon("settings")}</a><a class="chip" href="#/about">${icon("info")}</a></div>
      </nav>
      <div>
        <header class="topbar">${brand}<span class="spacer"></span>${langBtn}<a class="iconbtn" href="#/settings" aria-label="${esc(t("Settings"))}">${icon("settings")}</a></header>
        <main id="view" tabindex="-1"></main>
      </div>
    </div>
    <nav class="tabbar" aria-label="Tabs">${TABS.map(([href, label, ic]) => `<a data-nav href="${href}">${icon(ic)}<span>${esc(t(label))}</span></a>`).join("")}</nav>
    <div class="player hidden" data-player>
      <div class="art">${icon("volume")}</div>
      <div class="meta"><b data-pt></b><span data-ps></span><input type="range" min="0" max="1000" value="0" data-seek aria-label="Seek"></div>
      <button class="iconbtn sm" data-prev aria-label="${esc(t("Previous"))}">${icon("prev", "flip")}</button>
      <button class="iconbtn play" data-toggle aria-label="${esc(t("Play"))}">${icon("pause")}</button>
      <button class="iconbtn sm" data-next aria-label="${esc(t("Next"))}">${icon("next", "flip")}</button>
      <button class="rate" data-rate>1×</button>
      <button class="iconbtn sm" data-close aria-label="${esc(t("Stop"))}">${icon("x")}</button>
    </div>`;
  document.querySelectorAll("[data-lang]").forEach((b) => b.addEventListener("click", () => { setLang(isAr() ? "en" : "ar"); location.reload(); }));
  const bar = $("[data-player]");
  let dragging = false;
  player.subscribe((s) => {
    bar.classList.toggle("hidden", !s.item);
    if (!s.item) return;
    $("[data-pt]", bar).textContent = s.item.title || "MASEED";
    $("[data-ps]", bar).textContent = `${s.item.sub || ""}${s.queue.length > 1 && s.item.group !== "mushaf" ? ` · ${nf(s.index + 1)}/${nf(s.queue.length)}` : ""}`;
    $("[data-toggle]", bar).innerHTML = icon(s.playing ? "pause" : "play");
    $("[data-rate]", bar).textContent = `${s.rate}×`;
    const seek = $("[data-seek]", bar);
    seek.classList.toggle("hidden", !isFinite(s.duration) || !s.duration);
    if (!dragging && s.duration) seek.value = String(Math.round((s.time / s.duration) * 1000));
  });
  $("[data-seek]", bar).addEventListener("input", () => (dragging = true));
  $("[data-seek]", bar).addEventListener("change", (e) => { dragging = false; player.seek(Number(e.target.value) / 1000); });
  bar.addEventListener("click", (e) => {
    if (e.target.closest("[data-toggle]")) player.toggle();
    if (e.target.closest("[data-next]")) player.next();
    if (e.target.closest("[data-prev]")) player.prev();
    if (e.target.closest("[data-rate]")) player.cycleRate();
    if (e.target.closest("[data-close]")) player.stop();
  });
}

function routes() {
  route("/prayer", prayerView); route("/qibla", qiblaView);
  route("/quran", quranHome); route("/surah/:n", surahView); route("/mushaf/:page", mushafView); route("/mushaf", mushafView);
  route("/duas", duasHome); route("/duas/:cat", duaCategory); route("/dua/:id", duaDetail);
  route("/hisn", hisnHome); route("/hisn/:id", hisnChapter); route("/ruqyah", ruqyahView); route("/tasbih", tasbihView);
  route("/knowledge", knowledgeHome); route("/article/:id", articleView); route("/prophets", prophetsView); route("/tree", treeView);
  route("/companions", companionsView); route("/guide/:id", guideView); route("/new-muslim", newMuslimView);
  route("/hadith", hadithList); route("/hadith/:coll", hadithList); route("/hadith/:coll/:id", hadithView); route("/names", namesView);
  learnRoutes(route); circleRoutes(route); schoolRoutes(route); parentRoutes(route);
  route("/month", monthView);
  route("/more", moreView); route("/tracker", trackerView); route("/calendar", calendarView); route("/ramadan", ramadanView);
  route("/khatmah", khatmahView); route("/zakat", zakatView); route("/mosques", mosquesView); route("/live", liveView);
  route("/settings", settingsView); route("/about", aboutView);
}

async function boot() {
  const saved = store.get("lang", null) || (navigator.language || "").startsWith("ar") && "ar" || "en";
  setLang(saved);
  applyTheme();
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", applyTheme);
  try { await loadContent(); } catch {
    document.getElementById("app").innerHTML = `<div class="empty" style="padding:80px 20px">${esc(t("Couldn't load. Check your connection."))}<br><br><button class="btn" onclick="location.reload()">${esc(t("Try again"))}</button></div>`;
    return;
  }
  shell();
  routes();
  addEventListener("hashchange", render);
  watchQuotes();
  await render();
  startAdhanWatcher();
  if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
}
boot();
