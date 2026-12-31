import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { QUESTION_TOPICS } from "@/lib/rule-questions";
import { withHubUtm } from "@/lib/sorLink";

const URL_RULES = "https://myproduct.life/rules";
const TITLE = "Federal Student Aid Questions, Answered From the Rules";
const DESC = "Plain answers about when aid is paid, refunds, failing or dropping classes, loan limits, and the FAFSA. Each one links to the federal rule behind it.";
const focus = "outline-none focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-primary";

export const Route = createFileRoute("/rules/")({
  component: RulesIndex,
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:url", content: URL_RULES },
      { property: "og:type", content: "website" },
      { property: "og:image", content: "https://myproduct.life/og-query-reg.png" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESC },
    ],
    links: [{ rel: "canonical", href: URL_RULES }],
  }),
});

function RulesIndex() {
  return (
    <main className="mx-auto max-w-[860px] px-5 pb-12 pt-10 text-[17px] leading-[27px] sm:px-8 sm:pt-14">
      <h1 className="text-[32px] leading-[37px] sm:text-[44px] sm:leading-[49px]">Aid questions</h1>
      <p className="mt-5 max-w-[60ch] text-lg sm:text-xl sm:leading-[31px]">Pick what you're dealing with. Each answer links to the federal rule behind it.</p>
      <div className="mt-10 space-y-10">
        {QUESTION_TOPICS.map((t) => (
          <section key={t.heading}>
            <h2 className="text-[24px] leading-[30px] sm:text-[28px] sm:leading-[34px]">{t.heading}</h2>
            <ul className="mt-3 border-t border-border">
              {t.entries.map((e) => (
                <li key={e.href} className="border-b border-border">
                  <a href={e.href.startsWith("/") ? e.href : withHubUtm(e.href)} className={`group flex min-h-13 items-center justify-between gap-4 py-3 font-semibold ${focus}`}>
                    <span className="min-w-0 group-hover:text-primary">{e.label}</span>
                    <ArrowRight aria-hidden="true" className="h-5 w-5 shrink-0 text-primary" />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <p className="mt-10">Don't see yours? <a href="/query-reg" className={`font-semibold text-primary underline underline-offset-4 ${focus}`}>Search the rules in Query Reg</a>.</p>
    </main>
  );
}
