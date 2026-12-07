import { promises as fs } from "fs";
import path from "path";

// Veri klasörü: kod klasöründen AYRI olmalı, siteyi güncelleyince silinmesin.
// Hostingde DATA_DIR ortam değişkeniyle belirleyin (örn. /home/KULLANICI/tasdirek-data).
export const DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : process.env.NODE_ENV === "production"
  ? path.resolve(process.cwd(), "..", "tasdirek-data")
  : path.join(process.cwd(), ".local");

export const CONTENT_FILE = path.join(DATA_DIR, "content.json");
export const UPLOAD_DIR = path.join(DATA_DIR, "uploads");
export const BACKUP_DIR = path.join(DATA_DIR, "backups");
export const STATS_DIR = path.join(DATA_DIR, "stats");

// Önce geçici dosyaya yazıp sonra yerine koyar: kayıt sırasında kesinti olsa bile dosya bozulmaz
export async function atomicWrite(file, data) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tmp, data);
  await fs.rename(tmp, file);
}

export async function readText(file) {
  try { return await fs.readFile(file, "utf8"); } catch { return null; }
}
