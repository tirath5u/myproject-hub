// Saves the text of the student aid regulations, for when eCFR does not answer. eCFR text is public domain.
// Usage: bun scripts/save-regulations.ts <folder with part*.xml from the eCFR versioner API> <issue date>
// Run it again, with a new date, whenever the rule index is rebuilt.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { stripXml } from "../src/lib/ed-source-desk.server";
import { SAVED_PARTS } from "../src/data/ed-source-desk/saved-regulations";

const [dir, date] = process.argv.slice(2);
if (!dir || !/^\d{4}-\d{2}-\d{2}$/.test(date ?? "")) throw new Error("Give the folder and the issue date, like 2026-12-08.");
const out = "src/data/ed-source-desk/cfr";
mkdirSync(out, { recursive: true });
for (const part of SAVED_PARTS) {
  const sections: Record<string, { title: string; text: string }> = {};
  for (const m of readFileSync(`${dir}/part${part}.xml`, "utf8").matchAll(/<DIV8[^>]*N="([^"]+)"[\s\S]*?<\/DIV8>/g)) {
    const section = m[1].replace(/[^\d.a-z]/g, "");
    if (/^\d+\.\d+[a-z]?$/.test(section)) sections[section] = { title: stripXml(m[0].match(/<HEAD>([\s\S]*?)<\/HEAD>/)?.[1] ?? `§ ${section}`), text: stripXml(m[0]) };
  }
  writeFileSync(`${out}/${part}.json`, JSON.stringify({ as_of: date, sections }));
  console.log(part, Object.keys(sections).length);
}
