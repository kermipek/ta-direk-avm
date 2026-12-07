import crypto from "crypto";

// RFC 6238 uyumlu zamana bağlı tek kullanımlık kod (Google/Microsoft Authenticator ile çalışır)
const ALPH = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

export function newSecret() {
  let bits = "", out = "";
  for (const x of crypto.randomBytes(20)) bits += x.toString(2).padStart(8, "0");
  for (let i = 0; i < bits.length; i += 5) out += ALPH[parseInt(bits.slice(i, i + 5), 2)];
  return out; // 32 karakter
}

function decode(s) {
  let bits = "";
  for (const c of String(s).toUpperCase()) { const i = ALPH.indexOf(c); if (i >= 0) bits += i.toString(2).padStart(5, "0"); }
  const bytes = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) bytes.push(parseInt(bits.slice(i, i + 8), 2));
  return Buffer.from(bytes);
}

function hotp(secret, counter) {
  const buf = Buffer.alloc(8);
  buf.writeBigUInt64BE(BigInt(counter));
  const h = crypto.createHmac("sha1", decode(secret)).update(buf).digest();
  const o = h[h.length - 1] & 15;
  const n = ((h[o] & 0x7f) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3];
  return String(n % 1000000).padStart(6, "0");
}

// Geçerliyse kodun ait olduğu adım numarasını döndürür (aynı kodun tekrar kullanılmasını önlemek için), değilse 0
export function verifyTotp(secret, code, lastStep = 0) {
  const c = String(code || "").replace(/\s/g, "");
  if (!/^\d{6}$/.test(c)) return 0;
  const now = Math.floor(Date.now() / 30000);
  for (const d of [0, -1, 1]) {
    const step = now + d;
    if (step <= lastStep) continue;
    if (crypto.timingSafeEqual(Buffer.from(hotp(secret, step)), Buffer.from(c))) return step;
  }
  return 0;
}

export const otpauthUrl = (secret) => `otpauth://totp/Tasdirek%20AVM:yonetici?secret=${secret}&issuer=Tasdirek%20AVM&digits=6&period=30`;

export const newBackupCodes = () => Array.from({ length: 8 }, () => { const h = crypto.randomBytes(4).toString("hex"); return `${h.slice(0, 4)}-${h.slice(4)}`; });
export const hashCode = (c) => crypto.createHash("sha256").update(String(c).toLowerCase().replace(/[\s-]/g, "")).digest("hex");
