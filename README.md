# MASEED companion website

Static site (plain HTML, CSS and JavaScript modules; no build step, no cookies, no analytics) in English and Arabic,
in the "Dusk & Saffron" palette: sand paper, indigo ink, coral and saffron, with a prayer card whose sky follows the time of day.

| Page | Purpose |
|---|---|
| `app.html` | **The full web app** (see below). Installable from the browser (manifest + offline service worker on HTTPS). |
| `index.html` | Landing page: features, screenshots, links to the app stores and the web app |
| `support.html` | FAQ and contact — use its URL as the App Store **Support URL** |
| `privacy.html` | Privacy policy for the iPhone app, Android app and site — use it as the **Privacy Policy URL** |
| `prayer-times.html` | Old address; redirects to `app.html#/prayer` |

## The web app (`app.html`, `js/app/`)

| Module | Features |
|---|---|
| `prayer.js` | AlAdhan times by city (Open-Meteo geocoding) or rounded location, Automatic method (ISNA in North America…), Hanafi Asr, countdown, per-prayer Adhan / silent / off, 5 Adhan voices with preview, the Adhan while the page is open, monthly timetable, Qibla compass (vibrates on phones when aligned) |
| `quran.js` | Surahs / Juz / Bookmarks, 10 reciters (switch keeps the ayah), reader paged by mushaf page with 5 translations, word by word, tafsir (Ibn Kathir, Muyassar, Sa'di), translation compare, memorise mode (hide words, repeat each ayah), the 604-page Mushaf (swipe like a printed mushaf, recitation follows the page) |
| `duas.js` | 122 duas (Rabbana, Ramadan, 19 topics, feelings, favourites) with real recordings, Hisn al-Muslim (132 chapters, same repairs as the apps), Ruqyah, Tasbih |
| `knowledge.js` | Pillars, Islam & Sunnah, 25 prophets with Muhammad ﷺ first, family tree, caliphs and companions, the ten promised Paradise, Hajj/Umrah/Wudu/Salah/Janazah guides (Tawaf and Sa'i counters, Ihram checklist), New to Islam, Nawawi 40 / Qudsi / hadith collection, 99 Names with recordings |
| `circles.js` | Youth Discussion Circles (`#/circles`): ten two-hour meetings, EN/AR, with a timer; prints a leader's guide, participant's sheet, cards, feedback sheet and a guide to leading. Text: `design/circles`, data: `data/circles.json`. |
| `learn.js` | Islam for Kids (11 units, 48 lessons) and Muslim Teens (5 units, 25 lessons): own EN/AR switch, search, quizzes, stars, certificate, daily plan, lessons and results shared as pictures, lessons printed (`print/<unit>/<n>`, `print/<unit>/all`, `print/all/all`) with the unit quiz and its key. Data: `data/kids_curriculum.json`, `data/teens_curriculum.json` |
| `school.js` | The Good Tree: Islamic studies (`#/school`), Quran (`#/quran-classes`) and Arabic (`#/arabic-classes`), twelve levels each, primary to high school (all ready): lessons with a full explanation and assessment before the story, games, unit quizzes, final exam, certificate, and a teachers' room with printable plans, worksheets, lesson handouts (`print/<unit>/<lesson>`, `print/all/all`: card meanings and answers shown or hidden), practical assessment, exam paper and key. Data: `data/school_<level>.json`, `data/classes_quran_<level>.json`, `data/classes_arabic_<level>.json` |
| `script.js` | Quran script: Madinah Mushaf (`assets/fonts/KFGQPCHafsV30.ttf`, unmodified, with its own text `data/quran_hafs.txt`) or the device font with the AlQuran Cloud text; never mix font and text |
| `tools.js` | Prayer tracker (streaks, qada, fasts), Hijri calendar with events and sunnah fasts, Ramadan suhoor/iftar, Khatmah planner, Zakat calculator, nearby mosques (OpenStreetMap), live Quran radio, settings, about |
| `core.js` | Storage, English/Arabic (reuses the app's `Localizable.xcstrings` translations in `data/ar.json`), cached fetch, audio player, router, share image with the MASEED mark |

Content (`data/content.json`) is exported from the iOS app so both show exactly the same text. After changing content in
`Noor/Content`, regenerate it from the repository root:

```bash
TEST_RUNNER_MASEED_EXPORT=$PWD/website/data/content.json xcodebuild -project Noor.xcodeproj -scheme Noor -destination 'platform=iOS Simulator,name=iPhone 17' test -only-testing:NoorTests/WebContentExport
```

The courses, Hafs text and Hafs font come straight from the iOS app: run `design/courses/sync.sh` after rebuilding them.

Browsers can only play the Adhan while the page is open; the apps use system alarms for that.

## Preview locally

```bash
cd website && python3 -m http.server 8765
```

Then open http://127.0.0.1:8765/app.html.

## Publish (free options)

- **GitHub Pages:** push the repository to GitHub, then Settings → Pages → deploy from branch, folder `/website`
  (or move these files to `/docs`). Your URLs become `https://<user>.github.io/<repo>/app.html`.
- **Netlify / Cloudflare Pages:** drag this `website` folder onto their dashboard; you get an HTTPS URL in a minute.

After publishing, put the store links in `index.html` (the two "Coming soon" buttons, `href="#download"`).
