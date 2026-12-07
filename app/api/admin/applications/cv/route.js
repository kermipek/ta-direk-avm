import { rejectOthers } from "@/lib/http";
import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { readCv } from "@/lib/apps";

export const dynamic = "force-dynamic";

const TYPES = { pdf: "application/pdf", doc: "application/msword", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" };

export async function GET(req) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Giriş gerekli" }, { status: 401 });
  const r = await readCv(new URL(req.url).searchParams.get("id") || "");
  if (!r) return NextResponse.json({ error: "Bulunamadı" }, { status: 404 });
  const safe = String(r.meta.name || "basvuru").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "") || "basvuru";
  return new Response(r.buf, { headers: { "Content-Type": TYPES[r.meta.ext] || "application/octet-stream", "Content-Disposition": `attachment; filename="${safe}-CV.${r.meta.ext}"` } });
}

// Desteklenmeyen yöntemlere de açık Content-Type'lı yanıt
const others = rejectOthers(["GET"]);
export const POST = others.POST;
export const PUT = others.PUT;
export const PATCH = others.PATCH;
export const DELETE = others.DELETE;
export const OPTIONS = others.OPTIONS;
