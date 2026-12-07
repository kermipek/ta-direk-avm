"use client";
import { useEffect, useState } from "react";
import { BarChart3 } from "lucide-react";

const LABELS = { ask: "Fiyat sor", whatsapp: "WhatsApp", directions: "Yol tarifi", phone: "Telefon", brochure: "Broşür açma", list: "Listeye ürün ekleme" };
const card = "rounded-2xl bg-white p-5 shadow-sm ring-1 ring-ink/5 sm:p-6";
const fmt = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("tr-TR", { day: "numeric", month: "short", timeZone: "UTC" });

export default function AdminStats() {
  const [d, setD] = useState(null);
  useEffect(() => { fetch("/api/admin/stats?days=30").then((r) => (r.ok ? r.json() : null)).then(setD).catch(() => setD(null)); }, []);
  if (!d?.available) return null;

  const days = d.days;
  const today = days[days.length - 1], yesterday = days[days.length - 2];
  const sum = (arr, f) => arr.reduce((a, x) => a + f(x), 0);
  const last7 = days.slice(-7);
  const bars = days.slice(-14);
  const max = Math.max(1, ...bars.map((x) => x.visitors));
  const stat = (label, value, sub) => (
    <div className="rounded-xl bg-mist p-3">
      <div className="text-2xl font-extrabold tabular-nums text-green-700">{value}</div>
      <div className="text-xs font-bold text-ink/60">{label}</div>
      {sub && <div className="text-[11px] text-ink/40">{sub}</div>}
    </div>
  );

  return (
    <section className={card}>
      <h2 className="flex items-center gap-2 text-lg font-extrabold"><BarChart3 className="h-5 w-5 text-green-700" />Ziyaret istatistikleri</h2>
      <div className="mt-4 grid grid-cols-2 gap-3">
        {stat("Bugün ziyaretçi", today.visitors, `${today.views} sayfa görüntüleme`)}
        {stat("Dün ziyaretçi", yesterday?.visitors ?? 0, `${yesterday?.views ?? 0} görüntüleme`)}
        {stat("Son 7 gün", sum(last7, (x) => x.visitors), "günlük ziyaretçi toplamı")}
        {stat("Son 30 gün", sum(days, (x) => x.visitors), "günlük ziyaretçi toplamı")}
      </div>

      <div className="mt-5">
        <div className="text-sm font-bold">Son 14 gün (günlük ziyaretçi)</div>
        <div className="mt-2 flex h-28 items-end gap-1">
          {bars.map((x) => (
            <div key={x.date} className="flex flex-1 flex-col items-center justify-end gap-1" title={`${fmt(x.date)}: ${x.visitors} ziyaretçi`}>
              <span className="text-[10px] font-bold tabular-nums text-ink/50">{x.visitors || ""}</span>
              <div className="w-full rounded-t bg-green-600" style={{ height: `${Math.max(2, (x.visitors / max) * 80)}%` }} />
            </div>
          ))}
        </div>
        <div className="mt-1 flex justify-between text-[10px] text-ink/40"><span>{fmt(bars[0].date)}</span><span>{fmt(bars[bars.length - 1].date)}</span></div>
      </div>

      <div className="mt-5">
        <div className="text-sm font-bold">Son 30 günde tıklanan butonlar</div>
        <ul className="mt-2 divide-y divide-ink/5 text-sm">
          {Object.entries(LABELS).map(([k, label]) => (
            <li key={k} className="flex justify-between py-2"><span className="font-semibold">{label}</span><span className="font-extrabold tabular-nums">{sum(days, (x) => x.events[k] || 0)}</span></li>
          ))}
        </ul>
      </div>
      <p className="mt-4 text-xs text-ink/40">Sayım çerezsiz ve anonim yapılır. Aynı kişi farklı gün veya cihazdan geldiğinde tekrar sayılabilir.</p>
    </section>
  );
}
