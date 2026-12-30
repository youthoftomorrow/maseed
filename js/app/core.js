// MASEED web app core: storage, language, content, network cache, audio player, router and small UI helpers.

// ---------- Storage ----------
const PREFIX = "maseed.";
export const store = {
  get(key, fallback) {
    try { const raw = localStorage.getItem(PREFIX + key); return raw == null ? fallback : JSON.parse(raw); } catch { return fallback; }
  },
  set(key, value) { try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); } catch { /* storage full or private mode */ } },
  remove(key) { localStorage.removeItem(PREFIX + key); },
  clearAll() { Object.keys(localStorage).filter((k) => k.startsWith(PREFIX)).forEach((k) => localStorage.removeItem(k)); },
};

// ---------- Language ----------
let arDict = {};
const webAr = {
  "Prayer": "الصلاة", "Quran": "القرآن", "Duas": "الأدعية", "Knowledge": "المعرفة", "More": "المزيد", "Qibla": "القبلة",
  "Worship": "العبادة", "Tools": "الأدوات", "Learn": "تعلّم", "Home": "الرئيسية",
  "Next prayer": "الصلاة القادمة", "Now": "الآن", "Next": "التالية", "Change": "تغيير", "Use my location": "استخدم موقعي",
  "Search a city": "ابحث عن مدينة", "City, e.g. Iowa City, IA": "المدينة، مثل: الرياض", "Show times": "اعرض المواقيت",
  "Set your location to see prayer times.": "حدّد موقعك لعرض مواقيت الصلاة.",
  "Calculation method": "طريقة الحساب", "Automatic (by region)": "تلقائي (حسب المنطقة)", "Hanafi Asr (later)": "العصر الحنفي (متأخر)",
  "This month": "هذا الشهر", "Timetable": "جدول المواقيت", "Date": "التاريخ",
  "Adhan voice": "صوت الأذان", "Adhan": "الأذان", "Silent banner": "إشعار صامت", "Off": "إيقاف",
  "Plays the Adhan while this site is open": "يرفع الأذان ما دام الموقع مفتوحًا", "A notification without sound": "إشعار دون صوت",
  "No alert": "بلا تنبيه", "Allow notifications": "اسمح بالإشعارات", "Stop": "إيقاف", "Play": "تشغيل", "Pause": "إيقاف مؤقت",
  "Notifications are on.": "الإشعارات مفعّلة.",
  "Browsers can only call the Adhan while this page is open in a tab. For alarms when the phone is locked, use the MASEED app.":
    "لا يستطيع المتصفح رفع الأذان إلا والصفحة مفتوحة. للتنبيه والهاتف مقفل استخدم تطبيق المسيد.",
  "Islamic New Year": "رأس السنة الهجرية", "Tasu'a": "تاسوعاء", "Ashura": "عاشوراء", "Ramadan Begins": "أول رمضان", "Last Ten Nights": "العشر الأواخر", "Eid al-Fitr": "عيد الفطر",
  "First Ten Days of Dhul-Hijjah": "عشر ذي الحجة", "Eid al-Adha": "عيد الأضحى", "Days of Tashreeq": "أيام التشريق", "White Days": "الأيام البيض",
  "1 Muharram — start of the Hijri year.": "1 محرم، بداية السنة الهجرية.", "Recommended fast alongside Ashura.": "يُستحب صيامه مع عاشوراء.",
  "Fasting expiates the sins of the previous year (Muslim 1162).": "صيامه يكفّر السنة التي قبله (مسلم 1162).", "The month of fasting and the Quran.": "شهر الصيام والقرآن.",
  "Seek Laylat al-Qadr in the odd nights.": "تُلتمس ليلة القدر في الليالي الوتر.", "Festival of breaking the fast. Fasting is not permitted.": "عيد الفطر من الصيام، ولا يجوز صيامه.",
  "The best days of the year for good deeds.": "أفضل أيام السنة للعمل الصالح.", "Fasting expiates two years of sins for non-pilgrims (Muslim 1162).": "صيامه لغير الحاج يكفّر سنتين (مسلم 1162).",
  "Festival of sacrifice. Fasting is not permitted.": "عيد الأضحية، ولا يجوز صيامه.", "11–13 Dhul-Hijjah: days of eating, drinking and remembrance.": "11–13 ذو الحجة: أيام أكل وشرب وذكر لله.",
  "Surahs": "السور", "Juz": "الأجزاء", "Bookmarks": "العلامات", "Search surahs": "ابحث في السور", "Reciter": "القارئ",
  "Continue from page": "تابع من الصفحة", "Open the Mushaf": "افتح المصحف", "Page": "صفحة", "Play surah": "تشغيل السورة",
  "Translation": "الترجمة", "Word by word": "كلمة بكلمة", "Tafsir": "التفسير", "Compare": "مقارنة الترجمات", "Copy": "نسخ", "Share": "مشاركة",
  "Bookmark": "علامة", "Memorise": "الحفظ", "Hide words": "إخفاء الكلمات", "Repeat each ayah": "كرر كل آية", "Play from here": "شغّل من هنا",
  "No bookmarks yet.": "لا توجد علامات بعد.", "Previous": "السابق", "Copied": "تم النسخ", "Saved": "تم الحفظ", "Removed": "أزيل",
  "Search duas": "ابحث في الأدعية", "How are you feeling?": "كيف حالك؟", "Categories": "التصنيفات", "Rabbana": "ربنا", "Ramadan": "رمضان",
  "Hisn al-Muslim": "حصن المسلم", "Ruqyah": "الرقية", "Tasbih": "التسبيح", "Favourites": "المفضلة", "Play all": "تشغيل الكل",
  "Repeat": "التكرار", "times": "مرات", "No recording is available for this dua yet.": "لا يوجد تسجيل لهذا الدعاء بعد.",
  "Dua of the day": "دعاء اليوم", "Hadith of the day": "حديث اليوم", "Read": "اقرأ", "Sources": "المصادر",
  "Prophets": "الأنبياء", "Family tree": "شجرة الأنبياء", "Companions": "الصحابة", "Guides": "الأدلة", "New to Islam": "مسلم جديد",
  "Hadith": "الحديث", "Names of Allah": "أسماء الله الحسنى", "Popular surahs": "سور مختارة", "Rightly guided caliphs": "الخلفاء الراشدون",
  "The ten promised Paradise": "العشرة المبشرون بالجنة", "Hadith Qudsi": "الأحاديث القدسية", "Collection": "المجموعة",
  "Tracker": "المتابعة", "Calendar": "التقويم", "Khatmah": "الختمة", "Zakat": "الزكاة", "Mosques": "المساجد", "Live radio": "البث المباشر",
  "Settings": "الإعدادات", "About": "عن التطبيق", "Language": "اللغة", "Theme": "المظهر", "Light": "فاتح", "Dark": "داكن", "Auto": "تلقائي",
  "Text size": "حجم الخط", "Hijri date adjustment": "تعديل التاريخ الهجري", "Clear saved data": "مسح البيانات المحفوظة",
  "Today": "اليوم", "Streak": "أيام متتالية", "Longest": "الأطول", "Last 7 days": "آخر ٧ أيام", "Missed prayers (qada)": "قضاء الصلوات",
  "Fasts": "الصيام", "Estimate": "تقدير", "Years": "سنوات", "Months": "أشهر", "Add": "إضافة",
  "Upcoming": "القادم", "Recommended fasts": "الصيام المستحب", "Suhoor ends": "ينتهي السحور", "Iftar": "الإفطار",
  "Start a plan": "ابدأ خطة", "Finish by": "أنهِ بحلول", "Pages read": "الصفحات المقروءة", "Today's reading": "ورد اليوم",
  "Mark today done": "أنهيت ورد اليوم", "Nearby mosques": "مساجد قريبة", "Find mosques near me": "ابحث عن مساجد قريبة",
  "Directions": "الاتجاهات", "Stations": "المحطات", "Search stations": "ابحث في المحطات", "Loading…": "جارٍ التحميل…",
  "Couldn't load. Check your connection.": "تعذّر التحميل. تحقق من الاتصال.", "Try again": "حاول مجددًا",
  "Open in the app": "افتح في التطبيق", "Get the app": "حمّل التطبيق", "Start compass": "شغّل البوصلة",
  "Turn until the arrow points up": "استدر حتى يشير السهم إلى الأعلى", "You are facing the Qibla": "أنت متجه إلى القبلة",
  "from true north": "من الشمال الحقيقي", "Distance to the Kaaba": "المسافة إلى الكعبة", "km": "كم",
  "Reset": "تصفير", "Youth Circles": "حلقات الشباب", "Islam for Youth": "الإسلام للشباب", "Back": "رجوع", "Islamic Knowledge": "المعرفة الإسلامية", "Prayer times": "مواقيت الصلاة", "Morning & Evening": "أذكار الصباح والمساء", "Anxious": "قلق", "Sad": "حزين", "Afraid": "خائف", "Sick": "مريض", "Guilty": "مذنب", "Grateful": "شاكر", "Travelling": "مسافر", "Tired": "متعب", "Hungry": "جائع", "In debt": "مدين", "Live Quran radio": "إذاعات القرآن", "Nearby mosques": "المساجد القريبة", "99 Names": "الأسماء الحسنى", "99 Names of Allah": "أسماء الله الحسنى", "Hajj & Umrah": "الحج والعمرة", "Target": "الهدف", "Lifetime": "المجموع", "Share image": "صورة للمشاركة", "Kids": "الأطفال", "Parents": "للوالدين", "Classes": "الدروس", "Muslim Teens": "الشباب المسلم", "Mushaf style": "شكل المصحف", "Kids & teens": "الأطفال والشباب",
};
export const lang = () => document.documentElement.lang === "ar" ? "ar" : "en";
export const isAr = () => lang() === "ar";
export function t(text) { return isAr() ? (webAr[text] || arDict[text] || text) : text; }
export function setLang(code) {
  store.set("lang", code);
  document.documentElement.lang = code;
  document.documentElement.dir = code === "ar" ? "rtl" : "ltr";
}
export const nf = (n, opts) => new Intl.NumberFormat(isAr() ? "ar-EG" : "en-US", opts).format(n);

