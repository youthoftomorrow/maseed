// Worship tools: prayer tracker (streaks, qada, fasts), Hijri calendar, Ramadan, Khatmah planner, Zakat, nearby mosques,
// live Quran radio, settings, about, and the More grid.
import { SCRIPTS, quranScript } from "./script.js";
import { C, store, t, isAr, esc, icon, head, getJSON, toast, player, nf, hijri, dayKey, fmtTime, fmtDate, setLang, applyTheme, $, $$ } from "./core.js";
import { location_, schedule, locate, locationForm, bindLocationForm, startAdhanWatcher, VOICES, methodName, methodId } from "./prayer.js";
import { reciter, reciterStrip, bindReciterStrip } from "./quran.js";
import { duaCard, bindDuaCards } from "./duas.js";

// ---------- More ----------
export async function moreView() {
  const tiles = [
    ["#/qibla", "Qibla", "القبلة", "compass", "#4338a8"], ["#/tracker", "Tracker", "المتابعة", "tracker", "#e2725b"],
    ["#/calendar", "Calendar", "التقويم", "calendar", "#2a8c8c"], ["#/ramadan", "Ramadan", "رمضان", "moon", "#a2427a"],
    ["#/khatmah", "Khatmah", "الختمة", "book", "#d99a2b"], ["#/zakat", "Zakat", "الزكاة", "calc", "#6a4fb0"],
    ["#/duas", "Duas", "الأدعية", "hands", "#3d5aa6"], ["#/hisn", "Hisn al-Muslim", "حصن المسلم", "shield", "#2a8c8c"],
    ["#/ruqyah", "Ruqyah", "الرقية", "kaaba", "#6a4fb0"], ["#/tasbih", "Tasbih", "التسبيح", "beads", "#e2725b"],
    ["#/names", "99 Names", "الأسماء الحسنى", "star", "#d99a2b"], ["#/hadith/nawawi", "Hadith", "الحديث", "scroll", "#4338a8"],
    ["#/guide/hajj", "Hajj & Umrah", "الحج والعمرة", "kaaba", "#a2427a"], ["#/new-muslim", "New to Islam", "مسلم جديد", "heart", "#2a8c8c"],
    ["#/school", "Classes", "الدروس", "tree", "#2a8c8c"], ["#/kids", "Kids", "الأطفال", "sparkle", "#d99a2b"], ["#/youth", "Islam for Youth", "الإسلام للشباب", "moon", "#6a4fb0"], ["#/teens", "Muslim Teens", "الشباب المسلم", "people", "#4338a8"], ["#/circles", "Youth Circles", "حلقات الشباب", "chat", "#a2427a"], ["#/parents", "Parents", "للوالدين", "heart", "#e2725b"],
    ["#/mosques", "Mosques", "المساجد", "map", "#3d5aa6"], ["#/live", "Live radio", "البث المباشر", "radio", "#e2725b"],
    ["#/settings", "Settings", "الإعدادات", "settings", "#6f6a8a"], ["#/about", "About", "عن المسيد", "info", "#6f6a8a"],
  ];
  return { title: "More", html: `${head("More", "المزيد")}
    <div class="grid" style="--min:150px">${tiles.map(([href, en, ar, ic, c]) => `<a class="tile" href="${href}" style="--c:${c}"><span class="ico">${icon(ic)}</span><div><b>${isAr() ? esc(ar) : esc(t(en))}</b>${isAr() ? "" : `<div class="ar">${esc(ar)}</div>`}</div></a>`).join("")}</div>` };
}

// ---------- Tracker ----------
const OBLIGATORY = [["fajr", "Fajr", "الفجر"], ["dhuhr", "Dhuhr", "الظهر"], ["asr", "Asr", "العصر"], ["maghrib", "Maghrib", "المغرب"], ["isha", "Isha", "العشاء"]];
const VOLUNTARY = [["duha", "Duha", "الضحى"], ["tahajjud", "Tahajjud", "التهجد"], ["witr", "Witr", "الوتر"]];
const STATUSES = [["congregation", "Jama'ah", "جماعة"], ["onTime", "On time", "في وقتها"], ["late", "Late", "متأخرة"], ["missed", "Missed", "فائتة"]];
const FAST_KINDS = [["ramadan", "Ramadan", "رمضان"], ["mondayThursday", "Monday / Thursday", "الاثنين والخميس"], ["whiteDays", "White Days (13–15)", "الأيام البيض"],
  ["arafah", "Day of Arafah", "يوم عرفة"], ["ashura", "Ashura (10 Muharram)", "عاشوراء"], ["shawwal", "Six of Shawwal", "ست من شوال"], ["ramadanMakeup", "Ramadan Make-up (Qada)", "قضاء رمضان"], ["other", "Other Voluntary Fast", "صيام تطوع"]];
