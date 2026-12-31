import { createFileRoute } from "@tanstack/react-router";
import { RULE_QUESTIONS } from "@/lib/rule-questions";

const BASE_URL = "https://myproduct.life";

// Per-page lastmod: the date (YYYY-MM-DD) of the most recent git commit that
// changed that page's route file, from
//   git log -1 --format=%cs -- src/routes/index.tsx
// Hardcoded because git history is not available in the build. Change the date
// when the page changes.
const HOME_LAST_UPDATED = "2026-12-31";
const QUERY_REG_LAST_UPDATED = "2026-12-23";
// New page, first added on this date.
const MCP_LAST_UPDATED = "2026-12-23";

// One entry per public page. Add guide pages here as they are created.
export const entries: { path: string; lastmod: string }[] = [
  { path: "/", lastmod: HOME_LAST_UPDATED },
  { path: "/query-reg", lastmod: QUERY_REG_LAST_UPDATED },
  { path: "/mcp", lastmod: MCP_LAST_UPDATED },
  { path: "/rules", lastmod: RULE_QUESTIONS.map((r) => r.reviewedIso).sort().at(-1)! },
  ...RULE_QUESTIONS.map((r) => ({ path: `/rules/${r.slug}`, lastmod: r.reviewedIso })),
];

export function buildXml(): string {
  const urls = entries
    .map((e) => `  <url><loc>${new URL(e.path, BASE_URL).href}</loc><lastmod>${e.lastmod}</lastmod></url>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () =>
        new Response(buildXml(), {
          headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" },
        }),
    },
  },
});
