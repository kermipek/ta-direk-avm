import { rejectOthers } from "@/lib/http";
import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { diskMode } from "@/lib/content";
import { getApplyTo, setApplyTo, getFeedbackTo, setFeedbackTo } from "@/lib/private";
import { sendMail, smtpConfigured } from "@/lib/mail";

export const dynamic = "force-dynamic";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Giriş gerekli" }, { status: 401 });
  return NextResponse.json({ canEdit: diskMode(), applyTo: await getApplyTo(), feedbackTo: await getFeedbackTo(), smtp: smtpConfigured() });
}

// Sadece gönderilen alanlar güncellenir (applyTo: iş başvuruları, feedbackTo: görüş/öneri)
export async function PUT(req) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Giriş gerekli" }, { status: 401 });
  if (!diskMode()) return NextResponse.json({ error: "Bu modda adresler sunucudaki APPLY_TO / FEEDBACK_TO ayarından okunur." }, { status: 400 });
  const body = await req.json().catch(() => ({}));
  const out = {};
  for (const k of ["applyTo", "feedbackTo"]) {
    if (!(k in body)) continue;
    const v = String(body[k] || "").trim();
    if (v && !EMAIL.test(v)) return NextResponse.json({ error: "Geçerli bir e-posta adresi yazın." }, { status: 400 });
    out[k] = v;
  }
  if ("applyTo" in out) await setApplyTo(out.applyTo);
  if ("feedbackTo" in out) await setFeedbackTo(out.feedbackTo);
  return NextResponse.json({ ok: true });
}

// Test e-postası gönderir
export async function POST(req) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Giriş gerekli" }, { status: 401 });
  const { which } = await req.json().catch(() => ({}));
  const feedback = which === "feedback";
  const to = feedback ? await getFeedbackTo() : await getApplyTo();
  if (!to) return NextResponse.json({ error: "Önce e-posta adresini kaydedin." }, { status: 400 });
  if (!smtpConfigured()) return NextResponse.json({ error: "SMTP ayarı yok (SMTP_HOST, SMTP_USER, SMTP_PASS)." }, { status: 400 });
  try {
    await sendMail({ to, subject: "Taşdirek AVM – test e-postası", text: feedback ? "Bu bir test e-postasıdır. Görüş, öneri ve şikayetler bu adrese gelecek." : "Bu bir test e-postasıdır. İş başvuruları bu adrese gelecek." });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: `E-posta gönderilemedi: ${String(e?.message || e).slice(0, 160)}` }, { status: 502 });
  }
}

// Desteklenmeyen yöntemlere de açık Content-Type'lı yanıt
const others = rejectOthers(["GET", "PUT", "POST"]);
export const PATCH = others.PATCH;
export const DELETE = others.DELETE;
export const OPTIONS = others.OPTIONS;
