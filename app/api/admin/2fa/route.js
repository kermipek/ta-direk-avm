import { rejectOthers } from "@/lib/http";
import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { diskMode } from "@/lib/content";
import { getTotp, setTotp } from "@/lib/private";
import { newSecret, otpauthUrl, verifyTotp, newBackupCodes, hashCode } from "@/lib/totp";
import { checkSecondFactor, twoFaOff } from "@/lib/twoFactor";

export const dynamic = "force-dynamic";
const json = (b, status = 200) => NextResponse.json(b, { status });

export async function GET() {
  if (!(await isAdmin())) return json({ error: "Giriş gerekli" }, 401);
  const t = await getTotp();
  return json({ available: diskMode(), enabled: !!t?.enabled, backupLeft: t?.backup?.length || 0, offByEnv: twoFaOff() });
}

export async function POST(req) {
  if (!(await isAdmin())) return json({ error: "Giriş gerekli" }, 401);
  if (!diskMode()) return json({ error: "Bu kurulumda desteklenmiyor." }, 400);
  const { action, code } = await req.json().catch(() => ({}));
  const t = (await getTotp()) || {};

  if (action === "start") {
    if (t.enabled) return json({ error: "İki adımlı doğrulama zaten açık." }, 400);
    const secret = newSecret();
    await setTotp({ ...t, pending: secret });
    return json({ secret, url: otpauthUrl(secret) });
  }
  if (action === "confirm") {
    if (!t.pending) return json({ error: "Önce kurulumu başlatın." }, 400);
    const step = verifyTotp(t.pending, code, 0);
    if (!step) return json({ error: "Kod yanlış. Telefonunuzdaki güncel 6 haneli kodu girin." }, 400);
    const codes = newBackupCodes();
    await setTotp({ secret: t.pending, enabled: true, last: step, backup: codes.map(hashCode) });
    return json({ ok: true, codes });
  }
  if (action === "disable") {
    if (!t.enabled) return json({ error: "Zaten kapalı." }, 400);
    if (!(await checkSecondFactor(code))) return json({ error: "Kod yanlış." }, 400);
    await setTotp(null);
    return json({ ok: true });
  }
  return json({ error: "Desteklenmiyor" }, 400);
}

// Desteklenmeyen yöntemlere de açık Content-Type'lı yanıt
const others = rejectOthers(["GET", "POST"]);
export const PUT = others.PUT;
export const PATCH = others.PATCH;
export const DELETE = others.DELETE;
export const OPTIONS = others.OPTIONS;
