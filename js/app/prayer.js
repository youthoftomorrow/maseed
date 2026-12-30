// Prayer times (AlAdhan), the Adhan while the site is open, Adhan voices, monthly timetable, and the Qibla compass.
import { C, store, t, isAr, esc, icon, head, getJSON, toast, fmtTime, fmtDate, dayKey, hijri, nf, modal, $, $$ } from "./core.js";
import { monthButton } from "./month.js";

export const PRAYERS = [
  { key: "Fajr", ar: "الفجر", icon: "moon", alert: true },
  { key: "Sunrise", ar: "الشروق", icon: "sunrise", alert: false },
  { key: "Dhuhr", ar: "الظهر", icon: "sun", alert: true },
  { key: "Asr", ar: "العصر", icon: "sun", alert: true },
  { key: "Maghrib", ar: "المغرب", icon: "sunset", alert: true },
  { key: "Isha", ar: "العشاء", icon: "moon", alert: true },
];
export const VOICES = [
  { id: "adhan", title: "Beautiful Adhan", ar: "أذان جميل", credit: "CC0" },
  { id: "adhan_madinah", title: "Madinah", ar: "المسجد النبوي", credit: "CC BY 3.0" },
  { id: "adhan_fakhri", title: "Sabah Fakhri", ar: "صباح فخري", credit: "Public domain" },
  { id: "adhan_azeez", title: "Aaqib Azeez", ar: "عاقب عزيز", credit: "CC0" },
  { id: "adhan_traditional", title: "Traditional Adhan", ar: "أذان تقليدي", credit: "CC BY-SA 4.0" },
];
const KAABA = { lat: 21.4225, lng: 39.8262 };
const US_STATES = { AL: "Alabama", AK: "Alaska", AZ: "Arizona", AR: "Arkansas", CA: "California", CO: "Colorado", CT: "Connecticut",
  DE: "Delaware", DC: "District of Columbia", FL: "Florida", GA: "Georgia", HI: "Hawaii", ID: "Idaho", IL: "Illinois", IN: "Indiana",
  IA: "Iowa", KS: "Kansas", KY: "Kentucky", LA: "Louisiana", ME: "Maine", MD: "Maryland", MA: "Massachusetts", MI: "Michigan",
  MN: "Minnesota", MS: "Mississippi", MO: "Missouri", MT: "Montana", NE: "Nebraska", NV: "Nevada", NH: "New Hampshire", NJ: "New Jersey",
  NM: "New Mexico", NY: "New York", NC: "North Carolina", ND: "North Dakota", OH: "Ohio", OK: "Oklahoma", OR: "Oregon", PA: "Pennsylvania",
  RI: "Rhode Island", SC: "South Carolina", SD: "South Dakota", TN: "Tennessee", TX: "Texas", UT: "Utah", VT: "Vermont", VA: "Virginia",
  WA: "Washington", WV: "West Virginia", WI: "Wisconsin", WY: "Wyoming" };

// ---------- Calculation ----------
/** Same regional rule as the apps: ISNA in North America, Umm al-Qura in Arabia, Egyptian in Egypt, Diyanet in Türkiye, Dubai in the UAE. */
export function recommendedMethod(lat, lng) {
  const box = (la1, la2, ln1, ln2) => lat >= la1 && lat <= la2 && lng >= ln1 && lng <= ln2;
  if (box(24.5, 83, -170, -52) || box(18.5, 22.5, -161, -154)) return 2;
  if (box(16, 32.2, 36.5, 55.7) && !box(22.6, 26.1, 51, 56.4)) return 4;
  if (box(22, 31.7, 24.7, 36.9)) return 5;
  if (box(35.8, 42.1, 26, 44.8)) return 13;
  if (box(22.6, 26.1, 51.6, 56.4)) return 16;
  return 3;
}
export function qiblaBearing(lat, lng) {
  const r = (d) => (d * Math.PI) / 180;
  const p1 = r(lat), p2 = r(KAABA.lat), dl = r(KAABA.lng - lng);
  const y = Math.sin(dl) * Math.cos(p2), x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}
