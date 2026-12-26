// Official notices that answer a common question the Handbook and the regulations do not.
// Every quote was read on the linked page on the "checked" date. Check them again when ED posts an update.
export type Notice = { match: RegExp; not?: RegExp; label: string; title: string; quote: string; url: string; date: string; checked: string };
const LIB = "https://fsapartners.ed.gov/knowledge-center/library/";
export const NOTICES: Notice[] = [
  {
    match: /\bpell\b.*\b(maximum|minimum|max|min|largest)\b|\b(maximum|minimum|max|min|largest)\b.*\bpell\b|\bhow much (is|are)\b[^?]*\bpell( grants?)?( (this year|for 2026-27|in 2026-27))?\s*\??$/i,
    not: /lifetime|formula|how many (terms|years)|semesters|number of|eligible for (the )?(max|min)|202[0-57-9]-\d\d|2025|example/i,
    label: "Dear Colleague Letter GEN-26-01", title: "2026-27 Pell Grant maximum and minimum award amounts",
    quote: "for the 2026–27 award year, the maximum Pell Grant award remains fixed at $7,395. This situation could change at any time pending further action by Congress.",
    url: `${LIB}dear-colleague-letters/2026-01-30/2026-27-federal-pell-grant-maximum-and-minimum-award-amounts`, date: "2026-01-30", checked: "2026-12-23",
  },
  {
    match: /professional[^?]*\b(degree|program|student)s?\b[^?]*\b(count|list|qualif|which|considered|defin|mean)|\b(which|what)\b[^?]*\b(programs?|degrees?)\b[^?]*\bprofessional\b/i,
    label: "Electronic Announcement GENERAL-26-42", title: "Update to List of Professional Degree Programs Due to Court Order (Updated Oct. 30, 2026)",
    quote: "", url: `${LIB}electronic-announcements/2026-06-29/update-list-professional-degree-programs-due-court-order-updated-oct-30-2026`, date: "2026-10-30", checked: "2026-12-23",
  },
  {
    match: /school[^?]*\b(set|lower|own)\b[^?]*\b(loan )?limits?\b|\bprogram[- ]level\b[^?]*\blimits?\b/i,
    label: "Dear Colleague Letter GEN-26-02", title: "Implementing the new institutional authority to set program-level federal student loan limits",
    quote: "", url: `${LIB}dear-colleague-letters/2026-06-26/implementing-new-institutional-authority-set-program-level-federal-student-loan-limits`, date: "2026-06-26", checked: "2026-12-23",
  },
  {
    match: /\bdrugs?\b[^?]*\b(convict\w*|charge\w*|offen[sc]e|possession|felony|record)\b|\bconvict\w*[^?]*\bdrugs?\b|\bfelon(s|y|ies)?\b[^?]*\baid\b|\bselective service\b/i,
    label: "Dear Colleague Letter GEN-21-04", title: "Removal of Selective Service and drug conviction requirements for Title IV eligibility",
    quote: "failing to register with the Selective Service or having a drug conviction while receiving federal Title IV aid will no longer impact a student’s Title IV aid eligibility.",
    url: `${LIB}dear-colleague-letters/2021-06-11/early-implementation-fafsa-simplification-acts-removal-selective-service-and-drug-conviction-requirements-title-iv-eligibility`, date: "2021-06-11", checked: "2026-12-26",
  },
  {
    match: /\b(origination|loan) fees?\b|\bfees?\b[^?]*\b(direct|plus|student|unsub\w*|sub\w*) loans?\b/i,
    not: /late|collection|tuition|20(1\d|2[0-5])\b/i,
    label: "Electronic Announcement GENERAL-26-28", title: "FY27 Sequester-Required Changes to the Title IV Student Aid Programs",
    quote: "for all loans where the first disbursement is made on or after Oct. 1, 2020, and before Oct. 1, 2027, the loan fees are as follows:\n1.057% for Direct Subsidized Loans and Direct Unsubsidized Loans.\n4.228% for Direct PLUS Loans (for both parent borrowers and graduate and professional student borrowers).",
    url: `${LIB}electronic-announcements/2026-05-13/fy27-sequester-required-changes-title-iv-student-aid-programs`, date: "2026-05-13", checked: "2026-12-26",
  },
  {
    match: /\brepayment assistance plan\b|\brap (plan|payment)/i,
    label: "Federal Register, May 1, 2026 (91 FR 23768)", title: "Federal Student Loan Program Final Regulations: the Repayment Assistance Plan, effective July 1, 2026",
    quote: "Any Direct Loan borrower may repay under the Repayment Assistance Plan if the borrower has loans eligible for repayment under the plan.",
    url: "https://www.federalregister.gov/documents/2026/05/01/2026-08556/reimagining-and-improving-student-education-federal-student-loan-program-final-regulations", date: "2026-05-01", checked: "2026-12-27",
  },
];
export const noticesFor = (q: string) => NOTICES.filter((n) => n.match.test(q) && !n.not?.test(q));

/** The question asks what is new, not what the rule is. */
export const asksWhatsNew = (q: string) => /\b(latest|newest|recent(ly)?|what'?s new|what changed|new rules?|just (released|announced))\b/i.test(q);
