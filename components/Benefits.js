"use client";
import { Leaf, Clock, MessageCircle } from "lucide-react";
import { useContent } from "./ContentContext";
import { fmtRange } from "@/data/format";

export default function Benefits() {
  const { store } = useContent();
  const h = store.hours;
  const items = [
    { Icon: Leaf, t: "Günlük taze", d: "Manav ve et reyonu her gün yenilenir", c: "bg-green-50 text-green-700" },
    { Icon: Clock, t: `Hafta içi ${fmtRange(h.weekday)}`, d: `Cumartesi ${fmtRange(h.sat)} · Pazar ${fmtRange(h.sun)}`, c: "bg-green-50 text-green-700" },
    { Icon: MessageCircle, t: "Fiyat için WhatsApp", d: "Güncel fiyat ve stok bilgisini hemen alın", c: "bg-red-50 text-tag" },
  ];
  return (
    <div className="relative z-10 mx-auto -mt-10 max-w-7xl px-5">
      <div className="grid gap-1 rounded-2xl bg-white p-3 shadow-xl shadow-ink/10 ring-1 ring-ink/5 md:grid-cols-3">
        {items.map(({ Icon, t, d, c }) => (
          <div key={t} className="flex items-center gap-4 rounded-xl p-3">
            <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl ${c}`}><Icon className="h-6 w-6" /></span>
            <div><div className="font-extrabold">{t}</div><div className="text-sm text-ink/55">{d}</div></div>
          </div>
        ))}
      </div>
    </div>
  );
}
