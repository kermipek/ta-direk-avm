import crypto from "crypto";
import { cookies, headers } from "next/headers";
import { getEpoch } from "./private";

export const COOKIE = "tasdirek_admin";
export const SESSION_MS = 7 * 24 * 3600 * 1000; // oturum 7 gün sonra kendiliğinden biter

const key = () => crypto.createHash("sha256").update(`tasdirek-key:${process.env.ADMIN_PASSWORD || ""}:${process.env.SESSION_SECRET || ""}`).digest();
const sign = (payload) => crypto.createHmac("sha256", key()).update(payload).digest("base64url");

// İmzalı, süreli oturum belirteci (şifre değişirse hepsi geçersiz olur)
export async function makeToken() {
  const payload = Buffer.from(JSON.stringify({ exp: Date.now() + SESSION_MS, ep: await getEpoch(), n: crypto.randomBytes(8).toString("hex") })).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

async function verify(token) {
  const [payload, sig] = String(token || "").split(".");
  if (!payload || !sig) return false;
  const a = Buffer.from(sig), b = Buffer.from(sign(payload));
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  try {
    const d = JSON.parse(Buffer.from(payload, "base64url").toString());
    return d.exp > Date.now() && d.ep === (await getEpoch());
  } catch { return false; }
}

export function passwordOk(p) {
  const a = Buffer.from(String(p || "")), b = Buffer.from(process.env.ADMIN_PASSWORD || "");
  return b.length > 0 && a.length === b.length && crypto.timingSafeEqual(a, b);
}

// Başka bir siteden gelen (CSRF) istekleri reddet
export async function originOk() {
  const h = await headers();
  const site = h.get("sec-fetch-site");
  if (site) return site !== "cross-site";
  const origin = h.get("origin"); // çok eski tarayıcılar için yedek kontrol
  if (!origin) return true;
  try { const host = h.get("x-forwarded-host") || h.get("host"); return !host || new URL(origin).host === host; } catch { return false; }
}

export async function isAdmin() {
  if (!process.env.ADMIN_PASSWORD) return false;
  if (!(await originOk())) return false;
  return verify((await cookies()).get(COOKIE)?.value);
}

// Ziyaretçi adresi. X-Forwarded-For'un SOLDAKİ değeri istemci tarafından sahtelenebilir; ara sunucunun eklediği SAĞDAKİ değer kullanılır.
export function clientIp(h) {
  const xff = (h.get("x-forwarded-for") || "").split(",").map((s) => s.trim()).filter(Boolean);
  return (xff.length ? xff[xff.length - 1] : "") || h.get("x-real-ip") || "";
}