export function kaabaDistance(lat, lng) {
  const r = (d) => (d * Math.PI) / 180, dLat = r(KAABA.lat - lat), dLng = r(KAABA.lng - lng);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(r(lat)) * Math.cos(r(KAABA.lat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
function zonedToEpoch(y, m, d, h, min, zone) {
  const guess = Date.UTC(y, m - 1, d, h, min);
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: zone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(new Date(guess));
  const get = (type) => Number(parts.find((p) => p.type === type).value);
  return guess - (Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute")) - guess);
}
export const location_ = () => store.get("location", null);
export const methodId = () => {
  const loc = location_(); const chosen = store.get("method", "auto");
  return chosen === "auto" ? (loc ? recommendedMethod(loc.lat, loc.lng) : 3) : Number(chosen);
};
export const methodName = (id) => t(C.methods.find((m) => m.id === id)?.title || "");

const inflight = new Map();
function month(year, monthIndex) {
  const key = `${year}-${monthIndex}-${JSON.stringify(location_())}-${methodId()}-${store.get("hanafi", false)}`;
  if (!inflight.has(key)) inflight.set(key, loadMonth(year, monthIndex).finally(() => setTimeout(() => inflight.delete(key), 60000)));
  return inflight.get(key);
}
/** One AlAdhan month calendar by coordinates → [{ key: "YYYY-MM-DD", zone, times: {Fajr: ms…} }]. Cached per place, method and school. */
async function loadMonth(year, monthIndex) {
  const loc = location_();
  const school = store.get("hanafi", false) ? 1 : 0;
  const query = `latitude=${loc.lat.toFixed(4)}&longitude=${loc.lng.toFixed(4)}&method=${methodId()}&school=${school}`;
  let data;
  try {
    const body = await getJSON(`https://api.aladhan.com/v1/calendar/${year}/${monthIndex + 1}?${query}`);
    if (body.code !== 200) throw new Error("AlAdhan");
    data = body.data;
  } catch (err) {
    // AlAdhan's month calendar sometimes fails server-side (HTTP 500 since Dec 2026) while single days work.
    // The page only needs yesterday to a few days ahead; fetch those, four at a time (AlAdhan allows 12 a second).
    const today = new Date(); today.setHours(12, 0, 0, 0);
    const wanted = [];
    for (let k = -1; k <= 3; k++) {
      const day = new Date(today.getTime() + k * 86400000);
      if (day.getFullYear() === year && day.getMonth() === monthIndex) wanted.push(day);
    }
    data = [];
    for (let i = 0; i < wanted.length; i += 4) {
      if (i) await new Promise((r) => setTimeout(r, 500));
      const batch = await Promise.all(wanted.slice(i, i + 4).map((day) => {
        const key = `${String(day.getDate()).padStart(2, "0")}-${String(day.getMonth() + 1).padStart(2, "0")}-${day.getFullYear()}`;
        return getJSON(`https://api.aladhan.com/v1/timings/${key}?${query}`).then((b) => (b.code === 200 ? b.data : null)).catch(() => null);
      }));
      data.push(...batch.filter(Boolean));
    }
    if (!data.length) throw err;
  }
  return parseDays(data);
}
/** Every day of a month, for printing. Days the month calendar didn't give are fetched one by one; throws if any is still missing. */
export async function fullMonth(year, monthIndex, onProgress = () => {}) {
  const count = new Date(year, monthIndex + 1, 0).getDate(), loc = location_();
  const got = new Map((await month(year, monthIndex).catch(() => [])).map((d) => [d.key, d]));
  const missing = Array.from({ length: count }, (_, i) => i + 1).filter((d) => !got.has(dayKey(new Date(year, monthIndex, d))));
  const query = `latitude=${loc.lat.toFixed(4)}&longitude=${loc.lng.toFixed(4)}&method=${methodId()}&school=${store.get("hanafi", false) ? 1 : 0}`;
  for (let i = 0; i < missing.length; i += 4) {
    onProgress(got.size);
    if (i) await new Promise((r) => setTimeout(r, 500));
    const batch = await Promise.all(missing.slice(i, i + 4).map((d) => getJSON(`https://api.aladhan.com/v1/timings/${String(d).padStart(2, "0")}-${String(monthIndex + 1).padStart(2, "0")}-${year}?${query}`)));
    parseDays(batch.map((b) => b.data)).forEach((d) => got.set(d.key, d));
  }
  if (got.size < count) throw new Error("incomplete month");
  return [...got.values()].sort((a, b) => a.date - b.date);
}
function parseDays(data) {
  return data.map((day) => {
    const zone = day.meta.timezone;
    const [d, m, y] = day.date.gregorian.date.split("-").map(Number);
    const times = {};
    for (const p of PRAYERS) { const [h, mi] = day.timings[p.key].split(" ")[0].split(":").map(Number); times[p.key] = zonedToEpoch(y, m, d, h, mi, zone); }
    return { key: `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`, zone, times, date: new Date(y, m - 1, d) };
  });
}
/** Today and the following days (enough to roll past Isha into tomorrow's Fajr). */
export async function schedule() {
  const now = new Date();
  const first = await month(now.getFullYear(), now.getMonth());
  const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  let days = first;
  if (now.getDate() >= new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate() - 1) days = days.concat(await month(nextMonth.getFullYear(), nextMonth.getMonth()).catch(() => []));
  return days;
}
export function upcoming(days, now = Date.now()) {
  const list = [];
  for (const day of days) for (const p of PRAYERS) list.push({ ...p, at: day.times[p.key], zone: day.zone, dayKey: day.key });
  list.sort((a, b) => a.at - b.at);
  const nextIdx = list.findIndex((x) => x.at > now && x.key !== "Sunrise");
  const next = list[nextIdx];
  const current = [...list].reverse().find((x) => x.at <= now && x.key !== "Sunrise");
  return { next, current, list };
}
function phaseFor(now, today) {
  if (!today) return "isha";
  const T = today.times;
  if (now < T.Fajr) return "isha";
  if (now < T.Sunrise) return "fajr";
  if (now < T.Sunrise + 3600e3) return "sunrise";
  if (now < T.Asr) return "dhuhr";
  if (now < T.Maghrib - 1800e3) return "asr";
  if (now < T.Isha) return "maghrib";
  return "isha";
}

// ---------- Geolocation ----------
async function geocode(query) {
  const [name, ...rest] = query.split(",").map((s) => s.trim()).filter(Boolean);
  const hint = rest.join(" ").toLowerCase(); const stateName = US_STATES[hint.toUpperCase()];
  const body = await getJSON(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=10&language=${isAr() ? "ar" : "en"}&format=json`);
  const results = body.results || [];
  if (!results.length) throw new Error("not found");
  const match = (r) => !hint || (stateName && r.admin1 === stateName) || [r.admin1, r.country, r.country_code].some((v) => v && (v.toLowerCase() === hint || (hint.length > 2 && v.toLowerCase().startsWith(hint))));
  const p = results.find(match) || results[0];
  return { lat: p.latitude, lng: p.longitude, label: [p.name, p.admin1, p.country].filter(Boolean).join(", ") };
}
async function reverseLabel(lat, lng) {
  try {
    const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&zoom=10&lat=${lat}&lon=${lng}&accept-language=${isAr() ? "ar" : "en"}`).then((x) => x.json());
    const a = r.address || {}; return [a.city || a.town || a.village || a.county, a.state, a.country].filter(Boolean).join(", ");
  } catch { return `${lat.toFixed(2)}, ${lng.toFixed(2)}`; }
}
export function locate() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) { reject(new Error("unavailable")); return; }
    navigator.geolocation.getCurrentPosition(async (pos) => {
      // Rounded to about 1 km, like the apps: enough for prayer times, not a precise location.
      const lat = Math.round(pos.coords.latitude * 100) / 100, lng = Math.round(pos.coords.longitude * 100) / 100;
      const label = await reverseLabel(lat, lng);
      resolve({ lat, lng, label });
    }, reject, { enableHighAccuracy: false, timeout: 15000, maximumAge: 600000 });
  });
}
export function locationForm() {
  return `<form class="row wrap" data-loc-form style="gap:8px">
      <div class="search grow" style="min-width:220px">${icon("search")}<input type="search" name="city" placeholder="${esc(t("City, e.g. Iowa City, IA"))}" aria-label="${esc(t("Search a city"))}" autocomplete="off" required></div>
      <button class="btn" type="submit">${esc(t("Show times"))}</button>
      <button class="btn ghost" type="button" data-locate>${icon("location")}${esc(t("Use my location"))}</button>
    </form>`;
}
export function bindLocationForm(root, onDone) {
  const form = $("[data-loc-form]", root); if (!form) return;
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    try { store.set("location", await geocode(form.city.value)); onDone(); } catch { toast(t("Couldn't load. Check your connection.")); }
  });
  $("[data-locate]", form).addEventListener("click", async () => {
    try { store.set("location", await locate()); onDone(); } catch { toast(isAr() ? "تعذّر تحديد الموقع" : "Location is unavailable"); }
  });
}

