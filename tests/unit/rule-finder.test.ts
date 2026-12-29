import { describe, expect, test } from "bun:test";
import index from "../../src/data/ed-source-desk/rule-index.json";
import { asksWhatsNew, noticesFor } from "../../src/data/ed-source-desk/notices";
import { asksGeneralRuleForSelf, detectRefuse } from "../../src/lib/ed-source-desk.server";
import { excerpt } from "../../src/lib/rule-finder.server";
import { paragraphText, searchRules, startsAt, type RuleIndex } from "../../src/lib/rule-index";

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
    // The Handbook section states the rule in plain words; the regulation must stay in the list.
    expect(first("What if a student drops all classes?")).toMatch(/668\.22|Volume 5, Chapter 1 Withdrawals/);
    expect(top("What if a student drops all classes?")).toContain("668.22");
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

describe("more everyday questions, 2026-12-26", () => {
  const first = (q: string) => { const h = searchRules(ix, q, 1)[0]; return `${h?.source.label} ${h?.heading} ${h?.paragraph}`; };
  test("the section that answers comes first", () => {
    for (const [q, want] of [
      ["im selected for verification, what now?", "668.60"],
      ["does pell count toward a max number of semesters?", "Duration of Eligibility"],
      ["What is the deadline to return unearned Title IV funds after a student withdraws?", "Time Frame for the Return of Title IV Funds"],
      ["can a student with a bachelor's degree get a pell grant?", "General Eligibility Requirements for Federal Pell Grants"],
      ["how long does a first time borrower have to wait for their first loan payment?", "685.303 Processing loan proceeds b"],
      ["What is the origination fee on a Direct Loan?", "685.202"],
      ["do i have to be a us citizen to get financial aid?", "U.S. Citizenship & Eligible Noncitizens"],
      ["can parents get a plus loan with bad credit?", "Adverse Credit History"],
      ["what is the 150 percent rule for SAP?", "Maximum Timeframe Measure for SAP"],
      ["how fast must a school give me my credit balance refund?", "Paying Title IV Credit Balances"],
      ["what counts as a full academic year?", "Academic Year Definition"],
      ["how long do schools keep student aid records?", "Record Retention Periods"],
      ["how many credits do i need for a direct loan?", "Effects of Enrollment Status on Direct Loan Eligibility"],
      ["Can a student with a bachelor's degree get Workforce Pell?", "Workforce"],
    ]) expect([q, first(q)]).toEqual([q, expect.stringContaining(want)]);
  });
  test("a general can-I question is answered, one with personal facts is not", () => {
    for (const q of ["can i get pell at two schools at the same time?", "Can I get a Pell Grant for a second degree after I graduate?"]) expect([q, detectRefuse(q)]).toEqual([q, null]);
    for (const q of ["Can I get Pell at State if my SAI is 900?", "Can I get $5,000 for summer?", "Can I get aid for my son at two schools?", "Am I eligible?"]) expect([q, detectRefuse(q)]).toEqual([q, "student-specific"]);
  });
  test("a drug conviction question gets the letter that ended the penalty, not the old regulation", () => {
    const q = "can i get aid if i already have a drug conviction?";
    expect(noticesFor(q)[0]?.label).toContain("GEN-21-04");
    expect(searchRules(ix, q, 5).some((h) => /668\.40/.test(h.source.label))).toBe(false);
    expect(noticesFor("does pell count toward a max number of semesters?")).toEqual([]);
  });
});

describe("general questions are not refused", () => {
  test("aid paperwork and general rules pass, personal details do not", () => {
    for (const q of ["Can a school use a tax return transcript or W-2 to verify income?", "How does the FAFSA bring in IRS tax information?", "Can I get Pell if I am enrolled less than half time?"]) expect([q, detectRefuse(q)]).toEqual([q, null]);
    expect(asksGeneralRuleForSelf("Can I get Pell if I am enrolled less than half time?")).toBe(true);
    for (const q of ["Can I get Pell if my SAI is 2500?", "Can I deduct tuition on my tax return?", "Will I get aid if my daughter transfers?", "Can I get a loan if my SSN is 123-45-6789?"]) expect([q, detectRefuse(q) !== null]).toEqual([q, true]);
  });
});