const label = (en, ar) => isAr() ? ar : t(en);
const prayedCount = (log, key) => OBLIGATORY.filter(([p]) => log[key]?.[p] && log[key][p] !== "missed").length;
function streaks(log) {
  let current = 0; const d = new Date();
  if (prayedCount(log, dayKey(d)) < 5) d.setDate(d.getDate() - 1);
  while (prayedCount(log, dayKey(d)) === 5) { current++; d.setDate(d.getDate() - 1); }
  const full = Object.keys(log).filter((k) => prayedCount(log, k) === 5).sort();
  let longest = 0, run = 0, prev = null;
  for (const k of full) { const day = new Date(`${k}T12:00:00`); run = prev && (day - prev) / 86400000 === 1 ? run + 1 : 1; longest = Math.max(longest, run); prev = day; }
  return { current, longest };
}
export async function trackerView() {
  const today = dayKey();
  const html = () => {
    const log = store.get("prayerLog", {}); const s = streaks(log); const qada = store.get("qada", {}); const fasts = store.get("fasts", []);
    const week = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return d; });
    const row = ([p, en, ar]) => `<div class="log-row"><b>${esc(label(en, ar))}</b><div class="status-btns">${STATUSES.map(([sk, sen, sar]) => `<button data-p="${p}" data-s="${sk}" class="${log[today]?.[p] === sk ? "on" : ""}">${esc(label(sen, sar))}</button>`).join("")}</div></div>`;
    return `${head("Tracker", "متابعة العبادة")}
      <div class="grid" style="--min:150px">
        <div class="stat"><b>${nf(prayedCount(log, today))}/${nf(5)}</b><span>${esc(t("Today"))}</span></div>
        <div class="stat"><b>${nf(s.current)}</b><span>${esc(t("Streak"))} 🔥</span></div>
        <div class="stat"><b>${nf(s.longest)}</b><span>${esc(t("Longest"))}</span></div>
        <div class="stat"><b>${nf(Object.values(qada).reduce((a, b) => a + b, 0))}</b><span>${esc(t("Missed prayers (qada)"))}</span></div></div>
      <h2 class="sec">${esc(t("Today"))} · ${esc(fmtDate(new Date(), { weekday: "long", day: "numeric", month: "long" }))}</h2>
      <div class="list">${OBLIGATORY.map(row).join("")}</div>
      <h2 class="sec">${esc(isAr() ? "النوافل" : "Voluntary")}</h2>
      <div class="list">${VOLUNTARY.map(row).join("")}</div>
      <h2 class="sec">${esc(t("Last 7 days"))}</h2>
      <div class="heat">${week.map((d) => `<div data-c="${prayedCount(log, dayKey(d))}" title="${esc(fmtDate(d, { weekday: "short", day: "numeric" }))}">${esc(fmtDate(d, { weekday: "narrow" }))}</div>`).join("")}</div>
      <h2 class="sec">${esc(t("Missed prayers (qada)"))} <span class="ar">قضاء الفوائت</span></h2>
      <div class="list">${[...OBLIGATORY, ["fast", "Fasts", "الصيام"]].map(([p, en, ar]) => `<div class="log-row"><b>${esc(label(en, ar))}</b><div class="row"><button class="iconbtn sm" data-q="${p}" data-d="-1" aria-label="-">${icon("minus")}</button><b style="min-width:52px;text-align:center;font-variant-numeric:tabular-nums">${nf(qada[p] || 0)}</b><button class="iconbtn sm" data-q="${p}" data-d="1" aria-label="+">${icon("plus")}</button></div></div>`).join("")}</div>
      <div class="card" style="margin-top:12px"><div class="label">${esc(t("Estimate"))}</div><p class="small muted">${esc(isAr() ? "قدّر الصلوات الفائتة بالمدة ثم أضفها إلى كل صلاة." : "Estimate missed prayers by time span; adds the days to each prayer.")}</p>
        <div class="row wrap"><input type="number" min="0" data-years placeholder="${esc(t("Years"))}" style="width:120px"><input type="number" min="0" data-months placeholder="${esc(t("Months"))}" style="width:120px"><button class="btn sm" data-estimate>${esc(t("Add"))}</button></div></div>
      <h2 class="sec">${esc(t("Fasts"))} <span class="ar">سجل الصيام</span></h2>
      <div class="row wrap"><select data-fastkind style="width:auto">${FAST_KINDS.map(([k, en, ar]) => `<option value="${k}">${esc(label(en, ar))}</option>`).join("")}</select><button class="btn sm coral" data-fast>${icon("plus")}${esc(isAr() ? "صمت اليوم" : "I fasted today")}</button></div>
      <div class="list" style="margin-top:10px">${fasts.length ? fasts.slice(-10).reverse().map((f, i) => `<div class="log-row"><span>${esc(label(...FAST_KINDS.find((k) => k[0] === f.kind)?.slice(1) || [f.kind, f.kind]))}</span><span class="row muted small">${esc(f.day)} <button class="iconbtn sm" data-unfast="${fasts.length - 1 - i}" aria-label="x">${icon("x")}</button></span></div>`).join("") : `<div class="empty">${esc(isAr() ? "لا صيام مسجل بعد." : "No fasts logged yet.")}</div>`}</div>`;
  };
  return { title: "Tracker", html: html(), mount(root) {
    root.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.p) { const log = store.get("prayerLog", {}); log[today] = log[today] || {}; log[today][b.dataset.p] = log[today][b.dataset.p] === b.dataset.s ? undefined : b.dataset.s; store.set("prayerLog", log); }
      else if (b.dataset.q) { const q = store.get("qada", {}); q[b.dataset.q] = Math.max(0, (q[b.dataset.q] || 0) + Number(b.dataset.d)); store.set("qada", q); }
      else if (b.hasAttribute("data-estimate")) {
        const days = Math.round((Number($("[data-years]", root).value) || 0) * 365.25 + (Number($("[data-months]", root).value) || 0) * 30.44);
        const q = store.get("qada", {}); OBLIGATORY.forEach(([p]) => (q[p] = (q[p] || 0) + days)); store.set("qada", q); toast(`+${nf(days)}`);
      } else if (b.hasAttribute("data-fast")) { store.set("fasts", [...store.get("fasts", []), { day: dayKey(), kind: $("[data-fastkind]", root).value }]); toast(t("Saved")); }
      else if (b.dataset.unfast) { const f = store.get("fasts", []); f.splice(Number(b.dataset.unfast), 1); store.set("fasts", f); }
      else return;
      root.innerHTML = html();
    });
  } };
}

