import { NextResponse } from "next/server";

const JSON_CT = "application/json; charset=utf-8";
const ALL = ["GET", "POST", "PUT", "PATCH", "DELETE"];

// Desteklenmeyen HTTP yöntemleri (ve OPTIONS/HEAD) için de açık Content-Type'lı yanıt döndürür
export function rejectOthers(allowed) {
  const allow = [...allowed, "OPTIONS"].join(", ");
  const out = {};
  for (const m of ALL) if (!allowed.includes(m)) out[m] = () => NextResponse.json({ error: "Method Not Allowed" }, { status: 405, headers: { Allow: allow } });
  out.OPTIONS = () => new Response("{}", { status: 200, headers: { Allow: allow, "Content-Type": JSON_CT } });
  out.HEAD = () => new Response(null, { status: 405, headers: { Allow: allow, "Content-Type": JSON_CT } });
  return out;
}

// İstek gövdesini JSON ya da form olarak, boyut sınırıyla okur; okunamazsa null
export async function readBody(req, max = 30000) {
  const ct = req.headers.get("content-type") || "";
  const len = Number(req.headers.get("content-length"));
  if (len && len > max) return null;
  try {
    if (ct.includes("application/json")) {
      const t = await req.text();
      return t.length > max ? null : JSON.parse(t);
    }
    if (ct.includes("form")) {
      const fd = await req.formData();
      const o = {};
      for (const [k, v] of fd.entries()) o[k] = typeof v === "string" ? v : "";
      return o;
    }
  } catch {}
  return null;
}
