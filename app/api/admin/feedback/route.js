import { rejectOthers } from "@/lib/http";
import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { diskMode, getContent } from "@/lib/content";
import { listFeedback, deleteFeedback, purgeOldFeedback } from "@/lib/feedback";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Giriş gerekli" }, { status: 401 });
  if (!diskMode()) return NextResponse.json({ available: false, items: [] });
  const c = await getContent();
  await purgeOldFeedback(c.feedback.retentionDays).catch(() => {});
  return NextResponse.json({ available: true, items: await listFeedback() });
}

export async function DELETE(req) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Giriş gerekli" }, { status: 401 });
  return NextResponse.json({ ok: await deleteFeedback(new URL(req.url).searchParams.get("id") || "") });
}

// Desteklenmeyen yöntemlere de açık Content-Type'lı yanıt
const others = rejectOthers(["GET", "DELETE"]);
export const POST = others.POST;
export const PUT = others.PUT;
export const PATCH = others.PATCH;
export const OPTIONS = others.OPTIONS;
