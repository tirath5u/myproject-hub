import { describe, expect, test } from "bun:test";
import { savedSection } from "../../src/data/ed-source-desk/saved-regulations";
import { QUESTION_TOPICS, RULE_QUESTIONS } from "../../src/lib/rule-questions";
import { entries } from "../../src/routes/sitemap[.]xml";

const flat = (s: string) => s.replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/\s+/g, " ");

describe("rule question pages", () => {
  test("every official quote is in the saved regulation, word for word", async () => {
    for (const r of RULE_QUESTIONS) for (const o of r.official) {
      const saved = await savedSection(o.section);
      expect([o.cite, flat(saved?.text ?? "").includes(flat(o.text))]).toEqual([o.cite, true]);
    }
  });
  test("titles and descriptions fit a search result and are unique", () => {
    for (const r of RULE_QUESTIONS) {
      expect(r.title.length).toBeLessThanOrEqual(72);
      expect(r.description.length).toBeLessThanOrEqual(165);
    }
    expect(new Set(RULE_QUESTIONS.map((r) => r.title)).size).toBe(RULE_QUESTIONS.length);
  });
  test("each page is in the sitemap and links to real pages here", () => {
    const paths = entries.map((e) => e.path);
    for (const r of RULE_QUESTIONS) {
      expect(paths).toContain(`/rules/${r.slug}`);
      for (const b of r.blocks) if (b.link?.href.startsWith("/")) expect(paths).toContain(b.link.href);
    }
  });
  test("pages can last: no year in the address, a review date after the last check, and a place in the topic list", () => {
    const listed = QUESTION_TOPICS.flatMap((t) => t.entries.map((e) => e.href));
    expect(new Set(listed).size).toBe(listed.length);
    for (const r of RULE_QUESTIONS) {
      expect(r.slug).not.toMatch(/20\d\d/);
      expect(r.reviewBy > r.reviewedIso).toBe(true);
      expect(listed).toContain(`/rules/${r.slug}`);
    }
  });
  test("wording rules: no long dashes, no \"part-time\"", () => {
    const all = JSON.stringify(RULE_QUESTIONS);
    expect(all).not.toMatch(/[\u2013\u2014]/);
    expect(all).not.toMatch(/part[- ]time/i);
  });
  test("sample dates and amounts add up", () => {
    const add = (d: string, n: number) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10);
    expect([add("2027-01-11", -10), add("2027-01-19", -10), add("2027-01-25", -10)]).toEqual(["2027-01-01", "2027-01-09", "2027-01-15"]);
    expect([add("2027-01-11", 14), add("2027-01-20", 14), add("2027-01-08", 120)]).toEqual(["2027-01-25", "2027-02-03", "2027-05-08"]);
    expect([33 / 110, 55 / 110, 77 / 110].map((x) => Math.round(x * 100))).toEqual([30, 50, 70]);
  });
});
