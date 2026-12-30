import { describe, expect, test } from "bun:test";
import { handleQuestionExport } from "../../src/lib/question-export.server";

const KEY = "test-only-key-that-is-long-enough";
function fakeDb(rows: object[]) {
  const calls: unknown[][] = [];
  const chain: Record<string, unknown> = {};
  for (const name of ["select", "eq", "gt", "order"]) chain[name] = (...args: unknown[]) => { calls.push([name, ...args]); return chain; };
  chain["limit"] = async () => ({ data: rows, error: null });
  return { calls, client: { from: (table: string) => { calls.push(["from", table]); return chain; } } as never };
}
const get = (query: string, auth?: string, key?: string, client?: never) =>
  handleQuestionExport(new Request(`https://hub.test/api/ed-source-desk/export${query}`, { headers: auth ? { authorization: `Bearer ${auth}` } : {} }), key, client);

describe("question export", () => {
  test("stays closed without the right key", async () => {
    const { calls, client } = fakeDb([]);
    expect((await get("", KEY, "", client)).status).toBe(404);
    expect((await get("", "short", "short", client)).status).toBe(404);
    expect((await get("", undefined, KEY, client)).status).toBe(404);
    expect((await get("", "wrong", KEY, client)).status).toBe(404);
    expect(calls.length).toBe(0);
  });
  test("returns visitor lookups after the given id", async () => {
    const { calls, client } = fakeDb([{ id: 6, question: "x" }]);
    expect(await (await get("?after=5", KEY, KEY, client)).json()).toEqual({ rows: [{ id: 6, question: "x" }] });
    expect(calls).toContainEqual(["from", "ed_usage_log"]);
    expect(calls).toContainEqual(["gt", "id", 5]);
    expect(calls).toContainEqual(["eq", "staged", false]);
  });
  test("returns ratings, and rejects a bad id", async () => {
    const { calls, client } = fakeDb([]);
    await get("?kind=feedback", KEY, KEY, client);
    expect(calls).toContainEqual(["from", "ed_feedback"]);
    expect((await get("?after=-1", KEY, KEY, client)).status).toBe(400);
  });
});
