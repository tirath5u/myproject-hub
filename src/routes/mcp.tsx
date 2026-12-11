import { createFileRoute, Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";

const URL_MCP = "https://myproduct.life/mcp";
const TITLE = "Connect your AI: cited answers on 1098-T and COD schema questions";
const DESCRIPTION =
  "A free, open source tool you add to your own AI app. It answers two narrow federal aid questions from official documents and shows its sources.";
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
      <h2 className="text-2xl font-extrabold mb-4">{title}</h2>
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
    <div className="min-h-screen bg-background text-foreground">
      <nav className="flex items-center justify-between px-5 sm:px-8 py-4 border-b">
        <Link to="/" className="font-extrabold text-lg">myproduct.life</Link>
        <a href="/#ai-work" className="text-sm font-semibold">← AI Work</a>
      </nav>

      <section className="px-5 sm:px-8 pt-14 pb-8 max-w-[900px] mx-auto">
        <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight mb-4">
          Local open-source MCP for AI apps: cited <span className="text-accent">1098-T and COD</span> answers
        </h1>
        <p className="text-lg max-w-[62ch] text-foreground/80">
          higher-ed-compliance is a free, open source tool (Apache-2.0) that you add to your own AI app. For two narrow topics, it looks the answer up in a bundled copy of official public documents and hands your AI the rule, the quoted sentence, where the document says it, and what is still unknown. Your AI then writes the answer in plain words.
        </p>
        <div className="mt-6 border-l-4 border-accent bg-accent/5 p-4 text-sm">
          Public-source decision support. Not legal or tax advice. Not an official U.S. Department of Education or IRS tool, and not affiliated with or endorsed by either.
        </div>
      </section>

      <Section title="What it answers today">
        <div className="grid sm:grid-cols-2 gap-px bg-border border">
          <div className="bg-background p-6">
            <h3 className="font-extrabold text-lg mb-2">IRS Form 1098-T: correction or replacement?</h3>
            <p className="text-sm opacity-80 mb-3">Based on IRS Publication 5718 (Rev. 11-2026), IRIS Application to Application (A2A) specifications, for tax year 2026 returns filed in processing year 2027. It tells you whether to send a correction or a replacement after an IRIS acknowledgement, which identifier goes where, and the 60-day rule for keeping your original filing date.</p>
            <p className="text-sm font-semibold">IRIS A2A (XML) only. If you file through the IRIS Taxpayer Portal or a vendor product, this tool will not tell you which button to press. It is most useful to the software team or vendor contact who builds or supports the A2A file.</p>
          </div>
          <div className="bg-background p-6">
            <h3 className="font-extrabold text-lg mb-2">COD Common Record schema 5.0e rollout</h3>
            <p className="text-sm opacity-80">Based on the Federal Student Aid posting of December 2, 2026 and the 5.0e and 5.0d schema files. It explains which schema version applies to which award year and which kind of COD response, and lists the eight new optional Direct Loan tags that have no published valid values or business rules yet.</p>
          </div>
        </div>
        <p className="text-sm mt-3"><Ext href={`${REPO}#readme`}>Both topics are narrow on purpose. More are planned; see the roadmap in the README.</Ext></p>
      </Section>

      <Section title="Who it is for">
        <div className="border divide-y">
          {AUDIENCE.map(([who, what]) => (
            <div key={who} className="p-4 grid sm:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] gap-1 sm:gap-6 text-sm">
              <div className="font-semibold min-w-0">{who}</div>
              <div className="opacity-80 min-w-0">{what}</div>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Use your own AI app">
        <p className="text-sm opacity-85 max-w-[68ch]">You bring your own AI client. It works with AI apps that can run a local MCP server, for example Claude Desktop, Claude Code, Codex CLI, Cursor and Antigravity. It runs on your own computer, needs no account or API key, and needs Node.js 24 or later. Browser-only chat apps (web ChatGPT, Copilot or Gemini, for example) cannot use it yet. A hosted version is planned but does not exist today.</p>
      </Section>

      <Section title="Install in three steps (overview)">
        <div className="mb-5 max-w-[68ch]">
          <div className="text-[11px] uppercase tracking-wide opacity-60 mb-2">Quick start</div>
          <code className="block border bg-muted/40 px-4 py-3 text-sm font-mono overflow-x-auto whitespace-pre select-all">npx -y higher-ed-compliance-mcp@0.2.4</code>
          <p className="text-sm opacity-85 mt-2">
            It needs Node.js 24 or later and downloads from npm once; after that the server itself makes no network calls. Use the README for your AI app's config.
          </p>
        </div>
        <ol className="list-decimal pl-5 space-y-2 text-sm opacity-90 max-w-[68ch]">
          <li>Check that your AI app can run a local MCP server and that Node.js 24 or later is installed.</li>
          <li>Follow the quick start in the README, then the exact steps for your app and operating system in docs/INSTALL.md. If you are not technical, ask whoever manages your AI tools to do this; it takes a few minutes.</li>
          <li>Restart your AI app and start your question with "Using higher-ed-compliance, ...".</li>
        </ol>
        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <Button asChild className="bg-accent hover:bg-accent-hover text-accent-foreground">
            <Ext href={`${REPO}#readme`} className="">README on GitHub</Ext>
          </Button>
          <Button asChild variant="outline">
            <Ext href={`${REPO}/blob/main/docs/INSTALL.md`} className="">Exact install steps (docs/INSTALL.md)</Ext>
          </Button>
        </div>
      </Section>

      <Section title="What an answer looks like">
        <p className="text-sm mb-4"><span className="font-semibold">Question:</span> "Using higher-ed-compliance, after spring 2027, what schema version will COD use for unsolicited responses on 2026-27 records?"</p>
        <div className="border bg-muted/40 p-5 text-sm space-y-3">
          <div className="text-[11px] uppercase tracking-wide opacity-60">Example answer shape (abridged)</div>
          <p><span className="font-semibold">Short answer:</span> 5.0e for unsolicited responses on every award year. Your own 2026-27 documents may stay in an older version. FSA plans to start 2027-28 COD processing with schema 5.0e in spring 2027.</p>
          <p><span className="font-semibold">Why:</span> <q>The COD System will send unsolicited system-generated responses for all award years using COD Common Record XML Schema Version 5.0e.</q></p>
          <p><span className="font-semibold">Source:</span> <Ext href="https://fsapartners.ed.gov/knowledge-center/library/technical-specifications-schemas/2026-12-02/cod-common-record-xml-schema-version-50e">Federal Student Aid, COD Common Record XML Schema Version 5.0e, posted December 2, 2026</Ext></p>
          <p><span className="font-semibold">Still pending:</span> The eight new optional Direct Loan tags have no published valid values or business rules yet. FSA says more detail is planned for early 2027.</p>
        </div>
        <p className="text-sm opacity-80 mt-3">When a fact is missing, expect a follow-up question first. When the official document is silent or unclear, the answer says so instead of guessing.</p>
      </Section>

      <Section title="Honest limits">
        <ul className="list-disc pl-5 space-y-2 text-sm opacity-90 max-w-[68ch]">
          <li>Only two topics today.</li>
          <li>The IRS side covers IRIS A2A only, not the Taxpayer Portal, Pub 5717, or vendor products.</li>
          <li>Four IRIS A2A edge cases are not settled by Pub 5718 and are tracked as <Ext href={`${REPO}/issues/1`}>open</Ext>.</li>
          <li>The bundled documents are snapshots, so a newer posting may exist. The answer shows the revision it used.</li>
          <li>It checks, it does not certify. Each release ships automated tests, a hash check on every bundled source, and test receipts for Windows and Linux. No outside audit has been done.</li>
          <li>Privacy: it only accepts choices from fixed menus, so no student, school or taxpayer data goes in, and it keeps no history or logs.</li>
          <li>It is not a substitute for your counsel, your auditor or the official documents.</li>
        </ul>
      </Section>

      <Section title="Prefer to just ask here?">
        <Link to="/ask-regs" className="hover-tile block border p-6">
          <h3 className="font-extrabold text-lg mb-2">Ask Regs: just ask here, nothing to install.</h3>
          <p className="text-sm opacity-80">Ask a federal student aid question and get the actual regulation, not a guess.</p>
          <span className="text-sm font-semibold text-accent mt-3 inline-block">Ask a question →</span>
        </Link>
      </Section>

      <footer className="border-t px-5 sm:px-8 py-8 mt-8">
        <div className="max-w-[900px] mx-auto text-xs flex flex-wrap gap-x-6 gap-y-2">
          <Ext href={REPO}>GitHub repo</Ext>
          <Ext href={`${REPO}/releases/latest`}>Latest release</Ext>
          <Ext href={`${REPO}/blob/main/LICENSE`}>License: Apache-2.0</Ext>
        </div>
      </footer>
    </div>
  );
}
