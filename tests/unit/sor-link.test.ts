import { describe, expect, test } from "bun:test";
import { withHubUtm } from "../../src/lib/sorLink";

describe("withHubUtm", () => {
  test("adds hub referral tags while preserving the path", () => {
    expect(withHubUtm("https://sor.myproduct.life/guides/example")).toBe(
      "https://sor.myproduct.life/guides/example?utm_source=myproduct_hub&utm_medium=referral",
    );
  });

  test("appends to an existing query and preserves the fragment", () => {
    expect(withHubUtm("https://sor.myproduct.life/changes?year=2026#loans")).toBe(
      "https://sor.myproduct.life/changes?year=2026&utm_source=myproduct_hub&utm_medium=referral#loans",
    );
  });
});
