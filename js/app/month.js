// A month on paper: the prayer timetable and the Islamic calendar, to print or save as a PDF (#/month?kind=times|calendar|both&m=offset).
import { C, store, t, isAr, esc, icon, head, nf, hijri, dayKey, fmtDate, fmtTime, $, $$ } from "./core.js";
import { PRAYERS, location_, fullMonth, methodName, methodId, locationForm, bindLocationForm, startAdhanWatcher } from "./prayer.js";

const k = (en, ar) => (isAr() ? ar : en);
export const eventsOn = (h) => C.events.filter((e) => e.month === h.month && e.day === h.day);
export function recommendedFasts(date) {
  const h = hijri(date), out = [];
  if (h.month === 9 || (h.month === 10 && h.day === 1) || (h.month === 12 && h.day >= 10 && h.day <= 13)) return out;
  if (h.month === 12 && h.day === 9) out.push("Day of Arafah");
  if (h.month === 1 && h.day === 10) out.push("Ashura");
  if (h.month === 1 && h.day === 9) out.push("Tasu'a");
  if (h.day >= 13 && h.day <= 15) out.push("White Days");
  if (date.getDay() === 1 || date.getDay() === 4) out.push("Monday / Thursday");
  return out;
}
/** The button on the Prayer and Calendar pages. */
export const monthButton = (kind, m = 0) => `<a class="btn soft" href="#/month?kind=${kind}&m=${m}">${icon("scroll")}${esc(k("Print month or save as PDF", "طباعة الشهر أو حفظه PDF"))}</a>`;

const hijriMonth = (h) => (isAr() ? C.hijriMonthsAr : C.hijriMonths)[h.month - 1];
const plain = (n) => nf(n, { useGrouping: false });
/** "Rajab – Sha'ban 1448 AH", or both years when the month crosses the new year. */
function hijriRange(a, b) {
  const end = k("AH", "هـ");
  if (a.month === b.month) return `${hijriMonth(a)} ${plain(a.year)} ${end}`;
  return a.year === b.year ? `${hijriMonth(a)} – ${hijriMonth(b)} ${plain(a.year)} ${end}` : `${hijriMonth(a)} ${plain(a.year)} – ${hijriMonth(b)} ${plain(b.year)} ${end}`;
}

export async function monthView(params) {
  let kind = ["times", "calendar", "both"].includes(params.kind) ? params.kind : "times", offset = Math.trunc(Number(params.m)) || 0, turn = 0;
  const back = params.kind === "calendar" ? "#/calendar" : "#/prayer";
  const html = `<div class="no-print">${head("Print the month", "طباعة الشهر", { back })}</div>
    <div class="card print-panel no-print">
      <div class="row" style="justify-content:space-between"><button class="iconbtn" data-step="-1" aria-label="${esc(k("Previous month", "الشهر السابق"))}">${icon("chevron-left", "flip")}</button><b data-title aria-live="polite"></b><button class="iconbtn" data-step="1" aria-label="${esc(k("Next month", "الشهر التالي"))}">${icon("chevron-right", "flip")}</button></div>
      <div class="chips-row">${[["times", "Prayer times", "مواقيت الصلاة"], ["calendar", "Islamic calendar", "التقويم الهجري"], ["both", "Both", "كلاهما"]].map(([v, en, ar]) => `<button class="chip" data-kind="${v}">${esc(k(en, ar))}</button>`).join("")}</div>
      <div><button class="btn coral" data-print disabled>${icon("scroll")}${esc(k("Print or save as PDF", "طباعة أو حفظ PDF"))}</button></div>
      <p class="small muted" style="margin:0">${esc(k("To save a PDF, choose “Save as PDF” in the print window. On iPhone, tap Print, then the share button.", "لحفظ ملف PDF اختر «حفظ بتنسيق PDF» في نافذة الطباعة. وعلى الآيفون اضغط طباعة ثم زر المشاركة."))}</p>
    </div>
    <div data-sheets></div>`;

  return { title: k("Print the month", "طباعة الشهر"), html, mount(root) {
    const sheets = $("[data-sheets]", root), button = $("[data-print]", root);
    async function paint() {
      const mine = ++turn, now = new Date();
      const first = new Date(now.getFullYear(), now.getMonth() + offset, 1), y = first.getFullYear(), m = first.getMonth();
      const days = Array.from({ length: new Date(y, m + 1, 0).getDate() }, (_, i) => { const date = new Date(y, m, i + 1, 12); return { date, h: hijri(date) }; });
      const title = fmtDate(first, { month: "long", year: "numeric" }), range = hijriRange(days[0].h, days.at(-1).h);
      const loc = location_(), wantsTimes = kind !== "calendar";
      $("[data-title]", root).textContent = title;
      $$("[data-kind]", root).forEach((b) => { b.classList.toggle("on", b.dataset.kind === kind); b.setAttribute("aria-pressed", b.dataset.kind === kind); });
      button.disabled = true;
      history.replaceState(null, "", `#/month?kind=${kind}&m=${offset}`);
      // The browser offers the page title as the PDF's file name.
      document.title = `MASEED ${title} ${wantsTimes && loc ? `${k("Prayer times", "مواقيت الصلاة")} ${loc.label.split(",")[0]}` : k("Islamic calendar", "التقويم الهجري")}`;
      if (wantsTimes && !loc) {
        sheets.innerHTML = `<div class="card no-print"><p style="margin-top:0">${esc(t("Set your location to see prayer times."))}</p>${locationForm()}</div>`;
        bindLocationForm(sheets, () => { startAdhanWatcher(); paint(); });
        return;
      }
      let times = null;
      if (wantsTimes) {
        const note = (done) => { if (mine === turn) sheets.innerHTML = `<div class="spinner" role="status"></div><p class="center muted">${esc(done ? k(`Loading day ${done} of ${days.length}…`, `جارٍ تحميل اليوم ${nf(done)} من ${nf(days.length)}…`) : t("Loading…"))}</p>`; };
        note(0);
        try { times = new Map((await fullMonth(y, m, note)).map((d) => [d.key, d])); } catch { times = null; }
        if (mine !== turn || !root.isConnected) return;
        if (!times) {
          sheets.innerHTML = `<div class="empty">${esc(k("Couldn't load every day of this month, so it isn't ready to print. Check your connection.", "تعذّر تحميل كل أيام الشهر، فهو غير جاهز للطباعة. تحقق من اتصالك."))}<br><br><button class="btn soft" data-retry>${esc(t("Try again"))}</button></div>`;
          return;
        }
      }
      sheets.innerHTML = (times ? timesSheet(days, times, title, range, loc) : "") + (kind !== "times" ? calendarSheet(days, title, range, first) : "");
      button.disabled = false;
    }
    root.addEventListener("click", (e) => {
      const step = e.target.closest("[data-step]"), chip = e.target.closest("[data-kind]");
      if (step) { offset += Number(step.dataset.step); paint(); }
      if (chip) { kind = chip.dataset.kind; paint(); }
      if (e.target.closest("[data-retry]")) paint();
      if (e.target.closest("[data-print]")) window.print();
    });
    paint();
    return () => { turn++; };
  } };
}

