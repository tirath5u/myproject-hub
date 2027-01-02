import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "bun:test";
import {
  POSTHOG_KEY,
  POSTHOG_SCRIPT,
  analyticsConfig,
  cleanEvent,
  isTrackedPath,
} from "../../src/lib/siteAnalytics";

const event = (properties: Record<string, unknown>) => ({ event: "$pageview", properties });

describe("site analytics", () => {
  it("counts pages, not the API", () => {
    for (const p of ["/", "/query-reg", "/rules/pell-grant"]) expect(isTrackedPath(p)).toBe(true);
    expect(isTrackedPath("/api/ed-source-desk/lookup")).toBe(false);
  });
  it("removes everything after ? and # from addresses", () => {
    const out = cleanEvent(
      event({
        $current_url: "https://myproduct.life/query-reg?q=private#owner",
        $referrer: "https://www.google.com/search?q=private",
      }),
    );
    expect(JSON.stringify(out)).not.toMatch(/private|owner/);
  });
  it("uses no cookies and no recording", () => {
    expect(analyticsConfig.cookieless_mode).toBe("always");
    expect(analyticsConfig.person_profiles).toBe("never");
    expect(analyticsConfig.disable_session_recording).toBe(true);
  });
  it("keeps questions, results, and dates out of the counts", () => {
    const page = readFileSync("src/routes/query-reg.tsx", "utf8");
    expect(page).toContain('<main className="ph-no-capture ');
    const box = readFileSync("src/components/AidDateCheck.tsx", "utf8");
    for (const call of (page + box).match(/countTool\([^)]*\)/g) ?? [])
      expect(call).toMatch(/^countTool\("(query_reg|date_check)"\)$/);
  });
  it("has a public key and its own copy of the script", () => {
    expect(POSTHOG_KEY).toMatch(/^phc_\w+$/);
    expect(existsSync(`public${POSTHOG_SCRIPT}`)).toBe(true);
  });
});