// ---------- Calendar ----------
function hijriParts(date) { return hijri(date); }
function recommendedFasts(date) {
  const h = hijriParts(date); const out = [];
  if (h.month === 9 || (h.month === 10 && h.day === 1) || (h.month === 12 && h.day >= 10 && h.day <= 13)) return out;
  if (h.month === 12 && h.day === 9) out.push("Day of Arafah");
  if (h.month === 1 && h.day === 10) out.push("Ashura");
  if (h.month === 1 && h.day === 9) out.push("Tasu'a");
  if (h.day >= 13 && h.day <= 15) out.push("White Days");
  if (date.getDay() === 1 || date.getDay() === 4) out.push("Monday / Thursday");
  return out;
}
export async function calendarView({ m }) {
  const offset = Number(m || 0);
  const base = new Date(); base.setDate(1); base.setMonth(base.getMonth() + offset);
  const first = new Date(base.getFullYear(), base.getMonth(), 1), daysIn = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate();
  const todayK = dayKey();
  const cells = Array.from({ length: first.getDay() }, () => `<div class="d off"></div>`);
  for (let d = 1; d <= daysIn; d++) {
    const date = new Date(base.getFullYear(), base.getMonth(), d), h = hijriParts(date);
    const ev = C.events.filter((e) => e.month === h.month && e.day === h.day);
    const fasts = recommendedFasts(date);
    cells.push(`<div class="d ${dayKey(date) === todayK ? "today" : ""} ${ev.length ? "event" : ""} ${fasts.length ? "fast" : ""}" title="${esc([...ev.map((e) => e.name), ...fasts].join(" · "))}"><b>${nf(h.day)}</b><span>${nf(d)}</span>${ev.length ? `<span style="color:var(--coral);font-weight:700">${esc(ev[0].name)}</span>` : ""}</div>`);
  }
  const upcoming = [];
  for (let i = 0; i < 400 && upcoming.length < 8; i++) {
    const d = new Date(); d.setDate(d.getDate() + i); const h = hijriParts(d);
    C.events.filter((e) => e.month === h.month && e.day === h.day).forEach((e) => upcoming.push({ e, d, i }));
  }
  const th = hijri();
  const html = `${head("Calendar", "التقويم الهجري")}
    <div class="sky" data-phase="isha" style="min-height:0"><div class="orb"></div><div class="dates">${esc(t("Today"))}</div><div style="font:700 34px/1.2 var(--serif)">${esc(isAr() ? th.ar : th.en)}</div><div class="ar" style="font-size:22px;opacity:.85">${esc(isAr() ? fmtDate(new Date()) : th.ar)}</div>
      <div class="small" style="opacity:.8;margin-top:10px">${esc(isAr() ? "تقويم أم القرى، مع تعديل حسب رؤية الهلال في الإعدادات." : "Umm al-Qura calendar, adjustable for local moon sighting in Settings.")}</div></div>
    <div class="row" style="justify-content:space-between;margin:16px 0 10px"><a class="iconbtn" href="#/calendar?m=${offset - 1}" aria-label="${esc(t("Previous"))}">${icon("chevron-left", "flip")}</a>
      <b>${esc(fmtDate(first, { month: "long", year: "numeric" }))} · ${esc(isAr() ? C.hijriMonthsAr[hijriParts(first).month - 1] : C.hijriMonths[hijriParts(first).month - 1])}</b>
      <a class="iconbtn" href="#/calendar?m=${offset + 1}" aria-label="${esc(t("Next"))}">${icon("chevron-right", "flip")}</a></div>
    <div class="cal">${Array.from({ length: 7 }, (_, i) => `<div class="dow">${esc(fmtDate(new Date(2024, 0, 7 + i), { weekday: "short" }))}</div>`).join("")}${cells.join("")}</div>
    <p class="small muted">${esc(isAr() ? "المربع الملون: مناسبة. النقطة: صيام مستحب." : "Tinted day: Islamic event. Dot: recommended fast.")}</p>
    <h2 class="sec">${esc(t("Upcoming"))}</h2>
    <div class="list">${upcoming.map(({ e, d, i }) => `<div class="item"><span class="num">${esc(i === 0 ? "★" : nf(i))}</span><div class="grow"><div class="t">${esc(e.name)} ${e.major ? `<span class="badge coral">${esc(isAr() ? "مهم" : "Major")}</span>` : ""}</div><div class="s">${esc(e.detail)}</div></div><div class="end small muted">${esc(fmtDate(d, { day: "numeric", month: "short" }))}<br>${i === 0 ? esc(t("Today")) : `${nf(i)} ${esc(isAr() ? "يومًا" : "days")}`}</div></div>`).join("")}</div>
    <h2 class="sec">${esc(t("Recommended fasts"))}</h2>
    <div class="list">${Array.from({ length: 14 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i); return { d, f: recommendedFasts(d) }; }).filter((x) => x.f.length).slice(0, 6).map(({ d, f }) => `<div class="item">${icon("moon")}<div class="grow"><div class="t">${esc(fmtDate(d, { weekday: "long", day: "numeric", month: "long" }))}</div><div class="s">${esc(f.join(" · "))}</div></div></div>`).join("")}</div>`;
  return { title: "Calendar", html };
}

