/**
 * Short pages that each answer one common federal student aid question, at /rules/<slug>.
 * Every `official.text` must match the saved regulation word for word (tests/unit/rule-questions.test.ts checks it).
 * Addresses never contain a year or a term, so a page keeps its place in search when the text is updated.
 * `reviewBy` is the day the page needs a fresh look even if no rule changed. The daily rule watch reads this file:
 * it reports a page when a source linked here changes, or when `reviewBy` arrives. Then update `reviewed` too.
 */
import { SOR } from "@/components/site/nav";

/** `id` puts the section in the page's jump list and lets other pages link straight to it. `after` follows the bullets. */
export type Block = {
  id?: string;
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  after?: string;
  table?: { caption: string; head: string[]; rows: string[][] };
  link?: { label: string; href: string };
};
export type Topic = "paid" | "change" | "fafsa" | "pell";
export type RuleQuestion = {
  topic: Topic;
  slug: string;
  question: string;
  title: string;
  description: string;
  answer: string;
  /** Shows the "check your dates" box under the answer. */
  dateCheck?: boolean;
  official: { section: string; cite: string; text: string }[];
  blocks: Block[];
  sources: { label: string; href: string }[];
  reviewed: string;
  reviewedIso: string;
  reviewBy: string;
};

const REVIEWED = { reviewed: "December 31, 2026", reviewedIso: "2026-12-31" };
const HB = "https://fsapartners.ed.gov/knowledge-center/fsa-handbook/2026-2027";
const cfr = (s: string) => `https://www.ecfr.gov/current/title-34/section-${s}`;
const DISBURSING = { label: "2026-27 FSA Handbook, Volume 4, Chapter 2: Disbursing Title IV Funds", href: `${HB}/vol4/ch2-disbursing-title-iv-funds` };

