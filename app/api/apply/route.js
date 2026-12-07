import { rejectOthers } from "@/lib/http";
import { NextResponse } from "next/server";
import crypto from "crypto";
import { diskMode, getContent } from "@/lib/content";
import { saveApplication, markMailSent, purgeOld } from "@/lib/apps";
import { getApplyTo } from "@/lib/private";
import { sendMail, smtpConfigured } from "@/lib/mail";
import { istDay } from "@/lib/stats";
import { clientIp } from "@/lib/auth";
import { blocksPublic } from "@/lib/maintenance";

export const dynamic = "force-dynamic";

const MAX = 5 * 1024 * 1024;
const g = globalThis;
g.__applyRate ||= new Map();

const fail = (error, status = 400) => NextResponse.json({ ok: false, error }, { status });
const clean = (v, max) => String(v ?? "").replace(/[\r\n\t]+/g, " ").trim().slice(0, max);

// Dosya türünü uzantıya değil içeriğine bakarak doğrula
function sniff(buf) {
  if (buf.length < 8) return null;
  if (buf.slice(0, 4).toString("latin1") === "%PDF") return "pdf";
  if (buf[0] === 0x50 && buf[1] === 0x4b && buf[2] === 3 && buf[3] === 4) return "docx";
  if (buf[0] === 0xd0 && buf[1] === 0xcf && buf[2] === 0x11 && buf[3] === 0xe0) return "doc";
  return null;
}

export async function POST(req) {
  const content = await getContent();
  const c = content.careers;
  if (!c?.enabled) return fail("Başvurular şu an kapalı.", 403);
  if (await blocksPublic(content)) return fail("Site şu anda bakımda.", 503);

  if (Number(req.headers.get("content-length")) > 6.5 * 1024 * 1024) return fail("Dosya çok büyük.", 413);
  let fd;
  try { fd = await req.formData(); } catch { return fail("Form okunamadı."); }

  if (fd.get("website")) return NextResponse.json({ ok: true }); // bot tuzağı: sessizce kabul etmiş gibi yap
  if (Number(fd.get("ts")) < 3000) return fail("Lütfen formu doldurup tekrar gönderin.");

  const h = req.headers;
  const ip = clientIp(h);
  const day = istDay();
  const key = `${day}|${crypto.createHash("sha256").update(ip + (h.get("user-agent") || "")).digest("hex").slice(0, 12)}`;
  for (const k of g.__applyRate.keys()) if (!k.startsWith(day) && k !== "total") g.__applyRate.delete(k);
  const n = g.__applyRate.get(key) || 0;
  const total = g.__applyRate.get(`${day}|total`) || 0;
  if (n >= 5 || total >= 200) return fail("Bugün çok fazla başvuru yapıldı. Lütfen yarın tekrar deneyin.", 429);

  const name = clean(fd.get("name"), 80).replace(/[<>]/g, "");
  const phone = clean(fd.get("phone"), 25).replace(/[^\d\s+()\-./]/g, "");
  const email = clean(fd.get("email"), 120);
  const message = String(fd.get("message") ?? "").trim().slice(0, 1000);
  let position = clean(fd.get("position"), 60);
  if (name.length < 2) return fail("Lütfen adınızı ve soyadınızı yazın.");
  if (phone.replace(/\D/g, "").length < 7) return fail("Lütfen geçerli bir telefon numarası yazın.");
  if (!/^[^\s@<>"',;()]+@[^\s@<>"',;()]+\.[^\s@<>"',;()]{2,}$/.test(email)) return fail("Lütfen geçerli bir e-posta adresi yazın.");
  if (fd.get("consent") !== "on") return fail("Devam etmek için aydınlatma metnini onaylamanız gerekir.");
  if (!position || !(c.positions || []).includes(position)) position = "Genel başvuru";

  const file = fd.get("cv");
  if (!file || typeof file === "string" || !file.size) return fail("Lütfen CV dosyanızı ekleyin.");
  if (file.size > MAX) return fail("CV dosyası en fazla 5 MB olabilir.", 413);
  const buf = Buffer.from(await file.arrayBuffer());
  const kind = sniff(buf);
  const extName = (String(file.name).split(".").pop() || "").toLowerCase();
  if (!kind || (kind !== extName && !(kind === "docx" && extName === "docx"))) return fail("CV dosyası PDF veya Word (.doc, .docx) olmalı.");

  g.__applyRate.set(key, n + 1);
  g.__applyRate.set(`${day}|total`, total + 1);

  const meta = { name, phone, email, position, message, consentAt: new Date().toISOString(), mailSent: false };
  let id = null;
  if (diskMode()) { try { id = await saveApplication(meta, buf, kind); } catch {} }

  let sent = false;
  const to = await getApplyTo();
  if (to && smtpConfigured()) {
    try {
      const safe = name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "") || "basvuru";
      await sendMail({
        to,
        subject: `Yeni iş başvurusu: ${name} – ${position}`,
        replyTo: email,
        text: `Taşdirek AVM sitesinden yeni bir iş başvurusu geldi.\n\nAd soyad: ${name}\nTelefon: ${phone}\nE-posta: ${email}\nPozisyon: ${position}\n\nNot:\n${message || "-"}\n\nKVKK aydınlatma metni onayı: ${meta.consentAt}\nCV ekte.`,
        attachments: [{ filename: `${safe}-CV.${kind}`, content: buf }],
      });
      sent = true;
      if (id) await markMailSent(id);
    } catch {}
  }

  if (!id && !sent) return fail("Başvurunuz şu anda alınamıyor. Lütfen daha sonra tekrar deneyin veya bize WhatsApp'tan ulaşın.", 503);
  purgeOld(c.retentionDays).catch(() => {});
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