// ---------- Ramadan ----------
export async function ramadanView() {
  const h = hijri(); const loc = location_();
  let days = null; try { if (loc) days = await schedule(); } catch { /* offline */ }
  const todayK = dayKey(); const today = days?.find((d) => d.key === todayK);
  let countdown = "";
  if (h.month !== 9) {
    for (let i = 1; i < 400; i++) { const d = new Date(); d.setDate(d.getDate() + i); const x = hijri(d); if (x.month === 9 && x.day === 1) { countdown = `${nf(i)} ${isAr() ? "يومًا حتى رمضان" : "days until Ramadan"} · ${fmtDate(d, { day: "numeric", month: "long", year: "numeric" })}`; break; } }
  }
  const fastingDuas = C.duas.filter((d) => d.cat === "fasting");
  const html = `${head("Ramadan", "رمضان")}
    <div class="sky" data-phase="maghrib" style="min-height:0"><div class="orb"></div>
      ${h.month === 9 ? `<div class="dates">${esc(isAr() ? `اليوم ${nf(h.day)} من رمضان` : `Day ${h.day} of Ramadan`)}</div>` : `<div class="dates">${esc(countdown)}</div>`}
      ${today ? `<div class="next" style="margin-top:10px"><div><small>${esc(t("Suhoor ends"))}</small><div class="name">${esc(fmtTime(today.times.Fajr, today.zone))}</div></div><div><small>${esc(t("Iftar"))}</small><div class="name">${esc(fmtTime(today.times.Maghrib, today.zone))}</div></div></div>`
        : `<p>${esc(t("Set your location to see prayer times."))} <a href="#/prayer" style="color:#fff">${esc(t("Prayer"))} ›</a></p>`}</div>
    ${days ? `<h2 class="sec">${esc(isAr() ? "السحور والإفطار" : "Suhoor & iftar this month")}</h2>
      <div class="card flat scroll-x"><table class="timetable"><thead><tr><th>${esc(t("Date"))}</th><th>${esc(isAr() ? "هجري" : "Hijri")}</th><th>${esc(t("Suhoor ends"))}</th><th>${esc(t("Iftar"))}</th></tr></thead>
      <tbody>${days.filter((d) => d.date.getMonth() === new Date().getMonth()).map((d) => `<tr class="${d.key === todayK ? "today" : ""}"><td>${esc(fmtDate(d.date, { day: "numeric", month: "short" }))}</td><td>${esc(nf(hijri(d.date).day))} ${esc(isAr() ? C.hijriMonthsAr[hijri(d.date).month - 1] : C.hijriMonths[hijri(d.date).month - 1])}</td><td>${esc(fmtTime(d.times.Fajr, d.zone))}</td><td>${esc(fmtTime(d.times.Maghrib, d.zone))}</td></tr>`).join("")}</tbody></table></div>` : ""}
    <h2 class="sec">${esc(isAr() ? "أدعية الصيام" : "Fasting duas")}</h2>
    <div data-duas>${fastingDuas.map((d) => duaCard(d)).join("")}</div>
    <div class="row wrap" style="margin-top:12px"><a class="btn soft" href="#/khatmah">${icon("book")}${esc(isAr() ? "خطة ختمة في ٣٠ يومًا" : "30-Day Khatmah Planner")}</a><a class="btn soft" href="#/tracker">${icon("tracker")}${esc(t("Tracker"))}</a></div>`;
  return { title: "Ramadan", html, mount(root) { bindDuaCards(root, fastingDuas); } };
}

