import { useEffect, useRef, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { CreditBar } from "@/components/site/CreditBar";
import { QuestionBox } from "@/components/QuestionBox";
import { holdQuestion } from "@/lib/pendingQuestion";
import { withHubUtm } from "@/lib/sorLink";
import { RULE_QUESTIONS, type Entry } from "@/lib/rule-questions";

const SOR = "https://sor.myproduct.life";
const TITLE = "myproduct.life | Federal student aid rules and loan limits, made easier to use";
const DESC = "Free tools for federal student aid: ask a rules question, see your 2026-27 loan limit when you take fewer credits, and follow new federal notices in plain English.";

export const Route = createFileRoute("/")({
  component: HomePage,
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:url", content: "https://myproduct.life/" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESC },
      { property: "og:image", content: "https://myproduct.life/share-ed.png" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: "Ed the hedgehog in a navy suit, with the words: Get a straight answer about federal student aid" },
      { name: "twitter:image", content: "https://myproduct.life/share-ed.png" },
      { name: "twitter:image:alt", content: "Ed the hedgehog in a navy suit, with the words: Get a straight answer about federal student aid" },
    ],
    links: [{ rel: "canonical", href: "https://myproduct.life/" }],
  }),
});

type Item = { label: string; desc: string; href: string };

export const GUIDES: Item[] = [
  { label: "Aid Rule Watch", desc: "New federal aid notices in plain English", href: `${SOR}/updates` },
  { label: "How the reduction works", desc: "The rule, the steps, and examples", href: `${SOR}/guides/schedule-of-reductions-calculator-2026-27` },
  { label: "2026-27 loan limits", desc: "What changed on July 1, 2026", href: `${SOR}/guides/federal-student-loan-limits-2026-27` },
  { label: "Worked examples", desc: "Real questions with every step of the math", href: `${SOR}/examples` },
];

/** A short list on purpose. Every question page is on /rules; swap these for whatever people need this season. */
const QUESTIONS: Entry[] = [
  ...["when-does-financial-aid-disburse", "how-long-does-a-financial-aid-refund-take", "pell-grant", "withdraw-from-college-financial-aid", "fafsa-verification"].flatMap((s) => RULE_QUESTIONS.filter((r) => r.slug === s)).map((r) => ({ label: r.question, href: `/rules/${r.slug}` })),
  { label: "Will I lose financial aid if I fail a class?", href: `${SOR}/guides/failed-class-student-loan` },
];

const AI_TOOLS: Item[] = [
  { label: "Loan limits in ChatGPT", desc: "Ask about a loan scenario in a chat", href: `${SOR}/mcp-guide` },
  { label: "Connect your own AI app", desc: "Get cited answers inside the AI you use", href: "/mcp" },
  { label: "Public API", desc: "Use the calculator in your own software", href: `${SOR}/api-docs` },
];

/** Newest first. Update this list when something ships. */
export const NEWS: { date: string; iso: string; text: string; href: string }[] = [
  { date: "January 1", iso: "2027-01-01", text: "New answers on payment dates, refunds, withdrawing, FAFSA verification, and the Pell Grant.", href: "https://myproduct.life/rules" },
  { date: "December 23", iso: "2026-12-23", text: "Ask Ed answers questions about reduced loan limits, with the math and the source.", href: `${SOR}/ask` },
  { date: "December 23", iso: "2026-12-23", text: "Ask Regs is now Query Reg, and it searches the whole 2026-27 FSA Handbook.", href: "https://myproduct.life/query-reg" },
  { date: "December 23", iso: "2026-12-23", text: "Aid Rule Watch adds 12 recent federal notices and their deadlines.", href: `${SOR}/updates` },
  { date: "December 22", iso: "2026-12-22", text: "Aid offices can choose the FAQ or Handbook method for a reduced Grad PLUS loan.", href: `${SOR}/changes` },
];

