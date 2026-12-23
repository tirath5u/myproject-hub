import { createFileRoute, Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";

const URL_MCP = "https://myproduct.life/mcp";
const TITLE = "Connect your AI: cited answers on 1098-T and COD schema questions";
const DESCRIPTION =
  "A free, open source tool you add to your own AI app. It answers 1098-T and COD schema questions from official documents and shows its sources.";
const REPO = "https://github.com/tirath5u/higher-ed-compliance-mcp";

const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebPage", "@id": URL_MCP, url: URL_MCP, name: TITLE, description: DESCRIPTION },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://myproduct.life/" },
        { "@type": "ListItem", position: 2, name: "Connect your AI", item: URL_MCP },
      ],
    },
  ],
};

export const Route = createFileRoute("/mcp")({
  component: McpPage,
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: URL_MCP },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESCRIPTION },
    ],
    links: [{ rel: "canonical", href: URL_MCP }],
    scripts: [{ type: "application/ld+json", children: JSON.stringify(JSON_LD) }],
  }),
});

function Ext({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className ?? "text-accent underline underline-offset-2"}>
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="px-5 sm:px-8 py-8 max-w-[900px] mx-auto">
      <h2 className="text-[26px] leading-[31px] sm:text-[32px] sm:leading-[38px] mb-4">{title}</h2>
      {children}
    </section>
  );
}

const AUDIENCE = [
  ["Financial aid directors and COD processors", "Check how a new COD schema version affects records, by award year and document type."],
  ["Bursars and student accounts leads", "Work with the software vendor or IT team that builds the 1098-T A2A (XML) file."],
  ["Compliance and audit reviewers", "See the exact source, page and quote behind each statement, plus known gaps."],
  ["Software teams that build aid or tax reporting", "Get a precise, cited reading of the rule, with source conflicts called out."],
];

