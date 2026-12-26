// The Good Tree: classes in Islamic studies, the Quran and Arabic for levels 1-12, primary to high school (website only). Each level has units → lessons → unit quiz →
// final exam → certificate, and a teachers' room with lesson plans, worksheets, a practical assessment and a printable exam.
// Content: data/<file>_<level>.json, written by design/school/build_school.py. Levels not in `ready` show as "being prepared".
import { store, isAr, esc, icon, loading, shareCanvas, $, $$ } from "./core.js";
import { loadHafs, arDigits } from "./script.js";
import { TINT, page, evidence, deviceVerse, starRow, bar, langOf, starsFor, shuffled, drawCard, shareCard } from "./learn.js";

const txt = (en, ar) => ({ en, ar });
const ISLAMIC_LEVELS = [
  { n: 1, ages: "6-7", name: txt("Seed", "البذرة"), about: txt("My Lord, my religion, my Prophet ﷺ, my Quran, good manners and being clean", "ربي وديني ونبيي ﷺ وكتابي، وأخلاقي الجميلة ونظافتي") },
  { n: 2, ages: "7-8", name: txt("Sprout", "النبتة"), about: txt("Allah's beautiful names, wudu step by step, daily adhkar and caring for the world", "أسماء الله الحسنى، والوضوء خطوة بخطوة، وأذكار اليوم، والعناية بما حولنا") },
  { n: 3, ages: "8-9", name: txt("Sapling", "الغرسة"), about: txt("Islam, iman and ihsan, preparing for prayer, the mosque and Ayat al-Kursi", "الإسلام والإيمان والإحسان، والاستعداد للصلاة، والمسجد، وآية الكرسي") },
  { n: 4, ages: "9-10", name: txt("Branches", "الأغصان"), about: txt("Tawhid, the Prophet's ﷺ home and character, prayer and Surah Al-Fatihah", "التوحيد، وبيت النبي ﷺ وأخلاقه، والصلاة، وسورة الفاتحة") },
  { n: 5, ages: "10-11", name: txt("Blossom", "الأزهار"), about: txt("Seeking knowledge, the life of the Prophet ﷺ and prayer in every situation", "طلب العلم، والسيرة النبوية، والصلاة في كل الأحوال") },
  { n: 6, ages: "11-12", name: txt("Fruit", "الثمار"), about: txt("Living the faith: neighbours, zakah, fasting, Hajj and the companions", "نعيش الإيمان: حقوق الجار، والزكاة، والصيام، والحج، والصحابة") },
  { n: 7, ages: "12-13", name: txt("Shade", "الظل"), about: txt("Tawhid and shirk, short surahs in depth, Sulayman, Musa and Qarun, growing up, and good company", "التوحيد والشرك، والسور القصيرة بعمق، وقصص سليمان وموسى وقارون، والبلوغ، والصحبة الصالحة") },
  { n: 8, ages: "13-14", name: txt("Spring", "النبع"), about: txt("Loving the prophets rightly, lessons from Surahs Al-Hajj, Al-Mu'minun and An-Nur, zakah, fasting, Hajj, justice and gentleness", "محبة الأنبياء بلا غلو، ودروس من سور الحج والمؤمنون والنور، والزكاة والصيام والحج، والعدل والرفق") },
  { n: 9, ages: "14-15", name: txt("Orchard", "البستان"), about: txt("Qadar, honest doubts, Surahs Al-Hujurat, Al-Kahf and Maryam, food and medicine, responsibility", "القدر، والأسئلة الصادقة، وسور الحجرات والكهف ومريم، والطعام والدواء، والمسؤولية") },
  { n: 10, ages: "15-16", name: txt("Deep Roots", "الجذور العميقة"), about: txt("Islamic belief in depth: evidence, worship, revelation, the Last Day, loving the Prophet ﷺ and the middle way", "العقيدة بعمق: الأدلة، والعبادة، والوحي، واليوم الآخر، ومحبة النبي ﷺ، والوسطية") },
  { n: 11, ages: "16-17", name: txt("Scales", "الميزان"), about: txt("Fiqh for life: how scholars reason, marriage and family, honest trade, contracts and justice", "فقه الحياة: كيف يستنبط العلماء، والزواج والأسرة، والتجارة الأمينة، والعقود، والعدل") },
  { n: 12, ages: "17-18", name: txt("Harvest", "الحصاد"), about: txt("The tools of scholars: hadith science, principles of fiqh, legal maxims, inheritance, and your own path ahead", "أدوات العلماء: مصطلح الحديث، وأصول الفقه، والقواعد الفقهية، والمواريث، وطريقك القادم") },
];
const ISLAMIC_STAGES = [
  { from: 1, to: 6, name: txt("Primary school", "المرحلة الابتدائية"), about: txt("Ages 6-12: stories, games and first steps", "من 6 إلى 12 سنة: قصص وألعاب وخطوات أولى") },
  { from: 7, to: 9, name: txt("Middle school", "المرحلة المتوسطة"), about: txt("Ages 12-15: understanding the Quran, worship and myself", "من 12 إلى 15 سنة: فهم القرآن والعبادة والنفس") },
  { from: 10, to: 12, name: txt("High school", "المرحلة الثانوية"), about: txt("Ages 15-18: belief, fiqh and the tools of scholars", "من 15 إلى 18 سنة: العقيدة والفقه وأدوات العلماء") },
];
/** Levels 7-12 are for teenagers: same lesson shape, older wording, plus "Think deeper" and a level project. */
const older = (d) => d.n > 6;
const PASS = 60;
const tint = (u) => TINT[u.tint] || TINT.gold;
const g = (k, v) => esc(k(v.en, v.ar));

/** Small drawing for each level: the same plant, one stage older each time. */
function stageSVG(n) {
  const leaf = (x, y, r, s = 1) => `<path transform="translate(${x} ${y}) rotate(${r}) scale(${s})" d="M0-10C7-5 7 4 0 10C-7 4-7-5 0-10Z"/>`;
  const crown = (r) => `<circle cx="32" cy="${46 - r * 1.05}" r="${r}"/>`;
  const dots = (cls) => [[24, 20], [38, 16], [32, 27], [43, 27], [21, 30]].map(([x, y]) => `<circle class="${cls}" cx="${x}" cy="${y}" r="3"/>`).join("");
  const art = [
    `<path class="brown" d="M32 40C41 40 41 53 32 54C23 53 23 40 32 40Z"/>`,
    `<path class="stem" d="M32 52V34"/>${leaf(26, 31, -50)}${leaf(38, 31, 50)}`,
    `<path class="stem" d="M32 52V22"/>${leaf(25, 38, -55)}${leaf(39, 34, 55)}${leaf(26, 24, -40)}${leaf(38, 21, 40)}${leaf(32, 14, 0)}`,
    `<path class="trunk" d="M32 53V32"/>${crown(16)}`,
    `<path class="trunk" d="M32 53V32"/>${crown(19)}${dots("bloom")}`,
    `<path class="trunk" d="M32 53V32"/>${crown(19)}${dots("fruit")}`,
    `<path class="trunk" d="M32 53V30"/><ellipse cx="32" cy="24" rx="25" ry="14"/><path class="shade" d="M14 52Q32 47 50 52Q32 57 14 52Z"/>`,
    `<path class="trunk" d="M26 53V32"/><circle cx="26" cy="25" r="16"/>${dots("bloom")}<path class="water" d="M42 40Q47 47 46 52Q52 53 58 52"/>`,
    [[14, 9], [32, 13], [50, 9]].map(([x, r]) => `<path class="trunk" d="M${x} 53V38"/><circle cx="${x}" cy="${42 - r}" r="${r}"/><circle class="fruit" cx="${x - 3}" cy="${40 - r}" r="2.5"/><circle class="fruit" cx="${x + 4}" cy="${45 - r}" r="2.5"/>`).join(""),
    `<circle cx="32" cy="19" r="15"/><path class="trunk" d="M32 48V28"/><path class="root" d="M32 47Q28 54 16 61M32 47V62M32 47Q36 54 48 61M30 51Q22 53 9 55M34 51Q42 53 55 55"/>`,
    `<path class="trunk" d="M32 53V14"/><path class="beam" d="M12 20H52M12 20L6 34H18ZM52 20L46 34H58Z"/>${leaf(32, 11, 0)}${leaf(26, 15, -50, .8)}${leaf(38, 15, 50, .8)}`,
    `<path class="trunk" d="M32 53V32"/>${crown(19)}${dots("fruit")}<path class="basket" d="M42 44H60L57 55H45Z"/><circle class="fruit" cx="47" cy="42" r="3.5"/><circle class="fruit" cx="55" cy="42" r="3.5"/><circle class="fruit" cx="51" cy="39" r="3.5"/>`][n - 1];
  return `<svg class="stage" viewBox="0 0 64 64" aria-hidden="true"><path class="soil" d="M8 53Q32 45 56 53V59H8Z"/>${art}</svg>`;
}