const focus = "outline-none focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-primary";
const text = `font-semibold text-primary underline underline-offset-4 hover:text-[#7a272f] ${focus}`;
const wrap = "mx-auto max-w-[1120px] px-5 sm:px-8";
const h2 = "text-[26px] leading-[31px] sm:text-[32px] sm:leading-[38px]";

const out = (href: string) => (href.startsWith(SOR) ? withHubUtm(href) : href);

function Rows({ items }: { items: Item[] }) {
  return (
    <ul className="mt-5 border-t border-border">
      {items.map((i) => (
        <li key={i.href} className="border-b border-border">
          <a href={out(i.href)} className={`group flex min-h-14 items-center justify-between gap-4 py-3 ${focus}`}>
            <span className="min-w-0">
              <span className="block text-[17px] font-semibold leading-6 group-hover:text-primary">{i.label}</span>
              <span className="block text-[15px] leading-6 text-muted-foreground">{i.desc}</span>
            </span>
            <ArrowRight aria-hidden="true" className="h-5 w-5 shrink-0 text-primary" />
          </a>
        </li>
      ))}
    </ul>
  );
}

function RegsBox() {
  const navigate = useNavigate();
  const box = useRef<HTMLTextAreaElement>(null);
  // Until the page is ready, a click would reload it and lose the question.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return (
    <form
      className="mt-5"
      onSubmit={(e) => {
        e.preventDefault();
        const q = box.current?.value.trim() ?? "";
        if (q.length >= 2) holdQuestion(q);
        void navigate({ to: "/query-reg" });
      }}
    >
      <label htmlFor="regs-q" className="font-semibold">Your question or a section number</label>
      <div className="mt-2 flex flex-col gap-2 sm:flex-row">
        <QuestionBox id="regs-q" ref={box} placeholder=" " className="px-3 py-3 text-[17px] leading-[26px]" />
        <button type="submit" disabled={!ready} className={`h-13 shrink-0 rounded-md bg-primary px-5 text-[17px] font-bold text-primary-foreground hover:bg-[#7a272f] ${focus}`}>Find the rule</button>
      </div>
    </form>
  );
}

