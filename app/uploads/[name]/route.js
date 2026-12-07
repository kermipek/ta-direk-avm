import { rejectOthers } from "@/lib/http";
import { promises as fs } from "fs";
import path from "path";
import { UPLOAD_DIR } from "@/lib/storage";

export const dynamic = "force-dynamic";

// Panelden yüklenen fotoğrafları veri klasöründen sunar
export async function GET(_req, { params }) {
  const { name } = await params;
  if (!/^[\w.-]+\.jpg$/i.test(name)) return new Response("Not found", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  try {
    const buf = await fs.readFile(path.join(UPLOAD_DIR, name));
    return new Response(buf, { headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=31536000, immutable" } });
  } catch {
    return new Response("Not found", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  }
}

// Desteklenmeyen yöntemlere de açık Content-Type'lı yanıt
const others = rejectOthers(["GET"]);
export const POST = others.POST;
export const PUT = others.PUT;
export const PATCH = others.PATCH;
export const DELETE = others.DELETE;
export const OPTIONS = others.OPTIONS;
