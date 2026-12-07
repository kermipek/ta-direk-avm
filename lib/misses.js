import path from "path";
import { DATA_DIR, atomicWrite, readText } from "./storage";

// Sitede arayıp bulunamayan ürünler (anonim, sadece arama yazısı ve sayı)
const FILE = path.join(DATA_DIR, "misses.json");
const g = globalThis;
g.__tasdirekMiss ||= { p: null, timer: null, dirty: false };
const st = g.__tasdirekMiss;

function load() {
  if (!st.p) st.p = (async () => { const t = await readText(FILE); try { return t ? JSON.parse(t) : {}; } catch { return {}; } })();
  return st.p;
}
async function flushNow() { st.dirty = false; await atomicWrite(FILE, JSON.stringify(await load())); }
function schedule() {
  if (st.timer) return;
  st.timer = setTimeout(async () => { st.timer = null; if (st.dirty) { try { await flushNow(); } catch {} } }, 8000);
  st.timer.unref?.();
}

export const normalizeTerm = (q) => String(q ?? "").toLocaleLowerCase("tr").replace(/[^\p{L}\p{N} ]+/gu, " ").replace(/\s+/g, " ").trim().slice(0, 40);

export async function addMiss(q) {
  const term = normalizeTerm(q);
  if (term.length < 3) return;
  const d = await load();
  if (!d[term] && Object.keys(d).length >= 500) return;
  const e = d[term] || { n: 0, last: "" };
  e.n++;
  e.last = new Date().toISOString().slice(0, 10);
  d[term] = e;
  st.dirty = true;
  schedule();
}

export async function listMisses() {
  const d = await load();
  return Object.entries(d).map(([term, v]) => ({ term, n: v.n, last: v.last })).sort((a, b) => b.n - a.n || String(b.last).localeCompare(String(a.last))).slice(0, 50);
}

export async function removeMiss(term) {
  const d = await load();
  delete d[normalizeTerm(term)];
  await flushNow();
}
