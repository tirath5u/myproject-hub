import { describe, expect, test } from "bun:test";
import index from "../../src/data/ed-source-desk/rule-index.json";
import { asksWhatsNew, noticesFor } from "../../src/data/ed-source-desk/notices";
import { asksGeneralRuleForSelf, detectRefuse } from "../../src/lib/ed-source-desk.server";
import { excerpt } from "../../src/lib/rule-finder.server";
import { paragraphText, searchRules, type RuleIndex } from "../../src/lib/rule-index";

const ix = index as unknown as RuleIndex;
const top = (q: string) => searchRules(ix, q, 3).map((h) => `${h.source.label}${h.paragraph ? `(${h.paragraph})` : ""} ${h.heading}`).join(" | ");

describe("rule search", () => {
  test("finds the section that has the rule", () => {
    expect(top("What is satisfactory academic progress?")).toContain("668.34");
    expect(top("What is the nonfederal share requirement for FSEOG?")).toMatch(/676\.21|Nonfederal Share/);
    expect(top("What is the Repayment Assistance Plan?")).toMatch(/Repayment Assistance|685\.209/);
    expect(top("Do I have to pay back Pell if I drop out?")).toContain("668.22");
    expect(top("Can I get a loan if I am taking 6 credits?")).toContain("Enrollment Status");
    expect(top("What are the verification tracking groups?")).toContain("Verification Tracking Groups");
  });
  test("shows nothing for words the rules do not use", () => {
    expect(searchRules(ix, "zxqv blorple wibble")).toEqual([]);
    expect(searchRules(ix, "best pizza in town")).toEqual([]);
    expect(searchRules(ix, "")).toEqual([]);
    expect(searchRules(ix, "constructor __proto__")).toEqual([]);
  });
  test("covers every 2026-27 volume and keeps no page text", () => {
    for (let v = 1; v <= 9; v++) expect(ix.sources.some((s) => s.label.includes(`Volume ${v}`))).toBe(true);
    expect(ix.d.every((d) => d[1].length < 400)).toBe(true);
    expect(ix.sources.every((s) => /^https:\/\/(fsapartners\.ed\.gov|www\.ecfr\.gov)\//.test(s.url))).toBe(true);
  });
});

describe("general questions a student asks about themselves", () => {
  test("an if-question gets the general rule", () => {
    for (const q of ["if i only take 6 credits do i still get part of my pell grant", "If I drop all my classes do I have to pay back my loans?"]) {
      expect([q, detectRefuse(q), asksGeneralRuleForSelf(q)]).toEqual([q, null, true]);
    }
  });
  test("personal facts and other people are still refused", () => {
    for (const q of ["If my son drops a class do I lose my loan", "if i have an SAI of 1200 can i get my pell", "If I drop out do I repay my loan of $3,000", "Will I get my Pell Grant?"]) expect([q, detectRefuse(q)]).toEqual([q, "student-specific"]);
  });
});

describe("reduced annual loan limits, Volume 8", () => {
  test("covers all seven chapters", () => {
    for (let ch = 1; ch <= 7; ch++) expect(ix.sources.some((s) => s.label.endsWith(`Volume 8, Chapter ${ch}`))).toBe(true);
  });
  test("puts the section that answers the question first", () => {
    const first = (q: string) => { const h = searchRules(ix, q, 1)[0]; return `${h?.source.label} ${h?.heading}`; };
    expect(first("What if the student is less than half time in one term?")).toMatch(/Reduced annual loan limits.*8\. How do the existing awarding and disbursement rules/);
    expect(first("Do I need to return loan funds if a student drops below full time?")).toContain("Effect of Grades and Enrollment Changes");
    expect(first("Does the schedule of reductions apply to clock hour programs?")).toContain("Academic Calendar Programs");
    expect(first("Is the reduction required for nonterm programs?")).toContain("Academic Calendar Programs");
    expect(first("What if a student drops all classes?")).toContain("668.22");
    expect(first("What is the aggregate loan limit for professional students?")).toMatch(/Aggregate Loan Limits.*July 1, 2026|685\.203\(?/);
    expect(top("Which programs count as professional degree programs?")).toMatch(/Annual Loan Limit for Graduate and Professional|685\.102/);
    expect(top("How many days does a school have to report disbursements to COD?")).toMatch(/690\.83|Prompt Disbursement|Internal Reconciliation/);
    expect(top("What happens to my loans if I drop below half time?")).toContain("685.207");
    // From an independent test on 2026-12-23.
    expect(first("if i only take 6 credits instead of full time do i still get part of my pell grant and how is it cut")).toContain("Enrollment Intensity for Term-Based");
    expect(first("my gpa fell below 2.0 and i got put on financial aid warning, can i still get aid next semester or do i have to appeal")).toContain("Financial Aid Warning Status");
    expect(first("why did the school pick me for verification and what happens if my parents dont send their tax papers")).toMatch(/failing to provide documentation|Failure to Submit/);
    expect(first("if i drop all my classes halfway through the semester do i have to pay back my pell grant and loans")).toContain("668.22");
    expect(top("Where is the regulatory authority for reducing Direct Loan annual limits for less-than-full-time enrollment?")).toContain("685.203(m)");
    expect(first("Does Pell get recalculated if enrollment changes?")).toMatch(/Volume [79]/);
  });
  test("everyday wording reaches Volume 8 or ED's FAQ", () => {
    for (const q of ["What is the schedule of reductions?", "How is the reduced loan split between terms?", "Does SOR apply to Parent PLUS?", "Does SOR apply to clock hour programs?", "Is Grad PLUS reduced for less than full time enrollment?", "Does summer count in the reduced annual loan limit?"])
      expect([q, /Volume 8, Chapter 4|Reduced annual loan limits/.test(top(q))]).toEqual([q, true]);
  });
});

describe("the right paragraph", () => {
  const section = "§ 1 Title\n\n(a) First.\n\n(1) One.\n\n(b) Second.\n\n(c) C\n\n(d) D\n\n(e) E\n\n(f) F\n\n(g) G\n\n(h) Credit balance.\n\n(i) no later than 14 days\n\n(j) J";
  test("keeps the list under (h) with (h)", () => {
    expect(paragraphText(section, "h")).toContain("14 days");
    expect(paragraphText(section, "a")).toBe("(a) First.\n\n(1) One.");
    expect(paragraphText(section, "z")).toBeNull();
  });
  test("never cuts a line in half", () => {
    expect(excerpt("a".repeat(60) + "\n" + "b".repeat(60), 100)).toEqual({ text: "a".repeat(60), shortened: true });
  });
});

describe("notices and new rules", () => {
  test("the 2026-27 Pell amount comes from the official letter, for that year only", () => {
    expect(noticesFor("What is the maximum Pell Grant for 2026-27?")[0]?.quote).toContain("$7,395");
    for (const q of ["What is the lifetime limit on Pell Grants?", "Maximum Pell Grant for 2025-26", "maximum pell 2027-28", "How does Pell work?"]) expect([q, noticesFor(q).length]).toEqual([q, 0]);
  });
  test("asks for news", () => {
    expect(asksWhatsNew("What are the latest rules on student loans?")).toBe(true);
    expect(asksWhatsNew("What is professional judgment?")).toBe(false);
  });
});

describe("questions from an independent test on 2026-12-25", () => {
  const first = (q: string) => { const h = searchRules(ix, q, 1)[0]; return `${h?.source.label} ${h?.heading}`; };
  test("the section that answers comes first", () => {
    expect(first("What verification items must be verified for applicants selected in the standard verification group V1?")).toContain("Standard Verification Group");
    expect(first("how many years can someone get a pell grant, whats the lifetime limit?")).toContain("Duration of Eligibility");
    expect(first("What are the verification tracking groups V1, V4, and V5 for 2026-27?")).toContain("Verification Tracking Groups");
  });
  test("being picked for verification gets the general rule, but personal details are still refused", () => {
    const q = "my fafsa got picked for verification, what documents do i have to turn in and what happens if i dont?";
    expect(detectRefuse(q)).toBeNull();
    expect(asksGeneralRuleForSelf(q)).toBe(true);
    expect(first(q)).toMatch(/failing to provide documentation|Failure to Submit/);
    for (const no of ["my fafsa got picked for verification and my son is a dependent, what do i do?", "my fafsa was selected for verification, my SAI is 1200, what now?", "Why is my FAFSA wrong?"]) expect([no, detectRefuse(no)]).toEqual([no, "student-specific"]);
  });
});

describe("general questions are not refused", () => {
  test("aid paperwork and general rules pass, personal details do not", () => {
    for (const q of ["Can a school use a tax return transcript or W-2 to verify income?", "How does the FAFSA bring in IRS tax information?", "Can I get Pell if I am enrolled less than half time?"]) expect([q, detectRefuse(q)]).toEqual([q, null]);
    expect(asksGeneralRuleForSelf("Can I get Pell if I am enrolled less than half time?")).toBe(true);
    for (const q of ["Can I get Pell if my SAI is 2500?", "Can I deduct tuition on my tax return?", "Will I get aid if my daughter transfers?", "Can I get a loan if my SSN is 123-45-6789?"]) expect([q, detectRefuse(q) !== null]).toEqual([q, true]);
  });
});
