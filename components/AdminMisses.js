"use client";
import { useEffect, useState } from "react";
import { SearchX } from "lucide-react";

export default function AdminMisses({ onAdd }) {
  const [d, setD] = useState(null);
  const load = () => fetch("/api/admin/misses").then((r) => (r.ok ? r.json() : null)).then(setD).catch(() => setD(null));
  useEffect(() => { load(); }, []);
  if (!d?.available || d.items.length === 0) return null;

  const drop = async (term) => { await fetch(`/api/admin/misses?term=${encodeURIComponent(term)}`, { method: "DELETE" }); load(); };
  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-ink/5 sm:p-6">
      <h2 className="flex items-center gap-2 text-lg font-extrabold"><SearchX className="h-5 w-5 text-tag" />Sitede bulunamayan aramalar</h2>
      <p className="mt-1 text-sm text-ink/60">Müşterilerin aradığı ama listenizde olmayan ürünler. Satıyorsanız “Ürün olarak ekle”ye basın.</p>
      <ul className="mt-3 divide-y divide-ink/5">
        {d.items.slice(0, 15).map((m) => (
          <li key={m.term} className="flex items-center gap-2 py-2.5">
            <div className="min-w-0 flex-1"><div className="truncate font-bold">{m.term}</div><div className="text-xs text-ink/50">{m.n} kez arandı</div></div>
            <button onClick={() => { onAdd(m.term); drop(m.term); }} className="shrink-0 rounded-full bg-green-700 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-leaf">Ürün olarak ekle</button>
            <button onClick={() => drop(m.term)} className="shrink-0 rounded-full bg-mist px-3.5 py-2 text-xs font-bold ring-1 ring-ink/10">Yok say</button>
          </li>
        ))}
      </ul>
    </section>
  );
}
