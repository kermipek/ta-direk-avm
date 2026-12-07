import { rejectOthers } from "@/lib/http";
import { NextResponse } from "next/server";
import crypto from "crypto";
import { diskMode, getContent } from "@/lib/content";
import { saveFeedback, markFeedbackMailSent, purgeOldFeedback } from "@/lib/feedback";
import { getFeedbackTo } from "@/lib/private";
import { sendMail, smtpConfigured } from "@/lib/mail";
import { istDay } from "@/lib/stats";
import { clientIp } from "@/lib/auth";
import { blocksPublic } from "@/lib/maintenance";
import { readBody } from "@/lib/http";

export const dynamic = "force-dynamic";

const TYPES = { oneri: "Öneri", sikayet: "Şikayet", tesekkur: "Teşekkür" };
const g = globalThis;
g.__fbRate ||= new Map();
const fail = (error, status = 400) => NextResponse.json({ ok: false, error }, { status });
const clean = (v, max) => String(v ?? "").replace(/[\r\n\t]+/g, " ").trim().slice(0, max);

export async function POST(req) {
  const content = await getContent();
  const f = content.feedback;
  if (!f?.enabled) return fail("Görüş formu şu an kapalı.", 403);
  if (await blocksPublic(content)) return fail("Site şu anda bakımda.", 503);

  const b = await readBody(req, 30000);
  if (!b) return fail("Form okunamadı.");
  if (b.website) return NextResponse.json({ ok: true }); // bot tuzağı
  if (Number(b.ts) < 3000) return fail("Lütfen formu doldurup tekrar gönderin.");

  const ip = clientIp(req.headers);
  const day = istDay();
  const key = `${day}|${crypto.createHash("sha256").update(ip + (req.headers.get("user-agent") || "")).digest("hex").slice(0, 12)}`;
  for (const k of g.__fbRate.keys()) if (!k.startsWith(day)) g.__fbRate.delete(k);
  const n = g.__fbRate.get(key) || 0, total = g.__fbRate.get(`${day}|total`) || 0;
  if (n >= 3 || total >= 100) return fail("Bugün çok fazla gönderim yapıldı. Lütfen yarın tekrar deneyin.", 429);

  const type = TYPES[b.type] ? b.type : "oneri";
  const name = clean(b.name, 80).replace(/[<>]/g, "");
  const contact = clean(b.contact, 120);
  const message = String(b.message ?? "").trim().slice(0, 1500);
  const location = (content.locations || []).some((l) => l.name === b.location) ? clean(b.location, 40) : "";
  if (message.length < 10) return fail("Lütfen mesajınızı biraz daha ayrıntılı yazın.");
  const okContact = !contact || /^[^\s@<>"',;()]+@[^\s@<>"',;()]+\.[^\s@<>"',;()]{2,}$/.test(contact) || (/^[\d\s+()\-./]+$/.test(contact) && contact.replace(/\D/g, "").length >= 7);
  if (!okContact) return fail("İletişim bilgisi geçerli bir telefon veya e-posta olmalı.");
  if (!(b.consent === true || b.consent === "on")) return fail("Devam etmek için aydınlatma metnini onaylamanız gerekir.");

  g.__fbRate.set(key, n + 1);
  g.__fbRate.set(`${day}|total`, total + 1);

  const meta = { type, name, contact, message, location, consentAt: new Date().toISOString() };
  let id = null;
  if (diskMode()) { try { id = await saveFeedback(meta); } catch {} }

  let sent = false;
  const to = await getFeedbackTo();
  if (to && smtpConfigured()) {
    try {
      await sendMail({
        to,
        subject: `Yeni ${TYPES[type].toLowerCase()}: ${message.slice(0, 50).replace(/\s+/g, " ")}`,
        replyTo: contact.includes("@") ? contact : undefined,
        text: `Taşdirek AVM sitesinden yeni bir ${TYPES[type].toLowerCase()} geldi.\n\nTür: ${TYPES[type]}\nŞube: ${location || "-"}\nAd: ${name || "-"}\nİletişim: ${contact || "-"}\n\nMesaj:\n${message}\n\nKVKK aydınlatma metni onayı: ${meta.consentAt}`,
      });
      sent = true;
      if (id) await markFeedbackMailSent(id);
    } catch {}
  }
  if (!id && !sent) return fail("Mesajınız şu anda alınamıyor. Lütfen daha sonra tekrar deneyin veya bize WhatsApp'tan ulaşın.", 503);
  purgeOldFeedback(f.retentionDays).catch(() => {});
  return NextResponse.json({ ok: true });
}

// Desteklenmeyen yöntemlere de açık Content-Type'lı yanıt
const others = rejectOthers(["POST"]);
export const GET = others.GET;
export const PUT = others.PUT;
export const PATCH = others.PATCH;
export const DELETE = others.DELETE;
export const OPTIONS = others.OPTIONS;
export const HEAD = others.HEAD;