// ---------- Theme ----------
export function applyTheme() {
  const pref = store.get("theme", "auto");
  const dark = pref === "dark" || (pref === "auto" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  document.documentElement.style.setProperty("--quran-size", `${store.get("quranSize", 30)}px`);
}

// ---------- Content ----------
export let C = null;
export let SURAHS = [];
/** Arabic of the Knowledge sections (exact English → Arabic), Hafs forms of quoted verses, and the parents' guide. */
export let KA = { text: {}, hafs: {}, parents: null };
export const kn = (text) => isAr() ? KA.text[text] ?? text : text;
export async function loadContent() {
  const [content, surahs, ar, knowledge] = await Promise.all([
    fetch("data/content.json").then((r) => r.json()),
    fetch("data/surahs.json").then((r) => r.json()),
    fetch("data/ar.json").then((r) => r.json()).catch(() => ({})),
    fetch("data/knowledge_ar.json").then((r) => r.json()),
  ]);
  C = content; SURAHS = surahs; arDict = ar; KA = knowledge;
}

// ---------- HTML helpers ----------
const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ESC[c]);
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export function bi(en, ar, cls = "") {
  return isAr() && ar ? `<span class="${cls}">${esc(ar)}</span>` : `${esc(t(en))}${ar ? ` <span class="ar ${cls}">${esc(ar)}</span>` : ""}`;
}
export function head(title, ar, { back, extra = "" } = {}) {
  return `${back ? `<a class="back" href="${back}">${icon("chevron-left", "flip")}${esc(t("Back"))}</a>` : ""}
    <div class="page-head"><div class="grow"><h1>${isAr() && ar ? esc(ar) : esc(t(title))}${!isAr() && ar ? ` <span class="ar">${esc(ar)}</span>` : ""}</h1></div>${extra}</div>`;
}
export const loading = () => `<div class="spinner" role="status" aria-label="${esc(t("Loading…"))}"></div>`;
export const failed = (retry = "location.reload()") =>
  `<div class="empty">${esc(t("Couldn't load. Check your connection."))}<br><br><button class="btn soft" onclick="${retry}">${esc(t("Try again"))}</button></div>`;

