import { rejectOthers } from "@/lib/http";
import { NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { promises as fs } from "fs";
import path from "path";
import { isAdmin } from "@/lib/auth";
import { storageReady, diskMode } from "@/lib/content";
import { UPLOAD_DIR } from "@/lib/storage";

export async function POST(req) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Giriş gerekli" }, { status: 401 });
  if (!storageReady()) return NextResponse.json({ error: "Depolama ayarı eksik" }, { status: 503 });
  const fd = await req.formData();
  const file = fd.get("file");
  const kind = fd.get("kind") === "urun" ? "urun" : "sayfa";
  if (!file || typeof file === "string" || !file.type?.startsWith("image/")) return NextResponse.json({ error: "Geçersiz dosya" }, { status: 400 });
  if (file.size > 4 * 1024 * 1024) return NextResponse.json({ error: "Dosya çok büyük" }, { status: 413 });
  const head = Buffer.from(await file.slice(0, 3).arrayBuffer());
  if (!(head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff)) return NextResponse.json({ error: "Geçersiz dosya" }, { status: 400 });

  if (diskMode()) {
    const name = `${kind}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}.jpg`;
    await fs.mkdir(UPLOAD_DIR, { recursive: true });
    await fs.writeFile(path.join(UPLOAD_DIR, name), Buffer.from(await file.arrayBuffer()));
    return NextResponse.json({ url: `/uploads/${name}` });
  }
  const blob = await put(`${kind === "urun" ? "urunler/urun" : "brosur/sayfa"}-${Date.now()}.jpg`, file, { access: "public", addRandomSuffix: true, contentType: "image/jpeg" });
  return NextResponse.json({ url: blob.url });
}

// Desteklenmeyen yöntemlere de açık Content-Type'lı yanıt
const others = rejectOthers(["POST"]);
export const GET = others.GET;
export const PUT = others.PUT;
export const PATCH = others.PATCH;
export const DELETE = others.DELETE;
export const OPTIONS = others.OPTIONS;
export const HEAD = others.HEAD;
