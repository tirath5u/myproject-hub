// The owner's weekly download of Query Reg questions and ratings, for the same private spreadsheet as Ask Ed.
// Off unless ASK_EXPORT_KEY is set, and it needs that key. It can only read, unlike the admin token.
import type { SupabaseClient } from "@supabase/supabase-js";
import { createHash, timingSafeEqual } from "node:crypto";

const noStore = { "Cache-Control": "no-store" };
const digest = (text: string) => createHash("sha256").update(text, "utf8").digest();
const PAGE = 1000;

export async function handleQuestionExport(
  request: Request,
  key = process.env["ASK_EXPORT_KEY"]?.trim(),
  client?: Pick<SupabaseClient, "from">,
): Promise<Response> {
  const given = request.headers.get("authorization")?.replace(/^Bearer /, "") ?? "";
  if (!key || key.length < 24 || !timingSafeEqual(digest(given), digest(key))) return new Response("Not found", { status: 404, headers: noStore });
  const params = new URL(request.url).searchParams;
  const after = Number(params.get("after") ?? 0);
  if (!Number.isSafeInteger(after) || after < 0) return Response.json({ status: "invalid" }, { status: 400, headers: noStore });
  const db = client ?? ((await import("@/integrations/supabase/client.server")).supabaseAdmin as unknown as SupabaseClient);
  const query = params.get("kind") === "feedback"
    ? db.from("ed_feedback").select("id, created_at, helpful, question, comment")
    : db.from("ed_usage_log").select("id, created_at, ok, mode, refused, question").eq("kind", "lookup").eq("capped", false).eq("staged", false);
  const { data, error } = await query.gt("id", after).order("id").limit(PAGE);
  if (error) return Response.json({ status: "unavailable" }, { status: 503, headers: noStore });
  return Response.json({ rows: data }, { headers: noStore });
}