// ---------- Icons (stroke, 24 grid) ----------
const P = {
  mosque: '<path d="M3 21h18M5 21v-7a7 7 0 0 1 14 0v7M12 3v4M9 21v-4a3 3 0 0 1 6 0v4M12 5.5c1 0 1.6-.7 1.6-1.4"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5z"/><path d="M4 21a2 2 0 0 1 2-2h13v2H6"/><path d="M9 7h6M9 10.5h4"/>',
  hands: '<path d="M7 11V5.5a1.5 1.5 0 0 1 3 0V11M10 9V4.5a1.5 1.5 0 0 1 3 0V9M14 9.5V6a1.5 1.5 0 0 1 3 0v7a8 8 0 0 1-8 8h-.5A6.5 6.5 0 0 1 3 14.5V12a1.5 1.5 0 0 1 3 0"/>',
  star: '<path d="M12 2.5l2.2 4.6 4.8.4-3.6 3.3 1 4.9L12 13.4l-4.4 2.3 1-4.9L5 7.5l4.8-.4z"/><path d="M12 17v4.5"/>',
  grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  play: '<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>',
  pause: '<path d="M8 5v14M16 5v14" stroke-width="3"/>',
  stop: '<rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="currentColor"/>',
  next: '<path d="M6 5.5v13l9-6.5zM18 5v14"/>', prev: '<path d="M18 5.5v13l-9-6.5zM6 5v14"/>',
  bookmark: '<path d="M6 3.5h12v17l-6-4-6 4z"/>', share: '<path d="M12 3v12M7.5 7.5L12 3l4.5 4.5M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>',
  copy: '<rect x="8.5" y="8.5" width="12" height="12" rx="2.5"/><path d="M15.5 8.5V6a2.5 2.5 0 0 0-2.5-2.5H6A2.5 2.5 0 0 0 3.5 6v7A2.5 2.5 0 0 0 6 15.5h2.5"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>', "chevron-left": '<path d="M15 5l-7 7 7 7"/>', "chevron-right": '<path d="M9 5l7 7-7 7"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0"/>', "bell-off": '<path d="M8.5 5.3A6 6 0 0 1 18 11v4M6 9.5V16l-1.5 2H16M10 20.5a2 2 0 0 0 4 0M3 3l18 18"/>',
  volume: '<path d="M4 9.5h3.5L12 5v14l-4.5-4.5H4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  sunrise: '<path d="M3 18h18M6.5 18a5.5 5.5 0 0 1 11 0M12 3v5M9 6l3-3 3 3M4.2 12.2l1.4 1M19.8 12.2l-1.4 1"/>', sunset: '<path d="M3 18h18M6.5 18a5.5 5.5 0 0 1 11 0M12 3v5M9 5l3 3 3-3M4.2 12.2l1.4 1M19.8 12.2l-1.4 1"/>',
  check: '<path d="M4.5 12.5l5 5 10-11"/>', heart: '<path d="M12 20s-7.5-4.6-7.5-10A4.5 4.5 0 0 1 12 7.3 4.5 4.5 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>',
  map: '<path d="M12 21s-6.5-5.5-6.5-11a6.5 6.5 0 0 1 13 0c0 5.5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
  radio: '<rect x="3" y="8" width="18" height="12.5" rx="2.5"/><circle cx="15.5" cy="14.3" r="3"/><path d="M7 12h3M7 15.5h3M7 4l10 4"/>',
  calc: '<rect x="5" y="2.5" width="14" height="19" rx="2.5"/><path d="M8.5 6.5h7M8.5 11h.01M12 11h.01M15.5 11h.01M8.5 14.5h.01M12 14.5h.01M15.5 14.5v3.5M8.5 18h.01M12 18h.01"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', refresh: '<path d="M20 11a8 8 0 0 0-14.8-3.8M4 4v4h4M4 13a8 8 0 0 0 14.8 3.8M20 20v-4h-4"/>',
  location: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/><circle cx="12" cy="12" r="7.5"/>',
  tree: '<circle cx="12" cy="4.5" r="2"/><circle cx="5" cy="19.5" r="2"/><circle cx="12" cy="19.5" r="2"/><circle cx="19" cy="19.5" r="2"/><path d="M12 6.5v11M12 11H5v6.5M12 11h7v6.5"/>',
  people: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14a6.5 6.5 0 0 1 3.5 6"/>',
  kaaba: '<path d="M4 8l8-4 8 4v10l-8 3.5L4 18z"/><path d="M4 8l8 3.5L20 8M12 11.5V21M4 11.5l8 3.5 8-3.5"/>',
  shield: '<path d="M12 3l7.5 3v6c0 4.5-3.3 7.9-7.5 9-4.2-1.1-7.5-4.5-7.5-9V6z"/><path d="M9 12l2 2 4-4"/>',
  beads: '<circle cx="12" cy="4.5" r="2"/><circle cx="6.5" cy="7.5" r="2"/><circle cx="17.5" cy="7.5" r="2"/><circle cx="5" cy="13.5" r="2"/><circle cx="19" cy="13.5" r="2"/><path d="M12 17v4.5M10 21.5h4"/><circle cx="12" cy="15" r="2"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>', tracker: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  scroll: '<path d="M7 3.5h11a2.5 2.5 0 0 1 0 5H17v10a2.5 2.5 0 0 1-2.5 2.5H6A2.5 2.5 0 0 1 3.5 18.5V17h10"/><path d="M7 3.5A2.5 2.5 0 0 0 4.5 6v11M17 8.5H7"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>', download: '<path d="M12 3v12M7.5 10.5L12 15l4.5-4.5M5 20h14"/>',
  fav: '<path d="M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.2 6.1L12 16.9l-5.5 3 1.2-6.1-4.5-4.2 6.1-.8z" fill="currentColor"/>',
  trophy: '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 5.5H3.5V7A3.5 3.5 0 0 0 7 10.5M17 5.5h3.5V7a3.5 3.5 0 0 1-3.5 3.5M12 14v3.5M8 20.5h8M9.5 17.5h5v3h-5z"/>',
  medal: '<circle cx="12" cy="9" r="5.5"/><path d="M8.5 13.5L7 21.5l5-2.5 5 2.5-1.5-8M10 9l1.5 1.5L14.5 7.5"/>',
  image: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="M4 17l5-4 3 2.5 3.5-4 5 5"/>',
  question: '<circle cx="12" cy="12" r="9"/><path d="M9.3 9.5a2.8 2.8 0 1 1 4 2.6c-.9.5-1.3 1-1.3 2M12 17.2h.01"/>',
  chat: '<path d="M4 5.5h16v10.5H11l-4.5 4v-4H4zM8 9.5h8M8 12.5h5"/>', sparkle: '<path d="M11 4l1.8 5.2L18 11l-5.2 1.8L11 18l-1.8-5.2L4 11l5.2-1.8zM18.5 3.5v4M16.5 5.5h4M19 17v3.5M17.2 18.8h3.6"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><path d="M12 12h.01"/>', person: '<circle cx="12" cy="7" r="3.5"/><path d="M5 20.5a7 7 0 0 1 14 0"/>',
  home: '<path d="M4 11l8-7 8 7v9.5h-5.5V15h-5v5.5H4z"/>', phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>', clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>',
  headphones: '<path d="M4.5 15v-3a7.5 7.5 0 0 1 15 0v3M4.5 14H8v6H4.5zM16 14h3.5v6H16z"/>', drop: '<path d="M12 3s-6.5 7-6.5 11.5a6.5 6.5 0 0 0 13 0C18.5 10 12 3 12 3z"/>',
  flame: '<path d="M12 21a6.5 6.5 0 0 1-6.5-6.5c0-4 3.5-5 4.5-11 3.5 2 4 5 4 7 1-.4 1.6-1.4 1.7-2.5 1.8 1.7 2.8 4 2.8 6.5A6.5 6.5 0 0 1 12 21z"/>', leaf: '<path d="M5 19C4 10 9 4.5 20 4.5 20 14.5 14.5 20 7 18M5 21c1-5 4-8.500 8-10.500"/>',
  paw: '<circle cx="6" cy="11" r="1.800"/><circle cx="10" cy="7" r="1.800"/><circle cx="14.500" cy="7" r="1.800"/><circle cx="18.300" cy="11" r="1.800"/><path d="M12.200 12c-2.500 0-4.700 3-4.700 5.200 0 3 3 1.800 4.700 1.800s4.700 1.200 4.700-1.800c0-2.200-2.200-5.200-4.700-5.200z"/>',
  bird: '<path d="M3 13c4 0 5-6 10-6 1-2.500 5-2.500 5.500.5L21 9l-2.500 1c0 5-3.500 8-8 8-3.500 0-6-1.500-7.500-5zM11 18v3M14 17.500V21M16 7.500h.01"/>', mountain: '<path d="M2.500 19.500L9 7l4 7 2.500-4 6 9.500z"/>',
  fork: '<path d="M7 3v18M4.500 3v5a2.500 2.500 0 0 0 5 0V3M17 21V3c-2.500 1.500-3.500 4.500-3.500 8.500H17"/>', gift: '<path d="M4 9h16v4H4zM5.500 13v7.500h13V13M12 9v11.500M12 9C9 9 7 7.500 7.500 5.500S11 4 12 9c1-5 4-5.500 4.500-3.500S15 9 12 9z"/>',
  cap: '<path d="M2.500 9.500L12 5l9.500 4.500L12 14zM6.500 11.500V16c3 2.500 8 2.500 11 0v-4.500M21.500 9.500V15"/>', scales: '<path d="M12 3.500v17M7.500 20.500h9M4 7h16M6 7l-3 7h6zM18 7l-3 7h6z"/>',
  door: '<path d="M5 21V3.500h10V21M15 5.500h4V21M3 21h18M12 12.500h.01"/>', bed: '<path d="M3 19V6M3 16h18v3M21 16v-3a3 3 0 0 0-3-3h-7v6"/><circle cx="7" cy="12" r="1.800"/>', bag: '<path d="M5 8h14l1 12.500H4zM8.500 8V7a3.500 3.500 0 0 1 7 0v1"/>',
  dice: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8.500 8.500h.01M15.500 8.500h.01M12 12h.01M8.500 15.500h.01M15.500 15.500h.01"/>', columns: '<path d="M3 9l9-5.500L21 9zM5.500 9v9M10 9v9M14 9v9M18.500 9v9M3 20.500h18"/>',
  layers: '<path d="M12 3.500l9 4.500-9 4.500L3 8zM3 12l9 4.500 9-4.500M3 16l9 4.500 9-4.500"/>', ban: '<circle cx="12" cy="12" r="8.500"/><path d="M6 6l12 12"/>', one: '<circle cx="12" cy="12" r="8.500"/><path d="M10.500 9.500L12.500 8v8"/>',
};
export function icon(name, cls = "") { return `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[name] || ""}</svg>`; }

