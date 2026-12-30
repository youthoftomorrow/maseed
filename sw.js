// MASEED offline shell: the app's own files are cached on install; API answers are cached by the app (Cache API).
const SHELL = "maseed-shell-v19";
const FILES = ["app.html", "css/app.css", "js/app/main.js", "js/app/core.js", "js/app/prayer.js", "js/app/quran.js", "js/app/duas.js",
  "js/app/knowledge.js", "js/app/tools.js", "js/app/month.js", "js/app/parents.js", "data/knowledge_ar.json", "js/app/learn.js", "js/app/circles.js", "js/app/youth.js", "data/circles.json", "js/app/school.js", "js/app/script.js", "data/kids_curriculum.json", "data/teens_curriculum.json", "data/youth_curriculum.json", "data/school_1.json", "data/school_2.json", "data/school_3.json", "data/school_4.json", "data/school_5.json", "data/school_6.json", "data/school_7.json", "data/school_8.json", "data/school_9.json", "data/school_10.json", "data/school_11.json", "data/school_12.json", "data/classes_quran_1.json", "data/classes_arabic_1.json", "data/classes_quran_2.json", "data/classes_quran_3.json", "data/classes_quran_4.json", "data/classes_quran_5.json", "data/classes_quran_6.json", "data/classes_arabic_2.json", "data/classes_arabic_3.json", "data/classes_arabic_4.json", "data/classes_arabic_5.json", "data/classes_arabic_6.json", "data/classes_arabic_7.json", "data/classes_arabic_8.json", "data/classes_arabic_9.json", "data/classes_arabic_10.json", "data/classes_arabic_11.json", "data/classes_arabic_12.json", "data/classes_quran_7.json", "data/classes_quran_8.json", "data/classes_quran_9.json", "data/classes_quran_10.json", "data/classes_quran_11.json", "data/classes_quran_12.json", "data/content.json", "data/surahs.json", "data/ar.json", "assets/brand-mark.png",
  "assets/skyline.png", "assets/icon-512.png", "assets/favicon.png"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(SHELL).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith("maseed-shell-") && k !== SHELL).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  // Network first so updates show at once; the cached copy keeps the app working offline.
  e.respondWith(fetch(e.request).then((res) => { const copy = res.clone(); caches.open(SHELL).then((c) => c.put(e.request, copy)); return res; })
    .catch(() => caches.match(e.request, { ignoreSearch: true })));
});
