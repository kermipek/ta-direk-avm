import path from "path";
import { DATA_DIR, atomicWrite, readText } from "./storage";
import { diskMode } from "./content";

// Herkese açık içerikte OLMAMASI gereken ayarlar (başvuru e-postası, oturum sürümü vb.)
const FILE = path.join(DATA_DIR, "private.json");

async function readPrivate() {
  const t = await readText(FILE);
  try { return t ? JSON.parse(t) : {}; } catch { return {}; }
}
async function writePrivate(patch) {
  await atomicWrite(FILE, JSON.stringify({ ...(await readPrivate()), ...patch }));
}

export async function getApplyTo() {
  if (diskMode()) { const v = (await readPrivate()).applyTo; if (v) return v; }
  return process.env.APPLY_TO || "";
}
export const setApplyTo = (applyTo) => writePrivate({ applyTo });

// Oturum sürümü: artırılınca tüm cihazlardaki oturumlar geçersiz olur
export async function getEpoch() {
  if (!diskMode()) return 0;
  try { return Number((await readPrivate()).epoch) || 0; } catch { return 0; }
}
export async function bumpEpoch() { await writePrivate({ epoch: (await getEpoch()) + 1 }); }

export async function getFeedbackTo() {
  if (diskMode()) { const v = (await readPrivate()).feedbackTo; if (v) return v; }
  return process.env.FEEDBACK_TO || "";
}
export const setFeedbackTo = (feedbackTo) => writePrivate({ feedbackTo });

// İki adımlı doğrulama ayarı: { secret, enabled, last, backup: [hash], pending }
export async function getTotp() {
  if (!diskMode()) return null;
  return (await readPrivate()).totp || null;
}
export const setTotp = (totp) => writePrivate({ totp });
