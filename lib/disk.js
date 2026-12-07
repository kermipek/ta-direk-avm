import { promises as fs } from "fs";
import path from "path";
import { CONTENT_FILE, BACKUP_DIR, UPLOAD_DIR, atomicWrite, readText } from "./storage";

const KEEP = 20;

export async function listBackups() {
  try { return (await fs.readdir(BACKUP_DIR)).filter((n) => /^content-[\w-]+\.json$/.test(n)).sort().reverse(); } catch { return []; }
}

export async function readBackup(name) {
  if (!/^content-[\w-]+\.json$/.test(name)) return null;
  const t = await readText(path.join(BACKUP_DIR, name));
  try { return t ? JSON.parse(t) : null; } catch { return null; }
}

// Ana dosya bozuksa en yeni sağlam yedeğe düşer
export async function readDiskContent() {
  const t = await readText(CONTENT_FILE);
  if (t) { try { return JSON.parse(t); } catch {} }
  for (const n of await listBackups()) { const b = await readBackup(n); if (b) return b; }
  return null;
}

export async function writeDiskContent(content) {
  const prev = await readText(CONTENT_FILE);
  if (prev) {
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    await atomicWrite(path.join(BACKUP_DIR, `content-${stamp}.json`), prev);
    for (const n of (await listBackups()).slice(KEEP)) await fs.unlink(path.join(BACKUP_DIR, n)).catch(() => {});
  }
  await atomicWrite(CONTENT_FILE, JSON.stringify(content, null, 2));
  cleanupUploads(content).catch(() => {});
}

const refs = (c) =>
  [...(c?.brochure?.images || []), ...(c?.products || []).map((p) => p.image)]
    .filter((u) => typeof u === "string" && u.startsWith("/uploads/"))
    .map((u) => u.slice("/uploads/".length));

// Artık hiçbir yerde kullanılmayan (ne güncel içerikte ne yedeklerde) ve 1 günden eski fotoğrafları siler
async function cleanupUploads(current) {
  const keep = new Set(refs(current));
  for (const n of await listBackups()) refs(await readBackup(n)).forEach((x) => keep.add(x));
  let files;
  try { files = await fs.readdir(UPLOAD_DIR); } catch { return; }
  const cutoff = Date.now() - 24 * 3600 * 1000;
  for (const f of files) {
    if (keep.has(f)) continue;
    const p = path.join(UPLOAD_DIR, f);
    const st = await fs.stat(p).catch(() => null);
    if (st && st.mtimeMs < cutoff) await fs.unlink(p).catch(() => {});
  }
}