// ---------- Network (cached) ----------
const memory = new Map();
const CACHE = "maseed-data-v1";
/** JSON with a persistent copy in the Cache API, so pages work offline once seen. */
export async function getJSON(url, { fresh = false } = {}) {
  if (!fresh && memory.has(url)) return memory.get(url);
  const cache = "caches" in window ? await caches.open(CACHE).catch(() => null) : null;
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const text = (await response.text()).replace(/^﻿/, "");
    if (cache) cache.put(url, new Response(text, { headers: { "Content-Type": "application/json" } })).catch(() => {});
    const value = parseLoose(text);
    memory.set(url, value);
    return value;
  } catch (error) {
    const hit = cache && (await cache.match(url));
    if (hit) { const value = parseLoose((await hit.text()).replace(/^﻿/, "")); memory.set(url, value); return value; }
    throw error;
  }
}
function parseLoose(text) {
  try { return JSON.parse(text); } catch (error) {
    // Hisn al-Muslim chapter 126 misses the closing quote on its one key ("Title: [ instead of "Title": [).
    const open = text.indexOf('"'), bracket = text.indexOf("[");
    if (open >= 0 && bracket > open && !text.slice(open + 1, bracket).includes('"')) {
      const key = text.slice(open + 1, bracket).trim().replace(/:$/, "");
      return JSON.parse(`${text.slice(0, open)}"${key}": ${text.slice(bracket)}`);
    }
    throw error;
  }
}

