// How Quran text is drawn. "madinah" pairs the King Fahd Complex's Hafs font with the Complex's own text (data/quran_hafs.txt);
// "system" draws the AlQuran Cloud text in the device's Arabic font. Font and text stay paired: the two editions encode
// sukun, tanween and pause marks differently.
import { KA, store, modal, esc, t, isAr, $, $$ } from "./core.js";

export const SCRIPTS = [["madinah", "Madinah Mushaf", "مصحف المدينة"], ["system", "Device font", "خط الجهاز"]];
export const quranScript = () => store.get("quranScript", "madinah");
export const arDigits = (n) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);

let hafs = null, pending = null;
/** The Hafs text by "surah:ayah" once text and font are both ready; null when the user chose the device font or it can't load. */
export async function loadHafs() {
  if (quranScript() !== "madinah") return null;
  if (hafs) return hafs;
  pending ??= Promise.all([
    fetch("data/quran_hafs.txt").then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.text(); }),
    document.fonts.load('24px "MASEED Hafs"', "بِسۡمِ").then((faces) => { if (!faces.length) throw new Error("font"); }),
  ]).then(([raw]) => {
    const map = new Map();
    for (const line of raw.split("\n")) {
      const p = line.split("|");
      if (p.length >= 7) map.set(`${p[0]}:${p[1]}`, { s: +p[0], n: +p[1], page: +p[2], juz: +p[3], text: p.slice(6).join("|").trim() });
    }
    return (hafs = map);
  }).catch((error) => { console.warn("Hafs unavailable", error); pending = null; return null; });
  return pending;
}
/** Ayah-end sign: the Hafs font draws U+06DD + digits as the printed medallion. */
export const ayahEnd = (n, isHafs) => isHafs ? `\u06DD${arDigits(n)}` : `﴿${arDigits(n)}﴾`;
export const canvasQuranFont = (size, isHafs) => isHafs ? `${Math.round(size * 1.1)}px "MASEED Hafs"` : `${size}px "Amiri", "Geeza Pro", "Noto Naskh Arabic", serif`;

/** Mushaf style and text size, opened from both readers. */
export function textSheet(onChange) {
  modal(`<h3>${esc(isAr() ? "شكل المصحف" : "Mushaf style")}</h3>
    <div class="seg" data-scripts style="margin:12px 0">${SCRIPTS.map(([id, en, ar]) => `<button data-v="${id}" class="${id === quranScript() ? "on" : ""}">${esc(isAr() ? ar : en)}</button>`).join("")}</div>
    <div class="field"><label>${esc(t("Text size"))}</label><input type="range" min="20" max="44" step="2" value="${store.get("quranSize", 30)}" data-size></div>
    <p class="small muted">${esc(isAr() ? "خط مصحف المدينة ونصّه من مجمع الملك فهد لطباعة المصحف الشريف." : "The Madinah Mushaf font and text are from the King Fahd Complex for the Printing of the Holy Quran.")}</p>`, {
    onMount(m, close) {
      $("[data-scripts]", m).addEventListener("click", (e) => { const b = e.target.closest("[data-v]"); if (b) { store.set("quranScript", b.dataset.v); close(); onChange(); } });
      $("[data-size]", m).addEventListener("input", (e) => { store.set("quranSize", Number(e.target.value)); document.documentElement.style.setProperty("--quran-size", `${e.target.value}px`); });
    },
  });
}

// ---------- Quran quoted inside any other text ----------
/** Base letters only, so spelling marks don't matter. Same rule in design/knowledge/build_knowledge.py. */
const quoteKey = (text) => text.replace(/[^\u0621-\u063a\u0641-\u064a\u0671]/g, "");
export const hafsQuote = (text) => KA.hafs[quoteKey(text)] || null;

/** Draws every verse on the page in the Madinah letters: a whole Arabic block that is a verse, and quotations in ﴿ ﴾. */
function decorate(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), found = [];
  while (walker.nextNode()) {
    const node = walker.currentNode, box = node.parentElement;
    if (!box || node.data.length < 6 || box.closest(".hafs, .hafs-page, .paper, textarea, script, style")) continue;
    if (box.matches(".arabic, .ar, .w") && box.childNodes.length === 1) {
      const verse = hafsQuote(node.data);
      if (verse) { found.push([node, null, verse]); continue; }
    }
    if (node.data.includes("﴿")) found.push([node]);
  }
  for (const [node, , whole] of found) {
    if (whole) { node.data = whole; node.parentElement.classList.add("hafs"); continue; }
    const parts = node.data.split(/(﴿[^﴿﴾]+﴾)/);
    if (!parts.some((p) => p[0] === "﴿" && hafsQuote(p))) continue;
    const out = document.createDocumentFragment();
    for (const p of parts) {
      const verse = p[0] === "﴿" && hafsQuote(p);
      if (!verse) { out.append(p); continue; }
      const span = document.createElement("span");
      span.className = "hafs quoted"; span.lang = "ar"; span.dir = "rtl"; span.textContent = verse;
      out.append("﴿", span, "﴾");
    }
    node.replaceWith(out);
  }
}
/** Keeps doing so for everything shown later: new pages, sheets and lists loaded from the network. */
export async function watchQuotes() {
  if (!(await loadHafs())) return;
  decorate(document.body);
  new MutationObserver((changes) => {
    if (quranScript() !== "madinah") return;
    for (const c of changes) for (const n of c.addedNodes) if (n.nodeType === 1 && n.isConnected) decorate(n);
  }).observe(document.body, { childList: true, subtree: true });
}
/** The ayah's words in the Hafs text when they pair one to one with a list of `count` words; null otherwise. */
export async function hafsWords(surah, ayah, count) {
  const words = (await loadHafs())?.get(`${surah}:${ayah}`)?.text.split(" ").filter((w) => quoteKey(w));
  return words?.length === count ? words : null;
}
