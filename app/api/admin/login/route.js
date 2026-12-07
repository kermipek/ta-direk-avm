import { rejectOthers } from "@/lib/http";
import { NextResponse } from "next/server";
import { COOKIE, SESSION_MS, passwordOk, makeToken, originOk, clientIp } from "@/lib/auth";
import { lockedFor, globalLockedFor, registerFail, registerSuccess, underAttack } from "@/lib/loginGuard";
import { recordLogin } from "@/lib/security";
import { twoFaEnabled, checkSecondFactor } from "@/lib/twoFactor";
import { readBody } from "@/lib/http";

export const dynamic = "force-dynamic";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const err = (error, status) => NextResponse.json({ error }, { status });

export async function POST(req) {
  if (!process.env.ADMIN_PASSWORD) return err("Yönetici şifresi sunucuda tanımlı değil (ADMIN_PASSWORD).", 503);
  if (!(await originOk())) return err("İstek reddedildi.", 403);

  const ip = clientIp(req.headers);
  const ua = req.headers.get("user-agent") || "";
  const g = globalLockedFor();
  if (g) return err(`Çok fazla hatalı deneme yapıldı. Güvenlik için giriş kısa süre kapatıldı; yaklaşık ${Math.ceil(g / 60)} dakika sonra tekrar deneyin.`, 429);
  const wait = lockedFor(ip);
  if (wait) return err(`Çok fazla hatalı deneme. Yaklaşık ${Math.ceil(wait / 60)} dakika sonra tekrar deneyin.`, 429);

  const body = (await readBody(req, 2000)) || {};
  if (underAttack()) await sleep(3000);

  const fail = async (what) => {
    const r = registerFail(ip);
    await recordLogin({ ok: false, ip, ua });
    await sleep(800);
    if (r.lockedMinutes) return err(`Çok fazla hatalı deneme. ${r.lockedMinutes} dakika boyunca giriş kapatıldı.`, 429);
    return err(`${what} Kalan deneme hakkı: ${r.left}`, 401);
  };

  if (!passwordOk(body.password)) return fail("Şifre yanlış.");

  // İkinci adım (açıksa)
  if (await twoFaEnabled()) {
    if (!body.code) return NextResponse.json({ need2fa: true });
    if (!(await checkSecondFactor(body.code))) return fail("Doğrulama kodu yanlış.");
  }

  registerSuccess(ip);
  await recordLogin({ ok: true, ip, ua });
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, await makeToken(), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: SESSION_MS / 1000 });
  return res;
}

// Desteklenmeyen yöntemlere de açık Content-Type'lı yanıt
const others = rejectOthers(["POST"]);
export const GET = others.GET;
export const PUT = others.PUT;
export const PATCH = others.PATCH;
export const DELETE = others.DELETE;
export const OPTIONS = others.OPTIONS;
export const HEAD = others.HEAD;