// ---------- Toast, modal, share ----------
export function toast(message) {
  document.querySelector(".toast")?.remove();
  const el = document.createElement("div");
  el.className = "toast"; el.textContent = message; el.setAttribute("role", "status");
  document.body.append(el);
  setTimeout(() => el.remove(), 2200);
}
export function modal(html, { onMount } = {}) {
  const back = document.createElement("div");
  back.className = "modal-back";
  back.innerHTML = `<div class="modal" role="dialog" aria-modal="true"><button class="iconbtn sm x" data-close aria-label="Close">${icon("x")}</button>${html}</div>`;
  const close = () => { back.remove(); document.removeEventListener("keydown", onKey); };
  const onKey = (e) => { if (e.key === "Escape") close(); };
  back.addEventListener("click", (e) => { if (e.target === back || e.target.closest("[data-close]")) close(); });
  document.addEventListener("keydown", onKey);
  document.body.append(back);
  onMount?.(back.querySelector(".modal"), close);
  return close;
}
export async function copyText(text) {
  try { await navigator.clipboard.writeText(text); toast(t("Copied")); } catch { toast(text.slice(0, 40)); }
}
export async function shareText(title, text) {
  const full = `${text}\n\n— MASEED · المسيد`;
  if (navigator.share) { try { await navigator.share({ title, text: full }); return; } catch { return; } }
  copyText(full);
}