// ---------- Khatmah ----------
const PAGES = 604;
const daysBetween = (a, b) => Math.round((new Date(`${b}T12:00:00`) - new Date(`${a}T12:00:00`)) / 86400000);
export async function khatmahView() {
  const render = () => {
    const plan = store.get("khatmah", null);
    if (!plan) {
      const end = new Date(); end.setDate(end.getDate() + 29);
      return `${head("Khatmah", "خطة الختمة")}
        <div class="card"><p>${esc(isAr() ? "اختر موعد إتمام المصحف، فيقسم المسيد الصفحات على الأيام وعلى الصلوات الخمس." : "Pick when you want to finish the Quran; MASEED splits the 604 pages across the days and the five prayers.")}</p>
          <div class="grid" style="--min:200px"><div class="field"><label>${esc(t("Finish by"))}</label><input type="date" data-end value="${dayKey(end)}"></div>
          <div class="field"><label>${esc(t("Pages read"))}</label><input type="number" min="0" max="604" value="0" data-read></div></div>
          <div class="chips" style="margin:12px 0">${[7, 15, 30, 60].map((d) => `<button class="chip" data-days="${d}">${nf(d)} ${esc(isAr() ? "يومًا" : "days")}</button>`).join("")}</div>
          <button class="btn coral" data-start>${esc(t("Start a plan"))}</button></div>`;
    }
    const today = dayKey();
    const readBefore = plan.read - (plan.log[today] || 0);
    const daysLeft = Math.max(1, daysBetween(today, plan.end) + 1);
    const target = Math.ceil(Math.max(0, PAGES - readBefore) / daysLeft);
    const first = readBefore + 1, last = Math.min(PAGES, readBefore + target);
    const totalDays = Math.max(1, daysBetween(plan.start, plan.end) + 1);
    const expected = Math.min(PAGES, Math.round(PAGES * Math.max(0, daysBetween(plan.start, today)) / totalDays));
    const parts = []; const count = last - first + 1; let s = first;
    for (let i = 0; i < 5 && count > 0; i++) { const size = Math.floor(count / 5) + (i < count % 5 ? 1 : 0); if (size > 0) { parts.push([s, s + size - 1]); s += size; } }
    const names = isAr() ? ["الفجر", "الظهر", "العصر", "المغرب", "العشاء"] : ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];
    return `${head("Khatmah", "خطة الختمة")}
      <div class="card"><div class="row"><div class="grow"><b>${nf(plan.read)} / ${nf(PAGES)}</b> <span class="muted">${esc(t("Pages read"))}</span></div><span class="badge ${readBefore >= expected ? "good" : "coral"}">${esc(readBefore >= expected ? (isAr() ? "في الموعد" : "On track") : (isAr() ? `متأخر ${expected - readBefore} صفحة` : `${expected - readBefore} pages behind`))}</span></div>
        <div class="progress" style="margin:12px 0"><i style="width:${(plan.read / PAGES) * 100}%"></i></div>
        <div class="small muted">${esc(t("Finish by"))} ${esc(fmtDate(new Date(`${plan.end}T12:00:00`), { day: "numeric", month: "long", year: "numeric" }))} · ${nf(daysLeft)} ${esc(isAr() ? "يومًا" : "days left")}</div></div>
      <h2 class="sec">${esc(t("Today's reading"))}</h2>
      ${first <= PAGES ? `<div class="card"><div class="row"><div class="grow"><b style="font-size:22px">${esc(t("Page"))} ${nf(first)} – ${nf(last)}</b><div class="muted">${nf(target)} ${esc(isAr() ? "صفحة اليوم" : "pages today")}</div></div><a class="btn" href="#/mushaf/${first}">${icon("book")}${esc(t("Read"))}</a></div>
        <div class="grid" style="--min:120px;margin-top:12px">${parts.map(([a, b], i) => `<a class="stat" href="#/mushaf/${a}" style="text-decoration:none"><span>${esc(names[i])}</span><b style="font-size:20px">${nf(a)}${b > a ? `–${nf(b)}` : ""}</b></a>`).join("")}</div>
        <div class="row wrap" style="margin-top:14px"><button class="btn coral" data-done="${last - readBefore}">${icon("check")}${esc(t("Mark today done"))}</button><button class="btn ghost" data-add="1">+1 ${esc(t("Page"))}</button><button class="btn ghost" data-add="-1">−1</button></div></div>`
        : `<div class="card center"><div style="font-size:40px">🎉</div><h3>${esc(isAr() ? "ختمت القرآن، تقبّل الله منك" : "You completed the Quran — may Allah accept it from you")}</h3></div>`}
      <button class="btn ghost sm" style="margin-top:16px" data-reset>${icon("refresh")}${esc(t("Reset"))}</button>`;
  };
  return { title: "Khatmah", html: render(), mount(root) {
    root.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.days) { const d = new Date(); d.setDate(d.getDate() + Number(b.dataset.days) - 1); $("[data-end]", root).value = dayKey(d); return; }
      if (b.hasAttribute("data-start")) store.set("khatmah", { start: dayKey(), end: $("[data-end]", root).value, read: Math.min(PAGES, Number($("[data-read]", root).value) || 0), log: {} });
      const plan = store.get("khatmah", null);
      if (plan && (b.dataset.done || b.dataset.add)) {
        const today = dayKey(); const add = b.dataset.done ? Number(b.dataset.done) - (plan.log[today] || 0) : Number(b.dataset.add);
        plan.read = Math.max(0, Math.min(PAGES, plan.read + add)); plan.log[today] = Math.max(0, (plan.log[today] || 0) + add); store.set("khatmah", plan);
      }
      if (b.hasAttribute("data-reset")) store.remove("khatmah");
      root.innerHTML = render();
    });
  } };
}

