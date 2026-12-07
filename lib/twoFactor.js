import { getTotp, setTotp } from "./private";
import { verifyTotp, hashCode } from "./totp";

// Acil durum (telefon kaybı): sunucuda ADMIN_2FA_OFF=1 yapılırsa ikinci adım geçici olarak istenmez
export const twoFaOff = () => process.env.ADMIN_2FA_OFF === "1";

export async function twoFaEnabled() {
  if (twoFaOff()) return false;
  const t = await getTotp();
  return !!(t && t.enabled && t.secret);
}

// Uygulamadaki 6 haneli kod ya da tek kullanımlık yedek kod
export async function checkSecondFactor(input) {
  const t = await getTotp();
  if (!t?.enabled) return true;
  const step = verifyTotp(t.secret, input, t.last || 0);
  if (step) { await setTotp({ ...t, last: step }); return true; }
  const i = (t.backup || []).indexOf(hashCode(input));
  if (i >= 0) { const backup = [...t.backup]; backup.splice(i, 1); await setTotp({ ...t, backup }); return true; }
  return false;
}