/** Share card with the MASEED mark: Arabic, meaning and source on a dusk gradient. */
export async function shareImage({ arabic, english, source, arabicFont }) {
  if (arabic && !arabicFont) {
    const script = await import("./script.js"), verse = script.hafsQuote(arabic);
    if (verse && await script.loadHafs()) { arabic = verse; arabicFont = script.canvasQuranFont(52, true); }
  }
  const W = 1080, H = 1350, c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d");
  const sky = g.createLinearGradient(0, 0, W, H);
  sky.addColorStop(0, "#1f1a55"); sky.addColorStop(.55, "#4b3f9e"); sky.addColorStop(1, "#d46a62");
  g.fillStyle = sky; g.fillRect(0, 0, W, H);
  g.strokeStyle = "rgba(242,192,102,.6)"; g.lineWidth = 3; g.strokeRect(40, 40, W - 80, H - 80);
  g.fillStyle = "#fff"; g.textAlign = "center"; g.direction = "rtl";
  const wrap = (text, font, maxW, lineH, y, color, rtl) => {
    g.font = font; g.fillStyle = color; g.direction = rtl ? "rtl" : "ltr";
    const words = text.split(/\s+/); let line = ""; const lines = [];
    for (const w of words) { const test = line ? `${line} ${w}` : w; if (g.measureText(test).width > maxW && line) { lines.push(line); line = w; } else line = test; }
    if (line) lines.push(line);
    lines.slice(0, 12).forEach((l, i) => g.fillText(l, W / 2, y + i * lineH));
    return y + Math.min(lines.length, 12) * lineH;
  };
  let y = 220;
  if (arabic) y = wrap(arabic, arabicFont || '52px "Amiri", "Geeza Pro", "Noto Naskh Arabic", serif', W - 200, 92, y, "#fff", true) + 40;
  if (english) y = wrap(english, '34px -apple-system, "Segoe UI", Roboto, sans-serif', W - 220, 50, y, "rgba(255,255,255,.9)", false) + 20;
  if (source) wrap(source, '28px -apple-system, "Segoe UI", Roboto, sans-serif', W - 240, 40, y + 10, "#f2c066", false);
  const mark = new Image(); mark.src = "assets/brand-mark.png";
  await mark.decode().catch(() => {});
  if (mark.width) g.drawImage(mark, W / 2 - 50, H - 250, 100, 100);
  g.direction = "rtl"; g.font = '44px "Amiri", "Geeza Pro", serif'; g.fillStyle = "#f2c066"; g.fillText("المسيد", W / 2, H - 110);
  g.direction = "ltr"; g.font = '700 24px Georgia, serif'; g.fillStyle = "#fff"; g.fillText("M A S E E D", W / 2, H - 72);
  return shareCanvas(c, "maseed.png");
}
/** Opens the share sheet with the picture where the browser can, otherwise downloads it. */
export async function shareCanvas(c, name) {
  const blob = await new Promise((resolve) => c.toBlob(resolve, "image/png"));
  const file = new File([blob], name, { type: "image/png" });
  if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], title: "MASEED" }); return; } catch { return; } }
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click(); toast(t("Saved"));
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