export const RULE_QUESTIONS: RuleQuestion[] = [
  {
    topic: "paid",
    slug: "when-does-financial-aid-disburse",
    question: "When does financial aid disburse for spring 2027?",
    title: "Financial Aid Disbursement Dates, Spring 2027: The 10-Day Rule",
    description: "Each school sets its own disbursement dates, but many can't pay federal aid more than 10 days before classes. Enter your first day of classes to see your dates.",
    answer: "Your school picks the date, so there is no single national one. If its terms are about the same length, the earliest it can pay federal aid is 10 days before the first day of classes. Some first-time borrowers wait longer for their loan.",
    dateCheck: true,
    official: [
      { section: "668.164", cite: "34 CFR 668.164(i)(1)(i)", text: "If the student is enrolled in a credit-hour program offered in terms that are substantially equal in length that is not a subscription-based program, 10 days before the first day of classes of a payment period;" },
    ],
    blocks: [
      {
        heading: "Earliest disbursement dates, by when your classes start",
        table: {
          caption: "Schools with terms of about the same length. Your school can pay later than this.",
          head: ["First day of classes", "Earliest federal aid can be paid"],
          rows: [
            ["Monday, January 11, 2027", "January 1, 2027"],
            ["Tuesday, January 19, 2027", "January 9, 2027"],
            ["Monday, January 25, 2027", "January 15, 2027"],
          ],
        },
      },
      {
        heading: "What does disbursement mean?",
        paragraphs: ["It is the day your school credits federal aid to your student account or pays you directly. Most of the time the money goes to your account first. If any is left after your school charges, it comes to you as a refund, which can be days later."],
        link: { label: "How long a refund takes", href: "/rules/how-long-does-a-financial-aid-refund-take" },
      },
      {
        heading: "When is the next disbursement?",
        paragraphs: ["Federal aid is paid one payment period at a time. At a school with regular terms, that means your next payment normally comes with your next term. Some schools split a term's aid into more than one payment, so check your award notice."],
      },
      {
        heading: "First loan ever? You may wait 30 days",
        paragraphs: [
          "If you are in the first year of an undergraduate program and have never had a federal Direct Subsidized or Unsubsidized Loan, your school may have to wait until 30 days after your program's first day to pay that loan.",
          "The 30 days run from the start of your program, not from each term. If you started in the fall, they are usually over by spring. Schools with low loan default rates don't have to make you wait.",
        ],
      },
      {
        heading: "Schools with other calendars",
        bullets: [
          "Terms of different lengths, programs without terms, and clock-hour programs: the later of 10 days before classes start, or the day you finished the last payment period you were paid for.",
          "Subscription-based programs: the later of 10 days before classes start, or the day you finished the credits expected from your earlier terms.",
        ],
      },
      {
        heading: "Why your aid might be late",
        bullets: [
          "You were selected for verification and your school is still waiting for documents.",
          "You are enrolled less than half time. A Direct Loan needs at least half-time enrollment.",
          "Your school chose a later date than the earliest one the rule allows.",
        ],
        link: { label: "What verification asks for", href: "/rules/fafsa-verification" },
      },
      {
        heading: "Can I still get financial aid for spring 2027?",
        paragraphs: ["Maybe. Spring 2027 is covered by the 2026-27 FAFSA form, and the federal deadline is 11:59 p.m. Central time on June 30, 2027. Don't wait for it: your school and state can have earlier deadlines, and some aid runs out. Ask your aid office what is still open."],
        link: { label: "FAFSA deadlines on StudentAid.gov", href: "https://studentaid.gov/apply-for-aid/fafsa/fafsa-deadlines" },
      },
      {
        heading: "How to find your school's disbursement dates",
        paragraphs: ["Your school has to tell you how much federal aid to expect, and how and when it will be paid, before it pays you. Look for that notice in your student portal or email. If you can't find it, ask the aid office: \"What date will my spring aid be credited, and is anything holding it?\""],
      },
    ],
    sources: [
      { label: "34 CFR 668.164: Disbursing funds", href: cfr("668.164") },
      { label: "34 CFR 668.165: Notices and authorizations", href: cfr("668.165") },
      { label: "34 CFR 685.303: Processing loan proceeds (the 30-day wait)", href: cfr("685.303") },
      DISBURSING,
    ],
    reviewed: "January 1, 2027",
    reviewedIso: "2027-01-01",
    reviewBy: "2027-05-01",
  },
  {
    topic: "paid",
    slug: "how-long-does-a-financial-aid-refund-take",
    question: "How long does a financial aid refund take?",
    title: "How Long Does a Financial Aid Refund Take? The 14-Day Rule",
    description: "When federal aid is more than your school charges, your school generally has 14 days to pay you the rest. See when the clock starts, with sample dates.",
    answer: "Your school generally has 14 days to pay you. The clock starts on the first day of class if the extra money was already on your account by then. If it showed up later, the clock starts that day.",
    dateCheck: true,
    official: [
      { section: "668.164", cite: "34 CFR 668.164(h)(2)(i)", text: "Fourteen (14) days after the balance occurred if the credit balance occurred after the first day of class of a payment period; or" },
      { section: "668.164", cite: "34 CFR 668.164(h)(2)(ii)", text: "Fourteen (14) days after the first day of class of a payment period if the credit balance occurred on or before the first day of class of that payment period." },
    ],
    blocks: [
      {
        heading: "When the 14 days end",
        table: {
          caption: "Example: classes start Monday, January 11, 2027.",
          head: ["Extra money appears", "Clock starts", "Pay you by"],
          rows: [
            ["January 8, before classes", "January 11", "January 25"],
            ["January 20, after classes start", "January 20", "February 3"],
          ],
        },
      },
      {
        heading: "What counts as a refund",
        paragraphs: [
          "The rule calls it a credit balance: your federal aid for the term is more than the charges it can pay, such as tuition, fees, and housing and meals you buy from the school.",
          "Example: your charges are $4,000 and your federal aid is $5,500. The extra $1,500 is yours, and the 14-day rule covers it.",
          "The rule is only about federal aid. If the extra comes from a private scholarship or your own payment, your school's policy decides when you get it.",
        ],
      },
      {
        heading: "What your school can and can't do",
        bullets: [
          "It can't make you ask for the money. Paying it on time is the school's job.",
          "It can hold the money for you only if you agreed in writing. You can cancel that, and the school then has 14 days to pay you.",
          "If it holds a check for pickup, it can keep it no more than 21 days after telling you. After that it has to mail it, pay you another way, or return the money.",
          "If the extra comes from a Parent PLUS Loan, it goes to the parent unless the parent agreed to send it to you.",
        ],
      },
      {
        heading: "Need books before the refund arrives?",
        paragraphs: ["If your federal aid could have been paid 10 days before the term and would have left you extra, your school has to give you a way to get your books and supplies by the seventh day of the term. That could be a bookstore voucher. Ask the aid office how it works at your school."],
      },
      {
        heading: "Past the 14 days?",
        paragraphs: ["Ask the student accounts office: \"What date did my federal credit balance appear, and what date was it sent?\" Those two dates tell you if the 14 days have passed. Also check that your bank details are right. If a deposit is rejected, the school may try again, but only for 45 days."],
        link: { label: "Don't need all of it? How to return loan money", href: "/rules/return-student-loan-money" },
      },
      {
        heading: "Does the calendar matter?",
        paragraphs: ["No. The 14 days work the same with semesters, quarters, programs without terms, and clock-hour programs. The clock follows the first day of class in your payment period, which may not be a semester."],
      },
    ],
    sources: [
      { label: "34 CFR 668.164: Disbursing funds", href: cfr("668.164") },
      { label: "34 CFR 668.165: Notices and authorizations", href: cfr("668.165") },
      DISBURSING,
    ],
    ...REVIEWED,
    reviewBy: "2027-07-01",
  },
  {
    topic: "change",
    slug: "withdraw-from-college-financial-aid",
    question: "What happens to my financial aid if I withdraw from college?",
    title: "What Happens to Financial Aid If I Withdraw From College?",
    description: "Leave before more than 60% of the term is done and part of your federal aid goes back. See how schools work it out, who returns it, and what you may owe.",
    answer: "You keep the share of federal aid you earned by the day you left. Leave after more than 60% of the term and you have earned all of it. Leave earlier and the rest has to go back, partly from your school and sometimes partly from you.",
    official: [
      { section: "668.22", cite: "34 CFR 668.22(e)(2)(i)", text: "Equal to the percentage of the payment period or period of enrollment that the student completed (as determined in accordance with paragraph (f) of this section) as of the student's withdrawal date, if this date occurs on or before" },
    ],
    blocks: [
      {
        heading: "How the math works",
        table: {
          caption: "Example: a 110-day term with $3,000 in federal aid.",
          head: ["You leave on", "Term finished", "Aid you earned", "Has to go back"],
          rows: [
            ["Day 33", "30%", "$900", "$2,100"],
            ["Day 55", "50%", "$1,500", "$1,500"],
            ["Day 77", "70%", "$3,000", "$0"],
          ],
        },
        paragraphs: ["Schools leave out breaks of five days or more in a row, such as spring break. This calculation is often called R2T4, short for Return of Title IV Funds."],
      },
      {
        heading: "Who sends the money back",
        bullets: [
          "Your school returns its share first, based on what it charged you. It has 45 days after it determines you withdrew.",
          "You may then owe your school, because aid that had paid your tuition is gone. Its own refund policy decides how much tuition you still owe.",
          "Loan money that is your share is repaid under the normal terms of your loan, not all at once.",
          "Grant money that is your share is reduced: you don't have to return the part that is 50% or less of your grant aid for the term, or a remaining amount of $50 or less.",
        ],
      },
      {
        heading: "Dropping one class is different",
        paragraphs: ["This calculation is for students who stop attending all of their classes. If you drop one class and stay in others, it generally doesn't apply. Your loan or Pell Grant can still change because you have fewer credits. Classes that run for only part of a term have extra rules, so ask before you drop one."],
        link: { label: "See what fewer credits do to a loan limit", href: `${SOR}/student` },
      },
      {
        heading: "If you just stop going",
        paragraphs: ["Tell your school. If it doesn't have to take attendance and you leave without notice, the rule generally uses the middle of the term as your last day. If illness, an accident, or another event outside your control kept you from telling it, the school can use a date tied to that event."],
      },
      {
        heading: "How it works on other calendars",
        bullets: [
          "Semesters, trimesters, and quarters: the school measures one term.",
          "Programs without terms, and terms that aren't standard: the school may measure the payment period or the whole period you enrolled for.",
          "Clock-hour programs: the school uses the hours you were scheduled to finish, not calendar days.",
        ],
      },
      {
        heading: "Ask before you leave",
        bullets: [
          "What date would you use as my withdrawal date?",
          "What percentage of the term will I have finished?",
          "How much would I owe the school, and how much in grants?",
          "Would an approved leave of absence work instead?",
          "When would my loan payments start?",
        ],
        link: { label: "Failed a class instead? What it does to your aid", href: `${SOR}/guides/failed-class-student-loan` },
      },
    ],
    sources: [
      { label: "34 CFR 668.22: When a student withdraws", href: cfr("668.22") },
      { label: "2026-27 FSA Handbook, Volume 5, Chapter 1: Withdrawals and the Return of Title IV Funds", href: `${HB}/vol5/ch1-general-requirements-withdrawals-and-return-title-iv-funds` },
    ],
    ...REVIEWED,
    reviewBy: "2027-07-01",
  },
  {
    topic: "paid",
    slug: "return-student-loan-money",
    question: "Can I return student loan money I don't need?",
    title: "Can You Return Student Loan Money You Don't Need?",
    description: "Yes. Return a federal student loan within 120 days and the fee and interest on that part come off. See who to ask, the deadlines, and what to put in writing.",
    answer: "Yes. If you return federal Direct Loan money within 120 days of when it was paid, that part is treated as canceled, and its loan fee and interest are taken off. After that, it counts as a regular payment.",
    official: [
      { section: "668.165", cite: "34 CFR 668.165(a)(2)(ii)", text: "The student's or parent's right to cancel all or a portion of that loan, loan disbursement, TEACH Grant, or TEACH Grant disbursement and have the loan proceeds or TEACH Grant proceeds returned to the Secretary; and" },
    ],
    blocks: [
      {
        heading: "Who to ask",
        table: {
          caption: "It depends on how long it has been and where the money is now.",
          head: ["Your situation", "Ask", "What happens"],
          rows: [
            ["The school just told you the loan was credited", "Your school", "It must cancel what you ask if you are inside its deadline"],
            ["You missed the school's deadline", "Your school first, then your loan servicer", "The school may cancel it but doesn't have to"],
            ["The money was already sent to you", "Your loan servicer", "You send back the amount you don't want"],
            ["More than 120 days have passed", "Your loan servicer", "It counts as a payment, and the fee and interest stay"],
          ],
        },
        paragraphs: ["Not sure who your servicer is? Log in at StudentAid.gov to see."],
      },
      {
        heading: "The school's deadline",
        paragraphs: ["Your school has to tell you in writing that you can cancel. How long you have depends on whether it asked you to confirm your loan amount first:"],
        bullets: [
          "It asked you to confirm: until the first day of the payment period, or 14 days after the notice, whichever is later.",
          "It did not ask: 30 days from the date of the notice.",
        ],
      },
      {
        heading: "Counting the 120 days",
        paragraphs: ["Count from the day the school paid the loan, not the day you got your refund. A loan paid January 8, 2027 reaches day 120 on May 8, 2027. Don't wait for the last day: federal guidance isn't consistent about whether day 120 itself still counts."],
      },
      {
        heading: "Already paying on another federal loan?",
        paragraphs: ["Put your request in writing. If you have a Direct Loan in repayment, money you send can be treated as a regular payment unless you ask in writing for it to cancel all or part of the new loan."],
      },
      {
        heading: "Before you send it back",
        bullets: [
          "Check that your spring charges are paid. If the school returns loan money that covered tuition, you could owe the school.",
          "Ask if you can borrow it later in the same school year if you turn out to need it.",
          "Keep the written answer. Your school has to tell you in writing what it did with your request.",
        ],
      },
      {
        heading: "Does this cover every loan and calendar?",
        paragraphs: ["It covers federal Direct Loans, including Parent PLUS and Grad PLUS, at schools on any calendar. Private loans follow the lender's contract."],
        link: { label: "When a refund has to reach you", href: "/rules/how-long-does-a-financial-aid-refund-take" },
      },
    ],
    sources: [
      { label: "34 CFR 668.165: Notices and authorizations", href: cfr("668.165") },
      { label: "34 CFR 685.202: Charges on Direct Loans (the 120 days)", href: cfr("685.202") },
      DISBURSING,
    ],
    ...REVIEWED,
    reviewBy: "2027-07-01",
  },
  {
    topic: "fafsa",
    slug: "fafsa-verification",
    question: "What is FAFSA verification, and what do I have to send?",
    title: "FAFSA Verification 2026-27: What to Send and What Happens If You Don't",
    description: "Selected for verification on your 2026-27 FAFSA? See what groups V1, V4, and V5 have to prove, which documents work, and what you lose by missing the deadline.",
    answer: "Verification means your school has to check some of your FAFSA answers before it can finish your aid. What you send depends on your group: V1 is income and family size, V4 is identity, and V5 is both.",
    official: [
      { section: "668.54", cite: "34 CFR 668.54(a)(1)", text: "an institution must require an applicant whose FAFSA information is selected for verification by the Secretary, to verify the information specified by the Secretary pursuant to § 668.56." },
    ],
    blocks: [
      {
        heading: "What each group has to prove",
        table: {
          caption: "2026-27 verification groups. Your aid office can tell you which one you are in.",
          head: ["Group", "What gets checked", "What usually works"],
          rows: [
            ["V1, tax filer", "Income, taxes, certain tax items, and family size", "Tax data sent straight from the IRS, or a signed tax return or IRS transcript, plus a signed family list"],
            ["V1, did not file taxes", "Income from work and family size", "A signed statement with your income sources and amounts (or W-2s), plus a signed family list"],
            ["V4", "Identity", "A valid, unexpired government photo ID"],
            ["V5", "Everything in V1 and V4", "The documents for both"],
          ],
        },
        paragraphs: ["If the IRS sent your tax data straight to your FAFSA, that data already counts as verified. You may still be asked about something else, such as family size or a rollover."],
      },
      {
        heading: "Showing your ID for V4 or V5",
        bullets: [
          "Show it in person at your school.",
          "Use an identity service that meets the federal IAL2 standard, if your school works with one.",
          "If your school decides you can't come in, use a video call with the school, or see a notary in person and send the signed statement.",
          "A college ID or a military ID doesn't count.",
        ],
      },
      {
        heading: "What happens if you don't send it",
        bullets: [
          "Pell Grant: miss the final federal deadline and you lose it for the year. You also have to return any Pell money already paid for that year.",
          "Loans and work-study: your school can't make or pay more Direct Loans, or keep you in a work-study job, once its own deadline passes.",
          "FSEOG grants: you have to repay what you got that year.",
        ],
        paragraphs: ["If you miss your school's deadline, ask anyway. It may still be able to help you until the federal deadline."],
      },
      {
        heading: "Who may not have to do it",
        paragraphs: ["A V1 student who can only get unsubsidized aid, which is the case for many graduate students, generally doesn't have to verify. Your school can still ask for documents if something on your FAFSA looks wrong."],
      },
      {
        heading: "Does the calendar matter?",
        paragraphs: ["No. Verification covers a whole award year (July 1, 2026 to June 30, 2027 for this form), whether your school uses semesters, quarters, clock hours, or no terms."],
      },
      {
        heading: "What to ask your aid office",
        bullets: [
          "Which group am I in, and what exactly do you still need?",
          "What is your deadline?",
          "Did you get what I sent, and is it complete?",
          "Can any of my aid be paid while you review it?",
        ],
        link: { label: "When aid can be paid for spring", href: "/rules/when-does-financial-aid-disburse" },
      },
    ],
    sources: [
      { label: "34 CFR 668.54: Selection for verification", href: cfr("668.54") },
      { label: "34 CFR 668.57: Acceptable documentation", href: cfr("668.57") },
      { label: "34 CFR 668.60: Deadlines and what happens if you miss them", href: cfr("668.60") },
      { label: "Federal Register, November 26, 2025: Information To Be Verified for 2026-2027", href: "https://www.federalregister.gov/documents/2025/11/26/2025-21303/free-application-for-federal-student-aid-fafsa-information-to-be-verified-for-the-2026-2027-award" },
      { label: "2026-27 FSA Handbook, Application and Verification Guide, Chapter 4", href: `${HB}/application-and-verification-guide/ch4-verification-updates-and-corrections` },
    ],
    ...REVIEWED,
    reviewBy: "2027-06-15",
  },
  {
    topic: "pell",
    slug: "pell-grant",
    question: "How does the Pell Grant work?",
    title: "Pell Grant 2026-27: Who Gets It and When You Pay It Back",
    description: "Plain answers on the federal Pell Grant: how much, why you may not qualify, paying it back, graduate students, Workforce Pell, and the lifetime limit.",
    answer: "A Pell Grant is federal money for college that you usually don't pay back. It is mostly for students working on a first bachelor's degree, and the amount depends on your FAFSA and how many credits you take. For 2026-27, the most a student can get for a full year is $7,395.",
    official: [
      { section: "690.6", cite: "34 CFR 690.6(a)", text: "Except as provided in paragraphs (c), (d), and (f) of this section, a student is eligible to receive a Federal Pell Grant for the period of time required to complete his or her first undergraduate baccalaureate course of study." },
      { section: "690.6", cite: "34 CFR 690.6(e)", text: "A student may receive no more than six Scheduled Awards, as determined by the Secretary." },
    ],
    blocks: [
      {
        id: "pay-back",
        heading: "Do you have to pay back a Pell Grant?",
        paragraphs: ["Usually no. You may have to return part of it if:"],
        bullets: [
          "You leave school early. You keep only the share you earned by attending.",
          "You never started a class your grant was based on. Your school has to refigure the grant without it.",
          "A FAFSA correction lowers your grant after it was paid.",
        ],
        after: "If your school says you owe Pell money, act on it. Until you repay it or set up a plan, you can't get more federal aid.",
        link: { label: "What happens to aid if you withdraw", href: "/rules/withdraw-from-college-financial-aid" },
      },
      {
        id: "not-eligible",
        heading: "Why am I not eligible for a Pell Grant?",
        paragraphs: ["Common reasons:"],
        bullets: [
          "Your Student Aid Index (SAI) is too high. For 2026-27, an SAI of $14,790 or more rules out a Pell Grant for almost everyone. That is twice the largest grant. You can also miss out below that number.",
          "You already have a bachelor's degree, or your FAFSA says you do. If that answer is wrong, correct it.",
          "You have used up your lifetime limit.",
          "Your grades or finished credits are below your school's standard.",
          "Your grants and scholarships from other sources cover your full cost of attendance. This rule is new for 2026-27.",
        ],
        link: { label: "Lost aid for grades? How a SAP appeal works", href: `${SOR}/guides/financial-aid-suspension-sap-appeal` },
      },
      {
        id: "how-much",
        heading: "How much Pell Grant can I get if I take fewer credits?",
        table: {
          caption: "Example: a $6,000 full-year grant, at a school where 12 credits is full time. Same credits in fall and spring.",
          head: ["Credits each term", "Share of full time", "Pell for the year"],
          rows: [
            ["12 or more", "100%", "$6,000"],
            ["9", "75%", "$4,500"],
            ["7", "58%", "$3,480"],
            ["6", "50%", "$3,000"],
            ["3", "25%", "$1,500"],
          ],
        },
        paragraphs: ["Your full-year amount comes from your FAFSA. The smallest full-year grant for 2026-27 is $740. You can get a Pell Grant below half time, which isn't true of a federal Direct Loan."],
        link: { label: "Estimate a 2027-28 grant on StudentAid.gov", href: "https://studentaid.gov/aid-estimator/" },
      },
      {
        id: "graduate",
        heading: "Can graduate students get a Pell Grant?",
        table: {
          caption: "By the degree you have or are working on.",
          head: ["Your situation", "Pell Grant?"],
          rows: [
            ["In a master's, doctoral, or professional program", "No"],
            ["Already earned a graduate or professional degree", "No"],
            ["Have a bachelor's, taking a second one", "No"],
            ["Have a bachelor's, in certain teacher certification programs", "Possible, at half time or more"],
            ["Have a bachelor's, in an approved workforce program", "Possible, if you aren't enrolled in or accepted to a graduate program"],
          ],
        },
      },
      {
        id: "workforce",
        heading: "What is Workforce Pell?",
        paragraphs: ["Since July 1, 2026, a Pell Grant can pay for some short job-training programs. A program has to:"],
        bullets: [
          "Run at least 8 weeks but less than 15.",
          "Be 150 to 599 clock hours, or at least 4 but less than 16 semester credits (at least 6 but less than 24 quarter credits).",
          "Be approved by the state's governor and by the U.S. Department of Education.",
        ],
        after: "The FAFSA doesn't ask about this. Fill it out as usual, then ask the school: \"Is this program approved for Workforce Pell?\" These programs qualify for Pell only, not federal student loans, and you can't get two Pell Grants for overlapping programs.",
      },
      {
        id: "lifetime-limit",
        heading: "Is there a lifetime limit?",
        paragraphs: [
          "Yes, the equal of six full-year grants, shown as 600%. A full-year grant uses 100%. If you take fewer credits, you use less.",
          "Example: you have used 533%. You have 67% of one year's grant left. If your full-year grant is $6,000, that is $4,020.",
        ],
      },
      {
        id: "summer",
        heading: "Can I use a Pell Grant in summer?",
        paragraphs: ["Yes, if you still have some of this year's grant left. If you already used all of it, you may be able to get up to half a year's grant more in the same award year. You need to be at least half time for that extra money, and it counts toward your lifetime limit."],
      },
      {
        heading: "Schools with other calendars",
        bullets: [
          "Standard terms: your grant follows your credits, as in the table above.",
          "Other term lengths: it still follows your credits, but full time may be a different number for each term.",
          "Clock-hour programs and programs without terms: you count as full time for Pell. You are paid as you finish each part of the program.",
        ],
      },
    ],
    sources: [
      { label: "34 CFR 690.6: How long you can get a Pell Grant", href: cfr("690.6") },
      { label: "34 CFR 690.5: Grants and scholarships that cover your costs", href: cfr("690.5") },
      { label: "34 CFR 690.67: Extra Pell in the same year", href: cfr("690.67") },
      { label: "34 CFR 690.79: Paying back a Pell Grant", href: cfr("690.79") },
      { label: "34 CFR 690.80: When a grant is refigured", href: cfr("690.80") },
      { label: "34 CFR 690.92: Workforce programs", href: cfr("690.92") },
      { label: "ED letter GEN-26-01: 2026-27 Pell Grant amounts", href: "https://fsapartners.ed.gov/knowledge-center/library/dear-colleague-letters/2026-01-30/2026-27-federal-pell-grant-maximum-and-minimum-award-amounts" },
      { label: "2026-27 FSA Handbook, Volume 7, Chapter 1: Who can get a Pell Grant", href: `${HB}/vol7/ch1-student-eligibility-pell-grants` },
      { label: "2026-27 FSA Handbook, Volume 7, Chapter 2: Calculating Pell Grants", href: `${HB}/vol7/ch2-calculating-pell-grants` },
      { label: "2026-27 FSA Handbook, Volume 7, Chapter 3: Credits and your grant", href: `${HB}/vol7/ch3-pell-grant-enrollment-intensity-and-cost-attendance` },
      { label: "2026-27 FSA Handbook, Volume 7, Chapter 8: Lifetime limit", href: `${HB}/vol7/ch8-pell-grant-lifetime-eligibility-used-leu` },
    ],
    reviewed: "January 1, 2027",
    reviewedIso: "2027-01-01",
    reviewBy: "2027-06-15",
  },
];