function McpPage() {
  return (
    <main className="text-[17px] leading-[27px]">

      <section className="px-5 sm:px-8 pt-14 pb-8 max-w-[900px] mx-auto">
        <h1 className="text-[34px] leading-[38px] sm:text-[52px] sm:leading-[56px] mb-5">
          1098-T and COD answers for your AI app
        </h1>
        <p className="text-lg max-w-[62ch] ">
          higher-ed-compliance is a free, open source tool (Apache-2.0) that you add to your own AI app. It looks the answer up in official public documents and hands your AI the rule, the quoted sentence, where the document says it, and what is still unknown. Your AI then writes the answer in plain words.
        </p>
        <div className="mt-6 border-l-4 border-accent bg-accent/5 p-4 text-[16px]">
          Public-source decision support. Not legal or tax advice. Not an official U.S. Department of Education or IRS tool, and not affiliated with or endorsed by either.
        </div>
      </section>

      <Section title="What it answers today">
        <div className="grid sm:grid-cols-2 gap-px bg-border border">
          <div className="bg-background p-6">
            <h3 className="font-extrabold text-lg mb-2">IRS Form 1098-T: correction or replacement?</h3>
            <p className="text-[16px] mb-3">Based on IRS Publication 5718 (Rev. 11-2026), IRIS Application to Application (A2A) specifications, for tax year 2026 returns filed in processing year 2027. It tells you whether to send a correction or a replacement after an IRIS acknowledgement, which identifier goes where, and the 60-day rule for keeping your original filing date.</p>
            <p className="text-[16px] font-semibold">IRIS A2A (XML) only. If you file through the IRIS Taxpayer Portal or a vendor product, this tool will not tell you which button to press. It is most useful to the software team or vendor contact who builds or supports the A2A file.</p>
          </div>
          <div className="bg-background p-6">
            <h3 className="font-extrabold text-lg mb-2">COD Common Record schema 5.0e rollout</h3>
            <p className="text-[16px]">Based on the Federal Student Aid posting of December 2, 2026 and the 5.0e and 5.0d schema files. It explains which schema version applies to which award year and which kind of COD response, and lists the eight new optional Direct Loan tags that have no published valid values or business rules yet.</p>
          </div>
        </div>
        <p className="text-[16px] mt-3"><Ext href={`${REPO}#readme`}>More topics are planned. See the roadmap on GitHub.</Ext></p>
      </Section>

      <Section title="Who it is for">
        <div className="border divide-y">
          {AUDIENCE.map(([who, what]) => (
            <div key={who} className="p-4 grid sm:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] gap-1 sm:gap-6 text-[16px]">
              <div className="font-semibold min-w-0">{who}</div>
              <div className="opacity-80 min-w-0">{what}</div>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Connect it">
        <h3 className="text-xl">Use the hosted server</h3>
        <p className="mt-2 max-w-[68ch]">Add this address as a remote MCP server in any AI app that accepts one. There is nothing to install, and no account or API key.</p>
        <code className="mt-3 block overflow-x-auto whitespace-pre select-all rounded-md border border-[#7c8698] bg-muted px-4 py-3 text-[15px]">https://hecm.myproduct.life/mcp</code>
        <h3 className="mt-8 text-xl">Or run it on your own computer</h3>
        <p className="mt-2 max-w-[68ch]">This works with apps that can run a local MCP server, such as Claude Desktop, Claude Code, Codex CLI, Cursor, and Antigravity. You need Node.js 24 or later.</p>
        <code className="mt-3 block overflow-x-auto whitespace-pre select-all rounded-md border border-[#7c8698] bg-muted px-4 py-3 text-[15px]">npx -y higher-ed-compliance-mcp</code>
        <p className="mt-4 max-w-[68ch]">Then restart your AI app and start your question with "Using higher-ed-compliance".</p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Button asChild className="h-12 rounded-md px-5 text-[17px] font-bold"><Ext href={`${REPO}/blob/main/docs/INSTALL.md`} className="">Steps for your app</Ext></Button>
          <Button asChild variant="outline" className="h-12 rounded-md px-5 text-[17px] font-bold"><Ext href={`${REPO}#readme`} className="">Read about it on GitHub</Ext></Button>
        </div>
      </Section>

      <Section title="What an answer looks like">
        <p className="text-[16px] mb-4"><span className="font-semibold">Question:</span> "Using higher-ed-compliance, after spring 2027, what schema version will COD use for unsolicited responses on 2026-27 records?"</p>
        <div className="border bg-muted/40 p-5 text-[16px] space-y-3">
          <div className="text-[15px] font-semibold">Example answer shape (abridged)</div>
          <p><span className="font-semibold">Short answer:</span> 5.0e for unsolicited responses on every award year. Your own 2026-27 documents may stay in an older version. FSA plans to start 2027-28 COD processing with schema 5.0e in spring 2027.</p>
          <p><span className="font-semibold">Why:</span> <q>The COD System will send unsolicited system-generated responses for all award years using COD Common Record XML Schema Version 5.0e.</q></p>
          <p><span className="font-semibold">Source:</span> <Ext href="https://fsapartners.ed.gov/knowledge-center/library/technical-specifications-schemas/2026-12-02/cod-common-record-xml-schema-version-50e">Federal Student Aid, COD Common Record XML Schema Version 5.0e, posted December 2, 2026</Ext></p>
          <p><span className="font-semibold">Still pending:</span> The eight new optional Direct Loan tags have no published valid values or business rules yet. FSA says more detail is planned for early 2027.</p>
        </div>
        <p className="text-[16px] mt-3">When a fact is missing, expect a follow-up question first. When the official document is silent or unclear, the answer says so instead of guessing.</p>
      </Section>

      <Section title="Honest limits">
        <ul className="list-disc pl-5 space-y-2 text-[16px] max-w-[68ch]">
          <li>Two topics are covered in depth today. The hosted server can also search current pages from the Federal Register, eCFR, FSA, and the IRS.</li>
          <li>The IRS side covers IRIS A2A only, not the Taxpayer Portal, Pub 5717, or vendor products.</li>
          <li>Four IRIS A2A edge cases are not settled by Pub 5718 and are tracked as <Ext href={`${REPO}/issues/1`}>open</Ext>.</li>
          <li>The bundled documents are snapshots, so a newer posting may exist. The answer shows the revision it used.</li>
          <li>It checks, it does not certify. Each release ships automated tests, a hash check on every bundled source, and test receipts for Windows and Linux. No outside audit has been done.</li>
          <li>Privacy: the two main topics accept only choices from fixed menus. Live search sends public research terms to official government sites. Never enter student, school, or taxpayer details.</li>
          <li>It is not a substitute for your counsel, your auditor or the official documents.</li>
        </ul>
      </Section>

      <Section title="Prefer to just ask here?">
        <Link to="/query-reg" className="block rounded-lg border border-[#7c8698] p-6 hover:bg-muted">
          <h3 className="font-extrabold text-lg mb-2">Query Reg</h3>
          <p className="text-[16px]">Search the federal student aid rules here, with nothing to install.</p>
          <span className="text-[16px] font-semibold text-accent mt-3 inline-block">Ask a question</span>
        </Link>
      </Section>

    </main>
  );
}
