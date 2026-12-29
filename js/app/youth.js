// Islam for Youth: the interactive parts of a lesson (flip cards, fact or myth, what would you do, put in order, missions).
// Content: data/youth_curriculum.json, written by design/youth/build_youth.py. learn.js draws the page around it.
import { store, esc, icon } from "./core.js";

const mix = (n) => { const a = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/** An order that is never already solved. */
const mixed = (n) => { let a; do a = mix(n); while (a.every((x, i) => x === i)); return a; };
export const youthState = (lesson) => ({ flips: new Set(), facts: {}, pick: null, options: mix(lesson.decide.options.length), steps: mixed(lesson.order?.steps.length || 2), placed: 0, miss: null });
const FACT = (k) => k("Fact", "حقيقة"), MYTH = (k) => k("Myth", "خطأ شائع");
/** "The manual": the details of a lesson under headings. */
const guide = (lesson, k, g, section) => section("scroll", k("The manual: details", "الدليل: التفاصيل"), lesson.guide.map((x) => `<h3>${g(x.title)}</h3><ul>${x.points.map((p) => `<li>${icon("check")}<span>${g(p)}</span></li>`).join("")}</ul>`).join(""), "#1f7676", "youth-guide");
/** A kids' lesson's "Did you know?" and "True or not?". On paper (`state` null) the answer is shown or hidden. */
export function kidsExtras({ lesson, k, box, tint, state, answers }) {
  const g = (v) => esc(k(v.en, v.ar)), x = lesson.check, said = state?.said, yes = k("True", "صحيح"), no = k("Not true", "غير صحيح");
  const reply = `<p><b class="filled">${x.fact ? yes : no}.</b> ${g(x.why)}</p>`;
  const body = !state ? (answers ? reply : `<p class="paper-options"><span>☐ ${yes}</span><span>☐ ${no}</span></p>`)
    : `<div class="game-picks">${[[true, yes], [false, no]].map(([v, label]) => `<button class="chip ${said !== undefined && v === x.fact ? "won" : said === v ? "miss" : ""}" data-y="check-${v ? 1 : 0}" ${said !== undefined ? "disabled" : ""}>${label}</button>`).join("")}</div>
      <div role="status">${said !== undefined ? `<p><b class="${said === x.fact ? "good" : "try"}">${said === x.fact ? k("Well done!", "أحسنت!") : k("Now you know:", "والآن تعلّمت:")}</b> ${g(x.why)}</p>` : ""}</div>`;
  return [box("sparkle", k("Did you know?", "هل تعلم؟"), k(lesson.more.en, lesson.more.ar), tint.teal),
    `<section class="learn-box youth-box" style="--c:${tint.purple}"><div class="grow"><h2>${icon("question")}${k("True or not?", "صحيح أم لا؟")}</h2><div class="youth-item"><b>${g(x.text)}</b>${body}</div></div></section>`].join("");
}
const missionsDone = (lesson) => store.get("youthMissions", {})[lesson.id] || [];

/** `state` is null on paper: everything is laid out, with the answers shown or hidden. */
export function youthParts({ lesson, k, c, box, quote, tint, state, answers }) {
  const g = (v) => esc(k(v.en, v.ar)), paper = !state;
  const section = (ic, title, body, color, cls = "") => `<section class="learn-box youth-box ${cls}" style="--c:${color}"><div class="grow"><h2>${icon(ic)}${title}</h2>${body}</div></section>`;
  const ideas = lesson.ideas.map((x, i) => `<section class="learn-box" style="--c:${c}"><span class="game-num">${k(i + 1)}</span><div><h2>${g(x.title)}</h2><p>${g(x.detail)}</p></div></section>`).join("");
  const cards = section("layers", paper ? k("Key words", "كلمات مهمة") : k("Key words: tap to flip", "كلمات مهمة: اضغط لتقلب البطاقة"), paper
    ? lesson.cards.map((x) => `<p><b>${g(x.title)}:</b> ${answers ? g(x.detail) : `<span class="write-line"></span>`}</p>`).join("")
    : `<div class="flip-cards">${lesson.cards.map((x, i) => `<button class="flip-card" data-y="flip-${i}" aria-expanded="${state.flips.has(i)}">${state.flips.has(i) ? `<span class="behind"><b>${g(x.title)}</b><small>${g(x.detail)}</small></span>` : `<span class="front-word">${g(x.title)}</span>`}</button>`).join("")}</div>`, tint.purple);
  const facts = section("question", k("Fact or myth?", "حقيقة أم خطأ شائع؟"), lesson.facts.map((x, i) => {
    const said = paper ? undefined : state.facts[i], done = said !== undefined;
    if (paper) return `<div class="youth-item"><b>${g(x.text)}</b>${answers ? `<p><b class="filled">${x.fact ? FACT(k) : MYTH(k)}.</b> ${g(x.why)}</p>` : `<p class="paper-options"><span>☐ ${FACT(k)}</span><span>☐ ${MYTH(k)}</span></p>`}</div>`;
    return `<div class="youth-item"><b>${g(x.text)}</b><div class="game-picks">${[[true, FACT(k)], [false, MYTH(k)]].map(([v, label]) => `<button class="chip ${done && v === x.fact ? "won" : done && v === said ? "miss" : ""}" data-y="fact-${i}-${v ? 1 : 0}" ${done ? "disabled" : ""}>${label}</button>`).join("")}</div>
      <div role="status">${done ? `<p><b class="${said === x.fact ? "good" : "try"}">${said === x.fact ? k("Right!", "أحسنت!") : k("Now you know:", "والآن تعلّمت:")}</b> ${g(x.why)}</p>` : ""}</div></div>`;
  }).join(""), tint.blue);
  const options = lesson.decide.options, order = paper ? [1, 0, 2] : state.options;
  const decide = section("scales", k("What would you do?", "ماذا ستفعل؟"), `<p><b>${g(lesson.decide.scene)}</b></p><div class="stack">${order.map((i, n) => {
    const o = options[i];
    if (paper) return `<div class="youth-item"><span>☐ ${g(o.text)}</span>${answers ? `<p><small>${o.best ? `<b>${k("Best choice.", "الاختيار الأفضل.")}</b> ` : ""}${g(o.reply)}</small></p>` : ""}</div>`;
    const on = state.pick === i;
    return `<button class="answer ${on ? (o.best ? "right" : "picked") : ""}" data-y="pick-${i}" aria-pressed="${on}"><span class="grow">${g(o.text)}</span>${on && o.best ? icon("check") : ""}</button>${on ? `<div class="feedback ${o.best ? "good" : ""}" role="status"><b>${o.best ? k("A wise choice", "اختيار حكيم") : k("Think again", "فكّر مرة أخرى")}</b><p>${g(o.reply)}</p>${o.best ? "" : `<small class="muted">${k("Try another choice.", "جرّب اختيارًا آخر.")}</small>`}</div>` : ""}`;
  }).join("")}</div>`, tint.orange);
  let game = "";
  if (lesson.order) {
    const steps = lesson.order.steps, title = g(lesson.order.title);
    if (paper) {
      const p = steps.map((_, i) => (i * 2 + 1) % (steps.length + (steps.length % 2 ? 0 : 1))).filter((i) => i < steps.length); steps.forEach((_, i) => { if (!p.includes(i)) p.push(i); });
      game = section("tracker", title, answers ? `<ol>${steps.map((s) => `<li><span>${g(s)}</span></li>`).join("")}</ol>` : p.map((i) => `<div class="sheet-row"><span class="tickbox"></span><span>${g(steps[i])}</span></div>`).join(""), tint.green, "youth-order");
    } else {
      const won = state.placed === steps.length;
      game = section("tracker", title, `<p class="small muted">${won ? "" : k("Tap the steps from first to last.", "اضغط الخطوات من الأولى إلى الأخيرة.")}</p>
        <div class="stack">${steps.slice(0, state.placed).map((s, i) => `<div class="game-row"><span class="game-num">${k(i + 1)}</span><span class="grow">${g(s)}</span><span class="game-ok">${icon("check")}</span></div>`).join("")}
        ${state.steps.filter((i) => i >= state.placed).map((i) => `<button class="answer ${state.miss === i ? "wrong" : ""}" data-y="step-${i}"><span class="grow">${g(steps[i])}</span></button>`).join("")}</div>
        <p class="game-status" role="status">${won ? k("MashaAllah, that's the right order!", "ما شاء الله، هذا هو الترتيب الصحيح!") : state.miss !== null ? k("Not yet. Something comes before it.", "ليس الآن، هناك خطوة قبلها.") : ""}</p>
        ${won ? `<button class="btn ghost sm" data-y="again">${icon("refresh")}${k("Play again", "العب مرة أخرى")}</button>` : ""}`, tint.green, "youth-order");
    }
  }
  const done = paper ? [] : missionsDone(lesson);
  const missions = section("target", k("My mission this week", "مهمتي هذا الأسبوع"), lesson.missions.map((m, i) => paper ? `<div class="sheet-row"><span class="tickbox"></span><span>${g(m)}</span></div>`
    : `<button class="plan-row ${done.includes(i) ? "on" : ""}" data-y="mission-${i}" aria-pressed="${done.includes(i)}"><span class="box">${icon("check")}</span><span><b>${g(m)}</b></span></button>`).join("")
    + (done.length === lesson.missions.length ? `<p role="status"><b class="good">${k("Mission complete. May Allah accept it!", "أنجزت المهمة، تقبّل الله منك!")}</b></p>` : ""), tint.gold);
  return `${ideas}${guide(lesson, k, g, section)}${quote}${cards}${facts}${decide}${game}${missions}
    ${box("person", k("Ask yourself", "اسأل نفسك"), k(lesson.reflect.en, lesson.reflect.ar), tint.purple)}
    ${lesson.note ? box("phone", k("You are not alone", "لست وحدك"), k(lesson.note.en, lesson.note.ar), "#c2453d") : ""}`;
}

/** Handles a tap on one of the parts above; returns the selector to focus after repainting, or null. */
export function youthTap(e, lesson, state) {
  const el = e.target.closest("[data-y]");
  if (!el) return null;
  const [what, a, b] = el.dataset.y.split("-"), i = Number(a);
  if (what === "check") { state.said = a === "1"; return '[data-done]'; }
  if (what === "flip") state.flips.has(i) ? state.flips.delete(i) : state.flips.add(i);
  if (what === "fact") state.facts[i] = b === "1";
  if (what === "pick") state.pick = i;
  if (what === "step") { if (i === state.placed) { state.placed++; state.miss = null; } else state.miss = i; }
  if (what === "again") { state.steps = mixed(lesson.order.steps.length); state.placed = 0; state.miss = null; }
  if (what === "mission") {
    const all = store.get("youthMissions", {}), done = all[lesson.id] || [];
    store.set("youthMissions", { ...all, [lesson.id]: done.includes(i) ? done.filter((x) => x !== i) : [...done, i] });
  }
  if (what === "step" || what === "again") return `[data-y="step-${what === "step" && state.miss !== null ? i : state.steps.find((x) => x >= state.placed)}"], [data-y="again"]`;
  return `[data-y="${el.dataset.y}"]:not([disabled])`;
}
