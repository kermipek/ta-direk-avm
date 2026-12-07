import path from "path";
import { DATA_DIR, atomicWrite, readText } from "./storage";

const FILE = path.join(DATA_DIR, "security.json");

function maskIp(ip) {
  if (!ip) return "bilinmiyor";
  if (ip.includes(".")) return ip.split(".").slice(0, 3).join(".") + ".*";
  return ip.split(":").slice(0, 3).join(":") + ":…";
}
function device(ua = "") {
  const os = /Android/i.test(ua) ? "Android" : /iPhone|iPad|iPod/i.test(ua) ? "iPhone/iPad" : /Windows/i.test(ua) ? "Windows" : /Mac OS/i.test(ua) ? "Mac" : /Linux/i.test(ua) ? "Linux" : "Bilinmeyen cihaz";
  const br = /Edg\//i.test(ua) ? "Edge" : /OPR\//i.test(ua) ? "Opera" : /Firefox/i.test(ua) ? "Firefox" : /Chrome|CriOS/i.test(ua) ? "Chrome" : /Safari/i.test(ua) ? "Safari" : "";
  return br ? `${os} · ${br}` : os;
}

export async function recordLogin({ ok, ip, ua }) {
  try {
    const t = await readText(FILE);
    let d = { logins: [] };
    try { if (t) d = JSON.parse(t); } catch {}
    d.logins = [{ at: new Date().toISOString(), ok, ip: maskIp(ip), device: device(ua) }, ...(d.logins || [])].slice(0, 30);
    await atomicWrite(FILE, JSON.stringify(d));
  } catch {}
}

export async function listLogins() {
  const t = await readText(FILE);
  try { return t ? (JSON.parse(t).logins || []).slice(0, 15) : []; } catch { return []; }
}