describe("live round 4 questions", () => {
  const first = (q: string) => { const h = searchRules(ix, q, 1)[0]; return `${h?.source.label} ${h?.heading}`; };
  test("the section that answers comes first, and general questions are not refused", () => {
    const right: [string, RegExp][] = [
      ["can i get financial aid if i defaulted on a student loan?", /Resolving Default Status$/],
      ["what is a dependency override?", /Unusual Circumstances$/],
      ["am i independent if i dont live with my parents?", /Student Personal Circumstances/],
      ["can i use a pell grant in the summer?", /Year-Round Pell Grant$/],
      ["what happens to my aid if i stop going to class?", /Volume 5, Chapter 1 Withdrawals$/],
      ["can i get aid for a second bachelors degree?", /Second Baccalaureate Degree$/],
      ["can i get financial aid without a high school diploma?", /Academic Qualifications$/],
      ["does the school have to give me my leftover aid money?", /Title IV Credit Balances$/],
      ["can i cancel a student loan after i get it?", /Direct Loan and TEACH Grant Notification$/],
      ["do i need to sign a new master promissory note every year?", /685\.102 Definitions$/],
      ["does repeating a class count for financial aid?", /Retaking Coursework$/],
      ["can i get aid for online classes?", /Distance Education$/],
      ["how does an outside scholarship affect my aid?", /Other Financial Assistance \(OFA\)$/],
      ["how is a TEACH grant turned into a loan?", /Agreement to Serve or Repay$/],
      ["can grad students get pell grants?", /General Eligibility Requirements for Federal Pell Grants$/],
      ["how many hours can i work on work study?", /Establishing Wage Rates$/],
      ["when does financial aid get paid out?", /Disbursement Timing in Term-Based/],
      ["what is the 60 percent point for r2t4?", /Volume 5, Chapter 1 Withdrawals$/],
      ["can i get aid if i am in jail?", /Confined or Incarcerated Individuals/],
      ["how is the student aid index calculated?", /Student Aid Index \(SAI\) Formulas$/],
      ["can a school refuse to give me a loan?", /Refusing or Reducing a Loan$/],
      ["can dreamers get federal student aid?", /Ineligible Statuses and Documents$/],
      ["can i get two loans in the same year if i change schools?", /Transfers Between Schools$/],
      ["what are the penalties for fafsa fraud?", /Referral of Fraud Cases$/],
      ["how many days does a school have to return funds after a student withdraws?", /Time Frame for the Return of Title IV Funds$/],
    ];
    for (const [q, section] of right) expect([q, detectRefuse(q), section.test(first(q)) || first(q)]).toEqual([q, null, true]);
  });
  test("a named or described person is still refused", () => {
    for (const q of ["My SAI is 3200, how does a scholarship affect my aid?", "What happens to John Smith's aid if he stops going to class?", "how does his gpa affect his aid?", "What happens to my daughter's aid if she drops a class?"])
      expect([q, detectRefuse(q)]).toEqual([q, "student-specific"]);
    for (const q of ["What is the Direct Loan Program's eligibility rule?", "What does Student Aid Index's formula use?"]) expect([q, detectRefuse(q)]).toEqual([q, null]);
  });
  test("a promissory note question opens at that definition", () => {
    const part = startsAt("do i need a new master promissory note every year?", "Definitions", "Loan fee: A fee.\n\nMaster Promissory Note (MPN): (1) A promissory note.\n\n(2) For MPNs.\n\nMobile home: Something else.");
    expect(part?.text).toBe("Master Promissory Note (MPN): (1) A promissory note.\n\n(2) For MPNs.");
  });
});