const sheetHead = (name, title, range, sub) => `<header><img src="assets/icon-512.png" alt="" width="52" height="52"><div class="grow"><h2>${esc(title)}</h2><div class="range">${esc(range)}</div></div><div class="what"><b>${esc(name)}</b>${sub ? `<span>${esc(sub)}</span>` : ""}</div></header>`;
const sheetFoot = (text) => `<footer><span>${esc(text)}</span><span dir="ltr">youthoftomorrow.github.io/maseed</span></footer>`;

function timesSheet(days, times, title, range, loc) {
  const rows = days.map(({ date, h }) => {
    const d = times.get(dayKey(date)), ev = eventsOn(h);
    return `<tr class="${date.getDay() === 5 ? "fri" : ""} ${ev.length ? "ev" : ""}"><td class="n">${nf(date.getDate())}</td><td>${esc(fmtDate(date, { weekday: "short" }))}</td><td class="hj">${nf(h.day)} ${esc(hijriMonth(h))}${ev.length ? `<em>${esc(t(ev[0].name))}</em>` : ""}</td>${PRAYERS.map((p) => `<td class="tm">${esc(fmtTime(d.times[p.key], d.zone))}</td>`).join("")}</tr>`;
  }).join("");
  const method = `${methodName(methodId())}${store.get("hanafi", false) ? ` · ${t("Hanafi Asr (later)")}` : ""}`;
  return `<article class="month-sheet">${sheetHead(k("Prayer times", "مواقيت الصلاة"), title, range, loc.label)}
    <div class="scroll-x"><table><thead><tr><th colspan="2">${esc(t("Date"))}</th><th>${esc(k("Hijri", "الهجري"))}</th>${PRAYERS.map((p) => `<th>${esc(isAr() ? p.ar : t(p.key))}</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table></div>
    ${sheetFoot(k(`Method: ${method}. Times from AlAdhan; your mosque's iqamah may differ.`, `طريقة الحساب: ${method}. المواقيت من AlAdhan، وقد تختلف الإقامة في مسجدك.`))}</article>`;
}

function calendarSheet(days, title, range, first) {
  const lead = first.getDay(), weeks = Math.ceil((lead + days.length) / 7), list = [];
  const cells = days.map(({ date, h }) => {
    const ev = eventsOn(h), fast = recommendedFasts(date).length;
    ev.forEach((e) => list.push(`<li><b>${esc(fmtDate(date, { day: "numeric", month: "long" }))}</b> ${esc(t(e.name))}: ${esc(t(e.detail))}</li>`));
    return `<div class="c ${date.getDay() === 5 ? "fri" : ""} ${ev.length ? "ev" : ""}"><span class="g">${nf(date.getDate())}</span><span class="h">${nf(h.day)}</span>${h.day === 1 || date.getDate() === 1 ? `<i>${esc(hijriMonth(h))}</i>` : ""}${ev.length ? `<em>${esc(t(ev[0].name))}</em>` : ""}${fast ? `<u aria-label="${esc(t("Recommended fasts"))}"></u>` : ""}</div>`;
  });
  const off = (n) => Array.from({ length: n }, () => `<div class="c off"></div>`);
  return `<article class="month-sheet">${sheetHead(k("Islamic calendar", "التقويم الهجري"), title, range, "")}
    <div class="month-grid" style="--weeks:${weeks}">${Array.from({ length: 7 }, (_, i) => `<div class="w">${esc(fmtDate(new Date(2024, 0, 7 + i), { weekday: "short" }))}</div>`).join("")}${[...off(lead), ...cells, ...off(weeks * 7 - lead - days.length)].join("")}</div>
    <p class="key"><u></u> ${esc(k("Recommended fast (Mondays, Thursdays, the White Days and special days)", "صيام مستحب (الاثنين والخميس والأيام البيض والأيام الفاضلة)"))}</p>
    ${list.length ? `<ul>${list.join("")}</ul>` : ""}
    ${sheetFoot(k("Umm al-Qura calendar; dates may differ by a day with local moon sighting.", "تقويم أم القرى، وقد تختلف التواريخ يومًا بحسب رؤية الهلال."))}</article>`;
}
