import { createFileRoute } from "@tanstack/react-router";

const BASE_URL = "https://myproduct.life";
const SITE_LAST_UPDATED = "2026-12-08";

// One entry per public page. Add guide pages here as they are created.
const entries: { path: string; lastmod: string }[] = [
  { path: "/", lastmod: SITE_LAST_UPDATED },
  { path: "/ask-regs", lastmod: SITE_LAST_UPDATED },
];

function buildXml(): string {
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
