import { promises as fs } from "fs";
import path from "path";
import { DATA_DIR, atomicWrite, readText } from "./storage";

const DIR = path.join(DATA_DIR, "applications");
const ID_RE = /^[a-z0-9-]+$/;

export async function saveApplication(meta, buf, ext) {
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  await fs.mkdir(DIR, { recursive: true });
  await fs.writeFile(path.join(DIR, `${id}.${ext}`), buf);
  await atomicWrite(path.join(DIR, `${id}.json`), JSON.stringify({ id, ext, createdAt: new Date().toISOString(), mailSent: false, ...meta }, null, 2));
  return id;
}

async function readMeta(id) {
  if (!ID_RE.test(id)) return null;
  const t = await readText(path.join(DIR, `${id}.json`));
  try { return t ? JSON.parse(t) : null; } catch { return null; }
}

export async function markMailSent(id) {
  const m = await readMeta(id);
  if (m) await atomicWrite(path.join(DIR, `${id}.json`), JSON.stringify({ ...m, mailSent: true }, null, 2));
}

export async function listApplications() {
  let names = [];
  try { names = (await fs.readdir(DIR)).filter((n) => n.endsWith(".json")); } catch { return []; }
  const out = [];
  for (const n of names) { const m = await readMeta(n.slice(0, -5)); if (m) out.push(m); }
  return out.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
}

export async function deleteApplication(id) {
  const m = await readMeta(id);
  if (!m) return false;
  await fs.unlink(path.join(DIR, `${id}.${m.ext}`)).catch(() => {});
  await fs.unlink(path.join(DIR, `${id}.json`)).catch(() => {});
  return true;
}

export async function readCv(id) {
  const m = await readMeta(id);
  if (!m) return null;
  try { return { meta: m, buf: await fs.readFile(path.join(DIR, `${id}.${m.ext}`)) }; } catch { return null; }
}

// Saklama süresi dolan başvuruları (KVKK) siler
export async function purgeOld(days) {
  if (!days) return;
  const cutoff = Date.now() - days * 86400000;
  for (const m of await listApplications()) if (new Date(m.createdAt).getTime() < cutoff) await deleteApplication(m.id);
}
