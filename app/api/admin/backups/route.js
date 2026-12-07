import { rejectOthers } from "@/lib/http";
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdmin } from "@/lib/auth";
import { diskMode } from "@/lib/content";
import { listBackups, readBackup, writeDiskContent } from "@/lib/disk";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Giriş gerekli" }, { status: 401 });
  if (!diskMode()) return NextResponse.json({ available: false, backups: [] });
  return NextResponse.json({ available: true, backups: (await listBackups()).slice(0, 10) });
}

// Seçilen eski hali geri yükler (şu anki hali de önce yedeklenir)
export async function POST(req) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Giriş gerekli" }, { status: 401 });
  if (!diskMode()) return NextResponse.json({ error: "Desteklenmiyor" }, { status: 400 });
  const { name } = await req.json().catch(() => ({}));
  const backup = await readBackup(String(name || ""));
  if (!backup) return NextResponse.json({ error: "Yedek bulunamadı" }, { status: 404 });
  await writeDiskContent(backup);
  revalidatePath("/");
  return NextResponse.json({ ok: true });
}

// Desteklenmeyen yöntemlere de açık Content-Type'lı yanıt
const others = rejectOthers(["GET", "POST"]);
export const PUT = others.PUT;
export const PATCH = others.PATCH;
export const DELETE = others.DELETE;
export const OPTIONS = others.OPTIONS;
