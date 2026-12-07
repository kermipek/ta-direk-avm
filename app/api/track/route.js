import { rejectOthers } from "@/lib/http";
import { NextResponse } from "next/server";
import { diskMode } from "@/lib/content";
import { record } from "@/lib/stats";
import { addMiss } from "@/lib/misses";
import { clientIp } from "@/lib/auth";
import { readLimitedText } from "@/lib/limits";

export const dynamic = "force-dynamic";

export async function POST(req) {
  const empty = () => NextResponse.json({ ok: true });
  if (!diskMode()) return empty();
  let body = {};
  try { const t = await readLimitedText(req, 600); body = t ? JSON.parse(t) : {}; } catch {}
  const h = req.headers;
  const ip = clientIp(h);
  const counted = await record({ type: body?.t, ip, ua: h.get("user-agent") || "" }).catch(() => false);
  if (body?.t === "miss" && counted) await addMiss(body.q).catch(() => {});
  return empty();
}

// Desteklenmeyen yöntemlere de açık Content-Type'lı yanıt
const others = rejectOthers(["POST"]);
export const GET = others.GET;
export const PUT = others.PUT;
export const PATCH = others.PATCH;
export const DELETE = others.DELETE;
export const OPTIONS = others.OPTIONS;
export const HEAD = others.HEAD;