function HomePage() {
  return (
    <main className="text-[17px] leading-[27px]">
      <section className={`${wrap} pb-12 pt-10 sm:pb-16 sm:pt-16`}>
        <h1 className="max-w-[20ch] text-[34px] leading-[38px] sm:text-[52px] sm:leading-[56px]">Get a straight answer about federal student aid</h1>
        <p className="mt-5 max-w-[60ch] text-lg sm:text-xl sm:leading-[30px]">
          Free tools for students, families, and financial aid offices. Every answer links to its source.
        </p>

        <div className="mt-9 grid gap-5 md:grid-cols-[5fr_7fr]">
          <div className="grid grid-cols-[1fr_auto] gap-x-3 overflow-hidden rounded-lg bg-[#8fd0f5] text-[#14235a]">
            <div className="py-6 pl-6">
              <h2 className={h2}>Ask Ed</h2>
              <p className="mt-2">Taking fewer credits? Ed explains how that changes your yearly loan limit.</p>
              <p className="mt-5">
                <a href={withHubUtm(`${SOR}/ask`)} className="inline-flex min-h-12 items-center rounded-md bg-[#14235a] px-5 text-[17px] font-bold text-white hover:bg-[#0d1840] outline-none focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#14235a]">Ask Ed</a>
              </p>
            </div>
            <img src="/ed/ed.webp" alt="" width={190} height={235} className="h-40 w-auto self-end pr-3 sm:h-52" />
          </div>
          <div className="rounded-lg border border-[#7c8698] p-6">
            <h2 className={h2}>Query Reg</h2>
            <p className="mt-2 max-w-[56ch]">Search the regulations and the 2026-27 FSA Handbook, from Pell to reduced loan limits. You get the official words and a link to them.</p>
            <RegsBox />
          </div>
        </div>
      </section>

      <section className="bg-[#faf4f4]">
        <div className={`${wrap} py-12 sm:py-16`}>
          <h2 className={h2}>See what fewer credits do to a loan limit</h2>
          <p className="mt-2 max-w-[62ch]">
            For example, a first-year dependent student takes 9 credits each term at a school where 12 is full time. That is 18 of 24 credits for the year.
          </p>
          <div className="mt-6"><CreditBar taken={18} full={24} /></div>
          <p className="mt-5 text-2xl font-extrabold leading-8 tabular-nums sm:text-[32px] sm:leading-10">75% of the yearly limit: $5,500 becomes $4,125</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
            <a href={withHubUtm(`${SOR}/student`)} className={`inline-flex min-h-12 items-center rounded-md bg-primary px-5 text-[17px] font-bold text-primary-foreground hover:bg-[#7a272f] ${focus}`}>Estimate my limit</a>
            <a href={withHubUtm(`${SOR}/calculator`)} className={text}>Staff calculator</a>
            <a href={withHubUtm(`${SOR}/bulk`)} className={text}>Bulk calculator</a>
            <a href={withHubUtm(`${SOR}/`)} className={text}>All calculators</a>
          </div>
        </div>
      </section>

      <section id="questions" className={`${wrap} pt-12 sm:pt-20`}>
        <h2 className={h2}>Common aid questions</h2>
        <ul className="mt-5 grid gap-x-14 border-t border-border md:grid-cols-2">
          {QUESTIONS.map((q) => (
            <li key={q.href} className="border-b border-border">
              <a href={out(q.href)} className={`group flex min-h-14 items-center justify-between gap-4 py-3 ${focus}`}>
                <span className="min-w-0 text-[17px] font-semibold leading-6 group-hover:text-primary">{q.label}</span>
                <ArrowRight aria-hidden="true" className="h-5 w-5 shrink-0 text-primary" />
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-5"><a href="/rules" className={text}>All aid questions</a></p>
      </section>

      <section id="guides" className={`${wrap} grid gap-x-14 gap-y-12 pt-12 sm:pt-20 md:grid-cols-2`}>
        <div>
          <h2 className={h2}>Rules and guides</h2>
          <Rows items={GUIDES} />
        </div>
        <div id="ai-work">
          <h2 className={h2}>Use it with AI or your own software</h2>
          <Rows items={AI_TOOLS} />
        </div>
      </section>

      <section className={`${wrap} pt-12 sm:pt-20`}>
        <h2 className={h2}>What's new</h2>
        <ol className="mt-5 border-t border-border">
          {NEWS.map((n) => (
            <li key={n.text} className="border-b border-border">
              <a href={withHubUtm(n.href)} className={`group grid gap-x-6 py-4 sm:grid-cols-[9rem_1fr] ${focus}`}>
                <time dateTime={n.iso} className="text-[15px] text-muted-foreground">{n.date}</time>
                <span className="font-semibold leading-6 group-hover:text-primary">{n.text}</span>
              </a>
            </li>
          ))}
        </ol>
      </section>

      <section id="about" className={`${wrap} pt-12 sm:pt-20`}>
        <h2 className={h2}>Who makes this</h2>
        <p className="mt-3 max-w-[66ch]">
          Tirath Chhatriwala is a product manager who has worked in education technology and federal student aid for more than 14 years.
          This is an independent project. It is not affiliated with the U.S. Department of Education.
        </p>
        <p className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
          <a href={withHubUtm(`${SOR}/about`)} className={text}>About the project</a>
          <a href={withHubUtm(`${SOR}/work`)} className={text}>Case studies</a>
          <a href="https://www.linkedin.com/in/tirath-c-7228b814/" className={text}>LinkedIn</a>
          <a href="https://github.com/tirath5u" className={text}>GitHub</a>
        </p>
      </section>
    </main>
  );
}
