import { rejectOthers } from "@/lib/http";
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdmin } from "@/lib/auth";
import { readLimitedText } from "@/lib/limits";
import { getContent, saveContent, sanitize, storageReady, localMode } from "@/lib/content";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Giriş gerekli" }, { status: 401 });
  return NextResponse.json({ content: await getContent(), configured: storageReady(), local: localMode() });
}

export async function PUT(req) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Giriş gerekli" }, { status: 401 });
  if (!storageReady()) return NextResponse.json({ error: "Depolama ayarı eksik" }, { status: 503 });
  try {
    const text = await readLimitedText(req, 2000000);
    if (text === null) return NextResponse.json({ error: "İçerik çok büyük" }, { status: 413 });
    await saveContent(sanitize(JSON.parse(text)));
    revalidatePath("/");
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Kaydedilemedi" }, { status: 500 });
  }
}

// Desteklenmeyen yöntemlere de açık Content-Type'lı yanıt
const others = rejectOthers(["GET", "PUT"]);
export const POST = others.POST;
export const PATCH = others.PATCH;
export const DELETE = others.DELETE;
export const OPTIONS = others.OPTIONS;
