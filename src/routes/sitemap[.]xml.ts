import { createFileRoute } from "@tanstack/react-router";

const BASE_URL = "https://myproduct.life";

// Per-page lastmod: the date (YYYY-MM-DD) of the most recent git commit that
// changed that page's route file, from
//   git log -1 --format=%cs -- src/routes/index.tsx     -> 2026-12-08
//   git log -1 --format=%cs -- src/routes/ask-regs.tsx  -> 2026-12-08
// Hardcoded because git history is not available in the build. Both pages
// last changed on the same day, so both dates are currently identical.
const HOME_LAST_UPDATED = "2026-12-08";
const ASK_REGS_LAST_UPDATED = "2026-12-08";
// New page, first added on this date.
const MCP_LAST_UPDATED = "2026-12-09";

// One entry per public page. Add guide pages here as they are created.
export const entries: { path: string; lastmod: string }[] = [
  { path: "/", lastmod: HOME_LAST_UPDATED },
  { path: "/ask-regs", lastmod: ASK_REGS_LAST_UPDATED },
  { path: "/mcp", lastmod: MCP_LAST_UPDATED },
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
