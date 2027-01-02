import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { QuestionBox } from "@/components/QuestionBox";
import { isForEd, takeQuestion } from "@/lib/pendingQuestion";
import { withHubUtm } from "@/lib/sorLink";
import { countTool } from "@/lib/siteAnalytics";

const TITLE = "Query Reg: Find the Federal Student Aid Rule and Its Source";
const DESC = "Type a federal student aid question or a section number. See the official words from the regulations, the 2026-27 FSA Handbook, and ED's FAQs, with a link to each source.";

export const Route = createFileRoute("/query-reg")({
  component: QueryRegPage,
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:url", content: "https://myproduct.life/query-reg" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESC },
      { property: "og:image", content: "https://myproduct.life/og-query-reg.png" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: "Query Reg: find a federal student aid rule in its official words" },
      { name: "twitter:image", content: "https://myproduct.life/og-query-reg.png" },
      { name: "twitter:image:alt", content: "Query Reg: find a federal student aid rule in its official words" },
    ],
    links: [{ rel: "canonical", href: "https://myproduct.life/query-reg" }],
  }),
});

type Place = {
  kind: "handbook" | "cfr" | "faq" | "notice"; label: string; heading: string; url: string;
  text: string | null; shortened: boolean; as_of: string | null; as_of_note: string | null;
};
type FrDoc = { citation_id: string; title: string; source_url: string; publication_date: string; authority_label?: string };
type Result = {
  ok: boolean; error?: string; capped?: boolean; mode?: string; refuse?: boolean; refuse_reason?: string;
  citation_id?: string; title?: string; source_url?: string; text?: string | null; truncated?: boolean; as_of_date?: string; saved_copy?: boolean;
  source_unavailable?: boolean; results?: FrDoc[]; related_documents?: FrDoc[]; official_amount_notice?: string | null;
  definitions?: { term: string; citation_id: string; text: string; source_url: string }[];
  start_here?: Place[]; whats_new?: boolean; general_rule_only?: boolean;
  named_paragraph?: { letter: string; text: string; shortened: boolean } | null;
  section_contents?: { letter: string; start: string }[];
};

const UPDATES_URL = "https://sor.myproduct.life/updates";
const EXAMPLES = [
  "What is the schedule of reductions?",
  "What is satisfactory academic progress?",
  "When must a school return funds after a student withdraws?",
  "What is the maximum Pell Grant for 2026-27?",
  "34 CFR 668.164(h)",
];

const REASONS: Record<string, string> = {
  "student-specific": "This looks like a question about one student's own aid. I can only show the general rules.",
  "private-member-content": "This asks for content that belongs to a members-only service.",
  "non-ed-tax-advice": "This is a personal tax question. The IRS or a tax professional can help.",
  "vendor-internal-config": "This asks about a company's software setup, which is not in the public rules.",
};

