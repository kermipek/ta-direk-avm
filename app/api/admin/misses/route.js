import { rejectOthers } from "@/lib/http";
import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { diskMode } from "@/lib/content";
import { listMisses, removeMiss } from "@/lib/misses";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Giriş gerekli" }, { status: 401 });
  if (!diskMode()) return NextResponse.json({ available: false, items: [] });
  return NextResponse.json({ available: true, items: await listMisses() });
}

export async function DELETE(req) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Giriş gerekli" }, { status: 401 });
  await removeMiss(new URL(req.url).searchParams.get("term") || "");
  return NextResponse.json({ ok: true });
}

// Desteklenmeyen yöntemlere de açık Content-Type'lı yanıt
const others = rejectOthers(["GET", "DELETE"]);
export const POST = others.POST;
export const PUT = others.PUT;
export const PATCH = others.PATCH;
export const OPTIONS = others.OPTIONS;
