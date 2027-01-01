import { describe, expect, test } from "bun:test";
import { FOOTER, HUB, NAV } from "../../src/components/site/nav";
import { isForEd } from "../../src/lib/pendingQuestion";
import { NEWS } from "../../src/routes/index";

const all = [...NAV.flatMap((e) => ("href" in e ? [e] : e.sections.flatMap((s) => s.items))), ...FOOTER.flatMap((g) => g.links)];

describe("shared menu", () => {
  test("has the same order as sor.myproduct.life", () => {
    expect(NAV.map((e) => e.label)).toEqual(["Ask Ed", "Query Reg", "Calculators", "Rules and guides", "AI and developers", "About"]);
  });
  test("every address on this site is a real page", () => {
    const here = all.filter((l) => l.href.startsWith(HUB)).map((l) => l.href.slice(HUB.length));
    for (const p of here) expect(["/query-reg", "/mcp", "/rules", "/rules/pell-grant"]).toContain(p);
    for (const l of all) expect(l.href).toMatch(/^https:\/\//);
  });
  test("news is newest first", () => {
    const dates = NEWS.map((n) => n.iso);
    expect([...dates].sort().reverse()).toEqual(dates);
  });
});

describe("which questions Ed can take", () => {
  test("reduced loan limits, not other topics", () => {
    for (const q of ["How is my loan reduced if I take 9 credits?", "What is the schedule of reductions?", "loan limit for less than full time"]) expect([q, isForEd(q)]).toEqual([q, true]);
    for (const q of ["What is satisfactory academic progress?", "Is Pell reduced below half time?", "34 CFR 668.34"]) expect([q, isForEd(q)]).toEqual([q, false]);
  });
});