export const ruleUrl = (slug: string) => `https://myproduct.life/rules/${slug}`;
export const findRuleQuestion = (slug: string) => RULE_QUESTIONS.find((r) => r.slug === slug);

export type Entry = { label: string; href: string };
const here = (t: Topic): Entry[] => RULE_QUESTIONS.filter((r) => r.topic === t).map((r) => ({ label: r.question, href: `/rules/${r.slug}` }));
const guide = (slug: string, label: string): Entry => ({ label, href: `${SOR}/guides/${slug}` });

/** Every question page on both sites, grouped by what the reader is dealing with. */
export const QUESTION_TOPICS: { heading: string; entries: Entry[] }[] = [
  { heading: "Getting your aid money", entries: here("paid") },
  {
    heading: "If your classes or grades change",
    entries: [
      ...here("change"),
      guide("failed-class-student-loan", "Will I lose financial aid if I fail a class?"),
      guide("financial-aid-suspension-sap-appeal", "I lost my aid because of my grades. How does an appeal work?"),
      guide("less-than-full-time-student-loan-reduction", "Why is my loan smaller when I take fewer credits?"),
      guide("what-is-half-time-enrollment", "What counts as half-time enrollment?"),
    ],
  },
  {
    heading: "How much you can borrow",
    entries: [
      guide("federal-student-loan-limits-2026-27", "What are the 2026-27 federal student loan limits?"),
      guide("graduate-student-loans-2026-27", "What can graduate students borrow in 2026-27?"),
      guide("parent-plus-loan-limits-2026-27", "How much can a parent borrow with a Parent PLUS Loan?"),
      guide("nursing-professional-degree-loan-limits", "Is nursing a professional degree for loan limits?"),
      guide("before-a-private-student-loan", "What should I check before a private student loan?"),
    ],
  },
  {
    // One Pell page with sections, not one page per question. A section moves to its own page only if searches for it hold up.
    heading: "Pell Grant",
    entries: [
      ...here("pell"),
      ...findRuleQuestion("pell-grant")!.blocks.flatMap((b) => (b.id ? [{ label: b.heading, href: `/rules/pell-grant#${b.id}` }] : [])),
    ],
  },
  { heading: "Your FAFSA", entries: here("fafsa") },
  {
    heading: "For financial aid offices",
    entries: [
      guide("schedule-of-reductions-calculator-2026-27", "How does the schedule of reductions work?"),
      guide("sor-calculation-formula", "What is the formula for a reduced loan limit?"),
      guide("fsa-conference-december-2026", "What did ED clarify at the December 2026 conference?"),
    ],
  },
];
