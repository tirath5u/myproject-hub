import { afterEach, describe, expect, test } from "bun:test";
import index from "../../src/data/ed-source-desk/rule-index.json";
import { noticesFor } from "../../src/data/ed-source-desk/notices";
import { savedSection } from "../../src/data/ed-source-desk/saved-regulations";
import { lookup } from "../../src/lib/ed-source-desk.server";
import { startsAt, type RuleIndex } from "../../src/lib/rule-index";

const realFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = realFetch; });
type Answer = { ok: boolean; saved_copy?: boolean; full_text?: string; text?: string; as_of_date?: string; source_unavailable?: boolean; start_here?: { label: string; text: string | null; as_of_note: string | null }[] };

describe("when eCFR refuses the request", () => {
  let asked = 0;
  const refuse = () => {
    asked = 0;
    globalThis.fetch = (async (url: string | URL | Request) => {
      if (String(url).includes("ecfr.gov")) asked++;
      return new Response("Your IP address has been blocked", { status: 403 });
    }) as unknown as typeof fetch;
  };
  test("a question still gets the rule, from the dated saved copy, and eCFR is left alone after that", async () => {
    refuse();
    for (const q of ["what counts for satisfactory academic progress, gpa and pace and max timeframe?", "my school says im failing SAP, can i appeal?", "how long does a first time borrower have to wait for their first loan payment?"]) {
      const r = (await lookup({ q })) as Answer;
      expect([q, r.ok]).toEqual([q, true]);
      expect(r.start_here!.length).toBeGreaterThan(0);
      for (const p of r.start_here!.filter((x) => x.label.startsWith("34 CFR"))) {
        expect(p.text!.length).toBeGreaterThan(50);
        expect(p.as_of_note).toBe("Saved copy of the regulation as of");
      }
    }
    expect(asked).toBeLessThanOrEqual(2);
  }, 30_000);
  test("a section number shows the saved section and its date", async () => {
    refuse();
    const r = (await lookup({ q: "668.34" })) as Answer;
    expect(r).toMatchObject({ ok: true, saved_copy: true, as_of_date: "2026-12-08" });
    expect(r.text).toContain("Satisfactory academic progress policy");
    expect(r.full_text).toBeUndefined();
  }, 30_000);
  test("a section with no saved copy says the source is busy, not that the number is wrong", async () => {
    refuse();
    expect((await lookup({ q: "34 CFR 682.210" })) as Answer).toMatchObject({ ok: false, source_unavailable: true });
  }, 30_000);
});

test("every regulation in the index has a saved copy", async () => {
  for (const s of (index as unknown as RuleIndex).sources.filter((x) => x.kind === "cfr")) expect([s.label, !!(await savedSection(s.label.replace("34 CFR ", "")))]).toEqual([s.label, true]);
});

test("the first-time borrower wait opens at paragraph (5), not at the top of a long section", async () => {
  const text = (await savedSection("685.303"))!.text;
  const part = startsAt("how long does a first time borrower have to wait?", "Processing loan proceeds", text)!;
  expect(part.label).toBe("(5)");
  expect(part.text).toContain("30 days after the first day");
  expect(part.text).not.toContain("\n(6)");
  expect(startsAt("when can a school disburse?", "Processing loan proceeds", text)).toBeNull();
});

test("the loan fee question gives the fee charged now", () => {
  expect(noticesFor("What is the origination fee on a Direct Loan?")[0].quote).toContain("1.057%");
  expect(noticesFor("how much is the loan fee on a parent plus loan")[0].quote).toContain("4.228%");
  for (const q of ["Can a school charge a late fee?", "What tuition and fees count for a direct loan COA?"]) expect(noticesFor(q)).toEqual([]);
});
