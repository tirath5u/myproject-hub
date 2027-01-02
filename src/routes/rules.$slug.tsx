import { createFileRoute, notFound } from "@tanstack/react-router";
import { RULE_QUESTIONS, findRuleQuestion, ruleUrl, type Block } from "@/lib/rule-questions";
import { withHubUtm } from "@/lib/sorLink";
import { AidDateCheck } from "@/components/AidDateCheck";

export const Route = createFileRoute("/rules/$slug")({
  loader: ({ params }) => {
    const rule = findRuleQuestion(params.slug);
    if (!rule) throw notFound();
    return rule;
  },
  head: ({ loaderData: r }) => {
    if (!r) return {};
    const url = ruleUrl(r.slug);
    const jsonLd = {
      "@context": "https://schema.org",
      "@graph": [
        { "@type": "WebPage", "@id": url, url, name: r.title, description: r.description, dateModified: r.reviewedIso },
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: "https://myproduct.life/" },
            { "@type": "ListItem", position: 2, name: "Aid questions", item: "https://myproduct.life/rules" },
            { "@type": "ListItem", position: 3, name: r.question, item: url },
          ],
        },
      ],
    };
    return {
      meta: [
        { title: r.title },
        { name: "description", content: r.description },
        { property: "og:title", content: r.title },
        { property: "og:description", content: r.description },
        { property: "og:url", content: url },
        { property: "og:type", content: "article" },
        { property: "og:image", content: "https://myproduct.life/og-query-reg.png" },
        { property: "og:image:width", content: "1200" },
        { property: "og:image:height", content: "630" },
        { property: "og:image:alt", content: "Query Reg: find a federal student aid rule in its official words" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: r.title },
        { name: "twitter:description", content: r.description },
        { name: "twitter:image", content: "https://myproduct.life/og-query-reg.png" },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [{ type: "application/ld+json", children: JSON.stringify(jsonLd) }],
    };
  },
  component: RulePage,
});

const focus = "outline-none focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-primary";
const link = `font-semibold text-primary underline underline-offset-4 hover:text-[#7a272f] ${focus}`;
const h2 = "text-[24px] leading-[30px] sm:text-[28px] sm:leading-[34px]";
const out = (href: string) => (href.startsWith("https://sor.myproduct.life") ? withHubUtm(href) : href);

function BlockView({ b }: { b: Block }) {
  return (
    <section id={b.id} className="scroll-mt-20">
      <h2 className={h2}>{b.heading}</h2>
      {b.table && (
        <div className="mt-4 overflow-x-auto" tabIndex={0} role="region" aria-label={b.table.caption}>
          <table className="w-full text-left text-[16px] leading-6">
            <caption className="pb-2 text-left text-[15px] text-muted-foreground">{b.table.caption}</caption>
            <thead>
              <tr className="border-b border-[#7c8698]">{b.table.head.map((x) => <th key={x} scope="col" className="py-2 pr-4 font-semibold">{x}</th>)}</tr>
            </thead>
            <tbody>
              {b.table.rows.map((row) => (
                <tr key={row[0]} className="border-b border-border align-top">
                  <th scope="row" className="py-3 pr-4 font-semibold">{row[0]}</th>
                  {row.slice(1).map((x, i) => <td key={i} className="py-3 pr-4">{x}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {b.paragraphs?.map((x) => <p key={x} className="mt-3">{x}</p>)}
      {b.bullets && <ul className="mt-3 list-disc space-y-2 pl-5">{b.bullets.map((x) => <li key={x}>{x}</li>)}</ul>}
      {b.after && <p className="mt-3">{b.after}</p>}
      {b.link && <p className="mt-3"><a href={out(b.link.href)} className={link}>{b.link.label}</a></p>}
    </section>
  );
}

function RulePage() {
  const r = Route.useLoaderData();
  const jumps = r.blocks.filter((b) => b.id);
  return (
    <main className="mx-auto max-w-[760px] px-5 pb-12 pt-10 text-[17px] leading-[27px] sm:px-8 sm:pt-14">
      <nav aria-label="Breadcrumb" className="mb-4 text-[15px]"><a href="/rules" className={link}>All aid questions</a></nav>
      <h1 className="text-[32px] leading-[37px] sm:text-[44px] sm:leading-[49px]">{r.question}</h1>
      <p className="mt-5 text-lg sm:text-xl sm:leading-[31px]">{r.answer}</p>

      {r.dateCheck && <AidDateCheck />}

      {jumps.length > 2 && (
        <nav aria-label="On this page" className="mt-7">
          <p className="font-semibold">On this page</p>
          <ul className="mt-2 space-y-2">{jumps.map((b) => <li key={b.id}><a href={`#${b.id}`} className={link}>{b.heading}</a></li>)}</ul>
        </nav>
      )}

      <section className="mt-8 rounded-lg border border-[#7c8698]" aria-labelledby="official">
        <h2 id="official" className="rounded-t-lg bg-[#faf4f4] px-6 py-4 text-xl">In the official words</h2>
        <div className="space-y-5 px-6 py-5">
          {r.official.map((o) => (
            <figure key={o.cite}>
              <blockquote>{o.text}{/[.;]$|; (and|or)$/.test(o.text) ? "" : "..."}</blockquote>
              <figcaption className="mt-2"><a href={`https://www.ecfr.gov/current/title-34/section-${o.section}`} target="_blank" rel="noopener noreferrer" className={link}>{o.cite}<span className="sr-only"> (opens in a new tab)</span></a></figcaption>
            </figure>
          ))}
        </div>
      </section>

      <div className="mt-10 space-y-10">{r.blocks.map((b) => <BlockView key={b.heading} b={b} />)}</div>

      <section className="mt-12">
        <h2 className={h2}>More aid questions</h2>
        <ul className="mt-3 space-y-2">
          {RULE_QUESTIONS.filter((x) => x.slug !== r.slug).map((x) => <li key={x.slug}><a href={`/rules/${x.slug}`} className={link}>{x.question}</a></li>)}
          <li><a href="/query-reg" className={link}>Search the rules yourself in Query Reg</a></li>
        </ul>
      </section>

      <section className="mt-12 border-t border-border pt-6 text-[15px] leading-6">
        <h2 className="text-lg">Sources</h2>
        <ul className="mt-2 space-y-1">
          {r.sources.map((s) => <li key={s.href}><a href={s.href} target="_blank" rel="noopener noreferrer" className={link}>{s.label}<span className="sr-only"> (opens in a new tab)</span></a></li>)}
        </ul>
        <p className="mt-4 text-muted-foreground">These are the general federal rules, not official guidance or advice about your own aid. Your school makes the final decision. Last checked against the sources <time dateTime={r.reviewedIso}>{r.reviewed}</time>.</p>
      </section>
    </main>
  );
}