// ---------- Zakat ----------
export async function zakatView() {
  const fields = [["cash", "Cash at home", "النقد"], ["bankBalance", "Bank balances", "الأرصدة البنكية"], ["goldGrams", "Gold (grams)", "الذهب (غرام)"], ["silverGrams", "Silver (grams)", "الفضة (غرام)"],
    ["investments", "Investments & shares", "الاستثمارات والأسهم"], ["businessInventory", "Business stock", "عروض التجارة"], ["receivables", "Money owed to you", "الديون المرجوة"], ["otherAssets", "Other savings", "مدخرات أخرى"],
    ["liabilities", "Debts due now", "الديون الحالّة"], ["goldPricePerGram", "Gold price per gram", "سعر غرام الذهب"], ["silverPricePerGram", "Silver price per gram", "سعر غرام الفضة"]];
  const z = store.get("zakat", { nisabStandard: "silver" });
  const html = `${head("Zakat", "حاسبة الزكاة")}
    <div class="grid" style="--min:320px;align-items:start">
      <div class="card"><div class="grid" style="--min:180px">${fields.map(([k, en, ar]) => `<div class="field"><label for="z-${k}">${esc(label(en, ar))}</label><input id="z-${k}" type="number" inputmode="decimal" min="0" step="any" data-z="${k}" value="${z[k] ?? ""}" placeholder="0"></div>`).join("")}</div>
        <div class="field" style="margin-top:12px"><label>${esc(isAr() ? "نصاب" : "Nisab standard")}</label><div class="seg" data-nisab><button data-n="silver" class="${z.nisabStandard !== "gold" ? "on" : ""}">${esc(isAr() ? "الفضة (٥٩٥ غ)" : "Silver (595 g)")}</button><button data-n="gold" class="${z.nisabStandard === "gold" ? "on" : ""}">${esc(isAr() ? "الذهب (٨٥ غ)" : "Gold (85 g)")}</button></div></div></div>
      <div class="card" style="position:sticky;top:80px" data-result></div></div>
    <p class="small muted">${esc(isAr() ? "الزكاة ٢٫٥٪ من صافي المال إذا بلغ النصاب وحال عليه الحول. أدخل أسعار الذهب والفضة الحالية في بلدك. استشر عالمًا في الحالات الخاصة." : "Zakat is 2.5% of net zakatable wealth once it reaches the nisab and a lunar year has passed. Enter today's local gold and silver prices. Ask a scholar about special cases.")}</p>`;
  return { title: "Zakat", html, mount(root) {
    const calc = () => {
      const v = (k) => Math.max(0, Number(z[k]) || 0);
      const gold = v("goldGrams") * v("goldPricePerGram"), silver = v("silverGrams") * v("silverPricePerGram");
      const assets = ["cash", "bankBalance", "investments", "businessInventory", "receivables", "otherAssets"].reduce((s, k) => s + v(k), 0) + gold + silver;
      const net = Math.max(0, assets - v("liabilities"));
      const nisab = z.nisabStandard === "gold" ? 85 * v("goldPricePerGram") : 595 * v("silverPricePerGram");
      const above = nisab > 0 && net >= nisab; const due = above ? Math.round(net * 2.5) / 100 : 0;
      const money = (n) => nf(n, { maximumFractionDigits: 2 });
      $("[data-result]", root).innerHTML = `<div class="label">${esc(isAr() ? "الزكاة الواجبة" : "Zakat due")}</div><div class="money">${money(due)}</div>
        <div class="list" style="margin-top:12px;box-shadow:none">
          <div class="log-row"><span>${esc(isAr() ? "مجموع الأصول" : "Total assets")}</span><b>${money(assets)}</b></div>
          <div class="log-row"><span>${esc(isAr() ? "الديون" : "Debts")}</span><b>− ${money(v("liabilities"))}</b></div>
          <div class="log-row"><span>${esc(isAr() ? "صافي المال" : "Net wealth")}</span><b>${money(net)}</b></div>
          <div class="log-row"><span>${esc(isAr() ? "النصاب" : "Nisab")}</span><b>${nisab > 0 ? money(nisab) : "—"}</b></div></div>
        <p class="small" style="margin:12px 0 0">${esc(nisab <= 0 ? (isAr() ? "أدخل سعر الفضة أو الذهب لمعرفة النصاب." : "Enter the silver or gold price to know the nisab.") : above ? (isAr() ? "بلغ مالك النصاب." : "Your wealth is above the nisab.") : (isAr() ? "لم يبلغ مالك النصاب، فلا زكاة عليك." : "Below the nisab: no zakat is due."))}</p>`;
    };
    root.addEventListener("input", (e) => { const k = e.target.dataset.z; if (!k) return; z[k] = e.target.value === "" ? "" : Number(e.target.value); store.set("zakat", z); calc(); });
    $("[data-nisab]", root).addEventListener("click", (e) => { const b = e.target.closest("[data-n]"); if (!b) return; z.nisabStandard = b.dataset.n; store.set("zakat", z); $$("[data-n]", root).forEach((x) => x.classList.toggle("on", x === b)); calc(); });
    calc();
  } };
}

// ---------- Mosques ----------
export async function mosquesView() {
  const html = `${head("Nearby mosques", "المساجد القريبة")}
    <div class="row wrap"><button class="btn coral" data-find>${icon("location")}${esc(t("Find mosques near me"))}</button>${location_() ? `<button class="btn ghost" data-saved>${icon("map")}${esc(location_().label)}</button>` : ""}</div>
    <div data-out style="margin-top:14px"></div>
    <p class="small muted">${esc(isAr() ? "البيانات من OpenStreetMap عبر Overpass. قد لا تكون كل المصليات مسجلة." : "Data from OpenStreetMap via Overpass. Some prayer spaces may be missing.")}</p>`;
  return { title: "Mosques", html, mount(root) {
    const out = $("[data-out]", root);
    const search = async (lat, lng) => {
      out.innerHTML = `<div class="spinner"></div>`;
      try {
        const q = `[out:json][timeout:25];(node["amenity"="place_of_worship"]["religion"="muslim"](around:8000,${lat},${lng});way["amenity"="place_of_worship"]["religion"="muslim"](around:8000,${lat},${lng}););out center 40;`;
        const body = await fetch("https://overpass-api.de/api/interpreter", { method: "POST", body: new URLSearchParams({ data: q }) }).then((r) => r.json());
        const r = (d) => (d * Math.PI) / 180;
        const dist = (a, b) => 6371 * 2 * Math.asin(Math.sqrt(Math.sin(r(b.lat - a.lat) / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lng - a.lng) / 2) ** 2));
        const list = body.elements.map((e) => ({ name: e.tags?.name || e.tags?.["name:en"] || (isAr() ? "مسجد" : "Mosque"), ar: e.tags?.["name:ar"] || "", lat: e.lat ?? e.center?.lat, lng: e.lon ?? e.center?.lon, addr: [e.tags?.["addr:street"], e.tags?.["addr:city"]].filter(Boolean).join(", ") }))
          .filter((m) => m.lat).map((m) => ({ ...m, km: dist({ lat, lng }, m) })).sort((a, b) => a.km - b.km);
        out.innerHTML = list.length ? `<div class="list">${list.map((m) => `<div class="item"><span class="num">${icon("mosque")}</span><div class="grow"><div class="t">${esc(m.name)} ${m.ar && !isAr() ? `<span class="ar muted">${esc(m.ar)}</span>` : ""}</div><div class="s">${nf(m.km, { maximumFractionDigits: 1 })} ${esc(t("km"))}${m.addr ? ` · ${esc(m.addr)}` : ""}</div></div>
          <a class="btn ghost sm" target="_blank" rel="noopener" href="https://www.openstreetmap.org/directions?to=${m.lat}%2C${m.lng}">${esc(t("Directions"))}</a><a class="iconbtn sm" target="_blank" rel="noopener" href="https://maps.apple.com/?daddr=${m.lat},${m.lng}" aria-label="Apple Maps">${icon("map")}</a></div>`).join("")}</div>`
          : `<div class="empty">${esc(isAr() ? "لم نجد مساجد ضمن ٨ كم." : "No mosques found within 8 km.")}</div>`;
      } catch { out.innerHTML = `<div class="empty">${esc(t("Couldn't load. Check your connection."))}</div>`; }
    };
    $("[data-find]", root).addEventListener("click", async () => { try { const l = await locate(); search(l.lat, l.lng); } catch { toast(isAr() ? "تعذّر تحديد الموقع" : "Location is unavailable"); } });
    $("[data-saved]", root)?.addEventListener("click", () => search(location_().lat, location_().lng));
  } };
}

