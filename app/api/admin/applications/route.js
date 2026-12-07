import { rejectOthers } from "@/lib/http";
import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { diskMode, getContent } from "@/lib/content";
import { listApplications, deleteApplication, purgeOld } from "@/lib/apps";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Giriş gerekli" }, { status: 401 });
  if (!diskMode()) return NextResponse.json({ available: false, items: [] });
  const c = await getContent();
  await purgeOld(c.careers.retentionDays).catch(() => {});
  return NextResponse.json({ available: true, items: await listApplications() });
}

export async function DELETE(req) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Giriş gerekli" }, { status: 401 });
  const id = new URL(req.url).searchParams.get("id") || "";
  return NextResponse.json({ ok: await deleteApplication(id) });
}

// Desteklenmeyen yöntemlere de açık Content-Type'lı yanıt
const others = rejectOthers(["GET", "DELETE"]);
export const POST = others.POST;
export const PUT = others.PUT;
export const PATCH = others.PATCH;
export const OPTIONS = others.OPTIONS;
