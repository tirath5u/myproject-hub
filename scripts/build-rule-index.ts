// Builds src/data/ed-source-desk/rule-index.json from saved official pages.
// Usage: bun scripts/build-rule-index.ts <folder>
//   <folder>/hb/*.html   2026-27 Handbook pages, named volume__chapter.html as in the page address
//   <folder>/part*.xml   34 CFR parts from the eCFR versioner API
//   <folder>/*.txt       text of the ED FAQ PDFs listed below
// The index keeps headings and word counts only. The site reads the text live from the official page.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { parseChapter } from "../src/lib/handbook-parse";
import { letteredParagraphs, words, type RuleIndex, type RuleSource } from "../src/lib/rule-index";

const dir = process.argv[2];
if (!dir) throw new Error("Give the folder with the saved official pages.");
const AWARD_YEAR = "2026-27";
const HB = "https://fsapartners.ed.gov/knowledge-center/fsa-handbook/2026-2027/";
const PDF = "https://fsapartners.ed.gov/sites/default/files/";
const FAQS: [string, string, string][] = [
  ["FrequentlyAskedQuestionsLoanLimits", "ED FAQ: Loan limits", `${PDF}2026-05/FrequentlyAskedQuestionsLoanLimits.pdf`],
  ["FAQReducingAnnualLoanLimitsLessthanFullTimeEnrollment", "ED FAQ: Reduced annual loan limits (July 2026)", `${PDF}2026-08/FAQReducingAnnualLoanLimitsLessthanFullTimeEnrollment.pdf`],
  ["WorkforcePellFAQs", "ED FAQ: Workforce Pell", `${PDF}2026-10/WorkforcePellFAQs.pdf`],
];
const sources: RuleSource[] = [];
const docs: { s: number; h: string; t: string; p: string }[] = [];
const label = (slug: string) => {
  const [vol, page] = slug.split("__");
  const ch = page.match(/^ch(\d+)/)?.[1];
  const v = vol.match(/^vol(\d+)/)?.[1];
  if (v) return `FSA Handbook ${AWARD_YEAR}, Volume ${v}${ch ? `, Chapter ${ch}` : ""}`;
  if (/verification/.test(vol)) return `Application and Verification Guide ${AWARD_YEAR}${ch ? `, Chapter ${ch}` : ""}`;
  return `FSA Handbook ${AWARD_YEAR}, Appendix${page.match(/^appx-([a-z])/) ? ` ${page.match(/^appx-([a-z])/)![1].toUpperCase()}` : ""}`;
};
for (const f of readdirSync(`${dir}/hb`).sort()) {
  const slug = f.replace(/\.html$/, "");
  const parsed = parseChapter(readFileSync(`${dir}/hb/${f}`, "utf8"));
  const s = sources.push({ kind: "handbook", label: label(slug), url: HB + slug.replace("__", "/") }) - 1;
  const sections = new Map<string, string>();
  // Worked examples can use made-up amounts, so they are never indexed.
  for (const c of parsed.chunks) if (!c.is_example && !c.fictional_amounts) sections.set(c.section_heading, `${sections.get(c.section_heading) ?? ""} ${c.text}`);
  for (const [h, t] of sections) docs.push({ s, h: h === "Introduction" ? parsed.page_title ?? h : h, t, p: h === "Introduction" ? "intro" : "" });
}
const plain = (x: string) => x.replace(/<\/(P|HEAD|FP|HD\d?)>/gi, "\n\n").replace(/<[^>]+>/g, "").replace(/&#x([0-9A-F]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&amp;/g, "&").replace(/[ \t]+/g, " ");
for (const part of [600, 668, 674, 675, 676, 685, 686, 690]) {
  for (const m of readFileSync(`${dir}/part${part}.xml`, "utf8").matchAll(/<DIV8[^>]*N="([^"]+)"[\s\S]*?<\/DIV8>/g)) {
    const sec = m[1].replace(/[^\d.a-z]/g, "");
    const text = plain(m[0]);
    const head = plain(m[0].match(/<HEAD>([\s\S]*?)<\/HEAD>/)?.[1] ?? "").replace(/^\s*§\s*[\d.a-z]+\s*/, "").trim().replace(/\.$/, "");
    if (/\[Reserved\]/i.test(head) || !/^\d+\.\d+[a-z]?$/.test(sec)) continue;
    const s = sources.push({ kind: "cfr", label: `34 CFR ${sec}`, url: `https://www.ecfr.gov/current/title-34/section-${sec}` }) - 1;
    const groups = letteredParagraphs(text);
    if (groups.length < 2) { docs.push({ s, h: head, t: text, p: "" }); continue; }
    for (const g of groups) {
      const sub = g.text.match(/^\([a-z]\)\s+([A-Z][^.\n]{2,80})\./)?.[1];
      docs.push({ s, h: sub ? `${head}: ${sub}` : head, t: g.text, p: g.letter });
    }
  }
}
for (const [f, name, url] of FAQS) {
  const s = sources.push({ kind: "faq", label: name, url }) - 1;
  for (const q of readFileSync(`${dir}/${f}.txt`, "utf8").split(/\n(?=\s*(?:[A-Z]{1,5}-?)?Q?\d{1,2}[.:]\s)/)) {
    const t = q.replace(/\s+/g, " ").trim();
    if (t.length > 80 && t.includes("?")) docs.push({ s, h: `${t.split("?")[0].slice(0, 220)}?`, t, p: "" });
  }
}
const counts = new Map<string, Map<number, number>>();
const d = docs.map((x, i) => {
  const all = words(`${x.h} ${x.t}`);
  for (const w of all) { const m = counts.get(w) ?? new Map<number, number>(); m.set(i, (m.get(i) ?? 0) + 1); counts.set(w, m); }
  return [x.s, x.h, all.length, x.p] as [number, string, number, string];
});
const p: Record<string, string> = {};
for (const [w, m] of [...counts].sort(([a], [b]) => (a < b ? -1 : 1))) {
  let last = 0;
  p[w] = [...m].map(([i, c]) => { const gap = (i - last).toString(36); last = i; return c > 1 ? `${gap}.${c.toString(36)}` : gap; }).join(" ");
}
const index: RuleIndex = { built: process.env.INDEX_DATE ?? new Date().toISOString().slice(0, 10), award_year: AWARD_YEAR, sources, d, p };
const out = JSON.stringify(index);
writeFileSync("src/data/ed-source-desk/rule-index.json", out);
console.log({ sources: sources.length, sections: d.length, words: Object.keys(p).length, kb: Math.round(out.length / 1024) });