// ---------- Live radio ----------
export async function liveView() {
  const body = await getJSON("https://www.mp3quran.net/api/v3/radios?language=eng");
  const radios = body.radios.map((r) => ({ id: r.id, name: r.name, url: r.url })).sort((a, b) => (a.id === 114 ? -1 : b.id === 114 ? 1 : 0));
  const html = `${head("Live Quran radio", "إذاعات القرآن المباشرة")}
    <p class="muted" style="margin-top:-10px">${esc(isAr() ? "بث صوتي على مدار الساعة من mp3quran.net." : "24/7 audio streams courtesy of mp3quran.net.")}</p>
    <div class="search" style="margin-bottom:12px">${icon("search")}<input type="search" data-q placeholder="${esc(t("Search stations"))}"></div>
    <div class="list">${radios.map((r) => `<button class="item" style="width:100%;border-left:0;border-right:0;border-bottom:0;background:none;cursor:pointer;text-align:start;font:inherit" data-radio="${r.id}" data-name="${esc(r.name.toLowerCase())}"><span class="num">${icon("radio")}</span><div class="grow t">${esc(r.name)}</div>${icon("play")}</button>`).join("")}</div>`;
  return { title: "Live radio", html, mount(root) {
    $("[data-q]", root).addEventListener("input", (e) => { const q = e.target.value.trim().toLowerCase(); $$("[data-radio]", root).forEach((b) => b.classList.toggle("hidden", !!q && !b.dataset.name.includes(q))); });
    root.addEventListener("click", (e) => { const b = e.target.closest("[data-radio]"); if (!b) return; const r = radios.find((x) => String(x.id) === b.dataset.radio); player.play([{ url: r.url, title: r.name, sub: "Live · mp3quran.net", group: "radio" }]); });
  } };
}

// ---------- Settings ----------
export async function settingsView() {
  const loc = location_();
  const html = `${head("Settings", "الإعدادات")}
    <div class="list">
      <div class="log-row"><b>${esc(t("Language"))}</b><div class="seg" data-lang><button data-v="en" class="${!isAr() ? "on" : ""}">English</button><button data-v="ar" class="${isAr() ? "on" : ""}">العربية</button></div></div>
      <div class="log-row"><b>${esc(t("Theme"))}</b><div class="seg" data-theme-seg>${["auto", "light", "dark"].map((v) => `<button data-v="${v}" class="${store.get("theme", "auto") === v ? "on" : ""}">${esc(t(v[0].toUpperCase() + v.slice(1)))}</button>`).join("")}</div></div>
      <div class="log-row"><b>${esc(t("Text size"))} (${esc(t("Quran"))})</b><input type="range" min="20" max="44" step="2" value="${store.get("quranSize", 30)}" data-size style="width:160px;accent-color:var(--coral)"></div>
      <div class="log-row"><b>${esc(t("Mushaf style"))}</b><div class="seg" data-script-seg>${SCRIPTS.map(([v, en, ar]) => `<button data-v="${v}" class="${quranScript() === v ? "on" : ""}">${esc(isAr() ? ar : en)}</button>`).join("")}</div></div>
      <div class="log-row"><b>${esc(t("Hijri date adjustment"))}</b><select data-offset style="width:auto">${[-2, -1, 0, 1, 2].map((v) => `<option value="${v}" ${Number(store.get("hijriOffset", 0)) === v ? "selected" : ""}>${v > 0 ? "+" : ""}${nf(v)}</option>`).join("")}</select></div>
    </div>
    <h2 class="sec">${esc(t("Prayer"))}</h2>
    <div class="list">
      <a class="item" href="#/prayer">${icon("map")}<div class="grow"><div class="t">${esc(loc?.label || t("Set your location to see prayer times."))}</div><div class="s">${esc(t("Calculation method"))}: ${esc(methodName(methodId()))}</div></div>${icon("chevron-right", "flip")}</a>
      <a class="item" href="#/prayer">${icon("volume")}<div class="grow"><div class="t">${esc(t("Adhan voice"))}</div><div class="s">${esc((VOICES.find((v) => v.id === store.get("voice", "adhan")) || VOICES[0]).title)}</div></div>${icon("chevron-right", "flip")}</a>
      <div class="log-row"><b>${esc(t("Allow notifications"))}</b><button class="btn sm soft" data-notify>${esc("Notification" in window ? (Notification.permission === "granted" ? "✓" : t("Allow notifications")) : "—")}</button></div>
    </div>
    <h2 class="sec">${esc(t("Reciter"))}</h2>${reciterStrip()}
    <h2 class="sec">${esc(isAr() ? "البيانات" : "Data")}</h2>
    <div class="card"><p class="small muted" style="margin-top:0">${esc(isAr() ? "كل ما تحفظه (المتابعة، العلامات، الختمة، الإعدادات) يبقى في هذا المتصفح فقط." : "Everything you save (tracker, bookmarks, khatmah, settings) stays in this browser only.")}</p>
      <button class="btn ghost sm" data-clear style="color:var(--bad)">${icon("x")}${esc(t("Clear saved data"))}</button></div>`;
  return { title: "Settings", html, mount(root) {
    bindReciterStrip(root);
    $("[data-lang]", root).addEventListener("click", (e) => { const b = e.target.closest("[data-v]"); if (b) { setLang(b.dataset.v); location.reload(); } });
    $("[data-theme-seg]", root).addEventListener("click", (e) => { const b = e.target.closest("[data-v]"); if (!b) return; store.set("theme", b.dataset.v); applyTheme(); $$("[data-theme-seg] button", root).forEach((x) => x.classList.toggle("on", x === b)); });
    $("[data-script-seg]", root).addEventListener("click", (e) => { const b = e.target.closest("[data-v]"); if (!b) return; store.set("quranScript", b.dataset.v); $$("[data-script-seg] button", root).forEach((x) => x.classList.toggle("on", x === b)); });
    $("[data-size]", root).addEventListener("input", (e) => { store.set("quranSize", Number(e.target.value)); applyTheme(); });
    $("[data-offset]", root).addEventListener("change", (e) => { store.set("hijriOffset", Number(e.target.value)); toast(isAr() ? hijri().ar : hijri().en); });
    $("[data-notify]", root).addEventListener("click", async () => { if ("Notification" in window) { await Notification.requestPermission(); location.reload(); } });
    $("[data-clear]", root).addEventListener("click", () => { if (confirm(isAr() ? "مسح كل البيانات المحفوظة في هذا المتصفح؟" : "Clear everything saved in this browser?")) { store.clearAll(); location.reload(); } });
  } };
}