const focus = "outline-none focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-primary";
const link = `font-semibold text-primary underline underline-offset-4 hover:text-[#7a272f] ${focus}`;
const h2 = "text-[26px] leading-[31px] sm:text-[32px] sm:leading-[38px]";
const day = (value: string) => new Intl.DateTimeFormat("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }).format(new Date(value));

function QueryRegPage() {
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const box = useRef<HTMLTextAreaElement>(null);
  // Until the page is ready, a click would reload it and lose the question.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const [result, setResult] = useState<Result | null>(null);
  const [asked, setAsked] = useState("");
  const resultRef = useRef<HTMLDivElement>(null);
  const latest = useRef(0);
  const owner = useOwnerToken();

  useEffect(() => {
    if (!result || loading || !resultRef.current) return;
    resultRef.current.focus({ preventScroll: true });
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    resultRef.current.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }, [loading, result]);

  async function ask(query: string) {
    if (query.trim().length < 2) return;
    const turn = ++latest.current;
    setQ(query);
    setAsked(query);
    setLoading(true);
    setResult(null);
    let next: Result;
    try {
      countTool("query_reg");
      const res = await fetch("/api/ed-source-desk/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ q: query }),
      });
      next = (await res.json()) as Result;
    } catch {
      next = { ok: false, error: "The search did not go through. Check your connection and try again." };
    }
    if (turn !== latest.current) return; // a newer question was asked
    setResult(next);
    setLoading(false);
  }

  useEffect(() => {
    const waiting = takeQuestion();
    if (waiting) void ask(waiting);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main className="ph-no-capture mx-auto max-w-[860px] px-5 pb-4 pt-10 text-[17px] leading-[27px] sm:px-8 sm:pt-16">
      <h1 className="text-[34px] leading-[38px] sm:text-[52px] sm:leading-[56px]">Search Federal Student Aid Rules and Sources</h1>
      <p className="mt-4 max-w-[60ch] text-lg sm:text-xl sm:leading-[30px]">
        Find a federal student aid rule in its official words, with a link to the source.
      </p>

      <form
        className="mt-8"
        onSubmit={(e) => {
          e.preventDefault();
          void ask(box.current?.value ?? q);
        }}
      >
        <label htmlFor="q" className="font-semibold">Your question or a section number</label>
        <div className="mt-2 flex flex-col gap-2 sm:flex-row">
          <QuestionBox id="q" ref={box} value={q} onChange={(e) => setQ(e.target.value)} placeholder=" " aria-describedby="q-note" className="px-4 py-3 text-lg leading-7" />
          <button type="submit" disabled={loading || !ready} className={`h-13 shrink-0 rounded-md bg-primary px-6 text-lg font-bold text-primary-foreground hover:bg-[#7a272f] disabled:opacity-70 ${focus}`}>
            {loading ? "Looking..." : "Find the rule"}
          </button>
        </div>
        <p id="q-note" className="mt-2 text-[15px] text-muted-foreground">Please don't include names, ID numbers, or other personal details.</p>
      </form>

      <div ref={resultRef} tabIndex={-1} className="scroll-mt-28 outline-none" aria-live="polite">
        {loading && <p className="mt-10 border-t border-border pt-6">Reading the official pages...</p>}
        {result && !loading && (
          <div className="mt-10">
            {isForEd(asked) && <EdCanHelp />}
            {!(result.refuse && isForEd(asked)) && <Answer r={result} />}
            {result.ok && <Feedback key={asked} q={asked} r={result} />}
            {owner.token && result.ok && !result.refuse && <OwnerExplain key={asked} q={asked} token={owner.token} onUnauthorized={owner.clear} />}
          </div>
        )}
      </div>

      {!result && !loading && (
        <section className="mt-10">
          <h2 className="text-xl">Try one of these</h2>
          <ul className="mt-3 border-t border-border">
            {EXAMPLES.map((ex) => (
              <li key={ex} className="border-b border-border">
                <button type="button" onClick={() => void ask(ex)} className={`min-h-12 w-full py-2 text-left font-semibold hover:text-primary ${focus}`}>{ex}</button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-14 border-t border-border pt-8">
        <h2 className={h2}>What it searches</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5">
          <li><strong>Federal regulations.</strong> The student aid parts of 34 CFR, read live from eCFR. If eCFR does not answer, you see a saved copy with its date.</li>
          <li><strong>The 2026-27 FSA Handbook.</strong> All nine volumes, including Volume 8 on Direct Loans and reduced annual loan limits, plus the Application and Verification Guide and the appendices. Read live from FSA Partner Connect.</li>
          <li><strong>ED's FAQs</strong> on loan limits, reduced annual loan limits, and Workforce Pell.</li>
          <li><strong>The Federal Register,</strong> when you ask about new or proposed rules.</li>
        </ul>
        <p className="mt-4">
          It matches your words to the official text. It does not write its own answer, so read the full section before you act on it.
          For new announcements and letters, see <a href={withHubUtm(UPDATES_URL)} className={link}>Aid Rule Watch</a>.
        </p>
        <p className="mt-4 text-[15px] leading-6 text-muted-foreground">
          This is general information, not advice about your own aid. Your school's financial aid office makes the decision.
        </p>
      </section>
      <OwnerSignIn owner={owner} />
    </main>
  );
}

function EdCanHelp() {
  return (
    <div className="mb-8 flex items-end gap-4 overflow-hidden rounded-lg bg-[#8fd0f5] px-5 text-[#14235a]">
      <img src="/ed/ed.webp" alt="" width={190} height={235} className="h-24 w-auto shrink-0 pt-3" />
      <p className="self-center py-4">
        <strong>Asking about fewer credits and loans?</strong> Ed can explain it in plain words and do the math.{" "}
        <a href={withHubUtm("https://sor.myproduct.life/ask")} className="font-bold underline underline-offset-4">Ask Ed</a>{" "}
        or go straight to the{" "}
        <a href={withHubUtm("https://sor.myproduct.life/student")} className="font-bold underline underline-offset-4">student estimate</a>.
      </p>
    </div>
  );
}

function Answer({ r }: { r: Result }) {
  if (r.source_unavailable) return <Message title="The official site is busy">Nothing is shown, because I could not read the source. Please try again in a minute.</Message>;
  if (!r.ok) return <Message title="That did not work">{r.capped ? r.error : r.error?.startsWith("Please") || r.error?.startsWith("The search") ? r.error : "The source could not be read. Try again, or check the section number."}</Message>;
  if (r.refuse) {
    return (
      <Message title="I can't answer that one">
        {REASONS[r.refuse_reason ?? ""] ?? "This is outside what the public rules cover."} For your own aid, ask your school's financial aid office or visit{" "}
        <a href="https://studentaid.gov" className={link}>StudentAid.gov</a>.
      </Message>
    );
  }
  const named = r.mode === "ecfr-section" && (!!r.named_paragraph || !!r.section_contents?.length || !r.start_here?.length);
  const documents = r.mode === "fr-search" ? (r.results ?? []) : [];
  const places = r.start_here ?? [];
  const single = !named && !places.length && !documents.length && !!r.text && !!r.source_url;
  return (
    <div className="space-y-8">
      {r.general_rule_only && <p className="border-l-4 border-primary pl-4">This is the general rule. Your school decides for you.</p>}
      {r.whats_new && (
        <p className="border-l-4 border-primary pl-4">
          Looking for what's new? <a href={withHubUtm(UPDATES_URL)} className={link}>Aid Rule Watch</a> lists recent notices, letters, and rules in plain English.
        </p>
      )}
      {named && <NamedSection r={r} />}
      {documents.length > 0 && <Documents title="From the Federal Register" list={documents} />}
      {!named && places.length > 0 && (
        <section>
          <h2 className={h2}>{documents.length ? "Also in the rules and guidance" : "What the official sources say"}</h2>
          <div className="mt-5 space-y-6">
            <PlaceCard p={places[0]} />
            {places.slice(1).map((p) => <PlaceCard key={p.label + p.heading} p={p} folded />)}
          </div>
          <p className="mt-4 text-[15px] leading-6 text-muted-foreground">These sections match your words best. They may not be the whole answer.</p>
        </section>
      )}
      {single && <PlaceCard p={{ kind: "cfr", label: r.title ?? "Official source", heading: "", url: r.source_url!, text: r.text!, shortened: !!r.truncated, as_of: null, as_of_note: null }} />}
      {!named && !places.length && !documents.length && !single && (
        <Message title="I didn't find a rule that fits">
          Try fewer words, or the words a rule would use, like "disbursement" or "withdrawal". You can also type a section number, like 668.34.
        </Message>
      )}
      {r.official_amount_notice && !places.some((p) => p.kind === "notice") && <p className="border-l-4 border-primary pl-4">{r.official_amount_notice}</p>}
      {!!r.definitions?.length && !places.length && r.definitions.map((d) => (
        <PlaceCard key={d.term} p={{ kind: "cfr", label: d.citation_id.replace("ecfr:34-", "34 CFR "), heading: `Definition of ${d.term}`, url: d.source_url, text: d.text, shortened: false, as_of: null, as_of_note: null }} />
      ))}
    </div>
  );
}

function Message({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-[#7c8698] p-6">
      <h2 className="text-xl">{title}</h2>
      <p className="mt-2">{children}</p>
    </div>
  );
}

const SOURCE_NAME = { handbook: "FSA Partner Connect", cfr: "eCFR", faq: "ED's FAQ (PDF)", notice: "FSA Partner Connect" } as const;

function PlaceCard({ p, folded }: { p: Place; folded?: boolean }) {
  const body = (
    <>
      {p.text ? <LongText text={p.text} /> : <p>Open the source to read this {p.kind === "faq" ? "question and its answer" : p.kind === "notice" ? "announcement" : "section"}.</p>}
      {p.shortened && <p className="mt-3 text-[15px] text-muted-foreground">This is the first part. The rest is on the official page.</p>}
      <p className="mt-4 flex flex-wrap items-baseline gap-x-5 gap-y-1">
        <a href={p.url} target="_blank" rel="noopener noreferrer" className={link}>Read it on {SOURCE_NAME[p.kind]}<span className="sr-only"> (opens in a new tab)</span></a>
        {p.as_of && <span className="text-[15px] text-muted-foreground">{p.as_of_note} {day(p.as_of)}</span>}
      </p>
    </>
  );
  const title = <><span className="block text-[15px] font-semibold text-primary">{p.label}</span>{p.heading && <span className="block text-xl font-bold leading-7">{p.heading}</span>}</>;
  if (folded)
    return (
      <details className="group rounded-lg border border-border">
        <summary className={`cursor-pointer list-none rounded-lg p-5 hover:bg-muted ${focus}`}>
          {title}<span className="mt-1 block text-[15px] underline underline-offset-4 group-open:hidden">Show this section</span>
        </summary>
        <div className="px-5 pb-5">{body}</div>
      </details>
    );
  return <article className="rounded-lg border border-[#7c8698]"><h3 className="rounded-t-lg bg-[#faf4f4] px-6 py-4">{title}</h3><div className="px-6 py-5">{body}</div></article>;
}

/** Shows the start, with the rest one click away. Splits only between lines. */
function LongText({ text }: { text: string }) {
  const at = text.length > 1800 ? text.lastIndexOf("\n", 1400) : -1;
  if (at < 400) return <PassageText text={text} />;
  return (
    <>
      <PassageText text={text.slice(0, at)} />
      <details className="mt-3">
        <summary className={`cursor-pointer font-semibold text-primary underline underline-offset-4 ${focus}`}>Show the rest of this section</summary>
        <PassageText text={text.slice(at + 1)} className="mt-3" />
      </details>
    </>
  );
}

function NamedSection({ r }: { r: Result }) {
  const number = (r.citation_id ?? "").replace("ecfr:34-", "34 CFR ");
  const para = r.named_paragraph;
  return (
    <section>
      <PlaceCard p={{
        kind: "cfr", label: para ? `${number}(${para.letter})` : number, heading: (r.title ?? "").replace(/^§\s*[\d.a-z]+\s*/, ""),
        url: r.source_url ?? "", text: para?.text ?? r.text ?? null, shortened: para ? para.shortened : !!r.truncated, as_of: r.as_of_date ?? null, as_of_note: r.saved_copy ? "Saved copy of the regulation as of" : "Regulation text as of",
      }} />
      {!!r.section_contents?.length && (
        <details className="mt-4">
          <summary className={`cursor-pointer font-semibold text-primary underline underline-offset-4 ${focus}`}>Paragraphs in this section</summary>
          <ul className="mt-3 space-y-1 text-[16px]">{r.section_contents.map((c) => <li key={c.letter}>{c.start}{c.start.length >= 90 ? "..." : ""}</li>)}</ul>
          <p className="mt-2 text-[15px] text-muted-foreground">Add the letter to go straight there, like {number}(b).</p>
        </details>
      )}
    </section>
  );
}

function Documents({ title, list }: { title: string; list: FrDoc[] }) {
  return (
    <section>
      <h2 className={h2}>{title}</h2>
      <ul className="mt-5 border-t border-border">
        {list.map((d) => (
          <li key={d.citation_id} className="border-b border-border py-4">
            <a href={d.source_url} target="_blank" rel="noopener noreferrer" className={link}>{d.title}</a>
            <p className="text-[15px] text-muted-foreground">{day(d.publication_date)}. {(d.authority_label ?? "").replace(" (lowest authority)", "").replace(" \u2014 ", ", ")}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

// Handbook tables are stored as rows of "cell | cell" lines; show them as a table, word for word.
function PassageText({ text, className = "" }: { text: string; className?: string }) {
  const blocks: { table: boolean; lines: string[] }[] = [];
  for (const line of text.split("\n")) {
    const table = line.includes(" | ");
    const last = blocks[blocks.length - 1];
    if (last && last.table === table) last.lines.push(line);
    else blocks.push({ table, lines: [line] });
  }
  return (
    <div className={`overflow-auto text-[16px] leading-[26px] ${className}`}>
      {blocks.map((b, i) =>
        b.table && b.lines.length > 1 ? (
          <table key={i} className="my-2 border-collapse text-[15px] w-full">
            <thead>
              <tr>{b.lines[0].split(" | ").map((c, j) => <th key={j} className="border px-2 py-1 text-left font-semibold">{c}</th>)}</tr>
            </thead>
            <tbody>
              {b.lines.slice(1).map((l, r) => (
                <tr key={r}>{l.split(" | ").map((c, j) => <td key={j} className="border px-2 py-1 align-top">{c}</td>)}</tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div key={i} className="space-y-3">{b.lines.filter((l) => l.trim()).map((l, n) => <p key={n}>{l}</p>)}</div>
        ),
      )}
    </div>
  );
}

// ---- Owner-only AI explanation --------------------------------------------------
// The token is the owner's admin token; it is checked on the server. It is kept only in this browser.
const OWNER_KEY = "ask-regs-owner-token";
function useOwnerToken() {
  const [token, setToken] = useState<string | null>(null);
  useEffect(() => {
    try { setToken(localStorage.getItem(OWNER_KEY)); } catch { /* storage unavailable */ }
  }, []);
  const save = (t: string) => { setToken(t); try { localStorage.setItem(OWNER_KEY, t); } catch { /* ignore */ } };
  const clear = () => { setToken(null); try { localStorage.removeItem(OWNER_KEY); } catch { /* ignore */ } };
  return { token, save, clear };
}

function OwnerSignIn({ owner }: { owner: ReturnType<typeof useOwnerToken> }) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  useEffect(() => { if (window.location.hash === "#owner") setOpen(true); }, []);
  if (owner.token)
    return (
      <p className="text-xs opacity-60 mt-4">
        Owner mode on: an "Explain in plain English" button appears under answers.{" "}
        <button type="button" className="underline" onClick={owner.clear}>Sign out</button>
      </p>
    );
  // Not linked from the page: the owner opens /query-reg#owner.
  if (!open) return null;
  return (
    <form className="mt-4 flex gap-2 max-w-md" onSubmit={(e) => { e.preventDefault(); if (value.trim()) owner.save(value.trim()); }}>
      <Input type="password" value={value} onChange={(e) => setValue(e.target.value)} placeholder="Owner token" aria-label="Owner token" className="h-9 text-xs" />
      <Button type="submit" className="h-9 text-xs">Sign in</Button>
    </form>
  );
}

type Explained = {
  ok: boolean; error?: string; explanation?: string | null; reason?: string | null; model?: string; tokens?: number | string;
  sources?: { id: string; citation_id: string; label: string; kind: string; fictional: boolean }[];
};
function Feedback({ q, r }: { q: string; r: Result }) {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [helpful, setHelpful] = useState<boolean | null>(null);
  const [comment, setComment] = useState("");
  async function send(h: boolean, text: string) {
    setState("sending");
    try {
      const res = await fetch("/api/ed-source-desk/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ helpful: h, q, lookup_mode: r.mode, citation_id: r.citation_id, comment: text.trim() || undefined }),
      });
      setState(res.ok ? "done" : "error");
    } catch {
      setState("error");
    }
  }
  if (state === "done") return <p className="mt-8">Thank you. Your feedback was sent.</p>;
  return (
    <form className="mt-8 border-t border-border pt-5" onSubmit={(e) => { e.preventDefault(); if (helpful !== null) void send(helpful, comment); }}>
      <div className="flex flex-wrap items-center gap-3">
        <span className="font-semibold">Did this help?</span>
        {[true, false].map((h) => (
          <button key={String(h)} type="button" aria-pressed={helpful === h} onClick={() => setHelpful(h)}
            className={`min-h-11 rounded-md border px-5 font-semibold ${helpful === h ? "border-primary bg-primary text-primary-foreground" : "border-[#7c8698] hover:bg-muted"} ${focus}`}>{h ? "Yes" : "No"}</button>
        ))}
      </div>
      {helpful !== null && (
        <div className="mt-4">
          <label htmlFor="fb" className="text-[15px]">{helpful ? "Anything to add? (optional)" : "What were you looking for? (optional)"}</label>
          <div className="mt-1 flex flex-col gap-2 sm:flex-row">
            <input id="fb" value={comment} onChange={(e) => setComment(e.target.value)} maxLength={500} className={`h-11 min-w-0 shrink-0 sm:flex-1 sm:shrink rounded-md border border-[#7c8698] px-3 ${focus}`} />
            <button type="submit" disabled={state === "sending"} className={`h-11 rounded-md border-2 border-primary px-5 font-bold text-primary hover:bg-[#faf4f4] ${focus}`}>Send feedback</button>
          </div>
        </div>
      )}
      {state === "error" && <p className="mt-3" role="alert">Your feedback was not sent. Please try again.</p>}
    </form>
  );
}

function OwnerExplain({ q, token, onUnauthorized }: { q: string; token: string; onUnauthorized: () => void }) {
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");
  const [data, setData] = useState<Explained | null>(null);
  async function run() {
    setState("loading");
    try {
      const res = await fetch("/api/ed-source-desk/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ q }),
      });
      if (res.status === 401 || res.status === 404) { onUnauthorized(); setData({ ok: false, error: "Owner token not accepted. Sign in again." }); }
      else setData((await res.json()) as Explained);
    } catch {
      setData({ ok: false, error: "Couldn't reach the explanation service." });
    }
    setState("done");
  }
  if (state === "idle")
    return <Button type="button" variant="outline" className="mt-4 border-accent text-accent" onClick={() => void run()}>Explain in plain English (owner only)</Button>;
  if (state === "loading") return <div className="mt-4 border p-4 text-sm bg-muted animate-pulse">Writing an explanation from the cited sources…</div>;
  return (
    <div className="mt-4 border-2 border-dashed border-accent/50 p-5 text-sm space-y-3">
      <div className="text-xs uppercase tracking-wide font-bold text-accent">AI explanation · owner-only draft</div>
      {data?.explanation ? (
        <>
          <div className="whitespace-pre-wrap leading-relaxed">{data.explanation}</div>
          <div className="text-xs opacity-70 space-y-1">
            {data.sources?.map((s) => (
              <div key={s.id}><span className="font-mono">[{s.id}]</span> {s.label} <span className="opacity-60">({s.kind}{s.fictional ? ", fictional example amounts" : ""})</span></div>
            ))}
          </div>
          <p className="text-xs opacity-60">Written by {data.model} from the quoted sources above only, and checked that every point cites one. Verify each point against the quoted text before relying on it.{typeof data.tokens === "number" ? ` ${data.tokens} tokens.` : ""}</p>
        </>
      ) : (
        <p>{data?.error ?? data?.reason ?? "No explanation."}</p>
      )}
    </div>
  );
}