// ---------- Audio player (one queue for recitation, duas, radio) ----------
export const player = (() => {
  const audio = new Audio();
  audio.preload = "auto";
  let queue = [], index = -1, onChange = new Set(), repeatEach = 1, repeatLeft = 0, loopAll = 1, loopLeft = 0, seekTo = null;
  const emit = () => onChange.forEach((fn) => fn(state()));
  const state = () => ({ item: queue[index], index, playing: !audio.paused && !audio.ended, time: audio.currentTime, duration: audio.duration || 0, rate: audio.playbackRate, queue });
  function load(i) {
    index = i; const item = queue[i]; if (!item) { stop(); return; }
    audio.src = item.url; repeatLeft = repeatEach - 1;
    if (item.start != null) seekTo = item.start;
    audio.play().catch(() => {});
    if ("mediaSession" in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({ title: item.title || "MASEED", artist: item.sub || "", artwork: [{ src: "assets/icon-512.png", sizes: "512x512", type: "image/png" }] });
    }
    emit();
  }
  audio.addEventListener("loadedmetadata", () => { if (seekTo != null) { audio.currentTime = seekTo; seekTo = null; } });
  audio.addEventListener("ended", () => {
    if (repeatLeft > 0) { repeatLeft--; audio.currentTime = queue[index]?.start || 0; audio.play(); return; }
    if (index + 1 < queue.length) load(index + 1);
    else if (loopLeft > 0) { loopLeft--; load(0); }
    else { emit(); }
  });
  ["play", "pause", "timeupdate", "ratechange"].forEach((ev) => audio.addEventListener(ev, emit));
  audio.addEventListener("error", () => { if (queue[index]?.stopOnError) { toast(isAr() ? "تعذّر تشغيل التلاوة. تحقق من اتصالك." : "Couldn't play the recitation. Check your connection."); emit(); return; } if (index + 1 < queue.length) load(index + 1); else emit(); });
  if ("mediaSession" in navigator) {
    navigator.mediaSession.setActionHandler("play", () => audio.play());
    navigator.mediaSession.setActionHandler("pause", () => audio.pause());
    navigator.mediaSession.setActionHandler("nexttrack", () => next());
    navigator.mediaSession.setActionHandler("previoustrack", () => prev());
  }
  function play(items, { start = 0, eachRepeat = 1, rangeRepeat = 1 } = {}) {
    queue = items.filter((i) => i && i.url); repeatEach = Math.max(1, eachRepeat); loopAll = Math.max(1, rangeRepeat); loopLeft = loopAll - 1;
    if (!queue.length) { toast(t("No recording is available for this dua yet.")); return; }
    load(Math.min(start, queue.length - 1));
  }
  function toggle() { if (!queue[index]) return; audio.paused ? audio.play() : audio.pause(); }
  function stop() { audio.pause(); audio.removeAttribute("src"); audio.load(); queue = []; index = -1; emit(); }
  function next() { if (index + 1 < queue.length) load(index + 1); }
  function prev() { if (audio.currentTime > 3 || index === 0) audio.currentTime = queue[index]?.start || 0; else load(index - 1); }
  function seek(fraction) { if (audio.duration) audio.currentTime = fraction * audio.duration; }
  function setTime(seconds) { audio.currentTime = seconds; }
  function cycleRate() { const rates = [1, 1.25, 1.5, 0.75]; audio.playbackRate = rates[(rates.indexOf(audio.playbackRate) + 1) % rates.length]; }
  return { play, toggle, stop, next, prev, seek, setTime, cycleRate, state, audio, subscribe(fn) { onChange.add(fn); return () => onChange.delete(fn); }, isActive: (group) => queue[index]?.group === group };
})();