describe("round 5 questions, students and aid office staff", () => {
  const first = (q: string) => { const h = searchRules(ix, q, 1)[0]; return `${h?.source.label} ${h?.heading}`; };
  test("the section that answers comes first", () => {
    const right: [string, RegExp][] = [
      ["what is a module in r2t4?", /Examples of Using the Six Questions/],
      ["what is an unofficial withdrawal?", /Part 1\u2014Withdrawal Date$/],
      ["what is a cohort default rate?", /Chapter 4 Cohort Default Rates$/],
      ["what is the difference between subsidized and unsubsidized loans?", /General Eligibility$/],
      ["can a student with an overpayment get aid?", /Overpayments for Which the Student Is Responsible$/],
      ["how do i calculate return of title iv funds?", /Steps in a Return of Title IV Aid Calculation/],
      ["what are the steps to do an r2t4?", /Steps in a Return of Title IV Aid Calculation/],
      ["how many times can i change my major and keep aid?", /Quantitative and Qualitative SAP Standards$/],
      ["can i get aid for a certificate program?", /Eligible Program/],
      ["what documents does a verification student need to submit?", /Acceptable Documentation$/],
      ["when do i have to start paying my loans back?", /685\.207 Obligation to repay/],
      ["when does repayment start?", /685\.207 Obligation to repay/],
      ["how do i report a student's death?", /Dies/],
      ["can felons get financial aid?", /Confined or Incarcerated/],
      ["can a school charge a fee to process the fafsa?", /Prohibitions on Charging Fees/],
      ["do i pay taxes on a pell grant?", /IRS Forms 1042/],
      ["can international students get federal aid?", /Noncitizens and Documentation|Ineligible Statuses/],
      ["how do i correct my fafsa?", /Correct/],
      ["can i lose my grant for bad grades?", /SAP Standards/],
      ["can i get a pell grant for a second degree?", /General Eligibility Requirements for Federal Pell/],
      ["do i need to repay a grant if i withdraw?", /Step 10/],
      ["what happens if i get married after filing the fafsa?", /Updating Information|Marital Status/],
      ["is there a statute of limitations on student loans?", /Perkins Litigation/],
      ["can i get aid as a part time student?", /Student Direct Subsidized or Direct Unsubsidized borrower/],
      ["can a student get a loan with less than half time enrollment?", /Student Direct Subsidized or Direct Unsubsidized borrower/],
      ["does child support count as income on the fafsa?", /Child Support Received \(21\)/],
      ["how long can i get pell?", /Duration of Eligibility|Lifetime Eligibility Used$/],
      ["what is an isir?", /Output Documents$/],
      ["what is the c flag on an isir?", /Output Documents$/],
      ["can i use a pell grant for housing?", /Living Expenses/],
      ["how many years can i get subsidized loans?", /Aggregate Loan Limits/],
      ["when must a school disburse pell after receiving funds?", /Three-Day/],
      ["is a graduate student automatically independent?", /School Plans/],
      ["can a school package loans before verification is done?", /Interim Disbursements/i],
      ["what is the nslds?", /NSLDS Financial Aid History$/],
      ["can a student get aid at two schools at once?", /Prohibition on Receiving Two Pell/],
      ["what is cost of attendance made of?", /Cost of Attendance \(Budget\)$/],
      ["can a computer be included in cost of attendance?", /Books, Course Materials/],
      ["how late can a school disburse aid after the student leaves?", /Volume 4, Chapter 2 Late Disbursements$/],
      ["how do i calculate pell for a clock hour program?", /Pell Formula 4/],
      ["what is a borrower based academic year?", /Borrower-Based Academic Year$/],
      ["is a foster youth independent?", /Student Personal Circumstances/],
      ["does a married student need parent info?", /Student Personal Circumstances/],
      ["does a parent without a social security number need to sign the fafsa?", /Contributors with No Social Security Number$/],
      ["which tax year does the 2026-27 fafsa use?", /Federal Tax Information$/],
      ["what is loan proration for graduating seniors?", /Prorating Loan Limits for Remaining Periods/],
      ["can i increase my loan in the spring?", /Increasing the Loan Amount/],
      ["can i get my loans forgiven if my school closes?", /Closed school discharge/],
      ["when do i have to start repaying my loan?", /Obligation to repay: Direct (Uns|S)ubsidized/],
      ["what is exit counseling?", /Volume 8, Chapter 2 Exit Counseling$/],
      ["what is return of title iv funds?", /General Requirements for Withdrawals/],
      ["what is the 60 percent rule?", /Step 2: Percentage/],
      ["can parents borrow if the student is independent?", /Parent PLUS Loans$/],
      ["can i get financial aid while in high school?", /Secondary Enrollment Prohibition$/],
      ["what is a payment period?", /Volume 3, Chapter 1 Payment Periods$/],
      ["what happens if i transfer mid year?", / Transfers Between Schools$/],
      ["what is the interest rate on federal loans?", / Charges for which Direct Loan Program borrowers are responsible$/],
      ["what is a direct plus loan?", / Direct PLUS Loans – General Eligibility$/],
      ["what is an endorser?", / Adverse Credit History$/],
      ["can i get aid for esl classes?", / English as a Second Language Programs$/],
      ["how does marriage affect my aid?", / Student Current Marital Status \(3\)$/],
      ["who is a dependent student?", / Student Personal Circumstances/],
      ["what is considered half time?", / Enrollment Status$/],
      ["what is a post withdrawal disbursement?", / Part 1.Post-Withdrawal Disbursements/],
      ["are assets counted on the fafsa?", / Student Assets \(22\)$/],
      ["can a school give my refund on a debit card?", / Direct Disbursement to the Student or Parent$/],
      ["can i get aid if i already have a bachelors degree?", / General Eligibility Requirements for Federal Pell Grants$/],
      ["what is the difference between cost of attendance and tuition?", / Cost of Attendance \(Budget\)$/],
      ["can i get a pell grant and a loan at the same time?", / Packaging Overview$/],
      ["what is a special circumstance?", / Special Circumstances$/],
      ["what is a correspondence course?", / Correspondence Courses$/],
      ["can i get work study as a grad student?", / Federal Work-Study \(FWS\) Program$/],
      ["what is a school code?", / Colleges \(23\)$/],
      ["who signs the fafsa?", / Signatures$/],
      ["what is consent for tax information?", / Consent and Approval$/],
      ["what is a nonterm program?", / Non-Term Characteristics$/],
      ["how do i apply for financial aid?", / Filling Out the FAFSA Form$/],
      ["what is a clock hour?", / Definition of a Clock Hour$/],
      ["when does my school have to give me my refund?", / Title IV Credit Balances$/],
      ["how much is the pell grant?", / Scheduled Award, Award Year, and Annual Award$/],
      ["what is an fseog grant?", / Federal Supplemental Educational Opportunity Grant \(FSEOG\) Program$/],
      ["can my loan be discharged if my school closes?", / Closed school discharge: Borrower qualification for discharge$/],
      ["what is a deferment?", / Deferment: General$/],
      ["what is forbearance?", / Forbearance: General$/],
      ["how many credits do i need for financial aid?", / Enrollment Status$/],
      ["what is attendance taking?", / Date of Determination at Institutions Required to Take Attendance$/],
      ["what happens if i fail all my classes?", / Part 1.Withdrawal Date$/],
      ["does a gap in enrollment affect my loan?", / Obligation to repay: Direct (Subsidized|Unsubsidized) Loan repayment$/],
      ["what if i made a mistake on my fafsa?", / (Correcting Errors|How to Submit Corrections and Updates)$/],
      ["how long does it take to get my aid?", / Disbursement Timing in Term-Based Programs Using Credit Hours/],
      ["can i get financial aid in prison?", / Confined or Incarcerated Individuals and Prison Education Programs$/],
      ["who counts in my household?", / Family Size \(9\)$/],
      ["can my school deny me aid?", / Refusing To Originate a Loan/],
      ["what is unmet need?", / Packaging Overview$/],
      ["can i get more loans if my parent is denied plus?", / General Guidelines for Determining That a Dependent Student May Receive Addition/],
      ["what is the grad plus loan limit?", / Annual Loan Limits for Direct PLUS Loans$/],
      ["can i get a loan for medical school?", / Annual Loan Limit for Graduate and Professional Students$/],
      ["what if i dont teach after a teach grant?", / Agreement to Serve or Repay$/],
      ["what happens if i default?", / Miscellaneous repayment provisions: Default/],
      ["can i get aid if im less than half time?", / Enrollment Status$/],
      ["does pell have to be paid back?", / Overpayments for Which the Student Is Responsible$/],
      ["what is borrower defense?", / Borrower defense-general$/],
      ["can i get a teach grant?", / Eligibility for TEACH Grants$/],
      ["what is the repayment assistance plan?", / Income-driven repayment plans: (Monthly payment amounts|General)$/],
      ["how do i appeal my financial aid?", / Special Circumstances$/],
      ["do i report my roommate's income?", / Contributors$/],
      ["can i get pell in summer?", / Year-Round Pell Grant$/],
      ["can i pause my loan payments?", / (Deferment|Forbearance): General$/],
      ["how do i return loan money i dont need?", / Direct Loan and TEACH Grant Notification$/],
      ["can loans be forgiven for teachers?", / Teacher loan forgiveness program: (General|Forgiveness amount)$/],
      ["what happens to my loans if i die?", / Discharge of a loan obligation: Death$/],
      ["can i get aid for summer classes?", / Summer Terms, Crossover Payment Periods/],
      ["what is verification?", / Verification, Updates, and Corrections$/],
      ["what if my parents are divorced?", / Who Counts as a Parent on the FAFSA/],
      ["what happens if i withdraw?", / Withdrawals$/],
      ["does my parents income count if im married?", / Student Personal Circumstances \(5\)/],
      ["how many hours can i work in work study?", / Establishing Wage Rates$/],
      ["what is a pell grant?", / General Eligibility Requirements for Federal Pell Grants$/],
      ["what is an fsa id?", / StudentAid\.gov Account Username and Password$/],
      ["do i have to file taxes to get aid?", / Student Tax Filing Status \(19\)$/],
      ["can my parents get a loan for me?", / Parent PLUS Loans$/],
      ["what is a clock hour program?", / Definition of a Clock Hour$/],
      ["can i transfer my aid to another school?", / (Checking the Financial Aid History of Transfer Students|Transfers Between Schools)$/],
      ["can i get aid if i failed a class?", / Quantitative and Qualitative SAP Standards$/],
      ["what happens if i drop below half time?", / Obligation to repay: Direct (Subsidized|Unsubsidized) Loan repayment$/],
      ["do i have to pay my loans while in school?", / Obligation to repay: Direct (Subsidized|Unsubsidized) Loan repayment$/],
      ["how much can i borrow in total?", / Aggregate Loan Limit Overview$/],
      ["can i get aid if i already have a degree?", / (Students Returning for a Second Baccalaureate Degree|General Eligibility Requirements for Federal Pell Grants)$/],
      ["what is an independent student?", / Student Personal Circumstances \(5\)/],
      ["how much can parents borrow?", / Annual Loan Limits for Direct PLUS Loans$/],
      ["what is the grad loan limit?", / Annual Loan Limit for Graduate and Professional Students$/],
      ["can i get aid for a phd?", / Annual Loan Limit for Graduate and Professional Students$/],
      ["what if i am an orphan?", / Student Personal Circumstances \(5\)/],
      ["can i use aid to pay last years balance?", / Paying Prior-Year Charges$/],
      ["how is r2t4 calculated?", / The Steps in a Return of Title IV Aid Calculation/],
      ["can i consolidate parent plus loans?", / Consolidation: Loans eligible for consolidation$/],
      ["how do i add a school to my fafsa?", / Colleges \(23\)$/],
      ["can i get two pell grants?", / Prohibition on Receiving Two Pell Grant Payments for Concurrent Enrollment$/],
      ["how is my sai calculated?", / Student Aid Index \(SAI\) Formulas$/],
      ["what if i have a child?", / Student Personal Circumstances/],
      ["can cost of attendance be increased?", / Adjustments for Special Circumstances$/],
      ["what is loan origination?", / Origination Overview$/],
      ["when does the fafsa open?", / Deadlines$/],
      ["when is my loan disbursed?", / (Timing of Disbursements|Direct Loan Disbursement Requirements)$/],
      ["how fast must a school refund me?", / Title IV Credit Balances$/],
      ["can i decline part of my loan?", / Direct Loan and TEACH Grant Notification$/],
      ["can high school students get financial aid?", / Elementary or Secondary Enrollment Prohibition$/],
      ["i lost my job can i get more aid?", / Special Circumstances$/],
      ["what is satisfactory academic progress?", /Satisfactory Academic Progress \(SAP\)$/],
      ["what is the teach grant?", /Eligibility for TEACH Grants$/],
      ["what is the deadline to submit a fafsa?", /Chapter 1 Deadlines$/],
      ["can i get pell less than half time?", /Enrollment Intensity/],
      ["is it too late to file the fafsa?", /Chapter 1 Deadlines$/],
      ["how is pell calculated for less than full time?", /Enrollment Intensity/],
      ["what is a subsidized loan?", /William D/],
      ["when does a school have to notify me about my loan?", /Direct Loan and TEACH Grant Notification$/],
    ];
    for (const [q, section] of right) expect([q, detectRefuse(q), section.test(first(q)) || first(q)]).toEqual([q, null, true]);
    // Well over a hundred questions, so it needs more than the default five seconds on a busy machine.
  }, 30_000);
  test("Selective Service rules that no longer decide aid are not offered as the answer", () => {
    const q = "is selective service still required for aid?";
    expect(noticesFor(q).some((n) => /GEN-21-04/.test(n.label))).toBe(true);
    expect(searchRules(ix, q, 5).some((h) => /Selective Service registration/.test(h.heading))).toBe(false);
  });
  test("a question the rules do not answer shows nothing", () => {
    expect(searchRules(ix, "what is the difference between a grant and a loan?", 3)).toEqual([]);
  });
  test("a change question with someone's facts is still refused", () => {
    expect(detectRefuse("can i increase my loan? my SAI is 3200")).toBe("student-specific");
    expect(detectRefuse("can i lower my son's loan?")).toBe("student-specific");
    expect(detectRefuse("how much can John Smith borrow?")).toBe("student-specific");
    expect(detectRefuse("how much can Graduate Students borrow?")).toBe(null);
    expect(detectRefuse("does my school have to notify me? my SAI is 3200")).toBe("student-specific");
  });
});

test("asking how much the Pell Grant is shows the official 2026-27 notice", async () => {
  const { noticesFor } = await import("../../src/data/ed-source-desk/notices");
  expect(noticesFor("how much is the pell grant?")[0]?.label).toBe("Dear Colleague Letter GEN-26-01");
  expect(noticesFor("how much is my pell grant reduced if i drop a class?")).toEqual([]);
});