// ---------- One programme per subject ----------
const plain = (about) => ISLAMIC_LEVELS.map((l, i) => ({ ...l, about: about[i] }));
const stages = (...about) => ISLAMIC_STAGES.map((s, i) => ({ ...s, about: about[i] }));
const SUBJECTS = [
  { id: "school", file: "school", icon: "mosque", ready: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], name: txt("The Good Tree", "الشجرة الطيبة"), short: txt("Islamic studies", "التربية الإسلامية"), levels: ISLAMIC_LEVELS, stages: ISLAMIC_STAGES,
    headline: txt("Islamic studies classes from primary to high school", "دروس التربية الإسلامية من الابتدائية إلى الثانوية"),
    card: txt("Classes in Islamic studies, the Quran and Arabic from primary to high school, with quizzes, exams and teacher guides.", "دروس التربية الإسلامية والقرآن والعربية من الابتدائية إلى الثانوية، مع اختبارات وأدلة للمعلمين."),
    note: txt("The lessons teach what Muslims share; for detailed rulings, ask a scholar you trust.", "تعلّم الدروس ما يشترك فيه المسلمون، وللأحكام التفصيلية اسألوا عالمًا تثقون به.") },
  { id: "quran-classes", file: "classes_quran", icon: "book", audio: true, ready: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], name: txt("The Good Tree: Quran", "الشجرة الطيبة: القرآن"), short: txt("Quran", "القرآن"),
    headline: txt("Quran classes: recite, understand and live it", "دروس القرآن: نتلو ونفهم ونعمل"), card: txt("Recitation, tajweed, memorising and meaning.", "تلاوة وتجويد وحفظ ومعانٍ."),
    note: txt("Tajweed is learned by ear: use these lessons together with a teacher who listens to each pupil.", "التجويد يُؤخذ بالسماع، فاستعملوا هذه الدروس مع معلم يستمع إلى كل طالب."),
    stages: stages(txt("Ages 6-12: short surahs, correct letters and love of the Quran", "من 6 إلى 12 سنة: قصار السور وصحة الحروف وحب القرآن"), txt("Ages 12-15: the rules of tajweed and the themes of the surahs", "من 12 إلى 15 سنة: أحكام التجويد وموضوعات السور"), txt("Ages 15-18: fine recitation, tafsir and reflection", "من 15 إلى 18 سنة: إتقان التلاوة والتفسير والتدبر")),
    levels: plain([
      txt("Al-Fatihah and the first short surahs, with ears, tongue and heart", "الفاتحة وأوائل قصار السور بالسمع واللسان والقلب"), txt("From Al-Kafirun to Quraysh, and where letters come from", "من الكافرون إلى قريش، ومن أين تخرج الحروف"),
      txt("From Al-Fil to Al-Qari'ah, long vowels and clear reading", "من الفيل إلى القارعة، والمدود والقراءة الواضحة"), txt("From Al-'Adiyat to Al-'Alaq, noon sakinah and stopping well", "من العاديات إلى العلق، والنون الساكنة وحسن الوقف"),
      txt("From At-Tin to Al-Balad, meem sakinah, qalqalah and ghunnah", "من التين إلى البلد، والميم الساكنة والقلقلة والغنة"), txt("From Al-Fajr to An-Naba', and reviewing Juz 'Amma", "من الفجر إلى النبأ، ومراجعة جزء عمّ"),
      txt("Surahs of Juz Tabarak and the articulation points", "سور من جزء تبارك ومخارج الحروف"), txt("Letter qualities, kinds of madd and stories of the prophets", "صفات الحروف وأنواع المد وقصص الأنبياء"),
      txt("Heavy and light letters, stopping signs and passages on character", "التفخيم والترقيق وعلامات الوقف وآيات الأخلاق"), txt("How the Quran was revealed, gathered and explained", "نزول القرآن وجمعه وتفسيره"),
      txt("Themes of the long surahs, parables and arguments", "موضوعات السور الطوال والأمثال والحِجاج"), txt("Reflection, language and living with the Quran for life", "التدبر والبيان والعيش مع القرآن")]) },
  { id: "arabic-classes", file: "classes_arabic", icon: "scroll", ready: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], name: txt("The Good Tree: Arabic", "الشجرة الطيبة: العربية"), short: txt("Arabic", "العربية"),
    headline: txt("Arabic classes: listen, speak, read and write", "دروس العربية: نستمع ونتحدث ونقرأ ونكتب"), card: txt("Letters, reading, grammar, writing and literature.", "حروف وقراءة ونحو وكتابة وأدب."),
    note: txt("Explanations are in both languages, so pupils who speak Arabic at home and those who are new to it can learn together.", "الشرح باللغتين، ليتعلم معًا من يتحدث العربية في بيته ومن هو جديد عليها."),
    stages: stages(txt("Ages 6-12: letters, words, sentences and first stories", "من 6 إلى 12 سنة: الحروف والكلمات والجمل وأوائل القصص"), txt("Ages 12-15: grammar that works, spelling and good paragraphs", "من 12 إلى 15 سنة: نحو وظيفي وإملاء وفقرات محكمة"), txt("Ages 15-18: literature, eloquence and strong writing", "من 15 إلى 18 سنة: الأدب والبلاغة والكتابة القوية")),
    levels: plain([
      txt("Listening, the 28 letters and their shapes, short vowels and first words", "الاستماع والحروف الثمانية والعشرون وأشكالها والحركات وأول الكلمات"), txt("Long vowels, sukun, shaddah, tanween and short sentences", "المدود والسكون والشدة والتنوين والجمل القصيرة"),
      txt("Sun and moon letters, he and she, one, two and many", "اللام الشمسية والقمرية، والمذكر والمؤنث، والمفرد والمثنى والجمع"), txt("Noun, verb and particle, and writing a clear sentence", "الاسم والفعل والحرف، وكتابة جملة واضحة"),
      txt("Nominal and verbal sentences, tenses and the paragraph", "الجملة الاسمية والفعلية، والأزمنة، والفقرة"), txt("Subject and object, hamzah, and telling a story", "الفاعل والمفعول به، والهمزة، وكتابة القصة"),
      txt("Case endings, kana and inna, and describing", "علامات الإعراب، وكان وإنّ، والوصف"), txt("The five nouns, dual and plurals, dictionaries and dialogue", "الأسماء الخمسة والمثنى والجموع، والمعجم والحوار"),
      txt("Verb moods, word patterns, reports and speeches", "إعراب المضارع، والميزان الصرفي، والتقرير والخطبة"), txt("Early poetry, similes and the essay", "الشعر القديم، والتشبيه، والمقال"),
      txt("Metaphor, meaning and style, and analysing a text", "الاستعارة والمعاني والأسلوب وتحليل النص"), txt("Modern literature, research and a voice of my own", "الأدب الحديث والبحث وأسلوبي الخاص")]) },
];
function programme(cfg) {
  const { id: base, levels: LEVELS, stages: STAGES, ready: READY } = cfg, SCHOOL = { id: base, name: cfg.name };
  const loaded = {};
  async function level(n) {
    if (!READY.includes(Number(n))) return null;
    if (!loaded[n]) {
      const res = await fetch(`data/${cfg.file}_${n}.json`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      loaded[n] = { ...(await res.json()), ...LEVELS[n - 1] };
    }
    return loaded[n];
  }
  const progress = (n) => store.get(`${base}${n}`, { lessons: [], stars: {}, exam: 0 });
  const save = (n, change) => { const p = progress(n); change(p); store.set(`${base}${n}`, p); };
  const doneIn = (u, p) => u.lessons.filter((l) => p.lessons.includes(l.id)).length;
  const lessonsOf = (d) => d.units.flatMap((u) => u.lessons);
  const graduated = (d, p) => lessonsOf(d).every((l) => p.lessons.includes(l.id)) && p.exam >= PASS;
  const away = (href = `#/${base}`) => { location.hash = href; return { html: loading() }; };

  // ---------- The tree ----------
  /** A tree with one leaf per lesson and one fruit per unit; finished ones are coloured in. */
  function treeSVG(d, p, k) {
    const lessons = lessonsOf(d), total = lessons.length, done = lessons.filter((l) => p.lessons.includes(l.id)).length;
    const at = (i, count, rx, ry) => { const r = Math.sqrt((i + 0.6) / count), a = i * 2.39996; return [150 + Math.cos(a) * r * rx, 92 + Math.sin(a) * r * ry, (a * 57.3) % 360]; };
    const leaves = lessons.map((l, i) => { const [x, y, r] = at(i, total, 104, 62), on = p.lessons.includes(l.id);
      return `<path class="leaf ${on ? "on" : ""}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(0)}) scale(1.25)" d="M0-13C9-7 9 5 0 13C-9 5-9-7 0-13Z"/>`; }).join("");
    const fruit = d.units.map((u, i) => (p.stars[u.id] || 0) >= 2 ? `<circle class="fruit" cx="${70 + i * (160 / Math.max(1, d.units.length - 1))}" cy="${i % 2 ? 128 : 112}" r="9"/>` : "").join("");
    return `<svg class="good-tree" viewBox="0 0 300 236" role="img" aria-label="${k(`Your tree has ${done} of ${total} leaves`, `في شجرتك ${done} من ${total} ورقة`)}">
      <ellipse cx="150" cy="218" rx="92" ry="11" class="soil"/><path class="trunk" d="M138 216C143 176 140 150 118 118M162 216C157 176 160 150 186 114M150 216C150 176 150 140 150 88M150 150C136 128 104 120 82 96M150 146C168 124 200 112 220 90"/>${leaves}${fruit}</svg>`;
  }
  // ---------- Home ----------
  async function homeView() {
    return page(SCHOOL, {
      title: (k) => k(SCHOOL.name.en, SCHOOL.name.ar), back: "#/knowledge",
      draw: (k) => `<div class="hero-card center"><div class="big">الشجرة الطيبة</div><b style="font-size:19px">${g(k, cfg.headline)}</b>
          <p>${k("A good word is like a good tree: its roots are firm and its branches reach the sky. Start as a seed and grow, level by level.", "الكلمة الطيبة كالشجرة الطيبة: أصلها ثابت وفرعها في السماء. ابدأ بذرة، وانمُ مستوى بعد مستوى.")}</p>
          <small style="color:#f8dc9b">${k("Inspired by Surah Ibrahim 14:24", "من معاني سورة إبراهيم، الآية 24")}</small></div>
        <nav class="row wrap subjects" aria-label="${k("Subjects", "المواد")}">${SUBJECTS.map((x) => `<a class="chip ${x.id === base ? "on" : ""}" href="#/${x.id}" ${x.id === base ? 'aria-current="page"' : ""}>${icon(x.icon)}${g(k, x.short)}</a>`).join("")}</nav>
        ${STAGES.map((s) => `<h2 class="stage-name">${g(k, s.name)}</h2><p class="small muted" style="margin:0 0 10px">${g(k, s.about)}</p><div class="units">${LEVELS.slice(s.from - 1, s.to).map((l) => { const open = READY.includes(l.n), p = progress(l.n);
          const inner = `${stageSVG(l.n)}<span class="grow"><small>${k(`Level ${l.n} · ages ${l.ages}`, `المستوى ${l.n} · من ${l.ages.replace("-", " إلى ")} سنة`)}</small><b>${g(k, l.name)}</b><small>${g(k, l.about)}</small>
            ${open ? p.lessons.length ? `<span class="badge good">${k(`${p.lessons.length} lessons finished`, `الدروس المكتملة: ${p.lessons.length}`)}</span>` : "" : `<span class="badge">${k("Being prepared", "قيد الإعداد")}</span>`}</span>`;
          return open ? `<a class="unit-row level-row" href="#/${base}/${l.n}">${inner}${icon("chevron-right", "flip")}</a>` : `<div class="unit-row level-row soon">${inner}</div>`; }).join("")}</div>`).join("")}
        <div class="card" style="margin-top:20px"><b>${k("For teachers and parents", "للمعلمين وأولياء الأمور")}</b><p class="small muted" style="margin:6px 0 0">${k(
          "Every level has a teachers' room with a handbook, a full plan and worksheet for each lesson, a practical assessment and a printable exam with its answer key. " + cfg.note.en,
          "في كل مستوى غرفة للمعلم فيها دليل، وخطة وورقة عمل لكل درس، وتقويم عملي، واختبار قابل للطباعة مع نموذج الإجابة. " + cfg.note.ar)}</p></div>`,
    });
  }

  // ---------- Level ----------
  async function levelView({ n }) {
    const d = await level(n);
    if (!d) return away();
    return page(SCHOOL, {
      title: (k) => k(`Level ${d.n}: ${d.name.en}`, `المستوى ${d.n}: ${d.name.ar}`), back: `#/${base}`,
      draw(k) {
        const p = progress(n), all = lessonsOf(d), next = all.find((l) => !p.lessons.includes(l.id)), unit = next && d.units.find((u) => u.lessons.includes(next));
        return `<div class="card center tree-card">${treeSVG(d, p, k)}<p>${p.lessons.length === all.length ? k("Your tree is full of leaves, MashaAllah!", "امتلأت شجرتك بالأوراق، ما شاء الله!") : k("Every lesson grows a leaf. Two stars in a unit quiz grow a fruit.", "كل درس يُنبت ورقة، ونجمتان في اختبار الوحدة تُنبتان ثمرة.")}</p>
            ${next ? `<a class="btn coral wide" href="#/${base}/${n}/lesson/${unit.id}/${unit.lessons.indexOf(next) + 1}">${p.lessons.length ? k("Continue", "تابع") : k("Start", "ابدأ")}: ${g(k, next.title)}</a>` : ""}</div>
          ${d.units.map((u, ui) => `<section class="unit-block" style="--c:${tint(u)}"><div class="unit-band">${icon(u.icon)}<span class="grow"><b>${k(`Unit ${ui + 1}: `, `الوحدة ${ui + 1}: `)}${g(k, u.title)}</b><small>${g(k, u.subtitle)}</small></span><span>${k(`${doneIn(u, p)}/${u.lessons.length}`)}</span></div>
            <div class="stack">${u.lessons.map((l, i) => `<a class="lesson-row" href="#/${base}/${n}/lesson/${u.id}/${i + 1}"><span class="ico">${icon(l.icon)}</span><span class="grow"><small>${k(`Lesson ${i + 1}`, `الدرس ${i + 1}`)}</small><b>${g(k, l.title)}</b></span>${p.lessons.includes(l.id) ? `<span class="tick" role="img" aria-label="${k("Finished", "مكتمل")}">${icon("check")}</span>` : icon("chevron-right", "flip")}</a>`).join("")}
            <a class="lesson-row quiz" href="#/${base}/${n}/quiz/${u.id}"><span class="ico">${icon("question")}</span><span class="grow"><b>${k(`Unit quiz · ${u.quiz.length} questions`, `اختبار الوحدة · ${u.quiz.length} أسئلة`)}</b></span>${starRow(p.stars[u.id] || 0, k)}</a></div></section>`).join("")}
          ${d.project ? projectBox(d, k) : ""}
          <a class="hero-card row grand" style="margin-top:22px" href="#/${base}/${n}/quiz/exam">${icon("trophy")}<span class="grow"><b>${k("Final exam", "الاختبار النهائي")}</b><p>${k(`${d.exam.length} questions. Answers are shown at the end.`, `${d.exam.length} سؤالًا، وتظهر الإجابات في النهاية.`)}</p></span>${p.exam ? `<b>${k(`${p.exam}%`, `${p.exam}٪`)}</b>` : ""}</a>
          ${graduated(d, p) ? `<a class="btn coral wide" href="#/${base}/${n}/certificate">${icon("medal")}${k("See my certificate", "شاهد شهادتي")}</a>` : `<p class="small muted row">${icon("medal")}<span>${k(`Finish every lesson and score ${PASS}% or more in the exam to earn your certificate.`, `أكمل كل الدروس واحصل على ${PASS}٪ أو أكثر في الاختبار لتنال شهادتك.`)}</span></p>`}
          <a class="unit-row" style="--c:#c2603f;margin-top:8px" href="#/${base}/${n}/print/all/all"><span class="ico">${icon("scroll")}</span><span class="grow"><b>${k("Print the lessons", "طباعة الدروس")}</b><small>${k("With the card meanings and answers shown", "مع إظهار معاني البطاقات والإجابات")}</small></span>${icon("chevron-right", "flip")}</a>
          <a class="unit-row" style="--c:#2a8c8c;margin-top:8px" href="#/${base}/${n}/teacher"><span class="ico">${icon("cap")}</span><span class="grow"><b>${k("Teachers' room", "غرفة المعلم")}</b><small>${k("Handbook, lesson plans, worksheets, exam paper", "الدليل، وخطط الدروس، وأوراق العمل، وورقة الاختبار")}</small></span>${icon("chevron-right", "flip")}</a>`;
      },
    });
  }

  // ---------- Lesson ----------
  async function find({ n, unit: id, i }) {
    const d = await level(n), unit = d?.units.find((u) => u.id === id), lesson = unit?.lessons[Number(i) - 1];
    return { d, unit, lesson, index: Number(i) - 1 };
  }
  /** Listen and repeat: the lesson's ayahs by a real reciter, once through or each one three times. */
  const listenBar = (k) => `<div class="listen no-print"><button class="chip" data-listen="1">${icon("play")}${k("Listen", "استمع")}</button><button class="chip" data-listen="3">${icon("refresh")}${k("Each ayah 3 times", "كل آية 3 مرات")}</button><span class="small muted" data-heard role="status">${k("Mishary Alafasy", "مشاري العفاسي")}</span></div>`;
  let sound = null;
  const hush = () => { sound?.pause(); sound = null; };
  function listen(lesson, times, root) {
    const [k] = langOf(SCHOOL), [s, range] = lesson.verse.ref.split(":"), [a, b = a] = range.split("-").map(Number), says = (text) => { const el = $("[data-heard]", root); if (el) el.textContent = text; };
    const queue = Array.from({ length: (b - a + 1) * times }, (_, i) => a + Math.floor(i / times)), pad = (x) => String(x).padStart(3, "0");
    hush();
    const mine = sound = new Audio(); let at = 0;
    const step = () => {
      if (sound !== mine) return;
      if (at === queue.length) { sound = null; return says(k("Now recite it yourself!", "والآن اقرأها أنت!")); }
      const ayah = queue[at++]; says(k(`Ayah ${ayah}`, `الآية ${ayah}`)); mine.src = `https://verses.quran.com/Alafasy/mp3/${pad(s)}${pad(ayah)}.mp3`;
      mine.play().catch(() => { if (sound === mine) { sound = null; says(k("The recitation needs an internet connection.", "تحتاج التلاوة إلى اتصال بالإنترنت.")); } });
    };
    mine.addEventListener("ended", step); step();
  }
  /** How a letter looks alone, first, in the middle and last. Six letters (and alif's forms) never join the next one. The cells need dir=rtl or the joiner is lost. */
  const ALONE = "اأإآدذرزوىة", J = "\u200d";
  const formsOf = (x) => ALONE.includes(x) ? [x, x, J + x, J + x] : [x, x + J, J + x + J, J + x];
  const lettersBox = (lesson, k) => !lesson.letters ? "" : `<section><h2>${k("Letter shapes", "أشكال الحروف")}</h2><div class="table-scroll"><table class="plan-table letters"><thead><tr>${[k("Alone", "منفرد"), k("First", "أول الكلمة"), k("Middle", "وسطها"), k("Last", "آخرها")].map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${lesson.letters.map((x) => `<tr>${formsOf(x).map((f) => `<td lang="ar" dir="rtl">${f}</td>`).join("")}</tr>`).join("")}</tbody></table></div></section>`;
  async function quoteFor(lesson) {
    if (lesson.text) return (k) => `<div class="keyverse center"><div class="label">${k("Read aloud", "اقرأ بصوت واضح")}</div><div class="arabic reading" lang="ar" dir="rtl">${esc(lesson.text.arabic)}</div><p>${g(k, lesson.text.meaning)}</p><div class="small muted">${g(k, lesson.text.source)}</div></div>`;
    const hafs = await loadHafs();
    if (!hafs) await deviceVerse(lesson).catch(() => {});
    return (k, ar) => { const q = evidence(lesson, ar, hafs);
      return `<div class="keyverse center"><div class="label">${q.isQuran ? k("From the Quran", "من القرآن") : k("From the Sunnah", "من السنة")}</div>${q.arabic.trim() ? `<div class="arabic ${q.hafs ? "hafs" : ""}" lang="ar" dir="rtl">${esc(q.arabic)}</div>` : ""}<p>${esc(q.meaning)}</p><div class="small muted">${esc(q.source)}</div>${cfg.audio && q.isQuran ? listenBar(k) : ""}</div>`; };
  }
  const list = (title, items, ic, color, k) => `<section class="learn-box list-box" style="--c:${color}"><div><h2>${title}</h2><ul>${items.map((x) => `<li>${icon(ic)}<span>${g(k, x)}</span></li>`).join("")}</ul></div></section>`;
  const box = (ic, title, html, color) => `<section class="learn-box" style="--c:${color}">${icon(ic)}<div class="grow"><h2>${title}</h2>${html}</div></section>`;

  // ---------- The explanation before the story: definition, key question with its evidence, lists, assessment, summary ----------
  const AR_DIGITS = (x) => String(x).replace(/\d/g, (c) => "٠١٢٣٤٥٦٧٨٩"[c]);
  const blank = (f, ar, answer) => { const [a, b, c] = f[ar ? "ar" : "en"]; return `${esc(a)}${answer ? `<b class="filled">${esc(b)}</b>` : `<span class="blank">${".".repeat(14)}</span>`}${esc(c)}`; };
  const written = (x, k) => [k(`Define: ${x.define.term.en}.`, `عرّف: ${x.define.term.ar}.`), g(k, x.ask.question), ...x.lists.map((l) => k(`Give three points: ${l.title.en}.`, `اذكر ثلاث نقاط: ${l.title.ar}.`))].map((s) => s.replace(/([?؟])\.$/, "$1")).map((s, i) => i === 1 ? s : esc(s));
  /** The assessment as printed or shown: `lines` adds writing lines. */
  const assessment = (x, k, ar, lines = false) => `<h4>${k("Question 1: Complete.", "السؤال الأول: أكمل:")}</h4><ol>${x.fill.map((f) => `<li>${blank(f, ar)}</li>`).join("")}</ol>
    <h4>${k("Question 2: Write ✓ or ✗.", "السؤال الثاني: ضع علامة (✓) أو (✗):")}</h4><ol>${x.tf.map((q) => `<li>${g(k, q.text)} <span class="mark-gap">(&emsp;)</span></li>`).join("")}</ol>
    <h4>${k("Question 3: Answer.", "السؤال الثالث: أجب:")}</h4><ol>${written(x, k).map((q) => `<li>${q}${lines ? `<i class="write-line"></i><i class="write-line"></i>` : ""}</li>`).join("")}</ol>`;
  const modelAnswers = (x, k, ar) => `<h4>${k("Question 1", "السؤال الأول")}</h4><ol>${x.fill.map((f) => `<li>${blank(f, ar, true)}</li>`).join("")}</ol>
    <h4>${k("Question 2", "السؤال الثاني")}</h4><ol>${x.tf.map((q) => `<li>${q.answer ? "✓" : "✗"} ${g(k, q.text)}</li>`).join("")}</ol>
    <h4>${k("Question 3", "السؤال الثالث")}</h4><ol><li>${g(k, x.define.text)}</li><li>${g(k, x.ask.answer)}</li>${x.lists.map((l) => `<li>${l.items.map((i) => g(k, i)).join(k("; ", "؛ "))}</li>`).join("")}</ol>`;
  /** `answers`: null shows them behind a button, true prints them, false leaves them out. */
  function explainBox(lesson, k, ar, quote, c, answers = null) {
    const x = lesson.explain; if (!x) return "";
    let i = 0; const no = () => { i++; return `<span class="no">${ar ? AR_DIGITS(i) : i}</span>`; };
    return `<section class="explain" style="--c:${c}">
      <h3>${no()}${k(`What do we mean by: ${x.define.term.en}?`, `تعريف: ${x.define.term.ar}`)}</h3><p>${g(k, x.define.text)}</p>
      <h3>${no()}${g(k, x.ask.question)}</h3><p>${g(k, x.ask.answer)}</p>${lesson.text ? "" : quote(k, ar)}
      ${x.lists.map((l) => `<h3>${no()}${g(k, l.title)}</h3><ul>${l.items.map((t) => `<li>${g(k, t)}</li>`).join("")}</ul>`).join("")}
      <h3>${no()}${k("Assessment", "التقويم")}</h3><div class="assess">${assessment(x, k, ar)}
        ${answers === null ? `<details><summary>${k("Show model answers", "أظهر الإجابات النموذجية")}</summary>${modelAnswers(x, k, ar)}</details>` : answers ? `<div class="answers"><b>${k("Model answers", "الإجابات النموذجية")}</b>${modelAnswers(x, k, ar)}</div>` : ""}</div>
      <p class="sum"><b>${k("Lesson summary", "خلاصة الدرس")}:</b> ${g(k, x.sum)}</p></section>`;
  }

  const projectBox = (d, k) => `<section class="learn-box" style="--c:${TINT.orange};margin-top:22px">${icon("sparkle")}<div class="grow"><h2>${k("Level project", "مشروع المستوى")}: ${g(k, d.project.title)}</h2><ol class="project">${d.project.steps.map((s) => `<li>${g(k, s)}</li>`).join("")}</ol></div></section>`;

  async function lessonView(params) {
    const { d, unit, lesson, index } = await find(params), { n } = params;
    if (!lesson) return away();
    const quote = await quoteFor(lesson), c = tint(unit), last = index === unit.lessons.length - 1;
    const next = last ? `#/${base}/${n}/quiz/${unit.id}` : `#/${base}/${n}/lesson/${unit.id}/${index + 2}`;
    let game = newGame(lesson.game);
    return page(SCHOOL, {
      title: (k) => k(lesson.title.en, lesson.title.ar), back: `#/${base}/${n}`,
      draw(k, ar) {
        return `<div class="lesson-sub" style="--c:${c}"><span class="ico">${icon(lesson.icon)}</span>${k(`Level ${d.n} · ${unit.title.en} · Lesson ${index + 1} of ${unit.lessons.length}`, `المستوى ${d.n} · ${unit.title.ar} · الدرس ${index + 1} من ${unit.lessons.length}`)}</div>
          <a class="btn coral no-print" style="margin-top:12px" href="#/${base}/${n}/print/${unit.id}/${index + 1}">${icon("scroll")}${k("Print this lesson", "طباعة هذا الدرس")}</a>
          <div class="stack" style="margin-top:14px">${list(k("Today I will", "سأتعلم اليوم أن"), lesson.goals, "target", TINT.blue, k)}
            ${explainBox(lesson, k, ar, quote, c)}
            <section class="story-card" style="--c:${c}"><h2>${older(d) ? k("The scene", "المشهد") : k("Story time", "وقت القصة")}</h2><p class="story">${g(k, lesson.story)}</p></section>
            <section><h2>${older(d) ? k("Key terms", "مصطلحات الدرس") : k("Word cards", "بطاقات الكلمات")}</h2><p class="small muted" style="margin:0 0 8px">${k("Tap a card to turn it over.", "اضغط على البطاقة لتقلبها.")}</p>
              <div class="flip-cards">${lesson.words.map((w, i) => `<button class="flip-card" data-word="${i}" aria-expanded="false" style="--c:${c}"><span class="front" lang="ar" dir="rtl">${esc(w.ar)}</span><span class="behind" hidden>${ar ? "" : `<b>${esc(w.en)}</b>`}<small>${g(k, w.hint)}</small></span></button>`).join("")}</div></section>
            ${lettersBox(lesson, k)}${list(k("Remember", "تذكّر"), lesson.points, "fav", c, k)}
            ${lesson.explain && !lesson.text ? "" : quote(k, ar)}
            <section class="learn-box" style="--c:${TINT.purple}">${icon("dice")}<div class="grow"><h2>${older(d) ? k("Test your understanding", "اختبر فهمك") : k("Play and learn", "العب وتعلّم")}</h2><div data-game>${gameHTML(game, k)}</div></div></section>
            ${lesson.deep ? `<details class="learn-box deep" style="--c:${TINT.teal}"><summary>${icon("search")}<span class="grow"><small>${k("Think deeper", "فكّر أعمق")}</small><b>${g(k, lesson.deep.question)}</b></span>${icon("chevron-right", "flip")}</summary><p>${g(k, lesson.deep.answer)}</p></details>` : ""}
            ${box("hands", older(d) ? k("Put it into practice", "من العلم إلى العمل") : k("Do it!", "طبّق!"), `<p>${g(k, lesson.activity)}</p>`, TINT.orange)}
            ${box("chat", older(d) ? k("Discuss", "ناقشوا") : k("Talk about it", "تحاوروا"), `<p>${g(k, lesson.talk)}</p>`, TINT.blue)}</div>
          <div class="learn-actions"><a class="btn coral wide" href="${next}" data-done>${last ? k("Done! Start the quiz", "أنهيت! ابدأ الاختبار") : k("Done! Next lesson", "أنهيت! الدرس التالي")}</a>
            ${index > 0 ? `<a class="btn ghost" href="#/${base}/${n}/lesson/${unit.id}/${index}">${icon("chevron-left", "flip")}${k("Previous", "السابق")}</a>` : ""}
            <a class="btn ghost" href="#/${base}/${n}/print/${unit.id}/${index + 1}">${icon("book")}${k("Print the lesson", "طباعة الدرس")}</a>
            <a class="btn ghost" href="#/${base}/${n}/sheet/${unit.id}/${index + 1}">${icon("scroll")}${k("Worksheet", "ورقة العمل")}</a>
            <a class="btn ghost" href="#/${base}/${n}/plan/${unit.id}/${index + 1}">${icon("cap")}${k("Lesson plan", "خطة الدرس")}</a>
            <button class="btn ghost" data-share>${icon("image")}${k("Share as image", "مشاركة كصورة")}</button></div>`;
      },
      bind(root) {
        root.addEventListener("click", async (e) => {
          const [k, ar] = langOf(SCHOOL);
          if (e.target.closest("[data-done]")) save(n, (p) => { if (!p.lessons.includes(lesson.id)) p.lessons.push(lesson.id); });
          const say = e.target.closest("[data-listen]");
          if (say) listen(lesson, Number(say.dataset.listen), root); else if (e.target.closest("[data-course-lang]")) hush();
          const card = e.target.closest("[data-word]");
          if (card) { const open = card.getAttribute("aria-expanded") !== "true"; card.setAttribute("aria-expanded", open); $(".behind", card).hidden = !open; }
          const move = e.target.closest("[data-move]");
          if (move) {
            if (move.dataset.move === "again") game = newGame(lesson.game); else playGame(game, move.dataset.move);
            const area = $("[data-game]", root); area.innerHTML = gameHTML(game, k);
            (area.querySelector(`[data-move="${CSS.escape(move.dataset.move)}"]:not([disabled])`) || area.querySelector("[data-move]:not([disabled])"))?.focus({ preventScroll: true });
          }
          if (e.target.closest("[data-share]")) shareCard({ ar, color: c, icon: lesson.icon, caption: k(`${SCHOOL.name.en} · Level ${d.n}`, `${SCHOOL.name.ar} · المستوى ${d.n}`), title: k(lesson.title.en, lesson.title.ar),
            listTitle: k("Remember", "تذكّر"), points: lesson.points.map((x) => k(x.en, x.ar)), quote: lesson.text ? { arabic: lesson.text.arabic, isQuran: false, hafs: false, meaning: k(lesson.text.meaning.en, lesson.text.meaning.ar), source: k(lesson.text.source.en, lesson.text.source.ar) } : evidence(lesson, ar, await loadHafs()) });
        });
      },
    });
  }

  // ---------- Games: true/false, sort, order, match ----------
  function newGame(data) { return { data, items: shuffled(data.items.map((x, i) => i)), right: shuffled(data.items.map((x, i) => i)), done: [], wrong: null, picked: null }; }
  /** A move is "item:choice" (tf, sort), "step" (order) or "a:i" / "b:i" (match). */
  function playGame(s, move) {
    const { type, items } = s.data, [a, b] = move.split(":");
    s.wrong = null;
    if (type === "tf" || type === "sort") {
      const i = Number(a), right = type === "tf" ? (items[i].answer ? "1" : "0") : String(items[i].bin);
      if (b === right) s.done.push(i); else s.wrong = move;
    } else if (type === "order") { if (Number(a) === s.done.length) s.done.push(Number(a)); else s.wrong = move; }
    else if (a === "a") s.picked = Number(b);
    else if (s.picked != null) { if (s.picked === Number(b)) s.done.push(s.picked); else s.wrong = move; s.picked = null; }
  }
  function gameHTML(s, k) {
    const { type, items, bins, prompt } = s.data, over = s.done.length === items.length;
    const hint = { tf: k("Is it true or false?", "صحيح أم خطأ؟"), sort: k("Where does each one belong?", "أين مكان كل واحدة؟"), order: `${prompt ? g(k, prompt) : ""} ${k("Tap the first step, then the next.", "اضغط على الخطوة الأولى ثم التي بعدها.")}`,
      match: `${prompt ? g(k, prompt) : ""} ${k("Tap one on each side.", "اضغط على واحدة من كل جهة.")}` }[type];
    const ok = `<span class="game-ok">${icon("check")}</span>`;
    let body = "";
    if (type === "tf" || type === "sort") {
      const labels = type === "tf" ? [[1, k("True", "صحيح")], [0, k("False", "خطأ")]] : bins.map((b, i) => [i, g(k, b)]);
      body = s.items.map((i) => { const done = s.done.includes(i), right = type === "tf" ? (items[i].answer ? 1 : 0) : items[i].bin;
        return `<div class="game-row"><span class="grow">${g(k, items[i].text)}</span><span class="game-picks">${labels.map(([v, label]) => `<button class="chip ${done && v === right ? "won" : ""} ${s.wrong === `${i}:${v}` ? "miss" : ""}" data-move="${i}:${v}" ${done ? "disabled" : ""}>${label}</button>`).join("")}</span></div>`; }).join("");
    } else if (type === "order") {
      body = s.items.map((i) => { const done = s.done.includes(i); return `<button class="answer ${done ? "right" : ""} ${s.wrong === String(i) ? "wrong" : ""}" data-move="${i}" ${done ? "disabled" : ""}><span class="game-num">${done ? k(i + 1) : "?"}</span><span class="grow">${g(k, items[i])}</span></button>`; }).join("");
    } else {
      const side = (key, order) => `<div class="stack">${order.map((i) => { const done = s.done.includes(i); return `<button class="answer ${done ? "right" : ""} ${key === "a" && s.picked === i ? "picked" : ""} ${s.wrong === `${key}:${i}` ? "wrong" : ""}" data-move="${key}:${i}" ${key === "a" ? `aria-pressed="${s.picked === i}"` : ""} ${done || (key === "b" && s.picked == null) ? "disabled" : ""}><span class="grow">${g(k, items[i][key])}</span>${done ? ok : ""}</button>`; }).join("")}</div>`;
      body = `<div class="game-match">${side("a", s.items)}${side("b", s.right)}</div>`;
    }
    return `<p class="small muted" style="margin-bottom:10px">${hint}</p><div class="${type === "match" ? "" : "stack"}">${body}</div>
      <p class="game-status" role="status">${over ? k("Well done! You got them all.", "أحسنت! أصبت فيها كلها.") : s.wrong ? k("Not quite. Try again!", "ليس تمامًا، حاول مرة أخرى!") : ""}</p>
      ${over ? `<button class="btn ghost sm" data-move="again">${icon("refresh")}${k("Play again", "العب مرة أخرى")}</button>` : ""}`;
  }

  // ---------- Unit quiz and final exam ----------
  async function quizView({ n, unit: id }) {
    const d = await level(n), exam = id === "exam", unit = d?.units.find((u) => u.id === id);
    if (!d || (!unit && !exam)) return away();
    const questions = exam ? d.exam : unit.quiz, c = exam ? "#4338a8" : tint(unit), title = exam ? txt("Final exam", "الاختبار النهائي") : unit.title;
    const start = () => ({ index: 0, answers: [], shown: false, items: shuffled(questions).map((q) => ({ q, options: q.tf ? [...q.options].sort((a) => a.en === "True" ? -1 : 1) : shuffled(q.options) })) });
    let quiz = start();
    const score = () => quiz.items.filter((x, i) => quiz.answers[i] === x.q.options[0]).length;
    return page(SCHOOL, {
      title: (k) => exam ? k(`Level ${d.n}: Final exam`, `المستوى ${d.n}: الاختبار النهائي`) : k(`Quiz: ${title.en}`, `اختبار: ${title.ar}`), back: `#/${base}/${n}`,
      draw(k) {
        const total = quiz.items.length, item = quiz.items[quiz.index];
        if (!item) {
          const right = score(), percent = Math.round((right / total) * 100), stars = starsFor(right, total);
          const words = exam ? (percent >= 90 ? k("Blooming! You know this level very well.", "مُزهر! أنت تتقن هذا المستوى.") : percent >= PASS ? k("Growing well! Read the notes below to grow even more.", "تنمو جيدًا! اقرأ الملاحظات لتزداد نموًّا.") : k("Your seed needs a little more water. Review the lessons and try again.", "بذرتك تحتاج إلى مزيد من الماء. راجع الدروس ثم حاول مرة أخرى."))
            : [k("Every learner starts somewhere. Read the lessons again, then try once more!", "كل متعلّم يبدأ بخطوة. راجع الدروس ثم حاول من جديد!"), k("Good start! Read the lessons again and come back.", "بداية طيبة! راجع الدروس ثم عد إلينا."), k("Great work! A fruit has grown on your tree.", "عمل رائع! نبتت ثمرة على شجرتك."), k("Perfect! A fruit has grown on your tree.", "ممتاز! نبتت ثمرة على شجرتك.")][stars];
          return `<div class="card center result"><div class="trophy">${icon(stars === 3 ? "trophy" : "fav")}</div>${starRow(stars, k)}<h2 tabindex="-1" data-focus>${k(`${right} out of ${total}`, `${right} من ${total}`)}${exam ? ` · ${k(`${percent}%`, `${percent}٪`)}` : ""}</h2><p>${words}</p>
            <button class="btn coral wide" data-again>${icon("refresh")}${k("Try again", "حاول مرة أخرى")}</button><button class="btn ghost wide" data-share>${icon("image")}${k("Share my result", "شارك نتيجتي")}</button><a class="btn ghost wide" href="#/${base}/${n}">${k("Back to the level", "العودة إلى المستوى")}</a></div>
            ${exam ? `<h2>${k("Review your answers", "راجع إجاباتك")}</h2><div class="stack">${quiz.items.map((x, i) => { const good = quiz.answers[i] === x.q.options[0]; return `<div class="card review ${good ? "good" : "bad"}"><b>${icon(good ? "check" : "x")}<span>${g(k, x.q.question)}</span></b>${good ? "" : `<p class="small">${k("You chose", "اخترت")}: ${g(k, quiz.answers[i])}</p>`}<p class="small">${k("Right answer", "الإجابة الصحيحة")}: <strong>${g(k, x.q.options[0])}</strong></p><p class="small muted">${g(k, x.q.why)}</p></div>`; }).join("")}</div>` : ""}`;
        }
        const right = item.q.options[0], picked = quiz.answers[quiz.index], reveal = !exam && picked;
        return `<div style="--c:${c}">${bar(quiz.index, total)}<p class="small muted">${k(`Question ${quiz.index + 1} of ${total}`, `السؤال ${quiz.index + 1} من ${total}`)}</p>
          <h2 class="question" tabindex="-1" data-focus>${item.q.tf ? `<span class="badge indigo">${k("True or false?", "صحيح أم خطأ؟")}</span><br>` : ""}${g(k, item.q.question)}</h2>
          <div class="stack">${item.options.map((o, i) => { const state = reveal ? o === right ? "right" : o === picked ? "wrong" : "" : exam && o === picked ? "picked" : "";
            return `<button class="answer ${state}" data-pick="${i}" ${exam ? `aria-pressed="${o === picked}"` : ""} ${reveal ? "disabled" : ""}><span class="grow">${g(k, o)}</span>${reveal && state ? `${icon(state === "right" ? "check" : "x")}<span class="sr">${state === "right" ? k("Right answer", "الإجابة الصحيحة") : k("Not this one", "ليست هذه")}</span>` : ""}</button>`; }).join("")}</div>
          <div role="status">${reveal ? `<div class="feedback ${picked === right ? "good" : ""}"><b>${picked === right ? k("Well done, MashaAllah!", "أحسنت، ما شاء الله!") : k("Good try! Now you know:", "محاولة جيدة! والآن تعلّمت:")}</b><p>${g(k, item.q.why)}</p></div>` : ""}</div>
          <div class="learn-actions">${exam && quiz.index ? `<button class="btn ghost" data-prevq>${icon("chevron-left", "flip")}${k("Previous", "السابق")}</button>` : ""}${picked ? `<button class="btn coral ${exam ? "" : "wide"}" data-next>${quiz.index + 1 === total ? k("Finish", "إنهاء") : k("Next", "التالي")}</button>` : ""}</div></div>`;
      },
      bind(root, paint) {
        root.addEventListener("click", (e) => {
          const pick = e.target.closest("[data-pick]"), item = quiz.items[quiz.index];
          if (pick && item && (exam || !quiz.answers[quiz.index])) { quiz.answers[quiz.index] = item.options[Number(pick.dataset.pick)]; paint(); $("[data-next]", root).focus({ preventScroll: true }); $("[data-next]", root).scrollIntoView({ block: "nearest", behavior: "smooth" }); }
          else if (e.target.closest("[data-prevq]")) { quiz.index--; paint(); $("[data-focus]", root).focus({ preventScroll: true }); }
          else if (e.target.closest("[data-next]")) {
            quiz.index++;
            if (quiz.index === quiz.items.length) save(n, (p) => { if (exam) p.exam = Math.max(p.exam, Math.round((score() / quiz.items.length) * 100)); else p.stars[id] = Math.max(p.stars[id] || 0, starsFor(score(), quiz.items.length)); });
            paint(); $("[data-focus]", root).focus({ preventScroll: true }); window.scrollTo({ top: 0 });
          } else if (e.target.closest("[data-again]")) { quiz = start(); paint(); window.scrollTo({ top: 0 }); }
          else if (e.target.closest("[data-share]")) {
            const [k, ar] = langOf(SCHOOL), total = quiz.items.length, stars = starsFor(score(), total);
            shareCard({ ar, color: c, icon: stars === 3 ? "trophy" : "fav", caption: k(`${SCHOOL.name.en} · Level ${d.n} · ${title.en}`, `${SCHOOL.name.ar} · المستوى ${d.n} · ${title.ar}`), title: k(`${score()} out of ${total}`, `${score()} من ${total}`), stars, footnote: k("Alhamdulillah, my tree is growing!", "الحمد لله، شجرتي تنمو!") });
          }
        });
      },
    });
  }

  // ---------- Certificate ----------
  async function certificateView({ n }) {
    const d = await level(n);
    if (!d || !graduated(d, progress(n))) return away(`#/${base}/${n}`);
    let name = "", canvas = null, turn = 0;
    const redraw = async (root) => {
      const [k, ar] = langOf(SCHOOL), mine = ++turn;
      const drawn = await drawCard({ ar, color: "#2a8c8c", icon: "medal", heading: k("Certificate of Learning", "شهادة تقدير"), caption: k("This is to celebrate", "نهنّئ"), title: name || "✦ ✦ ✦",
        footnote: k(`who finished every lesson and passed the final exam of ${SCHOOL.name.en}, Level ${d.n}: ${d.name.en}. May Allah make you grow in knowledge and goodness!`, `على إتمام جميع الدروس واجتياز الاختبار النهائي في ${SCHOOL.name.ar}، المستوى ${d.n}: ${d.name.ar}. زادك الله علمًا وخيرًا!`), dua: "رَبِّ زِدْنِي عِلْمًا" });
      if (mine !== turn) return;
      canvas = drawn; const img = $("[data-cert]", root); if (img) img.src = canvas.toDataURL("image/png");
    };
    return page(SCHOOL, {
      title: (k) => k("My Certificate", "شهادتي"), back: `#/${base}/${n}`,
      draw: (k) => `<img class="cert" data-cert alt="${k("Certificate of Learning", "شهادة تقدير")}"><div class="field"><label for="cert-name">${k("Write your name", "اكتب اسمك")}</label><input id="cert-name" data-name maxlength="40" autocomplete="off" value="${esc(name)}"></div><button class="btn coral wide" data-share style="margin-top:12px">${icon("share")}${k("Share or save", "مشاركة أو حفظ")}</button>`,
      bind(root) {
        redraw(root);
        root.addEventListener("input", (e) => { if (e.target.matches("[data-name]")) { name = e.target.value.trim(); redraw(root); } });
        root.addEventListener("click", (e) => { if (e.target.closest("[data-course-lang]")) redraw(root); if (e.target.closest("[data-share]") && canvas) shareCanvas(canvas, "maseed-certificate.png"); });
      },
    });
  }

  // ---------- Teachers' room ----------
  const printButton = (k) => `<button class="btn coral no-print" data-print>${icon("scroll")}${k("Print or save as PDF", "طباعة أو حفظ PDF")}</button>`;
  const bindPrint = (root) => root.addEventListener("click", (e) => { if (e.target.closest("[data-print]")) window.print(); });
  const table = (heads, rows) => `<div class="table-scroll"><table class="plan-table">${heads.length ? `<thead><tr>${heads.map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead>` : ""}<tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;

  /** Two lessons a week; each unit's quiz is given with its last lesson, then a review week and an exam week. */
  function weeks(d) {
    const all = d.units.flatMap((u, ui) => u.lessons.map((l, i) => ({ l, u, ui, last: i === u.lessons.length - 1 })));
    const out = [];
    for (let i = 0; i < all.length; i += 2) out.push(all.slice(i, i + 2));
    return out;
  }
  async function teacherView({ n }) {
    const d = await level(n);
    if (!d) return away();
    const guide = d.guide, minutes = guide.rhythm.reduce((a, r) => a + r.time, 0);
    return page(SCHOOL, {
      title: (k) => k(`Teachers' room: Level ${d.n}`, `غرفة المعلم: المستوى ${d.n}`), back: `#/${base}/${n}`,
      draw(k) {
        const plan = weeks(d);
        return `<div class="card"><p style="margin:0">${g(k, guide.about)}</p></div><div class="learn-actions no-print">${printButton(k)}<a class="btn ghost" href="#/${base}/${n}/paper">${icon("scroll")}${k("Exam paper", "ورقة الاختبار")}</a><a class="btn ghost" href="#/${base}/${n}/key">${icon("check")}${k("Answer key", "نموذج الإجابة")}</a><a class="btn ghost" href="#/${base}/${n}/practical">${icon("hands")}${k("Practical assessment", "التقويم العملي")}</a></div>
          <div style="margin-top:18px">${list(k(`By the end of this level, a ${older(d) ? "student" : "child"}`, "في نهاية هذا المستوى"), guide.outcomes, "check", TINT.green, k)}</div>
          <h2>${k(`The shape of a lesson (${minutes} minutes)`, `شكل الدرس (${minutes} دقيقة)`)}</h2>${table([k("Minutes", "الدقائق"), k("Step", "الخطوة"), k("What happens", "ما يحدث")], guide.rhythm.map((r) => [k(r.time), `<b>${g(k, r.title)}</b>`, g(k, r.detail)]))}
          <h2>${k(`A plan for ${plan.length + 2} weeks`, `خطة لـ${plan.length + 2} أسبوعًا`)}</h2><p class="muted small">${k("Two lessons a week. Weekend schools can teach both in one visit. Tap a lesson to open its full plan.", "درسان في الأسبوع، ويمكن لمدارس نهاية الأسبوع تدريسهما في يوم واحد. اضغط على الدرس لفتح خطته كاملة.")}</p>
          ${table([k("Week", "الأسبوع"), k("Lessons", "الدروس"), k("Assessment", "التقويم")], [...plan.map((w, i) => [k(i + 1), w.map(({ l, u }) => `<a href="#/${base}/${n}/plan/${u.id}/${u.lessons.indexOf(l) + 1}">${g(k, l.title)}</a>`).join("<br>"), w.filter((x) => x.last).map((x) => k(`Unit ${x.ui + 1} quiz`, `اختبار الوحدة ${x.ui + 1}`)).join("<br>") || "–"]),
            [k(plan.length + 1), k("Review games and favourite activities", "ألعاب مراجعة وأنشطة محببة"), k("Practical assessment", "التقويم العملي")], [k(plan.length + 2), k("Celebration and certificates", "الاحتفال والشهادات"), k("Final exam", "الاختبار النهائي")]])}
          <h2>${k("Marks", "الدرجات")}</h2>${table([k("Part", "الجزء"), k("Marks", "الدرجة")], [[k("Unit quizzes (average)", "اختبارات الوحدات (المتوسط)"), k(30)], [k("Practical assessment", "التقويم العملي"), k(30)], [k("Final exam", "الاختبار النهائي"), k(40)], [`<b>${k("Total", "المجموع")}</b>`, `<b>${k(100)}</b>`]])}
          <p>${k(`Use kind words instead of pass and fail: 90 and above is Blooming, ${PASS} to 89 is Growing, and below ${PASS} is Needs more water: review, then try again.`, `استعمل كلمات لطيفة بدل النجاح والرسوب: من 90 فأكثر «مُزهر»، ومن ${PASS} إلى 89 «ينمو»، وأقل من ${PASS} «يحتاج إلى مزيد من الماء»: يراجع ثم يعيد المحاولة.`)}</p>
          ${d.project ? projectBox(d, k) : ""}${list(k("Teaching tips", "نصائح للتدريس"), guide.tips, "sparkle", TINT.orange, k)}
          <h2 class="no-print">${k("Lesson plans and worksheets", "خطط الدروس وأوراق العمل")}</h2><div class="stack no-print">${d.units.map((u, ui) => `<details class="card flat"><summary><b>${k(`Unit ${ui + 1}: `, `الوحدة ${ui + 1}: `)}${g(k, u.title)}</b></summary>${u.lessons.map((l, i) => `<div class="row wrap teacher-row"><span class="grow">${k(i + 1)}. ${g(k, l.title)}</span><a class="chip" href="#/${base}/${n}/plan/${u.id}/${i + 1}">${k("Plan", "الخطة")}</a><a class="chip" href="#/${base}/${n}/sheet/${u.id}/${i + 1}">${k("Worksheet", "ورقة العمل")}</a></div>`).join("")}</details>`).join("")}</div>`;
      }, bind: bindPrint,
    });
  }
  async function planView(params) {
    const { d, unit, lesson, index } = await find(params), { n } = params;
    if (!lesson) return away();
    const quote = await quoteFor(lesson), p = lesson.plan, r = d.guide.rhythm, all = lessonsOf(d), at = all.indexOf(lesson);
    const link = (l) => { const u = d.units.find((x) => x.lessons.includes(l)); return `#/${base}/${n}/plan/${u.id}/${u.lessons.indexOf(l) + 1}`; };
    return page(SCHOOL, {
      title: (k) => k(`Lesson plan: ${lesson.title.en}`, `خطة درس: ${lesson.title.ar}`), back: `#/${base}/${n}/teacher`,
      draw: (k, ar) => `<p class="muted">${k(`Level ${d.n} · Unit ${d.units.indexOf(unit) + 1}: ${unit.title.en} · Lesson ${index + 1}`, `المستوى ${d.n} · الوحدة ${d.units.indexOf(unit) + 1}: ${unit.title.ar} · الدرس ${index + 1}`)}</p>
        <div class="learn-actions no-print" style="margin:0 0 14px">${printButton(k)}<a class="btn ghost" href="#/${base}/${n}/lesson/${unit.id}/${index + 1}">${icon("book")}${k("Open the lesson", "افتح الدرس")}</a><a class="btn ghost" href="#/${base}/${n}/sheet/${unit.id}/${index + 1}">${icon("scroll")}${k("Worksheet", "ورقة العمل")}</a></div>
        <div class="stack">${list(k("Goals", "الأهداف"), lesson.goals, "target", TINT.blue, k)}${box("bag", k("You need", "تحتاج إلى"), `<p>${g(k, p.need)}</p>`, TINT.orange)}</div>
        <h2>${k("Step by step", "خطوة بخطوة")}</h2>${table([k("Minutes", "الدقائق"), k("Step", "الخطوة"), k("What to do", "ماذا تفعل")], [p.open, lesson.story, p.teach, lesson.activity, p.check].map((x, i) => [k(r[i].time), `<b>${g(k, r[i].title)}</b>`, i === 1 ? (ar ? g(k, x) : `<i>${g(k, x)}</i>`) : i === 3 ? `${g(k, x)}<br><small class="muted">${older(d) ? k("Then do the lesson's understanding check in pairs or on a screen.", "ثم أدّوا نشاط «اختبر فهمك» مثنى أو على الشاشة.") : k("Then play the lesson's game in pairs or on a screen.", "ثم العبوا لعبة الدرس مثنى أو على الشاشة.")}</small>` : g(k, x)]))}
        <h2>${k("Words to teach", "كلمات للتعليم")}</h2>${table([k("Arabic", "بالعربية"), ...(ar ? [] : ["English"]), older(d) ? k("Explanation", "الشرح") : k("Meaning for children", "المعنى للأطفال")], lesson.words.map((w) => [`<span lang="ar" dir="rtl" class="ar-word">${esc(w.ar)}</span>`, ...(ar ? [] : [esc(w.en)]), g(k, w.hint)]))}
        <div class="stack" style="margin-top:16px">${list(k("Key ideas", "الأفكار الأساسية"), lesson.points, "fav", tint(unit), k)}${quote(k, ar)}
          ${box("info", k("Take care", "انتبه"), `<p>${g(k, p.watch)}</p>`, "#c2453d")}${box("people", k(`For ${older(d) ? "students" : "children"} who need more help`, "لمن يحتاج إلى مساعدة"), `<p>${g(k, p.support)}</p>`, TINT.green)}
          ${box("sparkle", k(`For ${older(d) ? "students" : "children"} who are ready for more`, "لمن يستطيع المزيد"), `<p>${g(k, p.stretch)}</p>`, TINT.purple)}${box("chat", k("Question to talk about", "سؤال للحوار"), `<p>${g(k, lesson.talk)}</p>`, TINT.blue)}${lesson.deep ? box("search", k("Think deeper: a question students ask", "فكّر أعمق: سؤال يطرحه الطلاب"), `<p><b>${g(k, lesson.deep.question)}</b></p><p>${g(k, lesson.deep.answer)}</p>`, TINT.teal) : ""}
          ${lesson.explain ? box("check", k("Assessment: model answers", "التقويم: الإجابات النموذجية"), `<div class="assess">${modelAnswers(lesson.explain, k, ar)}</div>`, TINT.green) : ""}
          ${box("home", k("Message for home", "رسالة إلى البيت"), `<p>${g(k, p.home)}</p>`, TINT.gold)}</div>
        <div class="learn-actions no-print">${at > 0 ? `<a class="btn ghost" href="${link(all[at - 1])}">${icon("chevron-left", "flip")}${k("Previous plan", "الخطة السابقة")}</a>` : ""}${at < all.length - 1 ? `<a class="btn ghost" href="${link(all[at + 1])}">${k("Next plan", "الخطة التالية")}${icon("chevron-right", "flip")}</a>` : ""}</div>`,
      bind: bindPrint,
    });
  }

  // ---------- Printable pages ----------
  const nameLine = (k) => `<div class="name-line"><span>${k("Name", "الاسم")}: <i></i></span><span>${k("Date", "التاريخ")}: <i></i></span></div>`;
  /** Same order every time, so the printed paper and its key always agree. */
  const turned = (items, i) => { const s = (i * 5 + 1) % items.length; return items.map((_, j) => items[(j + s) % items.length]); };
  const jumbled = (items) => [...items.filter((_, i) => i % 2), ...items.filter((_, i) => i % 2 === 0)];
  const letters = (ar) => ar ? ["أ", "ب", "ج", "د"] : ["A", "B", "C", "D"];
  async function sheetView(params) {
    const { d, unit, lesson, index } = await find(params), { n } = params;
    if (!lesson) return away();
    const gm = lesson.game;
    return page(SCHOOL, {
      title: (k) => k(lesson.title.en, lesson.title.ar), back: `#/${base}/${n}/lesson/${unit.id}/${index + 1}`,
      draw(k, ar) {
        const task = gm.type === "tf" ? `<h2>${k(1)}. ${k("Write ✓ or ✗", "ضع ✓ أو ✗")}</h2>${gm.items.map((x) => `<p class="sheet-row"><span class="tickbox"></span>${g(k, x.text)}</p>`).join("")}`
          : gm.type === "sort" ? `<h2>${k(1)}. ${older(d) ? k("Write each one in the right column", "اكتب كل واحدة في عمودها") : k("Write each one in the right basket", "اكتب كل واحدة في سلتها")}</h2><p class="word-bank">${turned(gm.items, index).map((x) => `<span>${g(k, x.text)}</span>`).join("")}</p><div class="baskets">${gm.bins.map((b) => `<div><b>${g(k, b)}</b></div>`).join("")}</div>`
          : gm.type === "order" ? `<h2>${k(1)}. ${k("Number the steps in order", "رقّم الخطوات بالترتيب")}</h2>${jumbled(gm.items).map((x) => `<p class="sheet-row"><span class="tickbox"></span>${g(k, x)}</p>`).join("")}`
          : `<h2>${k(1)}. ${k("Draw lines to join the pairs", "صِل بين كل اثنين بخط")}</h2><div class="join">${gm.items.map((x, i) => `<div><span>${g(k, x.a)} ●</span><span>● ${g(k, turned(gm.items, 0)[i].b)}</span></div>`).join("")}</div>`;
        return `<div class="learn-actions no-print" style="margin:0 0 14px">${printButton(k)}</div><div class="sheet"><div class="sheet-head"><img src="assets/icon-512.png" alt=""><span>${k(`${SCHOOL.name.en} · Level ${d.n} · ${unit.title.en}`, `${SCHOOL.name.ar} · المستوى ${d.n} · ${unit.title.ar}`)}</span></div>${nameLine(k)}${task}
          <h2>${k(2)}. ${older(d) ? k("Explain each term in your own words", "اشرح كل مصطلح بكلماتك") : k("Colour the words, then say them", "لوّن الكلمات ثم انطقها")}</h2><div class="trace ${older(d) ? "terms" : ""}">${(lesson.letters || []).map((x) => `<div><span lang="ar" dir="rtl">${[...new Set(formsOf(x))].join(" ")}</span></div>`).join("")}${lesson.words.map((w) => `<div><span lang="ar" dir="rtl">${esc(w.ar)}</span>${ar ? "" : `<small>${esc(w.en)}</small>`}</div>`).join("")}</div>
          <h2>${k(3)}. ${older(d) ? k("Write your view and support it", "اكتب رأيك وادعمه بدليل") : k("Draw or write", "ارسم أو اكتب")}</h2><p>${g(k, lesson.talk)}</p><div class="draw-box"></div>${lesson.explain ? `<div class="sheet-assess"><h2>${k(4)}. ${k("Assessment", "التقويم")}</h2>${assessment(lesson.explain, k, ar, true)}</div>` : ""}</div>`;
      }, bind: bindPrint,
    });
  }
  /** The game on paper: solved, or as a task to fill in. */
  function gameOnPaper(gm, k, solved, index) {
    const line = (a, b) => `<li>${a} <b class="filled">${b}</b></li>`, prompt = gm.prompt ? `<p>${g(k, gm.prompt)}</p>` : "";
    if (gm.type === "tf") return `<ul>${gm.items.map((x) => solved ? line(g(k, x.text), x.answer ? "✓" : "✗") : `<li>${g(k, x.text)} <span class="mark-gap">(&emsp;)</span></li>`).join("")}</ul>`;
    if (gm.type === "sort") return solved ? gm.bins.map((b, i) => `<p style="margin:8px 0 0"><b>${g(k, b)}</b></p><ul>${gm.items.filter((x) => x.bin === i).map((x) => `<li>${g(k, x.text)}</li>`).join("")}</ul>`).join("")
      : `<p class="word-bank">${turned(gm.items, index).map((x) => `<span>${g(k, x.text)}</span>`).join("")}</p><div class="baskets">${gm.bins.map((b) => `<div><b>${g(k, b)}</b></div>`).join("")}</div>`;
    if (gm.type === "order") return prompt + (solved ? `<ol>${gm.items.map((x) => `<li>${g(k, x)}</li>`).join("")}</ol>` : jumbled(gm.items).map((x) => `<p class="sheet-row"><span class="tickbox"></span>${g(k, x)}</p>`).join(""));
    return prompt + (solved ? table([], gm.items.map((x) => [g(k, x.a), g(k, x.b)])) : `<div class="join">${gm.items.map((x, i) => `<div><span>${g(k, x.a)} ●</span><span>● ${g(k, turned(gm.items, 0)[i].b)}</span></div>`).join("")}</div>`);
  }
  /** The lesson as a handout. What a tap reveals on screen is printed openly: card meanings, model answers, the solved game. */
  function handout({ d, unit, lesson, index }, k, ar, quote, show) {
    const c = tint(unit);
    return `<article class="handout" style="--c:${c}"><div class="sheet-head"><img src="assets/icon-512.png" alt=""><span>${k(`${SCHOOL.name.en} · Level ${d.n} · ${unit.title.en} · Lesson ${index + 1}`, `${SCHOOL.name.ar} · المستوى ${d.n} · ${unit.title.ar} · الدرس ${index + 1}`)}</span></div>
      <h2 class="handout-title">${g(k, lesson.title)}</h2><div class="stack">${list(k("Today I will", "سأتعلم اليوم أن"), lesson.goals, "target", TINT.blue, k)}
      ${explainBox(lesson, k, ar, quote, c, show.answers)}
      <section class="story-card"><h2>${older(d) ? k("The scene", "المشهد") : k("Story time", "وقت القصة")}</h2><p class="story">${g(k, lesson.story)}</p></section>
      <section><h2>${older(d) ? k("Key terms", "مصطلحات الدرس") : k("Word cards", "بطاقات الكلمات")}</h2><div class="flip-cards">${lesson.words.map((w) => `<div class="flip-card" aria-expanded="${show.cards}"><span class="front" lang="ar" dir="rtl">${esc(w.ar)}</span>${show.cards ? `<span class="behind">${ar ? "" : `<b>${esc(w.en)}</b>`}<small>${g(k, w.hint)}</small></span>` : `<i class="write-line"></i>`}</div>`).join("")}</div></section>
      ${lettersBox(lesson, k)}${list(k("Remember", "تذكّر"), lesson.points, "fav", c, k)}${lesson.explain && !lesson.text ? "" : quote(k, ar)}
      ${box("dice", older(d) ? k("Test your understanding", "اختبر فهمك") : k("Play and learn", "العب وتعلّم"), gameOnPaper(lesson.game, k, show.answers, index), TINT.purple)}
      ${lesson.deep ? box("search", k("Think deeper", "فكّر أعمق"), `<p><b>${g(k, lesson.deep.question)}</b></p>${show.answers ? `<p>${g(k, lesson.deep.answer)}</p>` : `<i class="write-line"></i><i class="write-line"></i>`}`, TINT.teal) : ""}
      ${box("hands", older(d) ? k("Put it into practice", "من العلم إلى العمل") : k("Do it!", "طبّق!"), `<p>${g(k, lesson.activity)}</p>`, TINT.orange)}
      ${box("chat", older(d) ? k("Discuss", "ناقشوا") : k("Talk about it", "تحاوروا"), `<p>${g(k, lesson.talk)}</p>`, TINT.blue)}</div></article>`;
  }
  /** One lesson, its unit or the whole level; `print/all/all` opens with the whole level chosen. */
  async function printView(params) {
    const { n } = params, d = await level(n), whole = params.unit === "all";
    if (!d) return away();
    const unit = whole ? d.units[0] : d.units.find((u) => u.id === params.unit), at = whole ? 0 : Number(params.i) - 1;
    if (!unit?.lessons[at]) return away();
    const show = { cards: true, answers: true }, quotes = new Map();
    let scope = whole ? "level" : "lesson";
    const chosen = () => (scope === "level" ? d.units : [unit]).flatMap((u) => u.lessons.map((lesson, index) => ({ d, unit: u, lesson, index }))).filter((x) => scope !== "lesson" || x.lesson === unit.lessons[at]);
    const prepare = () => Promise.all(chosen().filter((x) => !quotes.has(x.lesson)).map(async (x) => quotes.set(x.lesson, await quoteFor(x.lesson))));
    await prepare();
    return page(SCHOOL, {
      title: (k) => scope === "lesson" ? k("Print the lesson", "طباعة الدرس") : k("Print the lessons", "طباعة الدروس"), back: whole ? `#/${base}/${n}` : `#/${base}/${n}/lesson/${unit.id}/${at + 1}`,
      draw(k, ar) {
        const scopes = [...(whole ? [] : [["lesson", k("This lesson", "هذا الدرس")], ["unit", k("The whole unit", "الوحدة كاملة")]]), ["level", k("The whole level", "المستوى كاملًا")]];
        const option = (key, label) => `<label class="print-option"><input type="checkbox" data-show="${key}" ${show[key] ? "checked" : ""}><span>${label}</span></label>`;
        return `<div class="card no-print print-panel"><b>${k("What should be printed?", "ماذا تريد أن تطبع؟")}</b><div class="chips-row">${scopes.map(([id, label]) => `<button class="chip ${scope === id ? "on" : ""}" data-scope="${id}" aria-pressed="${scope === id}">${label}</button>`).join("")}</div>
          <b>${k("Show what appears on tapping", "إظهار ما يظهر عند الضغط")}</b>${option("cards", k("Meanings of the cards", "معاني البطاقات"))}${option("answers", k("Model answers and the solved game", "الإجابات النموذجية وحل النشاط"))}
          <div>${printButton(k)}</div></div>${chosen().map((x) => handout(x, k, ar, quotes.get(x.lesson), show)).join("")}`;
      },
      bind(root, paint) {
        bindPrint(root);
        root.addEventListener("click", async (e) => { const b = e.target.closest("[data-scope]"); if (!b) return; scope = b.dataset.scope; await prepare(); paint(); $(`[data-scope="${scope}"]`, root)?.focus({ preventScroll: true }); });
        root.addEventListener("change", (e) => { const key = e.target.dataset.show; if (!key) return; show[key] = e.target.checked; paint(); $(`[data-show="${key}"]`, root).focus({ preventScroll: true }); });
      },
    });
  }
  async function paperView({ n }, key = false) {
    const d = await level(n);
    if (!d) return away();
    const choose = d.exam.filter((q) => !q.tf), tf = d.exam.filter((q) => q.tf), mark = 100 / d.exam.length;
    return page(SCHOOL, {
      title: (k) => key ? k(`Answer key: Level ${d.n}`, `نموذج الإجابة: المستوى ${d.n}`) : k(`Final exam: Level ${d.n}`, `الاختبار النهائي: المستوى ${d.n}`), back: `#/${base}/${n}/teacher`,
      draw(k, ar) {
        const L = letters(ar);
        if (key) return `<div class="learn-actions no-print" style="margin:0 0 14px">${printButton(k)}</div><p>${k(`${mark} marks for each question. Total: 100.`, `لكل سؤال ${mark} درجات. المجموع: 100.`)}</p>
          ${table([k("No.", "الرقم"), k("Answer", "الإجابة"), k("Why", "السبب")], [...choose.map((q, i) => [k(i + 1), `<b>${L[turned(q.options, i).indexOf(q.options[0])]}</b> · ${g(k, q.options[0])}`, g(k, q.why)]), ...tf.map((q, i) => [k(choose.length + i + 1), `<b>${q.options[0].en === "True" ? "✓" : "✗"}</b> ${g(k, q.options[0])}`, g(k, q.why)])])}`;
        return `<div class="learn-actions no-print" style="margin:0 0 14px">${printButton(k)}<a class="btn ghost" href="#/${base}/${n}/key">${icon("check")}${k("Answer key", "نموذج الإجابة")}</a></div>
          <div class="sheet"><div class="sheet-head"><img src="assets/icon-512.png" alt=""><span>${k(`${SCHOOL.name.en} · Level ${d.n}: ${d.name.en}`, `${SCHOOL.name.ar} · المستوى ${d.n}: ${d.name.ar}`)}</span><span class="score-box">/ ${k(100)}</span></div>${nameLine(k)}
          <p><b>${older(d) ? k("Say Bismillah, read every option, and take your time.", "قل: بسم الله، واقرأ كل الخيارات، ولا تستعجل.") : k("Say Bismillah and take your time. A teacher may read the questions aloud.", "قل: بسم الله، ولا تستعجل. ويمكن للمعلم أن يقرأ الأسئلة.")}</b></p>
          <h2>${k("Part one: circle the right answer", "القسم الأول: ضع دائرة حول الإجابة الصحيحة")}</h2>${choose.map((q, i) => `<div class="exam-q"><b>${k(i + 1)}. ${g(k, q.question)}</b><div class="exam-options">${turned(q.options, i).map((o, j) => `<span>${L[j]}. ${g(k, o)}</span>`).join("")}</div></div>`).join("")}
          <h2>${k("Part two: write ✓ or ✗", "القسم الثاني: ضع ✓ أو ✗")}</h2>${tf.map((q, i) => `<p class="sheet-row"><span class="tickbox"></span><span>${k(choose.length + i + 1)}. ${g(k, q.question)}</span></p>`).join("")}</div>`;
      }, bind: bindPrint,
    });
  }
  async function practicalView({ n }) {
    const d = await level(n);
    if (!d) return away();
    return page(SCHOOL, {
      title: (k) => k(`Practical assessment: Level ${d.n}`, `التقويم العملي: المستوى ${d.n}`), back: `#/${base}/${n}/teacher`,
      draw: (k) => `<div class="learn-actions no-print" style="margin:0 0 14px">${printButton(k)}</div>${nameLine(k)}
        <p>${older(d) ? k("Talk with one student for about ten minutes, or use a presentation or the level project. Tick one box for each skill: 3 marks for independent, 2 with a little help, 1 for still learning. The total is out of 30.", "حاور طالبًا واحدًا نحو عشر دقائق، أو اعتمد عرضًا أو مشروع المستوى. ضع علامة واحدة لكل مهارة: 3 درجات لمن يؤديها باستقلال، و2 بمساعدة قليلة، و1 لمن ما زال يتعلم. المجموع من 30.") : k("Sit with one child for about five minutes. Keep it warm, like a chat. Tick one box for each skill: 3 marks for alone, 2 with a little help, 1 for still learning. The total is out of 30.", "اجلس مع طفل واحد نحو خمس دقائق في جو ودود كأنها محادثة. ضع علامة واحدة لكل مهارة: 3 درجات لمن يؤديها وحده، و2 بمساعدة قليلة، و1 لمن ما زال يتعلم. المجموع من 30.")}</p>
        ${table([k("Skill", "المهارة"), k("Alone (3)", "وحده (3)"), k("With help (2)", "بمساعدة (2)"), k("Learning (1)", "يتعلم (1)")], d.guide.practical.map((x) => [g(k, x), ...Array(3).fill('<span class="tickbox"></span>')]))}
        <p class="name-line"><span>${k("Total", "المجموع")}: <i></i> / ${k(30)}</span></p><p><b>${older(d) ? k("A strength I noticed in this student", "نقطة قوة لاحظتها في هذا الطالب") : k("Something beautiful I noticed about this child", "شيء جميل لاحظته في هذا الطفل")}:</b></p><div class="draw-box small-box"></div>`,
      bind: bindPrint,
    });
  }

  /** Wide card for the Knowledge page. */
  function card() {
    return `<a class="unit-row level-row school-card" href="#/${base}">${stageSVG(6)}<span class="grow"><b style="font-size:20px">${esc(isAr() ? SCHOOL.name.ar : SCHOOL.name.en)}</b><small>${esc(isAr() ? cfg.card.ar : cfg.card.en)}</small></span>${icon("chevron-right", "flip")}</a>`;
  }
  function routes(route) {
    route(`/${base}`, homeView); route(`/${base}/:n`, levelView); route(`/${base}/:n/lesson/:unit/:i`, lessonView); route(`/${base}/:n/quiz/:unit`, quizView);
    route(`/${base}/:n/certificate`, certificateView); route(`/${base}/:n/teacher`, teacherView); route(`/${base}/:n/plan/:unit/:i`, planView); route(`/${base}/:n/sheet/:unit/:i`, sheetView); route(`/${base}/:n/print/:unit/:i`, printView);
    route(`/${base}/:n/paper`, (p) => paperView(p)); route(`/${base}/:n/key`, (p) => paperView(p, true)); route(`/${base}/:n/practical`, practicalView);
  }
  addEventListener("hashchange", hush);
  return { card, routes };
}
const programmes = SUBJECTS.map(programme);
export const schoolCard = () => programmes[0].card();
export const schoolRoutes = (route) => programmes.forEach((p) => p.routes(route));