// ---------- About ----------
export async function aboutView() {
  const html = `${head("About", "عن المسيد")}
    <div class="hero-card center"><div class="brand-mark" style="width:84px;height:84px;margin:0 auto 10px;border-radius:24px"><img src="assets/brand-mark.png" alt="" style="width:64px;height:64px"></div>
      <div class="big">المسيد</div><b style="letter-spacing:.3em">MASEED</b><p>${esc(isAr() ? "نور القرآن وطمأنينة الإيمان" : "Prayer times, Adhan, Quran, duas and Islamic knowledge — in English and Arabic.")}</p></div>
    <h2 class="sec">${esc(isAr() ? "المطوّر" : "Creator")}</h2>
    <div class="card"><b style="font-size:18px">Nasraldden Osman Oshar</b><div><a href="#" data-mail>${icon("info")} ${esc(isAr() ? "راسل المطوّر" : "Email the developer")}</a></div>
      <div class="ornament"></div>
      <p class="ar center" style="font-size:22px;line-height:2;margin:0">اللَّهُمَّ بارِكْ لهُ ولأهلِه، واجعلْ هذا العملَ صدقةً جاريةً في ميزانِ حسناتِهم</p>
      <p class="center muted small" style="margin:4px 0 0">${esc("O Allah, bless him and his family, and make this work an ongoing charity for them.")}</p></div>
    <h2 class="sec">${esc(isAr() ? "التطبيق" : "Get the app")}</h2>
    <div class="row wrap"><a class="btn" href="index.html#download">${icon("download")}App Store</a><a class="btn ghost" href="index.html#download">${icon("download")}Google Play</a><a class="btn ghost" href="privacy.html">${esc(isAr() ? "الخصوصية" : "Privacy")}</a><a class="btn ghost" href="support.html">${esc(isAr() ? "الدعم" : "Support")}</a></div>
    <h2 class="sec">${esc(isAr() ? "المصادر والشكر" : "Sources & credits")}</h2>
    <div class="card small"><ul style="margin:0;padding-inline-start:18px;line-height:1.9">
      <li>Prayer times: AlAdhan API · City search: Open-Meteo · Places: OpenStreetMap (Nominatim, Overpass)</li>
      <li>Quran text and translations: AlQuran Cloud (Tanzil) · Word by word, tafsir, recitations: Quran.com</li>
      <li>Madinah Mushaf font and text: King Fahd Complex for the Printing of the Holy Quran</li>
      <li>Reciters' audio: Quran.com and mp3quran.net · Live radio: mp3quran.net</li>
      <li>Hisn al-Muslim text and recordings: hisnmuslim.com</li>
      <li>Adhan recordings (Wikimedia Commons): Beautiful Adhan (CC0), Madinah (CC BY 3.0), Sabah Fakhri (public domain), Aaqib Azeez (CC0), Traditional Adhan (CC BY-SA 4.0)</li>
      <li>99 Names recordings: Mohammed Sadiq and Eesa Inoon (Wikimedia Commons, CC BY-SA 4.0)</li>
    </ul></div>
    <p class="small muted">${esc(isAr() ? "لا حسابات، لا إعلانات، لا تتبع. بياناتك تبقى في متصفحك." : "No accounts, no ads, no tracking. Your data stays in your browser.")}</p>`;
  return { title: "About", html, mount(root) {
    $$("[data-mail]", root).forEach((a) => { a.href = `mailto:${["oshar2008", "gmail.com"].join("@")}?subject=${encodeURIComponent("MASEED")}`; });
  } };
}
