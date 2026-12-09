import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { buildXml } from "../../src/routes/sitemap[.]xml";
import { GUIDES } from "../../src/routes/index";
import { withHubUtm } from "../../src/lib/sorLink";

describe("hub /mcp links", () => {
  test("sitemap lists /mcp with its lastmod", () => {
    expect(buildXml()).toContain("<loc>https://myproduct.life/mcp</loc><lastmod>2026-12-09</lastmod>");
  });

  test("Aid Rule Watch guide points at SOR updates through withHubUtm", () => {
    const g = GUIDES.find((x) => x.label === "Aid Rule Watch");
    expect(g?.href).toBe("https://sor.myproduct.life/updates");
    expect(withHubUtm(g?.href ?? "")).toBe("https://sor.myproduct.life/updates?utm_source=myproduct_hub&utm_medium=referral");
  });

  test("mcp page copy avoids dashes and banned phrases", () => {
    const raw = readFileSync("src/routes/mcp.tsx", "utf8").toLowerCase();
    const command = "npx -y higher-ed-compliance-mcp@0.2.4";
    expect(raw.includes(command)).toBe(true);
    const src = raw.split(command).join("");
    const banned = [
      "\u2014", "\u2013", "every answer is cited", "read every page", "independently reviewed", "certified",
      "enforced", "internet blocked by the node sandbox", "326 questions", "80+ institutions", "openai", "npx",
    ];
    for (const b of banned) expect(src.includes(b)).toBe(false);
  });
});
