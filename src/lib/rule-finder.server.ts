// Finds the official section that best fits a question, then reads its text live from the official page.
import { asksWhatsNew, noticesFor, type Notice } from "@/data/ed-source-desk/notices";
import { parseChapter } from "@/lib/handbook-parse";
import { paragraphText, searchRules, startsAt, type RuleHit, type RuleIndex } from "@/lib/rule-index";

const WAIT_MS = 6000;
const MAX_EXCERPT = 6000;
export type StartHere = {
  kind: "handbook" | "cfr" | "faq" | "notice"; label: string; heading: string; url: string;
  text: string | null; shortened: boolean; as_of: string | null; as_of_note: string | null;
};
type Page = { sections: Map<string, string>; last_modified: string | null };
const pages = new Map<string, { at: number; page: Promise<Page> }>();

async function readPage(url: string): Promise<Page> {
  const res = await fetch(url, { headers: { "User-Agent": "myproduct.life rule lookup (+https://myproduct.life/query-reg)" }, signal: AbortSignal.timeout(WAIT_MS) });
  if (!res.ok) throw new Error(`${new URL(url).host} returned ${res.status}`);
  const parsed = parseChapter(await res.text());
  const sections = new Map<string, string>();
  for (const c of parsed.chunks) if (!c.is_example && !c.fictional_amounts) sections.set(c.section_heading, `${sections.has(c.section_heading) ? `${sections.get(c.section_heading)}\n` : ""}${c.text}`);
  return { sections, last_modified: parsed.last_modified };
}
function handbookPage(url: string) {
  const hit = pages.get(url);
  if (hit && Date.now() - hit.at < 6 * 60 * 60 * 1000) return hit.page;
  const page = readPage(url);
  pages.set(url, { at: Date.now(), page });
  page.catch(() => pages.delete(url));
  if (pages.size > 20) pages.delete(pages.keys().next().value!);
  return page;
}

/** Cuts at the end of a line, so a table row or sentence is never split. */
export function excerpt(text: string, max = MAX_EXCERPT) {
  const t = text.trim();
  if (t.length <= max) return { text: t, shortened: false };
  const at = t.lastIndexOf("\n", max);
  return { text: t.slice(0, at > max / 2 ? at : max).trimEnd(), shortened: true };
}

export type ReadSection = (section: string) => Promise<{ full_text: string; as_of_date: string; saved_copy?: boolean }>;
async function withText(q: string, hit: RuleHit, readSection: ReadSection): Promise<StartHere> {
  const { source, heading, paragraph } = hit;
  const base: StartHere = {
    kind: source.kind, label: source.kind === "cfr" && paragraph ? `${source.label}(${paragraph})` : source.label,
    heading, url: source.url, text: null, shortened: false, as_of: null, as_of_note: null,
  };
  try {
    if (source.kind === "cfr") {
      const r = await Promise.race([readSection(source.label.replace("34 CFR ", "")), new Promise<never>((_, no) => setTimeout(() => no(new Error("slow")), WAIT_MS))]);
      const t = paragraph ? paragraphText(r.full_text, paragraph) : r.full_text;
      const part = t ? startsAt(q, heading, t) : null;
      const note = r.saved_copy ? "Saved copy of the regulation as of" : "Regulation text as of";
      return t ? { ...base, ...(part ? { label: `${base.label}${part.label}` } : {}), ...excerpt(part?.text ?? t), as_of: r.as_of_date, as_of_note: note } : base;
    }
    if (source.kind === "handbook") {
      const p = await handbookPage(source.url);
      const t = p.sections.get(paragraph === "intro" ? "Introduction" : heading);
      // The page changed since the index was built: link to it rather than show the wrong section.
      return t ? { ...base, ...excerpt(t.startsWith(heading) ? t.slice(heading.length) : t), as_of: p.last_modified, as_of_note: "Handbook page last modified" } : base;
    }
  } catch (e) { console.error("rule text not read", source.url, e); }
  return base;
}
const fromNotice = (n: Notice): StartHere => ({
  kind: "notice", label: n.label, heading: n.title, url: n.url, text: n.quote || null, shortened: false, as_of: n.date, as_of_note: "Notice dated",
});

export async function findRules(q: string, readSection: ReadSection): Promise<StartHere[]> {
  const index = (await import("@/data/ed-source-desk/rule-index.json")).default as unknown as RuleIndex;
  const notices = noticesFor(q).map(fromNotice);
  // "What's new" is answered by the Federal Register and Aid Rule Watch, not by a standing section.
  const hits = asksWhatsNew(q) ? [] : searchRules(index, q, 3);
  return [...notices, ...(await Promise.all(hits.map((h) => withText(q, h, readSection))))].slice(0, 3);
}
