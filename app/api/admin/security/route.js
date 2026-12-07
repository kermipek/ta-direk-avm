import { rejectOthers } from "@/lib/http";
import { NextResponse } from "next/server";
import { isAdmin, COOKIE } from "@/lib/auth";
import { diskMode } from "@/lib/content";
import { bumpEpoch } from "@/lib/private";
import { listLogins } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Giriş gerekli" }, { status: 401 });
  const pw = process.env.ADMIN_PASSWORD || "";
  return NextResponse.json({
    weakPassword: pw.length < 12 || /^\d+$/.test(pw),
    weakSecret: (process.env.SESSION_SECRET || "").length < 16,
    canRevoke: diskMode(),
    logins: diskMode() ? await listLogins() : [],
  });
}

// Tüm cihazlardaki oturumları kapatır
export async function POST(req) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Giriş gerekli" }, { status: 401 });
  const { action } = await req.json().catch(() => ({}));
  if (action !== "revoke" || !diskMode()) return NextResponse.json({ error: "Desteklenmiyor" }, { status: 400 });
  await bumpEpoch();
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, "", { path: "/", maxAge: 0 });
  return res;
}

// Desteklenmeyen yöntemlere de açık Content-Type'lı yanıt
const others = rejectOthers(["GET", "POST"]);
export const PUT = others.PUT;
export const PATCH = others.PATCH;
export const DELETE = others.DELETE;
export const OPTIONS = others.OPTIONS;