// ---------- Adhan while the site is open ----------
const adhanAudio = new Audio();
export function voiceURL(id = store.get("voice", "adhan")) { return `assets/audio/${id}.m4a`; }
export function alertFor(key) { return store.get("alerts", { Fajr: "adhan", Dhuhr: "adhan", Asr: "adhan", Maghrib: "adhan", Isha: "adhan" })[key] || "off"; }
function setAlert(key, value) { const all = store.get("alerts", { Fajr: "adhan", Dhuhr: "adhan", Asr: "adhan", Maghrib: "adhan", Isha: "adhan" }); all[key] = value; store.set("alerts", all); }
export function stopAdhan() { adhanAudio.pause(); adhanAudio.currentTime = 0; document.querySelector(".adhan-bar")?.remove(); }
function callAdhan(prayer, style) {
  const name = isAr() ? prayer.ar : t(prayer.key);
  if ("Notification" in window && Notification.permission === "granted") {
    try { new Notification(isAr() ? `حان وقت صلاة ${prayer.ar}` : `It's time for ${prayer.key}`, { body: "MASEED · المسيد", icon: "assets/icon-512.png", silent: true, tag: "maseed-adhan" }); } catch { /* some browsers need a service worker */ }
  }
  if (style !== "adhan") { toast(isAr() ? `حان وقت ${name}` : `Time for ${name}`); return; }
  adhanAudio.src = voiceURL(); adhanAudio.play().catch(() => {});
  document.querySelector(".adhan-bar")?.remove();
  const bar = document.createElement("div");
  bar.className = "adhan-bar"; bar.setAttribute("role", "alert");
  bar.innerHTML = `${icon("volume")}<div class="grow"><b>${esc(t("Adhan"))} · ${esc(name)}</b><div class="small">${esc(isAr() ? "حان وقت الصلاة" : "It's time to pray")}</div></div><button>${esc(t("Stop"))}</button>`;
  bar.querySelector("button").addEventListener("click", stopAdhan);
  document.body.append(bar);
  adhanAudio.onended = () => bar.remove();
}
let watcher = null;
/** Checks every 15 s whether a prayer time has just passed; each prayer is called once per day. */
export async function startAdhanWatcher() {
  clearInterval(watcher);
  if (!location_()) return;
  let days;
  try { days = await schedule(); } catch { return; }
  watcher = setInterval(() => {
    const now = Date.now();
    const fired = store.get("fired", {});
    for (const day of days) for (const p of PRAYERS) {
      if (!p.alert) continue;
      const at = day.times[p.key], id = `${day.key}-${p.key}`;
      if (now >= at && now - at < 90000 && !fired[id]) {
        const style = alertFor(p.key);
        fired[id] = true; store.set("fired", Object.fromEntries(Object.entries(fired).slice(-40)));
        if (style !== "off") callAdhan(p, style);
      }
    }
  }, 15000);
}

