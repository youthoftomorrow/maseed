// English / Arabic for the MASEED site. Elements with data-i18n get their text swapped; long pages carry
// both languages in [data-lang-block] and CSS shows one. The choice is kept in this browser only.
(function () {
  "use strict";
  const ar = {
    skip: "انتقل إلى المحتوى",
    nav_features: "المزايا", nav_times: "التطبيق على الويب", store_web_small: "استخدمه الآن في", store_web: "المتصفح", nav_support: "الدعم", nav_privacy: "الخصوصية",
    hero_lead: "المسجد في جيبك: مواقيت صلاة دقيقة مع أذان حقيقي، والمصحف كاملاً بأصوات كبار القرّاء، وأدعية مسموعة، والقبلة، ومعارف إسلامية — بالعربية والإنجليزية.",
    store_ios_small: "حمّله من", store_android_small: "قريباً على",
    alt_prayer: "شاشة مواقيت الصلاة في المسيد مع العدّ التنازلي",
    features_title: "كل ما تحتاجه في يومك، في تطبيق هادئ واحد",
    f1_t: "مواقيت توافق مسجدك", f1_d: "تُحسب لموقعك بالطريقة التي تعتمدها المساجد المحلية — ISNA في أمريكا الشمالية وأم القرى في السعودية — مع عدّ تنازلي للصلاة القادمة.",
    f2_t: "أذان حقيقي كما تحب", f2_d: "خمسة أصوات أذان مسجّلة منها أذان المسجد النبوي. اختر لكل صلاة: أذان، أو إشعار، أو اهتزاز، أو إيقاف.",
    f3_t: "المصحف كاملاً", f3_d: "604 صفحات تتصفحها كالمصحف المطبوع، أو اقرأ سورة سورة مع الترجمة ومعاني الكلمات والتفسير.",
    f4_t: "كبار القرّاء", f4_d: "العفاسي والسديس والمعيقلي والغامدي والحذيفي وعبد الرشيد صوفي وغيرهم — بدّل القارئ وتابع من حيث توقفت.",
    f5_t: "أدعية بأصوات حقيقية", f5_d: "أبواب حصن المسلم الـ132 وأدعية ربّنا والرقية، لكل دعاء مصدره وتسجيله.",
    f6_t: "بوصلة القبلة", f6_d: "تُحسب على هاتفك وتُصحَّح إلى الشمال الحقيقي، ويهتز الهاتف حين تتجه إلى القبلة.",
    f7_t: "التسبيح والمتابعة", f7_d: "مسبحة رقمية بعدّاد دائم، ومتابعة الصلوات، وعدّاد القضاء، وخطة الختمة، وحاسبة الزكاة.",
    f8_t: "معارف إسلامية", f8_d: "قصص 25 نبياً، والخلفاء الراشدون، والأربعون النووية، والحج والعمرة خطوة بخطوة، ودليل للمسلم الجديد.",
    f9_t: "الإسلام للأطفال", f9_d: "11 وحدة فيها دروس قصيرة وأنشطة واختبارات ونجوم وشهادة، بالعربية والإنجليزية.",
    f11_t: "دروس الشجرة الطيبة", f11_d: "تربية إسلامية وقرآن ولغة عربية من الابتدائية إلى الثانوية: اثنا عشر مستوى لكل مادة فيها ألعاب واختبارات واختبارات نهائية وخطط دروس كاملة للمعلمين.",
    f12_t: "الإسلام للشباب", f12_d: "24 درساً تفاعلياً لمن هم بين 13 و18 سنة: أسئلة كبيرة، وحقيقة أم خطأ شائع، ومواقف واختيارات، وألعاب ترتيب، ومهمات أسبوعية.",
    f10_t: "الشباب المسلم", f10_d: "25 درساً عن تحديات حقيقية يواجهها الشباب المسلم في الغرب، مع آيات بنصها العربي واختبار لكل وحدة.",
    screens_title: "جولة في التطبيق",
    cta_title: "المسيد في متصفحك", cta_text: "المواقيت مع الأذان، والقبلة، والقرآن والمصحف، والأدعية، وكل أدوات التطبيق — هنا في متصفحك.", cta_button: "افتح التطبيق على الويب",
    dl_title: "حمّل المسيد", dl_text: "المسيد مجاني، بلا إعلانات ولا حسابات ولا تتبّع. نسخة الآيفون متوفرة على App Store، ونسخة أندرويد قادمة إلى Google Play.",
    times_title: "مواقيت الصلاة والقبلة", city_placeholder: "المدينة، مثل: القاهرة، مصر", method_auto: "تلقائي (حسب المنطقة)",
    show_times: "اعرض المواقيت", use_location: "استخدم موقعي", next_prayer: "الصلاة القادمة",
    qibla_title: "اتجاه القبلة", qibla_note: "بالدرجات مع عقارب الساعة من الشمال الحقيقي. وفي هاتفك تدور بوصلة المسيد معك وتهتز حين تتجه إلى القبلة.",
    qibla_degrees: "القبلة: {deg}° من الشمال الحقيقي", method_used: "طريقة الحساب",
    times_source: "المواقيت من AlAdhan والبحث عن المدن من Open-Meteo. لا يُرسل إلينا شيء.",
    loading: "جارٍ التحميل…", load_error: "تعذّر جلب المواقيت. تحقق من اسم المدينة أو اتصالك وحاول مرة أخرى.",
    locating: "جارٍ تحديد موقعك…", location_denied: "لم يُسمح بالوصول إلى الموقع. اكتب اسم مدينتك بدلاً من ذلك.",
    no_geolocation: "متصفحك لا يدعم تحديد الموقع. اكتب اسم مدينتك.", your_location: "موقعك الحالي",
    support_title: "الدعم والمساعدة", privacy_title: "سياسة الخصوصية",
    p_Fajr: "الفجر", p_Sunrise: "الشروق", p_Dhuhr: "الظهر", p_Asr: "العصر", p_Maghrib: "المغرب", p_Isha: "العشاء",
  };
  const en = {
    qibla_degrees: "Qibla: {deg}° from true north", method_used: "Calculation method",
    loading: "Loading…", load_error: "Couldn't get prayer times. Check the city name or your connection and try again.",
    locating: "Finding your location…", location_denied: "Location access wasn't allowed. Type your city instead.",
    no_geolocation: "Your browser can't share your location. Type your city instead.", your_location: "Your location",
    p_Fajr: "Fajr", p_Sunrise: "Sunrise", p_Dhuhr: "Dhuhr", p_Asr: "Asr", p_Maghrib: "Maghrib", p_Isha: "Isha",
    p_Fajr_ar: "الفجر", p_Sunrise_ar: "الشروق", p_Dhuhr_ar: "الظهر", p_Asr_ar: "العصر", p_Maghrib_ar: "المغرب", p_Isha_ar: "العشاء",
  };

  const originals = new Map();
  let current = "en";

  function stored() {
    try { return localStorage.getItem("maseed.lang"); } catch (e) { return null; }
  }

  function apply(lang) {
    current = lang;
    const root = document.documentElement;
    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (!originals.has(el)) originals.set(el, el.innerHTML);
      el.innerHTML = lang === "ar" && ar[key] ? ar[key] : originals.get(el);
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      if (!el.dataset.enPlaceholder) el.dataset.enPlaceholder = el.placeholder;
      const key = el.getAttribute("data-i18n-placeholder");
      el.placeholder = lang === "ar" && ar[key] ? ar[key] : el.dataset.enPlaceholder;
    });
    document.querySelectorAll("[data-i18n-alt]").forEach((el) => {
      if (!el.dataset.enAlt) el.dataset.enAlt = el.alt;
      const key = el.getAttribute("data-i18n-alt");
      el.alt = lang === "ar" && ar[key] ? ar[key] : el.dataset.enAlt;
    });
    document.querySelectorAll("[data-lang-toggle]").forEach((button) => {
      button.textContent = lang === "ar" ? "English" : "العربية";
      button.setAttribute("aria-label", lang === "ar" ? "Switch to English" : "التبديل إلى العربية");
    });
    document.dispatchEvent(new CustomEvent("maseed:lang", { detail: lang }));
  }

  window.MaseedI18n = {
    lang: () => current,
    t: (key) => (current === "ar" ? ar[key] : undefined) ?? en[key] ?? ar[key] ?? key,
  };

  document.querySelectorAll("[data-lang-toggle]").forEach((button) => {
    button.addEventListener("click", () => {
      const next = current === "ar" ? "en" : "ar";
      try { localStorage.setItem("maseed.lang", next); } catch (e) { /* private mode */ }
      apply(next);
    });
  });

  // Contact links: the address is assembled here so it isn't sitting in the page source for scrapers.
  document.querySelectorAll("[data-mail]").forEach((link) => {
    const address = ["oshar2008", "gmail.com"].join("@");
    link.href = "mailto:" + address + "?subject=" + encodeURIComponent("MASEED");
    link.textContent = address;
  });

  const preferred = stored() || ((navigator.language || "en").toLowerCase().startsWith("ar") ? "ar" : "en");
  apply(preferred);
})();
