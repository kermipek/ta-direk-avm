import path from "path";
import crypto from "crypto";
import { STATS_DIR, atomicWrite, readText } from "./storage";

// Çerezsiz, anonim istatistik: kimlik yok, IP saklanmaz; sadece günlük değişen bir özet (hash) tutulur.
const EVENTS = new Set(["view", "ask", "whatsapp", "directions", "phone", "brochure", "miss", "list"]);
const BOT = /bot|crawl|spider|slurp|headless|preview|facebookexternalhit|monitor|lighthouse|curl|python/i;
const MAX_PER_VISITOR = 300;

export const istDay = (d = new Date()) => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Istanbul" }).format(d);

const g = globalThis;
g.__tasdirekStats ||= { days: new Map(), timer: null };
const state = g.__tasdirekStats;

function emptyDay() { return { views: 0, events: {}, visitors: {}, dirty: false }; }

function loadDay(day) {
  if (!state.days.has(day)) {
    state.days.set(day, (async () => {
      const d = emptyDay();
      const t = await readText(path.join(STATS_DIR, `${day}.json`));
      if (t) { try { const j = JSON.parse(t); d.views = j.views || 0; d.events = j.events || {}; d.visitors = j.visitors || {}; } catch {} }
      return d;
    })());
  }
  return state.days.get(day);
}

async function flush() {
  const today = istDay();
  for (const [day, p] of [...state.days]) {
    const d = await p;
    if (d.dirty) {
      d.dirty = false;
      await atomicWrite(path.join(STATS_DIR, `${day}.json`), JSON.stringify({ views: d.views, events: d.events, visitors: d.visitors }));
    }
    if (day !== today && !d.dirty) state.days.delete(day);
  }
}

function schedule() {
  if (state.timer) return;
  state.timer = setTimeout(async () => { state.timer = null; try { await flush(); } catch {} }, 15000);
  state.timer.unref?.();
}

export async function record({ type, ip, ua }) {
  if (!EVENTS.has(type) || !ua || BOT.test(ua)) return false;
  const day = istDay();
  const d = await loadDay(day);
  const vid = crypto.createHash("sha256").update(`${ip}|${ua}|${day}|${process.env.SESSION_SECRET || ""}`).digest("hex").slice(0, 16);
  if (!(vid in d.visitors) && Object.keys(d.visitors).length >= 20000) return false;
  const n = d.visitors[vid] || 0;
  if (n >= MAX_PER_VISITOR) return false;
  d.visitors[vid] = n + 1;
  if (type === "view") d.views++; else d.events[type] = (d.events[type] || 0) + 1;
  d.dirty = true;
  schedule();
  return true;
}

export async function getStats(days = 30) {
  try { await flush(); } catch {}
  const out = [];
  for (let i = days - 1; i >= 0; i--) {
    const day = istDay(new Date(Date.now() - i * 86400000));
    let d = { views: 0, events: {}, visitors: {} };
    const t = await readText(path.join(STATS_DIR, `${day}.json`));
    if (t) { try { d = { ...d, ...JSON.parse(t) }; } catch {} }
    out.push({ date: day, views: d.views || 0, visitors: Object.keys(d.visitors || {}).length, events: d.events || {} });
  }
  return out;
}