// ---------- Views ----------
const prayerName = (p) => isAr() ? p.ar : `${esc(t(p.key))} <span class="ar small muted">${p.ar}</span>`;
const alertIcon = (style) => style === "adhan" ? "volume" : style === "silent" ? "bell" : "bell-off";

export async function prayerView() {
  const loc = location_();
  if (!loc) {
    return { title: "Prayer", html: `${head("Prayer times", "مواقيت الصلاة")}
      <div class="sky" data-phase="${phaseFor(Date.now(), null)}"><div class="orb"></div><div class="skyline"></div>
        <div style="max-width:560px"><h2 style="font:700 28px/1.2 var(--serif);margin:0 0 8px">${esc(t("Set your location to see prayer times."))}</h2>
        <p style="opacity:.85;margin:0 0 18px">${esc(isAr() ? "يُحسب وقت كل صلاة لمدينتك، مع اتجاه القبلة." : "Each prayer is calculated for your city, along with the Qibla direction.")}</p></div></div>
      <div class="card" style="margin-top:16px">${locationForm()}</div>`,
      mount(root) { bindLocationForm(root, () => { startAdhanWatcher(); location.reload(); }); } };
  }
  const days = await schedule();
  const localKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const today = days.find((d) => d.key === localKey(new Date())) || days[0];
  const voice = VOICES.find((v) => v.id === store.get("voice", "adhan")) || VOICES[0];
  const h = hijri();
  const method = methodId();
  const notifyState = !("Notification" in window) ? "unsupported" : Notification.permission;

  const html = `
    <div class="sky" data-sky>
      <div class="orb"></div><div class="skyline"></div>
      <div class="place">${icon("map")}<span>${esc(loc.label)}</span><button data-change>${esc(t("Change"))}</button></div>
      <div class="dates">${esc(isAr() ? h.ar : h.en)} · ${esc(fmtDate(new Date()))}</div>
      <div class="next"><div><small>${esc(t("Next prayer"))}</small><div class="name" data-next-name></div><div class="at" data-next-at></div></div>
        <div class="count" data-count aria-live="off">--:--:--</div></div>
      <a class="sky-print" href="#/month?kind=times">${icon("scroll")}${esc(isAr() ? "طباعة الشهر / PDF" : "Print month / PDF")}</a>
      <div class="meta">${esc(t("Calculation method"))}: ${esc(methodName(method))}${store.get("hanafi", false) ? ` · ${esc(t("Hanafi Asr (later)"))}` : ""}</div>
    </div>
    <div class="list times" data-times>${PRAYERS.map((p) => {
      const style = alertFor(p.key);
      return `<div class="item" data-row="${p.key}"><div class="pico">${icon(p.icon)}</div>
        <div><div class="t">${prayerName(p)}</div><div class="tag" data-tag></div></div>
        <div class="tm">${esc(fmtTime(today.times[p.key], today.zone))}</div>
        ${p.alert ? `<div class="alert-menu"><button class="iconbtn ${style !== "off" ? "on" : ""}" data-bell="${p.key}" aria-label="${esc(t("Adhan"))}" aria-haspopup="true">${icon(alertIcon(style))}</button></div>` : `<span style="width:38px"></span>`}
      </div>`;
    }).join("")}</div>
    ${notifyState === "default" ? `<div class="notice indigo" style="margin-top:12px">${icon("bell")}<div class="grow">${esc(t("Browsers can only call the Adhan while this page is open in a tab. For alarms when the phone is locked, use the MASEED app."))}</div><button class="btn sm" data-notify>${esc(t("Allow notifications"))}</button></div>`
      : `<p class="small muted" style="margin:10px 4px">${esc(t("Browsers can only call the Adhan while this page is open in a tab. For alarms when the phone is locked, use the MASEED app."))}</p>`}

    <h2 class="sec">${esc(t("Adhan voice"))} <span class="ar">صوت الأذان</span></h2>
    <div class="grid voices" style="--min:200px">${VOICES.map((v) => `
      <div class="voice ${v.id === voice.id ? "on" : ""}" data-voice="${v.id}" role="button" tabindex="0">
        <button class="iconbtn sm play" data-preview="${v.id}" aria-label="${esc(t("Play"))}">${icon("play")}</button>
        <div class="grow"><div class="t">${isAr() ? esc(v.ar) : esc(t(v.title))}</div><div class="small muted">${isAr() ? "" : `<span class="ar">${esc(v.ar)}</span> · `}${esc(v.credit)}</div></div>
        ${v.id === voice.id ? `<span style="color:var(--coral)">${icon("check")}</span>` : ""}
      </div>`).join("")}</div>

    <h2 class="sec">${esc(t("Calculation method"))}</h2>
    <div class="card"><div class="grid" style="--min:260px">
      <div class="field"><label for="method">${esc(t("Calculation method"))}</label>
        <select id="method" data-method><option value="auto">${esc(t("Automatic (by region)"))} — ${esc(methodName(recommendedMethod(loc.lat, loc.lng)))}</option>
        ${C.methods.filter((m) => m.id !== 0).map((m) => `<option value="${m.id}" ${String(store.get("method", "auto")) === String(m.id) ? "selected" : ""}>${esc(t(m.title))}</option>`).join("")}</select></div>
      <label class="row" style="justify-content:space-between;align-self:end;padding:10px 0"><span>${esc(t("Hanafi Asr (later)"))}</span><span class="switch"><input type="checkbox" data-hanafi ${store.get("hanafi", false) ? "checked" : ""}><span></span></span></label>
    </div></div>

    <h2 class="sec">${esc(t("Timetable"))} <span class="ar">جدول المواقيت</span></h2>
    <div class="card flat scroll-x"><table class="timetable"><thead><tr><th>${esc(t("Date"))}</th>${PRAYERS.map((p) => `<th>${isAr() ? p.ar : esc(t(p.key))}</th>`).join("")}</tr></thead>
      <tbody>${days.filter((d) => d.date.getMonth() === new Date().getMonth()).map((d) => `<tr class="${d.key === today.key ? "today" : ""}"><td>${esc(fmtDate(d.date, { day: "numeric", month: "short" }))}</td>${PRAYERS.map((p) => `<td>${esc(fmtTime(d.times[p.key], d.zone))}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
    <p class="small muted">${esc(isAr() ? "المواقيت من AlAdhan والبحث عن المدن من Open-Meteo." : "Times from AlAdhan; city search by Open-Meteo.")}</p>
    <div>${monthButton("times")}</div>`;

  return {
    title: "Prayer", html,
    mount(root) {
      const sky = $("[data-sky]", root);
      const tick = () => {
        const now = Date.now();
        const { next, current } = upcoming(days, now);
        sky.dataset.phase = phaseFor(now, today);
        if (next) {
          $("[data-next-name]", root).innerHTML = isAr() ? esc(next.ar) : `${esc(t(next.key))}<span class="ar">${esc(next.ar)}</span>`;
          $("[data-next-at]", root).textContent = fmtTime(next.at, next.zone);
          const s = Math.max(0, Math.round((next.at - now) / 1000));
          $("[data-count]", root).textContent = [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map((n) => String(n).padStart(2, "0")).join(":");
        }
        $$("[data-row]", root).forEach((row) => {
          const key = row.dataset.row;
          const isNext = next && next.key === key && next.dayKey === today.key;
          const isNow = current && current.key === key && current.dayKey === today.key && (!next || next.at - now > 0) && now - current.at < 3 * 3600e3;
          row.classList.toggle("next", !!isNext); row.classList.toggle("now", !!isNow && !isNext);
          row.querySelector("[data-tag]").textContent = isNext ? t("Next") : isNow ? t("Now") : "";
        });
      };
      tick();
      const timer = setInterval(tick, 1000);

      root.addEventListener("click", async (e) => {
        const bell = e.target.closest("[data-bell]");
        if (bell) {
          root.querySelector(".menu")?.remove();
          const key = bell.dataset.bell, style = alertFor(key);
          const menu = document.createElement("div");
          menu.className = "menu"; menu.setAttribute("role", "menu");
          menu.innerHTML = [["adhan", "Adhan", "Plays the Adhan while this site is open", "volume"], ["silent", "Silent banner", "A notification without sound", "bell"], ["off", "Off", "No alert", "bell-off"]]
            .map(([v, label, sub, ic]) => `<button role="menuitem" class="${v === style ? "on" : ""}" data-set="${v}">${icon(ic)}<span>${esc(t(label))}<small>${esc(t(sub))}</small></span></button>`).join("");
          bell.parentElement.append(menu);
          menu.addEventListener("click", (ev) => {
            const b = ev.target.closest("[data-set]"); if (!b) return;
            setAlert(key, b.dataset.set);
            bell.innerHTML = icon(alertIcon(b.dataset.set)); bell.classList.toggle("on", b.dataset.set !== "off");
            menu.remove(); ev.stopPropagation();
            if (b.dataset.set !== "off" && "Notification" in window && Notification.permission === "default") Notification.requestPermission();
          });
          e.stopPropagation(); return;
        }
        if (!e.target.closest(".menu")) root.querySelector(".menu")?.remove();
        if (e.target.closest("[data-change]")) {
          modal(`<h3>${esc(t("Change"))}</h3><p class="muted">${esc(loc.label)}</p>${locationForm()}`, { onMount: (m, close) => bindLocationForm(m, () => { close(); startAdhanWatcher(); location.reload(); }) });
        }
        if (e.target.closest("[data-notify]")) { await Notification.requestPermission(); if (Notification.permission === "granted") toast(t("Notifications are on.")); location.reload(); }
        const preview = e.target.closest("[data-preview]");
        if (preview) {
          e.stopPropagation();
          const playing = !adhanAudio.paused && adhanAudio.src.endsWith(`${preview.dataset.preview}.m4a`);
          stopAdhan(); $$("[data-preview]", root).forEach((b) => (b.innerHTML = icon("play")));
          if (!playing) { adhanAudio.src = voiceURL(preview.dataset.preview); adhanAudio.play(); preview.innerHTML = icon("stop"); adhanAudio.onended = () => (preview.innerHTML = icon("play")); }
          return;
        }
        const v = e.target.closest("[data-voice]");
        if (v) {
          store.set("voice", v.dataset.voice);
          $$("[data-voice]", root).forEach((el) => { el.classList.toggle("on", el === v); el.querySelector(":scope > span")?.remove(); });
          v.insertAdjacentHTML("beforeend", `<span style="color:var(--coral)">${icon("check")}</span>`);
          toast(t("Saved"));
        }
      });
      $("[data-method]", root).value = String(store.get("method", "auto"));
      $("[data-method]", root).addEventListener("change", (e) => { store.set("method", e.target.value); startAdhanWatcher(); location.reload(); });
      $("[data-hanafi]", root).addEventListener("change", (e) => { store.set("hanafi", e.target.checked); startAdhanWatcher(); location.reload(); });
      return () => { clearInterval(timer); };
    },
  };
}

export async function qiblaView() {
  const loc = location_();
  if (!loc) return { title: "Qibla", html: `${head("Qibla", "القبلة")}<div class="card">${esc(t("Set your location to see prayer times."))}<br><br>${locationForm()}</div>`, mount(root) { bindLocationForm(root, () => location.reload()); } };
  const bearing = qiblaBearing(loc.lat, loc.lng);
  const km = kaabaDistance(loc.lat, loc.lng);
  const ticks = Array.from({ length: 72 }, (_, i) => { const a = i * 5, long = a % 30 === 0; return `<line x1="150" y1="${long ? 18 : 22}" x2="150" y2="30" transform="rotate(${a} 150 150)" stroke="currentColor" stroke-opacity="${long ? .55 : .25}" stroke-width="${long ? 2 : 1}"/>`; }).join("");
  const html = `${head("Qibla", "القبلة")}
    <div class="card center">
      <div class="compass" data-compass>
        <svg viewBox="0 0 300 300" role="img" aria-label="${esc(`Qibla ${Math.round(bearing)}°`)}">
          <circle class="ring" cx="150" cy="150" r="140" fill="var(--surface-2)" stroke="var(--line)" stroke-width="3"/>
          <g class="dial" data-dial>
            ${ticks}
            ${["N", "E", "S", "W"].map((d, i) => `<text x="150" y="52" transform="rotate(${i * 90} 150 150)" text-anchor="middle" font-weight="800" font-size="18" fill="${d === "N" ? "var(--coral)" : "currentColor"}">${d}</text>`).join("")}
            <g transform="rotate(${bearing} 150 150)">
              <line x1="150" y1="150" x2="150" y2="62" stroke="var(--saffron)" stroke-width="6" stroke-linecap="round"/>
              <g transform="translate(150 50)"><rect x="-15" y="-15" width="30" height="30" rx="4" fill="#1d1a3c" stroke="var(--saffron)" stroke-width="2.5"/><rect x="-15" y="-7" width="30" height="5" fill="var(--saffron)"/></g>
            </g>
          </g>
          <circle cx="150" cy="150" r="9" fill="var(--primary)"/>
          <path d="M150 6 l-9 16 h18z" fill="var(--coral)"/>
        </svg>
      </div>
      <div class="qibla-deg">${nf(Math.round(bearing))}°</div>
      <div class="muted">${esc(t("from true north"))}</div>
      <p data-hint class="muted"></p>
      <button class="btn coral" data-start>${icon("compass")}${esc(t("Start compass"))}</button>
    </div>
    <div class="grid" style="margin-top:12px">
      <div class="stat"><b>${nf(Math.round(km))}</b><span>${esc(t("Distance to the Kaaba"))} (${esc(t("km"))})</span></div>
      <div class="stat"><b style="font-size:18px">${esc(loc.label)}</b><span>${nf(loc.lat, { maximumFractionDigits: 2 })}, ${nf(loc.lng, { maximumFractionDigits: 2 })}</span></div>
    </div>
    <p class="small muted">${esc(isAr() ? "على الحاسوب: اجعل الشمال أمامك ثم استدر بالدرجات المذكورة باتجاه عقارب الساعة. على الهاتف: شغّل البوصلة، ويهتز الهاتف حين تتجه إلى القبلة." : "On a computer: face north, then turn clockwise by the degrees shown. On a phone: start the compass and it vibrates when you face the Qibla.")}</p>`;
  return {
    title: "Qibla", html,
    mount(root) {
      const dial = $("[data-dial]", root), compass = $("[data-compass]", root), hint = $("[data-hint]", root);
      let aligned = false, smooth = null;
      const onOrient = (e) => {
        let heading = e.webkitCompassHeading;
        if (heading == null && e.absolute && e.alpha != null) heading = 360 - e.alpha;
        if (heading == null) return;
        if (smooth == null) smooth = heading;
        const diff = ((heading - smooth + 540) % 360) - 180; smooth = (smooth + diff * 0.25 + 360) % 360;
        dial.style.transform = `rotate(${-smooth}deg)`;
        const delta = Math.abs(((bearing - smooth + 540) % 360) - 180);
        const now = delta <= 3;
        compass.classList.toggle("aligned", now);
        hint.textContent = now ? t("You are facing the Qibla") : t("Turn until the arrow points up");
        if (now && !aligned) navigator.vibrate?.(60);
        aligned = now;
      };
      $("[data-start]", root).addEventListener("click", async (e) => {
        try { if (typeof DeviceOrientationEvent?.requestPermission === "function") await DeviceOrientationEvent.requestPermission(); } catch { /* denied */ }
        window.addEventListener("deviceorientationabsolute", onOrient); window.addEventListener("deviceorientation", onOrient);
        e.currentTarget.classList.add("hidden");
        hint.textContent = t("Turn until the arrow points up");
      });
      return () => { window.removeEventListener("deviceorientationabsolute", onOrient); window.removeEventListener("deviceorientation", onOrient); };
    },
  };
}