// ---------- Router ----------
const routes = [];
export function route(pattern, handler) {
  const keys = [];
  const re = new RegExp(`^${pattern.replace(/:(\w+)/g, (_, k) => { keys.push(k); return "([^/]+)"; })}$`);
  routes.push({ re, keys, handler });
}
let cleanup = null;
export async function render() {
  const hash = location.hash.replace(/^#/, "") || "/prayer";
  const [path, query = ""] = hash.split("?");
  const params = Object.fromEntries(new URLSearchParams(query));
  const main = document.getElementById("view");
  for (const r of routes) {
    const m = path.match(r.re);
    if (!m) continue;
    r.keys.forEach((k, i) => (params[k] = decodeURIComponent(m[i + 1])));
    if (typeof cleanup === "function") { try { cleanup(); } catch { /* view already gone */ } }
    cleanup = null;
    main.innerHTML = `<div class="view">${loading()}</div>`;
    try {
      const view = await r.handler(params);
      if (location.hash.replace(/^#/, "").split("?")[0] !== path && location.hash) return;
      main.innerHTML = `<div class="view">${view.html}</div>`;
      document.title = `${view.title ? `${t(view.title)} · ` : ""}MASEED · المسيد`;
      cleanup = view.mount?.(main.firstElementChild) || null;
    } catch (error) {
      console.error(error);
      main.innerHTML = `<div class="view">${failed()}</div>`;
    }
    markNav(path);
    if (!params.keep) window.scrollTo({ top: 0 });
    return;
  }
  location.hash = "#/prayer";
}
function markNav(path) {
  const section = "/" + (path.split("/")[1] || "prayer");
  const map = { "/surah": "/quran", "/mushaf": "/quran", "/dua": "/duas", "/hisn": "/duas", "/month": "/prayer", "/ruqyah": "/duas", "/tasbih": "/duas",
    "/article": "/knowledge", "/prophets": "/knowledge", "/tree": "/knowledge", "/companions": "/knowledge", "/guide": "/knowledge",
    "/new-muslim": "/knowledge", "/kids": "/knowledge", "/teens": "/knowledge", "/youth": "/knowledge", "/circles": "/knowledge", "/school": "/knowledge", "/quran-classes": "/knowledge", "/arabic-classes": "/knowledge", "/hadith": "/knowledge", "/names": "/knowledge" };
  const tab = map[section] || section;
  $$("[data-nav]").forEach((a) => a.toggleAttribute("aria-current", a.getAttribute("href") === `#${tab}` || a.getAttribute("href") === `#${section}`));
  $$("[data-nav][aria-current]").forEach((a) => a.setAttribute("aria-current", "page"));
}

// ---------- Dates ----------
/** Umm al-Qura Hijri date with the user's offset (local moon sighting), like the app. */
export function hijri(date = new Date()) {
  const offset = Number(store.get("hijriOffset", 0));
  const shifted = new Date(date.getTime() + offset * 86400000);
  const parts = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", { day: "numeric", month: "numeric", year: "numeric" }).formatToParts(shifted);
  const get = (type) => Number(parts.find((p) => p.type === type)?.value);
  const day = get("day"), month = get("month"), year = get("year");
  return { day, month, year, en: `${day} ${C.hijriMonths[month - 1]} ${year} AH`, ar: `${nf(day)} ${C.hijriMonthsAr[month - 1]} ${nf(year, { useGrouping: false })} هـ` };
}
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export function fmtTime(ms, zone) {
  return new Intl.DateTimeFormat(isAr() ? "ar-EG" : "en-US", { hour: "numeric", minute: "2-digit", timeZone: zone }).format(new Date(ms));
}
export function fmtDate(d, opts = { weekday: "long", month: "long", day: "numeric", year: "numeric" }) {
  return new Intl.DateTimeFormat(isAr() ? "ar-EG" : "en-US", opts).format(d);
}
export function dayOfYearSeed(date = new Date()) { return Math.floor(date.getTime() / 86400000); }
