// "For Parents": sourced suggestions by topic, by age and at bedtime, and a way to email the parents' own suggestions.
// Text: design/knowledge/parents.txt, inside data/knowledge_ar.json.
import { KA, esc, icon, isAr, head, nf, $$ } from "./core.js";

const k = (x) => esc(isAr() ? x.ar : x.en), say = (en, ar) => esc(isAr() ? ar : en);
const ICON = { love: "heart", example: "sun", prayer: "mosque", quran: "book", screens: "grid", school: "scroll", roots: "tree", teens: "people", discipline: "check", seasons: "moon", safety: "shield", together: "hands" };
const COLORS = ["#4338a8", "#e2725b", "#2a8c8c", "#a2427a", "#d99a2b", "#6a4fb0"];

async function parentsView() {
  const P = KA.parents;
  const html = `${head("For Parents", "للوالدين", { back: "#/more" })}
    <div class="hero-card row" style="gap:18px"><span class="star">${icon("heart")}</span><p style="margin:0">${k(P.intro)}</p></div>
    <div class="grid" style="--min:220px;margin-top:16px">${P.topics.map((x, i) => `<a class="tile" href="#/parents/${x.id}" style="--c:${COLORS[i % COLORS.length]}"><span class="ico">${icon(ICON[x.id])}</span><div><b>${k(x.title)}</b></div><p>${k(x.summary)}</p></a>`).join("")}</div>
    <h2 class="sec">${k(P.agesTitle)}</h2>
    <div class="grid" style="--min:240px">${P.ages.map((a) => `<div class="card"><span class="badge coral">${k(a.age)}</span><p style="margin:10px 0 0">${k(a.text)}</p></div>`).join("")}</div>
    <h2 class="sec">${k(P.nightTitle)}</h2>
    <div class="card"><ul style="margin:0;padding-inline-start:20px;line-height:1.9">${P.night.map((q) => `<li>${k(q)}</li>`).join("")}</ul></div>
    <h2 class="sec">${say("Your suggestions", "اقتراحاتكم")}</h2>
    <div class="card"><p style="margin-top:0">${say("What works in your home? What should MASEED add for your children? Write to us: your email app opens, and nothing is sent until you press Send.",
    "ما الذي ينجح في بيتكم؟ وما الذي تودّون إضافته لأولادكم في المسيد؟ اكتبوا إلينا: يُفتح تطبيق البريد، ولا يُرسل شيء حتى تضغطوا زر الإرسال.")}</p>
      <a class="btn" data-suggest href="#">${icon("share")}${say("Send a suggestion", "أرسل اقتراحًا")}</a></div>
    <p class="small muted" style="margin-top:16px">${k(P.note)}</p>`;
  return { title: "For Parents", html, mount(root) {
    $$("[data-suggest]", root).forEach((a) => { a.href = `mailto:${["oshar2008", "gmail.com"].join("@")}?subject=${encodeURIComponent("MASEED: a parent's suggestion")}`; });
  } };
}

async function topicView({ id }) {
  const x = KA.parents.topics.find((p) => p.id === id);
  if (!x) return { html: `<div class="empty">404</div>` };
  const e = x.evidence;
  const html = `${head(x.title.en, x.title.ar, { back: "#/parents" })}
    <p class="muted" style="margin-top:-10px">${k(x.summary)}</p>
    <div class="keyverse center"><div class="arabic">${esc(e.arabic)}</div>${isAr() ? "" : `<p>${esc(e.meaning.en)}</p>`}<div class="small muted">${k(e.source)}</div></div>
    <div class="timeline" style="margin-top:18px">${x.tips.map((p, i) => `<div class="step" data-n="${nf(i + 1)}"><div class="card"><b>${k(p.title)}</b><p style="margin:6px 0 0">${k(p.detail)}</p></div></div>`).join("")}</div>
    <div class="grid" style="--min:260px;margin-top:16px"><div class="notice indigo">${icon("calendar")}<div><b>${say("Try this week", "جرّبوا هذا الأسبوع")}</b><br>${k(x.week)}</div></div>
      <div class="notice indigo">${icon("chat")}<div><b>${say("Words to say", "كلمات تقولونها")}</b><br>${k(x.say)}</div></div></div>`;
  return { title: x.title.en, html };
}
export function parentRoutes(route) { route("/parents", parentsView); route("/parents/:id", topicView); }
